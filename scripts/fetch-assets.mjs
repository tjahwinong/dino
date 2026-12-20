// Skrip riset & pengunduhan aset. Jalankan: node scripts/fetch-assets.mjs
// - Membaca daftar dinosaurus dari src/data/*.ts
// - Mencari gambar di Wikimedia Commons (via artikel Wikipedia), membaca metadata lisensi dari halaman berkas Commons
// - Hanya menerima: Public domain, CC0, CC BY, CC BY-SA (bukan NC/ND/fair use)
// - Mengunduh thumbnail 800px, mengonversi ke WebP (perubahan: ukuran + format), menyimpan lokal
// - Memeriksa PBDB (Paleobiology Database) & NHM Dino Directory untuk verifikasi
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parseEntries } from "./lib/parse-data.mjs";

try {
  execFileSync("convert", ["-version"], { stdio: "ignore" });
} catch {
  console.error("ImageMagick (`convert`) tidak ditemukan. Pasang ImageMagick dan pastikan perintah `convert` ada di PATH.");
  process.exit(1);
}

const UA = "DinoEnsiklopediaID/1.0 (proyek edukasi; riset aset berlisensi terbuka)";
const OUT = "scripts/out";
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync("public/assets/dinosaurs", { recursive: true });
fs.mkdirSync("public/assets/audio", { recursive: true });
const RESULT = path.join(OUT, "found.json");
const found = fs.existsSync(RESULT) ? JSON.parse(fs.readFileSync(RESULT, "utf8")) : {};

// ---- baca daftar
const files = fs.readdirSync("src/data").filter((f) => /^(dinos-.*|non-dinosaurus)\.ts$/.test(f)).sort();
const list = [];
for (const f of files) {
  list.push(...parseEntries(fs.readFileSync(path.join("src/data", f), "utf8"), { non: f.startsWith("non") }));
}
console.log("Total entri:", list.length, "| unik:", new Set(list.map((d) => d.id)).size);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJson(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (r.status === 429 || r.status >= 500) { await sleep(2000 * (i + 1)); continue; }
      return await r.json();
    } catch { await sleep(1500 * (i + 1)); }
  }
  return null;
}
const strip = (h) => (h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

function okLicense(m) {
  if (!m) return false;
  const ls = (m.LicenseShortName?.value || "").trim();
  const usage = m.UsageTerms?.value || "";
  const nf = m.NonFree?.value;
  if (nf && nf !== "false") return false;
  if (m.Restrictions?.value) return false;
  if (/-nc|noncommercial|non-commercial|-nd\b|noderiv|fair use/i.test(ls + " " + usage)) return false;
  return /^(public domain|pd\b|pd-|cc0|cc[- ]by(-sa)?[- ]\d)/i.test(ls);
}
const JUNK = /(map|distribution|size|comparison|range|locality|cladogram|phylogen|timeline|scale|silhouette|icon|logo|symbol|flag|question|edit|ambox|stub|portal|status|skull|tooth|teeth|footprint|track|egg|vertebra|femur|claw|restoration_?old|diagram|chart|graph|montage|collage|geologic)/i;

// ---- PBDB: daftar semua genus Dinosauria
const PBDB_FILE = path.join(OUT, "pbdb.json");
let pbdb = {};
if (fs.existsSync(PBDB_FILE)) {
  try { pbdb = JSON.parse(fs.readFileSync(PBDB_FILE, "utf8")) ?? {}; } catch { pbdb = {}; }
}
if (Object.keys(pbdb).length === 0) {
  const j = await getJson("https://paleobiodb.org/data1.2/taxa/list.json?base_name=Dinosauria&rank=genus&limit=all&show=app&vocab=pbdb");
  if (!j || !Array.isArray(j.records) || j.records.length === 0) {
    console.error("Gagal mengambil daftar genus PBDB. Periksa koneksi lalu jalankan ulang skrip.");
    process.exit(1);
  }
  for (const r of j.records) pbdb[r.taxon_name] = { fea: r.firstapp_max_ma, lla: r.lastapp_min_ma, valid: r.accepted_name || r.taxon_name, status: r.taxon_status ?? r.difference ?? "" };
  fs.writeFileSync(PBDB_FILE, JSON.stringify(pbdb));
  console.log("PBDB genus Dinosauria:", Object.keys(pbdb).length);
}

async function nhmExists(slug) {
  try {
    const r = await fetch(`https://www.nhm.ac.uk/discover/dino-directory/${slug}.html`, { headers: { "User-Agent": UA } });
    if (r.status === 404) return false;
    if (!r.ok) return null;
    const t = await r.text();
    return /dino-directory/i.test(t) && !/page (cannot|could not) be found|404/i.test(t.slice(0, 6000)) && t.toLowerCase().includes(slug);
  } catch { return null; }
}
console.log("NHM sanity (harus false untuk slug palsu):", await nhmExists("zzzfakedino"));

async function processOne(d) {
  if (found[d.id]?.done && found[d.id]?.wikiOk) return;
  const title = d.wiki || d.nama;
  const w = await getJson(`https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&titles=${encodeURIComponent(title)}&prop=pageimages|extracts|images&piprop=name&exintro=1&explaintext=1&imlimit=80`);
  const page = w && Object.values(w.query?.pages || {})[0];
  if (!w) { console.log("GAGAL API", d.id); return; }
  const rec = { wikiTitle: page?.title || title, wikiOk: page && !page.missing, extract: (page?.extract || "").slice(0, 900), image: null, tried: 0 };
  let convertError = null;
  let downloadFailed = false;
  const genusLc = d.nama.toLowerCase().split(" ")[0];
  if (page && !page.missing) {
    const cands = [];
    if (page.pageimage) cands.push("File:" + page.pageimage.replace(/_/g, " "));
    const others = (page.images || []).map((i) => i.title).filter((t) => /\.(jpe?g|png|svg|webp)$/i.test(t) && !JUNK.test(t) && !cands.includes(t));
    others.sort((a, b) => (b.toLowerCase().includes(genusLc) ? 1 : 0) - (a.toLowerCase().includes(genusLc) ? 1 : 0));
    cands.push(...others.slice(0, 12));
    rec.tried = cands.length;
    if (cands.length) {
      const c = await getJson(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata|url|mime|size&iiurlwidth=800&titles=${encodeURIComponent(cands.join("|"))}`);
      const byTitle = {};
      for (const p of Object.values(c?.query?.pages || {})) if (p.imageinfo) byTitle[p.title] = p;
      const norm = {};
      for (const k of Object.keys(byTitle)) norm[k.replace(/_/g, " ")] = byTitle[k];
      for (const t of cands) {
        const p = norm[t.replace(/_/g, " ")];
        if (!p) continue;
        const ii = p.imageinfo[0];
        const m = ii.extmetadata;
        if (!okLicense(m)) continue;
        if (!/^image\/(jpeg|png|svg\+xml|webp)/.test(ii.mime)) continue;
        // unduh & konversi
        const tmp = path.join(OUT, d.id + ".tmp");
        let buf;
        for (let i = 0; i < 4 && !buf; i++) {
          try {
            const r = await fetch(ii.thumburl || ii.url, { headers: { "User-Agent": UA } });
            if (r.ok) buf = Buffer.from(await r.arrayBuffer()); else await sleep(2500 * (i + 1));
          } catch { await sleep(2500 * (i + 1)); }
        }
        if (!buf) { downloadFailed = true; continue; }
        fs.writeFileSync(tmp, buf);
        const dest = `public/assets/dinosaurs/${d.id}.webp`;
        try {
          execFileSync("convert", [tmp + "[0]", "-background", "none", "-resize", "800x800>", "-strip", "-quality", "78", dest]);
        } catch (err) {
          convertError = err;
          break;
        } finally { fs.rmSync(tmp, { force: true }); }
        if (!fs.existsSync(dest) || fs.statSync(dest).size < 1500) { fs.rmSync(dest, { force: true }); continue; }
        rec.image = {
          file: p.title,
          pageUrl: ii.descriptionurl,
          author: strip(m.Artist?.value) || "Tidak tercantum",
          credit: strip(m.Credit?.value),
          license: strip(m.LicenseShortName?.value),
          licenseUrl: m.LicenseUrl?.value || "",
          attributionRequired: m.AttributionRequired?.value || "",
          description: strip(m.ImageDescription?.value).slice(0, 220),
          width: ii.width, height: ii.height, bytes: fs.statSync(dest).size,
        };
        break;
      }
    }
  }
  // verifikasi
  const genus = d.ilmiah.split(" ")[0];
  rec.pbdb = pbdb[genus] || null;
  const nhm = d.non ? false : await nhmExists(genus.toLowerCase());
  rec.nhm = nhm === true;
  rec.done = !convertError && (!!rec.image || !downloadFailed) && nhm !== null;
  if (convertError) console.error(`Konversi gambar gagal untuk ${d.id}: ${convertError.message}`);
  found[d.id] = rec;
  fs.writeFileSync(RESULT, JSON.stringify(found, null, 1));
  console.log(d.id.padEnd(24), rec.image ? "IMG " + rec.image.license : convertError ? "GAGAL-CONVERT" : downloadFailed ? "GAGAL-UNDUH" : "no-img".padEnd(10), rec.wikiOk ? "" : "WIKI?", rec.pbdb ? "pbdb" : d.non ? "" : "NO-PBDB", rec.nhm ? "nhm" : nhm === null ? "NHM?" : "");
}

// 3 pekerja paralel
const queue = [...list];
for (const d of queue) { await processOne(d); await sleep(900); }
console.log("Selesai.");
