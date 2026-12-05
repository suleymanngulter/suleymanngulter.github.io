// Build sonrası build/client/sitemap.xml üretir.
// lastmod: sitenin içeriğine dokunan son commit'in tarihi (git yoksa bugünün tarihi).
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const SITE_URL = "https://www.suleymangulter.com";
const PAGES = [
  { lang: "tr", loc: `${SITE_URL}/` },
  { lang: "en", loc: `${SITE_URL}/en` },
];

function lastModified() {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", "app", "public"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  } catch {
    // git yok ya da depo sığ: bugünün tarihine düş.
  }
  return new Date().toISOString().slice(0, 10);
}

const lastmod = lastModified();
const alternates = [
  ...PAGES.map((p) => `    <xhtml:link rel="alternate" hreflang="${p.lang}" href="${p.loc}"/>`),
  `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/"/>`,
].join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.map(
  (p) => `  <url>
    <loc>${p.loc}</loc>
    <lastmod>${lastmod}</lastmod>
${alternates}
  </url>`,
).join("\n")}
</urlset>
`;

writeFileSync(new URL("../build/client/sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml: ${PAGES.length} URL, lastmod ${lastmod}`);
