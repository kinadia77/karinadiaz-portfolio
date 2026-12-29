export const privacyTranslations = {
    EN: {
        documentTitle: "Privacy Policy — Karina Díaz Solarte",
        heading: "Privacy Policy",
        draft:
            "Draft pending legal review. This text describes the current portfolio setup. It is not a final legal notice, and it does not confirm that processor agreements or transfer safeguards are in place.",
        updated: "Draft date: 27 December 2026",
        sections: [
            {
                title: "1. Controller",
                paragraphs: [
                    "The controller of the personal data described in this draft is Karina Alexandra Díaz Solarte, trading under the commercial name Orvix Lab, based in Amsterdam, The Netherlands.",
                    "Contact for privacy requests: info@karina-diaz.com.",
                    "This draft does not publish a private home address.",
                ],
            },
            {
                title: "2. Scope",
                paragraphs: [
                    "This draft covers the personal portfolio at karina-diaz.com, including the contact form, the language preference stored in the browser, and the technical processing needed to host and protect the site.",
                    "The public contact form is currently disabled. While it remains disabled, a submitted form is rejected and no email is sent. Rate limiting can still process a hashed technical identifier if a request reaches the contact endpoint.",
                ],
            },
            {
                title: "3. Personal data and purposes",
                paragraphs: [
                    "Contact form, when enabled: name, email address, subject and message, used only to receive and reply to the enquiry. The form also sends a hidden anti-spam field and a request identifier generated in the browser.",
                    "Form security: the server reads the IP address and request origin in order to apply a rate limit. The IP address is stored only as a SHA-256 hash. Redis stores counters, hashes and short-lived send states. It does not store the name, email address or message in plain text.",
                    "Server logs for the contact endpoint record only an event name, status and reason. They do not record the message content.",
                    "Email delivery, when sending is enabled: the enquiry is sent to info@karina-diaz.com through Resend. The visitor email address is used as Reply-To.",
                    "Mailbox: messages received at info@karina-diaz.com are handled in the Hostinger mailbox named for this portfolio.",
                    "Hosting: Vercel processes technical connection data needed to deliver the site, such as IP address, browser information and requested URL.",
                    "Language preference: the selected language (EN, NL or ES) is stored in the browser under the localStorage key portfolio-language.",
                    "This site does not use analytics, advertising, tracking tools or a cookie banner. The application does not set cookies of its own.",
                ],
            },
            {
                title: "4. Proposed legal bases",
                paragraphs: [
                    "The following legal bases are proposed only. They remain pending legal review and are not presented as confirmed.",
                    "Replying to enquiries: Article 6(1)(b) GDPR, steps prior to a contract at the request of the data subject, and/or Article 6(1)(f) GDPR, legitimate interest in responding to professional enquiries.",
                    "Protecting the contact form against abuse: Article 6(1)(f) GDPR, legitimate interest in keeping the service available and limiting automated or repeated submissions.",
                    "Hosting and delivering the website: Article 6(1)(f) GDPR, legitimate interest in operating a secure public site.",
                    "Remembering the language selected by the visitor: Article 6(1)(f) GDPR, legitimate interest in keeping a preference the visitor requested. This preference is stored locally in the browser.",
                ],
            },
            {
                title: "5. Providers",
                paragraphs: [
                    "The following providers are used or named for this portfolio:",
                    "Vercel — hosting of the website and serverless functions.",
                    "Upstash — Redis used for contact-form rate limiting. The database connected for this project is in Frankfurt.",
                    "Resend — email delivery for the contact form, when sending is enabled. Resend’s public documentation states that customer data is stored in the United States.",
                    "Hostinger — mailbox for info@karina-diaz.com.",
                    "These providers act as processors or as independent controllers for their own service data, depending on the processing. The exact role of each provider for this portfolio remains pending legal review.",
                    "This draft does not state that a Data Processing Agreement with any of these providers has been confirmed for this portfolio.",
                ],
            },
            {
                title: "6. International transfers",
                paragraphs: [
                    "Some processing may take place outside the European Economic Area. Resend’s public documentation states that customer data is stored in the United States. Vercel is a United States company and may process technical data on a global network. Upstash states that it may process data globally, even when a database region is in the EU. The location of Hostinger mailbox processing has not been confirmed for this draft.",
                    "The transfer tools that would apply to this portfolio — such as an adequacy decision, Standard Contractual Clauses or another recognised safeguard — are pending confirmation. This draft does not claim that those safeguards are already verified.",
                ],
            },
            {
                title: "7. Retention",
                paragraphs: [
                    "Verified in the current contact-form code: rate-limit records expire after 15 minutes, and duplicate-send records expire after 10 minutes. Redis stores hashes and counters, not the plain-text enquiry.",
                    "Resend’s public documentation states that, on Free, Pro and Scale plans, email and log data are retained for 30 days while the account is active. The plan and settings of this specific account are pending confirmation.",
                    "The retention period of Vercel technical logs, and of messages kept in the Hostinger mailbox, has not been verified for this draft.",
                    "Proposed period, pending review: enquiries that do not lead to a later commercial relationship would be kept for 12 months, then deleted, unless a longer period is required by law.",
                    "The language preference remains in the browser until the visitor clears local storage.",
                ],
            },
            {
                title: "8. Local language preference",
                paragraphs: [
                    "The site stores only the selected language in localStorage, under portfolio-language. This is not a cookie, it is not used for tracking, and it is not sent to the server as part of the contact form.",
                    "The visitor can change the language on the site or delete the stored preference by clearing site data in the browser.",
                ],
            },
            {
                title: "9. Rights and complaints",
                paragraphs: [
                    "Under the GDPR, and subject to the conditions in the regulation, a person may request access, rectification, erasure, restriction of processing, objection, and data portability. Where processing is based on consent, consent may be withdrawn. This draft does not currently rely on consent as a confirmed legal basis.",
                    "Requests can be sent to info@karina-diaz.com.",
                    "A complaint may be lodged with the Dutch supervisory authority, the Autoriteit Persoonsgegevens: https://www.autoriteitpersoonsgegevens.nl/een-tip-of-klacht-indienen-bij-de-ap.",
                ],
            },
            {
                title: "10. Status of this draft",
                paragraphs: [
                    "This page is a working draft for legal review. It will be updated after that review, and before public form sending is activated.",
                ],
            },
        ],
    },
    NL: {
        documentTitle: "Privacybeleid — Karina Díaz Solarte",
        heading: "Privacybeleid",
        draft:
            "Concept in afwachting van juridische toetsing. Deze tekst beschrijft de huidige inrichting van het portfolio. Het is geen definitieve juridische kennisgeving en bevestigt niet dat verwerkersovereenkomsten of waarborgen voor doorgifte al zijn vastgesteld.",
        updated: "Conceptdatum: 27 december 2026",
        sections: [
            {
                title: "1. Verwerkingsverantwoordelijke",
                paragraphs: [
                    "De verwerkingsverantwoordelijke voor de persoonsgegevens in dit concept is Karina Alexandra Díaz Solarte, handelend onder de handelsnaam Orvix Lab, gevestigd in Amsterdam, Nederland.",
                    "Contact voor privacyverzoeken: info@karina-diaz.com.",
                    "Dit concept vermeldt geen privéadres.",
                ],
            },
            {
                title: "2. Reikwijdte",
                paragraphs: [
                    "Dit concept betreft het persoonlijke portfolio op karina-diaz.com, inclusief het contactformulier, de taalvoorkeur in de browser en de technische verwerking die nodig is om de site te hosten en te beschermen.",
                    "Het openbare contactformulier is momenteel uitgeschakeld. Zolang dat zo blijft, wordt een verzonden formulier geweigerd en wordt er geen e-mail verstuurd. Rate limiting kan nog steeds een gehashte technische identificatie verwerken als een verzoek het contactendpoint bereikt.",
                ],
            },
            {
                title: "3. Persoonsgegevens en doeleinden",
                paragraphs: [
                    "Contactformulier, wanneer het is ingeschakeld: naam, e-mailadres, onderwerp en bericht, uitsluitend om de vraag te ontvangen en te beantwoorden. Het formulier stuurt ook een verborgen antispamveld en een verzoek-id dat in de browser wordt gegenereerd.",
                    "Beveiliging van het formulier: de server leest het IP-adres en de herkomst van het verzoek om een limiet toe te passen. Het IP-adres wordt alleen als SHA-256-hash bewaard. Redis bewaart tellers, hashes en kortstondige verzendstatussen. Redis bewaart geen naam, e-mailadres of bericht in leesbare tekst.",
                    "Serverlogs van het contactendpoint registreren alleen een gebeurtenisnaam, status en reden. De inhoud van het bericht wordt niet gelogd.",
                    "E-mailverzending, wanneer verzenden is ingeschakeld: de vraag wordt via Resend naar info@karina-diaz.com gestuurd. Het e-mailadres van de bezoeker wordt als Reply-To gebruikt.",
                    "Mailbox: berichten aan info@karina-diaz.com worden behandeld in de Hostinger-mailbox die voor dit portfolio is genoemd.",
                    "Hosting: Vercel verwerkt technische verbindingsgegevens die nodig zijn om de site te leveren, zoals IP-adres, browserinformatie en de opgevraagde URL.",
                    "Taalvoorkeur: de gekozen taal (EN, NL of ES) wordt in de browser bewaard onder de localStorage-sleutel portfolio-language.",
                    "Deze site gebruikt geen analytics, advertenties, trackingtools of cookiebanner. De applicatie plaatst zelf geen cookies.",
                ],
            },
            {
                title: "4. Voorgestelde rechtsgrondslagen",
                paragraphs: [
                    "De volgende rechtsgrondslagen zijn alleen voorgesteld. Zij wachten nog op juridische toetsing en worden niet als vastgesteld gepresenteerd.",
                    "Beantwoorden van vragen: artikel 6, lid 1, onder b, AVG, precontractuele stappen op verzoek van de betrokkene, en/of artikel 6, lid 1, onder f, AVG, gerechtvaardigd belang om professionele vragen te beantwoorden.",
                    "Bescherming van het contactformulier tegen misbruik: artikel 6, lid 1, onder f, AVG, gerechtvaardigd belang om de dienst beschikbaar te houden en geautomatiseerde of herhaalde inzendingen te beperken.",
                    "Hosten en leveren van de website: artikel 6, lid 1, onder f, AVG, gerechtvaardigd belang om een veilige openbare site te exploiteren.",
                    "Onthouden van de door de bezoeker gekozen taal: artikel 6, lid 1, onder f, AVG, gerechtvaardigd belang om een voorkeur te bewaren die de bezoeker zelf heeft gevraagd. Deze voorkeur wordt lokaal in de browser bewaard.",
                ],
            },
            {
                title: "5. Leveranciers",
                paragraphs: [
                    "Voor dit portfolio worden de volgende leveranciers gebruikt of genoemd:",
                    "Vercel — hosting van de website en serverless functies.",
                    "Upstash — Redis voor rate limiting van het contactformulier. De voor dit project gekoppelde database staat in Frankfurt.",
                    "Resend — e-mailverzending voor het contactformulier, wanneer verzenden is ingeschakeld. De openbare documentatie van Resend vermeldt dat klantgegevens in de Verenigde Staten worden opgeslagen.",
                    "Hostinger — mailbox voor info@karina-diaz.com.",
                    "Deze partijen treden op als verwerker of als zelfstandig verwerkingsverantwoordelijke voor hun eigen dienstgegevens, afhankelijk van de verwerking. De precieze rol van elke partij voor dit portfolio wacht nog op juridische toetsing.",
                    "Dit concept stelt niet dat een verwerkersovereenkomst met een van deze leveranciers voor dit portfolio is bevestigd.",
                ],
            },
            {
                title: "6. Internationale doorgiften",
                paragraphs: [
                    "Sommige verwerking kan buiten de Europese Economische Ruimte plaatsvinden. De openbare documentatie van Resend vermeldt dat klantgegevens in de Verenigde Staten worden opgeslagen. Vercel is een Amerikaans bedrijf en kan technische gegevens via een wereldwijd netwerk verwerken. Upstash vermeldt dat gegevens wereldwijd kunnen worden verwerkt, ook als een databaseregio in de EU ligt. De locatie van de Hostinger-mailboxverwerking is voor dit concept niet bevestigd.",
                    "De instrumenten voor doorgifte die op dit portfolio van toepassing zouden zijn — zoals een adequaatheidsbesluit, standaardcontractbepalingen of een andere erkende waarborg — moeten nog worden bevestigd. Dit concept claimt niet dat die waarborgen al zijn geverifieerd.",
                ],
            },
            {
                title: "7. Bewaartermijnen",
                paragraphs: [
                    "Geverifieerd in de huidige code van het contactformulier: rate-limitgegevens verlopen na 15 minuten en gegevens tegen dubbele verzending na 10 minuten. Redis bewaart hashes en tellers, niet de leesbare vraag.",
                    "De openbare documentatie van Resend vermeldt dat e-mail- en loggegevens op de plannen Free, Pro en Scale 30 dagen worden bewaard zolang het account actief is. Het plan en de instellingen van dit specifieke account moeten nog worden bevestigd.",
                    "De bewaartermijn van technische logs bij Vercel en van berichten in de Hostinger-mailbox is voor dit concept niet geverifieerd.",
                    "Voorgestelde termijn, in afwachting van toetsing: vragen die niet tot een latere commerciële relatie leiden, zouden 12 maanden worden bewaard en daarna worden verwijderd, tenzij de wet een langere termijn vereist.",
                    "De taalvoorkeur blijft in de browser staan totdat de bezoeker de lokale opslag wist.",
                ],
            },
            {
                title: "8. Lokale taalvoorkeur",
                paragraphs: [
                    "De site bewaart alleen de gekozen taal in localStorage, onder portfolio-language. Dit is geen cookie, wordt niet gebruikt voor tracking en wordt niet als onderdeel van het contactformulier naar de server gestuurd.",
                    "De bezoeker kan de taal op de site wijzigen of de bewaarde voorkeur verwijderen door de sitegegevens in de browser te wissen.",
                ],
            },
            {
                title: "9. Rechten en klachten",
                paragraphs: [
                    "Op grond van de AVG, en onder de voorwaarden van die verordening, kan een persoon verzoeken om inzage, rectificatie, wissing, beperking van de verwerking, bezwaar en overdraagbaarheid van gegevens. Waar verwerking op toestemming berust, kan die toestemming worden ingetrokken. Dit concept steunt momenteel niet op toestemming als vastgestelde rechtsgrondslag.",
                    "Verzoeken kunnen worden gestuurd naar info@karina-diaz.com.",
                    "Een klacht kan worden ingediend bij de Nederlandse toezichthouder, de Autoriteit Persoonsgegevens: https://www.autoriteitpersoonsgegevens.nl/een-tip-of-klacht-indienen-bij-de-ap.",
                ],
            },
            {
                title: "10. Status van dit concept",
                paragraphs: [
                    "Deze pagina is een werkconcept voor juridische toetsing. Zij wordt bijgewerkt na die toetsing en voordat openbare formulierverzending wordt geactiveerd.",
                ],
            },
        ],
    },
    ES: {
        documentTitle: "Política de privacidad — Karina Díaz Solarte",
        heading: "Política de privacidad",
        draft:
            "Borrador pendiente de revisión legal. Este texto describe la configuración actual del portafolio. No es un aviso jurídico definitivo y no confirma que existan ya acuerdos de encargo ni garantías de transferencia.",
        updated: "Fecha del borrador: 27 de diciembre de 2026",
        sections: [
            {
                title: "1. Responsable",
                paragraphs: [
                    "La responsable de los datos personales descritos en este borrador es Karina Alexandra Díaz Solarte, que opera con el nombre comercial Orvix Lab, con ubicación en Ámsterdam, Países Bajos.",
                    "Contacto para solicitudes de privacidad: info@karina-diaz.com.",
                    "Este borrador no publica una dirección particular.",
                ],
            },
            {
                title: "2. Ámbito",
                paragraphs: [
                    "Este borrador cubre el portafolio personal en karina-diaz.com, incluido el formulario de contacto, la preferencia de idioma guardada en el navegador y el tratamiento técnico necesario para alojar y proteger el sitio.",
                    "El formulario público de contacto está desactivado en este momento. Mientras siga así, un envío se rechaza y no se manda ningún correo. El límite de solicitudes puede seguir tratando un identificador técnico hasheado si una petición llega al endpoint de contacto.",
                ],
            },
            {
                title: "3. Datos personales y finalidades",
                paragraphs: [
                    "Formulario de contacto, cuando esté activo: nombre, correo electrónico, asunto y mensaje, usados solo para recibir y responder la consulta. El formulario también envía un campo oculto antispam y un identificador de solicitud generado en el navegador.",
                    "Seguridad del formulario: el servidor lee la dirección IP y el origen de la petición para aplicar un límite. La IP se guarda solo como hash SHA-256. Redis almacena contadores, hashes y estados de envío de corta duración. No guarda el nombre, el correo ni el mensaje en texto claro.",
                    "Los registros del endpoint de contacto anotan solo el nombre del evento, el estado y el motivo. No registran el contenido del mensaje.",
                    "Envío de correo, cuando el envío esté activo: la consulta se envía a info@karina-diaz.com mediante Resend. El correo de la persona visitante se usa como Reply-To.",
                    "Buzón: los mensajes recibidos en info@karina-diaz.com se gestionan en el buzón de Hostinger indicado para este portafolio.",
                    "Alojamiento: Vercel trata datos técnicos de conexión necesarios para servir el sitio, como la dirección IP, información del navegador y la URL solicitada.",
                    "Preferencia de idioma: el idioma elegido (EN, NL o ES) se guarda en el navegador bajo la clave localStorage portfolio-language.",
                    "Este sitio no usa analítica, publicidad, herramientas de seguimiento ni banner de cookies. La aplicación no instala cookies propias.",
                ],
            },
            {
                title: "4. Bases jurídicas propuestas",
                paragraphs: [
                    "Las siguientes bases jurídicas son solo una propuesta. Siguen pendientes de revisión legal y no se presentan como confirmadas.",
                    "Responder consultas: artículo 6.1.b del RGPD, medidas precontractuales a petición de la persona interesada, y/o artículo 6.1.f del RGPD, interés legítimo en responder consultas profesionales.",
                    "Proteger el formulario frente a abusos: artículo 6.1.f del RGPD, interés legítimo en mantener el servicio disponible y limitar envíos automatizados o repetidos.",
                    "Alojar y servir el sitio: artículo 6.1.f del RGPD, interés legítimo en operar un sitio público seguro.",
                    "Recordar el idioma elegido por la persona visitante: artículo 6.1.f del RGPD, interés legítimo en conservar una preferencia que la propia persona ha solicitado. Esa preferencia se guarda en el navegador.",
                ],
            },
            {
                title: "5. Proveedores",
                paragraphs: [
                    "En este portafolio se usan o se nombran los siguientes proveedores:",
                    "Vercel — alojamiento del sitio y de las funciones serverless.",
                    "Upstash — Redis usado para limitar las solicitudes del formulario. La base conectada para este proyecto está en Fráncfort.",
                    "Resend — envío de correo del formulario, cuando el envío esté activo. La documentación pública de Resend indica que los datos de cliente se almacenan en Estados Unidos.",
                    "Hostinger — buzón de info@karina-diaz.com.",
                    "Estos proveedores actúan como encargados o como responsables independientes respecto de los datos de su propio servicio, según el tratamiento. El papel exacto de cada uno en este portafolio sigue pendiente de revisión legal.",
                    "Este borrador no afirma que se haya confirmado un contrato de encargo del tratamiento con ninguno de estos proveedores para este portafolio.",
                ],
            },
            {
                title: "6. Transferencias internacionales",
                paragraphs: [
                    "Parte del tratamiento puede realizarse fuera del Espacio Económico Europeo. La documentación pública de Resend indica que los datos de cliente se almacenan en Estados Unidos. Vercel es una empresa estadounidense y puede tratar datos técnicos en una red global. Upstash indica que puede tratar datos a escala global, aunque la región de la base esté en la UE. La ubicación del tratamiento del buzón de Hostinger no está confirmada en este borrador.",
                    "Las garantías de transferencia que corresponderían a este portafolio — como una decisión de adecuación, cláusulas contractuales tipo u otra garantía reconocida — están pendientes de confirmación. Este borrador no afirma que esas garantías estén ya verificadas.",
                ],
            },
            {
                title: "7. Conservación",
                paragraphs: [
                    "Verificado en el código actual del formulario: los registros de límite de solicitudes caducan a los 15 minutos y los de envío duplicado a los 10 minutos. Redis guarda hashes y contadores, no la consulta en texto claro.",
                    "La documentación pública de Resend indica que, en los planes Free, Pro y Scale, los datos de correo y de registro se conservan 30 días mientras la cuenta está activa. El plan y la configuración de esta cuenta concreta están pendientes de confirmación.",
                    "El plazo de conservación de los registros técnicos de Vercel y de los mensajes del buzón de Hostinger no se ha verificado para este borrador.",
                    "Plazo propuesto, pendiente de revisión: las consultas que no den lugar a una relación comercial posterior se conservarían 12 meses y después se eliminarían, salvo que la ley exija un plazo mayor.",
                    "La preferencia de idioma permanece en el navegador hasta que la persona visitante borre el almacenamiento local.",
                ],
            },
            {
                title: "8. Preferencia local de idioma",
                paragraphs: [
                    "El sitio guarda solo el idioma elegido en localStorage, bajo portfolio-language. No es una cookie, no se usa para seguimiento y no se envía al servidor como parte del formulario de contacto.",
                    "La persona visitante puede cambiar el idioma en el sitio o borrar la preferencia eliminando los datos del sitio en el navegador.",
                ],
            },
            {
                title: "9. Derechos y reclamaciones",
                paragraphs: [
                    "Conforme al RGPD, y con las condiciones de ese reglamento, una persona puede solicitar acceso, rectificación, supresión, limitación del tratamiento, oposición y portabilidad. Cuando el tratamiento se base en el consentimiento, este puede retirarse. Este borrador no se apoya ahora en el consentimiento como base jurídica confirmada.",
                    "Las solicitudes pueden enviarse a info@karina-diaz.com.",
                    "Puede presentarse una reclamación ante la autoridad neerlandesa de control, la Autoriteit Persoonsgegevens: https://www.autoriteitpersoonsgegevens.nl/een-tip-of-klacht-indienen-bij-de-ap.",
                ],
            },
            {
                title: "10. Estado de este borrador",
                paragraphs: [
                    "Esta página es un borrador de trabajo para revisión legal. Se actualizará después de esa revisión y antes de activar el envío público del formulario.",
                ],
            },
        ],
    },
};
