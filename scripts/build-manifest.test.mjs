import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "build-manifest.mjs");

function webpPalsu(width, height) {
  const buffer = Buffer.alloc(1600, 0);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(buffer.length - 8, 4);
  buffer.write("WEBP", 8, "ascii");
  buffer.write("VP8X", 12, "ascii");
  buffer.writeUInt32LE(10, 16);
  buffer.writeUIntLE(width - 1, 24, 3);
  buffer.writeUIntLE(height - 1, 27, 3);
  return buffer;
}

test("build-manifest mempertahankan aset manual, memakai data found, dan membuat placeholder", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jelajah-dino-manifest-"));
  try {
    fs.mkdirSync(path.join(tmp, "src/data"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "scripts/out"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "public/assets/dinosaurs"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "public/assets/audio"), { recursive: true });

    fs.writeFileSync(path.join(tmp, "src/data/dinos-trias.ts"), `
export const triasDinos = [
  {
    id: "manual",
    nama: "Manual",
    ilmiah: "Manual contohus",
    mya: [120, 100],
    ukuran: "Panjang 3 m",
  },
  {
    id: "skrip",
    nama: "Skrip",
    ilmiah: "Skrip contohus",
    mya: [120, 100],
    ukuran: "Panjang 4 m",
  },
  {
    id: "kosong",
    nama: "Kosong",
    ilmiah: "Kosong contohus",
    mya: [120, 100],
    ukuran: "Panjang 5 m",
  },
];
`);
    const found = {
      manual: {
        wikiTitle: "Manual", wikiOk: true, extract: "", nhm: false,
        image: { file: "File:Lama.jpg", pageUrl: "https://commons.example/lama", author: "Penulis Lama", license: "CC BY 4.0", licenseUrl: "https://lic.example/lama", description: "gambar lama" },
        pbdb: { fea: 125, lla: 95 },
      },
      skrip: {
        wikiTitle: "Skrip", wikiOk: true, extract: "Panjang 4 m.", nhm: true,
        image: { file: "File:Skrip.jpg", pageUrl: "https://commons.example/skrip", author: "Pembuat Skrip", license: "CC BY-SA 4.0", licenseUrl: "https://lic.example/skrip", description: "Skeleton of Skrip" },
        pbdb: { fea: 125, lla: 95 },
      },
      kosong: {
        wikiTitle: "Kosong", wikiOk: true, extract: "", nhm: false, image: null,
        pbdb: { fea: 125, lla: 95 },
      },
    };
    fs.writeFileSync(path.join(tmp, "scripts/out/found.json"), JSON.stringify(found));

    const oldManifest = {
      versi: 1,
      dibuat: "2026-01-01",
      catatan: "lama",
      umum: [],
      items: {
        manual: {
          image: {
            path: "public/assets/dinosaurs/manual.webp",
            url: "assets/dinosaurs/manual.webp",
            alt: "Teks alt manual",
            status: "tersedia",
            source: { file: "File:Manual.jpg", pageUrl: "https://commons.example/manual", author: "Pembuat Manual", license: "CC BY 4.0", licenseUrl: "https://lic.example/manual" },
            catatan: "Catatan gambar manual",
          },
          audio: {
            path: "public/assets/audio/manual.mp3",
            url: "assets/audio/manual.mp3",
            status: "tersedia",
            transcript: "Transkrip manual",
            label: "Rekonstruksi manual",
            source: { title: "Audio manual", author: "Pembuat Audio", pageUrl: "https://audio.example/manual", license: "CC BY 4.0", licenseUrl: "https://lic.example/audio" },
          },
          sumber: [],
        },
      },
    };
    fs.writeFileSync(path.join(tmp, "src/data/manifest.json"), JSON.stringify(oldManifest));
    fs.writeFileSync(path.join(tmp, "public/assets/dinosaurs/manual.webp"), webpPalsu(800, 600));
    fs.writeFileSync(path.join(tmp, "public/assets/dinosaurs/manual-480.webp"), webpPalsu(480, 360));
    fs.writeFileSync(path.join(tmp, "public/assets/audio/manual.mp3"), Buffer.alloc(1200, 1));
    fs.writeFileSync(path.join(tmp, "public/assets/dinosaurs/skrip.webp"), webpPalsu(533, 800));

    execFileSync(process.execPath, [SCRIPT], { cwd: tmp, stdio: "pipe" });
    const manifest = JSON.parse(fs.readFileSync(path.join(tmp, "src/data/manifest.json"), "utf8"));

    const manual = manifest.items.manual;
    assert.equal(manual.image.status, "tersedia");
    assert.equal(manual.image.alt, "Teks alt manual");
    assert.equal(manual.image.width, 800);
    assert.equal(manual.image.height, 600);
    assert.equal(manual.image.src480, "assets/dinosaurs/manual-480.webp");
    assert.equal(manual.image.source.author, "Pembuat Manual");
    assert.equal(manual.image.catatan, "Catatan gambar manual");
    assert.equal(manual.audio.status, "tersedia");
    assert.equal(manual.audio.transcript, "Transkrip manual");
    assert.equal(manual.audio.label, "Rekonstruksi manual");
    assert.equal(manual.audio.source.author, "Pembuat Audio");

    const skrip = manifest.items.skrip;
    assert.equal(skrip.image.status, "tersedia");
    assert.equal(skrip.image.width, 533);
    assert.equal(skrip.image.height, 800);
    assert.equal(skrip.image.src480, undefined);
    assert.equal(skrip.image.source.author, "Pembuat Skrip");
    assert.match(skrip.image.alt, /foto kerangka atau fosil/);
    assert.ok(skrip.sumber.some((s) => s.url.includes("wikipedia")));
    assert.ok(skrip.sumber.some((s) => s.url.includes("paleobiodb")));
    assert.ok(skrip.sumber.some((s) => s.url.includes("nhm.ac.uk")));

    const kosong = manifest.items.kosong;
    assert.equal(kosong.image.status, "placeholder");
    assert.equal(kosong.image.source, null);
    assert.equal(kosong.audio.status, "placeholder");
    assert.equal(fs.statSync(path.join(tmp, "public/assets/dinosaurs/kosong.webp")).size, 0);
    assert.ok(fs.existsSync(path.join(tmp, "public/assets/audio/kosong.mp3")));
    assert.equal(manifest.versi, 2);

    const manualRek = manifest.items.manual.rekonstruksi;
    assert.equal(manual.image.jenis, "fosil");
    assert.equal(manualRek.status, "placeholder");
    assert.equal(manualRek.source, null);
    assert.ok(manualRek.path.includes("rekonstruksi/manual.webp"));

    const skripRek = manifest.items.skrip.rekonstruksi;
    assert.equal(skrip.image.jenis, "fosil");
    assert.equal(skripRek.status, "placeholder");

    const kosongRek = manifest.items.kosong.rekonstruksi;
    assert.equal(kosong.image.jenis, "fosil");
    assert.equal(kosong.image.status, "placeholder");
    assert.equal(kosongRek.status, "placeholder");
    assert.ok(fs.existsSync(path.join(tmp, "public/assets/dinosaurs/rekonstruksi/kosong.webp")));

    const md = fs.readFileSync(path.join(tmp, "docs/ASET_YANG_PERLU_DIGANTI.md"), "utf8");
    assert.ok(md.includes("Rekonstruksi artistik tersedia"));

    for (const item of Object.values(manifest.items)) {
      assert.equal("needsReplacement" in item.image, false);
      assert.equal("modification" in item.image, false);
      assert.equal("path" in item.audio, false);
      assert.equal("needsReplacement" in item.audio, false);
    }
    assert.ok(fs.readFileSync(path.join(tmp, "scripts/out/verify.txt"), "utf8").includes("manual"));
    assert.ok(fs.existsSync(path.join(tmp, "docs/ASET_YANG_PERLU_DIGANTI.md")));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("build-manifest memakai katalog audio bersama tanpa membuat placeholder per entri", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jelajah-dino-audio-"));
  try {
    fs.mkdirSync(path.join(tmp, "src/data"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "scripts/out"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "docs/peningkatan"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "public/assets/dinosaurs"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "public/assets/audio"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "src/data/dinos-trias.ts"), `
export const triasDinos = [
  {
    id: "bersama", nama: "Bersama", ilmiah: "Bersama contohus",
    mya: [120, 100], ukuran: "Panjang 2 m", kelompok: "Theropoda",
  },
  {
    id: "tanpa", nama: "Tanpa", ilmiah: "Tanpa contohus",
    mya: [120, 100], ukuran: "Panjang 3 m", kelompok: "Kelompok Lain",
  },
  {
    id: "khusus", nama: "Khusus", ilmiah: "Khusus contohus",
    mya: [120, 100], ukuran: "Panjang 3 m", kelompok: "Theropoda",
  },
  {
    id: "campuran", nama: "Campuran", ilmiah: "Campuran contohus",
    mya: [120, 100], ukuran: "Panjang 3 m", kelompok: "Campuran",
  },
];
`);
    const found = Object.fromEntries(["bersama", "tanpa", "khusus", "campuran"].map((id) => [id, {
      wikiTitle: id, wikiOk: true, extract: "", nhm: false, image: null,
      pbdb: { fea: 125, lla: 95 },
    }]));
    fs.writeFileSync(path.join(tmp, "scripts/out/found.json"), JSON.stringify(found));
    fs.writeFileSync(path.join(tmp, "docs/peningkatan/sitasi.json"), JSON.stringify({
      sitasi: { yoshida2023: { penulis: "Yoshida" } },
      pola_terlarang: ["55 Hz"],
    }));
    fs.writeFileSync(path.join(tmp, "scripts/audio-catalog.json"), JSON.stringify({
      versi: 1,
      suara: {
        raungan: {
          url: "assets/audio/raungan.mp3",
          label: "Efek suara rekaan",
          transcript: "Raungan contoh.",
          source: { title: "Raungan", author: "Pembuat", pageUrl: "https://audio.example/raungan", license: "CC0 1.0", licenseUrl: "https://lic.example/cc0" },
        },
        bisikan: {
          file: "assets/audio/bisikan.mp3",
          fallback: "assets/audio/bisikan.opus",
          durasi: 3.5,
          label: "Bisikan rekaan",
          transcript: "Bisikan contoh.",
          alasan: "Alasan uji.",
          sitasi: "yoshida2023",
          slot: "slot-uji",
          source: { title: "Bisikan", author: "Pembuat Bisikan", pageUrl: "https://audio.example/bisikan", license: "CC0 1.0", licenseUrl: "https://lic.example/cc0" },
        },
      },
      kelompok: { Theropoda: "raungan", Campuran: ["raungan", "bisikan"] },
      khusus: { khusus: "bisikan" },
    }));
    for (const f of ["raungan.mp3", "bisikan.mp3", "bisikan.opus"]) {
      fs.writeFileSync(path.join(tmp, "public/assets/audio", f), Buffer.alloc(1200, 1));
    }

    execFileSync(process.execPath, [SCRIPT], { cwd: tmp, stdio: "pipe" });
    const manifest = JSON.parse(fs.readFileSync(path.join(tmp, "src/data/manifest.json"), "utf8"));

    const bersama = manifest.items.bersama.audio;
    assert.equal(bersama.status, "tersedia");
    assert.equal(bersama.url, "assets/audio/raungan.mp3");
    assert.equal(bersama.label, "Efek suara rekaan");
    assert.equal(bersama.transcript, "Raungan contoh.");
    assert.equal(bersama.source.author, "Pembuat");
    assert.equal("varian" in bersama, false);
    assert.equal("fallbackUrl" in bersama, false);
    assert.equal("alasan" in bersama, false);
    assert.equal(fs.existsSync(path.join(tmp, "public/assets/audio/bersama.mp3")), false);

    const khusus = manifest.items.khusus.audio;
    assert.equal(khusus.url, "assets/audio/bisikan.mp3");
    assert.equal(khusus.fallbackUrl, "assets/audio/bisikan.opus");
    assert.equal(khusus.durasi, 3.5);
    assert.equal(khusus.alasan, "Alasan uji.");
    assert.equal(khusus.sitasi, "yoshida2023");
    assert.equal(khusus.slot, "slot-uji");
    assert.equal(khusus.source.author, "Pembuat Bisikan");

    const campuran = manifest.items.campuran.audio;
    assert.equal(campuran.status, "tersedia");
    assert.equal(campuran.varian.length, 2);
    assert.equal(campuran.varian[0].url, "assets/audio/raungan.mp3");
    assert.equal(campuran.varian[0].source.author, "Pembuat");
    assert.equal(campuran.varian[1].url, "assets/audio/bisikan.mp3");
    assert.equal(campuran.varian[1].source.author, "Pembuat Bisikan");
    assert.equal(campuran.varian[1].fallbackUrl, "assets/audio/bisikan.opus");
    assert.equal(campuran.varian[1].label, "Bisikan rekaan");

    const tanpa = manifest.items.tanpa.audio;
    assert.equal(tanpa.status, "placeholder");
    assert.equal(tanpa.source, null);
    assert.equal(fs.statSync(path.join(tmp, "public/assets/audio/tanpa.mp3")).size, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("build-manifest menolak id sitasi tak dikenal dan frasa audio terlarang", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jelajah-dino-sitasi-"));
  try {
    fs.mkdirSync(path.join(tmp, "src/data"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "scripts/out"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "docs/peningkatan"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "public/assets/dinosaurs"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "public/assets/audio"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "src/data/dinos-trias.ts"), `
export const triasDinos = [
  {
    id: "uji", nama: "Uji", ilmiah: "Uji contohus",
    mya: [120, 100], ukuran: "Panjang 2 m", kelompok: "Theropoda",
  },
];
`);
    fs.writeFileSync(path.join(tmp, "scripts/out/found.json"), JSON.stringify({
      uji: { wikiTitle: "Uji", wikiOk: true, extract: "", nhm: false, image: null, pbdb: { fea: 125, lla: 95 } },
    }));
    fs.writeFileSync(path.join(tmp, "public/assets/audio/raungan.mp3"), Buffer.alloc(1200, 1));

    const tulisKatalog = (tambahan) => fs.writeFileSync(path.join(tmp, "scripts/audio-catalog.json"), JSON.stringify({
      versi: 1,
      suara: {
        raungan: {
          url: "assets/audio/raungan.mp3",
          label: "Efek suara rekaan",
          transcript: "Raungan contoh.",
          source: { title: "Raungan", author: "Pembuat", pageUrl: "https://audio.example/raungan", license: "CC0 1.0", licenseUrl: "https://lic.example/cc0" },
          ...tambahan,
        },
      },
      kelompok: { Theropoda: "raungan" },
      khusus: {},
    }));

    fs.writeFileSync(path.join(tmp, "docs/peningkatan/sitasi.json"), JSON.stringify({
      sitasi: { yoshida2023: { penulis: "Yoshida" } },
      pola_terlarang: ["55 Hz"],
    }));

    tulisKatalog({ sitasi: "tidak-ada" });
    assert.throws(() => execFileSync(process.execPath, [SCRIPT], { cwd: tmp, stdio: "pipe" }), /id sitasi audio tidak dikenal/);

    tulisKatalog({ alasan: "Frekuensi 55 Hz" });
    assert.throws(() => execFileSync(process.execPath, [SCRIPT], { cwd: tmp, stdio: "pipe" }), /frasa terlarang/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
