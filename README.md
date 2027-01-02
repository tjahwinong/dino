# Jelajah Dino — Ensiklopedia Dinosaurus Interaktif

Web app berbahasa Indonesia (React + TypeScript + Tailwind CSS) untuk anak usia 9+ tahun, orang tua, dan guru.
Tanpa akun, tanpa iklan, tanpa pelacakan; favorit hanya disimpan di local storage perangkat.

## Menjalankan

Butuh Node.js yang mendukung `fetch` dan ESM (dikembangkan dengan Node 24).

```bash
npm install
npm run dev            # pengembangan
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run check:audio    # QA katalog + manifest audio (mode ketat)
npm run test:scripts   # test parser, build-manifest, cerita, check-audio, meta/SEO & responsif (node --test)
npm test               # test skrip + Playwright; butuh `npx playwright install chromium` sekali
npm run build          # OG/sitemap/robots -> vite build (static/ ber-hash) -> HTML statis per rute + 404
npm run build:og       # paksa buat ulang 122 kartu OG + apple-touch-icon (butuh Chromium)
npm run build:responsive # buat/perbarui varian gambar 480 px (butuh ffmpeg dengan libwebp)
npm run preview        # menyajikan hasil build
```

Aplikasi memakai URL bersih (History API): `/`, `/ensiklopedia`, `/garis-waktu`, `/kuis`,
`/favorit`, `/kredit`, dan `/dino/:id`. Tautan hash lama (`/#/dino/...`) dialihkan otomatis di
klien. `npm run build` menjalankan `build-og --jika-perlu` dan `build-seo` sebelum `vite build`,
lalu `inject-head` menulis `<head>` statis + `<noscript>` untuk 123 rute nyata sebagai berkas
`dist/<rute>.html` (mis. `dist/dino/triceratops.html`, cocok dengan URL tanpa garis miring akhir di
Cloudflare Pages) serta `dist/404.html`.
Bundle tidak lagi di-inline: JS/CSS ber-hash hasil Vite ada di `dist/static/` (dengan `vendor`
terpisah), sedangkan rute selain Beranda dimuat `React.lazy`. Berkas statis non-hash (gambar,
audio, OG) tetap di `public/assets/` → `dist/assets/`. `public/_headers` (disalin ke
`dist/_headers`) mengatur cache di Cloudflare Pages: `/static/*` `immutable`, `/assets/*`
`must-revalidate`; aturan ini tidak berlaku di `npm run dev` atau `npm run preview`.
`public/assets/og/` berisi 122 kartu JPEG 1200×630 (117 detail + 5 halaman statis) yang ikut
di-commit; generator OG membutuhkan Chromium Playwright bila ada kartu yang hilang. Sitemap berisi
122 URL (tanpa `/favorit`/`404`) dengan `lastmod` 2026-12-31.

Target produksi: `https://dino.kaderjenengan.xyz`, hosting Cloudflare Pages dari GitHub di root
subdomain. `<base href="/">` di `index.html` diperlukan agar aset relatif manifest tetap benar di
rute bersarang seperti `/dino/:id`. Aplikasi tidak memuat webfont; tipografi memakai tumpukan font
sistem (`ui-rounded`, `Segoe UI`, `system-ui`, dst.).

Catatan: aplikasi memuat gambar dari jalur relatif `assets/dinosaurs/<id>.webp` (serta
`assets/dinosaurs/rekonstruksi/<id>.webp`) dan audio dari `assets/audio/<slug>.mp3` (berasal dari
`public/assets/...`); `<base href="/">` di `index.html` membuat jalur itu tetap benar di rute
bersarang seperti `/dino/:id`. Sajikan seluruh folder `dist/` agar gambar dan audio terlihat. Bila
hanya `index.html` yang disajikan, aplikasi tetap berjalan dan menampilkan placeholder "Gambar
belum tersedia" atau "Audio belum tersedia".

Semua audio saat ini adalah **efek suara rekaan** berlisensi CC0 dari Freesound (bukan rekaman asli
hewan purba), dipetakan ke entri lewat `scripts/audio-catalog.json` dan diberi label jelas di
pemutar serta halaman kredit.

Gambar berlebar >480 px punya varian WebP 480 px di samping berkas asli (`<id>-480.webp`, termasuk
`rekonstruksi/`). `DinoImage` memakai `srcset`/`sizes` dengan lebar asli sebagai sumber besar,
`width`/`height` dari manifest, dan `loading="lazy"` kecuali hero/gambar utama. Setelah mengganti
atau menambah gambar, jalankan `npm run build:responsive` (ffmpeg `libwebp`) lalu
`node scripts/build-manifest.mjs`; `scripts/responsif.test.mjs` memeriksa dimensi dan keberadaan
varian. Per 2027-01-02, 115 dari 117 gambar utama tersedia; `tawa` dan `saturnalia` masih berupa
placeholder jujur karena belum ada foto fosil layak di Commons (keduanya tetap menampilkan
rekonstruksi).

Skrip riset aset (`node scripts/fetch-assets.mjs`) butuh koneksi jaringan dan perintah `convert` dari
[ImageMagick](https://imagemagick.org/) di `PATH` untuk mengonversi gambar ke WebP. Di Windows, pastikan
ImageMagick terpasang karena `convert.exe` bawaan sistem bukan alat yang dipakai. Skrip akan berhenti dengan
pesan jelas bila `convert` tidak ditemukan.

## Struktur

- `src/data/types.ts` — tipe data
- `src/data/dinos-*.ts` — katalog dinosaurus per periode; `non-dinosaurus.ts` — hewan prasejarah lain (kategori terpisah)
- `src/data/catalog.ts` — menggabungkan katalog dan membuang ID duplikat
- `src/data/manifest.json` — **manifest aset terpusat** (jalur, alt text, transkrip, sumber, lisensi, atribusi, status, jenis, `catatan` opsional untuk foto yang hanya sebagian fosil; `rekonstruksi` untuk gambar rekonstruksi artistik di `public/assets/dinosaurs/rekonstruksi/<id>.webp`)
- `src/pages/*` — Beranda, Ensiklopedia, Detail, Garis Waktu, Kuis, Favorit, Kredit, Halaman tidak ditemukan
- `src/lib/router.tsx` — router History API + pengalihan tautan hash lama
- `src/lib/filters.ts` — tipe `Filters` dan `defaultFilters` bersama untuk Beranda, Ensiklopedia, Garis Waktu, dan App
- `src/lib/site.ts` + `src/lib/meta.ts` — konfigurasi situs dan sumber tunggal meta/JSON-LD per halaman
- `public/_headers` — aturan cache Cloudflare Pages untuk `/static/*` dan `/assets/*`
- `src/components/Seo.tsx` — menerapkan meta yang sama saat navigasi SPA
- `scripts/build-og.mjs` — generator kartu OG 1200×630 + apple-touch-icon
- `scripts/build-seo.mjs` — generator `public/sitemap.xml` + `public/robots.txt`
- `scripts/inject-head.mjs` — penyuntik `<head>` statis + `<noscript>` + `dist/404.html` setelah build
- `scripts/fetch-assets.mjs` — riset gambar (Wikimedia Commons) + verifikasi (PBDB, NHM, Wikipedia)
- `scripts/audio-catalog.json` — katalog efek suara rekaan CC0 bersama (kelompok + override per ID, `alasan`, `sitasi`)
- `scripts/check-audio.mjs` — QA katalog + manifest audio (`npm run check:audio`, mode ketat)
- `scripts/build-manifest.mjs` — membuat manifest (metadata manual untuk berkas yang sudah ada dipertahankan), placeholder kosong, dimensi/varian gambar, dan `docs/ASET_YANG_PERLU_DIGANTI.md`
- `scripts/build-responsive-images.mjs` — pembuat varian gambar 480 px (`npm run build:responsive`, butuh ffmpeg `libwebp`); `scripts/lib/webp.mjs` membaca dimensi WebP
- `docs/` — laporan audit, rencana perbaikan, daftar aset yang perlu diganti, naskah cerita fiksi + catatan fact-check (`peningkatan/`), dan registri sitasi audio (`peningkatan/sitasi.json`)
- `AGENTS.md` — ringkasan status terkini, perintah pemeriksaan, dan hal penting untuk melanjutkan sesi

## Menambah dinosaurus

1. Tambahkan objek baru di salah satu berkas `src/data/dinos-*.ts` (lihat tipe `DinoRaw`). `id` harus huruf kecil dan tanda hubung, mis. `"nama-baru"`.
   Isi hanya fakta yang didukung sumber; bila ragu, isi bidang `ragu` dan gunakan kata "perkiraan".
2. Jalankan `node scripts/fetch-assets.mjs` (entri yang sudah selesai dilewati; kegagalan jaringan/konversi tidak ditandai selesai sehingga dicoba lagi) lalu
   `node scripts/build-manifest.mjs` (memperbarui manifest dan membuat berkas kosong `public/assets/.../<id>.webp|mp3` bila aset tidak ada).
3. `npm run build`.

## Mengganti gambar atau audio

1. Untuk gambar, letakkan berkas dengan nama persis `public/assets/dinosaurs/<id>.webp` (foto
   fosil/utama) atau `public/assets/dinosaurs/rekonstruksi/<id>.webp` (rekonstruksi artistik),
   lalu jalankan `npm run build:responsive` agar varian 480 px ikut diperbarui.
   Untuk audio, tambahkan efek suara di `public/assets/audio/<slug>.mp3` dan daftarkan di
   `scripts/audio-catalog.json` (`suara`), lalu petakan lewat `kelompok` atau override `khusus`
   per ID. Override manual per-ID (`public/assets/audio/<id>.mp3`, > 1000 byte) juga didukung.
2. Perbarui entri `id` itu di `src/data/manifest.json`: ubah `status` menjadi `"tersedia"`, lalu isi `source`
   (pembuat, halaman sumber, lisensi, tautan lisensi), `alt` (teks alternatif), dan `jenis`; bila foto
   hanya menampilkan sebagian fosil, isi `catatan` agar keterbatasannya terlihat di halaman Detail dan
   Kredit. Untuk rekonstruksi isi entri `rekonstruksi` (path, url, alt, status, source). Untuk audio isi `transcript` dan `label`
   (mis. "Efek suara rekaan — bukan rekaman asli hewan purba."), serta `source`; bila memakai katalog,
   cukup jalankan ulang `node scripts/build-manifest.mjs`. Metadata manual untuk berkas yang valid
   (status `tersedia` dan `source` terisi) dipertahankan. Aplikasi memeriksa berkas saat dimuat:
   berkas kosong/rusak otomatis memakai placeholder.
3. Jangan memakai aset berlisensi NonCommercial/NoDerivatives atau yang lisensinya tidak jelas.
   Jangan mengklaim efek suara sebagai rekaman asli hewan purba.

Skema audio mendukung field opsional `fallbackUrl`, `durasi`, `alasan`, `sitasi`, `slot`, dan
`varian` (setiap varian membawa `url`, `fallbackUrl`, `durasi`, `label`, `transcript`, dan `source`
sendiri). Di `scripts/audio-catalog.json`, entri `suara` boleh memakai `file` atau `url` serta
`fallback`; `kelompok` boleh berupa satu kunci atau array kunci untuk varian deterministik
berdasarkan ID entri, dan `khusus` tetap menang. `build-manifest.mjs` memvalidasi id `sitasi`
terhadap `docs/peningkatan/sitasi.json` dan menolak frasa `pola_terlarang`. Sepuluh entri katalog
lama sudah memiliki `alasan` dan `sitasi` (`senter2008`, ditambah `riede2016` untuk entri
dinosaurus). Jalankan `npm run check:audio` setelah mengubah katalog atau manifest; mode ketat
mewajibkan `alasan` dan `sitasi`. Jangan mengisi `alasan`/`sitasi` tanpa sumber terverifikasi.

## Daftar aset yang perlu diganti

Lihat `docs/ASET_YANG_PERLU_DIGANTI.md` (dibuat otomatis).
