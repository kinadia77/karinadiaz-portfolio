import { REQUEST_LIMITS } from "./constants.js";

function getContentLength(req) {
    const raw = req.headers["content-length"];
    if (raw == null || raw === "") {
        return null;
    }
    const length = Number(raw);
    return Number.isFinite(length) ? length : null;
}

async function readStream(req) {
    const chunks = [];
    let size = 0;

    for await (const chunk of req) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += buffer.length;
        if (size > REQUEST_LIMITS.maxBodyBytes) {
            const error = new Error("payload_too_large");
            error.code = "payload_too_large";
            throw error;
        }
        chunks.push(buffer);
    }

    return Buffer.concat(chunks).toString("utf8");
}

export async function readJsonBody(req) {
    const contentLength = getContentLength(req);
    if (contentLength != null && contentLength > REQUEST_LIMITS.maxBodyBytes) {
        const error = new Error("payload_too_large");
        error.code = "payload_too_large";
        throw error;
    }

    let raw = "";
    if (typeof req.body === "string") {
        raw = req.body;
    } else if (req.body && typeof req.body === "object") {
        raw = JSON.stringify(req.body);
    } else {
        raw = await readStream(req);
    }

    if (Buffer.byteLength(raw, "utf8") > REQUEST_LIMITS.maxBodyBytes) {
        const error = new Error("payload_too_large");
        error.code = "payload_too_large";
        throw error;
    }

    if (!raw) {
        const error = new Error("invalid_json");
        error.code = "invalid_json";
        throw error;
    }

    try {
        return JSON.parse(raw);
    } catch {
        const error = new Error("invalid_json");
        error.code = "invalid_json";
        throw error;
    }
}
