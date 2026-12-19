// Membuat src/data/manifest.json, berkas placeholder kosong, laporan verifikasi, dan docs/ASET_YANG_PERLU_DIGANTI.md
// Jalankan setelah scripts/fetch-assets.mjs: node scripts/build-manifest.mjs
import fs from "node:fs";
import path from "node:path";

const found = JSON.parse(fs.readFileSync("scripts/out/found.json", "utf8"));
const audioFound = fs.existsSync("scripts/audio-found.json") ? JSON.parse(fs.readFileSync("scripts/audio-found.json", "utf8")) : {};

const list = [];
for (const f of fs.readdirSync("src/data").filter((f) => /^(dinos-.*|non-dinosaurus)\.ts$/.test(f))) {
  let cur = null;
  for (const line of fs.readFileSync(path.join("src/data", f), "utf8").split("\n")) {
    const m = line.match(/^\s*id: "([^"]+)", nama: "([^"]+)", ilmiah: "([^"]+)"/);
    if (m) { cur = { id: m[1], nama: m[2], ilmiah: m[3], wiki: (line.match(/wiki: "([^"]+)"/) || [])[1], non: f.startsWith("non") }; list.push(cur); }
    const y = line.match(/mya: \[(\d+), (\d+)\]/); if (y && cur) cur.mya = [+y[1], +y[2]];
    const u = line.match(/ukuran: "([^"]+)"/); if (u && cur) cur.ukuran = u[1];
    const r = line.match(/^\s*ragu: "([^"]*)"/); if (r && cur) cur.ragu = r[1];
  }
}

const MIN_IMG = 1500;
const items = {};
const missingImg = [], missingAudio = [], verify = [];
for (const d of list) {
  const f = found[d.id] || {};
  const imgPath = `public/assets/dinosaurs/${d.id}.webp`;
  const audPath = `public/assets/audio/${d.id}.mp3`;
  const imgOk = fs.existsSync(imgPath) && fs.statSync(imgPath).size >= MIN_IMG;
  if (!fs.existsSync(imgPath)) fs.writeFileSync(imgPath, "");
  const af = audioFound[d.id];
  const audOk = !!af && fs.existsSync(audPath) && fs.statSync(audPath).size > 1000;
  if (!fs.existsSync(audPath)) fs.writeFileSync(audPath, "");

  const im = imgOk ? f.image : null;
  let alt = `Gambar ${d.nama} (belum ada gambar yang tersedia)`;
  if (im) {
    const tipe = /skelet|fossil|mount|museum|specimen|cast|skull|holotype/i.test(im.description + " " + im.file) ? "foto kerangka atau fosil" : "ilustrasi atau rekonstruksi";
    alt = `${d.nama}: ${tipe} dari Wikimedia Commons. Keterangan asli (bahasa Inggris): ${im.description || im.file.replace(/^File:/, "").replace(/\.\w+$/, "")}`.slice(0, 300);
  }
  const sumber = [];
  if (f.wikiOk) sumber.push({ judul: `Wikipedia (bahasa Inggris): ${f.wikiTitle}`, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(f.wikiTitle.replace(/ /g, "_"))}`, jenis: "Ensiklopedia daring, CC BY-SA 4.0" });
  if (f.pbdb) sumber.push({ judul: `Paleobiology Database: ${d.ilmiah.split(" ")[0]}`, url: `https://paleobiodb.org/data1.2/taxa/single.json?name=${encodeURIComponent(d.ilmiah.split(" ")[0])}&show=app`, jenis: "Basis data ilmiah, data JSON (rentang waktu & taksonomi)" });
  if (f.nhm) sumber.push({ judul: `Natural History Museum, London — Dino Directory: ${d.nama}`, url: `https://www.nhm.ac.uk/discover/dino-directory/${d.ilmiah.split(" ")[0].toLowerCase()}.html`, jenis: "Museum" });

  items[d.id] = {
    id: d.id,
    nama: d.nama,
    image: {
      path: imgPath, url: `assets/dinosaurs/${d.id}.webp`, alt,
      status: imgOk ? "tersedia" : "placeholder",
      needsReplacement: !imgOk,
      modified: imgOk,
      modification: imgOk ? "Diunduh sebagai thumbnail, diubah ukurannya (maks. 800 px) dan dikonversi ke WebP; isi gambar tidak diedit." : "",
      source: im ? { file: im.file, pageUrl: im.pageUrl, author: im.author, credit: im.credit, license: im.license, licenseUrl: im.licenseUrl, description: im.description } : null,
    },
    audio: {
      path: audPath, url: `assets/audio/${d.id}.mp3`,
      status: audOk ? "tersedia" : "placeholder",
      needsReplacement: !audOk,
      transcript: audOk ? af.transcript ?? null : null,
      label: audOk ? af.label ?? "Efek/rekonstruksi suara — bukan rekaman dinosaurus asli" : null,
      modified: audOk ? !!af.modified : false,
      source: audOk ? af.source : null,
    },
    sumber,
    verifikasi: { wikipedia: !!f.wikiOk, pbdb: !!f.pbdb, nhm: !!f.nhm },
  };
  if (!imgOk) missingImg.push(d);
  if (!audOk) missingAudio.push(d);

  // laporan verifikasi
  const ex = (f.extract || "");
  const wl = [...ex.matchAll(/(\d+(?:\.\d+)?)(?:\s*(?:to|–|-|and)\s*(\d+(?:\.\d+)?))?\s*(?:m\b|metres|meters)/g)].slice(0, 3).map((m) => m[0]).join(" | ");
  const wm = [...ex.matchAll(/(\d+(?:\.\d+)?)(?:\s*(?:to|–|-)\s*(\d+(?:\.\d+)?))?\s*million years ago/g)].slice(0, 2).map((m) => m[0]).join(" | ");
  let flag = "", note = "";
  if (f.pbdb && d.mya) {
    const { fea, lla } = f.pbdb;
    if (d.mya[0] > fea + 2 || d.mya[1] < lla - 2) {
      const msg = ` PBDB-rentang[${lla}..${fea}]`;
      if (/PBDB/i.test(d.ragu || "")) note += `${msg} (selisih dijelaskan di ragu)`;
      else flag += msg;
    }
  }
  if (!d.non && !f.pbdb) flag += " TIDAK-DI-PBDB-DINOSAURIA";
  if (!f.wikiOk) flag += " WIKI-TIDAK-ADA";
  verify.push(`${d.id} | mya ${d.mya} | ukuran "${d.ukuran}" | wiki: ${wm} || ${wl} ${flag ? "  <<" + flag : ""}${note ? "  catatan:" + note : ""}`);
}

fs.writeFileSync("scripts/out/verify.txt", verify.join("\n"));
const manifest = {
  versi: 1,
  dibuat: new Date().toISOString().slice(0, 10),
  catatan: "Manifest aset terpusat. Ganti berkas di public/assets/dinosaurs/<id>.webp atau public/assets/audio/<id>.mp3 dengan nama yang sama, lalu perbarui entri ini (status, sumber, lisensi, atribusi).",
  umum: [
    { judul: "International Chronostratigraphic Chart (ICS)", url: "https://stratigraphy.org/chart", jenis: "Skala waktu geologi resmi" },
    { judul: "Paleobiology Database (PBDB)", url: "https://paleobiodb.org/", jenis: "Basis data paleontologi" },
    { judul: "Natural History Museum, London — Dino Directory", url: "https://www.nhm.ac.uk/discover/dino-directory/", jenis: "Museum" },
    { judul: "Wikipedia (bahasa Inggris) — artikel dinosaurus", url: "https://en.wikipedia.org/wiki/List_of_dinosaur_genera", jenis: "Ensiklopedia daring, CC BY-SA 4.0" },
    { judul: "Wikimedia Commons", url: "https://commons.wikimedia.org/", jenis: "Sumber gambar" },
  ],
  items,
};
fs.writeFileSync("src/data/manifest.json", JSON.stringify(manifest, null, 1));

const ok = list.length - missingImg.length;
const md = [
  "# Aset yang perlu diganti",
  "",
  `Dibuat otomatis oleh \`scripts/build-manifest.mjs\` pada ${manifest.dibuat}.`,
  "",
  `- Gambar tersedia: **${ok} dari ${list.length}** entri`,
  `- Gambar belum ditemukan (berkas kosong sudah dibuat): **${missingImg.length}**`,
  `- Audio tersedia: **${list.length - missingAudio.length}** · belum tersedia: **${missingAudio.length}** (semua berkas \`.mp3\` kosong dibuat sebagai placeholder)`,
  "",
  "Cara mengganti: timpa berkas kosong dengan berkas asli bernama sama, lalu perbarui entri di `src/data/manifest.json` (status → `tersedia`, isi `source`, lisensi, atribusi) atau jalankan ulang skrip.",
  "",
  "## Gambar yang belum ditemukan",
  "",
  ...missingImg.map((d) => `- [ ] \`${d.id}\` — ${d.nama} → \`public/assets/dinosaurs/${d.id}.webp\``),
  "",
  "## Audio yang belum ditemukan",
  "",
  "Tidak ditemukan audio berlisensi terbuka yang sesuai untuk entri berikut (dan perlu diingat: dinosaurus tidak punya rekaman asli; audio hanya bisa berupa efek/rekonstruksi yang diberi label).",
  "",
  ...missingAudio.map((d) => `- [ ] \`${d.id}\` → \`public/assets/audio/${d.id}.mp3\``),
  "",
].join("\n");
fs.mkdirSync("docs", { recursive: true });
fs.writeFileSync("docs/ASET_YANG_PERLU_DIGANTI.md", md);
console.log(`Manifest: ${list.length} entri; gambar ok ${ok}; gambar hilang ${missingImg.length}; audio ok ${list.length - missingAudio.length}`);
