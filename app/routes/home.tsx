import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/home";
import {
  translations,
  formatDateRange,
  type Locale,
} from "../i18n/translations";
import {
  EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  LOCALE_PATH,
  OG_IMAGE,
  SEO,
  SITE_NAME,
  SITE_URL,
  jsonLd,
  pageUrl,
} from "../site";
import { BorderBeam } from "../motion/BorderBeam";
import { CameraJourney } from "../motion/CameraJourney";
import { ScrollText } from "../motion/ScrollText";
import { startSmoothScroll } from "../motion/scroll";

/** Bir dilin <head> etiketleri: canonical, hreflang, Open Graph, Twitter, JSON-LD. */
export function buildMeta(lang: Locale) {
  const other: Locale = lang === "tr" ? "en" : "tr";
  const { title, description, ogLocale, ogImageAlt } = SEO[lang];
  const url = pageUrl(lang);
  return [
    { title },
    { name: "description", content: description },
    { name: "robots", content: "index, follow, max-image-preview:large" },
    { name: "author", content: SITE_NAME },
    { tagName: "link", rel: "canonical", href: url },
    { tagName: "link", rel: "alternate", hrefLang: "tr", href: pageUrl("tr") },
    { tagName: "link", rel: "alternate", hrefLang: "en", href: pageUrl("en") },
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${SITE_URL}/` },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:type", content: "profile" },
    { property: "og:locale", content: ogLocale },
    { property: "og:locale:alternate", content: SEO[other].ogLocale },
    { property: "og:image", content: OG_IMAGE.url },
    { property: "og:image:width", content: String(OG_IMAGE.width) },
    { property: "og:image:height", content: String(OG_IMAGE.height) },
    { property: "og:image:alt", content: ogImageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: OG_IMAGE.url },
    { name: "twitter:image:alt", content: ogImageAlt },
    { "script:ld+json": jsonLd(lang) },
  ];
}

export function meta({}: Route.MetaArgs) {
  return buildMeta("tr");
}

const navIds = [
  { href: "#hakkimda", key: "about" as const },
  { href: "#egitim", key: "education" as const },
  { href: "#deneyim", key: "experience" as const },
  { href: "#beceriler", key: "skills" as const },
  { href: "#projeler", key: "projects" as const },
];

// İletişim menüde yok ama izlenir: o bölümdeyken menüde hiçbir link işaretli kalmaz.
const sectionIds = [...navIds.map(({ href }) => href.slice(1)), "iletisim"];

/** Ekranda hangi bölümün olduğunu izler; menüde o bölümü işaretlemek için. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    // Slayt modunda bölümler üst üste yapıştığı için hangisinin önde olduğunu slides.ts bildirir.
    if (document.documentElement.classList.contains("sp-slides")) {
      const onSection = (event: Event) => setActive((event as CustomEvent<string | null>).detail);
      window.addEventListener("sp:section", onSection);
      return () => window.removeEventListener("sp:section", onSection);
    }
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // Ekranın üst-orta bandına giren bölüm "aktif" sayılır.
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

/** Yeni sekmede açılan bağlantı: ekran okuyuculara bunu söyler. */
function ExternalLink({
  href,
  className,
  newTabLabel,
  children,
}: {
  href: string;
  className?: string;
  newTabLabel: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> {newTabLabel}</span>
    </a>
  );
}

function TechTags({ items }: { items: readonly string[] }) {
  return (
    <ul className="sp-tags">
      {items.map((tech) => (
        <li key={tech} className="sp-tag">
          {tech}
        </li>
      ))}
    </ul>
  );
}

const LETTER_DEPTH = 11;

function ExtrudedLetter({
  char,
  variant,
}: {
  char: string;
  variant: "s" | "g";
}) {
  return (
    <span className={`sp-3d-letter sp-3d-letter-${variant}`} aria-hidden>
      {Array.from({ length: LETTER_DEPTH }, (_, i) => (
        <span
          key={i}
          className="sp-3d-layer"
          style={{ "--z": `${-i}px` } as CSSProperties}
        >
          {char}
        </span>
      ))}
      <span className="sp-3d-face">{char}</span>
    </span>
  );
}

function BrandLogo() {
  const ref = useRef<HTMLAnchorElement>(null);

  function resetLetters() {
    const el = ref.current;
    if (!el) return;
    el.style.removeProperty("--s-rx");
    el.style.removeProperty("--s-ry");
    el.style.removeProperty("--s-tz");
    el.style.removeProperty("--g-rx");
    el.style.removeProperty("--g-ry");
    el.style.removeProperty("--g-tz");
  }

  function onMove(event: MouseEvent<HTMLAnchorElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--s-rx", `${(-y * 28).toFixed(2)}deg`);
    el.style.setProperty("--s-ry", `${(x * 36 - 18).toFixed(2)}deg`);
    el.style.setProperty("--s-tz", `${(8 + x * 10).toFixed(1)}px`);
    el.style.setProperty("--g-rx", `${(-y * 24).toFixed(2)}deg`);
    el.style.setProperty("--g-ry", `${(x * 36 + 16).toFixed(2)}deg`);
    el.style.setProperty("--g-tz", `${(4 - x * 10).toFixed(1)}px`);
  }

  return (
    <a
      href="#"
      ref={ref}
      className="sp-brand"
      aria-label="Süleyman Gülter"
      onMouseMove={onMove}
      onMouseLeave={resetLetters}
    >
      <span className="sp-logo-stack">
        <ExtrudedLetter char="S" variant="s" />
        <ExtrudedLetter char="G" variant="g" />
      </span>
    </a>
  );
}

function LanguageSwitcher({ lang }: { lang: Locale }) {
  const isEnglish = lang === "en";
  const switchTo: Locale = isEnglish ? "tr" : "en";
  const title = isEnglish ? "Türkçe'ye geç" : "Switch to English";

  // Gerçek bir bağlantı: tarayıcılar ve arama motorları diğer dil sayfasını görür.
  return (
    <Link
      to={LOCALE_PATH[switchTo]}
      hrefLang={switchTo}
      lang={switchTo}
      title={title}
      aria-label={title}
      preventScrollReset
      className="sp-btn-text"
    >
      {isEnglish ? "TR" : "EN"}
    </Link>
  );
}

function CheckIcon() {
  return (
    <span className="sp-check" aria-hidden>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

/** Sayfa portfolio-layout.tsx'te çizilir; bu route yalnızca Türkçe <head> etiketlerini verir. */
export default function Home() {
  return null;
}

/** Portfolyo sayfası. Dil URL'den gelir: "/" Türkçe, "/en" İngilizce. */
export function Portfolio({ lang }: { lang: Locale }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Eski "?lang=xx" bağlantıları: kendi dil sayfasına kalıcı adres olarak taşı.
  useEffect(() => {
    const legacy = searchParams.get("lang");
    if ((legacy === "en" || legacy === "tr") && legacy !== lang) {
      navigate({ pathname: LOCALE_PATH[legacy], hash: window.location.hash }, { replace: true });
    } else if (legacy) {
      navigate({ search: "", hash: window.location.hash }, { replace: true });
    }
  }, [searchParams, lang, navigate]);

  useEffect(() => startSmoothScroll(), []);

  const t = translations[lang];
  const activeSection = useActiveSection(sectionIds);

  // Mobil menü açıkken Escape ile kapanır.
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="sp-shell">
      <a href="#icerik" className="sp-skip-link">
        {t.a11y.skipToContent}
      </a>
      <header className="sp-header">
        <nav className="sp-container sp-nav" aria-label="Primary">
          <BrandLogo />
          <ul className="sp-nav-links">
            {navIds.map(({ href, key }) => (
              <li key={href}>
                <a
                  href={href}
                  className="sp-nav-link"
                  aria-current={activeSection === href.slice(1) ? "location" : undefined}
                >
                  {t.nav[key]}
                </a>
              </li>
            ))}
          </ul>
          <div className="sp-nav-actions">
            <LanguageSwitcher lang={lang} />
            <a href="#iletisim" className="sp-btn sp-btn-primary sp-desktop-cta">
              {t.hero.getInTouch}
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? t.a11y.closeMenu : t.a11y.openMenu}
              aria-expanded={menuOpen}
              aria-controls="mobil-menu"
              className="sp-btn-icon sp-menu-btn"
            >
              {menuOpen ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden>
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden>
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <div id="mobil-menu" className="sp-mobile-menu sp-mobile-panel">
            <ul className="flex flex-col gap-1">
              {navIds.map(({ href, key }) => (
                <li key={href}>
                  <a
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="block min-h-12 px-2 py-3 sp-nav-link"
                    aria-current={activeSection === href.slice(1) ? "location" : undefined}
                  >
                    {t.nav[key]}
                  </a>
                </li>
              ))}
              <li className="pt-4">
                <a href="#iletisim" onClick={() => setMenuOpen(false)} className="sp-btn sp-btn-primary w-full">
                  {t.hero.getInTouch}
                </a>
              </li>
            </ul>
          </div>
        )}
      </header>

      <main id="icerik" tabIndex={-1} className="outline-none">
        <CameraJourney
          chapters={[...t.journey.chapters]}
          scrollHint={t.journey.scrollHint}
          searchMap={t.journey.searchMap}
          hero={
            <>
              <p className="sp-eyebrow mb-6">{t.hero.hello}</p>
              <h1 className="sp-h1 max-w-5xl">Süleyman Gülter</h1>
              <p className="sp-lead mx-auto">{t.hero.tagline}</p>
            </>
          }
        />

        <section id="hakkimda" className="sp-section sp-container">
          <p className="sp-eyebrow mb-4 text-center">{lang === "tr" ? "Profil" : "Profile"}</p>
          <ScrollText as="h2" effect="flip" text={t.about.title} className="sp-h2 mx-auto max-w-3xl text-center" />
          <ScrollText as="p" effect="fade" text={t.about.text} className="sp-lead mx-auto mb-10 text-center md:mb-16 lg:mb-20" />
          <div className="sp-grid md:grid-cols-3">
            <article>
              <span className="sp-icon-ring" aria-hidden>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-5 w-5">
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
              </span>
              <h3 className="sp-h4">Backend</h3>
              <p className="sp-body">
                {lang === "tr"
                  ? "Node.js, TypeScript, NestJS, Clean Architecture ve mikroservis."
                  : "Node.js, TypeScript, NestJS, Clean Architecture and microservices."}
              </p>
            </article>
            <article>
              <span className="sp-icon-ring" aria-hidden>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-5 w-5">
                  <ellipse cx="12" cy="5" rx="9" ry="3" />
                  <path d="M3 5v14a9 3 0 0 0 18 0V5" />
                  <path d="M3 12a9 3 0 0 0 18 0" />
                </svg>
              </span>
              <h3 className="sp-h4">{lang === "tr" ? "Veri" : "Data"}</h3>
              <p className="sp-body">
                {lang === "tr"
                  ? "PostgreSQL ve MySQL ile veri modelleme, Redis ve kuyruk tabanlı asenkron iş akışları."
                  : "Data modeling with PostgreSQL and MySQL, Redis and queue-based asynchronous workflows."}
              </p>
            </article>
            <article>
              <span className="sp-icon-ring" aria-hidden>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-5 w-5">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </span>
              <h3 className="sp-h4">AI & Search</h3>
              <p className="sp-body">
                {lang === "tr"
                  ? "RAG, embedding, pgvector retrieval ve cross-encoder reranking."
                  : "RAG, embeddings, pgvector retrieval and cross-encoder reranking."}
              </p>
            </article>
          </div>
        </section>

        <section id="egitim" className="sp-section sp-container">
          <p className="sp-eyebrow mb-4 text-center">{lang === "tr" ? "Eğitim" : "Education"}</p>
          <ScrollText as="h2" effect="flip" text={t.education.title} className="sp-h2 text-center" />
          <ul className="sp-grid md:grid-cols-3">
            {t.education.items.map((edu) => (
              <li key={edu.school} className="sp-card">
                <BorderBeam seed={edu.school} />
                <h3 className="sp-h4 mb-4">{edu.school}</h3>
                <p className="sp-caption mb-6">{formatDateRange(lang, edu.dateRange)}</p>
                {edu.program && <p className="sp-body mb-4">{edu.program}</p>}
                {edu.gpa && (
                  <p className="sp-body">
                    {t.education.gpa}: {edu.gpa}
                  </p>
                )}
                {edu.extra && <p className="sp-caption mt-4">{edu.extra}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section id="deneyim" className="sp-section sp-container">
          <p className="sp-eyebrow mb-4 text-center">{lang === "tr" ? "Kariyer" : "Career"}</p>
          <ScrollText as="h2" effect="flip" text={t.experience.title} className="sp-h2 text-center" />
          <ul className="sp-grid md:grid-cols-2 lg:grid-cols-3">
            {t.experience.items.map((exp) => (
              <li key={exp.title + formatDateRange(lang, exp.dateRange)} className="sp-card flex flex-col">
                <BorderBeam seed={exp.title + exp.org} />
                <h3 className="sp-h4 mb-2">{exp.title}</h3>
                <p className="mb-6 text-sm text-[var(--text)]">
                  {exp.org}
                  <span className="sp-caption">, {formatDateRange(lang, exp.dateRange)}</span>
                </p>
                <ul className="sp-body flex flex-1 list-disc flex-col gap-3 pl-5">
                  {exp.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
                {exp.link && (
                  <ExternalLink href={exp.link} className="sp-link mt-6" newTabLabel={t.a11y.newTab}>
                    {t.experience.projectLink} ↗
                  </ExternalLink>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section id="beceriler" className="sp-section sp-container">
          <p className="sp-eyebrow mb-4 text-center">{lang === "tr" ? "Yetkinlik" : "Skills"}</p>
          <ScrollText as="h2" effect="flip" text={t.skills.title} className="sp-h2 text-center" />
          <div className="sp-grid md:grid-cols-2">
            {t.skills.categories.map((category) => (
              <div key={category.name} className="sp-card">
                <BorderBeam seed={category.name} />
                <h3 className="sp-h4">{category.name}</h3>
                <TechTags items={category.items} />
              </div>
            ))}
          </div>
        </section>

        <section id="projeler" className="sp-section sp-container">
          <p className="sp-eyebrow mb-4 text-center">{lang === "tr" ? "Projeler" : "Projects"}</p>
          <ScrollText as="h2" effect="flip" text={t.projects.title} className="sp-h2 text-center" />
          <div className="sp-grid md:grid-cols-2 lg:grid-cols-3">
            {t.openSource.items.map((item) => (
              <article key={item.number} className="sp-card flex flex-col">
                <BorderBeam seed={`${item.repo}#${item.number}`} />
                <span className="sp-badge mb-6">{t.openSource.label}</span>
                <h3 className="sp-h4">{item.title}</h3>
                <p className="sp-caption mb-4">
                  {item.repo}, {formatDateRange(lang, item.date)}
                </p>
                <p className="sp-body mb-6 flex-1">{item.description}</p>
                <TechTags items={item.tech} />
                <ExternalLink href={item.url} className="sp-btn sp-btn-ghost mt-8 w-full" newTabLabel={t.a11y.newTab}>
                  {t.openSource.viewPr} #{item.number} ↗
                </ExternalLink>
              </article>
            ))}
            {t.projects.items.map((project) => {
              const href = project.github ?? null;
              return (
                <article key={project.title} className="sp-card flex flex-col">
                  <BorderBeam seed={project.title} />
                  <h3 className="sp-h4">{project.title}</h3>
                  <p className="sp-body mb-6 flex-1">{project.description}</p>
                  <TechTags items={project.tech} />
                  {href && (
                    <ExternalLink href={href} className="sp-btn sp-btn-ghost mt-8 w-full" newTabLabel={t.a11y.newTab}>
                      {t.projects.viewOnGitHub} ↗
                    </ExternalLink>
                  )}
                </article>
              );
            })}
          </div>

          <div className="sp-other-projects">
            <h3 className="sp-h4">{t.projects.othersTitle}</h3>
            <ul className="sp-other-list">
              {t.projects.others.map((project) => {
                const href = project.github ?? null;
                return (
                  <li key={project.title}>
                    <div>
                      <p className="font-medium text-[var(--text)]">{project.title}</p>
                      <p className="sp-caption mt-1">{project.description}</p>
                    </div>
                    <TechTags items={project.tech} />
                    {href ? (
                      <ExternalLink href={href} className="sp-link text-sm" newTabLabel={t.a11y.newTab}>
                        GitHub ↗
                      </ExternalLink>
                    ) : (
                      <span aria-hidden />
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section id="iletisim" className="sp-section sp-container">
          <div className="grid min-w-0 items-start gap-10 md:gap-16 lg:grid-cols-2 lg:gap-24">
            <div>
              <p className="sp-eyebrow mb-4">{t.contact.eyebrow}</p>
              <ScrollText as="h2" effect="flip" text={t.contact.title} className="sp-h2" />
              <p className="sp-lead mb-10">{t.contact.subtitle}</p>
              <ul className="flex flex-col gap-4">
                {t.contact.points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[var(--text)]">
                    <CheckIcon />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="sp-card">
              <BorderBeam seed="contact" />
              <h3 className="sp-h4">{t.contact.formTitle}</h3>
              <p className="sp-body mb-8">{t.contact.formHint}</p>
              <div className="flex flex-col gap-6">
                <div>
                  <a href={`mailto:${EMAIL}`} className="sp-btn sp-btn-primary w-full">
                    <MailIcon className="h-5 w-5 shrink-0" />
                    {t.contact.send}
                  </a>
                  {/* Adres düz metin: kopyalamak isteyen için, ikinci bir tıklama hedefi yok. */}
                  <p className="sp-caption mt-3 select-all break-all text-center">{EMAIL}</p>
                </div>
                <div className="sp-social-links">
                  <ExternalLink href={GITHUB_URL} className="sp-social-link" newTabLabel={t.a11y.newTab}>
                    <GitHubIcon className="h-5 w-5" />
                    <span>GitHub</span>
                  </ExternalLink>
                  <ExternalLink href={LINKEDIN_URL} className="sp-social-link" newTabLabel={t.a11y.newTab}>
                    <LinkedInIcon className="h-5 w-5" />
                    <span>LinkedIn</span>
                  </ExternalLink>
                </div>
                <p className="sp-caption">{t.contact.location}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="sp-container sp-caption py-10 text-center md:py-16">
        © {new Date().getFullYear()} Süleyman Gülter. {t.footer.rights}
      </footer>
    </div>
  );
}
