import { REQUEST_LIMITS } from "./constants.js";
import { buildContactEmail, sendWithResend } from "./email.js";
import { logContactEvent } from "./log.js";
import { isAllowedRequestOrigin } from "./origin.js";
import {
    confirmSend,
    consumeRateLimit,
    createRateLimitStore,
    duplicateKey,
    getClientKey,
    idempotencyStoreKey,
    releaseSend,
    reserveSend,
} from "./rate-limit.js";
import { readJsonBody } from "./read-body.js";
import { validateContactPayload } from "./validate.js";

function sendJson(res, status, body) {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
}

function isJsonContentType(req) {
    return String(req.headers["content-type"] || "")
        .toLowerCase()
        .includes("application/json");
}

function getIdempotencyKey(req) {
    const value = String(req.headers["idempotency-key"] || "").trim();
    if (!value || value.length > 80 || /[^A-Za-z0-9._-]/.test(value)) {
        return "";
    }
    return value;
}

function rejectUnavailable(res, reason) {
    logContactEvent("contact_rejected", { status: 503, reason });
    sendJson(res, 503, { accepted: false, error: "unavailable" });
}

export function createContactHandler(options = {}) {
    const env = options.env || process.env;
    const fetchImpl = options.fetchImpl || fetch;
    const storeFactory =
        options.storeFactory || (() => createRateLimitStore(env, options.redisFetchImpl || fetch));

    return async function handleContact(req, res) {
        if (req.method !== "POST") {
            logContactEvent("contact_rejected", { status: 405, reason: "method_not_allowed" });
            sendJson(res, 405, { accepted: false, error: "method_not_allowed" });
            return;
        }

        if (!isAllowedRequestOrigin(req, env)) {
            logContactEvent("contact_rejected", { status: 403, reason: "invalid_origin" });
            sendJson(res, 403, { accepted: false, error: "invalid_origin" });
            return;
        }

        if (!isJsonContentType(req)) {
            logContactEvent("contact_rejected", { status: 415, reason: "unsupported_media_type" });
            sendJson(res, 415, { accepted: false, error: "unsupported_media_type" });
            return;
        }

        const store = storeFactory();
        if (!store) {
            rejectUnavailable(res, "rate_limit_store_unavailable");
            return;
        }

        try {
            const clientKey = getClientKey(req);
            const rate = await consumeRateLimit(store, clientKey);
            if (!rate.allowed) {
                logContactEvent("contact_rejected", { status: 429, reason: "rate_limited" });
                sendJson(res, 429, { accepted: false, error: "rate_limited" });
                return;
            }

            let payload;
            try {
                payload = await readJsonBody(req);
            } catch (error) {
                const status = error.code === "payload_too_large" ? 413 : 400;
                logContactEvent("contact_rejected", { status, reason: error.code || "invalid_json" });
                sendJson(res, status, { accepted: false, error: error.code || "invalid_json" });
                return;
            }

            const validation = validateContactPayload(payload);
            if (!validation.ok) {
                logContactEvent("contact_rejected", { status: 400, reason: validation.reason });
                sendJson(res, 400, { accepted: false, error: "invalid_request" });
                return;
            }

            const reservationKeys = [duplicateKey(clientKey, validation.value)];
            const idempotencyKey = getIdempotencyKey(req);
            if (idempotencyKey) {
                reservationKeys.unshift(idempotencyStoreKey(clientKey, idempotencyKey));
            }

            if (env.CONTACT_FORM_ENABLED !== "true") {
                logContactEvent("contact_rejected", { status: 503, reason: "sending_disabled" });
                sendJson(res, 503, { accepted: false, error: "unavailable" });
                return;
            }

            const reservation = await reserveSend(
                store,
                reservationKeys,
                REQUEST_LIMITS.duplicateWindowMs
            );
            if (reservation.status === "duplicate") {
                logContactEvent("contact_duplicate", { status: 200, reason: "duplicate_payload" });
                sendJson(res, 200, { accepted: true });
                return;
            }
            if (reservation.status === "in_flight") {
                logContactEvent("contact_rejected", { status: 409, reason: "duplicate_in_flight" });
                sendJson(res, 409, { accepted: false, error: "duplicate_in_flight" });
                return;
            }

            let email;
            try {
                email = buildContactEmail(validation.value, env);
            } catch (error) {
                await releaseSend(store, reservation.keys);
                logContactEvent("contact_rejected", {
                    status: 503,
                    reason: error.code || "invalid_sender",
                });
                sendJson(res, 503, { accepted: false, error: "unavailable" });
                return;
            }

            let sendResult;
            try {
                sendResult = await sendWithResend(email, env, fetchImpl);
            } catch {
                sendResult = { ok: false, reason: "provider_error" };
            }

            if (!sendResult.ok) {
                await releaseSend(store, reservation.keys);
                logContactEvent("contact_rejected", {
                    status: 502,
                    reason: sendResult.reason || "provider_error",
                });
                sendJson(res, 502, { accepted: false, error: "provider_error" });
                return;
            }

            await confirmSend(store, reservation.keys, REQUEST_LIMITS.duplicateWindowMs);
            logContactEvent("contact_accepted", { status: 200, reason: "provider_accepted" });
            sendJson(res, 200, { accepted: true });
        } catch {
            rejectUnavailable(res, "rate_limit_store_unavailable");
        }
    };
}
