import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { parseEntries } from "./lib/parse-data.mjs";

test("parseEntries membaca entri multi-baris dan wiki di baris terpisah", () => {
  const sample = `
  {
    id: "satu",
    nama: "Satu",
    ilmiah: "Satu contohus",
    wiki: "Satu contohus",
    kelompok: "Theropoda",
    mya: [120, 100],
    ukuran: "Panjang 5 m (perkiraan)",
    ragu: "Umur lapisan masih diperdebatkan.",
  },
  {
    id: "dua", nama: "Dua", ilmiah: "Dua contohus",
    mya: [90,
      66],
    ukuran: "Panjang 2 m",
  },
`;
  assert.deepEqual(parseEntries(sample), [
    {
      id: "satu",
      nama: "Satu",
      ilmiah: "Satu contohus",
      wiki: "Satu contohus",
      kelompok: "Theropoda",
      non: false,
      mya: [120, 100],
      ukuran: "Panjang 5 m (perkiraan)",
      ragu: "Umur lapisan masih diperdebatkan.",
    },
    {
      id: "dua",
      nama: "Dua",
    ilmiah: "Dua contohus",
    wiki: undefined,
    kelompok: undefined,
    non: false,
      mya: [90, 66],
      ukuran: "Panjang 2 m",
    },
  ]);
});

test("parseEntries menandai non dan tidak tertukar oleh teks berisi 'id:'", () => {
  const sample = `
  {
    id: "pteranodon", nama: "Pteranodon", ilmiah: "Pteranodon longiceps",
    ciri: "Teks biasa dengan kata id: bukan entri baru.",
    mya: [86, 84],
  },
`;
  const entries = parseEntries(sample, { non: true });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].id, "pteranodon");
  assert.equal(entries[0].non, true);
  assert.deepEqual(entries[0].mya, [86, 84]);
  assert.equal(entries[0].ragu, undefined);
});

test("semua berkas data saat ini terbaca lengkap dan unik", () => {
  const dir = "src/data";
  const files = fs.readdirSync(dir).filter((f) => /^(dinos-.*|non-dinosaurus)\.ts$/.test(f));
  const entries = files.flatMap((f) =>
    parseEntries(fs.readFileSync(path.join(dir, f), "utf8"), { non: f.startsWith("non") }),
  );
  assert.equal(entries.length, 117);
  assert.equal(new Set(entries.map((d) => d.id)).size, 117);
  for (const d of entries) {
    assert.ok(d.id && d.nama && d.ilmiah, `field wajib hilang pada ${d.id}`);
    assert.ok(d.kelompok, `kelompok hilang pada ${d.id}`);
    assert.ok(Array.isArray(d.mya) && d.mya.length === 2, `mya hilang pada ${d.id}`);
  }
  const minmi = entries.find((d) => d.id === "minmi");
  assert.equal(minmi.wiki, "Minmi paravertebra");
  assert.equal(minmi.non, false);
  assert.equal(entries.find((d) => d.id === "pteranodon").non, true);
});
