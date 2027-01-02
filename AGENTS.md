# Panduan Kerja — Jelajah Dino

Dokumen ini untuk melanjutkan pekerjaan di sesi baru. Bahasa aplikasi, data, komentar, dan
dokumentasi proyek adalah **Indonesia**.

## Status per 2027-01-02

- **Status terbaru (2027-01-02): Tahap 3 Opsi 4 “8 gambar utama placeholder” selesai dikerjakan
  dan sudah di-commit.** Enam foto fosil/kerangka pengganti ditambahkan: `cetiosaurus` (kerangka
  “Rutland Dinosaur” di New Walk Museum, Paul Stainthorp, CC BY-SA 2.0, 800x1126), `shunosaurus`
  (rangka di Museum Sejarah Alam Finlandia, Daderot, CC0, 800x784), `archaeopteryx` (fosil asli
  spesimen Eichstätt, H. Raab, CC BY-SA 3.0, 800x600), `anchiornis` (fosil YFGP-T5199, Lindgren
  dkk., CC BY 4.0, 800x576), `minmi` (tulang kaki kiri holotipe QM F10329, Poropat dkk., CC BY-SA
  4.0, 800x552), dan `leaellynasaura` (tengkorak holotipe P 185991, Benjamin Healley/Museums
  Victoria, CC BY 4.0, 800x600). `minmi` dan `leaellynasaura` memakai `image.catatan` yang
  menjelaskan foto hanya sebagian fosil; `build-manifest.mjs` kini mempertahankan `image.catatan`
  dan test-nya diperbarui. Enam varian 480 px dibuat (total varian 226); gambar utama tersedia
  **115/117**. `tawa` dan `saturnalia` tetap placeholder jujur karena Commons hanya punya
  rekonstruksi/gambar kerangka (tanpa foto fosil); keduanya tetap menampilkan rekonstruksi dan
  tercatat di `docs/ASET_YANG_PERLU_DIGANTI.md`. Manifest 341.044 byte (+3.168 byte); bootstrap JS
  455,31 kB / 79,70 kB gzip (+0,68 kB gzip). Lint, typecheck, `check:audio`, 16 test skrip,
  `npm test` (**29 Playwright**, 2 test placeholder dialihkan ke `tawa`, 1 test baru untuk kredit
  dan catatan), build, `npm audit` 0 lolos.
- **Status sebelumnya (2027-01-02): Tahap 2 butir 3 “Gambar responsif” selesai dikerjakan dan sudah
  di-commit.** 220 varian WebP 480 px dibuat di samping berkas asli (`<id>-480.webp`, termasuk
  `rekonstruksi/`), total 4.154 kB vs 9.830 kB berkas asli (rata-rata 18,9 vs 44,3 kB). Dua gambar
  berlebar <=480 px tidak diberi varian. `build-manifest.mjs` kini menulis `width`/`height` asli
  (lewat `scripts/lib/webp.mjs`) dan `src480` hanya bila varian ada dan lebarnya tepat 480;
  `DinoImage` memakai `srcset`/`sizes`, `width`/`height`, `loading="lazy"` kecuali hero (di Detail
  gambar rekonstruksi lazy bila foto fosil sudah tampil). Bootstrap JS `static/index-*.js` naik
  dari 76,76 ke 79,02 kB gzip karena metadata manifest; PNG/WebP lama tetap. AVIF sudah diukur
  pada 6 sampel (480 px AVIF libsvtav1 crf 35 preset 6: 74,3 kB vs 110,6 kB WebP, -33%) tetapi
  belum dipakai karena butuh varian AVIF penuh + 480 untuk semua gambar (~440 berkas, ~9 MB) —
  tinjau lagi di Tahap 4. Test: 16 skrip (+1 `responsif.test.mjs`) + 28 Playwright (+1); lint,
  typecheck, `npm test`, build lolos.
- **Status sebelumnya (2027-01-02): Tahap 2 butir 2 “Font” selesai dikerjakan dan sudah di-commit
  `102188d`.** Tidak ada berkas atau `@font-face` Nunito di repo, jadi "Nunito" selama ini hanya fallback ke
  font sistem dan tidak pernah diunduh. Token `--font-sans` di `src/index.css` kini
  `ui-rounded, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif` tanpa
  webfont tambahan (lebih jujur, ramah CSP/offline, tanpa perubahan visual berarti). CSS build
  29,87 kB / 6,16 kB gzip; lint, typecheck, 15 test skrip, 27 Playwright, build lolos. Jangan
  menambahkan kembali "Nunito" tanpa benar-benar memuat WOFF2 + `font-display: swap`/preload.
- **Status sebelumnya (2027-01-02): Tahap 2 butir 1 “Pisahkan bundle & atur cache” selesai
  dikerjakan dan sudah di-commit `57213e1`.** Ringkasnya:
  - `vite-plugin-singlefile` dilepas; `vite.config.ts` memakai `build.assetsDir: "static"` sehingga
    aset ber-hash ada di `dist/static/` dan tidak bentrok dengan `public/assets/` (gambar/audio/OG
    non-hash). Chunk `vendor` dipisah; Beranda eager, sedangkan Ensiklopedia, Detail, Garis Waktu,
    Kuis, Favorit, dan Kredit dimuat `React.lazy` + `Suspense` (fallback `role="status"`).
  - `Filters`/`defaultFilters` dipindah ke `src/lib/filters.ts` agar `App.tsx` tidak menarik modul
    Ensiklopedia secara eager.
  - `public/_headers` (ikut tersalin ke `dist/_headers`) mengatur cache Cloudflare Pages:
    `/static/*` → `public, max-age=31536000, immutable`; `/assets/*` → `public, max-age=0,
    must-revalidate`. `scripts/seo.test.mjs` menjaga aturan ini (total 15 test skrip). `_headers`
    tidak berlaku di `vite preview`/dev server, hanya di Cloudflare Pages.
  - `AudioPlayer` kini memeriksa `readyState`/`duration` saat mount dan memakai listener native
    `loadedmetadata`/`error`; ini memperbaiki status yang tertahan "Memeriksa audio…" saat audio
    datang dari cache setelah rute dilazy-load.
  - `dist/html` per rute tetap datar (`dist/<rute>.html`) dan `inject-head` menyalin `index.html`
    yang kini hanya 0,96 kB dengan tag `<script>`/`<link>` ke `/static/...`. Jangan menaruh aset
    ber-hash di `assetsDir` bernama `assets` karena akan bertabrakan dengan `public/assets/`.
  - Ukuran: sebelum `dist/index.html` 699,03 kB / 153,09 kB gzip. Sesudah: `index.html` 0,96 kB;
    `static/index-*.js` 434,19 kB / 76,76 kB gzip; `static/vendor-*.js` 192,35 kB / 60,29 kB gzip;
    `static/index-*.css` 29,88 kB / 6,16 kB gzip; muat awal Beranda ± 656 kB mentah / 143,2 kB
    gzip (turun ± 10 kB gzip), chunk rute lain 1,41–13,91 kB dan di-cache `immutable`.
  - Pemeriksaan lolos: lint, typecheck, `test:scripts` 15 test, `npm test` (15 skrip + 27
    Playwright), `check:audio` ketat, `npm run build`, `npm audit` 0; smoke test manual `dist/`
    statis (`/`, `/dino/triceratops`, `/kuis`, `/kredit`, audio detail, `404.html`) lolos.
  - Catatan: `docs/PLAN.md` Tahap 2 butir 1 sudah dicentang; butir Tahap 2 lain (header
    keamanan/CSP, aksesibilitas lanjutan, PWA opsional) belum dikerjakan. Pemindahan data per entri
    ke JSON terpisah belum dievaluasi.
- **Rencana berikutnya (urutan di `docs/PLAN.md`):** Tahap 3 berikutnya adalah lafal gaya
  Indonesia → kuis v2 → narasi (`/untuk-guru` ditunda) → sisa Tahap 2 (CSP/header keamanan,
  aksesibilitas lanjutan; PWA opsional menunggu kebutuhan nyata) → Tahap 4 (Pengukuran,
  kompatibilitas & perawatan, termasuk Firefox/WebKit; pengukuran awal di desktop) → hosting
  subpath opsional.
- **Keputusan 2027-01-02:** audiens utama tetap anak (orang tua/guru mengikuti); keamanan/CSP
  boleh menyusul setelah Tahap 3 selama tetap situs statis tanpa akun, input pengguna tidak
  dipercaya, atau skrip pihak ketiga; `/untuk-guru` tetap ditunda.
- **Status sebelumnya (2026-12-31): Tahap 1 “Quick wins” dari `docs/PLAN.md` selesai dikerjakan dan
  sudah di-commit `d178878`** (setelah commit `7b40f5e` yang menyelesaikan Opsi 7). Ringkasnya:
  - Keputusan produksi: URL `https://dino.kaderjenengan.xyz`, hosting **Cloudflare Pages dari
    GitHub** di root subdomain (bukan subpath); belum ada kanal kontak publik, jadi halaman Kredit
    memakai teks umum tanpa tautan kontak.
  - `src/lib/router.tsx`: router History API dengan `pushState`/`popstate`; `Link` merender path
    bersih; tautan hash lama (`/#/dino/...`) dialihkan di klien dengan `replaceState`; path
    dinormalisasi tanpa garis miring akhir. `src/App.tsx` menambah `Seo` + halaman `NotFound`.
  - `index.html` memasang `<base href="/">` agar URL aset relatif dari manifest tetap benar di
    rute bersarang (`/dino/:id`); jangan hapus tanpa mengganti semua URL aset menjadi absolut.
  - `src/lib/site.ts` + `src/lib/meta.ts` menjadi satu sumber meta: canonical, OG/Twitter, gambar
    OG per halaman, JSON-LD (`WebSite` beranda, `Article` + `BreadcrumbList` detail, `Quiz` hanya
    `/kuis`, `WebPage` untuk halaman statis), serta ringkasan `<noscript>`. `Seo` menerapkan meta
    yang sama saat navigasi SPA.
  - `scripts/build-og.mjs` menghasilkan 122 kartu JPEG 1200×630 (117 detail + 5 halaman statis) di
    `public/assets/og/` dan `apple-touch-icon.png`; `scripts/build-seo.mjs` menulis
    `public/sitemap.xml` (122 URL, tanpa `/favorit`/`404`) + `public/robots.txt`;
    `scripts/inject-head.mjs` menulis HTML statis untuk 123 rute nyata (6 halaman + 117 detail)
    sebagai berkas datar `dist/<rute>.html` (mis. `dist/dino/triceratops.html`, tanpa garis miring
    akhir agar cocok dengan URL kanonik di Cloudflare Pages) dan `dist/404.html` dengan `<head>`
    terisi + `<noscript>`. `favicon.svg`, `site.webmanifest`, dan berkas OG sudah di-commit.
  - Urutan `npm run build`: `build-og --jika-perlu` → `build-seo` → `vite build` → `inject-head`.
    `npm run build:og` memaksa regenerasi 122 kartu; generator OG membutuhkan Chromium Playwright.
  - Hero memakai panel `bg-cream-50` + teks aksen `text-sun-700` (kontras terukur ≥ 4,5:1);
    header mobile `h-16` (64 px) dengan tombol hamburger 44×44, `aria-expanded`/`aria-controls`/
    `aria-label`, drawer dengan fokus terperangkap, `Esc`, klik luar, dan fokus kembali ke tombol.
  - Copy: “dengarkan cerita imajinatifnya” → “baca cerita imajinatifnya”; instruksi developer di
    Kredit diganti teks umum; footer menampilkan “Konten diperbarui 31 Desember 2026”.
  - Test: `scripts/seo.test.mjs` menambah 3 test (total **14 test skrip**); `tests/app.spec.ts`
    menambah 4 test (router/redirect hash, meta+JSON-LD, header mobile, hero/copy/footer; total
    **27 Playwright**).
  - Pemeriksaan terakhir: lint, typecheck, `test:scripts` 14 test, `npm test` (14 skrip + 27
    Playwright), `check:audio` ketat, build **699,03 kB / 153,09 kB gzip**; `npm audit` kini
    0 kerentanan setelah `npm audit fix` (minimatch 11.0.31, `@isaacs/nonrecursive-glob-match`
    1.1.14; perubahan `package-lock.json` sudah di-commit). Semua perubahan Tahap 1
    sudah di-commit `d178878`.
- **Status sebelumnya (2026-12-31): Opsi 7 bagian 7.1–7.5 + metadata 10 audio di-commit
  `7b40f5e`.** Field audio opsional (`fallbackUrl`, `durasi`, `alasan`, `sitasi`, `slot`, `varian`),
  `resolveAudio()` deterministik lewat `getAssets()`, normalisasi katalog di
  `build-manifest.mjs`, `AudioPlayer` dengan `<source>` fallback bersyarat, `check-audio.mjs`
  mode ketat, serta metadata `alasan`/`sitasi` untuk 10 audio lama. Test saat itu: 11 skrip + 23
  Playwright; build 687,17 kB / 149,39 kB gzip.
- **Status sebelumnya (2026-12-29):** footer dedikasi di-commit `35f66ce`; naskah cerita fiksi
  Revisi 2 (117 cerita) diterapkan ke `src/data/`, `docs/peningkatan/cerita-baru.md` disinkronkan,
  validasi di `scripts/cerita.test.mjs`, dan semuanya di-commit `08ede4a`. Kredit sumber audio di
  pemutar tetap seperti commit `9ed930b`. `docs/peningkatan/` berisi `sitasi.json`,
  `cerita-baru.md`, dan `catatan-fact-check.md`; `cerita-baru.json` dan `check-cerita.mjs`
  sementara sudah dihapus setelah integrasi.
- **Opsi 6 (5 rekonstruksi bertanda kurang akurat/usang) selesai dikerjakan 2026-12-29.** Rincian
  di bagian "Opsi 6 — 2026-12-29". Ringkasnya:
  - `sinosauropteryx` diganti dengan `File:Sinosauropteryx color pattern (feathers).JPG` karya Conty
    (CC BY 3.0; pola warna berdasarkan Zhang dkk. 2010 dan Smithwick dkk. 2017);
    `saturnalia` diganti dengan `File:Saturnalia tupiniquim.jpg` karya CaetaMS (CC BY-SA 4.0).
    Keduanya tanpa flag inaccurate di Commons dan kredit manifest sudah diperbarui.
  - `lufengosaurus`, `minmi`, dan `chasmosaurus` dipertahankan karena tidak ada pengganti layak di
    Commons; `catatan` peringatannya diperjelas sesuai alasan flag (bentuk kepala/cakar tangan
    Lufengosaurus, sisa terfragmentasi/Kunbarrasaurus pada Minmi, ornamen frill Chasmosaurus).
  - Berkas `public/assets/dinosaurs/rekonstruksi/sinosauropteryx.webp` (24.886 byte) dan
    `saturnalia.webp` (14.118 byte) diganti; test Playwright baru memastikan kredit baru tampil
    tanpa peringatan usang (total 19 test).
  - Pemeriksaan lolos: lint, typecheck, `test:scripts` 5 test, `npm test` (5 skrip + 19 Playwright),
    build 617,59 kB / 134,51 kB gzip, `npm audit` 0. `manifest.json` 291.416 byte; `verify.txt`
    tanpa `<<` dengan 7 `catatan:`. `docs/ASET_YANG_PERLU_DIGANTI.md` tanggalnya kini 2026-12-29.

- **Status per 2026-12-27: Opsi 1 (verifikasi fakta/gambar) dan Opsi 3 (audio CC0) selesai
  di-commit `b9d7f12`**
  ("Selesaikan Opsi 1 dan 3: verifikasi data serta audio efek suara CC0"); status dokumentasi ini
  di-commit terpisah setelahnya. Rincian di bagian "Opsi 1 dan 3 — 2026-12-27". Ringkasnya:
  - 117 artikel Wikipedia dan 224 sumber gambar Commons diperiksa langsung; semua lisensi gambar
    tetap terbuka. Diperbaiki: `wiki` Miragaia/Tawa/Saturnalia, `ilmiah` Ornithomimus
    (`edmontonicus`), gambar Miragaia (foto fosil CC BY-SA 3.0 Ghedoghedo), umur
    Dilophosaurus/Shunosaurus, ukuran Lesothosaurus ±1–2 m, arti Massospondylus. Tawa dan
    Saturnalia kini placeholder jujur (tidak ada foto fosil layak) → 8 placeholder gambar utama.
  - Audio: 10 efek suara generik CC0 dari Freesound (total 2.082.914 byte) di
    `public/assets/audio/<slug>.mp3`, dipetakan lewat `scripts/audio-catalog.json` (kelompok + 30
    override `khusus`). Semua 117 entri berstatus `tersedia` memakai 10 berkas bersama; 117
    placeholder audio kosong lama dihapus. Label seragam: "Efek suara rekaan — bukan rekaman asli
    hewan purba."
  - `parseEntries` kini membaca `kelompok`; `build-manifest.mjs` mendukung katalog audio bersama;
    `Credits.tsx` menampilkan tabel kredit audio per sumber; `tests/app.spec.ts` memeriksa pemutar
    audio rekaan dan halaman kredit.
  - Pemeriksaan lolos: lint, typecheck, `test:scripts` 5 test, `npm test` (5 skrip + 18 Playwright),
    build 617,69 kB / 134,51 kB gzip, `npm audit` 0. `scripts/out/verify.txt` tanpa `<<`, 7
    `catatan:`. `manifest.json` 291.527 byte. Belum diuji Firefox/WebKit.

- Status sebelumnya per 2026-12-20: commit Fase 4: "Selesaikan Fase 4: tindak lanjut audit kedua"
  (working tree bersih saat itu). Commit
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

## Opsi 6 — 2026-12-29

- Lima rekonstruksi yang ditandai Commons kurang akurat/usang ditinjau ulang lewat halaman Commons:
  - `sinosauropteryx`: pengganti `File:Sinosauropteryx color pattern (feathers).JPG` (Conty, CC BY
    3.0, 800×412 WebP 24.886 byte); sumber lama `File:Sinosauropteryx mmartyniuk solosml.png`
    ditandai tidak akurat. Alt/kredit/lisensi manifest diperbarui; `catatan` dihapus.
  - `saturnalia`: pengganti `File:Saturnalia tupiniquim.jpg` (CaetaMS, CC BY-SA 4.0, 800×510 WebP
    14.118 byte); sumber lama `File:Saturnalia2.jpg` ditandai tidak akurat. Alt/kredit/lisensi
    manifest diperbarui; `catatan` dihapus.
  - `lufengosaurus`: tetap `File:Lufengosaurus sketch2.jpg`; catatan kini menyebut bentuk kepala
    keliru dan cakar tangan terlalu banyak. Tidak ada rekonstruksi lebih baik di Commons.
  - `minmi`: tetap `File:Minmi paravertebra dinosauria.png`; catatan menyebut sisa terfragmentasi
    dan gambar terutama didasarkan pada Kunbarrasaurus. Teks tetap memuat frasa yang dicari test.
  - `chasmosaurus`: tetap `File:Chasmosaurus BW.jpg`; catatan menyebut hiasan frill tidak sesuai
    dengan spesimen Chasmosaurus mana pun. Alternatif (sketsa PD, diagram skeletal, foto model)
    dinilai belum layak.
- Test `detail: rekonstruksi pengganti memakai kredit baru tanpa peringatan usang` ditambahkan di
  `tests/app.spec.ts`; total Playwright 19 test.
- Pemeriksaan: `npm run lint`, `npm run typecheck`, `npm run test:scripts` (5 test), `npm test`
  (5 skrip + 19 Playwright), `npm run build` (617,59 kB / 134,51 kB gzip), `npm audit` (0).
- Konversi WebP memakai `ffmpeg` (`libwebp`, q78, lebar maks. 800 px) karena ImageMagick tidak
  terpasang di mesin ini. `node scripts/build-manifest.mjs` dijalankan dan mempertahankan metadata
  rekonstruksi yang diedit manual.

## Opsi 1 dan 3 — 2026-12-27 (commit `b9d7f12`)

- **Opsi 1 — verifikasi fakta, lafal, ukuran, subjek gambar, dan lisensi:**
  - Cache `scripts/out/audit/` (`fix-cache.json`, `full-wiki.json`, `freesound-probe.json`,
    `pbdb-report.json`, `refined.json`, `nhm.json`; diabaikan Git) dipakai untuk memeriksa 117
    artikel Wikipedia, 224 halaman Commons, PBDB, NHM, dan Freesound. Semua sumber gambar berlisensi
    terbuka (0 masalah lisensi/`pageUrl`/author).
  - `scripts/out/found.json` lokal diperbarui: `wikiTitle`/`extract` Miragaia (`Miragaia
    longicollum`), Tawa (`Tawa hallae`), Saturnalia (`Saturnalia tupiniquim`); gambar Miragaia
    menjadi foto fosil; `image: null` untuk Tawa dan Saturnalia.
  - Data: `dilophosaurus` `mya: [196, 186]` + `ragu`; `shunosaurus` `mya: [161, 157]` + `ragu`;
    `lesothosaurus` ukuran `Panjang ±1–2 m (perkiraan)` + `ragu` (NHM 1 m); `massospondylus` arti
    `"tulang belakang yang lebih panjang"`; `miragaia` `wiki` + `ragu` sinonim junior Dacentrurus;
    `tawa`, `saturnalia` `wiki` ditambah; `ornithomimus` `ilmiah` `Ornithomimus edmontonicus`.
  - Aset: `public/assets/dinosaurs/miragaia.webp` diganti foto
    `File:Miragaia longicollum (fossil).jpg` (CC BY-SA 3.0, Ghedoghedo), WebP 800×444, 42.226 byte;
    `tawa.webp` dan `saturnalia.webp` dikosongkan (0 byte). Placeholder gambar utama menjadi 8:
    `cetiosaurus`, `shunosaurus`, `archaeopteryx`, `anchiornis`, `minmi`, `leaellynasaura`, `tawa`,
    `saturnalia`.
  - Verifikasi PBDB memakai field `fea`/`lla` (bukan `firstapp_max_ma`): 0 missing/error, tetap 7
    selisih terdokumentasi (`tuojiangosaurus`, `microraptor`, `minmi`, `leaellynasaura`,
    `dreadnoughtus`, `amargasaurus`, `gigantoraptor`). Ejaan `Mosasaurus hoffmannii` dipertahankan
    (Wikipedia memakai `hoffmanni`; tidak diubah tanpa bukti typo).
- **Opsi 3 — audio berlisensi terbuka:**
  - 10 MP3 efek suara generik CC0 Freesound diunduh ke `public/assets/audio/`: `theropod-roar`,
    `theropod-snarl`, `raptor-growl`, `bird-chirp`, `sauropod-call`, `herbivore-call`,
    `stegosaur-call`, `pterosaur-call`, `marine-roar`, `synapsid-call` (total 2.082.914 byte).
  - `scripts/audio-catalog.json` memuat `suara` (URL, label, transkrip, sumber CC0), `kelompok`
    (pemetaan kategori → slug), dan `khusus` (30 override per ID). Label seluruh audio:
    `Efek suara rekaan — bukan rekaman asli hewan purba.`
  - `scripts/build-manifest.mjs`: `katalogAudio(d)` memetakan tiap entri ke slug katalog; override
    manual per-ID (`assets/audio/<id>.mp3`, > 1000 byte, ber-`source`) tetap didukung; entri tanpa
    pemetaan/manual mendapat placeholder kosong. 117 placeholder audio kosong lama dihapus.
    `scripts/out/verify.txt`/`docs/ASET_YANG_PERLU_DIGANTI.md` kini melaporkan audio 117/0.
  - `src/lib/manifest.ts` mengekspor `AudioSource`; `src/pages/Credits.tsx` menampilkan tabel kredit
    audio per sumber (10 baris) + penjelasan efek rekaan; `build-manifest.mjs` menambah Freesound ke
    `umum`.
  - `scripts/lib/parse-data.mjs` kini membaca field `kelompok`; test parser/build-manifest
    diperbarui (katalog audio bersama, tanpa placeholder per entri). Total `test:scripts` 5 test,
    Playwright 18 test.
  - Ukuran: `src/data/manifest.json` 247.595 → 291.527 byte (+43.932, metadata audio);
    `dist/index.html` 576,05 → 617,69 kB; gzip 132,43 → 134,51 kB.
- **Jebakan baru:** `fetch-assets.mjs` tetap tidak mengurus audio; menambah audio gunakan
  `scripts/audio-catalog.json` (atau override manual per-ID) lalu jalankan `build-manifest.mjs`.
  `build-manifest.mjs` tetap membutuhkan `scripts/out/found.json`; tanpa cache itu hentikan dengan
  petunjuk. Docs `ASET_YANG_PERLU_DIGANTI.md` sekarang menyebut audio sebagai efek rekaan CC0.

## Opsi B — 2026-12-20 (commit `7af1af7`, working tree bersih saat itu)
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

- `docs/PLAN.md` — rencana per item beserta checkbox/status (Fase 1–4), Opsi 7, dan usulan
  peningkatan. **Baca ini sebelum mulai.**
- `docs/AUDIT.md` — laporan audit awal (Temuan 1–11); status tindak lanjut Fase 1–4 ada di bagian
  atas.
- `docs/ASET_YANG_PERLU_DIGANTI.md` — dibuat otomatis oleh `build-manifest.mjs`.
- `docs/peningkatan/sitasi.json` — registri sitasi audio (empat sumber terverifikasi Crossref dan
  satu abstrak belum terverifikasi).
- `docs/peningkatan/cerita-baru.md` — naskah 117 cerita fiksi Revisi 2 (versi baca; sumber di
  aplikasi adalah field `cerita` di `src/data/`).
- `docs/peningkatan/catatan-fact-check.md` — catatan fact-check cerita, sumber, dan aturan
  pelunakan yang kini dijaga `scripts/cerita.test.mjs`.
- `README.md` — gambaran aplikasi, cara menjalankan, dan struktur proyek.

## Perintah

Jalankan dari akar repositori:

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run check:audio      # QA katalog + manifest audio (mode ketat)
npm run test:scripts     # test parser, build-manifest, cerita, check-audio & meta/SEO (node --test)
npm test                 # test skrip + Playwright; butuh `npx playwright install chromium` sekali
npm run build            # OG/sitemap/robots -> vite build (static/ ber-hash) -> HTML statis per rute + 404
npm run build:og         # paksa buat ulang 122 kartu OG + apple-touch-icon (butuh Chromium)
npm run build:responsive # buat/perbarui varian gambar 480 px (butuh ffmpeg dengan libwebp)
npm run preview          # menyajikan hasil build
node scripts/build-manifest.mjs
node scripts/fetch-assets.mjs   # hanya bila perlu riset aset; butuh jaringan + ImageMagick
```

- `npm test` menjalankan `test:scripts` lalu dev server Vite di port `4173` untuk Playwright (lihat
  `playwright.config.ts`).
- Node yang dipakai saat pengembangan: v24.11.1 (butuh `fetch` dan ESM).
- `npm run build:responsive` membuat `<id>-480.webp` untuk gambar berlebar >480 px memakai ffmpeg
  `libwebp` (q78, lebar 480). Berkas varian ikut di-commit; jalankan hanya setelah mengganti atau
  menambah gambar, lalu jalankan `node scripts/build-manifest.mjs`.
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
  `id:`; field `nama`, `ilmiah`, `wiki`, `kelompok`, `mya`, `ukuran`, dan `ragu` boleh ditulis di
  baris terpisah. Tambah test di `scripts/parse-data.test.mjs` bila mengubah aturan parser.
- Jangan menghapus atau mengosongkan `ragu` hanya untuk menghilangkan `<<`. Jika selisih PBDB nyata,
  jelaskan perbedaannya di `ragu` (sebut "PBDB") agar tercatat sebagai `catatan:`.
- Keputusan Fase 1 yang perlu dipertahankan: `argentinosaurus` memakai `mya: [110, 106]` karena
  Wikipedia terbaru (studi 2026) menempatkan Formasi Huincul pada tahap Albian, sejalan dengan PBDB;
  perkiraan lama 96–92 dan NHM sekitar 90 juta tahun lalu sudah dicatat di `ragu`. `suchomimus`
  memakai `[121, 100]` mengikuti rentang PBDB dengan catatan Wikipedia sekitar 112 juta tahun lalu.
  `minmi` wajib memakai `wiki: "Minmi paravertebra"` (bukan `"Minmi"` yang halaman musisi).
- Kode dan dependensi mati (`src/utils/cn.ts`, helper `navigate` lama, `clsx`, `tailwind-merge`)
  sudah dihapus pada Fase 2; jangan memasukkannya lagi. Router History API di
  `src/lib/router.tsx` memakai fungsi privat `navigate` internal, bukan helper lama itu.
- Tahap 1 sudah ada di kode dan sudah di-commit `d178878`: jangan menghapus `<base href="/">` di
  `index.html` (aset manifest relatif butuh itu di `/dino/:id`), dan jangan menulis ulang
  `dist/**/*.html` sebelum `vite build` — `scripts/inject-head.mjs` harus berjalan sesudah
  build. `public/assets/og/` (122 JPEG), `sitemap.xml`, `robots.txt`, `favicon.svg`,
  `site.webmanifest`, dan `apple-touch-icon.png` ikut dilacak Git; bila menambah entri, jalankan
  `npm run build` (kartu OG yang hilang dibuat ulang; butuh Chromium). Sumber meta ada di
  `src/lib/meta.ts` + `src/lib/site.ts`; canonical memakai URL `https://dino.kaderjenengan.xyz`
  (Cloudflare Pages, root subdomain). Belum ada kanal kontak publik; halaman Kredit memakai teks
  umum tanpa tautan kontak.
- Tahap 2 butir 3 (sudah di-commit 2027-01-02): setiap gambar tersedia punya varian 480 px
  (`<id>-480.webp`) yang dibuat `node scripts/build-responsive-images.mjs` (butuh ffmpeg
  `libwebp`). Setelah mengganti/menambah gambar, jalankan skrip itu lalu
  `node scripts/build-manifest.mjs`; `scripts/responsif.test.mjs` menjaga dimensi dan keberadaan
  varian. `DinoImage` membentuk `srcset` hanya jika `src480` ada di manifest; jangan mengisi
  `src480` manual tanpa berkas nyata.
- Tahap 3 Opsi 4 (dikerjakan 2027-01-02, sudah di-commit): jangan mengembalikan placeholder untuk
  `cetiosaurus`, `shunosaurus`, `archaeopteryx`, `anchiornis`, `minmi`, atau `leaellynasaura`.
  `minmi` dan `leaellynasaura` sengaja memakai `image.catatan` karena fotonya hanya sebagian fosil;
  `build-manifest.mjs` mempertahankan `catatan` itu dan test-nya ada di
  `scripts/build-manifest.test.mjs`. `tawa` dan `saturnalia` tetap placeholder jujur (belum ada foto
  fosil layak di Commons); jangan mengisinya dengan rekonstruksi/gambar kerangka yang sudah ada
  sebagai `image` ber-`jenis: "fosil"`. Semua gambar pengganti sudah punya varian 480 px; vendor
  ffmpeg `libwebp` q78 dengan lebar maksimal 800 px seperti gambar lain.
- Tahap 2 butir 2 (sudah di-commit `102188d` 2027-01-02): `--font-sans` sengaja memakai tumpukan font
  sistem tanpa webfont; jangan menaruh kembali "Nunito" atau nama font lain di token tanpa berkas
  WOFF2 + `@font-face` (`font-display: swap`) yang benar.
- Tahap 2 butir 1 (sudah di-commit `57213e1`): jangan memasang kembali
  `vite-plugin-singlefile`; aset hasil Vite harus tetap di `dist/static/` (`assetsDir: "static"`)
  agar tidak bertabrakan dengan `public/assets/` yang berisi gambar/audio/OG. `public/_headers`
  adalah konfigurasi Cloudflare Pages (tidak aktif di dev/`vite preview`); `/static/*` boleh
  `immutable`, `/assets/*` tidak. Jangan mengubah nama berkas di `public/assets/` menjadi
  ber-hash tanpa memperbarui manifest dan aturan cache. Rute lazy ada di `src/App.tsx`;
  `src/lib/filters.ts` harus tetap terpisah dari halaman agar App tidak eager menarik
  Ensiklopedia. Smoke test `dist/` statis tidak otomatis di `npm test` (Playwright memakai dev
  server); ulangi bila mengubah konfigurasi build/inject-head.
- Field manifest yang tidak dipakai UI sudah dihapus pada Fase 3 (`id`, `nama`, `verifikasi`,
  `modified`, `credit`, `description`) dan Fase 4 (`image.modification`, `image.needsReplacement`,
  `audio.path`, `audio.needsReplacement`). Jangan menuliskannya lagi di `build-manifest.mjs`; field
  asalnya tetap dibaca dari `found.json` untuk membentuk `alt` dan laporan. Alias `@` dan
  `scripts/check-nhm.mjs` sudah dihapus pada Fase 4; jangan dikembalikan.
- Jangan mengembalikan rekonstruksi lama untuk `sinosauropteryx` dan `saturnalia` (keduanya ditandai
  tidak akurat di Commons); `lufengosaurus`, `minmi`, dan `chasmosaurus` masih memakai gambar
  ber-flag dengan `catatan` yang sudah diperjelas sampai ada pengganti layak.
- Cerita fiksi Revisi 2 sudah diterapkan ke seluruh 117 entri; jangan mengembalikan naskah lama
  (mis. Brachiosaurus "tidur berdiri", Megalosaurus "mengaum", atau Triceratops "berubah warna").
  `scripts/cerita.test.mjs` menjaga panjang, format, status non-dinosaurus, frasa terlarang, dan
  pelunakan klaim keras/superlatif; jalankan lewat `npm run test:scripts`. Naskah baca ada di
  `docs/peningkatan/cerita-baru.md`; `cerita-baru.json` dan `check-cerita.mjs` sementara sudah
  dihapus setelah integrasi.
- `docs/peningkatan/` hanya berisi `sitasi.json`, `cerita-baru.md`, dan `catatan-fact-check.md`;
  jangan membuat ulang `build.py`, CSV slot/mapping, `old-audio.json`, atau rencana 33 slot tanpa
  permintaan. Opsi 7 di `PLAN.md` adalah satu-satunya rencana audio yang disetujui untuk dikerjakan;
  jangan menambah aset audio baru, mengganti pemetaan 117 entri, atau menampilkan angka 30 Hz
  Diegert & Williamson (1998) sebagai fakta publik tanpa keputusan eksplisit.
- Opsi 7.1–7.4 sudah ada di kode: field audio opsional (`fallbackUrl`, `durasi`, `alasan`, `sitasi`,
  `slot`, `varian`), normalisasi katalog (`file`/`url`, `fallback`, `kelompok` string/array), dan
  `resolveAudio()` deterministik lewat `getAssets()`. Jangan mengisi `sitasi`/`alasan` karangan;
  `build-manifest.mjs` menolak id sitasi tak dikenal dan `pola_terlarang`. 10 entri katalog lama
  sudah memiliki `sitasi`/`alasan` (2026-12-31); `scripts/check-audio.mjs`/7.5 sudah ada dan
  `npm run check:audio` berjalan ketat. Jangan menambah entri audio tanpa `source` lengkap,
  `alasan`, dan `sitasi` yang lolos pemeriksaan itu.
- Jangan commit perubahan kecuali diminta secara eksplisit.

## Alur untuk sesi berikutnya

1. Semua item `docs/PLAN.md` (Fase 1–4), Opsi B, serta Opsi 1 dan 3 sudah selesai dan di-commit
   (`b9d7f12`; status dokumentasi diperbarui setelahnya). Opsi 6 selesai dikerjakan 2026-12-29,
   kredit audio di pemutar selesai di commit `9ed930b`, footer dedikasi di commit `35f66ce`, dan
   cerita fiksi Revisi 2 di-commit `08ede4a`. Opsi 7 bagian 7.1–7.5 dan metadata 10 audio lama
   di-commit `7b40f5e`. **Tahap 1 “Quick wins” sudah dikerjakan 2026-12-31 dan di-commit
   `d178878`** (lihat `PLAN.md`). **Tahap 2 butir 1 (pisahkan bundle & atur cache) selesai
   2027-01-02 dan sudah di-commit `57213e1`** (lihat `PLAN.md` dan bagian status di atas).
   **Tahap 2 butir 2 (font) selesai 2027-01-02 dan sudah di-commit `102188d`. Tahap 2 butir 3
   (gambar responsif) selesai 2027-01-02 dan sudah di-commit. Tahap 3 Opsi 4 (6 gambar utama
   placeholder diganti foto fosil; `tawa`/`saturnalia` tetap placeholder jujur) selesai
   dikerjakan 2027-01-02 dan sudah di-commit.** Setelah itu: lanjut Tahap 3 (lafal → kuis v2 →
   narasi; `/untuk-guru` ditunda), lalu sisa Tahap 2 (CSP/header keamanan, aksesibilitas
   lanjutan; PWA opsional menunggu kebutuhan nyata), Tahap 4 (pengukuran awal di desktop), lalu
   hosting subpath opsional. Berkas HTML per rute
   kini datar (`dist/<rute>.html`) agar URL tanpa
   garis miring akhir tidak dialihkan 308 oleh Cloudflare Pages; `vite preview` masih memakai
   fallback SPA untuk path tanpa ekstensi (bukan perilaku produksi), jadi verifikasi head statis
   lewat `dist/<rute>.html` atau hosting sebenarnya.
2. Perbarui checkbox dan baris status di `docs/PLAN.md` serta status di `docs/AUDIT.md` bila
   mengerjakan hal baru.
3. Jalankan pemeriksaan: `npm run lint`, `npm run typecheck`, `npm run test:scripts`, `npm test`,
   `npm run build`, `npm audit`.
4. Bila mengubah `mya`/data atau `build-manifest.mjs`, jalankan `node scripts/build-manifest.mjs`
   dan pastikan `scripts/out/verify.txt` tidak memuat `<<` yang tidak dijelaskan.
5. Commit hanya bila diminta.
