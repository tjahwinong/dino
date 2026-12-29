import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const files = fs
  .readdirSync("src/data")
  .filter((f) => /^(dinos-.*|non-dinosaurus)\.ts$/.test(f))
  .sort();

const cerita = files.flatMap((file) => {
  const text = fs.readFileSync(path.join("src/data", file), "utf8");
  const starts = [...text.matchAll(/(?:^|\n)[ \t]*(?:\{[ \t]*)?id:[ \t]*"/g)].map((m) => m.index);
  return starts.map((start, i) => {
    const block = text.slice(start, i + 1 < starts.length ? starts[i + 1] : text.length);
    return {
      id: block.match(/\bid:[ \t]*"([^"]+)"/)?.[1],
      teks: block.match(/\bcerita:[ \t]*"([^"]*)"/)?.[1] ?? "",
      non: file.startsWith("non-"),
    };
  });
});

const klaimKeras = [
  "mengaum", "berdarah panas", "mengelilingi", "berubah warna", "tidur berdiri",
  "membentuk lingkaran", "berburu bersama", "resonansi", "suhu tubuh", "berkelompok",
  "terbukti", "membuktikan", "selalu", "memberi isyarat", "memanggil kerabat",
];
const pelindung = [
  "mungkin", "diduga", "dugaan", "diperdebatkan", "belum", "sebagian peneliti", "petunjuk",
  "perkiraan", "salah satu", "hampir", "tampaknya", "sepertinya", "kalau", "jika", "kadang",
  "bisa jadi", "tidak", "bukan",
];
const superlatif = ["tertua", "terbesar", "terpanjang", "tercepat"];
const pembatas = [
  "yang diketahui", "yang dikenal", "yang pernah", "pada zamannya", "termasuk", "salah satu",
  "di antaranya", "sejauh", "perkiraan", "di antara",
];
const frasaTerlarang = [
  "55 Hz", "872 Hz", "30 Hz", "Diegert", "Sandia", "Li & Senter",
  "sumber:", "doi:", "http", "[[", "]]",
];
const kataInggris = [
  "the", "and", "with", "from", "of", "is", "are", "was", "were",
  "you", "your", "never", "but", "for", "this", "that",
];
const anakronisme = [
  "api", "roda", "buku", "tulisan", "kota", "jembatan", "kamera",
  "listrik", "sepatu", "baju", "uang", "sekolah", "motor", "mobil",
];

test("semua entri punya cerita imajinatif yang lengkap dan sesuai format", () => {
  assert.equal(cerita.length, 117);
  assert.equal(new Set(cerita.map((c) => c.id)).size, 117);

  for (const { id, teks } of cerita) {
    const kata = teks.trim().split(/\s+/).filter(Boolean).length;
    const kalimat = teks.split(/(?<=[.!?])\s+/).filter((s) => s.trim()).length;
    assert.ok(id, "id cerita kosong");
    assert.ok(teks.trim(), `cerita kosong pada ${id}`);
    assert.ok(kata >= 55 && kata <= 100, `${id}: ${kata} kata (harus 55–100)`);
    assert.ok(kalimat >= 3 && kalimat <= 7, `${id}: ${kalimat} kalimat (harus 3–7)`);
    assert.equal(teks, teks.trim(), `${id}: spasi di awal/akhir`);
    assert.doesNotMatch(teks, /\s{2,}/, `${id}: ada spasi ganda`);
    assert.match(teks, /[.!?"”]$/, `${id}: tidak diakhiri tanda baca`);

    for (const frasa of frasaTerlarang) {
      assert.ok(!teks.toLowerCase().includes(frasa.toLowerCase()), `${id}: memuat frasa terlarang "${frasa}"`);
    }
    for (const kataInggrisTerlarang of kataInggris) {
      assert.doesNotMatch(teks, new RegExp(`\\b${kataInggrisTerlarang}\\b`, "i"), `${id}: kata Inggris "${kataInggrisTerlarang}"`);
    }
    for (const kata of anakronisme) {
      assert.doesNotMatch(teks, new RegExp(`\\b${kata}\\b`, "i"), `${id}: anakronisme "${kata}"`);
    }
  }

  const bukanDino = new Set(["pteranodon", "quetzalcoatlus", "mosasaurus", "plesiosaurus", "dimetrodon"]);
  for (const c of cerita.filter((x) => bukanDino.has(x.id))) {
    assert.match(c.teks, /bukan dinosaurus|pterosaurus|reptil laut|bukan anggota/i, `${c.id}: status bukan dinosaurus tidak disebut`);
  }
});

test("cerita tidak memuat klaim keras atau superlatif tanpa pelunakan", () => {
  const pelanggaran = [];
  for (const c of cerita) {
    for (const kalimat of c.teks.split(/(?<=[.!?])\s+/)) {
      const kecil = kalimat.toLowerCase();
      const lunak = pelindung.some((t) => kecil.includes(t));
      const keras = klaimKeras.find((t) => kecil.includes(t));
      if (keras && !lunak) {
        pelanggaran.push(`${c.id}: klaim "${keras}" tanpa pelunakan — ${kalimat.trim().slice(0, 70)}…`);
      }
      const sup = superlatif.find((t) => kecil.includes(t));
      if (sup && !lunak && !pembatas.some((t) => kecil.includes(t))) {
        pelanggaran.push(`${c.id}: superlatif "${sup}" tanpa pembatas — ${kalimat.trim().slice(0, 70)}…`);
      }
    }
  }
  assert.deepEqual(pelanggaran, []);
});
