# Panduan Kerja — Jelajah Dino

Dokumen ini untuk melanjutkan pekerjaan di sesi baru. Bahasa aplikasi, data, komentar, dan
dokumentasi proyek adalah **Indonesia**.

## Status per 2026-12-19

- Commit terakhir: `7d68785` — "Selesaikan Fase 1: perbaiki storage, opsi kuis, dan 16 rentang waktu".
- **Fase 1 (Temuan 1–3) selesai** dan sudah di-commit:
  - `sessionStorage` di `Timeline.tsx`/`Home.tsx` sudah dijaga `try/catch`.
  - `buildRound` di `Quiz.tsx` diekspor; pengecoh arti nama disaring unik berdasarkan `id` dan `arti`.
  - 16 rentang `mya` sudah diperbarui; `Minmi` memakai `wiki: "Minmi paravertebra"`.
  - `scripts/build-manifest.mjs` membaca field `ragu` dan melaporkan selisih PBDB yang sudah
    dijelaskan di `ragu` sebagai `catatan:` (bukan tanda `<<`).
- **Fase 2 (Temuan 4–9) belum dikerjakan.** Mulai dari item 4 (parser data bersama).
- **Fase 3 (Temuan 10–11) belum dikerjakan.**
- Pemeriksaan terakhir lolos: `npm run lint`, `npm run typecheck`, `npm test` (9 test Playwright
  Chromium), `npm run build` (561,47 kB / 126,80 kB gzip).
- `scripts/out/verify.txt`: 117 entri, 0 tanda `<<`, 7 `catatan:` PBDB yang terdokumentasi di
  `ragu` (`tuojiangosaurus`, `microraptor`, `minmi`, `leaellynasaura`, `dreadnoughtus`,
  `amargasaurus`, `gigantoraptor`).
- `src/data/manifest.json`: 117 entri; 111 gambar tersedia, 6 placeholder; audio masih placeholder.

## Peta dokumen

- `docs/PLAN.md` — rencana per item beserta checkbox/status. **Baca ini sebelum mulai.**
- `docs/AUDIT.md` — laporan audit awal (Temuan 1–11); status tindak lanjut ada di bagian atas.
- `docs/ASET_YANG_PERLU_DIGANTI.md` — dibuat otomatis oleh `build-manifest.mjs`.
- `README.md` — gambaran aplikasi, cara menjalankan, dan struktur proyek.

## Perintah

Jalankan dari akar repositori:

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm test                 # Playwright; butuh `npx playwright install chromium` sekali
npm run build            # dist/index.html single-file + dist/assets/*
node scripts/build-manifest.mjs
node scripts/fetch-assets.mjs   # hanya bila perlu riset aset; butuh jaringan + ImageMagick
```

- `npm test` menjalankan dev server Vite di port `4173` (lihat `playwright.config.ts`).
- Node yang dipakai saat pengembangan: v24.11.1 (butuh `fetch` dan ESM).
- `fetch-assets.mjs` membutuhkan perintah `convert` ImageMagick. Di lingkungan Windows ini,
  `convert` di PATH justru menunjuk `C:\WINDOWS\system32\convert.exe` (alat sistem Windows, bukan
  ImageMagick), jadi jangan andalkan `fetch-assets.mjs` sampai item 5 ditangani.

## Hal penting dan jebakan

- `scripts/out/` diabaikan Git (`found.json`, `pbdb.json`, `verify.txt`). Cache ini ada di mesin
  pengembangan saat ini, tetapi tidak akan ada di clone baru. `build-manifest.mjs` akan gagal
  `ENOENT` tanpa `scripts/out/found.json` sampai item 6 selesai atau `fetch-assets.mjs` dijalankan.
- `build-manifest.mjs` menulis berkas yang dilacak Git: `src/data/manifest.json` dan
  `docs/ASET_YANG_PERLU_DIGANTI.md` (serta placeholder di `public/assets/`). Setelah menjalankannya,
  selalu periksa `git diff` agar perubahan tak terduga ketahuan.
- Parser di `build-manifest.mjs`/`fetch-assets.mjs` masih membaca baris per baris. `id`, `nama`,
  `ilmiah`, dan override `wiki` harus berada di baris `id`; `mya` dan `ragu` masing-masing satu
  baris. Item 4 akan menggantinya dengan `scripts/lib/parse-data.mjs` + test `node --test`.
- Jangan menghapus atau mengosongkan `ragu` hanya untuk menghilangkan `<<`. Jika selisih PBDB nyata,
  jelaskan perbedaannya di `ragu` (sebut "PBDB") agar tercatat sebagai `catatan:`.
- Keputusan Fase 1 yang perlu dipertahankan: `argentinosaurus` memakai `mya: [110, 106]` karena
  Wikipedia terbaru (studi 2026) menempatkan Formasi Huincul pada tahap Albian, sejalan dengan PBDB;
  perkiraan lama 96–92 dan NHM sekitar 90 juta tahun lalu sudah dicatat di `ragu`. `suchomimus`
  memakai `[121, 100]` mengikuti rentang PBDB dengan catatan Wikipedia sekitar 112 juta tahun lalu.
  `minmi` wajib memakai `wiki: "Minmi paravertebra"` (bukan `"Minmi"` yang halaman musisi).
- `src/utils/cn.ts`, `navigate` di `src/lib/router.tsx`, serta dependency `clsx` dan
  `tailwind-merge` masih ada dan baru dihapus pada item 9.
- Jangan commit perubahan kecuali diminta secara eksplisit.

## Alur untuk sesi berikutnya

1. Baca `docs/PLAN.md` bagian Fase 2 dan mulai dari item 4.
2. Kerjakan satu item, perbarui checkbox dan baris status di `docs/PLAN.md` serta status di
   `docs/AUDIT.md` bila relevan.
3. Jalankan pemeriksaan yang relevan (minimal `npm run lint`, `npm run typecheck`, `npm test`,
   `npm run build`; tambahkan `node --test`/`npm run test:scripts` setelah item 4).
4. Bila mengubah `mya`/data atau `build-manifest.mjs`, jalankan `node scripts/build-manifest.mjs`
   dan pastikan `scripts/out/verify.txt` tidak memuat `<<` yang tidak dijelaskan.
5. Commit hanya bila diminta.
