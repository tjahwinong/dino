// Parser daftar entri di src/data/*.ts. Dipakai bersama oleh build-manifest.mjs dan fetch-assets.mjs.
// Memecah teks pada batas `id:` lalu membaca field dengan regex lintas baris, sehingga urutan baris
// atau field yang ditulis terpisah baris tidak membuat entri terlewat.

const ENTRY_START = /(?:^|\n)[ \t]*(?:\{[ \t]*)?id:[ \t]*"/g;

function field(block, name) {
  const m = block.match(new RegExp(`\\b${name}:[ \\t]*"([^"]*)"`));
  return m ? m[1] : undefined;
}

export function parseEntries(text, { non = false } = {}) {
  const starts = [...text.matchAll(ENTRY_START)].map((m) => m.index);
  const entries = [];
  for (let i = 0; i < starts.length; i++) {
    const block = text.slice(starts[i], i + 1 < starts.length ? starts[i + 1] : text.length);
    const id = field(block, "id");
    if (!id) continue;
    const entry = {
      id,
      nama: field(block, "nama"),
      ilmiah: field(block, "ilmiah"),
      wiki: field(block, "wiki"),
      kelompok: field(block, "kelompok"),
      non,
    };
    const mya = block.match(/\bmya:\s*\[\s*(\d+)\s*,\s*(\d+)\s*\]/);
    if (mya) entry.mya = [+mya[1], +mya[2]];
    const ukuran = field(block, "ukuran");
    if (ukuran !== undefined) entry.ukuran = ukuran;
    const ragu = field(block, "ragu");
    if (ragu !== undefined) entry.ragu = ragu;
    entries.push(entry);
  }
  return entries;
}
