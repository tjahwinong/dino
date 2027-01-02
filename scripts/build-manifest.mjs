// Membuat src/data/manifest.json, berkas placeholder kosong, laporan verifikasi, dan docs/ASET_YANG_PERLU_DIGANTI.md
// Jalankan setelah scripts/fetch-assets.mjs: node scripts/build-manifest.mjs
import fs from "node:fs";
import path from "node:path";
import { parseEntries } from "./lib/parse-data.mjs";
import { ukuranWebp } from "./lib/webp.mjs";

if (!fs.existsSync("scripts/out/found.json")) {
  console.error("scripts/out/found.json tidak ditemukan. Jalankan `node scripts/fetch-assets.mjs` dulu.");
  process.exit(1);
}
const found = JSON.parse(fs.readFileSync("scripts/out/found.json", "utf8"));
const prevItems = fs.existsSync("src/data/manifest.json")
  ? (JSON.parse(fs.readFileSync("src/data/manifest.json", "utf8")).items ?? {})
  : {};
const AUDIO_CATALOG_PATH = "scripts/audio-catalog.json";
const audioCatalog = fs.existsSync(AUDIO_CATALOG_PATH)
  ? JSON.parse(fs.readFileSync(AUDIO_CATALOG_PATH, "utf8"))
  : { suara: {}, kelompok: {}, khusus: {} };
const AUDIO_LABEL = "Efek/rekonstruksi suara — bukan rekaman dinosaurus asli";
const SITASI_PATH = "docs/peningkatan/sitasi.json";
const sitasiData = fs.existsSync(SITASI_PATH)
  ? JSON.parse(fs.readFileSync(SITASI_PATH, "utf8"))
  : { sitasi: {}, pola_terlarang: [] };
const sitasiValid = new Set(Object.keys(sitasiData.sitasi || {}));
const polaTerlarang = Array.isArray(sitasiData.pola_terlarang) ? sitasiData.pola_terlarang : [];

function validasiAudio(audio, konteks) {
  const ids = Array.isArray(audio.sitasi) ? audio.sitasi : audio.sitasi ? [audio.sitasi] : [];
  for (const id of ids) {
    if (!sitasiValid.has(id)) {
      throw new Error(`${konteks}: id sitasi audio tidak dikenal "${id}"`);
    }
  }
  const teks = JSON.stringify(audio);
  for (const pola of polaTerlarang) {
    if (pola && teks.includes(pola)) {
      throw new Error(`${konteks}: frasa terlarang "${pola}" muncul di metadata audio`);
    }
  }
  return audio;
}

function berkasAudioValid(url) {
  if (!url) return false;
  const berkas = path.join("public", url);
  return fs.existsSync(berkas) && fs.statSync(berkas).size > 1000;
}

function normalisasiSuara(kunci) {
  const item = audioCatalog.suara?.[kunci];
  const url = item?.file ?? item?.url;
  if (!item || !url || !item.source || !berkasAudioValid(url)) return null;
  const fallback = typeof item.fallback === "string" ? item.fallback : item.fallback?.url ?? item.fallbackUrl;
  const fallbackUrl = fallback && berkasAudioValid(fallback) ? fallback : null;
  const variant = {
    url,
    ...(fallbackUrl ? { fallbackUrl } : {}),
    ...(typeof item.durasi === "number" ? { durasi: item.durasi } : {}),
    label: item.label ?? AUDIO_LABEL,
    transcript: item.transcript ?? null,
    source: {
      title: item.source.title,
      author: item.source.author,
      pageUrl: item.source.pageUrl,
      license: item.source.license,
      licenseUrl: item.source.licenseUrl,
    },
  };
  return { item, variant };
}

function katalogAudio(d) {
  const pilihan = audioCatalog.khusus?.[d.id] ?? audioCatalog.kelompok?.[d.kelompok];
  const kunciList = Array.isArray(pilihan) ? pilihan : pilihan ? [pilihan] : [];
  const hasil = kunciList.map(normalisasiSuara).filter(Boolean);
  if (hasil.length === 0) return null;
  const { item: itemPertama, variant: varianPertama } = hasil[0];
  const opsional = {
    ...(itemPertama.alasan ? { alasan: itemPertama.alasan } : {}),
    ...(itemPertama.sitasi ? { sitasi: itemPertama.sitasi } : {}),
    ...(itemPertama.slot ? { slot: itemPertama.slot } : {}),
  };
  if (!Array.isArray(pilihan)) {
    return validasiAudio(
      {
        url: varianPertama.url,
        status: "tersedia",
        transcript: varianPertama.transcript,
        label: varianPertama.label,
        source: varianPertama.source,
        ...(varianPertama.fallbackUrl ? { fallbackUrl: varianPertama.fallbackUrl } : {}),
        ...(varianPertama.durasi !== undefined ? { durasi: varianPertama.durasi } : {}),
        ...opsional,
      },
      d.id,
    );
  }
  return validasiAudio(
    {
      url: varianPertama.url,
      status: "tersedia",
      transcript: varianPertama.transcript,
      label: varianPertama.label,
      source: varianPertama.source,
      varian: hasil.map(({ variant }) => variant),
      ...opsional,
    },
    d.id,
  );
}

const list = [];
for (const f of fs.readdirSync("src/data").filter((f) => /^(dinos-.*|non-dinosaurus)\.ts$/.test(f)).sort()) {
  list.push(...parseEntries(fs.readFileSync(path.join("src/data", f), "utf8"), { non: f.startsWith("non") }));
}

const MIN_IMG = 1500;
const REK_DIR = "public/assets/dinosaurs/rekonstruksi";
const REK_URL = "assets/dinosaurs/rekonstruksi";
const JENIS_VALID = new Set(["fosil", "rekonstruksi", "lain"]);
const FOSSIL_RE = /skelet|fossil|mount|museum|specimen|cast|skull|holotype/i;
fs.mkdirSync(REK_DIR, { recursive: true });

const TARGET_480 = 480;
function urlVarian480(url) {
  return url.replace(/\.webp$/i, `-${TARGET_480}.webp`);
}
function varian480Tersedia(pathBerkas, url) {
  const berkas = pathBerkas.replace(/\.webp$/i, `-${TARGET_480}.webp`);
  if (!fs.existsSync(berkas) || fs.statSync(berkas).size === 0) return null;
  const ukuran = ukuranWebp(fs.readFileSync(berkas));
  if (!ukuran || ukuran.width !== TARGET_480) return null;
  return urlVarian480(url);
}

function jenisGambar(im, prevImage, keepImg) {
  if (keepImg) {
    if (prevImage?.jenis && JENIS_VALID.has(prevImage.jenis)) return prevImage.jenis;
    if (/ilustrasi atau rekonstruksi/i.test(prevImage?.alt || "")) return "rekonstruksi";
    return "fosil";
  }
  if (im) return FOSSIL_RE.test(im.description + " " + im.file) ? "fosil" : "rekonstruksi";
  return "fosil";
}

const items = {};
const missingImg = [], missingAudio = [], missingRek = [], verify = [];
for (const d of list) {
  const f = found[d.id] || {};
  const prev = prevItems[d.id];
  const prevImage = prev?.image;
  const prevAudio = prev?.audio;
  const imgPath = `public/assets/dinosaurs/${d.id}.webp`;
  const audPath = `public/assets/audio/${d.id}.mp3`;
  const imgOk = fs.existsSync(imgPath) && fs.statSync(imgPath).size >= MIN_IMG;
  const imgSize = imgOk ? ukuranWebp(fs.readFileSync(imgPath)) : null;
  const imgUrl = `assets/dinosaurs/${d.id}.webp`;
  const img480 = imgSize && imgSize.width > TARGET_480 ? varian480Tersedia(imgPath, imgUrl) : null;
  if (!fs.existsSync(imgPath)) fs.writeFileSync(imgPath, "");

  const im = imgOk ? f.image : null;
  const keepImg = imgOk && prevImage?.status === "tersedia" && prevImage.source;
  const jenis = jenisGambar(im, prevImage, keepImg);
  let alt = `Gambar ${d.nama} (belum ada gambar yang tersedia)`;
  if (keepImg) {
    alt = prevImage.alt || `Gambar ${d.nama}`;
  } else if (im) {
    const tipe = FOSSIL_RE.test(im.description + " " + im.file) ? "foto kerangka atau fosil" : "ilustrasi atau rekonstruksi";
    alt = `${d.nama}: ${tipe} dari Wikimedia Commons. Keterangan asli (bahasa Inggris): ${im.description || im.file.replace(/^File:/, "").replace(/\.\w+$/, "")}`.slice(0, 300);
  }
  const audFileOk = fs.existsSync(audPath) && fs.statSync(audPath).size > 1000;
  const audOk = audFileOk && prevAudio?.status === "tersedia" && prevAudio.source && prevAudio.url === `assets/audio/${d.id}.mp3`;
  const audio = audOk
    ? validasiAudio(
        {
          url: prevAudio.url,
          status: "tersedia",
          transcript: prevAudio.transcript ?? null,
          label: prevAudio.label ?? AUDIO_LABEL,
          source: prevAudio.source,
          ...(prevAudio.fallbackUrl ? { fallbackUrl: prevAudio.fallbackUrl } : {}),
          ...(typeof prevAudio.durasi === "number" ? { durasi: prevAudio.durasi } : {}),
          ...(prevAudio.alasan ? { alasan: prevAudio.alasan } : {}),
          ...(prevAudio.sitasi ? { sitasi: prevAudio.sitasi } : {}),
          ...(prevAudio.slot ? { slot: prevAudio.slot } : {}),
          ...(Array.isArray(prevAudio.varian) && prevAudio.varian.length ? { varian: prevAudio.varian } : {}),
        },
        d.id,
      )
    : katalogAudio(d);
  if (!audio && !fs.existsSync(audPath)) fs.writeFileSync(audPath, "");

  let rekonstruksi = null;
  const isRekPrimary = jenis === "rekonstruksi";
  if (!isRekPrimary) {
    const rekPath = `${REK_DIR}/${d.id}.webp`;
    const rekUrl = `${REK_URL}/${d.id}.webp`;
    const rekOk = fs.existsSync(rekPath) && fs.statSync(rekPath).size >= MIN_IMG;
    const rekSize = rekOk ? ukuranWebp(fs.readFileSync(rekPath)) : null;
    const rek480 = rekSize && rekSize.width > TARGET_480 ? varian480Tersedia(rekPath, rekUrl) : null;
    if (!fs.existsSync(rekPath)) fs.writeFileSync(rekPath, "");
    const prevRek = prev?.rekonstruksi;
    const keepRek = rekOk && prevRek?.status === "tersedia" && prevRek.source;
    let rekAlt = `Rekonstruksi artistik ${d.nama} (belum ada gambar yang tersedia)`;
    if (keepRek) rekAlt = prevRek.alt || `Rekonstruksi artistik ${d.nama}`;
    rekonstruksi = {
      path: rekPath, url: rekUrl, alt: rekAlt,
      ...(rekSize ? { width: rekSize.width, height: rekSize.height } : {}),
      ...(rek480 ? { src480: rek480 } : {}),
      status: rekOk ? "tersedia" : "placeholder",
      source: keepRek ? prevRek.source : null,
      ...(keepRek && prevRek.catatan ? { catatan: prevRek.catatan } : {}),
    };
  }

  const rekTersedia = isRekPrimary ? imgOk : rekonstruksi?.status === "tersedia";
  if (!imgOk) missingImg.push(d);
  if (!rekTersedia) missingRek.push(d);
  const sumber = [];
  if (f.wikiOk) sumber.push({ judul: `Wikipedia (bahasa Inggris): ${f.wikiTitle}`, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(f.wikiTitle.replace(/ /g, "_"))}`, jenis: "Ensiklopedia daring, CC BY-SA 4.0" });
  if (f.pbdb) sumber.push({ judul: `Paleobiology Database: ${d.ilmiah.split(" ")[0]}`, url: `https://paleobiodb.org/data1.2/taxa/single.json?name=${encodeURIComponent(d.ilmiah.split(" ")[0])}&show=app`, jenis: "Basis data ilmiah, data JSON (rentang waktu & taksonomi)" });
  if (f.nhm) sumber.push({ judul: `Natural History Museum, London — Dino Directory: ${d.nama}`, url: `https://www.nhm.ac.uk/discover/dino-directory/${d.ilmiah.split(" ")[0].toLowerCase()}.html`, jenis: "Museum" });

  items[d.id] = {
    image: {
      path: imgPath, url: imgUrl, alt, jenis,
      ...(imgSize ? { width: imgSize.width, height: imgSize.height } : {}),
      ...(img480 ? { src480: img480 } : {}),
      status: imgOk ? "tersedia" : "placeholder",
      source: keepImg ? prevImage.source : im ? { file: im.file, pageUrl: im.pageUrl, author: im.author, license: im.license, licenseUrl: im.licenseUrl } : null,
      ...(keepImg && prevImage.catatan ? { catatan: prevImage.catatan } : {}),
    },
    rekonstruksi,
    audio: audio ?? {
      url: `assets/audio/${d.id}.mp3`,
      status: "placeholder",
      transcript: null,
      label: null,
      source: null,
    },
    sumber,
  };
  if (!audio) missingAudio.push(d);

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
  versi: 2,
  dibuat: new Date().toISOString().slice(0, 10),
  catatan: "Manifest aset terpusat. Ganti berkas di public/assets/dinosaurs/<id>.webp dengan nama yang sama, lalu perbarui entri ini (status, jenis, sumber, lisensi, atribusi). Audio memakai efek suara rekaan bersama dari scripts/audio-catalog.json di public/assets/audio/<slug>.mp3; jangan mengklaimnya sebagai rekaman asli.",
  umum: [
    { judul: "International Chronostratigraphic Chart (ICS)", url: "https://stratigraphy.org/chart", jenis: "Skala waktu geologi resmi" },
    { judul: "Paleobiology Database (PBDB)", url: "https://paleobiodb.org/", jenis: "Basis data paleontologi" },
    { judul: "Natural History Museum, London — Dino Directory", url: "https://www.nhm.ac.uk/discover/dino-directory/", jenis: "Museum" },
    { judul: "Wikipedia (bahasa Inggris) — artikel dinosaurus", url: "https://en.wikipedia.org/wiki/List_of_dinosaur_genera", jenis: "Ensiklopedia daring, CC BY-SA 4.0" },
    { judul: "Wikimedia Commons", url: "https://commons.wikimedia.org/", jenis: "Sumber gambar" },
    { judul: "Freesound — efek suara CC0", url: "https://freesound.org/", jenis: "Basis data audio, CC0 (efek suara rekaan)" },
  ],
  items,
};
fs.writeFileSync("src/data/manifest.json", JSON.stringify(manifest, null, 1));

const ok = list.length - missingImg.length;
const rekOk = list.length - missingRek.length;
const md = [
  "# Aset yang perlu diganti",
  "",
  `Dibuat otomatis oleh \`scripts/build-manifest.mjs\` pada ${manifest.dibuat}.`,
  "",
  `- Gambar utama/fosil tersedia: **${ok} dari ${list.length}** entri`,
  `- Gambar utama/fosil belum ditemukan (berkas kosong sudah dibuat): **${missingImg.length}**`,
  `- Rekonstruksi artistik tersedia: **${rekOk} dari ${list.length}** entri (termasuk entri yang gambar utamanya sudah merupakan rekonstruksi)`,
  `- Audio tersedia: **${list.length - missingAudio.length}** · belum tersedia: **${missingAudio.length}** ${missingAudio.length === 0 && Object.keys(audioCatalog.suara || {}).length ? "(efek suara rekaan CC0 bersama dari `scripts/audio-catalog.json`, bukan rekaman asli)" : "(berkas `.mp3` kosong dibuat sebagai placeholder)"}`,
  "",
  "Cara mengganti: timpa berkas kosong dengan berkas asli bernama sama, lalu perbarui entri di `src/data/manifest.json` (status → `tersedia`, isi `source`, lisensi, atribusi) atau jalankan ulang skrip. Berkas rekonstruksi diletakkan di `public/assets/dinosaurs/rekonstruksi/<id>.webp`. Efek suara rekaan diatur di `scripts/audio-catalog.json` dan disimpan bersama di `public/assets/audio/<slug>.mp3`.",
  "",
  "## Gambar utama yang belum ditemukan",
  "",
  ...missingImg.map((d) => `- [ ] \`${d.id}\` — ${d.nama} → \`public/assets/dinosaurs/${d.id}.webp\` (rekonstruksi tetap ditampilkan bila tersedia)`),
  "",
  "## Rekonstruksi yang belum ditemukan",
  "",
  ...missingRek.map((d) => `- [ ] \`${d.id}\` — ${d.nama} → \`public/assets/dinosaurs/rekonstruksi/${d.id}.webp\``),
  missingRek.length === 0 ? "Tidak ada." : "",
  "",
  "## Audio yang belum ditemukan",
  "",
  ...(missingAudio.length === 0
    ? ["Tidak ada. Semua entri memakai efek suara rekaan berlisensi CC0; dinosaurus tidak punya rekaman asli dan setiap pemutar memberi label rekaan."]
    : [
        "Entri berikut belum mendapat efek suara rekaan (dinosaurus tidak punya rekaman asli; audio hanya bisa berupa efek berlabel).",
        "",
        ...missingAudio.map((d) => `- [ ] \`${d.id}\` → \`public/assets/audio/${d.id}.mp3\``),
      ]),
  "",
].join("\n");
fs.mkdirSync("docs", { recursive: true });
fs.writeFileSync("docs/ASET_YANG_PERLU_DIGANTI.md", md);
console.log(`Manifest: ${list.length} entri; gambar ok ${ok}; gambar hilang ${missingImg.length}; audio ok ${list.length - missingAudio.length}`);
