import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createContactHandler } from "../api/_lib/handle-contact.js";
import { createReadyHandler } from "../api/_lib/ready.js";
import { createRateLimitStore } from "../api/_lib/rate-limit.js";

const VALID_BODY = {
    name: "Alex Rivera",
    email: "Alex@Example.com",
    subject: "inquiry",
    message: "I would like to discuss a collaboration.",
    company: "",
};

function createMockResend({ status = 200, body = { id: "email_test_123" }, fail = false } = {}) {
    const calls = [];
    async function fetchImpl(url, options) {
        calls.push({ url, options });
        if (fail) {
            throw new Error("network_down");
        }
        return {
            ok: status >= 200 && status < 300,
            status,
            async json() {
                return body;
            },
        };
    }
    return { fetchImpl, calls };
}

async function withServer(handler, run) {
    const server = createServer(handler);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    try {
        await run(`http://127.0.0.1:${port}`);
    } finally {
        await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
}

async function post(baseUrl, { body = VALID_BODY, headers = {}, method = "POST" } = {}) {
    const response = await fetch(`${baseUrl}/api/contact`, {
        method,
        headers: {
            "Content-Type": "application/json",
            Origin: "http://localhost:5173",
            "Idempotency-Key": headers["Idempotency-Key"] || `test-${Math.random().toString(16).slice(2)}`,
            ...headers,
        },
        body: method === "GET" ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    const payload = await response.json();
    return { status: response.status, payload };
}

function createEnv(tempDir, name, overrides = {}) {
    return {
        CONTACT_FORM_ENABLED: "true",
        RESEND_API_KEY: "re_test_simulated_key",
        CONTACT_FROM_EMAIL: "Karina Díaz Solarte <noreply@karina-diaz.com>",
        CONTACT_RATE_LIMIT_DIR: path.join(tempDir, name),
        CONTACT_RATE_LIMIT_STORE: "file",
        ...overrides,
    };
}

async function withHandler(env, resend, run) {
    const handler = createContactHandler({
        env,
        fetchImpl: resend.fetchImpl,
        storeFactory: () => createRateLimitStore(env),
    });
    await withServer(handler, run);
}

function createMockRedis({ fail = false } = {}) {
    const data = new Map();

    function read(key) {
        const entry = data.get(key);
        if (!entry) {
            return null;
        }
        if (entry.expiresAt && entry.expiresAt <= Date.now()) {
            data.delete(key);
            return null;
        }
        return entry;
    }

    function ttl(key) {
        const entry = read(key);
        if (!entry) {
            return -2;
        }
        if (!entry.expiresAt) {
            return -1;
        }
        return Math.max(0, Math.ceil((entry.expiresAt - Date.now()) / 1000));
    }

    function execute(args) {
        const [command, ...rest] = args;
        const name = String(command).toUpperCase();

        if (name === "GET") {
            return read(rest[0])?.value ?? null;
        }
        if (name === "DEL") {
            return data.delete(rest[0]) ? 1 : 0;
        }
        if (name === "INCR") {
            const current = Number(read(rest[0])?.value || 0) + 1;
            const previous = read(rest[0]);
            data.set(rest[0], { value: String(current), expiresAt: previous?.expiresAt || 0 });
            return current;
        }
        if (name === "EXPIRE") {
            const entry = read(rest[0]);
            if (!entry) {
                return 0;
            }
            entry.expiresAt = Date.now() + Number(rest[1]) * 1000;
            data.set(rest[0], entry);
            return 1;
        }
        if (name === "TTL") {
            return ttl(rest[0]);
        }
        if (name === "SET") {
            const [key, value, ...options] = rest;
            const flags = options.map((item) => String(item).toUpperCase());
            if (flags.includes("NX") && read(key)) {
                return null;
            }
            const exIndex = flags.indexOf("EX");
            const expiresAt = exIndex >= 0 ? Date.now() + Number(options[exIndex + 1]) * 1000 : 0;
            data.set(key, { value: String(value), expiresAt });
            return "OK";
        }
        if (name === "PING") {
            return "PONG";
        }
        if (name === "EVAL") {
            const key = rest[2];
            const windowSeconds = Number(rest[3]);
            const current = execute(["INCR", key]);
            if (current === 1 || ttl(key) < 0) {
                execute(["EXPIRE", key, windowSeconds]);
            }
            return current;
        }
        throw new Error(`unsupported_redis_command_${name}`);
    }

    const server = createServer(async (req, res) => {
        if (fail) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "redis_down" }));
            return;
        }

        const chunks = [];
        for await (const chunk of req) {
            chunks.push(chunk);
        }
        const args = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        const result = execute(args);
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ result }));
    });

    return {
        data,
        async listen() {
            await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
            const { port } = server.address();
            return `http://127.0.0.1:${port}`;
        },
        async close() {
            await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
        },
        snapshot() {
            return [...data.entries()].map(([key, entry]) => ({ key, value: entry.value, expiresAt: entry.expiresAt }));
        },
    };
}

async function runRedisTests() {
    const redis = createMockRedis();
    const redisUrl = await redis.listen();
    const redisEnv = {
        CONTACT_FORM_ENABLED: "true",
        RESEND_API_KEY: "re_test_simulated_key",
        CONTACT_FROM_EMAIL: "Karina Díaz Solarte <noreply@karina-diaz.com>",
        KV_REST_API_URL: redisUrl,
        KV_REST_API_TOKEN: "test-upstash-token",
        VERCEL: "1",
        VERCEL_ENV: "preview",
    };

    try {
        {
            const resend = createMockResend();
            await withHandler(redisEnv, resend, async (baseUrl) => {
                const success = await post(baseUrl, {
                    headers: { "Idempotency-Key": "redis-success-1" },
                });
                assert.equal(success.status, 200);
                assert.equal(success.payload.accepted, true);
                assert.equal(resend.calls.length, 1);

                const duplicate = await post(baseUrl, {
                    headers: { "Idempotency-Key": "redis-success-1" },
                });
                assert.equal(duplicate.status, 200);
                assert.equal(resend.calls.length, 1);

                const stored = JSON.stringify(redis.snapshot());
                assert.equal(stored.includes("Alex Rivera"), false);
                assert.equal(stored.includes("alex@example.com"), false);
                assert.equal(stored.includes("Alex@Example.com"), false);
                assert.equal(stored.includes("I would like to discuss a collaboration."), false);
                assert.equal(redis.snapshot().every((entry) => entry.expiresAt > Date.now()), true);
                assert.equal(redis.snapshot().every((entry) => entry.key.startsWith("contact:preview:")), true);
                assert.equal(redis.snapshot().some((entry) => entry.key.startsWith("contact:production:")), false);

                const productionStore = createRateLimitStore({
                    ...redisEnv,
                    VERCEL_ENV: "production",
                });
                await productionStore.incrWithExpiry("rate:prod-isolation", 60000);
                assert.equal(
                    redis.snapshot().some((entry) => entry.key === "contact:production:rate:prod-isolation"),
                    true
                );
                assert.equal(
                    redis.snapshot().some((entry) => entry.key === "contact:preview:rate:prod-isolation"),
                    false
                );
            });
        }

        {
            const resend = createMockResend();
            const isolated = createMockRedis();
            const isolatedUrl = await isolated.listen();
            try {
                await withHandler(
                    { ...redisEnv, KV_REST_API_URL: isolatedUrl },
                    resend,
                    async (baseUrl) => {
                        for (let index = 0; index < 5; index += 1) {
                            const result = await post(baseUrl, {
                                body: {
                                    ...VALID_BODY,
                                    message: `Redis rate limit probe message ${index + 1}xx`,
                                },
                            });
                            assert.equal(result.status, 200);
                        }
                        const blocked = await post(baseUrl, {
                            body: { ...VALID_BODY, message: "This sixth Redis request must be rate limited." },
                        });
                        assert.equal(blocked.status, 429);
                        assert.equal(resend.calls.length, 5);
                    }
                );
            } finally {
                await isolated.close();
            }
        }

        {
            const resend = createMockResend();
            const isolated = createMockRedis();
            const isolatedUrl = await isolated.listen();
            try {
                await withHandler(
                    { ...redisEnv, KV_REST_API_URL: isolatedUrl },
                    resend,
                    async (baseUrl) => {
                        const requests = Array.from({ length: 8 }, (_, index) =>
                            post(baseUrl, {
                                headers: { "Idempotency-Key": `concurrent-${index}` },
                                body: {
                                    ...VALID_BODY,
                                    message: `Concurrent Redis probe message ${index + 1}xx`,
                                },
                            })
                        );
                        const results = await Promise.all(requests);
                        const accepted = results.filter((result) => result.status === 200);
                        const limited = results.filter((result) => result.status === 429);
                        assert.equal(accepted.length, 5);
                        assert.equal(limited.length, 3);
                        assert.equal(resend.calls.length, 5);
                    }
                );
            } finally {
                await isolated.close();
            }
        }

        {
            const resend = createMockResend();
            const failing = createMockRedis({ fail: true });
            const failingUrl = await failing.listen();
            try {
                await withHandler(
                    { ...redisEnv, KV_REST_API_URL: failingUrl },
                    resend,
                    async (baseUrl) => {
                        const failed = await post(baseUrl);
                        assert.equal(failed.status, 503);
                        assert.equal(failed.payload.accepted, false);
                        assert.equal(resend.calls.length, 0);
                    }
                );
            } finally {
                await failing.close();
            }
        }
    } finally {
        await redis.close();
    }
}

async function runReadyTests() {
    const redis = createMockRedis();
    const redisUrl = await redis.listen();
    const env = {
        CONTACT_FORM_ENABLED: "false",
        RESEND_API_KEY: "re_test_simulated_key",
        KV_REST_API_URL: redisUrl,
        KV_REST_API_TOKEN: "test-upstash-token",
        VERCEL: "1",
        VERCEL_ENV: "preview",
    };

    try {
        const handler = createReadyHandler({
            env,
            storeFactory: () => createRateLimitStore(env),
        });
        await withServer(handler, async (baseUrl) => {
            const response = await fetch(`${baseUrl}/api/ready`);
            const payload = await response.json();
            assert.equal(response.status, 200);
            assert.equal(payload.ok, true);
            assert.equal(payload.formEnabled, false);
            assert.deepEqual(Object.keys(payload).sort(), ["formEnabled", "ok"]);
            assert.equal(JSON.stringify(payload).includes("re_test_simulated_key"), false);
            assert.equal(JSON.stringify(payload).includes("test-upstash-token"), false);
            assert.equal(redis.snapshot().length, 0);
        });

        const enabledHandler = createReadyHandler({
            env: { ...env, CONTACT_FORM_ENABLED: "true" },
            storeFactory: () => createRateLimitStore({ ...env, CONTACT_FORM_ENABLED: "true" }),
        });
        await withServer(enabledHandler, async (baseUrl) => {
            const response = await fetch(`${baseUrl}/api/ready`);
            const payload = await response.json();
            assert.equal(response.status, 503);
            assert.equal(payload.formEnabled, true);
            assert.equal(payload.ok, false);
        });

        const productionHandler = createReadyHandler({
            env: { ...env, VERCEL_ENV: "production" },
            storeFactory: () => createRateLimitStore({ ...env, VERCEL_ENV: "production" }),
        });
        await withServer(productionHandler, async (baseUrl) => {
            const response = await fetch(`${baseUrl}/api/ready`);
            const payload = await response.json();
            assert.equal(response.status, 404);
            assert.equal(payload.ok, false);
            assert.equal(payload.formEnabled, undefined);
            assert.equal(payload.redis, undefined);
        });
    } finally {
        await redis.close();
    }
}

async function run() {
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    delete process.env.RESEND_API_KEY;
    process.env.CONTACT_FORM_ENABLED = "false";

    const tempDir = await mkdtemp(path.join(os.tmpdir(), "contact-rate-"));

    try {
        {
            const resend = createMockResend();
            await withHandler(createEnv(tempDir, "protocol"), resend, async (baseUrl) => {
                const getResult = await post(baseUrl, { method: "GET" });
                assert.equal(getResult.status, 405);
                assert.equal(getResult.payload.accepted, false);

                const originResult = await post(baseUrl, { headers: { Origin: "https://evil.example" } });
                assert.equal(originResult.status, 403);
                assert.equal(resend.calls.length, 0);
            });
        }

        {
            const resend = createMockResend();
            await withHandler(createEnv(tempDir, "invalid"), resend, async (baseUrl) => {
                const invalidResult = await post(baseUrl, {
                    body: { ...VALID_BODY, email: "not-an-email", subject: "hack" },
                });
                assert.equal(invalidResult.status, 400);

                const injectionResult = await post(baseUrl, {
                    body: { ...VALID_BODY, name: "Alex\nBcc: attacker@example.com" },
                });
                assert.equal(injectionResult.status, 400);

                const spamResult = await post(baseUrl, {
                    body: { ...VALID_BODY, company: "Spam Corp" },
                });
                assert.equal(spamResult.status, 400);

                const oversized = await post(baseUrl, {
                    body: JSON.stringify({ ...VALID_BODY, message: "x".repeat(9000) }),
                });
                assert.equal(oversized.status, 413);
                assert.equal(resend.calls.length, 0);
            });
        }

        {
            const resend = createMockResend();
            await withHandler(createEnv(tempDir, "success"), resend, async (baseUrl) => {
                const success = await post(baseUrl, {
                    headers: { "Idempotency-Key": "success-1" },
                    body: {
                        ...VALID_BODY,
                        message: "Hello <script>alert(1)</script> from the portfolio form.",
                    },
                });
                assert.equal(success.status, 200);
                assert.equal(success.payload.accepted, true);
                assert.equal(resend.calls.length, 1);
                const sent = JSON.parse(resend.calls[0].options.body);
                assert.deepEqual(sent.to, ["info@karina-diaz.com"]);
                assert.equal(sent.reply_to, "alex@example.com");
                assert.equal(sent.from, "Karina Díaz Solarte <noreply@karina-diaz.com>");
                assert.equal(sent.html.includes("<script>"), false);
                assert.match(sent.html, /&lt;script&gt;/);

                const duplicate = await post(baseUrl, {
                    headers: { "Idempotency-Key": "success-1" },
                    body: {
                        ...VALID_BODY,
                        message: "Hello <script>alert(1)</script> from the portfolio form.",
                    },
                });
                assert.equal(duplicate.status, 200);
                assert.equal(duplicate.payload.accepted, true);
                assert.equal(resend.calls.length, 1);
            });
        }

        {
            const resend = createMockResend({ status: 500, body: { message: "provider down" } });
            await withHandler(createEnv(tempDir, "provider"), resend, async (baseUrl) => {
                const failed = await post(baseUrl, {
                    body: { ...VALID_BODY, message: "This provider failure should not look like success." },
                });
                assert.equal(failed.status, 502);
                assert.equal(failed.payload.accepted, false);
            });
        }

        {
            const resend = createMockResend();
            await withHandler(createEnv(tempDir, "disabled", { CONTACT_FORM_ENABLED: "false" }), resend, async (baseUrl) => {
                const disabled = await post(baseUrl);
                assert.equal(disabled.status, 503);
                assert.equal(disabled.payload.accepted, false);
                assert.equal(resend.calls.length, 0);
            });
        }

        {
            const resend = createMockResend();
            await withHandler(
                createEnv(tempDir, "bad-sender", {
                    CONTACT_FROM_EMAIL: "Portfolio <noreply@example.com>",
                }),
                resend,
                async (baseUrl) => {
                    const invalidSender = await post(baseUrl);
                    assert.equal(invalidSender.status, 503);
                    assert.equal(invalidSender.payload.accepted, false);
                    assert.equal(resend.calls.length, 0);
                }
            );
        }

        {
            const resend = createMockResend();
            await withHandler(createEnv(tempDir, "limit"), resend, async (baseUrl) => {
                for (let index = 0; index < 5; index += 1) {
                    const result = await post(baseUrl, {
                        body: {
                            ...VALID_BODY,
                            message: `Rate limit probe message number ${index + 1}xx`,
                        },
                    });
                    assert.equal(result.status, 200);
                }
                const blocked = await post(baseUrl, {
                    body: { ...VALID_BODY, message: "This sixth request must be rate limited." },
                });
                assert.equal(blocked.status, 429);
                assert.equal(blocked.payload.accepted, false);
                assert.equal(resend.calls.length, 5);
            });
        }

        {
            const resend = createMockResend();
            const handler = createContactHandler({
                env: { CONTACT_FORM_ENABLED: "true", RESEND_API_KEY: "re_test_simulated_key", VERCEL: "1" },
                fetchImpl: resend.fetchImpl,
                storeFactory: () => createRateLimitStore({ VERCEL: "1" }),
            });
            await withServer(handler, async (baseUrl) => {
                const missingStore = await post(baseUrl);
                assert.equal(missingStore.status, 503);
                assert.equal(missingStore.payload.accepted, false);
                assert.equal(resend.calls.length, 0);
            });
        }

        await runRedisTests();
        await runReadyTests();

        console.log("contact api simulated tests passed");
    } finally {
        await rm(tempDir, { recursive: true, force: true });
    }
}

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
