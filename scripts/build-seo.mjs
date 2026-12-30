import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { muatMeta } from "./lib/load-meta.mjs";

const { SITE, ruteSitemap } = await muatMeta();
const publicDir = path.resolve("public");
mkdirSync(publicDir, { recursive: true });

const xmlEscape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const rute = ruteSitemap();
const urls = rute
  .map(
    (m) =>
      `  <url>\n    <loc>${xmlEscape(m.canonical ?? `${SITE.url}${m.path}`)}</loc>\n    <lastmod>${SITE.tanggalKontenIso}</lastmod>\n  </url>`,
  )
  .join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
writeFileSync(path.join(publicDir, "sitemap.xml"), sitemap, "utf8");

const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`;
writeFileSync(path.join(publicDir, "robots.txt"), robots, "utf8");

console.log(`sitemap.xml: ${rute.length} URL; robots.txt diperbarui.`);
