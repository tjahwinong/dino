# Rencana Perbaikan — Hasil Audit

Acuan: `AUDIT.md` (temuan 1–11) dan audit kedua (12 temuan, Fase 4). Urutan pengerjaan mengikuti
prioritas: benar → aman → teruji → cepat → ramping. Setiap fase diakhiri dengan pemeriksaan dan satu
commit terpisah (bila diminta).

**Status (2027-01-02):** Tahap 1 selesai dikerjakan dan di-commit `d178878`; pembaruan status
dokumentasi + `npm audit fix` di-commit `53cf89f`; Tahap 2 butir 1 (pisahkan bundle dan atur
cache) sudah di-commit `57213e1` (`vite-plugin-singlefile` dilepas, aset ber-hash di
`dist/static/`, rute selain Beranda dimuat `React.lazy`, `public/_headers` mengatur cache
Cloudflare Pages, race `loadedmetadata` di `AudioPlayer` diperbaiki). Tahap 2 butir 2 (font) sudah
di-commit `102188d`: token `--font-sans` tidak lagi menyebut "Nunito" yang tidak pernah dimuat;
aplikasi memakai tumpukan font sistem (`ui-rounded`, `Segoe UI`, `system-ui`, dst.) tanpa webfont
tambahan. **Tahap 2 butir 3 (gambar responsif) selesai dikerjakan dan sudah di-commit:** 220
varian WebP 480 px di samping berkas asli, `width`/`height` + `src480` di manifest,
`srcset`/`sizes`/`loading="lazy"` di `DinoImage`. **Tahap 3 Opsi 4 selesai dikerjakan 2027-01-02
dan sudah di-commit:** enam gambar utama placeholder diganti foto fosil/kerangka (gambar utama
tersedia 115/117; `tawa` dan `saturnalia` tetap placeholder jujur), dengan `image.catatan` untuk
foto yang hanya sebagian fosil. Rincian di bawah dan di `AGENTS.md`.

**Status sebelumnya (2026-12-31):** Fase 1 (temuan 1–3) selesai di commit `7d68785`; Fase 2 (temuan 4–9)
selesai di commit `6435b5a`; Fase 3 (temuan 10–11) selesai di commit `5284315`; Fase 4 (tindak
lanjut audit kedua, 12 temuan) selesai di commit `7837218`; Opsi B (foto fosil + rekonstruksi
artistik) selesai di commit `7af1af7`. Opsi 1 (verifikasi fakta/gambar) dan Opsi 3 (audio CC0)
selesai dikerjakan dan di-commit 2026-12-27 di `b9d7f12`. Opsi 6 (5 rekonstruksi bertanda kurang
akurat/usang) selesai dikerjakan 2026-12-29. Footer dedikasi di-commit di `35f66ce`; cerita
fiksi Revisi 2 (117 cerita) sudah diterapkan, divalidasi `scripts/cerita.test.mjs`, dan di-commit
di `08ede4a`. **Opsi 7 bagian 7.1–7.5 (skema audio opsional, normalisasi katalog, resolusi varian
deterministik, fallback, alasan, test, dan QA audio) selesai dikerjakan 2026-12-31 dan belum
di-commit**; metadata 10 audio lama sudah dilengkapi (`alasan` + `sitasi`). Pemeriksaan terakhir
lolos: `npm run lint`, `npm run typecheck`, `npm run test:scripts` (11 test), `npm test` (11 test
skrip + 23 test Playwright), `npm run check:audio`, `npm run build` (687,17 kB / 149,39 kB gzip),
`scripts/out/verify.txt` tanpa `<<` (7 `catatan:`); `npm audit` kini melaporkan 1 kerentanan
moderat `minimatch` (bawaan dependensi, belum diperbaiki). Ringkasan lanjutan ada di `AGENTS.md`.

**Rencana berikutnya:** Lanjut Tahap 3 (lafal gaya Indonesia → kuis v2 → narasi; Opsi 4 sudah
selesai 2027-01-02 dan `/untuk-guru` ditunda) → sisa Tahap 2 (header keamanan/CSP, aksesibilitas
lanjutan; PWA opsional menunggu kebutuhan nyata) → Tahap 4 (Pengukuran, kompatibilitas &
perawatan, termasuk Firefox/WebKit), lalu hosting subpath opsional. Rincian Opsi 7 di bagian
"Opsi 7 — Infrastruktur audio aman" di bawah.

**Keputusan 2027-01-02:** audiens utama tetap anak; orang tua/guru mengikuti alur yang ada dan
`/untuk-guru` tetap ditunda. Tahap 3 dikerjakan lebih dulu, sedangkan header keamanan/CSP dan
aksesibilitas lanjutan menyusul setelahnya (risiko keamanan rendah selama situs statis tanpa
akun, input pengguna yang dipercaya, atau skrip pihak ketiga). Pengukuran Tahap 4 dimulai di
desktop; pengukuran mobile menyusul.

## Fase 1 — Harus diperbaiki (wajib lebih dulu)

### [x] 1. Lindungi akses `sessionStorage` (Temuan 1)

- **Berkas:** `src/pages/Timeline.tsx`, `src/pages/Home.tsx`
- **Langkah:**
  1. Di `Timeline.tsx`, bungkus `sessionStorage.getItem` dan `removeItem` di `initial()` dengan
     `try/catch`; jika error, kembalikan `"jura"`.
  2. Di `Home.tsx`, bungkus `sessionStorage.setItem(...)` pada `onClick` kartu periode dengan
     `try/catch` kosong (navigasi tetap jalan).
- **Uji:** Tambah test Playwright:
  - uji alur Beranda → klik kartu "Trias" → Garis Waktu menampilkan "Periode Trias";
  - `page.addInitScript` yang membuat akses `window.sessionStorage` melempar `SecurityError`, lalu
    buka `#/garis-waktu` → halaman tetap tampil dengan "Periode Jura" dan tidak ada `pageerror`.
- **Selesai bila:** kedua test lolos dan perilaku normal tidak berubah.
- **Status:** Selesai. Guard `try/catch` ditambahkan di `Timeline.tsx` dan `Home.tsx`; test alur
  kartu periode dan test `sessionStorage` diblokir ditambahkan di `tests/app.spec.ts` dan lolos.

### [x] 2. Unikkan pilihan jawaban arti nama di kuis (Temuan 2)

- **Berkas:** `src/pages/Quiz.tsx`
- **Langkah:**
  1. Ubah pemilihan pengecoh menjadi
     `dArti.filter((x) => x.id !== d.id && x.arti !== d.arti)`.
  2. Tambahkan pengaman kecil: bila teks opsi kembar karena sebab lain, buang duplikat sebelum
     diacak (atau cukup pastikan tiga pengecoh unik dengan `Set`).
- **Uji:** Ekspor `buildRound` (atau pindahkan ke `src/lib/quiz.ts` bila lebih rapi) lalu tambah
  test yang memaksa kasus `kentrosaurus`/`spinosaurus`/`styracosaurus`: semua teks opsi dalam satu
  soal harus unik dan indeks `benar` menunjuk teks yang benar.
- **Selesai bila:** tidak ada dua tombol dengan teks sama pada satu soal dan test kasus bentrok
  arti lolos.
- **Status:** Selesai. `buildRound` diekspor, pengecoh disaring dengan `id` dan `arti` unik, dan
  test deterministik opsi kembar (`kentrosaurus`/`spinosaurus`/`styracosaurus`) lolos.

### [x] 3. Perbaiki 16 rentang waktu yang ditandai PBDB (Temuan 3)

- **Berkas data:** `src/data/dinos-jura.ts`, `src/data/dinos-kapur-1.ts`,
  `src/data/dinos-kapur-2.ts`, `src/data/dinos-kapur-3.ts` (sesuai kepemilikan entri)
- **Entri:** `monolophosaurus`, `tuojiangosaurus`, `giganotosaurus`, `argentinosaurus`,
  `utahraptor`, `microraptor`, `minmi`, `muttaburrasaurus`, `leaellynasaura`, `patagotitan`,
  `dreadnoughtus`, `amargasaurus`, `ouranosaurus`, `gigantoraptor`, `suchomimus`, `mussaurus`.
- **Langkah:**
  1. Untuk tiap entri, cek halaman PBDB dan artikel Wikipedia yang tercantum di manifest/sumber.
  2. Perbarui `mya` di data. Bila sumber ilmiah memang berbeda dari PBDB, catat perbedaannya di
     `ragu` agar jujur ke pembaca; jangan hanya menghapus tanda.
  3. Perbarui teks yang menyebut angka tahun bila ada (`fakta`, `hidup`).
  4. Jalankan `node scripts/build-manifest.mjs` (setelah Fase 2 nomor 6 atau dengan cache lokal
     `scripts/out/found.json` yang ada), lalu periksa `scripts/out/verify.txt`.
- **Selesai bila:** `verify.txt` tidak lagi memuat tanda `<<` untuk 16 entri itu, atau selisih
  yang tersisa sudah dijelaskan di `ragu` dan disetujui.
- **Status:** Selesai. 16 entri diperiksa ulang terhadap PBDB, Wikipedia, dan NHM; `mya`, teks
  `ragu`, serta override `wiki: "Minmi paravertebra"` diperbarui. `scripts/build-manifest.mjs`
  membaca `ragu` dan mencatat selisih PBDB yang terdokumentasi sebagai `catatan:` alih-alih `<<`.
  Hasil: 0 tanda `<<`; 7 selisih PBDB tersisa terdokumentasi di `ragu` (`tuojiangosaurus`,
  `microraptor`, `minmi`, `leaellynasaura`, `dreadnoughtus`, `amargasaurus`,
  `gigantoraptor`). `manifest.json` diperbarui untuk sumber Wikipedia Minmi yang benar.

**Gerbang Fase 1:** `npm run lint`, `npm run typecheck`, `npm test` hijau. **Tercapai 2026-12-19**
(lint, typecheck, 9 test Playwright, dan `npm run build` lolos).

## Fase 2 — Sebaiknya diperbaiki

### [x] 4. Parser data yang tahan format (Temuan 4)

- **Berkas:** `scripts/build-manifest.mjs`, `scripts/fetch-assets.mjs`, (baru)
  `scripts/lib/parse-data.mjs` dan `scripts/parse-data.test.mjs`
- **Langkah:**
  1. Pindahkan pembacaan daftar ke satu fungsi bersama `parseEntries(text)` yang memecah teks per
     objek (batas `id:`) lalu mengambil `id`, `nama`, `ilmiah`, `wiki`, `mya`, `ukuran` dengan
     regex lintas baris.
  2. Pakai fungsi itu di kedua skrip.
  3. Tambah test Node (`node --test`) dengan sampel multi-baris dan `wiki` di baris terpisah.
  4. Tambah skrip `npm run test:scripts` (atau gabungkan ke `test`).
- **Selesai bila:** test parser lolos dan keluaran manifest saat ini tidak berubah (117 entri).
- **Status:** Selesai. `scripts/lib/parse-data.mjs` mengekspor `parseEntries` dan dipakai
  `build-manifest.mjs` serta `fetch-assets.mjs`; parser memecah teks per `id:` dan membaca field
  lintas baris (termasuk `wiki`, `mya` multi-baris, `ukuran`, `ragu`). `scripts/parse-data.test.mjs`
  (3 test, termasuk pemeriksaan 117 entri data nyata) lolos lewat `npm run test:scripts` dan ikut
  dijalankan `npm test`. Keluaran manifest/laporan identik selain tanggal `dibuat`.

### [x] 5. Cek ImageMagick di awal dan jangan tandai `done` palsu (Temuan 5)

- **Berkas:** `scripts/fetch-assets.mjs`, `README.md`
- **Langkah:**
  1. Sebelum memproses entri, jalankan `execFileSync("convert", ["-version"])` dalam `try/catch`;
     bila gagal, cetak pesan "ImageMagick (`convert`) tidak ditemukan" lalu `process.exit(1)`.
  2. Hanya set `rec.done = true` jika gambar berhasil diunduh, entri memang tidak punya kandidat
     valid, atau alasan kegagalan bukan masalah alat. Minimal: bila `rec.image === null` karena
     error `convert`, jangan tandai `done`.
  3. Tulis kebutuhan ImageMagick di README.
- **Selesai bila:** simulasi tanpa `convert` (mis. ubah sementara `PATH`) berhenti dengan pesan
  jelas dan tidak menulis `done` untuk entri yang gagal.
- **Status:** Selesai. `fetch-assets.mjs` menjalankan `convert -version` dalam `try/catch` di awal
  dan keluar kode 1 dengan pesan "ImageMagick (`convert`) tidak ditemukan" (diuji dengan `PATH`
  tanpa `convert`). Bila `convert` gagal saat memproses entri, `rec.done` tidak di-set `true`,
  entri dicatat `GAGAL-CONVERT`, dan alasan kegagalannya dicetak. Kebutuhan ImageMagick ditulis di
  `README.md`.

### [x] 6. Petunjuk jelas saat `found.json` tidak ada (Temuan 6)

- **Berkas:** `scripts/build-manifest.mjs`
- **Langkah:** Di awal, cek `fs.existsSync("scripts/out/found.json")`; bila tidak ada, cetak
  "Jalankan `node scripts/fetch-assets.mjs` dulu." lalu `process.exit(1)`.
- **Selesai bila:** menjalankan skrip tanpa `scripts/out/` memberi pesan tersebut, bukan `ENOENT`.
- **Status:** Selesai. `build-manifest.mjs` memeriksa `scripts/out/found.json` di awal, mencetak
  petunjuk menjalankan `fetch-assets.mjs`, lalu keluar kode 1 (diuji dengan menyembunyikan berkas
  cache sementara).

### [x] 7. Lengkapi test kuis dan filter (Temuan 7)

- **Berkas:** `tests/app.spec.ts`
- **Langkah:**
  1. Di test kuis, saat menjawab tiap soal, baca apakah umpan balik menyatakan benar/salah
     (mis. ada "Jawaban yang benar:"), hitung jawaban benar, lalu samakan dengan skor akhir.
  2. Tambah test: buka Ensiklopedia → klik tab "Bukan dinosaurus" → jumlah dan kartu berubah;
     pilih filter Makanan/Periode → hasil menyusut; klik "Hapus semua filter" → pulih.
  3. (Dari item 4) test parser dijalankan bersama test.
- **Selesai bila:** semua test lolos; merusak penentuan jawaban benar atau filter membuat test gagal.
- **Status:** Selesai. Test kuis kini membaca "Jawaban yang benar:" dari umpan balik, menghitung
  jawaban benar, dan mencocokkannya dengan skor akhir. Test baru ensiklopedia memeriksa tab
  "Bukan dinosaurus" (5 dari 5), penyusutan hasil oleh filter Makanan lalu Periode, dan pemulihan
  lewat "Hapus semua filter". `npm test` menjalankan test parser lalu 10 test Playwright dan lolos.

### [x] 8. Perbarui README (Temuan 8)

- **Berkas:** `README.md`
- **Langkah:** Di bagian "Menjalankan", tambahkan `npm run lint`, `npm run typecheck`, `npm test`
  (dan `npx playwright install chromium` sekali), `npm run test:scripts` bila dibuat, serta
  kebutuhan Node (fetch/ESM) dan ImageMagick untuk `fetch-assets.mjs`. Sebut kendala format entri
  yang diwajibkan skrip bila item 4 belum selesai.
- **Selesai bila:** orang baru bisa menjalankan lint, typecheck, build, dan test hanya dari README.
- **Status:** Selesai. Bagian "Menjalankan" di README memuat kebutuhan Node (`fetch`/ESM),
  `lint`, `typecheck`, `test:scripts`, `test` beserta `npx playwright install chromium`, `build`,
  `preview`, dan kebutuhan ImageMagick untuk `fetch-assets.mjs`.

### [x] 9. Hapus kode dan dependensi mati (Temuan 9)

- **Berkas:** `src/utils/cn.ts` (hapus), `package.json`, `package-lock.json`,
  `src/lib/router.tsx`, `eslint.config.js`
- **Langkah:**
  1. Hapus `src/utils/cn.ts`.
  2. `npm uninstall clsx tailwind-merge`.
  3. Hapus `export function navigate` di `src/lib/router.tsx` dan entri `"navigate"` dari
     `allowExportNames` di `eslint.config.js`.
- **Selesai bila:** `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` tetap hijau dan
  `npm ls` tidak lagi memuat `clsx`/`tailwind-merge`.
- **Status:** Selesai. `src/utils/cn.ts` dihapus (folder `src/utils` ikut kosong), `navigate` dan
  entri allow-nya dihapus, `npm uninstall clsx tailwind-merge` dijalankan; `npm ls` kosong dan
  `npm audit` 0 kerentanan.

**Gerbang Fase 2:** semua perintah hijau dan manifest/aset tidak berubah tanpa disengaja.
**Tercapai 2026-12-20** (lint, typecheck, test:scripts 3 test, `npm test` 10 test Playwright,
build 561,47 kB / 126,80 kB gzip; manifest hanya berubah pada tanggal `dibuat`).

## Fase 3 — Baik untuk nanti

### [x] 10. Navigasi sebelumnya/berikutnya sesuai kategori (Temuan 10)

- **Berkas:** `src/pages/Detail.tsx`
- **Langkah:** Pilih daftar pembanding berdasarkan `d.kategori` (dinosaurs untuk dinosaurus,
  non-dinos untuk hewan lain), atau ganti label "Dinosaurus lain" menjadi "Entri lain".
  Cara paling ramping: ganti label; cara yang lebih benar: filter per kategori.
- **Uji:** di test detail, buka `#/dino/dilophosaurus` dan pastikan tautan berikutnya bukan
  Dimetrodon (bila memilih filter kategori).
- **Selesai bila:** label dan tujuan tautan tidak bertentangan.
- **Status:** Selesai. `Detail.tsx` memakai daftar terurut per kategori (`dinosaurs` untuk
  dinosaurus, `otherAnimals` untuk hewan lain) dan label navigasi menyesuaikan kategori. Test
  Playwright baru memeriksa `#/dino/dilophosaurus` (berikutnya Diplodocus, bukan Dimetrodon) dan
  `#/dino/pteranodon` (berikutnya Quetzalcoatlus, bukan dinosaurus); lolos.

### [x] 11. Pangkas field manifest yang tidak dipakai (Temuan 11)

- **Berkas:** `scripts/build-manifest.mjs`, `src/lib/manifest.ts`, `src/data/manifest.json`
- **Langkah:**
  1. Hapus penulisan `id`, `nama`, `verifikasi` per item, `credit`/`description` pada `image.source`,
     dan field `modified` bila tidak dipakai UI. Field tetap dibaca dari `found.json` untuk
     membentuk `alt`/laporan.
  2. Sesuaikan `ManifestItem`/`ImageSource`/`AudioAsset` di `src/lib/manifest.ts` dan fallback
     `getAssets`.
  3. Jalankan ulang `build-manifest` (butuh `found.json`), lalu bandingkan ukuran
     `src/data/manifest.json` dan `dist/index.html`.
- **Selesai bila:** aplikasi, kredit, halaman detail, dan `ASET_YANG_PERLU_DIGANTI.md` tetap benar;
  ukuran bundel turun sekitar 30 KB mentah / 3,7 KB gzip.
- **Status:** Selesai. `build-manifest.mjs` tidak lagi menulis `id`, `nama`, `verifikasi` per item,
  `credit`/`description` pada `image.source`, serta `modified` pada `image`/`audio`; field itu
  tetap dibaca dari `found.json` untuk `alt`/laporan. `ManifestItem`, `ImageAsset`, `AudioAsset`,
  `ImageSource`, dan fallback `getAssets` di `src/lib/manifest.ts` disesuaikan. Manifest
  dihasilkan ulang (117 entri, `verify.txt` dan `ASET_YANG_PERLU_DIGANTI.md` tidak berubah selain
  tanggal); halaman kredit dan detail diperiksa tetap benar.

**Gerbang Fase 3:** semua perintah hijau; ukuran sebelum/sesudah dicatat di komit.
**Tercapai 2026-12-20.** Ukuran sebelum → sesudah:
- `src/data/manifest.json`: 235.900 → 195.082 byte (-40.818 byte)
- `dist/index.html`: 561,47 → 527,94 kB (-33,53 kB); gzip 126,80 → 123,15 kB (-3,65 kB)

## Fase 4 — Tindak lanjut audit kedua (2026-12-20)

Audit kedua menemukan 12 hal; semuanya sudah dikerjakan dan di-commit.

### [x] 12. Tautan Beranda dan footer mengatur ulang filter (temuan 1)

- `Home.tsx` kedua tautan ke ensiklopedia memanggil `go({})`; footer "Semua dinosaurus" memanggil `resetFilters`.
- Test Playwright: filter kategori "Bukan dinosaurus" lalu reset lewat footer, tautan hero, dan tautan "Lihat semua".

### [x] 13. build-manifest mempertahankan metadata manual dan tidak butuh `audio-found.json` (temuan 2, 6, 8, 12)

- `build-manifest.mjs` membaca manifest sebelumnya; image manual dipertahankan bila berkas valid
  (≥ 1500 byte, status `tersedia`, `source` ada), audio manual bila berkas > 1000 byte dan status
  `tersedia` dengan `source`. Metadata audio memakai fallback label bawaan bila `label` kosong.
- `audioFound` dihapus; `readdirSync` di `build-manifest.mjs` dan `fetch-assets.mjs` diurutkan.
- Field mati dihapus dari manifest dan tipe: `image.modification`, `image.needsReplacement`,
  `audio.path`, `audio.needsReplacement`.
- Test Node baru `scripts/build-manifest.test.mjs` (fixture sementara) memeriksa preservasi,
  metadata `found`, placeholder, dan ketiadaan field mati.

### [x] 14. fetch-assets tidak menandai selesai palsu (temuan 3–4)

- Unduhan gambar dibungkus `try/catch`; kegagalan unduh dicatat dan `done` tetap `false` (log `GAGAL-UNDUH`).
- Cache PBDB kosong/rusak diambil ulang; kegagalan mengambil daftar PBDB menghentikan skrip dengan
  kode 1 sebelum menulis cache.
- `nhmExists` mengembalikan `null` untuk kegagalan jaringan/HTTP selain 404; `done` tidak di-set
  `true` bila NHM tidak dapat diperiksa (log `NHM?`).

### [x] 15. Favorit menyaring data lama dan duplikat (temuan 5, 7)

- `favorites.tsx` memvalidasi ID terhadap `byId` dan membuang duplikat sebelum disimpan kembali.
- Test Playwright: data lama/duplikat dibersihkan (badge 1 + localStorage bersih); `localStorage`
  diblokir tidak membuat halaman error dan toggle favorit tetap bekerja.

### [x] 16. Microcopy, alias, dan skrip mati (temuan 9–11)

- `Timeline.tsx` menjelaskan bahwa tab "Bukan dinosaurus" sudah dipilih.
- Alias `@` dihapus dari `vite.config.ts` dan `tsconfig.json`.
- `scripts/check-nhm.mjs` dihapus.

**Gerbang Fase 4:** semua perintah hijau; ukuran berubah:
- `src/data/manifest.json`: 195.082 → 167.186 byte (-27.896 byte)
- `dist/index.html`: 527,94 → 502,89 kB (-25,05 kB); gzip 123,15 → 122,40 kB (-0,75 kB)

## Pemeriksaan akhir (setelah semua fase dan Opsi B)

- [x] `npm run lint`
- [x] `npm run typecheck`
- [x] `npm run test:scripts` (4 test)
- [x] `npm test` — termasuk test baru: storage diblokir (session/local), reset filter, data favorit
      lama/duplikat, alur periode Beranda→Garis Waktu, keunikan opsi kuis, penilaian skor,
      filter/kategori, navigasi detail, tampilan foto + rekonstruksi, dan manifest
      (4 skrip + 17 Playwright)
- [x] `npm run build` — `dist/index.html` 576,05 kB; gzip 132,43 kB
- [x] `npm audit` — 0 kerentanan
- [x] `node scripts/build-manifest.mjs` — 117 entri, 111 gambar utama, 113 rekonstruksi, 0 audio;
      `verify.txt` tanpa `<<` (7 `catatan:`); manifest 247.595 byte (versi 2)
- [x] commit Opsi B selesai (`7af1af7`); working tree bersih

## Di luar rencana ini

- [x] **Opsi 1 — Verifikasi ulang kebenaran fakta, lafal, ukuran, subjek gambar, dan lisensi ke
  sumber luar** (dikerjakan 2026-12-27, commit `b9d7f12`). 117 artikel Wikipedia dan 224 sumber
  gambar Commons diperiksa langsung; semua gambar berlisensi terbuka. Diperbaiki: `wiki`
  Miragaia/Tawa/Saturnalia, `ilmiah` Ornithomimus (`edmontonicus`), gambar Miragaia menjadi foto
  fosil CC BY-SA 3.0 (Ghedoghedo), umur Dilophosaurus `[196, 186]` dan Shunosaurus `[161, 157]`
  (+`ragu`), ukuran Lesothosaurus `±1–2 m` (+`ragu`), arti Massospondylus, dan `ragu` sinonim
  Miragaia. Tawa dan Saturnalia kini placeholder jujur karena tidak ada foto fosil layak →
  total 8 placeholder gambar utama. Pemeriksaan PBDB memakai field `fea`/`lla`: 0 selisih liar,
  tetap 7 `catatan:` terdokumentasi. Rincian di `AGENTS.md`.
- [x] **Opsi 3 — Audio berlisensi terbuka** (dikerjakan 2026-12-27, commit `b9d7f12`). 10 efek
  suara generik CC0 dari Freesound (total 2.082.914 byte) di `public/assets/audio/<slug>.mp3`,
  dipetakan lewat `scripts/audio-catalog.json` (kelompok + 30 override per ID). Semua 117 entri
  berstatus `tersedia` dengan label seragam "Efek suara rekaan — bukan rekaman asli hewan purba.";
  tidak ada rekaman asli yang diklaim. 117 placeholder audio kosong lama dihapus; halaman Kredit
  menampilkan tabel kredit audio per sumber; test katalog audio bersama ditambahkan. Rincian di
  `AGENTS.md`.
- [x] **Opsi 6 — 5 rekonstruksi bertanda kurang akurat/usang** (dikerjakan 2026-12-29):
  `sinosauropteryx` diganti dengan karya Conty (CC BY 3.0), `saturnalia` dengan karya
  CaetaMS (CC BY-SA 4.0); `lufengosaurus`, `minmi`, dan `chasmosaurus` dipertahankan dengan
  `catatan` yang diperjelas sesuai alasan flag. Dua WebP diganti dan test Playwright pengganti
  ditambahkan (total 19 test). Rincian di `AGENTS.md` dan bagian "Tindak lanjut di luar rencana —
  2026-12-29".
- [ ] Hosting subpath (opsional; rilis saat ini memakai root subdomain). Pengujian Firefox/WebKit
  dipindahkan ke Tahap 4.
- **Selesai di luar rencana: Opsi B — foto fosil dan rekonstruksi artistik** (commit `7af1af7`).
  Skema manifest versi 2 diperluas (`image` + `rekonstruksi`, bidang `jenis`), 113 gambar
  rekonstruksi dikonversi ke WebP di `public/assets/dinosaurs/rekonstruksi/`, Detail/Kredit
  ditambahi, tes (17 Playwright) dan dokumen diperbarui (lihat `AGENTS.md`).

## Tindak lanjut di luar rencana — 2026-12-27 (Opsi 1 dan 3, commit `b9d7f12`)

- **Verifikasi (Opsi 1):** 117 entri Wikipedia + 224 halaman Commons + PBDB + NHM + Freesound
  diperiksa dengan cache di `scripts/out/audit/` (diabaikan Git). Semua sumber gambar berlisensi
  terbuka. Perbaikan data ada di `src/data/dinos-jura.ts`, `dinos-trias.ts`, `dinos-kapur-3.ts`,
  `scripts/out/found.json` lokal, dan `src/data/manifest.json`.
- **Audio (Opsi 3):** 10 MP3 CC0 Freesound bersama di `public/assets/audio/`; katalog di
  `scripts/audio-catalog.json`; `scripts/build-manifest.mjs` memetakan katalog + override manual;
  `src/pages/Credits.tsx` menampilkan tabel kredit audio; `src/lib/manifest.ts` mengekspor
  `AudioSource`; `scripts/lib/parse-data.mjs` membaca `kelompok`.
- **Pemeriksaan:** lint, typecheck, `test:scripts` 5 test, `npm test` (5 skrip + 18 Playwright),
  build 617,69 kB / 134,51 kB gzip, `npm audit` 0; `manifest.json` 291.527 byte (audio 117/0,
  gambar utama 109/8, rekonstruksi 117/0); `verify.txt` tanpa `<<` dengan 7 `catatan:`.

## Tindak lanjut di luar rencana — 2026-12-29 (Opsi 6)

- **Pengganti:** `sinosauropteryx` memakai `File:Sinosauropteryx color pattern (feathers).JPG` karya
  Conty (CC BY 3.0; WebP 800×412, 24.886 byte; pola warna berdasarkan Zhang dkk. 2010 dan
  Smithwick dkk. 2017) dan `saturnalia` memakai `File:Saturnalia tupiniquim.jpg` karya CaetaMS
  (CC BY-SA 4.0; WebP 800×510, 14.118 byte). Metadata `alt`/`source` di `src/data/manifest.json`
  diperbarui dan `catatan` usang dihapus.
- **Dipertahankan:** `lufengosaurus` (bentuk kepala keliru dan cakar tangan terlalu banyak),
  `minmi` (sisa terfragmentasi dan gambar terutama didasarkan pada Kunbarrasaurus), dan
  `chasmosaurus` (hiasan frill tidak sesuai dengan spesimen Chasmosaurus mana pun); ketiganya
  diberi `catatan` yang lebih spesifik karena tidak ada pengganti layak di Commons.
- **Test & pemeriksaan:** test `detail: rekonstruksi pengganti memakai kredit baru tanpa peringatan
  usang` ditambahkan di `tests/app.spec.ts` (total 19 test Playwright); lint, typecheck,
  `test:scripts` 5 test, `npm test` (5 skrip + 19 Playwright), build 617,59 kB / 134,51 kB gzip,
  `npm audit` 0; `manifest.json` 291.416 byte, `verify.txt` tanpa `<<` dengan 7 `catatan:`.
- **Aset:** `docs/ASET_YANG_PERLU_DIGANTI.md` dibuat ulang `build-manifest.mjs` (tanggal
  2026-12-29); gambar utama 109/8, rekonstruksi 117/0, audio 117/0.

## Tindak lanjut di luar rencana — 2026-12-29 (cerita Revisi 2 & footer)

- **Footer:** teks `didedikasikan untuk buah hati yang sedang suka sekali dino, cakrawala kerinduanku`
  ditambahkan di `src/components/Layout.tsx` dan diperiksa test Playwright; di-commit `35f66ce`.
- **Cerita:** 117 cerita fiksi Revisi 2 (rata-rata 71 kata; 4–6 kalimat) diterapkan ke field
  `cerita` di `src/data/dinos-*.ts` dan `src/data/non-dinosaurus.ts`. Klaim keras/superlatif
  dilunakkan atau dibatasi berdasarkan `docs/peningkatan/catatan-fact-check.md`; `cerita-baru.md`
  disinkronkan sebagai versi baca.
- **Validasi:** `scripts/cerita.test.mjs` (bagian `npm run test:scripts`) memeriksa cakupan 117
  entri, panjang/format, frasa terlarang, status non-dinosaurus, serta klaim keras/superlatif tanpa
  pelunakan. Test Playwright memeriksa naskah Triceratops/Brachiosaurus baru di halaman detail.
- **Rapikan:** `docs/peningkatan/cerita-baru.json` dan `docs/peningkatan/check-cerita.mjs` sementara
  dihapus setelah integrasi; folder kini berisi `sitasi.json`, `cerita-baru.md`, dan
  `catatan-fact-check.md`.
- **Pemeriksaan:** lint, typecheck, `test:scripts` 7 test, `npm test` (7 skrip + 20 Playwright),
  build 665,00 kB / 147,59 kB gzip (+46,11 kB / +12,79 kB gzip dari build footer), `npm audit` 0.
  Perubahan cerita/test/dokumen di-commit `08ede4a`.

## Opsi 7 — Infrastruktur audio aman (dikerjakan 2026-12-31: 7.1–7.5 selesai)

**Keputusan:** kerjakan fondasi yang kompatibel mundur lebih dulu. Tidak ada produksi suara baru,
tidak mengganti 10 MP3 CC0 yang ada, dan tidak memetakan ulang 117 entri. Baris kredit audio di
pemutar sudah selesai di commit `9ed930b`. **7.1–7.5 sudah diimplementasikan dan di-commit
`7b40f5e`**; metadata 10 audio lama sudah dilengkapi 2026-12-31.

**Berkas yang disentuh:** `src/lib/manifest.ts`, `scripts/build-manifest.mjs`,
`scripts/audio-catalog.json` (normalisasi + metadata `alasan`/`sitasi`; pemetaan lama
dipertahankan), `src/components/AudioPlayer.tsx`, `tests/app.spec.ts`,
`scripts/check-audio.mjs`, `scripts/check-audio.test.mjs`, dan `package.json`. Registri sitasi:
`docs/peningkatan/sitasi.json`.

### [x] 7.1 Skema audio opsional dan normalisasi katalog

- Tambah field opsional pada `AudioAsset`: `fallbackUrl`, `durasi`, `alasan`, `sitasi`, `slot`, dan
  `varian`; seluruh field lama (`url`, `status`, `label`, `transcript`, `source`) tetap berperilaku
  sama. Setiap varian menyimpan `url`, `fallbackUrl`, `durasi`, `label`, `transcript`, dan `source`
  sendiri agar kredit tidak meminjam sumber varian lain.
- Di `katalogAudio()` pada `scripts/build-manifest.mjs`, normalisasi `file` baru dan `url` lama,
  `fallback` opsional, serta `kelompok` berupa string atau array; `khusus` tetap menang atas
  `kelompok`. Tidak mengubah pemetaan 10 suara yang sekarang.
- `build-manifest.mjs` menulis field baru hanya bila tersedia (atau `null` konsisten dengan tipe),
  mempertahankan metadata manual yang sudah ada, dan memvalidasi id `sitasi` terhadap
  `docs/peningkatan/sitasi.json` bila diisi.
- Jangan menulis `alasan`/`sitasi` karangan sendiri; isi hanya dari data terverifikasi. Semua
  sitasi yang tercabut di `sitasi.json` (`pola_terlarang`) dilarang masuk.
- **Status (2026-12-31):** Selesai. `AudioVariant` dan field opsional ditambahkan di
  `src/lib/manifest.ts`; `normalisasiSuara()`/`katalogAudio()` menerima `file`/`url`, `fallback`
  (string atau `{ url }`), `kelompok` string/array, mempertahankan `khusus` sebagai pemenang, dan
  memvalidasi `sitasi` serta `pola_terlarang`. Metadata manual lama tetap dipertahankan. Manifest
  dihasilkan ulang; pada tahap 7.1 hanya tanggal `dibuat` yang berubah, lalu metadata `alasan`/
  `sitasi` 10 audio lama menyusul.

### [x] 7.2 Resolusi audio satu pintu

- Pertahankan `getAssets()` sebagai satu-satunya pintu akses. Tambah fungsi privat
  `resolveAudio(id, audio)`; pilih varian dengan hash deterministik ID
  (`hash(id) % jumlah varian`), bukan `Map` atau state di level modul.
- Fungsi itu mengembalikan objek varian utuh (termasuk `source`) agar kredit/label/transcript selalu
  ikut varian yang diputar; tanpa API ekspor baru.
- Pertahankan jalur fallback `getAssets` yang ada; jangan menyalin potongan contoh kode dari
  dokumen rancangan mentah tanpa menyesuaikan nama helper dan tipe.
- **Status (2026-12-31):** Selesai. `hashId()` (FNV-1a 32-bit) dan `resolveAudio()` privat dipakai
  `getAssets()`; varian terpilih membawa `url`, `fallbackUrl`, `durasi`, `label`, `transcript`, dan
  `source` sendiri. Tidak ada ekspor baru.

### [x] 7.3 Pemutar dan tampilan

- Pertahankan `preload="metadata"` dan baris kredit `Suara: … · platform · lisensi` yang sudah ada.
- Tambah dukungan `<source>` fallback Opus lalu MP3 hanya bila `fallbackUrl` tersedia; untuk 10 MP3
  sekarang perilaku tetap satu sumber dan tanpa perubahan visual. Uji urutan/MIME di browser.
- Tampilkan `alasan` di bawah pemutar hanya jika field itu ada. Tanpa autoplay.
- **Status (2026-12-31):** Selesai. `AudioPlayer` memakai `<source>` berurutan (`url` lalu
  `fallbackUrl`, MIME dari ekstensi `.opus/.ogg/.mp3/.wav/.webm`) hanya bila `fallbackUrl` ada;
  tanpa fallback tetap `src` tunggal. `alasan` dirender bersyarat; tanpa autoplay.

### [x] 7.4 Test dan batas selesai

- Tambah test untuk: katalog lama dengan `url` dan `kelompok` string tetap menghasilkan audio yang
  sama; `khusus` menang; `kelompok` array memilih varian deterministik dan sama setelah render
  ulang; kredit mengikuti `source` varian; `fallbackUrl` dan `alasan` hanya tampil bila ada; 117
  halaman tetap memutar audio lama tanpa error konsol.
- Jalankan `npm run lint`, `npm run typecheck`, `npm run test:scripts`, `npm test`, `npm run build`,
  dan `npm audit`; catat perubahan ukuran bundel/manifest.
- Selesai bila perilaku audio yang ada tidak berubah, tidak ada aset audio baru yang ditambahkan,
  dan seluruh pemeriksaan hijau.
- **Status (2026-12-31):** Selesai. `scripts/build-manifest.test.mjs` kini menguji katalog lama,
  `file`/`fallback`/`durasi`/`alasan`/`sitasi`/`slot`, `khusus` menang, `kelompok` array, serta
  penolakan sitasi tak dikenal dan `pola_terlarang` (8 test skrip saat 7.4; total 11 setelah 7.5).
  `tests/app.spec.ts` menambah 3 test (fallback+alasan bersyarat, varian deterministik + kredit
  varian, 117 halaman tanpa error konsol; total 23 Playwright). Pemeriksaan: lint, typecheck,
  `test:scripts` 11 test, `npm test` (11 skrip + 23 Playwright) lolos; `npm run check:audio` lolos
  (mode ketat); build 687,17 kB / 149,39 kB gzip; `manifest.json` 315.856 byte (+24.440 byte
  setelah metadata `alasan`/`sitasi` 10 audio); `npm audit` melaporkan 1 kerentanan moderat
  `minimatch` (bawaan dependensi, belum diperbaiki).

### [x] 7.5 QA audio

- Tambah `scripts/check-audio.mjs` untuk memeriksa katalog/manifest: field wajib, berkas ada,
  `source` lengkap (author/license/pageUrl), izin lisensi, id sitasi dikenal, pemetaan
  `kelompok`/`khusus`, dan guard frasa tercabut; daftarkan `check:audio` di `package.json`.
- `--strict` mewajibkan `alasan` dan `sitasi`; `npm run check:audio` menjalankan mode ketat.
  Mode longgar hanya memberi peringatan untuk metadata yang hilang.
- **Status (2026-12-31):** Selesai. `scripts/check-audio.mjs` memeriksa 10 suara katalog dan
  117 audio manifest; `scripts/check-audio.test.mjs` menambah 3 test (total 11 test skrip).
  `npm run check:audio` lolos dalam mode ketat; tidak ada aset audio baru yang ditambahkan.

**Sengaja ditunda / di luar cakupan:** produksi 33 slot dan varian baru, penggantian pemetaan 117
entri, penghapusan 10 audio lama, halaman `/suara-dinosaurus`, serta angka 30 Hz dari Diegert &
Williamson (1998) yang belum terverifikasi Crossref—jangan tampilkan sebagai fakta publik sebelum
keputusan diambil. Empat sitasi terverifikasi tetap menjadi acuan: `yoshida2023`, `senter2008`,
`riede2016`, dan `weishampel1981`.

## Usulan peningkatan — hasil tinjauan 2026-12-29 (Tahap 1 selesai 2026-12-31)

Disaring dari tinjauan 2026-12-29; dokumen sumber sudah dihapus setelah isinya dipilah ke sini.
Saran yang tidak akurat atau tidak sesuai kondisi repo tidak dimasukkan; starter-kit lama sudah
dihapus. Urutan setelah keputusan 2027-01-02: sisa Tahap 3 (lafal Indonesia → kuis v2 → narasi;
Opsi 4 sudah selesai) → sisa Tahap 2 (CSP/header keamanan, aksesibilitas lanjutan) → Tahap 4
(pengukuran, kompatibilitas & perawatan) → hosting subpath opsional. Angka yang dipakai:
112 dinosaurus + 5 hewan prasejarah lain = 117 entri.

### [x] Tahap 1 — Quick wins (dampak tinggi, risiko rendah)

- [x] **Migrasi ke URL bersih (History API) + pertahankan tautan lama.** Ganti router hash
  (`#/...`) menjadi path `/dino/:id`, `/ensiklopedia`, dst.; redirect tautan hash lama di sisi
  klien. Ini prasyarat canonical, sitemap, dan pratinjau berbagi; tanpa migrasi ini file HTML per
  rute akan menampilkan Beranda saat JavaScript aktif.
- [x] **Meta per halaman dari satu sumber.** Tambah `src/lib/meta.ts` (judul, deskripsi, canonical,
  OG/Twitter, gambar default) dan komponen `Seo`; JSON-LD: `WebSite` untuk beranda, `Article` +
  `BreadcrumbList` untuk detail, `Quiz` hanya di `/kuis` (jangan di halaman detail).
- [x] **Head statis per rute setelah build.** Hasilkan HTML per rute nyata dengan `<head>` terisi
  dan ringkasan `<noscript>`; jangan membuat halaman untuk rute yang belum ada (`/untuk-guru` baru
  setelah halamannya dibuat). Canonical dan URL internal harus konsisten dengan URL bersih.
- [x] **OG image + file statis.** Buat kartu 1200×630 untuk seluruh 117 entri dan halaman statis
  (beranda, ensiklopedia, garis waktu, kuis, kredit) ke `public/assets/og/`; tambahkan favicon SVG,
  apple-touch-icon, manifest web, dan `404.html` nyata. Sertakan `robots.txt` + sitemap hanya untuk
  rute yang ada; `lastmod` memakai tanggal konten, bukan tanggal build.
- [x] **Urutan build benar.** Generator yang menulis ke `public/` (sitemap, OG) dijalankan sebelum
  `vite build`; suntik `<head>` ke `dist` sesudah build. Jangan menjalankan generator setelah build
  untuk aset yang seharusnya ikut tersalin ke `dist`.
- [x] **Kontras hero ≥ 4,5:1.** Perbaiki teks hero yang saat ini hanya 2,38:1 di atas ilustrasi
  (scrim/overlay, pindahkan ilustrasi, atau atur lapisan); verifikasi ulang dengan pengukuran.
- [x] **Header mobile ≤ 64 px.** Satu baris logo + tombol hamburger 44×44 px dengan `aria-expanded`,
  `aria-controls`, dan `aria-label`; menu drawer/sheet dengan fokus terperangkap, `Esc` dan klik
  luar menutup; pertimbangkan header statis di mobile.
- [x] **Selaraskan copy dengan fitur.** Ubah "dengarkan cerita imajinatifnya" menjadi "baca cerita
  imajinatifnya" sampai narasi tersedia; ganti instruksi developer di halaman Kredit dengan kanal
  kontak; tambahkan tanggal pembaruan konten di footer.

- **Status (2026-12-31):** Tahap 1 selesai dikerjakan dan sudah di-commit `d178878` (setelah
  `7b40f5e`).
  Keputusan: URL produksi `https://dino.kaderjenengan.xyz`, Cloudflare Pages dari GitHub di root
  subdomain, belum ada kanal kontak publik (Kredit memakai teks umum tanpa tautan).
  `src/lib/router.tsx` memakai History API + redirect hash lama; `src/lib/site.ts` +
  `src/lib/meta.ts` + `Seo` menjadi sumber meta/JSON-LD; `scripts/build-og.mjs` membuat 122 kartu
  JPEG (117 detail + 5 halaman statis) + `apple-touch-icon.png`; `scripts/build-seo.mjs` menulis
  sitemap 122 URL + robots; `scripts/inject-head.mjs` menulis 123 rute statis sebagai
  `dist/<rute>.html` (tanpa garis miring akhir, cocok dengan Cloudflare Pages) + `404.html`.
  `index.html` memakai `<base href="/">` agar aset relatif benar di rute bersarang. Hero memakai
  panel `bg-cream-50` + aksen `text-sun-700`; header mobile 64 px dengan drawer aksesibel; copy
  cerita “dibaca” dan footer mencantumkan tanggal konten. Test: 14 skrip (3 baru di
  `scripts/seo.test.mjs`) + 27 Playwright (4 baru); lint, typecheck, `check:audio`, `npm test`,
  dan `npm run build` (699,03 kB / 153,09 kB gzip) lolos; `npm audit` kini 0 kerentanan setelah
  `npm audit fix` (minimatch 11.0.31, `@isaacs/nonrecursive-glob-match` 1.1.14; perubahan
  `package-lock.json` sudah di-commit).

### Tahap 2 — Fondasi teknis

- [x] **Pisahkan bundle & atur cache dengan benar.** Matikan `vite-plugin-singlefile`, keluarkan
  CSS/JS ber-hash, dan code-splitting per rute. `Cache-Control: immutable` hanya untuk aset
  ber-hash; gambar/audio publik yang nama berkasnya bisa dipakai ulang harus memakai cache yang
  bisa direvalidasi. Evaluasi pemindahan data per entri ke JSON terpisah setelah mengukur hasil
  code-splitting.
  - **Status (2027-01-02):** Selesai dikerjakan dan sudah di-commit. `vite-plugin-singlefile` dilepas
    dan `vite.config.ts` memakai `build.assetsDir: "static"` (aset ber-hash di `dist/static/`,
    terpisah dari `public/assets/` untuk gambar/audio/OG) serta chunk `vendor` terpisah. Beranda
    tetap eager; Ensiklopedia, Detail, Garis Waktu, Kuis, Favorit, dan Kredit memakai
    `React.lazy` + `Suspense`. `defaultFilters`/`Filters` dipindah ke `src/lib/filters.ts` agar
    App tidak menarik modul Ensiklopedia secara eager. `public/_headers` (disalin ke `dist/_headers`)
    memberi `immutable` hanya untuk `/static/*` dan `must-revalidate` untuk `/assets/*`; test
    `scripts/seo.test.mjs` menjaga aturan itu (total 15 test skrip). `AudioPlayer` kini memeriksa
    `readyState`/`duration` dan mendengarkan `loadedmetadata`/`error` secara native sehingga audio
    dari cache tidak tertahan di status "Memeriksa audio…".
  - **Ukuran (2027-01-02):** sebelum `dist/index.html` 699,03 kB / 153,09 kB gzip (semua inline).
    Sesudah: `dist/index.html` 0,96 kB, `static/index-*.js` 434,19 kB / 76,76 kB gzip,
    `static/vendor-*.js` 192,35 kB / 60,29 kB gzip, `static/index-*.css` 29,88 kB / 6,16 kB gzip
    → muat awal Beranda ± 656 kB mentah / 143,2 kB gzip, turun ± 10 kB gzip; chunk rute lain
    (Detail 13,91 kB, Kuis 9,96 kB, Kredit 9,43 kB, Ensiklopedia 5,63 kB, Garis Waktu 4,64 kB,
    Favorit 1,41 kB) dimuat sesuai kebutuhan dan ber-hash untuk cache jangka panjang. Pemeriksaan:
    lint, typecheck, `test:scripts` 15 test, `npm test` (15 skrip + 27 Playwright), `check:audio`
    ketat, build, `npm audit` 0; smoke test `dist/` statis untuk `/`, `/dino/triceratops`, `/kuis`,
    `/kredit`, audio detail, dan `404.html` lolos. Pemindahan data per entri ke JSON terpisah
    belum dievaluasi/dilakukan.
- [x] **Font.** Muat Nunito WOFF2 dengan `font-display: swap` + preload, atau hapus "Nunito" dari
  token dan gunakan tumpukan font sistem secara jujur.
  - **Status (2027-01-02):** Selesai dikerjakan dan sudah di-commit `102188d`. Tidak ada berkas/`@font-face`
    Nunito di repo, sehingga "Nunito" hanya fallback ke tumpukan sistem dan tidak pernah dimuat.
    `--font-sans` di `src/index.css` kini `ui-rounded, "Segoe UI", system-ui, -apple-system,
    "Helvetica Neue", Arial, sans-serif` (tanpa webfont tambahan, tanpa perubahan visual berarti,
    dan lebih ramah CSP/offline). CSS build tetap 29,87 kB / 6,16 kB gzip; pemeriksaan lint,
    typecheck, 15 test skrip, 27 Playwright, dan build lolos.
- [x] **Gambar responsif.** Buat varian 480/800 px, pakai `srcset`/`sizes`, `width`/`height`
  eksplisit, dan `loading="lazy"` kecuali hero; AVIF opsional setelah diukur manfaatnya.
  - **Status (2027-01-02):** Selesai dikerjakan dan sudah di-commit. `npm run build:responsive`
    (`scripts/build-responsive-images.mjs`, ffmpeg `libwebp` q78) membuat 220 varian 480 px di
    samping berkas asli (`public/assets/dinosaurs/<id>-480.webp` dan
    `rekonstruksi/<id>-480.webp`). Berkas asli (lebar 500–800 px) berperan sebagai sumber besar;
    dua gambar berlebar <=480 px (`371`, `445`) tanpa varian. Total 220 varian 4.154 kB vs 9.830 kB
    berkas asli (rata-rata 18,9 vs 44,3 kB). `build-manifest.mjs` membaca dimensi asli lewat
    `scripts/lib/webp.mjs` dan menulis `width`/`height` serta `src480` hanya bila varian ada dan
    lebarnya tepat 480; `scripts/responsif.test.mjs` menjaga konsistensi ukuran/berkas (total 16
    test skrip). `DinoImage` merender `srcset` (`480w` + lebar asli) dan `sizes`, `width`/`height`,
    `loading="lazy"` kecuali hero/Detail utama; di Detail rekonstruksi kedua memakai lazy bila
    fosil sudah tampil. Test Playwright baru memeriksa atribut dan pilihan `currentSrc` 480 px di
    hero (total 28 Playwright). Bootstrap JS `index-*.js` 452,50 kB / 79,02 kB gzip (+2,26 kB gzip
    untuk metadata manifest); Detail 14,03 kB. AVIF diukur pada 6 sampel (480 px libsvtav1 crf 35
    preset 6: 74,3 kB vs 110,6 kB WebP, -33%, tetapi menerapkannya butuh varian AVIF penuh + 480
    untuk semua gambar, ~440 berkas ~9 MB); belum dipakai dan ditinjau lagi di Tahap 4. Lint,
    typecheck, `test:scripts` 16 test, `npm test` (16 skrip + 28 Playwright), build, `npm audit` 0
    lolos.
- [ ] **Header keamanan setelah bundle dipecah.** Terapkan CSP, `X-Content-Type-Options`,
  `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors`, dan `Permissions-Policy`; uji tidak ada
  error CSP di konsol. Nama file harus `_headers`/`_redirects` (bukan `.txt`) dan sesuai platform
  hosting. HSTS preload hanya setelah yakin semua subdomain siap HTTPS.
- [ ] **Aksesibilitas lanjutan.** Ringkas alt berbahasa Indonesia (sekitar ≤ 100 karakter) dan
  pindahkan keterangan lengkap ke blok kredit; pada kuis tambah `role="status"` dan pindahkan fokus
  ke umpan balik; jalankan axe/Lighthouse dan uji keyboard. Periksa emoji yang belum `aria-hidden`
  (chip periode/makanan sudah aman).
- [ ] **(Opsional) PWA/offline.** Manifest + service worker dengan strategi pembaruan yang jelas
  untuk gambar/data, setelah kebutuhan penggunaan di kelas tanpa internet dikonfirmasi.

### Tahap 3 — Konten & nilai edukasi

Urutan yang disepakati 2027-01-02: Opsi 4 → lafal Indonesia → kuis v2 → narasi → `/untuk-guru`
(ditunda sampai ada kebutuhan nyata dari guru). Tahap 3 dikerjakan sebelum sisa Tahap 2 (header
keamanan/CSP, aksesibilitas lanjutan); audiens utama tetap anak.

- [x] **Opsi 4 — 8 gambar utama placeholder** (`cetiosaurus`, `shunosaurus`, `archaeopteryx`,
  `anchiornis`, `minmi`, `leaellynasaura`, `tawa`, `saturnalia`): cari pengganti yang layak atau
  pertahankan placeholder jujur.
  - **Status (2027-01-02):** Selesai dikerjakan dan sudah di-commit. Enam foto fosil/kerangka
    pengganti ditambahkan dari Wikimedia Commons: `cetiosaurus` (`File:Cetiosaurus mount.jpg`,
    Paul Stainthorp, CC BY-SA 2.0), `shunosaurus` (`File:Shunosaurus - Finnish Museum of Natural
    History.jpg`, Daderot, CC0), `archaeopteryx` (`File:Archaeopteryx lithographica (Eichstätter
    Specimen).jpg`, H. Raab, CC BY-SA 3.0), `anchiornis` (`File:Anchiornis huxleyi YFGP-T5199.jpg`,
    Lindgren dkk., CC BY 4.0), `minmi` (`File:Minmi left foot.jpg`, Poropat dkk., CC BY-SA 4.0), dan
    `leaellynasaura` (tengkorak holotipe P 185991, Benjamin Healley/Museums Victoria, CC BY 4.0).
    `tawa` dan `saturnalia` tetap placeholder jujur karena Commons tidak menyediakan foto
    fosil/kerangka untuk keduanya (hanya rekonstruksi/gambar kerangka); keduanya tetap menampilkan
    rekonstruksi. `minmi` dan `leaellynasaura` diberi `image.catatan` yang menjelaskan bahwa foto
    hanya menampilkan sebagian fosil; `build-manifest.mjs` kini mempertahankan `image.catatan`
    (test `build-manifest.test.mjs` diperbarui). Enam varian 480 px dibuat; total varian menjadi 226;
    gambar utama tersedia **115/117** (sisa 2 di `docs/ASET_YANG_PERLU_DIGANTI.md`); manifest
    341.044 byte (+3.168 byte); bootstrap JS 455,31 kB / 79,70 kB gzip (+0,68 kB gzip). Test:
    16 skrip + **29 Playwright** (2 test placeholder dialihkan ke `tawa`, 1 test baru untuk kredit
    dan catatan foto pengganti); lint, typecheck, `check:audio`, `npm test`, build, `npm audit` 0
    lolos.
- [ ] **Lafal gaya Indonesia.** Tambah `lafalId` dan `lafalEn` di data, tampilkan versi Indonesia
  sebagai utama, dan pertahankan versi Inggris sebagai alternatif.
- [ ] **Narasi cerita.** Mulai dengan Web Speech API (`speechSynthesis`, `lang="id-ID"`) untuk
  tombol "Bacakan cerita"; bila kualitas suara perangkat kurang, buat MP3 per entri dengan transkrip
  dan lisensi jelas. Naskah cerita sudah diperpanjang menjadi 4–6 kalimat (58–93 kata) dengan label
  imajinasi pada 2026-12-29; bagian Web Speech API/MP3 belum dikerjakan.
- [ ] **Halaman `/untuk-guru`** (ditunda; jangan didahulukan). Sediakan lembar kerja cetak, kuis
  cetak + kunci, panduan kelas, mode proyektor, dan QR per halaman; masukkan ke navigasi/sitemap
  hanya setelah halamannya siap dan ada kebutuhan nyata dari guru.
- [ ] **Navigasi jelajah.** Prev/next mengikuti urutan filter aktif, dinosaurus terkait, peta
  penemuan fosil, pencarian sinonim/nama Indonesia dengan toleransi salah ketik, serta pemulihan
  filter dan posisi scroll saat kembali dari detail.
- [ ] **Kuis v2.** Perbesar bank soal (target ≥ 100 soal terverifikasi), ulasan jawaban + ulangi
  yang salah, riwayat lokal, level, dan badge cetak. Pertahankan tanpa timer dan tanpa leaderboard.
- [ ] **Kelengkapan konten secara jujur.** Tinjau 60 entri tanpa `ragu` dan isi hanya bila ada
  ketidakpastian nyata yang bersumber (jangan memaksa 117/117). Empat entri yang gambar utamanya
  rekonstruksi tidak dianggap kosong. Pertimbangkan kartu memakai rekonstruksi secara konsisten,
  plus glosarium, halaman Tentang, dan changelog.

### Tahap 4 — Pengukuran, kompatibilitas & perawatan

- [ ] **Metrik & CI.** Ukur baseline lalu target: LCP p75 < 2 detik, CLS < 0,1, JS awal turun
  setelah split, aksesibilitas Lighthouse ≥ 95, halaman terindeks, dan kartu berbagi untuk semua
  URL. Tambah Lighthouse CI dan smoke test Playwright untuk seluruh 117 rute (tanpa console error,
  gambar tidak rusak, judul unik). Pengukuran awal dilakukan di desktop; pengukuran mobile/LCP p75
  lapangan menyusul.
- [ ] **Kompatibilitas lintas browser.** Jalankan seluruh test Playwright di Firefox dan WebKit
  setelah Tahap 2, lalu perbaiki perbedaan perilaku yang ditemukan.
- [ ] **Pemeriksa aset yang benar.** Sesuaikan dengan `src/data/*.ts` + `src/data/manifest.json`;
  periksa file benar-benar ada, atribusi gambar/audio lengkap, dan lisensi tampil di halaman Kredit.
  Hitung status tersedia hanya setelah semua validasi lolos.
- [ ] **Perawatan berkala.** Pantau tautan eksternal (Commons, PBDB, museum) dan perbarui aset yang
  rusak. Analytics privasi (tanpa cookie) hanya boleh ditambah setelah copy "tanpa pelacakan"
  diubah agar tetap jujur.
- [ ] **Pertahankan prinsip.** Tanpa iklan, akun, atau cookie pelacak; favorit lokal; pemisahan
  fakta vs cerita; label perkiraan dan "masih diperdebatkan"; kredit aset per gambar/audio.
