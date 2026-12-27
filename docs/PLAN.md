# Rencana Perbaikan — Hasil Audit

Acuan: `AUDIT.md` (temuan 1–11) dan audit kedua (12 temuan, Fase 4). Urutan pengerjaan mengikuti
prioritas: benar → aman → teruji → cepat → ramping. Setiap fase diakhiri dengan pemeriksaan dan satu
commit terpisah (bila diminta).

**Status (2026-12-27):** Fase 1 (temuan 1–3) selesai di commit `7d68785`; Fase 2 (temuan 4–9)
selesai di commit `6435b5a`; Fase 3 (temuan 10–11) selesai di commit `5284315`; Fase 4 (tindak
lanjut audit kedua, 12 temuan) selesai di commit `7837218`; Opsi B (foto fosil + rekonstruksi
artistik) selesai di commit `7af1af7`. **Opsi 1 (verifikasi fakta/gambar) dan Opsi 3 (audio CC0)
selesai dikerjakan dan di-commit 2026-12-27 di `b9d7f12`** (rincian di bagian "Tindak lanjut di luar rencana").
Pemeriksaan terakhir setelah Opsi 1 dan 3 lolos: `npm run lint`, `npm run typecheck`,
`npm run test:scripts` (5 test), `npm test` (5 test skrip + 18 test Playwright), `npm run build`
(617,69 kB / 134,51 kB gzip), dan `npm audit` (0 kerentanan); `scripts/out/verify.txt` tidak
memuat `<<` (7 selisih PBDB dijelaskan sebagai `catatan:`). Ringkasan lanjutan ada di `AGENTS.md`.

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

**Berikutnya:** mulai dari item 4. Lihat `AGENTS.md` untuk status, perintah, dan jebakan teknis
terkini.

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
- [ ] **Opsi 4 — 8 gambar utama placeholder** (`cetiosaurus`, `shunosaurus`, `archaeopteryx`,
  `anchiornis`, `minmi`, `leaellynasaura`, `tawa`, `saturnalia`): cari pengganti yang layak atau
  pertahankan placeholder jujur.
- [ ] **Opsi 6 — 5 rekonstruksi bertanda kurang akurat/usang**: tinjau ulang atau ganti.
- [ ] Pengujian Firefox/WebKit dan hosting subpath.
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
