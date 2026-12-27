# Panduan Kerja — Jelajah Dino

Dokumen ini untuk melanjutkan pekerjaan di sesi baru. Bahasa aplikasi, data, komentar, dan
dokumentasi proyek adalah **Indonesia**.

## Status per 2026-12-20

- Commit Fase 4: "Selesaikan Fase 4: tindak lanjut audit kedua" (working tree bersih). Commit
  sebelumnya: `3b4012f` — "Perbarui status dokumentasi setelah commit Fase 3" (setelah `5284315`
  Fase 3, `6435b5a` Fase 2, `7d68785` Fase 1, dan `f0df97e` dokumentasi).
- **Fase 1 (Temuan 1–3) selesai** dan sudah di-commit:
  - `sessionStorage` di `Timeline.tsx`/`Home.tsx` sudah dijaga `try/catch`.
  - `buildRound` di `Quiz.tsx` diekspor; pengecoh arti nama disaring unik berdasarkan `id` dan `arti`.
  - 16 rentang `mya` sudah diperbarui; `Minmi` memakai `wiki: "Minmi paravertebra"`.
  - `scripts/build-manifest.mjs` membaca field `ragu` dan melaporkan selisih PBDB yang sudah
    dijelaskan di `ragu` sebagai `catatan:` (bukan tanda `<<`).
- **Fase 2 (Temuan 4–9) selesai** di commit `6435b5a`:
  - `scripts/lib/parse-data.mjs` (`parseEntries`) dipakai bersama oleh `build-manifest.mjs` dan
    `fetch-assets.mjs`; parser tahan entri multi-baris dan `wiki` di baris terpisah. Test di
    `scripts/parse-data.test.mjs` (`npm run test:scripts`, 3 test) dan ikut dijalankan `npm test`.
  - `fetch-assets.mjs` mengecek `convert -version` di awal dan keluar jelas bila tidak ada; bila
    konversi gagal, entri tidak ditandai `done` dan dicatat `GAGAL-CONVERT`.
  - `build-manifest.mjs` memberi petunjuk menjalankan `fetch-assets.mjs` bila
    `scripts/out/found.json` tidak ada.
  - Test kuis mencocokkan jumlah jawaban benar dari umpan balik dengan skor akhir; test kategori
    "Bukan dinosaurus", filter, dan hapus filter ditambahkan (total 10 test Playwright).
  - README memuat perintah `lint`, `typecheck`, `test:scripts`, `test` + Playwright, `build`,
    `preview`, kebutuhan Node, dan ImageMagick.
  - `src/utils/cn.ts`, `navigate`, `clsx`, dan `tailwind-merge` sudah dihapus.
- **Fase 3 (Temuan 10–11) selesai** di commit `5284315`:
  - Navigasi sebelumnya/berikutnya di `Detail.tsx` difilter per kategori (`dinosaurs` /
    `otherAnimals`) dan label navigasi menyesuaikan (`Dinosaurus lain` / `Hewan prasejarah lain`);
    test Playwright Dilophosaurus dan Pteranodon ditambahkan (total 11 test Playwright).
  - Manifest dipangkas: `build-manifest.mjs` tidak lagi menulis `id`, `nama`, `verifikasi`,
    `image/audio.modified`, `image.source.credit`, dan `image.source.description`; tipe dan
    fallback `getAssets` di `src/lib/manifest.ts` disesuaikan.
  - Ukuran turun: `manifest.json` 235.900 → 195.082 byte (-40.818); `dist/index.html`
    561,47 → 527,94 kB (-33,53 kB), gzip 126,80 → 123,15 kB (-3,65 kB). Halaman kredit/detail dan
    `ASET_YANG_PERLU_DIGANTI.md` tetap benar; `verify.txt` tidak berubah.
- **Fase 4 (tindak lanjut audit kedua, 12 temuan) selesai dan sudah di-commit:**
  - Tautan Beranda (`Home.tsx`) dan footer "Semua dinosaurus" (`Layout.tsx` lewat prop `resetFilters`
    dari `App.tsx`) mengatur ulang filter ensiklopedia; test Playwright ditambahkan.
  - `build-manifest.mjs` mempertahankan metadata manual: image dipakai bila berkas ≥ 1500 byte,
    status sebelumnya `tersedia`, dan `source` ada; audio bila berkas > 1000 byte, status sebelumnya
    `tersedia`, dan `source` ada. `audio-found.json` tidak dipakai lagi; `readdirSync` di kedua
    skrip diurutkan; `image.modification`, `image.needsReplacement`, `audio.path`, dan
    `audio.needsReplacement` dihapus dari manifest dan tipe.
  - `fetch-assets.mjs` membungkus unduhan gambar dengan `try/catch`; kegagalan unduh tidak menandai
    `done` (log `GAGAL-UNDUH`). Cache PBDB kosong/rusak diambil ulang; kegagalan PBDB menghentikan
    skrip sebelum menulis cache. `nhmExists` mengembalikan `null` untuk error non-404 sehingga NHM
    yang gagal diperiksa tidak ditandai `done` (log `NHM?`).
  - `favorites.tsx` memvalidasi ID terhadap `byId` dan membuang duplikat; test Playwright untuk
    pembersihan data lama/duplikat dan `localStorage` diblokir ditambahkan.
  - Test Node baru `scripts/build-manifest.test.mjs`; `npm run test:scripts` menjalankan 4 test.
  - `Timeline.tsx` tidak lagi menyuruh memilih tab yang sudah dipilih; alias `@` dihapus dari
    `vite.config.ts`/`tsconfig.json`; `scripts/check-nhm.mjs` dihapus.
- Pemeriksaan setelah Fase 4 lolos: `npm run lint`, `npm run typecheck`, `npm run test:scripts`
  (4 test), `npm test` (4 test skrip + 14 test Playwright Chromium), `npm run build`
  (502,89 kB / 122,40 kB gzip), `npm audit` (0 kerentanan).

## Opsi B — 2026-12-20 (commit `7af1af7`, working tree bersih)
- Foto fosil/utama dan rekonstruksi artistik ditampilkan bersama.
  - `src/lib/manifest.ts` + `src/data/manifest-data.ts`: skema `image` + `rekonstruksi`, bidang
    `jenis`, `pilihGaleri`; build selalu mempertahankan `items` dari manifest JSON.
  - `src/data/manifest.json`: versi 2, `jenis` + `rekonstruksi` untuk 117 entri (113 gambar baru +
    4 yang gambar utamanya sudah rekonstruksi).
  - `public/assets/dinosaurs/rekonstruksi/`: 113 WebP (maks. 800 px, kualitas 78) dari staging
    `scripts/out/rekonstruksi/`; sudah di-commit.
  - `src/components/DinoImage.tsx`, `src/pages/Detail.tsx`, `src/pages/Credits.tsx`: tampilan ganda,
    label, kredit, dan peringatan rekonstruksi yang ditandai kurang akurat/usang.
  - `scripts/build-manifest.mjs` + `scripts/build-manifest.test.mjs`: skema baru dan tes jaga
    perilaku.
  - `tests/app.spec.ts`: tes Detail/Kartu rekonstruksi baru; tes placeholder cetiosaurus disesuaikan.
  - `docs/`: PLAN, AUDIT, README, ASET_YANG_PERLU_DIGANTI diperbarui.
- Pemeriksaan akhir lolos: `npm run lint`, `npm run typecheck`, `npm run test:scripts` (4 test),
  `npm test` (4 test skrip + 17 test Playwright Chromium, semua lolos), `npm run build`
  (576,05 kB / 132,43 kB gzip), `npm audit` (0 kerentanan).
- `scripts/out/verify.txt`: 117 entri, 0 tanda `<<`, 7 `catatan:` PBDB yang terdokumentasi di
  `ragu` (`tuojiangosaurus`, `microraptor`, `minmi`, `leaellynasaura`, `dreadnoughtus`,
  `amargasaurus`, `gigantoraptor`).
- `src/data/manifest.json`: 247.595 byte; 117 entri; 111 gambar utama tersedia, 6 placeholder; 113
  rekonstruksi tersedia (4 lainnya memakai gambar utama yang sudah berupa rekonstruksi); audio masih
  117 placeholder. Menjalankan ulang `build-manifest.mjs` sekarang mempertahankan metadata manual
  dan hanya tanggal `dibuat` yang bisa berubah.

## Peta dokumen

- `docs/PLAN.md` — rencana per item beserta checkbox/status (Fase 1–4). **Baca ini sebelum mulai.**
- `docs/AUDIT.md` — laporan audit awal (Temuan 1–11); status tindak lanjut Fase 1–4 ada di bagian
  atas.
- `docs/ASET_YANG_PERLU_DIGANTI.md` — dibuat otomatis oleh `build-manifest.mjs`.
- `README.md` — gambaran aplikasi, cara menjalankan, dan struktur proyek.

## Perintah

Jalankan dari akar repositori:

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run test:scripts     # test parser data & build-manifest (node --test)
npm test                 # test skrip + Playwright; butuh `npx playwright install chromium` sekali
npm run build            # dist/index.html single-file + dist/assets/*
node scripts/build-manifest.mjs
node scripts/fetch-assets.mjs   # hanya bila perlu riset aset; butuh jaringan + ImageMagick
```

- `npm test` menjalankan `test:scripts` lalu dev server Vite di port `4173` untuk Playwright (lihat
  `playwright.config.ts`).
- Node yang dipakai saat pengembangan: v24.11.1 (butuh `fetch` dan ESM).
- `fetch-assets.mjs` membutuhkan perintah `convert` ImageMagick dan sekarang mengeceknya di awal.
  Di lingkungan Windows ini, `convert` di PATH justru menunjuk `C:\WINDOWS\system32\convert.exe`
  (alat sistem Windows, bukan ImageMagick), jadi `fetch-assets.mjs` akan berhenti dengan pesan
  "ImageMagick (`convert`) tidak ditemukan" sampai ImageMagick betulan terpasang di PATH.

## Hal penting dan jebakan

- `scripts/out/` diabaikan Git (`found.json`, `pbdb.json`, `verify.txt`). Cache ini ada di mesin
  pengembangan saat ini, tetapi tidak akan ada di clone baru. Tanpa `scripts/out/found.json`,
  `build-manifest.mjs` sekarang berhenti dengan petunjuk menjalankan `fetch-assets.mjs` dulu.
- `build-manifest.mjs` menulis berkas yang dilacak Git: `src/data/manifest.json` dan
  `docs/ASET_YANG_PERLU_DIGANTI.md` (serta placeholder di `public/assets/`). Setelah menjalankannya,
  selalu periksa `git diff` agar perubahan tak terduga ketahuan.
- `build-manifest.mjs` membaca `src/data/manifest.json` sebelumnya dan mempertahankan metadata
  manual yang valid (lihat Fase 4). Bila ingin metadata image dihasilkan ulang dari `found.json`,
  hapus dulu entri image/ubah status di manifest sebelum menjalankan skrip. Test-nya ada di
  `scripts/build-manifest.test.mjs` (fixture sementara, memakai `cwd` direktori temp).
- `fetch-assets.mjs` hanya melewati entri ber-`done: true` dan `wikiOk`. Cache `found.json` lama
  dari sebelum Fase 4 bisa berisi `done: true` palsu (mis. NHM error atau unduhan gagal); hapus
  entri itu bila ingin mencoba ulang. Jalur jaringan/ImageMagick tidak diuji otomatis di sini.
- Parser data ada di `scripts/lib/parse-data.mjs` dan dipakai kedua skrip. Entri dipisah pada batas
  `id:`; field `nama`, `ilmiah`, `wiki`, `mya`, `ukuran`, dan `ragu` boleh ditulis di baris
  terpisah. Tambah test di `scripts/parse-data.test.mjs` bila mengubah aturan parser.
- Jangan menghapus atau mengosongkan `ragu` hanya untuk menghilangkan `<<`. Jika selisih PBDB nyata,
  jelaskan perbedaannya di `ragu` (sebut "PBDB") agar tercatat sebagai `catatan:`.
- Keputusan Fase 1 yang perlu dipertahankan: `argentinosaurus` memakai `mya: [110, 106]` karena
  Wikipedia terbaru (studi 2026) menempatkan Formasi Huincul pada tahap Albian, sejalan dengan PBDB;
  perkiraan lama 96–92 dan NHM sekitar 90 juta tahun lalu sudah dicatat di `ragu`. `suchomimus`
  memakai `[121, 100]` mengikuti rentang PBDB dengan catatan Wikipedia sekitar 112 juta tahun lalu.
  `minmi` wajib memakai `wiki: "Minmi paravertebra"` (bukan `"Minmi"` yang halaman musisi).
- Kode dan dependensi mati (`src/utils/cn.ts`, `navigate`, `clsx`, `tailwind-merge`) sudah
  dihapus pada Fase 2; jangan memasukkannya lagi.
- Field manifest yang tidak dipakai UI sudah dihapus pada Fase 3 (`id`, `nama`, `verifikasi`,
  `modified`, `credit`, `description`) dan Fase 4 (`image.modification`, `image.needsReplacement`,
  `audio.path`, `audio.needsReplacement`). Jangan menuliskannya lagi di `build-manifest.mjs`; field
  asalnya tetap dibaca dari `found.json` untuk membentuk `alt` dan laporan. Alias `@` dan
  `scripts/check-nhm.mjs` sudah dihapus pada Fase 4; jangan dikembalikan.
- Jangan commit perubahan kecuali diminta secara eksplisit.

## Alur untuk sesi berikutnya

1. Semua item `docs/PLAN.md` (Fase 1–4) serta Opsi B sudah selesai dan di-commit. Pekerjaan
   berikutnya ada di bagian "Di luar rencana ini" pada `PLAN.md`.
2. Perbarui checkbox dan baris status di `docs/PLAN.md` serta status di `docs/AUDIT.md` bila
   mengerjakan hal baru.
3. Jalankan pemeriksaan: `npm run lint`, `npm run typecheck`, `npm run test:scripts`, `npm test`,
   `npm run build`, `npm audit`.
4. Bila mengubah `mya`/data atau `build-manifest.mjs`, jalankan `node scripts/build-manifest.mjs`
   dan pastikan `scripts/out/verify.txt` tidak memuat `<<` yang tidak dijelaskan.
5. Commit hanya bila diminta.
