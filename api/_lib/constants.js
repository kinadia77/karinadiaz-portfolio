export const CONTACT_TO = "info@karina-diaz.com";
export const CONTACT_FROM_DOMAIN = "karina-diaz.com";
export const DEFAULT_FROM = "Karina Díaz Solarte <noreply@karina-diaz.com>";

export const ALLOWED_SUBJECTS = ["investment", "partnership", "collaboration", "inquiry"];

export const FORM_LIMITS = {
    name: 80,
    email: 254,
    message: 2000,
};

export const REQUEST_LIMITS = {
    maxBodyBytes: 8192,
    rateLimitMax: 5,
    rateLimitWindowMs: 15 * 60 * 1000,
    duplicateWindowMs: 10 * 60 * 1000,
};

export const ALLOWED_ORIGINS = [
    "https://karina-diaz.com",
    "https://www.karina-diaz.com",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
];

export const SUBJECT_LABELS = {
    investment: "Investment",
    partnership: "Strategic Partnership",
    collaboration: "Technology Collaboration",
    inquiry: "General Inquiry",
};
