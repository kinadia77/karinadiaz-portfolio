import { DEFAULT_FROM } from "./constants.js";
import { isVerifiedSender } from "./email.js";
import { createRateLimitStore } from "./rate-limit.js";

function sendJson(res, status, body) {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
}

function isProduction(env) {
    return env.VERCEL_ENV === "production";
}

function isAuthorized(req, env) {
    const expected = env.READY_CHECK_TOKEN;
    if (!expected) {
        return env.VERCEL_ENV === "preview" || env.VERCEL !== "1";
    }

    const header = String(req.headers.authorization || "");
    return header === `Bearer ${expected}`;
}

export function createReadyHandler(options = {}) {
    const env = options.env || process.env;
    const storeFactory =
        options.storeFactory || (() => createRateLimitStore(env, options.redisFetchImpl || fetch));

    return async function handleReady(req, res) {
        if (isProduction(env) || !isAuthorized(req, env)) {
            sendJson(res, 404, { ok: false });
            return;
        }

        if (req.method !== "GET") {
            sendJson(res, 405, { ok: false });
            return;
        }

        const from = env.CONTACT_FROM_EMAIL || DEFAULT_FROM;
        const store = storeFactory();
        let redis = false;

        if (store?.ping) {
            try {
                redis = await store.ping();
            } catch {
                redis = false;
            }
        }

        const formEnabled = env.CONTACT_FORM_ENABLED === "true";
        const ok = Boolean(
            store &&
                redis &&
                env.RESEND_API_KEY &&
                env.KV_REST_API_URL &&
                env.KV_REST_API_TOKEN &&
                isVerifiedSender(from) &&
                !formEnabled
        );

        sendJson(res, ok ? 200 : 503, { ok, formEnabled });
    };
}
