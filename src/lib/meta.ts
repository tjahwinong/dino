import { allEntries, byId, dinosaurs, otherAnimals } from "../data/catalog";
import type { Dino } from "../data/types";
import { PERIODE_INFO, formatMya } from "./info";
import { SITE, urlAbsolut } from "./site";

export { SITE };

export type JsonLd = Record<string, unknown>;

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  canonical?: string;
  image: string;
  imageAlt: string;
  type: "website" | "article";
  robots?: string;
  jsonLd: JsonLd[];
  noscript: { heading: string; text: string };
}

export interface KartuOg {
  slug: string;
  file: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  emoji: string;
  warna: "hijau" | "krem" | "senja";
}

function halaman(
  path: string,
  title: string,
  description: string,
  noscript: { heading: string; text: string },
  opsi: { image?: string; imageAlt?: string; type?: "website" | "article"; robots?: string; jsonLd?: JsonLd[] } = {},
): PageMeta {
  const canonical = urlAbsolut(path);
  const image = urlAbsolut(opsi.image ?? SITE.ogDefault);
  const imageAlt = opsi.imageAlt ?? "Jelajah Dino — ensiklopedia dinosaurus interaktif berbahasa Indonesia";
  const jsonLd = opsi.jsonLd ?? [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      description,
      url: canonical,
      inLanguage: "id-ID",
      isPartOf: { "@type": "WebSite", name: SITE.nama, url: urlAbsolut("/") },
    },
  ];
  return {
    path,
    title,
    description,
    canonical,
    image,
    imageAlt,
    type: opsi.type ?? "website",
    robots: opsi.robots,
    jsonLd,
    noscript,
  };
}

export const META_BERANDA: PageMeta = halaman(
  "/",
  "Jelajah Dino — Ensiklopedia Dinosaurus Interaktif",
  "Jelajah Dino: ensiklopedia dinosaurus interaktif berbahasa Indonesia untuk anak usia 9 tahun ke atas, lengkap dengan garis waktu, kuis, dan favorit.",
  {
    heading: "Jelajah Dino — Ensiklopedia Dinosaurus Interaktif",
    text: `Kenali ${dinosaurs.length} dinosaurus dan ${otherAnimals.length} hewan prasejarah lain dari periode Trias, Jura, dan Kapur. Baca fakta ilmiah, cerita imajinatif, garis waktu, dan kuis.`,
  },
  {
    image: "/assets/og/halaman-beranda.jpg",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE.nama,
        url: urlAbsolut("/"),
        description:
          "Ensiklopedia dinosaurus interaktif berbahasa Indonesia untuk anak usia 9 tahun ke atas, orang tua, dan guru.",
        inLanguage: "id-ID",
      },
    ],
  },
);

export const META_ENSIKLOPEDIA: PageMeta = halaman(
  "/ensiklopedia",
  "Ensiklopedia Dinosaurus — Jelajah Dino",
  `Cari dan saring ${dinosaurs.length} dinosaurus serta ${otherAnimals.length} hewan prasejarah lain berdasarkan periode, makanan, wilayah fosil, dan kelompok.`,
  {
    heading: "Ensiklopedia Dinosaurus",
    text: `Cari berdasarkan nama, lalu saring ${dinosaurs.length} dinosaurus dan ${otherAnimals.length} hewan prasejarah lain menurut periode, makanan, wilayah penemuan fosil, dan kelompok.`,
  },
  { image: "/assets/og/halaman-ensiklopedia.jpg" },
);

export const META_GARIS_WAKTU: PageMeta = halaman(
  "/garis-waktu",
  "Garis Waktu Zaman Dinosaurus — Jelajah Dino",
  "Jelajahi garis waktu periode Trias, Jura, dan Kapur: kapan dinosaurus hidup, ciri tiap periode, dan hewan yang hidup bersamaan.",
  {
    heading: "Garis Waktu Zaman Dinosaurus",
    text: "Zaman dinosaurus berlangsung lebih dari 160 juta tahun dan terbagi menjadi periode Trias, Jura, dan Kapur. Pilih periode untuk melihat dinosaurus yang hidup pada masa itu.",
  },
  { image: "/assets/og/halaman-garis-waktu.jpg" },
);

export const META_KUIS: PageMeta = halaman(
  "/kuis",
  "Kuis Dinosaurus — Jelajah Dino",
  "Uji pengetahuan tentang dinosaurus, periode, makanan, dan cara kerja ilmuwan lewat kuis pilihan ganda 10 soal dengan penjelasan ramah anak.",
  {
    heading: "Kuis Dinosaurus",
    text: "10 pertanyaan pilihan ganda tentang dinosaurus, periode, makanan, dan cara kerja ilmuwan. Tidak ada batas waktu dan setiap jawaban disertai penjelasan.",
  },
  {
    image: "/assets/og/halaman-kuis.jpg",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Quiz",
        name: "Kuis Dinosaurus",
        description:
          "Kuis pilihan ganda 10 soal tentang dinosaurus, periode, makanan, dan cara kerja ilmuwan untuk anak usia 9 tahun ke atas.",
        url: urlAbsolut("/kuis"),
        inLanguage: "id-ID",
        educationalLevel: "Anak usia 9 tahun ke atas",
        about: { "@type": "Thing", name: "Dinosaurus" },
      },
    ],
  },
);

export const META_KREDIT: PageMeta = halaman(
  "/kredit",
  "Kredit dan Sumber — Jelajah Dino",
  "Kredit, sumber, dan lisensi gambar serta audio efek suara rekaan yang dipakai di Jelajah Dino, termasuk Wikimedia Commons dan Freesound.",
  {
    heading: "Kredit dan Sumber",
    text: "Halaman ini mencatat sumber informasi, kredit gambar dari Wikimedia Commons, dan kredit audio efek suara rekaan dari Freesound yang dipakai aplikasi.",
  },
  { image: "/assets/og/halaman-kredit.jpg" },
);

export const META_FAVORIT: PageMeta = halaman(
  "/favorit",
  "Koleksi Favoritku — Jelajah Dino",
  "Daftar dinosaurus favorit yang tersimpan hanya di peramban perangkat ini. Tanpa akun, tanpa iklan, dan tanpa data yang dikirim ke mana pun.",
  {
    heading: "Koleksi Favoritku",
    text: "Favorit disimpan hanya di peramban perangkat ini. Tekan ikon hati pada kartu dinosaurus untuk menyimpannya di sini.",
  },
  { robots: "noindex, follow" },
);

export const META_TIDAK_DITEMUKAN: PageMeta = halaman(
  "/404",
  "Halaman tidak ditemukan — Jelajah Dino",
  "Halaman yang kamu cari tidak ada di Jelajah Dino. Kembali ke beranda atau buka ensiklopedia untuk mencari dinosaurus.",
  {
    heading: "Halaman tidak ditemukan",
    text: "Halaman yang kamu cari tidak ada di Jelajah Dino. Kembali ke beranda atau buka ensiklopedia untuk mencari dinosaurus.",
  },
  { robots: "noindex, follow" },
);
META_TIDAK_DITEMUKAN.canonical = undefined;

function metaDetail(d: Dino): PageMeta {
  const path = `/dino/${d.id}`;
  const canonical = urlAbsolut(path);
  const image = urlAbsolut(`/assets/og/dino-${d.id}.jpg`);
  const label = d.ilmiah === d.nama ? d.nama : `${d.nama} (${d.ilmiah})`;
  const title = `${label} — Jelajah Dino`;
  const description = `Fakta ilmiah, cerita imajinatif, dan audio efek rekaan tentang ${d.nama}${d.ilmiah === d.nama ? "" : ` (${d.ilmiah})`}, ${PERIODE_INFO[d.periode].nama}, ${formatMya(d.mya)}.`;
  const imageAlt = `Kartu Jelajah Dino tentang ${d.nama}`;
  const jsonLd: JsonLd[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: d.nama,
      description,
      image: [image],
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      about: { "@type": "Thing", name: d.ilmiah },
      inLanguage: "id-ID",
      isPartOf: { "@type": "WebSite", name: SITE.nama, url: urlAbsolut("/") },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: urlAbsolut("/") },
        { "@type": "ListItem", position: 2, name: "Ensiklopedia", item: urlAbsolut("/ensiklopedia") },
        { "@type": "ListItem", position: 3, name: d.nama, item: canonical },
      ],
    },
  ];
  return {
    path,
    title,
    description,
    canonical,
    image,
    imageAlt,
    type: "article",
    jsonLd,
    noscript: {
      heading: label,
      text: `${d.nama} hidup pada periode ${PERIODE_INFO[d.periode].nama}, ${formatMya(d.mya)}. Makanan: ${d.makan}. Fosil ditemukan di ${d.wilayah.join(", ")}. ${d.fakta}`,
    },
  };
}

export function metaUntukRute(route: string[]): PageMeta {
  switch (route[0]) {
    case undefined:
      return META_BERANDA;
    case "ensiklopedia":
      return META_ENSIKLOPEDIA;
    case "garis-waktu":
      return META_GARIS_WAKTU;
    case "kuis":
      return META_KUIS;
    case "favorit":
      return META_FAVORIT;
    case "kredit":
      return META_KREDIT;
    case "dino": {
      const d = route[1] ? byId.get(route[1]) : undefined;
      return d ? metaDetail(d) : META_TIDAK_DITEMUKAN;
    }
    default:
      return META_TIDAK_DITEMUKAN;
  }
}

export function semuaRute(): PageMeta[] {
  return [
    META_BERANDA,
    META_ENSIKLOPEDIA,
    META_GARIS_WAKTU,
    META_KUIS,
    META_KREDIT,
    META_FAVORIT,
    ...allEntries.map(metaDetail),
  ];
}

export function ruteSitemap(): PageMeta[] {
  return semuaRute().filter((m) => !m.robots?.includes("noindex"));
}

export function daftarKartuOg(): KartuOg[] {
  const statis: KartuOg[] = [
    {
      slug: "halaman-beranda",
      file: "/assets/og/halaman-beranda.jpg",
      eyebrow: "Ensiklopedia petualangan untuk anak 9+ tahun",
      title: "Jelajah Dino",
      subtitle: `Kenali ${dinosaurs.length} dinosaurus dan ${otherAnimals.length} hewan prasejarah lain dari Trias, Jura, dan Kapur.`,
      emoji: "🦖",
      warna: "hijau",
    },
    {
      slug: "halaman-ensiklopedia",
      file: "/assets/og/halaman-ensiklopedia.jpg",
      eyebrow: "Jelajah Dino",
      title: "Ensiklopedia Dinosaurus",
      subtitle: `Cari dan saring ${dinosaurs.length} dinosaurus serta ${otherAnimals.length} hewan prasejarah lain.`,
      emoji: "🔎",
      warna: "krem",
    },
    {
      slug: "halaman-garis-waktu",
      file: "/assets/og/halaman-garis-waktu.jpg",
      eyebrow: "Jelajah Dino",
      title: "Garis Waktu Zaman Dinosaurus",
      subtitle: "Trias, Jura, dan Kapur: lebih dari 160 juta tahun sejarah dinosaurus.",
      emoji: "🦕",
      warna: "senja",
    },
    {
      slug: "halaman-kuis",
      file: "/assets/og/halaman-kuis.jpg",
      eyebrow: "Jelajah Dino",
      title: "Kuis Dinosaurus",
      subtitle: "10 pertanyaan pilihan ganda dengan penjelasan ramah anak.",
      emoji: "🧠",
      warna: "hijau",
    },
    {
      slug: "halaman-kredit",
      file: "/assets/og/halaman-kredit.jpg",
      eyebrow: "Jelajah Dino",
      title: "Kredit dan Sumber",
      subtitle: "Sumber informasi, lisensi gambar Wikimedia Commons, dan audio efek rekaan Freesound.",
      emoji: "📚",
      warna: "krem",
    },
  ];
  const detail: KartuOg[] = allEntries.map((d) => ({
    slug: `dino-${d.id}`,
    file: `/assets/og/dino-${d.id}.jpg`,
    eyebrow: `${PERIODE_INFO[d.periode].nama} · ${formatMya(d.mya)}`,
    title: d.nama,
    subtitle: d.ilmiah,
    emoji: d.kategori === "dinosaurus" ? (d.kelompok === "Theropoda" || d.kelompok === "Dinosaurus awal" ? "🦖" : "🦕") : "🦴",
    warna: d.periode === "trias" ? "senja" : d.periode === "jura" ? "hijau" : "krem",
  }));
  return [...statis, ...detail];
}
