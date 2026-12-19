// Tipe data katalog. Untuk menambah dinosaurus baru, lihat README.md bagian "Menambah dinosaurus".

export type Periode = "trias" | "jura" | "kapur" | "perm";
export type Makanan = "Karnivor" | "Herbivor" | "Omnivor" | "Belum pasti";
export type Wilayah =
  | "Amerika Utara"
  | "Amerika Selatan"
  | "Eropa"
  | "Afrika"
  | "Asia"
  | "Australia"
  | "Antartika";

export type Kelompok =
  | "Theropoda"
  | "Sauropodomorpha"
  | "Ornithopoda"
  | "Ceratopsia"
  | "Pachycephalosauria"
  | "Stegosauria"
  | "Ankylosauria"
  | "Ornithischia awal"
  | "Dinosaurus awal"
  | "Pterosauria"
  | "Reptil laut"
  | "Synapsida";

/** Data mentah satu hewan. Tidak ada informasi aset di sini — aset ada di manifest. */
export interface DinoRaw {
  id: string; // huruf kecil + tanda hubung; sama dengan nama berkas aset
  nama: string; // nama umum (genus)
  ilmiah: string; // nama ilmiah (genus + spesies tipe)
  lafal: string; // cara pengucapan (perkiraan, gaya Inggris/Latin yang lazim)
  arti: string; // arti nama
  periode: Periode;
  mya: [number, number]; // [awal, akhir] dalam juta tahun lalu (perkiraan)
  wilayah: Wilayah[];
  lokasi: string; // tempat fosil ditemukan (ringkas)
  makan: Makanan;
  ukuran: string; // teks perkiraan panjang/tinggi (metrik)
  kelompok: Kelompok;
  ciri: string; // ciri fisik
  hidup: string; // cara hidup
  fakta: string; // fakta menarik
  cerita: string; // cerita imajinatif (ditandai di UI)
  ragu?: string; // catatan ketidakpastian / perdebatan
  wiki?: string; // judul artikel Wikipedia bila berbeda dari nama
}

export type Dino = DinoRaw & { kategori: "dinosaurus" | "bukan-dinosaurus" };
