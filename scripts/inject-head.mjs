import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { muatMeta } from "./lib/load-meta.mjs";

const { SITE, semuaRute, META_TIDAK_DITEMUKAN } = await muatMeta();
const distDir = path.resolve("dist");
const baseFile = path.join(distDir, "index.html");

if (!existsSync(baseFile)) {
  console.error("dist/index.html belum ada. Jalankan `vite build` terlebih dahulu.");
  process.exit(1);
}

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const escapeJson = (s) => s.replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

function bersihkanHead(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, "")
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, "")
    .replace(/<meta\s+name="theme-color"[^>]*>\s*/gi, "")
    .replace(/<meta\s+name="robots"[^>]*>\s*/gi, "")
    .replace(/<meta\s+(?:property|name)="(?:og|twitter):[^"]*"[^>]*>\s*/gi, "")
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, "")
    .replace(/<script\s+type="application\/ld\+json"[\s\S]*?<\/script>\s*/gi, "")
    .replace(/<!--seo-noscript-->[\s\S]*?<\/noscript>\s*/gi, "");
}

function renderHead(meta) {
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="theme-color" content="${SITE.themeColor}" />`,
  ];
  if (meta.robots) tags.push(`<meta name="robots" content="${escapeHtml(meta.robots)}" />`);
  if (meta.canonical) tags.push(`<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`);
  tags.push(
    `<meta property="og:type" content="${meta.type}" />`,
    `<meta property="og:site_name" content="${SITE.nama}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  );
  if (meta.canonical) tags.push(`<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`);
  tags.push(
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
    `<script type="application/ld+json" data-seo="jsonld">${escapeJson(JSON.stringify(meta.jsonLd))}</script>`,
  );
  return tags.join("\n    ");
}

function renderNoscript(meta) {
  return `<!--seo-noscript--><noscript><div style="max-width:42rem;margin:2rem auto;padding:1rem;font-family:system-ui,sans-serif;line-height:1.5"><h1>${escapeHtml(meta.noscript.heading)}</h1><p>${escapeHtml(meta.noscript.text)}</p><p><a href="/">Beranda</a> · <a href="/ensiklopedia">Ensiklopedia</a></p></div></noscript>`;
}

function renderHalaman(base, meta) {
  let html = bersihkanHead(base);
  html = html.replace("</head>", `    ${renderHead(meta)}\n  </head>`);
  html = html.replace('<div id="root"></div>', `${renderNoscript(meta)}\n    <div id="root"></div>`);
  return html;
}

const base = readFileSync(baseFile, "utf8");
const rute = semuaRute();
for (const meta of rute) {
  const html = renderHalaman(base, meta);
  if (meta.path === "/") {
    writeFileSync(baseFile, html, "utf8");
  } else {
    const file = path.join(distDir, `${meta.path.replace(/^\//, "")}.html`);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, html, "utf8");
  }
}

writeFileSync(path.join(distDir, "404.html"), renderHalaman(base, META_TIDAK_DITEMUKAN), "utf8");
console.log(`Head statis: ${rute.length} rute + 404.html.`);
