import { ALLOWED_SUBJECTS, FORM_LIMITS } from "./constants.js";
import {
    hasHeaderInjection,
    isValidEmail,
    normalizeEmail,
    sanitizeText,
} from "./sanitize.js";

export function validateContactPayload(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return { ok: false, reason: "invalid_payload" };
    }

    const honeypot = sanitizeText(payload.company);
    if (honeypot) {
        return { ok: false, reason: "spam" };
    }

    const name = sanitizeText(payload.name);
    const email = normalizeEmail(payload.email);
    const subject = sanitizeText(payload.subject);
    const message = sanitizeText(payload.message);

    if (
        hasHeaderInjection(payload.name) ||
        hasHeaderInjection(payload.email) ||
        hasHeaderInjection(payload.subject) ||
        hasHeaderInjection(payload.message)
    ) {
        return { ok: false, reason: "header_injection" };
    }

    if (name.length < 2 || name.length > FORM_LIMITS.name) {
        return { ok: false, reason: "invalid_name" };
    }
    if (!isValidEmail(email) || email.length > FORM_LIMITS.email) {
        return { ok: false, reason: "invalid_email" };
    }
    if (!ALLOWED_SUBJECTS.includes(subject)) {
        return { ok: false, reason: "invalid_subject" };
    }
    if (message.length < 10 || message.length > FORM_LIMITS.message) {
        return { ok: false, reason: "invalid_message" };
    }

    return {
        ok: true,
        value: { name, email, subject, message },
    };
}
