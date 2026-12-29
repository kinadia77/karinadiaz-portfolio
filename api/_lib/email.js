import {
    CONTACT_FROM_DOMAIN,
    CONTACT_TO,
    DEFAULT_FROM,
    SUBJECT_LABELS,
} from "./constants.js";
import { escapeHtml } from "./sanitize.js";

export function extractEmailAddress(value) {
    const raw = String(value ?? "").trim();
    const angled = raw.match(/<([^>]+)>/);
    return (angled ? angled[1] : raw).trim().toLowerCase();
}

export function isVerifiedSender(from) {
    const email = extractEmailAddress(from);
    return email.endsWith(`@${CONTACT_FROM_DOMAIN}`) && !email.includes(" ");
}

export function buildContactEmail(payload, env = process.env) {
    const subjectLabel = SUBJECT_LABELS[payload.subject];
    const from = env.CONTACT_FROM_EMAIL || DEFAULT_FROM;
    if (!isVerifiedSender(from)) {
        const error = new Error("invalid_sender");
        error.code = "invalid_sender";
        throw error;
    }

    const text = [
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Subject: ${subjectLabel}`,
        "",
        payload.message,
    ].join("\n");

    const html = [
        `<p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>`,
        `<p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>`,
        `<p><strong>Subject:</strong> ${escapeHtml(subjectLabel)}</p>`,
        `<p>${escapeHtml(payload.message).replace(/\n/g, "<br />")}</p>`,
    ].join("");

    return {
        from,
        to: [CONTACT_TO],
        reply_to: payload.email,
        subject: `Portfolio contact: ${subjectLabel}`,
        text,
        html,
    };
}

export async function sendWithResend(email, env = process.env, fetchImpl = fetch) {
    const apiKey = env.RESEND_API_KEY;
    if (!apiKey) {
        return { ok: false, reason: "missing_api_key" };
    }

    const response = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(email),
    });

    let body = null;
    try {
        body = await response.json();
    } catch {
        body = null;
    }

    if (!response.ok || !body?.id) {
        return { ok: false, reason: "provider_error", status: response.status };
    }

    return { ok: true, id: body.id };
}
