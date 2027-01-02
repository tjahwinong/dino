// Membuat varian gambar responsif 480 px di samping berkas utama (mis. triceratops-480.webp).
// Jalankan manual setelah mengganti gambar: node scripts/build-responsive-images.mjs [--paksa]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ukuranWebp } from "./lib/webp.mjs";

const TARGET = 480;
const KUALITAS = "78";
const DIREKTORI = ["public/assets/dinosaurs", "public/assets/dinosaurs/rekonstruksi"];
const paksa = process.argv.includes("--paksa");

function urlVarian(source) {
  return source.replace(/\.webp$/i, `-${TARGET}.webp`);
}

let ffmpegSiap = false;
function pastikanFfmpeg() {
  if (ffmpegSiap) return;
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    ffmpegSiap = true;
  } catch {
    throw new Error("ffmpeg tidak ditemukan di PATH. Pasang ffmpeg untuk membuat varian gambar responsif.");
  }
}

let dibuat = 0;
let dilewati = 0;
let dihapus = 0;

for (const dir of DIREKTORI) {
  if (!fs.existsSync(dir)) continue;
  for (const nama of fs.readdirSync(dir).sort()) {
    if (!nama.endsWith(".webp") || nama.endsWith(`-${TARGET}.webp`)) continue;
    const sumber = path.join(dir, nama);
    const tujuan = urlVarian(sumber);
    const stat = fs.statSync(sumber);
    const ukuran = stat.size > 0 ? ukuranWebp(fs.readFileSync(sumber)) : null;

    if (!ukuran || ukuran.width <= TARGET) {
      if (fs.existsSync(tujuan)) {
        fs.rmSync(tujuan, { force: true });
        dihapus++;
        console.log(`HAPUS ${tujuan} (sumber tidak tersedia atau <= ${TARGET} px)`);
      }
      continue;
    }

    if (!paksa && fs.existsSync(tujuan) && fs.statSync(tujuan).mtimeMs >= stat.mtimeMs) {
      dilewati++;
      continue;
    }

    pastikanFfmpeg();
    const sementara = `${tujuan}.tmp.webp`;
    try {
      execFileSync(
        "ffmpeg",
        ["-y", "-v", "error", "-i", sumber, "-vf", `scale=${TARGET}:-2:flags=lanczos`, "-c:v", "libwebp", "-quality", KUALITAS, "-compression_level", "6", sementara],
        { stdio: "pipe" },
      );
      fs.renameSync(sementara, tujuan);
      dibuat++;
      console.log(`BUAT ${tujuan} dari ${ukuran.width}x${ukuran.height}`);
    } finally {
      if (fs.existsSync(sementara)) fs.rmSync(sementara, { force: true });
    }
  }
}

// Bersihkan varian yang sumbernya sudah tidak ada.
for (const dir of DIREKTORI) {
  if (!fs.existsSync(dir)) continue;
  for (const nama of fs.readdirSync(dir)) {
    if (!nama.endsWith(`-${TARGET}.webp`)) continue;
    const sumber = path.join(dir, nama.replace(new RegExp(`-${TARGET}\\.webp$`), ".webp"));
    if (!fs.existsSync(sumber)) {
      fs.rmSync(path.join(dir, nama), { force: true });
      dihapus++;
      console.log(`HAPUS ${path.join(dir, nama)} (sumber hilang)`);
    }
  }
}

console.log(`Selesai: ${dibuat} dibuat, ${dilewati} dilewati, ${dihapus} dihapus.`);
