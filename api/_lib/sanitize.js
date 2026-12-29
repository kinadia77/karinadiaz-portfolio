const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEADER_BREAK = /[\r\n]/;

export function normalizeEmail(email) {
    return String(email ?? "")
        .trim()
        .toLowerCase();
}

function stripControlChars(value) {
    return Array.from(String(value ?? ""))
        .filter((char) => {
            const code = char.charCodeAt(0);
            return code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127);
        })
        .join("");
}

export function sanitizeText(value) {
    return stripControlChars(value).trim();
}

export function hasHeaderInjection(value) {
    return HEADER_BREAK.test(String(value ?? ""));
}

export function isValidEmail(email) {
    return EMAIL_PATTERN.test(email);
}

export function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
