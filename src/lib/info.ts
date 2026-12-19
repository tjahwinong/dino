import type { Dino, Kelompok, Makanan, Periode, Wilayah } from "../data/types";

export const PERIODE_INFO: Record<
  Periode,
  { nama: string; rentang: string; mulai: number; akhir: number; warna: string; chip: string; emoji: string; ringkas: string; ciri: string[] }
> = {
  perm: {
    nama: "Perm",
    rentang: "±299–252 juta tahun lalu",
    mulai: 299,
    akhir: 252,
    warna: "from-earth-200 to-cream-200",
    chip: "bg-earth-100 text-earth-900",
    emoji: "🌋",
    ringkas: "Masa sebelum dinosaurus ada.",
    ciri: [],
  },
  trias: {
    nama: "Trias",
    rentang: "±252–201 juta tahun lalu",
    mulai: 252,
    akhir: 201,
    warna: "from-sun-100 to-cream-200",
    chip: "bg-sun-100 text-sun-700",
    emoji: "🏜️",
    ringkas: "Dinosaurus pertama muncul dan masih berukuran kecil sampai sedang.",
    ciri: [
      "Semua benua menyatu menjadi satu daratan raksasa bernama Pangea.",
      "Iklim umumnya hangat dan banyak daerah kering.",
      "Dinosaurus awal seperti Eoraptor dan Coelophysis hidup berdampingan dengan hewan lain yang bukan dinosaurus.",
      "Periode ini berakhir dengan kepunahan massal sekitar 201 juta tahun lalu.",
    ],
  },
  jura: {
    nama: "Jura",
    rentang: "±201–145 juta tahun lalu",
    mulai: 201,
    akhir: 145,
    warna: "from-forest-100 to-cream-100",
    chip: "bg-forest-100 text-forest-800",
    emoji: "🌴",
    ringkas: "Hutan lebat, sauropoda raksasa, dan burung pertama.",
    ciri: [
      "Pangea mulai terpecah sehingga lautan baru terbentuk.",
      "Iklim lebih lembap dan hutan pakis serta konifer tumbuh luas.",
      "Sauropoda raksasa seperti Diplodocus dan Brachiosaurus berkeliaran, bersama Stegosaurus dan Allosaurus.",
      "Kerabat burung awal seperti Archaeopteryx muncul pada akhir periode ini.",
    ],
  },
  kapur: {
    nama: "Kapur",
    rentang: "±145–66 juta tahun lalu",
    mulai: 145,
    akhir: 66,
    warna: "from-sun-100 to-forest-100",
    chip: "bg-cream-200 text-earth-700",
    emoji: "🌸",
    ringkas: "Tyrannosaurus, Triceratops, dinosaurus berbulu, dan bunga pertama.",
    ciri: [
      "Benua semakin terpisah dan mulai menyerupai peta dunia sekarang.",
      "Tumbuhan berbunga muncul dan menyebar.",
      "Dinosaurus makin beragam: Tyrannosaurus, Triceratops, Velociraptor, dan banyak dinosaurus berbulu.",
      "Periode berakhir sekitar 66 juta tahun lalu ketika dampak asteroid dan perubahan lingkungan memusnahkan dinosaurus non-burung. Burung, yang merupakan keturunan dinosaurus, selamat.",
    ],
  },
};

export const PERIODE_UTAMA: Periode[] = ["trias", "jura", "kapur"];
export const MAKANAN: Makanan[] = ["Karnivor", "Herbivor", "Omnivor", "Belum pasti"];
export const WILAYAH: Wilayah[] = ["Amerika Utara", "Amerika Selatan", "Eropa", "Afrika", "Asia", "Australia", "Antartika"];
export const KELOMPOK_DINO: Kelompok[] = [
  "Theropoda",
  "Sauropodomorpha",
  "Ornithopoda",
  "Ceratopsia",
  "Stegosauria",
  "Ankylosauria",
  "Pachycephalosauria",
  "Ornithischia awal",
  "Dinosaurus awal",
];

export const KELOMPOK_PENJELASAN: Record<string, string> = {
  Theropoda: "Pemburu berkaki dua (kebanyakan pemakan daging); burung masa kini berasal dari kelompok ini.",
  Sauropodomorpha: "Dinosaurus berleher panjang, dari yang kecil dan awal hingga raksasa.",
  Ornithopoda: "Pemakan tumbuhan berparuh, seperti Iguanodon dan dinosaurus “paruh bebek”.",
  Ceratopsia: "Dinosaurus bertanduk dan berperisai leher, seperti Triceratops.",
  Stegosauria: "Dinosaurus berlempeng dan berduri di punggung dan ekor.",
  Ankylosauria: "Dinosaurus berzirah tulang, sebagian berekor gada.",
  Pachycephalosauria: "Dinosaurus berkepala kubah tebal.",
  "Ornithischia awal": "Anggota awal kelompok dinosaurus berpinggul burung.",
  "Dinosaurus awal": "Dinosaurus sangat awal yang posisinya di pohon keluarga masih dibahas.",
};

export const MAKANAN_INFO: Record<Makanan, { emoji: string; chip: string; arti: string }> = {
  Karnivor: { emoji: "🥩", chip: "bg-sun-100 text-sun-700", arti: "pemakan daging" },
  Herbivor: { emoji: "🌿", chip: "bg-forest-100 text-forest-800", arti: "pemakan tumbuhan" },
  Omnivor: { emoji: "🍽️", chip: "bg-cream-200 text-earth-700", arti: "pemakan tumbuhan dan hewan" },
  "Belum pasti": { emoji: "❓", chip: "bg-earth-100 text-earth-700", arti: "makanan belum diketahui pasti" },
};

export function formatMya(mya: [number, number]): string {
  const [a, b] = mya;
  return a === b ? `±${a} juta tahun lalu` : `±${a}–${b} juta tahun lalu`;
}

export function emojiFor(d: Pick<Dino, "kelompok">): string {
  if (d.kelompok === "Sauropodomorpha") return "🦕";
  if (d.kelompok === "Theropoda" || d.kelompok === "Dinosaurus awal") return "🦖";
  if (d.kelompok === "Reptil laut") return "🐊";
  return "🦴";
}

export function norm(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
