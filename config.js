/* ==========================================================================
   SITE FOR YOU. — zentrale Konfiguration
   Alle veränderlichen Werte stehen hier. Keine Geheimnisse eintragen:
   Die Formspree-URL ist öffentlich und darf im Frontend stehen.
   ========================================================================== */
window.SITE_CONFIG = {
  /* Produktions-Domain (ohne Slash am Ende). */
  siteUrl: "https://siteforyou.at",

  /* Öffentliche Kontakt-E-Mail (Fallback bei Formularfehlern). */
  email: "sobotovychillya@gmail.com",

  /* FORMSPREE_ENDPOINT — Form-URL aus dem Formspree-Dashboard:
     https://formspree.io/f/FORM_ID
     Leer = Formular sendet nichts und zeigt einen Fehlerhinweis. */
  FORMSPREE_ENDPOINT: "https://formspree.io/f/mzeeqpjl",

  /* PORTFOLIO: Live-Demos (GitHub Pages) und optionale Vorschaubilder.
     image = Screenshot (1440×900 WebP) plus gleichnamige Datei "-720.webp" (720×450)
     für kleine Bildschirme. Leer = gestalteter Platzhalter. */
  projects: {
    hofHoehe:  { url: "https://illyastack.github.io/HOF-H-HE/#/",                                        image: "assets/portfolio/hof-hoehe.webp" },  // HOF & HÖHE
    kanteKalk: { url: "https://illyastack.github.io/KANTE-KALK-Meisterhafte-Malerarbeiten-in-Wien/",     image: "assets/portfolio/kante-kalk.webp" }, // KANTE & KALK
    h11:       { url: "https://illyastack.github.io/H11-demo/",                                          image: "assets/portfolio/h11.webp" },        // H11 Neubau
    hairnails: { url: "https://illyastack.github.io/HairNails-demo/",                                    image: "assets/portfolio/hairnails.webp" },  // Hairnails
    loz:       { url: "https://illyastack.github.io/loz-redesign-demo/",                                 image: "assets/portfolio/loz.webp" }         // Loz
  },

  /* PARTNERSCHAFT: Zentrale Konfiguration für /partner/ (Rechner-Grenzen, Modelle, Formular) */
  partnership: {
    calculator: {
      minProjectValue: 300,
      maxProjectValue: 10000,
      stepProjectValue: 50,
      defaultProjectValue: 1000,
      minCommission: 1,
      maxCommission: 25,
      stepCommission: 1,
      defaultCommission: 10,
      minProjects: 1,
      maxProjects: 10,
      stepProjects: 1,
      defaultProjects: 2
    },
    models: ["referral", "project", "whitelabel", "open"],
    form: {
      identifier: "partnership-inquiry",
      subjectPrefix: "[Site For You] Neue Partnerschaftsanfrage"
    }
  }
};
