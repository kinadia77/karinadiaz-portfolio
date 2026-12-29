function PrivacyPage({ copy }) {
    const privacy = copy.privacy;

    return (
        <main>
            <article className="privacy section" id="privacy">
                <p className="privacy-draft" role="note">
                    {privacy.draft}
                </p>
                <h1>{privacy.heading}</h1>
                <p className="privacy-updated">{privacy.updated}</p>
                {privacy.sections.map((section) => (
                    <section key={section.title} className="privacy-block">
                        <h2>{section.title}</h2>
                        {section.paragraphs.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                        ))}
                    </section>
                ))}
            </article>
        </main>
    );
}

export default PrivacyPage;
