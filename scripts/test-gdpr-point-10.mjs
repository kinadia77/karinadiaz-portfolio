import { readFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function read(relativePath) {
    return readFileSync(path.join(root, relativePath), "utf8");
}

function assert(condition, message) {
    if (!condition) {
        failures.push(message);
    }
}

const indexHtml = read("index.html");
const fontsCss = read("src/fonts.css");
const vercel = read("vercel.json");
const app = read("src/App.jsx");
const i18n = read("src/i18n.js");
const privacy = read("src/privacy.js");
const envExample = read(".env.example");

assert(!indexHtml.includes("fonts.googleapis.com"), "index.html still requests Google Fonts CSS");
assert(!indexHtml.includes("fonts.gstatic.com"), "index.html still preconnects to Google Fonts");
assert(!fontsCss.includes("fonts.googleapis.com"), "fonts.css still points to Google Fonts");
assert(!fontsCss.includes("fonts.gstatic.com"), "fonts.css still points to gstatic");
assert(!vercel.includes("fonts.googleapis.com"), "CSP still allows fonts.googleapis.com");
assert(!vercel.includes("fonts.gstatic.com"), "CSP still allows fonts.gstatic.com");
assert(vercel.includes('"source": "/privacy"'), "vercel.json is missing the /privacy rewrite");

const requiredFonts = [
    "public/fonts/libre-baskerville/libre-baskerville-latin.woff2",
    "public/fonts/libre-baskerville/libre-baskerville-latin-ext.woff2",
    "public/fonts/libre-baskerville/OFL.txt",
    "public/fonts/manrope/manrope-latin.woff2",
    "public/fonts/manrope/manrope-latin-ext.woff2",
    "public/fonts/manrope/OFL.txt",
];

for (const relativePath of requiredFonts) {
    assert(existsSync(path.join(root, relativePath)), `Missing ${relativePath}`);
}

assert(read("public/fonts/libre-baskerville/OFL.txt").includes("SIL OPEN FONT LICENSE"), "Libre Baskerville OFL is missing");
assert(read("public/fonts/manrope/OFL.txt").includes("SIL OPEN FONT LICENSE"), "Manrope OFL is missing");
assert(fontsCss.includes('font-family: "Libre Baskerville"'), "Libre Baskerville family name changed");
assert(fontsCss.includes('font-family: "Manrope"'), "Manrope family name changed");
assert(fontsCss.includes("font-weight: 400"), "Missing weight 400");
assert(fontsCss.includes("font-weight: 500"), "Missing weight 500");
assert(fontsCss.includes("font-weight: 600"), "Missing weight 600");
assert(fontsCss.includes("font-weight: 700"), "Missing weight 700");

assert(app.includes('href="/privacy"'), "App is missing a /privacy link");
assert(app.includes("contact-privacy-note"), "Form privacy notice is missing");
assert(app.includes("PrivacyPage"), "Privacy page is not rendered");
assert(i18n.includes("Privacy Policy"), "English privacy labels are missing");
assert(i18n.includes("Privacybeleid"), "Dutch privacy labels are missing");
assert(i18n.includes("Política de privacidad"), "Spanish privacy labels are missing");

for (const language of ["EN", "NL", "ES"]) {
    assert(privacy.includes(`${language}:`), `Privacy copy missing ${language}`);
}

assert(privacy.includes("Karina Alexandra Díaz Solarte"), "Controller legal name is missing");
assert(privacy.includes("Orvix Lab"), "Commercial name is missing");
assert(privacy.includes("Amsterdam, The Netherlands") || privacy.includes("Ámsterdam, Países Bajos"), "Location is missing");
assert(privacy.includes("info@karina-diaz.com"), "Privacy contact email is missing");
assert(privacy.includes("Vercel"), "Vercel is missing from the draft");
assert(privacy.includes("Upstash"), "Upstash is missing from the draft");
assert(privacy.includes("Resend"), "Resend is missing from the draft");
assert(privacy.includes("Hostinger"), "Hostinger is missing from the draft");
assert(privacy.includes("Autoriteit Persoonsgegevens"), "Supervisory authority is missing");
assert(privacy.includes("12 months") || privacy.includes("12 meses") || privacy.includes("12 maanden"), "12-month proposal is missing");
assert(privacy.includes("pending legal review") || privacy.includes("pendiente de revisión legal"), "Draft legal-review notice is missing");
assert(!privacy.toLowerCase().includes("dpa has been confirmed"), "Draft claims a confirmed DPA");
assert(!/\b\d{4}\s?[A-Z]{2}\b/.test(privacy), "Draft appears to publish a Dutch postal code");
assert(!/home address:\s+\S+/i.test(privacy), "Draft appears to publish a private address");

assert(envExample.includes("CONTACT_FORM_ENABLED=false"), "CONTACT_FORM_ENABLED is not documented as disabled");
assert(!app.includes("cookie-banner") && !app.includes("CookieBanner"), "A cookie banner was added");

const publicFiles = readdirSync(path.join(root, "public"));
assert(!publicFiles.includes("analytics.js"), "Unexpected analytics file in public/");

if (failures.length > 0) {
    console.error("GDPR point 10 checks failed:");
    for (const failure of failures) {
        console.error(`- ${failure}`);
    }
    process.exit(1);
}

console.log("GDPR point 10 checks passed.");
