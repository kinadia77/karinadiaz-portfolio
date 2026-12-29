import { ALLOWED_ORIGINS } from "./constants.js";

function originFromReferer(referer) {
    if (!referer) {
        return "";
    }

    try {
        return new URL(referer).origin;
    } catch {
        return "";
    }
}

export function getAllowedOrigins(env = process.env) {
    const origins = new Set(ALLOWED_ORIGINS);
    if (env.VERCEL_URL) {
        origins.add(`https://${env.VERCEL_URL}`);
    }
    if (env.VERCEL_BRANCH_URL) {
        origins.add(`https://${env.VERCEL_BRANCH_URL}`);
    }
    return origins;
}

export function isAllowedRequestOrigin(req, env = process.env) {
    const allowed = getAllowedOrigins(env);
    const origin = String(req.headers.origin || "").trim();
    const refererOrigin = originFromReferer(req.headers.referer);

    if (origin) {
        return allowed.has(origin);
    }
    if (refererOrigin) {
        return allowed.has(refererOrigin);
    }
    return false;
}
