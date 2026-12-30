import { existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { muatMeta } from "./lib/load-meta.mjs";

const { daftarKartuOg } = await muatMeta();
const paksa = process.argv.includes("--paksa");
const publicDir = path.resolve("public");
const ogDir = path.join(publicDir, "assets", "og");
const ikonPath = path.join(publicDir, "apple-touch-icon.png");

const kartu = daftarKartuOg();
const perluKartu = paksa
  ? kartu
  : kartu.filter((k) => {
      const file = path.join(publicDir, k.file.replace(/^\//, ""));
      return !existsSync(file) || statSync(file).size < 1000;
    });
const perluIkon = paksa || !existsSync(ikonPath) || statSync(ikonPath).size < 500;

if (perluKartu.length === 0 && !perluIkon) {
  console.log(`Kartu OG sudah lengkap (${kartu.length} berkas); apple-touch-icon.png ada.`);
  process.exit(0);
}

const PALET = {
  hijau: { bg: "#163523", fg: "#fffaf0", muted: "#d7e6cf", accent: "#f59a3c", chip: "#265a3d" },
  krem: { bg: "#fbf2de", fg: "#163523", muted: "#573d2a", accent: "#b94e0a", chip: "#fde5c6" },
  senja: { bg: "#fde5c6", fg: "#163523", muted: "#573d2a", accent: "#b94e0a", chip: "#fbf2de" },
};

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function htmlKartu(k) {
  const p = PALET[k.warna];
  const ukuranJudul = k.title.length > 24 ? 56 : k.title.length > 17 ? 66 : 76;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}
html,body{margin:0;padding:0;width:1200px;height:630px;overflow:hidden;background:${p.bg}}
.kartu{position:relative;display:flex;flex-direction:column;justify-content:space-between;width:1200px;height:630px;padding:60px 72px;overflow:hidden;background:${p.bg};color:${p.fg};font-family:"Segoe UI",Arial,sans-serif}
.kartu::before{content:"";position:absolute;right:-150px;top:-190px;width:520px;height:520px;border-radius:50%;background:${p.accent};opacity:.22}
.kartu::after{content:"";position:absolute;right:-90px;bottom:-220px;width:560px;height:560px;border-radius:50%;background:${p.chip};opacity:.7}
.isi{position:relative;z-index:1}
.eyebrow{display:inline-block;border-radius:999px;background:${p.chip};color:${p.fg};padding:8px 20px;font-size:22px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.emoji{margin-top:14px;font-size:100px;line-height:1}
h1{margin:10px 0 0;max-width:1000px;font-family:Georgia,"Times New Roman",serif;font-size:${ukuranJudul}px;line-height:1.04;font-weight:700;overflow-wrap:break-word}
p{margin:16px 0 0;max-width:900px;font-size:29px;line-height:1.35;color:${p.muted};font-weight:500}
.footer{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;font-size:22px;font-weight:700}
.footer span:last-child{color:${p.muted};font-weight:500}
</style></head><body><main class="kartu"><div class="isi"><div class="eyebrow">${escapeHtml(k.eyebrow)}</div><div class="emoji">${k.emoji}</div><h1>${escapeHtml(k.title)}</h1><p>${escapeHtml(k.subtitle)}</p></div><div class="footer"><span>🦖 Jelajah Dino</span><span>dino.kaderjenengan.xyz</span></div></main></body></html>`;
}

function htmlIkon() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{margin:0;padding:0;width:180px;height:180px;overflow:hidden}
.ikon{display:flex;align-items:center;justify-content:center;width:180px;height:180px;border-radius:36px;background:#163523;font-size:116px;line-height:1}
</style></head><body><div class="ikon">🦖</div></body></html>`;
}

let browser;
try {
  browser = await chromium.launch();
} catch (err) {
  console.error("Chromium Playwright tidak tersedia. Jalankan `npx playwright install chromium` lalu ulangi.");
  console.error(String(err));
  process.exit(1);
}

try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  if (perluKartu.length > 0) {
    mkdirSync(ogDir, { recursive: true });
    for (const k of perluKartu) {
      await page.setViewportSize({ width: 1200, height: 630 });
      await page.setContent(htmlKartu(k), { waitUntil: "load" });
      const file = path.join(publicDir, k.file.replace(/^\//, ""));
      mkdirSync(path.dirname(file), { recursive: true });
      await page.screenshot({ path: file, type: "jpeg", quality: 86 });
    }
  }
  if (perluIkon) {
    await page.setViewportSize({ width: 180, height: 180 });
    await page.setContent(htmlIkon(), { waitUntil: "load" });
    await page.screenshot({ path: ikonPath, type: "png" });
  }
} finally {
  await browser.close();
}

console.log(`Kartu OG dibuat: ${perluKartu.length}; apple-touch-icon.png: ${perluIkon ? "dibuat" : "sudah ada"}.`);
