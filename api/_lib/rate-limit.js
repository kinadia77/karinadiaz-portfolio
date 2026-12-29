import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { REQUEST_LIMITS } from "./constants.js";

const RATE_LIMIT_SCRIPT = `
local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("EXPIRE", KEYS[1], ARGV[1])
end
if redis.call("TTL", KEYS[1]) < 0 then
  redis.call("EXPIRE", KEYS[1], ARGV[1])
end
return current
`;

function hashKey(value) {
    return createHash("sha256").update(String(value)).digest("hex");
}

function now() {
    return Date.now();
}

function ttlSeconds(ttlMs) {
    return Math.max(1, Math.ceil(ttlMs / 1000));
}

function createMutex() {
    let chain = Promise.resolve();
    return (fn) => {
        const run = chain.then(fn, fn);
        chain = run.catch(() => {});
        return run;
    };
}

export function getRedisScope(env = process.env) {
    if (env.VERCEL_ENV === "production") {
        return "production";
    }
    if (env.VERCEL_ENV === "preview" || env.VERCEL === "1") {
        return "preview";
    }
    return "local";
}

function redisKey(key, env = process.env) {
    return `contact:${getRedisScope(env)}:${key}`;
}

async function readJsonFile(filePath) {
    try {
        return JSON.parse(await readFile(filePath, "utf8"));
    } catch {
        return {};
    }
}

function createLocalStore(loadEntry, saveEntry, deleteEntry) {
    const mutex = createMutex();

    return {
        async get(key) {
            return mutex(async () => {
                const entry = await loadEntry(key);
                if (!entry || entry.expiresAt <= now()) {
                    if (entry) {
                        await deleteEntry(key);
                    }
                    return null;
                }
                return entry.value;
            });
        },
        async set(key, value, ttlMs) {
            return mutex(async () => {
                await saveEntry(key, { value, expiresAt: now() + ttlMs });
            });
        },
        async setIfAbsent(key, value, ttlMs) {
            return mutex(async () => {
                const entry = await loadEntry(key);
                if (entry && entry.expiresAt > now()) {
                    return false;
                }
                await saveEntry(key, { value, expiresAt: now() + ttlMs });
                return true;
            });
        },
        async incrWithExpiry(key, ttlMs) {
            return mutex(async () => {
                const entry = await loadEntry(key);
                const current = entry && entry.expiresAt > now() ? Number(entry.value) || 0 : 0;
                const next = current + 1;
                const expiresAt = current === 0 ? now() + ttlMs : entry.expiresAt;
                await saveEntry(key, { value: next, expiresAt });
                return next;
            });
        },
        async del(key) {
            return mutex(async () => {
                await deleteEntry(key);
            });
        },
    };
}

function createFileStore(directory) {
    const filePath = path.join(directory, "store.json");

    async function loadAll() {
        await mkdir(directory, { recursive: true });
        return readJsonFile(filePath);
    }

    async function saveAll(data) {
        await mkdir(directory, { recursive: true });
        await writeFile(filePath, JSON.stringify(data), "utf8");
    }

    return createLocalStore(
        async (key) => {
            const data = await loadAll();
            return data[key] || null;
        },
        async (key, entry) => {
            const data = await loadAll();
            data[key] = entry;
            await saveAll(data);
        },
        async (key) => {
            const data = await loadAll();
            delete data[key];
            await saveAll(data);
        }
    );
}

export function createMemoryStore() {
    const data = new Map();
    return createLocalStore(
        async (key) => data.get(key) || null,
        async (key, entry) => {
            data.set(key, entry);
        },
        async (key) => {
            data.delete(key);
        }
    );
}

function createRedisStore(env, fetchImpl = fetch) {
    const baseUrl = String(env.KV_REST_API_URL || "").replace(/\/$/, "");
    const token = env.KV_REST_API_TOKEN;

    async function command(args) {
        const response = await fetchImpl(baseUrl, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(args),
        });

        let payload = null;
        try {
            payload = await response.json();
        } catch {
            payload = null;
        }

        if (!response.ok || payload?.error) {
            throw new Error("redis_unavailable");
        }

        return payload?.result;
    }

    return {
        async get(key) {
            const result = await command(["GET", redisKey(key, env)]);
            return result == null ? null : result;
        },
        async set(key, value, ttlMs) {
            const result = await command(["SET", redisKey(key, env), String(value), "EX", ttlSeconds(ttlMs)]);
            if (result !== "OK") {
                throw new Error("redis_unavailable");
            }
        },
        async setIfAbsent(key, value, ttlMs) {
            const result = await command([
                "SET",
                redisKey(key, env),
                String(value),
                "EX",
                ttlSeconds(ttlMs),
                "NX",
            ]);
            return result === "OK";
        },
        async incrWithExpiry(key, ttlMs) {
            const result = await command([
                "EVAL",
                RATE_LIMIT_SCRIPT,
                1,
                redisKey(key, env),
                String(ttlSeconds(ttlMs)),
            ]);
            const count = Number(result);
            if (!Number.isFinite(count)) {
                throw new Error("redis_unavailable");
            }
            return count;
        },
        async del(key) {
            await command(["DEL", redisKey(key, env)]);
        },
        async ping() {
            const result = await command(["PING"]);
            return result === "PONG";
        },
    };
}

export function createRateLimitStore(env = process.env, fetchImpl = fetch) {
    if (env.KV_REST_API_URL && env.KV_REST_API_TOKEN) {
        return createRedisStore(env, fetchImpl);
    }

    if (env.CONTACT_RATE_LIMIT_STORE === "memory") {
        return createMemoryStore();
    }

    if (env.VERCEL === "1") {
        return null;
    }

    const directory =
        env.CONTACT_RATE_LIMIT_DIR || path.join(process.cwd(), ".rate-limit");
    return createFileStore(directory);
}

export function getClientKey(req) {
    const forwarded = String(req.headers["x-forwarded-for"] || "")
        .split(",")[0]
        .trim();
    const ip = forwarded || req.socket?.remoteAddress || "unknown";
    return hashKey(ip);
}

export async function consumeRateLimit(store, clientKey) {
    const count = await store.incrWithExpiry(
        `rate:${clientKey}`,
        REQUEST_LIMITS.rateLimitWindowMs
    );
    return { allowed: count <= REQUEST_LIMITS.rateLimitMax, count };
}

export function duplicateKey(clientKey, payload) {
    return `dup:${hashKey(`${clientKey}:${payload.email}:${payload.subject}:${payload.message}`)}`;
}

export function idempotencyStoreKey(clientKey, idempotencyKey) {
    return `idemp:${hashKey(`${clientKey}:${idempotencyKey}`)}`;
}

export async function reserveSend(store, keys, ttlMs) {
    const reserved = [];

    for (const key of keys) {
        const created = await store.setIfAbsent(key, "pending", ttlMs);
        if (created) {
            reserved.push(key);
            continue;
        }

        const current = await store.get(key);
        if (current === "accepted") {
            for (const reservedKey of reserved) {
                await store.set(reservedKey, "accepted", ttlMs);
            }
            return { status: "duplicate" };
        }

        for (const reservedKey of reserved) {
            await store.del(reservedKey);
        }
        return { status: "in_flight" };
    }

    return { status: "reserved", keys: reserved };
}

export async function confirmSend(store, keys, ttlMs) {
    for (const key of keys) {
        await store.set(key, "accepted", ttlMs);
    }
}

export async function releaseSend(store, keys) {
    for (const key of keys) {
        await store.del(key);
    }
}
