import type { Locale } from "./i18n/translations";

export const SITE_URL = "https://www.suleymangulter.com";
export const SITE_NAME = "Süleyman Gülter";
export const EMAIL = "suleymangulter2@gmail.com";
export const GITHUB_URL = "https://github.com/suleymanngulter/";
export const LINKEDIN_URL = "https://www.linkedin.com/in/suleymanngulter/";

/** 1200×630 sosyal paylaşım görseli (public/og-image.png). */
export const OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
};

/** Her dilin kendi adresi: Türkçe kökte, İngilizce /en altında. */
export const LOCALE_PATH: Record<Locale, string> = { tr: "/", en: "/en" };

export function pageUrl(lang: Locale): string {
  return lang === "tr" ? `${SITE_URL}/` : `${SITE_URL}${LOCALE_PATH.en}`;
}

export const SEO: Record<
  Locale,
  { title: string; description: string; ogLocale: string; ogImageAlt: string; jobTitle: string }
> = {
  tr: {
    title: "Süleyman Gülter | Yazılım Mühendisi · Node.js, TypeScript",
    description:
      "Süleyman Gülter, Node.js, TypeScript ve NestJS ile backend ve arama pipeline'ları geliştiren bir yazılım mühendisi. Açık kaynak katkıları, projeler ve deneyim.",
    ogLocale: "tr_TR",
    ogImageAlt: "Süleyman Gülter, Software Engineer: Node.js, .NET, mikroservis",
    jobTitle: "Yazılım Mühendisi",
  },
  en: {
    title: "Süleyman Gülter | Software Engineer · Node.js, TypeScript",
    description:
      "Süleyman Gülter is a software engineer building backend systems and search pipelines with Node.js, TypeScript and NestJS. Open source, projects and experience.",
    ogLocale: "en_US",
    ogImageAlt: "Süleyman Gülter, Software Engineer: Node.js, .NET, microservices",
    jobTitle: "Software Engineer",
  },
};

const KNOWS_ABOUT = [
  "Node.js",
  "TypeScript",
  "NestJS",
  ".NET",
  "Microservices",
  "Clean Architecture",
  "Backend development",
  "PostgreSQL",
  "MongoDB",
  "Retrieval-augmented generation",
];

/** Sayfaya özel JSON-LD: ProfilePage → Person, WebSite ile bağlı. */
export function jsonLd(lang: Locale) {
  const url = pageUrl(lang);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: ["tr", "en"],
        publisher: { "@id": `${SITE_URL}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#profilepage`,
        url,
        name: SEO[lang].title,
        description: SEO[lang].description,
        inLanguage: lang,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/#person` },
        primaryImageOfPage: OG_IMAGE.url,
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        jobTitle: SEO[lang].jobTitle,
        email: `mailto:${EMAIL}`,
        // Sitede "İstanbul, Kocaeli" yazıyor: iki ayrı konum olarak veriliyor.
        homeLocation: [
          { "@type": "Place", name: "İstanbul, Türkiye" },
          { "@type": "Place", name: "Kocaeli, Türkiye" },
        ],
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "Düzce Üniversitesi",
            sameAs: "https://www.duzce.edu.tr/",
          },
        ],
        knowsAbout: KNOWS_ABOUT,
        knowsLanguage: ["tr", "en"],
        sameAs: [GITHUB_URL, LINKEDIN_URL],
      },
    ],
  };
}
