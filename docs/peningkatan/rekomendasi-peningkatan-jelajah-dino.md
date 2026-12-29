# Rekomendasi Peningkatan — Jelajah Dino
**Situs:** https://dino.kaderjenengan.xyz/ · **Disusun:** 29 Desember 2026
**Dasar:** audit teknis (HTML/bundle, 117 entri data, 222 aset gambar, Playwright 320–1920 px, throttle Slow 4G, uji kuis/filter/favorit)

> **Catatan tinjauan 2026-12-29:** rencana eksekusi yang sudah disaring ada di `docs/PLAN.md`
> bagian "Usulan peningkatan". Starter-kit yang dirujuk dokumen ini sudah dihapus. Klaim "12 entri
> tanpa gambar" dan temuan emoji di bawah tidak akurat dan tidak dimasukkan ke rencana.

---

## 0. Ringkasan: 1 halaman

Tiga hal yang paling menahan situs ini hari ini:

1. **Kontennya bagus tapi tidak bisa ditemukan.** HTML mentah hanya berisi 119 karakter teks, tidak ada `og:`/`canonical`/JSON-LD, `document.title` sama di semua rute, dan tidak ada `sitemap.xml`/`robots.txt`. Artinya: tidak ada hasil pencarian per dinosaurus, tidak ada pratinjau saat dibagikan di WhatsApp (kanal utama guru/orang tua Indonesia).
2. **Dua cacat presentasi yang langsung kelihatan.** Kontras teks hero **2,38:1** (gagal WCAG AA) karena tertimpa ilustrasi daun, dan header sticky **160–208 px** di HP (19–25% layar) tanpa tombol menu.
3. **Janji di copy belum ditepati.** Hero menulis "dengarkan cerita imajinatifnya", padahal audio yang ada hanya efek suara hewan (tidak ada narasi cerita).

Urutan kerja yang saya sarankan: **Fase 1 (2–3 hari)** menutup semua "kebocoran" teknis dengan usaha kecil; **Fase 2 (1 minggu)** merapikan arsitektur agar cepat & aman; **Fase 3 (2–3 minggu)** menambah nilai edukasi yang belum ada (narasi, lembar kerja guru, navigasi jelajah); **Fase 4** pengukuran & perawatan.

| Fase | Fokus | Estimasi | Dampak |
|---|---|---|---|
| **1. Quick wins** | Prerender ringan, meta/og per halaman, favicon/robots/sitemap, 404 asli, kontras hero, header mobile, perbaiki copy | 2–3 hari | ★★★★★ |
| **2. Fondasi teknis** | Pisah bundle, cache immutable, CSP/HSTS, font, PWA offline, srcset/AVIF | 4–5 hari | ★★★★ |
| **3. Nilai edukasi** | Narasi cerita, lafal Indonesia, halaman guru/lembar kerja, prev-next, kuis v2, glosarium, halaman Tentang | 2–3 minggu | ★★★★★ (jangka panjang) |
| **4. Pengukuran** | Analytics privasi, Search Console, Lighthouse CI, pemantauan lisensi/tautan | 1 hari + rutin | ★★★ |

---

## FASE 1 — Quick wins (2–3 hari, dampak terbesar)

### 1.1 Meta & judul per halaman + Open Graph
**Masalah:** semua rute memakai judul *"Jelajah Dino — Ensiklopedia Dinosaurus Interaktif"*; 0 tag `og:`/`twitter:`/`canonical`/JSON-LD.

**Solusi:** satu modul `meta.ts` sebagai sumber tunggal, dipakai oleh `useEffect` router **dan** oleh skrip build (untuk versi statis, lihat 1.2).

```ts
// src/lib/meta.ts
export type Meta = {
  title: string; description: string; path: string;
  image?: string; type?: "website" | "article";
};

export const SITE = {
  name: "Jelajah Dino",
  base: "https://dino.kaderjenengan.xyz",
  defaultImage: "/assets/og/beranda.png",
};

export function metaForBeranda(): Meta {
  return {
    title: "Jelajah Dino — Ensiklopedia Dinosaurus untuk Anak (112 Dinosaurus)",
    description:
      "Jelajah 112 dinosaurus dari Trias, Jura, dan Kapur: fakta ilmiah, ukuran, wilayah fosil, cerita, audio, dan kuis 10 soal. Bahasa Indonesia, gratis, tanpa iklan.",
    path: "/",
  };
}

export function metaForDino(d: { id: string; nama: string; ilmiah: string; periode: string;
  makan: string; ukuran: string; mya: [number, number]; fakta: string }): Meta {
  // hindari judul dobel saat nama = nama ilmiah (mis. Tyrannosaurus rex)
  const ilmiah = d.nama.trim().toLowerCase() === d.ilmiah.trim().toLowerCase() ? "" : ` (${d.ilmiah})`;
  const periode = d.periode[0].toUpperCase() + d.periode.slice(1);
  return {
    title: `${d.nama}${ilmiah} — Fakta, Ukuran & Cerita | Jelajah Dino`,
    description:
      `${d.nama}: ${d.makan}, ${d.ukuran.replace(/^Panjang /, "panjang ")}, hidup ${d.mya[0]}–${d.mya[1]} juta tahun lalu (${periode}). ${d.fakta}`.slice(0, 158),
    path: `/dino/${d.id}`,
    image: `/assets/og/dino/${d.id}.png`,
    type: "article",
  };
}
```

```tsx
// src/components/Seo.tsx
import { useEffect } from "react";
import { SITE, type Meta } from "../lib/meta";

function upsert(sel: string, attrs: Record<string, string>) {
  let el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(sel);
  if (!el) { el = document.createElement(sel.startsWith("link") ? "link" : "meta"); document.head.appendChild(el); }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

export function Seo({ meta, jsonLd }: { meta: Meta; jsonLd?: object }) {
  useEffect(() => {
    document.title = meta.title;
    upsert('meta[name="description"]', { name: "description", content: meta.description });
    upsert('meta[property="og:title"]', { property: "og:title", content: meta.title });
    upsert('meta[property="og:description"]', { property: "og:description", content: meta.description });
    upsert('meta[property="og:type"]', { property: "og:type", content: meta.type ?? "website" });
    upsert('meta[property="og:url"]', { property: "og:url", content: SITE.base + meta.path });
    upsert('meta[property="og:image"]', { property: "og:image", content: SITE.base + (meta.image ?? SITE.defaultImage) });
    upsert('meta[property="og:image:width"]', { property: "og:image:width", content: "1200" });
    upsert('meta[property="og:image:height"]', { property: "og:image:height", content: "630" });
    upsert('meta[property="og:locale"]', { property: "og:locale", content: "id_ID" });
    upsert('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    upsert('link[rel="canonical"]', { rel: "canonical", href: SITE.base + meta.path });

    let s = document.getElementById("ld-json");
    if (!s) { s = document.createElement("script"); s.id = "ld-json"; (s as HTMLScriptElement).type = "application/ld+json"; document.head.appendChild(s); }
    s.textContent = jsonLd ? JSON.stringify(jsonLd) : "";
  }, [meta, jsonLd]);
  return null;
}
```

Contoh JSON-LD halaman dinosaurus (memperbesar peluang *rich result*):

```ts
export const jsonLdDino = (d: any) => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Article", headline: `${d.nama} (${d.ilmiah})`,
      about: { "@type": "Taxon", name: d.ilmiah },
      inLanguage: "id", isAccessibleForFree: true,
      publisher: { "@type": "Organization", name: "Jelajah Dino" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: "https://dino.kaderjenengan.xyz/" },
      { "@type": "ListItem", position: 2, name: "Ensiklopedia", item: "https://dino.kaderjenengan.xyz/ensiklopedia" },
      { "@type": "ListItem", position: 3, name: d.nama } ] },
    { "@type": "Quiz", name: "Kuis Dinosaurus", educationalLevel: "SD kelas 4–6" },
  ],
});
```

> Catatan: `useEffect` hanya membantu crawler yang menjalankan JS. Untuk hasil pasti, isi `<head>` saat build → langkah 1.2.

### 1.2 Prerender: dua opsi, pilih sesuai waktu

**Opsi A — "head injection" (½ hari, risiko rendah).** Biarkan app tetap SPA, tetapi saat build buat satu HTML per rute dengan `<head>` sudah terisi (judul, deskripsi, og, canonical, JSON-LD) + `<noscript>` berisi ringkasan teks. Sudah cukup untuk pratinjau WhatsApp/X/Facebook/Telegram dan untuk crawler non-JS.

Skrip lengkap ada di `starter-kit/scripts/inject-head.mjs` (pakai: `node scripts/inject-head.mjs dist`).

**Opsi B — prerender penuh (2–3 hari, paling benar).** Hasilkan HTML berisi konten asli 117 halaman. Dua jalur realistis:
- **`vite-react-ssg`** — minim perubahan karena tetap React + React Router.
  ```bash
  npm i vite-react-ssg
  ```
  Ubah `main.tsx` → `ViteReactSSG({ routes })`, pakai `react-router-dom` (History API), sediakan `getStaticPaths` untuk `/dino/:id` dari data.
- **Astro + pulau React** — jika ingin markup HTML maksimal dan JS minimal (paling cepat untuk audiens jaringan lambat).

Sekalian migrasi **hash routing → History API** (`createBrowserRouter`), karena URL `#/dino/…` tidak bisa dijadikan canonical/halaman unik yang layak dibagikan. Butuh fallback rewrite (sudah disiapkan di `_redirects`).

### 1.3 Gambar pratinjau (og:image) otomatis untuk 117 dinosaurus
Tanpa og:image, link yang dibagikan guru ke grup WhatsApp tampil sebagai teks polos. Buat kartu 1200×630 dari gambar rekonstruksi + nama + periode.

Skrip siap pakai: `starter-kit/scripts/gen-og-images.mjs` (`npm i -D sharp @resvg/resvg-js`, butuh satu berkas TTF, mis. Nunito-Bold).

### 1.4 favicon, robots.txt, sitemap.xml, dan 404 yang benar
**Masalah terukur:** `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/manifest.json`, `/assets/`, bahkan `/halaman-tidak-ada` semuanya membalas **200 + HTML 617 KB**. Efek samping: favicon tidak pernah muncul, crawler menerima "robots.txt" berisi HTML, dan setiap salah ketik URL mengunduh aplikasi penuh.

Perbaikan (contoh untuk Cloudflare Pages; file ada di `starter-kit/public/`):

```
# public/_redirects
/assets/*  /assets/:splat  200
/*         /404.html       404
```

```
# public/_headers
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: geolocation=(), camera=(), microphone=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

Tambahan: favicon SVG (🦖 atau siluet tengkorak) + `apple-touch-icon.png` + `manifest.webmanifest` (nama, warna tema `#163523`, ikon 192/512).

Sitemap: `starter-kit/scripts/gen-sitemap.mjs` — menghasilkan **123 URL** (6 halaman statis + 117 dinosaurus; sudah diuji).

### 1.5 Perbaiki kontras hero (pelanggaran WCAG AA)
Terukur: teks `#573D2A` di atas ilustrasi `#3F8A5F` = **2,38:1** (minimum 4,5:1). Tiga opsi, pilih satu:

```css
/* Opsi 1 — ilustrasi benar-benar di belakang teks */
.hero-art { z-index: 0; pointer-events: none; }
.hero-copy { position: relative; z-index: 1; }

/* Opsi 2 — scrim lembut di belakang paragraf (paling aman) */
.hero-copy p {
  background: linear-gradient(90deg, rgb(254 244 228 / 0.92) 0%, rgb(254 244 228 / 0.55) 70%, transparent 100%);
  padding: .75rem 1rem; border-radius: .75rem;
  color: #4a3524; /* naikkan dari #573D2A */
}

/* Opsi 3 — pindahkan ilustrasi daun ke area kanan saja di >=1024px */
@media (min-width: 1024px) { .hero-art { max-width: 45%; margin-inline-start: auto; } }
```
Target: seluruh teks ≥ 4,5:1 (≥ 3:1 untuk teks ≥ 24 px bold). Verifikasi cepat dengan DevTools → Lighthouse → Accessibility.

### 1.6 Header mobile yang tidak memakan seperempat layar
Sekarang: 160 px (360–414 px) dan 208 px (320 px), `position: sticky`, tanpa tombol menu.

Spesifikasi perbaikan:
- ≤ 640 px: **satu baris 56–64 px** berisi logo + tombol hamburger 44×44 px (`aria-expanded`, `aria-controls`, `aria-label="Menu"`).
- Menu dibuka sebagai drawer/sheet (fokus terperangkap, `Esc` menutup, klik luar menutup) atau panel `details` sederhana.
- Pertimbangkan `position: static` di mobile agar 100% viewport untuk konten, atau sembunyikan header saat scroll ke bawah (scroll-direction aware).
- Item aktif tetap terlihat jelas (bukan hanya warna oranye).

Target: header ≤ 64 px di semua lebar < 768 px.

### 1.7 Selaraskan copy dengan fitur (janji vs kenyataan)
- Hero: *"dengarkan cerita imajinatifnya"* → **jika narasi belum ada**, ubah jadi *"baca cerita imajinatifnya"*. Jika ingin janji itu ditepati, lihat Fase 3.1.
- Halaman Kredit: *"Bila kamu menemukan kekeliruan, perbaiki berkas di src/data"* — instruksi untuk developer, bukan pembaca. Ganti: *"Menemukan kekeliruan? Kirim lewat [email/form/issue tracker]."*
- Tambahkan di footer: tanggal pembaruan konten (*"Konten diperbarui: Desember 2026"*).

---

## FASE 2 — Fondasi teknis (4–5 hari)

### 2.1 Pisahkan bundle & aktifkan cache jangka panjang
Sekarang: 586 KB JS + 29 KB CSS **inline** dalam `index.html` (135 KB Brotli) dengan `cache-control: max-age=0, must-revalidate`. Setiap kunjungan mengunduh ulang seluruh aplikasi + data 117 entri.

- Matikan `vite-plugin-singlefile` (jika dipakai) dan `build.assetsInlineLimit: 0` untuk JS/CSS.
- Nama file ber-hash (`assets/app-[hash].js`) + `Cache-Control: max-age=31536000, immutable` (sudah di `_headers`).
- Code splitting: `React.lazy` untuk rute Beranda/Ensiklopedia/Garis Waktu/Kuis/Kredit; halaman detail satu chunk.
- **Pindahkan data per entri keluar dari bundle**: `data/dino/<id>.json` (satu file per dinosaurus, ±2 KB) + `data/index.json` (ringkasan untuk kartu & filter). Muat detail on-demand dengan `fetch` + `prefetch` saat kartu di-hover/fokus (`<link rel="prefetch">`).
  Perkiraan hasil: JS awal turun dari 586 KB → ±180–220 KB; payload data per halaman 2 KB bukan ±300 KB.

### 2.2 Font
`--font-sans: "Nunito"` dideklarasikan tetapi tidak pernah dimuat → pengguna selalu melihat fallback.

```css
@font-face {
  font-family: "Nunito";
  src: url("/fonts/nunito-latin-var.woff2") format("woff2-variations");
  font-weight: 400 800; font-display: swap; unicode-range: U+0000-00FF, U+0100-024F;
}
```
```html
<link rel="preload" href="/fonts/nunito-latin-var.woff2" as="font" type="font/woff2" crossorigin>
```
Atau jika tak ingin menambah 25–40 KB: hapus "Nunito" dari token dan pakai `ui-rounded, "Segoe UI", system-ui` secara jujur.

### 2.3 Gambar: srcset + AVIF
Sekarang: satu ukuran WebP maks 800 px untuk semua konteks (kartu 300 px ikut mengunduh file 130 KB).

```tsx
<img
  src={`/assets/dinosaurs/${id}-480.webp`}
  srcSet={`/assets/dinosaurs/${id}-480.webp 480w, /assets/dinosaurs/${id}-800.webp 800w`}
  sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
  width={480} height={360} loading="lazy" decoding="async"
  alt={`Kerangka ${nama} di museum`}
/>
```
Tambahkan varian AVIF (30–50% lebih kecil) + `fetchpriority="high"` hanya untuk gambar hero, dan `width/height` eksplisit di semua gambar (CLS sudah 0 — jangan sampai rusak).

### 2.4 PWA & mode offline
Konten anak sangat cocok dipakai di kelas tanpa internet:
- `manifest.webmanifest` (nama, ikon 192/512 maskable, `display: standalone`, `theme_color #163523`).
- Service worker (Workbox): precache app shell, `StaleWhileRevalidate` untuk gambar & data dino, halaman "Tidak ada koneksi — 112 dinosaurus tetap bisa dibaca".
- Tombol "Simpan untuk offline" per dinosaurus (opsional, sangat berguna untuk guru).

### 2.5 Keamanan
- CSP seperti di `_headers` (jadi mudah setelah JS tidak lagi inline).
- HSTS + `frame-ancestors 'none'` + `Permissions-Policy`.
- `access-control-allow-origin: *` di semua respons: batasi ke aset publik saja.
- Subresource Integrity untuk aset pihak ketiga (saat ini tidak ada — bagus, pertahankan nol-dependensi runtime).

### 2.6 Aksesibilitas: sisa perbaikan
| Temuan | Perbaikan |
|---|---|
| Emoji label (🌸 Kapur, 🥩 Karnivor) dibacakan screen reader | bungkus `<span aria-hidden="true">🌸</span> Kapur` |
| Alt text panjang & campur Inggris (rata-rata > 120 karakter) | alt ringkas Indonesia (≤ 100 karakter); keterangan asli pindahkan ke blok kredit di bawah gambar |
| Halaman kuis: umpan balik muncul tanpa perpindahan fokus | sudah ada `aria-live`; tambahkan `role="status"` dan pindahkan fokus ke judul umpan balik |
| Belum ada audit menyeluruh | jalankan `axe-core`/Lighthouse ≥ 95 untuk Accessibility, uji dengan keyboard saja + VoiceOver/TalkBack |

---

## FASE 3 — Nilai edukasi (2–3 minggu, pembeda utama)

### 3.1 Tepati janji "dengarkan cerita"
Dua jalur, bisa bertahap:
- **Cepat (gratis):** Web Speech API (`speechSynthesis`, `lang="id-ID"`) dengan tombol "🔈 Bacakan cerita" + kontrol kecepatan. Nol biaya, tapi kualitas suara bergantung perangkat.
- **Lebih baik:** hasilkan MP3 narasi per dinosaurus sekali di build (TTS berkualitas, ±30–60 detik) → 117 berkas × ±300 KB. Simpan di `assets/cerita/<id>.mp3`, sediakan transkrip (sudah ada polanya dari audio efek suara) dan lisensi/kredit yang jelas. Tambahkan pemutar dengan `preload="none"`.

Sekaligus: perpanjang cerita. Sekarang rata-rata **94 karakter** (banyak hanya 1 kalimat). Target 3–5 kalimat / 60–90 kata dengan struktur *pembuka–kejadian–penutup*, kosakata 9+ tahun, dan selalu ditandai "imajinasi".

### 3.2 Panduan lafal gaya Indonesia
Sekarang memakai konvensi Inggris (`tih-RAN-oh-SOR-us`, `SPY-noh-SOR-us`) — membingungkan anak Indonesia. Ubah ke suku kata Indonesia dengan huruf kapital pada suku kata berat:

| Sekarang | Usulan |
|---|---|
| `tih-RAN-oh-SOR-us REKS` | ti-**ran**-o-**so**-rus **reks** |
| `SPY-noh-SOR-us` | **spi**-no-**sa**-rus |
| `dy-MET-roh-don` | dai-**met**-ro-don |

Simpan dua versi di data (`lafalId`, `lafalEn`) dan tampilkan versi Indonesia sebagai utama. Ini juga menambah kata kunci pencarian ("cara baca Tyrannosaurus").

### 3.3 Halaman untuk guru & orang tua (peluang terbesar)
Audiens yang paling mungkin menggunakannya berulang adalah guru SD (materi IPAS). Tambahkan satu bagian `/untuk-guru`:
- **Lembar kerja cetak** per periode/kelompok: teka-teki nama, tabel "fakta vs opini", kartu sortir karnivor/herbivor. Cukup CSS `@media print` (halaman sudah bersih tanpa iklan → mudah).
- **Kuis cetak** dengan kunci jawaban (bank soal yang sama dengan kuis digital).
- **Panduan 1 halaman**: cara memakai situs di kelas, pertanyaan pemandu diskusi, kaitan Capaian Pembelajaran IPAS fase B/C.
- **Mode proyektor**: ukuran teks besar, kontras tinggi, tombol navigasi besar (`?mode=kelas`).
- **QR code** per halaman dinosaurus untuk ditempel di dinding kelas.

### 3.4 Navigasi jelajah
- Tombol **"← Sebelumnya / Berikutnya →"** di halaman detail, mengikuti urutan filter yang sedang aktif (mis. Jura → Karnivor).
- **Dinosaurus terkait** ("kerabat terdekat", "hidup di periode sama", "ditemukan di wilayah sama") — sudah ada datanya, tinggal render.
- **Peta penemuan fosil** sederhana (SVG dunia, titik per wilayah) untuk halaman Garis Waktu.
- Pencarian: dukung sinonim/nama Indonesia ("raja kadal tiran", "T-rex", "Tiranosaurus"), toleransi salah ketik (`fuse.js`, ±5 KB), dan shortcut `/` untuk fokus kolom cari.
- Simpan posisi scroll & filter saat kembali dari halaman detail (sekarang filter bisa hilang → mengganggu).

### 3.5 Kuis v2
Sekarang: 10 soal acak dari bank kecil, sekali jalan, skor tanpa riwayat.
- Perbesar bank soal (≥ 100 soal; 5–8 per dinosaurus populer) → lebih jarang berulang.
- **Ulasan jawaban** setelah selesai + tombol "ulangi yang salah".
- Simpan riwayat di `localStorage` (skor terbaik, soal yang sering salah) → "latihan hari ini" singkat, cocok untuk kebiasaan harian.
- Level: Trias/Jura/Kapur, atau "pemula/penjelajah/ahli".
- Tanpa batas waktu (sudah bagus untuk anak) — pertahankan, jangan tambahkan timer.
- Rayakan progres dengan badge yang bisa dicetak (bukan kompetisi publik — hindari leaderboard untuk anak).

### 3.6 Kelengkapan & kejujuran konten
- **Catatan "masih diperdebatkan" baru ada di 57/117 entri.** Lengkapi 60 entri sisanya (klasifikasi, bulu, ukuran) agar konsisten — ini nilai jual ilmiah situs.
- **8 entri tanpa foto fosil, 4 tanpa rekonstruksi**: cari alternatif di Commons (banyak genus punya diagram tulang) atau tampilkan placeholder ilustratif bermerek, bukan ruang kosong.
- **Standarkan visual kartu**: foto museum gelap dan render latar putih bercampur. Aturan sederhana: kartu = rekonstruksi (latar bersih, rasio 4:3); halaman detail = foto fosil dulu, rekonstruksi kedua.
- Tambah **glosarium** (theropoda, sauropoda, mya, holotipe, formasi) yang bisa di-hover/di-tap dari teks.
- Tambah **halaman Tentang**: siapa di baliknya, proses penyusunan, sumber, dan kontak — penting untuk kepercayaan guru/sekolah (E-E-A-T).

---

## FASE 4 — Pengukuran & perawatan

### 4.1 Analytics yang sesuai prinsip privasi situs
Situs ini berjanji "tanpa pelacakan" — jangan pasang Google Analytics. Pilih **Cloudflare Web Analytics** (gratis, tanpa cookie, sudah satu platform dengan hostingnya) atau Umami self-host. Yang perlu diukur: halaman terpopuler, kata kunci pencarian internal yang gagal (indikator konten yang dicari tapi belum ada), tingkat penyelesaian kuis.

### 4.2 KPI & target
| Metrik | Sekarang | Target 1 bulan | Cara ukur |
|---|---|---|---|
| Halaman terindeks Google | ±1 (semua judul sama) | ≥ 100 | Search Console |
| LCP (p75 mobile) | 0,48 s lokal / 2,3 s Slow 4G | < 2,0 s p75 lapangan | CrUX / Search Console |
| CLS | 0 | tetap < 0,1 | Lighthouse |
| JS awal | 586 KB (136 KB br) | < 220 KB (≤ 60 KB br) | `vite build --report` |
| Rasio teks JS vs HTML | 119 karakter teks di HTML | ≥ 90% halaman punya konten di HTML | `curl` + cek `<body>` |
| Accessibility Lighthouse | (belum diukur, 1 pelanggaran kontras diketahui) | ≥ 95 | Lighthouse CI |
| CTR share WhatsApp | 0 (tanpa og:image) | ada kartu pratinjau di 100% URL | uji di grup/WhatsApp Business |

### 4.3 Otomasi perawatan
- **Lighthouse CI** di setiap PR (budget: LCP < 2 s, CLS < 0,05, aksesibilitas ≥ 95).
- **Skrip pemeriksa aset** — Anda sudah punya peta `media.json` yang rapi; jadikan tes: setiap `status: "tersedia"` harus benar-benar ada filenya, setiap entri harus punya `source.license` + `pageUrl`, dan setiap lisensi CC BY/CC BY-SA harus tercantum di halaman Kredit. Ini mencegah pelanggaran lisensi saat menambah 10 dinosaurus baru.
- **Playwright smoke test**: ±122 rute terbuka, tidak ada `console.error`, tidak ada gambar `naturalWidth === 0`, judul halaman berbeda per rute.
- **Pemantauan tautan eksternal** (Commons, PBDB) tiap bulan — tautan museum sering berpindah.

### 4.4 Yang sebaiknya TIDAK diubah
Pertahankan: tanpa iklan, tanpa akun, tanpa cookies pelacak, favorit lokal, pemisahan tegas fakta vs cerita, label "perkiraan" dan "masih diperdebatkan", serta kredit aset per gambar. Ini yang membuat situs ini dipercaya guru dan orang tua — jangan dikorbankan demi metrik.

---

## Lampiran A — Checklist eksekusi (centang)
**Fase 1**
- [ ] `meta.ts` + `<Seo>` terpasang di semua rute; judul unik terverifikasi
- [ ] JSON-LD Article + BreadcrumbList + Quiz
- [ ] Prerender (Opsi A atau B) menghasilkan ±122 HTML (5 halaman statis + 117 dinosaurus)
- [ ] 117 og:image 1200×630 tergenerate + `og:image:alt`
- [ ] favicon SVG + apple-touch-icon + manifest
- [ ] `robots.txt` + `sitemap.xml` (123 URL) live, status 200 & content-type benar
- [ ] URL ngawur → **404 asli**, bukan 200 + HTML 617 KB
- [ ] Kontras hero ≥ 4,5:1 (ukur ulang)
- [ ] Header mobile ≤ 64 px + menu yang bisa diakses keyboard
- [ ] Copy hero & halaman Kredit diperbaiki; tanggal pembaruan ditambahkan

**Fase 2**
- [ ] JS/CSS keluar dari HTML, nama ber-hash, `immutable`
- [ ] Code splitting per rute + data per entri (JSON)
- [ ] Font WOFF2 (atau token font diperbaiki)
- [ ] srcset 480/800 + AVIF; hero `fetchpriority="high"`
- [ ] Service worker + mode offline
- [ ] CSP/HSTS/Permissions-Policy aktif tanpa error konsol
- [ ] Lighthouse: Performance ≥ 95, Accessibility ≥ 95, SEO 100, Best Practices 100

**Fase 3**
- [ ] Narasi cerita (TTS/tombol bacakan) + transkrip
- [ ] Lafal versi Indonesia di seluruh entri
- [ ] Halaman "Untuk guru": lembar kerja, kuis cetak, panduan, QR
- [ ] Prev/next + dinosaurus terkait + peta fosil
- [ ] Kuis v2: bank ≥ 100 soal, ulasan jawaban, riwayat lokal
- [ ] `ragu` terisi 117/117; 12 entri tanpa gambar dilengkapi
- [ ] Glosarium + halaman Tentang + changelog

---

## Lampiran B — Berkas siap pakai di `starter-kit/`
| Berkas | Isi |
|---|---|
| `public/_headers` | Header keamanan + cache immutable untuk Cloudflare Pages |
| `public/_redirects` | 404 asli untuk URL tak dikenal |
| `public/robots.txt` | Robots + penunjuk sitemap |
| `public/favicon.svg` | Favicon siluet dinosaurus (SVG inline, 1 KB) |
| `scripts/gen-sitemap.mjs` | Generator sitemap dari daftar id dinosaurus |
| `scripts/inject-head.mjs` | Prerender "Opsi A": suntik title/meta/og/JSON-LD ke tiap HTML |
| `scripts/gen-og-images.mjs` | Generator kartu og:image 1200×630 |
| `scripts/check-assets.mjs` | Uji integritas aset + kelengkapan lisensi |
| `README.md` | Cara pakai & penyesuaian |
