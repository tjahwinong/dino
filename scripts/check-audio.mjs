// Memeriksa konsistensi katalog audio dan manifest audio.
// Jalankan: node scripts/check-audio.mjs --strict
import fs from "node:fs";
import path from "node:path";

const strict = process.argv.includes("--strict");
const errors = [];
const warnings = [];
const CATALOG_PATH = "scripts/audio-catalog.json";
const SITASI_PATH = "docs/peningkatan/sitasi.json";
const MANIFEST_PATH = "src/data/manifest.json";

function bacaJson(berkas) {
  if (!fs.existsSync(berkas)) {
    errors.push(`berkas tidak ditemukan: ${berkas}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(berkas, "utf8"));
  } catch (err) {
    errors.push(`JSON rusak di ${berkas}: ${err.message}`);
    return null;
  }
}

function berkasAudioValid(url) {
  if (typeof url !== "string" || !url.trim()) return false;
  const berkas = path.join("public", url.replace(/^\/+/, ""));
  return fs.existsSync(berkas) && fs.statSync(berkas).size > 1000;
}

function lisensiDiizinkan(license) {
  if (typeof license !== "string") return false;
  const l = license.trim();
  if (/^(CC0|Public domain|PD)(\s|$)/i.test(l)) return true;
  return /^CC BY(-SA)? \d\.\d$/i.test(l);
}

function urlValid(url) {
  return typeof url === "string" && /^https?:\/\//i.test(url);
}

function teksSitasi(sitasi) {
  if (Array.isArray(sitasi)) return sitasi;
  if (typeof sitasi === "string" && sitasi.trim()) return [sitasi];
  return [];
}

function cekSource(source, konteks) {
  if (!source || typeof source !== "object") {
    errors.push(`${konteks}: source wajib ada`);
    return;
  }
  for (const field of ["title", "author", "license", "pageUrl", "licenseUrl"]) {
    if (typeof source[field] !== "string" || !source[field].trim()) {
      errors.push(`${konteks}: source.${field} wajib diisi`);
    }
  }
  if (source.pageUrl && !urlValid(source.pageUrl)) {
    errors.push(`${konteks}: source.pageUrl tidak valid`);
  }
  if (source.licenseUrl && !urlValid(source.licenseUrl)) {
    errors.push(`${konteks}: source.licenseUrl tidak valid`);
  }
  if (source.license && !lisensiDiizinkan(source.license)) {
    errors.push(`${konteks}: lisensi tidak diizinkan "${source.license}"`);
  }
}

function cekAudio(audio, konteks, sitasiValid, polaTerlarang, { wajibMetadata = strict, cekMetadata = true } = {}) {
  if (!audio || typeof audio !== "object") {
    errors.push(`${konteks}: objek audio tidak valid`);
    return;
  }
  if (typeof audio.url !== "string" || !berkasAudioValid(audio.url)) {
    errors.push(`${konteks}: berkas audio tidak ada atau terlalu kecil (${audio.url})`);
  }
  if (audio.fallbackUrl !== undefined && !berkasAudioValid(audio.fallbackUrl)) {
    errors.push(`${konteks}: berkas fallback audio tidak ada atau terlalu kecil (${audio.fallbackUrl})`);
  }
  if (typeof audio.label !== "string" || !audio.label.trim()) {
    errors.push(`${konteks}: label wajib diisi`);
  }
  if (typeof audio.transcript !== "string" || !audio.transcript.trim()) {
    errors.push(`${konteks}: transcript wajib diisi`);
  }
  if (audio.durasi !== undefined && (typeof audio.durasi !== "number" || audio.durasi <= 0)) {
    errors.push(`${konteks}: durasi harus angka positif`);
  }
  cekSource(audio.source, konteks);

  const ids = teksSitasi(audio.sitasi);
  for (const id of ids) {
    if (!sitasiValid.has(id)) {
      errors.push(`${konteks}: id sitasi tidak dikenal "${id}"`);
    }
  }
  if (cekMetadata) {
    if (ids.length === 0) {
      if (wajibMetadata) errors.push(`${konteks}: sitasi wajib diisi`);
      else warnings.push(`${konteks}: sitasi kosong`);
    }
    if (typeof audio.alasan !== "string" || !audio.alasan.trim()) {
      if (wajibMetadata) errors.push(`${konteks}: alasan wajib diisi`);
      else warnings.push(`${konteks}: alasan kosong`);
    }
  }

  const teks = JSON.stringify(audio);
  for (const pola of polaTerlarang) {
    if (pola && teks.includes(pola)) {
      errors.push(`${konteks}: frasa terlarang "${pola}" muncul di metadata audio`);
    }
  }

  if (Array.isArray(audio.varian)) {
    if (audio.varian.length === 0) errors.push(`${konteks}: varian tidak boleh kosong`);
    audio.varian.forEach((varian, i) => {
      cekAudio(varian, `${konteks}.varian[${i}]`, sitasiValid, polaTerlarang, {
        wajibMetadata: false,
        cekMetadata: false,
      });
    });
  }
}

const catalog = bacaJson(CATALOG_PATH);
const sitasiData = bacaJson(SITASI_PATH);
const manifest = bacaJson(MANIFEST_PATH);
if (!catalog || !sitasiData || !manifest) {
  for (const err of errors) console.error(`GALAT: ${err}`);
  process.exit(1);
}

const sitasiValid = new Set(Object.keys(sitasiData.sitasi || {}));
const polaTerlarang = Array.isArray(sitasiData.pola_terlarang) ? sitasiData.pola_terlarang : [];
const suara = catalog.suara && typeof catalog.suara === "object" ? catalog.suara : {};
const items = manifest.items && typeof manifest.items === "object" ? manifest.items : {};
const slugKeys = new Set(Object.keys(suara));

if (Object.keys(suara).length === 0) errors.push("katalog audio tidak memiliki entri suara");
const teksKatalog = JSON.stringify(catalog);
for (const pola of polaTerlarang) {
  if (pola && teksKatalog.includes(pola)) {
    errors.push(`katalog: frasa terlarang "${pola}" muncul di katalog audio`);
  }
}

for (const [slug, item] of Object.entries(suara)) {
  const konteks = `katalog.${slug}`;
  if (!item || typeof item !== "object") {
    errors.push(`${konteks}: entri tidak valid`);
    continue;
  }
  const url = item.file ?? item.url;
  const fallback = typeof item.fallback === "string" ? item.fallback : item.fallback?.url ?? item.fallbackUrl;
  cekAudio(
    {
      url,
      ...(fallback ? { fallbackUrl: fallback } : {}),
      label: item.label,
      transcript: item.transcript,
      source: item.source,
      ...(item.durasi !== undefined ? { durasi: item.durasi } : {}),
      ...(item.alasan !== undefined ? { alasan: item.alasan } : {}),
      ...(item.sitasi !== undefined ? { sitasi: item.sitasi } : {}),
    },
    konteks,
    sitasiValid,
    polaTerlarang,
  );
}

function cekPemetaan(peta, nama) {
  if (!peta || typeof peta !== "object") {
    errors.push(`${nama} harus berupa objek`);
    return;
  }
  for (const [kunci, nilai] of Object.entries(peta)) {
    const daftar = Array.isArray(nilai) ? nilai : [nilai];
    if (daftar.length === 0) errors.push(`${nama}.${kunci}: pemetaan kosong`);
    for (const slug of daftar) {
      if (typeof slug !== "string" || !slugKeys.has(slug)) {
        errors.push(`${nama}.${kunci}: merujuk suara yang tidak ada "${slug}"`);
      }
    }
  }
}
cekPemetaan(catalog.kelompok ?? {}, "kelompok");
cekPemetaan(catalog.khusus ?? {}, "khusus");
for (const id of Object.keys(catalog.khusus ?? {})) {
  if (!Object.hasOwn(items, id)) errors.push(`khusus.${id}: id tidak ada di manifest`);
}

let jumlahAudio = 0;
for (const [id, item] of Object.entries(items)) {
  const audio = item?.audio;
  if (!audio) {
    errors.push(`manifest.${id}: audio tidak ada`);
    continue;
  }
  if (audio.status === "placeholder") continue;
  if (audio.status !== "tersedia") {
    errors.push(`manifest.${id}: status audio tidak dikenal "${audio.status}"`);
    continue;
  }
  jumlahAudio += 1;
  cekAudio(audio, `manifest.${id}`, sitasiValid, polaTerlarang);
}

for (const peringatan of warnings) console.warn(`PERINGATAN: ${peringatan}`);
if (errors.length > 0) {
  for (const err of errors) console.error(`GALAT: ${err}`);
  console.error(`check-audio: GAGAL (${errors.length} galat, ${warnings.length} peringatan)`);
  process.exit(1);
}
console.log(
  `check-audio: OK (${Object.keys(suara).length} suara katalog, ${jumlahAudio} audio manifest${strict ? ", mode ketat" : ""})`,
);
