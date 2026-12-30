import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "check-audio.mjs");

function buatFixture() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jelajah-dino-audio-"));
  fs.mkdirSync(path.join(tmp, "scripts"), { recursive: true });
  fs.mkdirSync(path.join(tmp, "docs/peningkatan"), { recursive: true });
  fs.mkdirSync(path.join(tmp, "src/data"), { recursive: true });
  fs.mkdirSync(path.join(tmp, "public/assets/audio"), { recursive: true });
  fs.writeFileSync(path.join(tmp, "public/assets/audio/uji.mp3"), Buffer.alloc(1200, 1));
  fs.writeFileSync(
    path.join(tmp, "docs/peningkatan/sitasi.json"),
    JSON.stringify({ sitasi: { uji: {} }, pola_terlarang: ["frasa terlarang"] }),
  );
  const source = {
    title: "Uji",
    author: "Penulis",
    pageUrl: "https://contoh.test/audio",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  };
  const catalog = {
    suara: {
      uji: {
        url: "assets/audio/uji.mp3",
        label: "Efek uji",
        transcript: "Transkrip uji",
        alasan: "Alasan uji",
        sitasi: ["uji"],
        source,
      },
    },
    kelompok: { Uji: "uji" },
    khusus: {},
  };
  const manifest = {
    items: {
      uji: {
        audio: {
          url: "assets/audio/uji.mp3",
          status: "tersedia",
          label: "Efek uji",
          transcript: "Transkrip uji",
          alasan: "Alasan uji",
          sitasi: ["uji"],
          source,
        },
      },
    },
  };
  fs.writeFileSync(path.join(tmp, "scripts/audio-catalog.json"), JSON.stringify(catalog));
  fs.writeFileSync(path.join(tmp, "src/data/manifest.json"), JSON.stringify(manifest));
  return tmp;
}

function jalankan(cwd, args = []) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8" });
}

test("check-audio --strict lolos untuk katalog dan manifest saat ini", () => {
  const hasil = jalankan(process.cwd(), ["--strict"]);
  assert.equal(hasil.status, 0, hasil.stderr);
  assert.match(hasil.stdout, /check-audio: OK/);
  assert.match(hasil.stdout, /10 suara katalog, 117 audio manifest/);
});

test("check-audio menolak alasan dan sitasi yang hilang hanya pada mode ketat", () => {
  const tmp = buatFixture();
  try {
    for (const berkas of ["scripts/audio-catalog.json", "src/data/manifest.json"]) {
      const p = path.join(tmp, berkas);
      const data = JSON.parse(fs.readFileSync(p, "utf8"));
      const target = berkas.startsWith("scripts") ? data.suara.uji : data.items.uji.audio;
      delete target.alasan;
      delete target.sitasi;
      fs.writeFileSync(p, JSON.stringify(data));
    }
    const ketat = jalankan(tmp, ["--strict"]);
    assert.equal(ketat.status, 1);
    assert.match(ketat.stderr, /alasan wajib diisi/);
    assert.match(ketat.stderr, /sitasi wajib diisi/);

    const longgar = jalankan(tmp);
    assert.equal(longgar.status, 0, longgar.stderr);
    assert.match(longgar.stderr, /PERINGATAN: katalog\.uji: sitasi kosong/);
    assert.match(longgar.stderr, /PERINGATAN: manifest\.uji: alasan kosong/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("check-audio menolak lisensi terlarang dan frasa terlarang", () => {
  const tmp = buatFixture();
  try {
    const p = path.join(tmp, "scripts/audio-catalog.json");
    const data = JSON.parse(fs.readFileSync(p, "utf8"));
    data.suara.uji.source.license = "CC BY-NC 4.0";
    data.suara.uji.alasan = "frasa terlarang muncul di sini";
    fs.writeFileSync(p, JSON.stringify(data));
    const hasil = jalankan(tmp, ["--strict"]);
    assert.equal(hasil.status, 1);
    assert.match(hasil.stderr, /lisensi tidak diizinkan/);
    assert.match(hasil.stderr, /frasa terlarang/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
