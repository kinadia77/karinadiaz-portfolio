import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HiOutlineLocationMarker } from "react-icons/hi";
import "./App.css";
import { LANGUAGES, translations } from "./i18n";
import { privacyTranslations } from "./privacy";
import PrivacyPage from "./PrivacyPage";

const NAV_ITEMS = [
    { id: "home", href: "#home" },
    { id: "projects", href: "#projects" },
    { id: "expertise", href: "#expertise" },
    { id: "about", href: "#about" },
    { id: "contact", href: "#contact" },
];

const SECTION_ORDER = ["home", "projects", "expertise", "about", "contact"];

const EMPTY_FORM = {
    name: "",
    email: "",
    subject: "",
    message: "",
};

const ALLOWED_SUBJECTS = ["investment", "partnership", "collaboration", "inquiry"];
const FORM_LIMITS = {
    name: 80,
    email: 254,
    message: 2000,
};

function normalizeEmail(email) {
    return email.trim().toLowerCase();
}

function validateContactForm(values, errorsCopy) {
    const nextErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const name = values.name.trim();
    const email = normalizeEmail(values.email);
    const message = values.message.trim();

    if (name.length < 2 || name.length > FORM_LIMITS.name) {
        nextErrors.name = errorsCopy.name;
    }
    if (!emailPattern.test(email) || email.length > FORM_LIMITS.email) {
        nextErrors.email = errorsCopy.email;
    }
    if (!ALLOWED_SUBJECTS.includes(values.subject)) {
        nextErrors.subject = errorsCopy.subject;
    }
    if (message.length < 10 || message.length > FORM_LIMITS.message) {
        nextErrors.message = errorsCopy.message;
    }

    return nextErrors;
}

function isPrivacyPath(pathname = window.location.pathname) {
    return pathname.replace(/\/+$/, "") === "/privacy";
}

function emphasizeBrands(text) {
    return text.split(/(DeltaPermits TX|Orvix Lab Studio)/g).map((part, index) =>
        part === "DeltaPermits TX" || part === "Orvix Lab Studio" ? (
            <strong key={`${part}-${index}`}>{part}</strong>
        ) : (
            part
        )
    );
}

function ExpertiseGlyph({ index }) {
    const common = {
        className: "expertise-icon",
        viewBox: "0 0 24 24",
        fill: "none",
        "aria-hidden": "true",
    };

    if (index === 0) {
        return (
            <svg {...common}>
                <path d="m8.2 7.2-5.4 4.8 5.4 4.8" />
                <path d="m15.8 7.2 5.4 4.8-5.4 4.8" />
                <path d="m13.6 5.6-3.2 12.8" />
            </svg>
        );
    }

    if (index === 1) {
        return (
            <svg {...common}>
                <rect x="3.4" y="4.2" width="17.2" height="6.2" rx="1.2" />
                <rect x="3.4" y="13.6" width="17.2" height="6.2" rx="1.2" />
                <path d="M7 7.3h.01M7 16.7h.01" />
            </svg>
        );
    }

    if (index === 2) {
        return (
            <svg {...common}>
                <ellipse cx="12" cy="6.4" rx="7.2" ry="2.6" />
                <path d="M4.8 6.4v11.2c0 1.44 3.22 2.6 7.2 2.6s7.2-1.16 7.2-2.6V6.4" />
                <path d="M4.8 12c0 1.44 3.22 2.6 7.2 2.6s7.2-1.16 7.2-2.6" />
            </svg>
        );
    }

    return (
        <svg {...common}>
            <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
            <path d="M22 12.5 13.42 16.41a2 2 0 0 1-1.66 0L2 12.5" />
            <path d="M22 17.5 13.42 21.41a2 2 0 0 1-1.66 0L2 17.5" />
        </svg>
    );
}

function EuFlag() {
    const stars = Array.from({ length: 12 }, (_, index) => {
        const angle = ((index * 30) - 90) * (Math.PI / 180);
        const cx = 30 + Math.cos(angle) * 16.2;
        const cy = 30 + Math.sin(angle) * 16.2;
        const points = Array.from({ length: 10 }, (_, pointIndex) => {
            const radius = pointIndex % 2 === 0 ? 2.55 : 1.05;
            const pointAngle = (-90 + pointIndex * 36) * (Math.PI / 180);
            return `${cx + radius * Math.cos(pointAngle)},${cy + radius * Math.sin(pointAngle)}`;
        }).join(" ");

        return <polygon key={index} points={points} fill="#FFCC00" />;
    });

    return (
        <svg className="eu-flag" viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="30" fill="#003399" />
            {stars}
        </svg>
    );
}

function App() {
    const [language, setLanguage] = useState(() => {
        const stored = window.localStorage.getItem("portfolio-language");
        return LANGUAGES.includes(stored) ? stored : "EN";
    });
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState("home");
    const [formValues, setFormValues] = useState(EMPTY_FORM);
    const [formErrors, setFormErrors] = useState({});
    const [formNotice, setFormNotice] = useState("");
    const [formNoticeType, setFormNoticeType] = useState("");
    const [formSubmitting, setFormSubmitting] = useState(false);
    const [honeypot, setHoneypot] = useState("");
    const [photoOpen, setPhotoOpen] = useState(false);
    const [isPrivacy, setIsPrivacy] = useState(() => isPrivacyPath());
    const photoButtonRef = useRef(null);
    const idempotencyKeyRef = useRef(crypto.randomUUID());
    const copy = useMemo(
        () => ({
            ...translations[language],
            privacy: privacyTranslations[language],
        }),
        [language]
    );
    const homeHref = isPrivacy ? "/" : "#home";
    const sectionHref = (id) => (isPrivacy ? `/#${id}` : `#${id}`);

    const featuredProjects = useMemo(
        () => copy.projects.items.filter((project) => project.href),
        [copy]
    );
    const previousProjects = useMemo(
        () => copy.projects.items.filter((project) => !project.href),
        [copy]
    );

    useEffect(() => {
        document.documentElement.lang = copy.htmlLang;
        window.localStorage.setItem("portfolio-language", language);
        setFormErrors({});
        setFormNotice("");
        setPhotoOpen(false);
        document.title = isPrivacy
            ? copy.privacy.documentTitle
            : "Karina Díaz Solarte — Founder & CEO | Software Developer & Tech Entrepreneur";
    }, [copy.htmlLang, copy.privacy.documentTitle, isPrivacy, language]);

    useEffect(() => {
        const syncPath = () => setIsPrivacy(isPrivacyPath());
        window.addEventListener("popstate", syncPath);
        return () => window.removeEventListener("popstate", syncPath);
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24);

            const marker = Math.max(128, window.innerHeight * 0.35);
            let current = "home";
            for (const id of SECTION_ORDER) {
                const section = document.getElementById(id);
                if (section && section.getBoundingClientRect().top <= marker) {
                    current = id;
                }
            }

            const atBottom =
                window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            setActiveSection(atBottom ? "contact" : current);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
        };
    }, []);

    const closeMenu = () => setMenuOpen(false);

    const closePhoto = useCallback(() => {
        setPhotoOpen(false);
        photoButtonRef.current?.focus();
    }, []);

    useEffect(() => {
        if (!photoOpen) {
            return undefined;
        }

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                closePhoto();
            }
        };

        const handlePointerDown = (event) => {
            if (!photoButtonRef.current?.contains(event.target)) {
                setPhotoOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        document.addEventListener("pointerdown", handlePointerDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("pointerdown", handlePointerDown);
        };
    }, [closePhoto, photoOpen]);

    const updateFormField = (field, value) => {
        setFormValues((current) => ({ ...current, [field]: value }));
        setFormErrors((current) => ({ ...current, [field]: undefined }));
        setFormNotice("");
        setFormNoticeType("");
    };

    const handleContactSubmit = async (event) => {
        event.preventDefault();
        if (formSubmitting) {
            return;
        }

        const nextErrors = validateContactForm(formValues, copy.contact.form.errors);
        setFormErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            setFormNotice("");
            setFormNoticeType("");
            return;
        }

        const payload = {
            name: formValues.name.trim(),
            email: normalizeEmail(formValues.email),
            subject: formValues.subject,
            message: formValues.message.trim(),
            company: honeypot,
        };

        setFormValues({
            name: payload.name,
            email: payload.email,
            subject: payload.subject,
            message: payload.message,
        });
        setFormSubmitting(true);
        setFormNotice("");
        setFormNoticeType("");

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Idempotency-Key": idempotencyKeyRef.current,
                },
                body: JSON.stringify(payload),
            });
            const result = await response.json().catch(() => ({}));

            if (response.ok && result.accepted === true) {
                setFormValues(EMPTY_FORM);
                setHoneypot("");
                idempotencyKeyRef.current = crypto.randomUUID();
                setFormNotice(copy.contact.form.success);
                setFormNoticeType("success");
                return;
            }

            if (response.status === 429) {
                setFormNotice(copy.contact.form.rateLimited);
            } else if (response.status === 503) {
                setFormNotice(copy.contact.form.unavailable);
            } else {
                setFormNotice(copy.contact.form.error);
            }
            setFormNoticeType("error");
        } catch {
            setFormNotice(copy.contact.form.error);
            setFormNoticeType("error");
        } finally {
            setFormSubmitting(false);
        }
    };

    return (
        <div className="App">
            <a className="skip-link" href={isPrivacy ? "#privacy" : "#home"}>
                Skip to content
            </a>

            <header className={`header ${scrolled ? "scrolled" : ""}`}>
                <a className="brand" href={homeHref} onClick={closeMenu}>
                    Karina Díaz Solarte
                </a>

                <button
                    className="menu-toggle"
                    type="button"
                    aria-expanded={menuOpen}
                    aria-controls="site-nav"
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    {menuOpen ? copy.close : copy.menu}
                </button>

                <div className={`header-tools ${menuOpen ? "open" : ""}`} id="site-nav">
                    <nav aria-label="Primary">
                        {NAV_ITEMS.map((item) => (
                            <a
                                key={item.id}
                                href={sectionHref(item.id)}
                                className={!isPrivacy && activeSection === item.id ? "active" : ""}
                                aria-current={!isPrivacy && activeSection === item.id ? "true" : undefined}
                                onClick={closeMenu}
                            >
                                {copy.nav[item.id]}
                            </a>
                        ))}
                    </nav>

                    <div className="lang-switch" role="group" aria-label="Language">
                        {LANGUAGES.map((code) => (
                            <button
                                key={code}
                                type="button"
                                className={language === code ? "active" : ""}
                                aria-pressed={language === code}
                                onClick={() => setLanguage(code)}
                            >
                                {code}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            {isPrivacy ? (
                <PrivacyPage copy={copy} />
            ) : (
            <main>
                <section className="hero" id="home">
                    <div className="hero-copy">
                        <p className="eyebrow">
                            <span>{copy.hero.eyebrow}</span>
                        </p>
                        <h1>{copy.hero.title}</h1>
                        <p className="hero-description">{copy.hero.description}</p>

                        <ul className="hero-roles">
                            {copy.hero.roles.map((role) => (
                                <li key={role.brand}>
                                    {role.prefix} <strong>{role.brand}</strong>
                                </li>
                            ))}
                        </ul>

                        <div className="hero-actions">
                            <a
                                className="btn btn-primary"
                                href="https://deltapermits.com"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {copy.hero.primaryCta}
                                <span aria-hidden="true">→</span>
                            </a>
                            <a
                                className="btn btn-secondary"
                                href="/documents/Karina_Diaz_Professional_Profile.pdf"
                                download="Karina_Diaz_Professional_Profile.pdf"
                            >
                                <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                                    <path
                                        d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                                {copy.hero.secondaryCta}
                            </a>
                        </div>

                        <div className="hero-meta">
                            <p>
                                <HiOutlineLocationMarker aria-hidden="true" />
                                {copy.hero.location}
                            </p>
                            <span className="meta-divider" aria-hidden="true" />
                            <p className="eu-mark">
                                <EuFlag />
                                EU
                            </p>
                        </div>
                        <p className="hero-note">{copy.hero.note}</p>
                    </div>

                    <div className="hero-visual" aria-hidden="true">
                        <img src="/hero-network.jpg" alt="" />
                    </div>
                </section>

                <section className="section projects" id="projects">
                    <div className="section-heading">
                        <h2>{copy.projects.heading}</h2>
                        <p>{copy.projects.intro}</p>
                    </div>

                    <div className="featured-projects">
                        {featuredProjects.map((project) => (
                            <article key={project.id} className="case-study">
                                <p className="case-kicker">{project.kicker}</p>
                                <h3>{project.title}</h3>
                                <p className="case-type">{project.type}</p>
                                <p>{project.description}</p>
                                <a
                                    href={project.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {copy.projects.visit}
                                    <span aria-hidden="true">→</span>
                                </a>
                            </article>
                        ))}
                    </div>

                    <div className="previous-projects">
                        {previousProjects.map((project) => (
                            <article key={project.id} className="previous-project">
                                <p className="case-kicker">{project.kicker}</p>
                                <h3>{project.title}</h3>
                                <p className="case-type">{project.type}</p>
                                <p>{project.description}</p>
                                {project.status ? (
                                    <p className="case-status">{project.status}</p>
                                ) : null}
                            </article>
                        ))}
                    </div>
                </section>

                <section className="section expertise" id="expertise" aria-label={copy.expertiseHeading}>
                    <div className="section-heading">
                        <h2>{copy.expertiseHeading}</h2>
                    </div>
                    <div className="expertise-grid">
                        {copy.expertise.map((item, index) => (
                            <article key={item.title} className="expertise-item">
                                <ExpertiseGlyph index={index} />
                                <h3>{item.title}</h3>
                                <p>{item.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="section about" id="about">
                    <div className="about-layout">
                        <button
                            ref={photoButtonRef}
                            className={`about-photo-button${photoOpen ? " is-expanded" : ""}`}
                            type="button"
                            aria-expanded={photoOpen}
                            aria-label={photoOpen ? copy.about.closePhoto : copy.about.enlargePhoto}
                            onClick={() => setPhotoOpen((open) => !open)}
                        >
                            <img
                                className="about-photo"
                                src="/karina-diaz.jpg"
                                alt={copy.about.photoAlt}
                                width="150"
                                height="150"
                            />
                        </button>
                        <div className="about-content">
                            <div className="section-heading about-heading">
                                <h2>{copy.about.heading}</h2>
                                <p>{copy.about.lead}</p>
                            </div>
                            <div className="about-copy">
                                {copy.about.paragraphs.map((paragraph) => (
                                    <p key={paragraph}>{emphasizeBrands(paragraph)}</p>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
                <section className="section contact" id="contact" aria-label={copy.contact.heading}>
                    <div className="contact-layout">
                        <div className="contact-copy">
                            <p className="contact-eyebrow">{copy.contact.eyebrow}</p>
                            <h2>{copy.contact.lead}</h2>
                            <p className="contact-support">{copy.contact.support}</p>
                            <a className="btn btn-contact contact-cta" href="mailto:info@karina-diaz.com">
                                {copy.contact.cta}
                            </a>
                            <div className="contact-details">
                                <a href="mailto:info@karina-diaz.com">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <rect x="3.5" y="5.5" width="17" height="13" rx="1.6" />
                                        <path d="m4.2 7.2 7.8 6.1 7.8-6.1" />
                                    </svg>
                                    {copy.contact.email}
                                </a>
                                <p>
                                    <HiOutlineLocationMarker aria-hidden="true" />
                                    {copy.contact.location}
                                </p>
                                <a
                                    href="https://github.com/kinadia77"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path
                                            fill="currentColor"
                                            stroke="none"
                                            d="M9 19c-4.3 1.4-4.3-2.1-6-2.6m12 5.2v-3.4c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 3.3 5.8 3.6 5.8 3.6a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 10c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2v3.4"
                                        />
                                    </svg>
                                    GitHub
                                </a>
                            </div>
                        </div>

                        <form className="contact-form" noValidate onSubmit={handleContactSubmit}>
                            <div className="contact-hp" aria-hidden="true">
                                <label htmlFor="contact-company">Company</label>
                                <input
                                    id="contact-company"
                                    name="company"
                                    type="text"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={honeypot}
                                    onChange={(event) => setHoneypot(event.target.value)}
                                />
                            </div>
                            <div className="contact-field">
                                <label htmlFor="contact-name">{copy.contact.form.name}</label>
                                <input
                                    id="contact-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    maxLength={FORM_LIMITS.name}
                                    value={formValues.name}
                                    aria-invalid={Boolean(formErrors.name)}
                                    aria-describedby={formErrors.name ? "contact-name-error" : undefined}
                                    onChange={(event) => updateFormField("name", event.target.value)}
                                />
                                {formErrors.name ? (
                                    <p className="contact-error" id="contact-name-error">
                                        {formErrors.name}
                                    </p>
                                ) : null}
                            </div>

                            <div className="contact-field">
                                <label htmlFor="contact-email">{copy.contact.form.email}</label>
                                <input
                                    id="contact-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    maxLength={FORM_LIMITS.email}
                                    value={formValues.email}
                                    aria-invalid={Boolean(formErrors.email)}
                                    aria-describedby={formErrors.email ? "contact-email-error" : undefined}
                                    onChange={(event) => updateFormField("email", event.target.value)}
                                />
                                {formErrors.email ? (
                                    <p className="contact-error" id="contact-email-error">
                                        {formErrors.email}
                                    </p>
                                ) : null}
                            </div>

                            <div className="contact-field">
                                <label htmlFor="contact-subject">{copy.contact.form.subject}</label>
                                <select
                                    id="contact-subject"
                                    name="subject"
                                    value={formValues.subject}
                                    aria-invalid={Boolean(formErrors.subject)}
                                    aria-describedby={formErrors.subject ? "contact-subject-error" : undefined}
                                    onChange={(event) => updateFormField("subject", event.target.value)}
                                >
                                    <option value="">{copy.contact.form.subjectPlaceholder}</option>
                                    <option value="investment">{copy.contact.form.subjects.investment}</option>
                                    <option value="partnership">{copy.contact.form.subjects.partnership}</option>
                                    <option value="collaboration">{copy.contact.form.subjects.collaboration}</option>
                                    <option value="inquiry">{copy.contact.form.subjects.inquiry}</option>
                                </select>
                                {formErrors.subject ? (
                                    <p className="contact-error" id="contact-subject-error">
                                        {formErrors.subject}
                                    </p>
                                ) : null}
                            </div>

                            <div className="contact-field">
                                <label htmlFor="contact-message">{copy.contact.form.message}</label>
                                <textarea
                                    id="contact-message"
                                    name="message"
                                    rows="5"
                                    maxLength={FORM_LIMITS.message}
                                    value={formValues.message}
                                    aria-invalid={Boolean(formErrors.message)}
                                    aria-describedby={formErrors.message ? "contact-message-error" : undefined}
                                    onChange={(event) => updateFormField("message", event.target.value)}
                                />
                                {formErrors.message ? (
                                    <p className="contact-error" id="contact-message-error">
                                        {formErrors.message}
                                    </p>
                                ) : null}
                            </div>

                            <button
                                className="btn btn-contact contact-submit"
                                type="submit"
                                disabled={formSubmitting}
                            >
                                {copy.contact.form.submit}
                            </button>
                            {formNotice ? (
                                <p
                                    className="contact-notice"
                                    role={formNoticeType === "error" ? "alert" : "status"}
                                >
                                    {formNotice}
                                </p>
                            ) : null}
                            <p className="contact-privacy-note">
                                {copy.contact.form.privacyNotice}{" "}
                                <a href="/privacy">{copy.contact.form.privacyLink}</a>
                            </p>
                        </form>
                    </div>
                </section>
            </main>
            )}

            <footer className="site-footer">
                <div className="site-footer-main">
                    <p className="site-footer-name">Karina Díaz Solarte</p>
                    <p className="site-footer-role">{copy.footer.role}</p>
                    <p className="site-footer-location">{copy.footer.location}</p>
                    <div className="site-footer-links">
                        <a
                            href="https://github.com/kinadia77"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path
                                    fill="currentColor"
                                    stroke="none"
                                    d="M9 19c-4.3 1.4-4.3-2.1-6-2.6m12 5.2v-3.4c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 3.3 5.8 3.6 5.8 3.6a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 10c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2v3.4"
                                />
                            </svg>
                            {copy.footer.github}
                        </a>
                        <a
                            href="https://www.linkedin.com/in/karina-diaz-solarte/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path
                                    fill="currentColor"
                                    stroke="none"
                                    d="M6.4 9.2H4.1V20h2.3V9.2zM5.25 4.2A1.45 1.45 0 1 0 5.26 7.1 1.45 1.45 0 0 0 5.25 4.2zM20 20h-2.3v-5.5c0-1.7-.6-2.8-2-2.8-1.1 0-1.7.7-2 1.4-.1.3-.1.7-.1 1V20H11.3s.05-9.6 0-10.8h2.3v1.5c.4-.8 1.4-1.9 3.4-1.9 2.4 0 4 1.6 4 5V20z"
                                />
                            </svg>
                            {copy.footer.linkedin}
                        </a>
                        <a
                            href="https://www.instagram.com/karin.diaz.solarte/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4.6" />
                                <circle cx="12" cy="12" r="3.7" />
                                <circle cx="17.1" cy="6.9" r="0.9" fill="currentColor" stroke="none" />
                            </svg>
                            {copy.footer.instagram}
                        </a>
                        <a href="mailto:info@karina-diaz.com" aria-label={copy.footer.email}>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <rect x="3.5" y="5.5" width="17" height="13" rx="1.6" />
                                <path d="m4.2 7.2 7.8 6.1 7.8-6.1" />
                            </svg>
                        </a>
                    </div>
                </div>
                <div className="site-footer-rule" aria-hidden="true" />
                <div className="site-footer-bottom">
                    <p>
                        © {new Date().getFullYear()} Karina Díaz Solarte. {copy.footer.rights}
                    </p>
                    <p>
                        <a href="/privacy" aria-current={isPrivacy ? "page" : undefined}>
                            {copy.footer.privacy}
                        </a>
                    </p>
                    <p>
                        {copy.footer.credit}{" "}
                        <a
                            href="https://orvixlabstudio.com"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Orvix Lab Studio
                        </a>
                        .
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default App;
