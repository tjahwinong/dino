# Laporan Audit Repositori — Jelajah Dino

Tanggal audit: 2026-12-19
Ruang lingkup: seluruh repositori (aplikasi `src/`, data, aset, skrip `scripts/`, konfigurasi build/lint/test, `README.md`).

> **Status tindak lanjut (2026-12-20):** Temuan 1–3 sudah diperbaiki pada Fase 1 (commit
> `7d68785`); temuan 4–9 selesai pada Fase 2 (commit `6435b5a`); temuan 10–11 selesai pada Fase 3
> (commit `5284315`). Audit kedua (12 temuan) sudah ditindaklanjuti di Fase 4 dan sudah di-commit.
> Rincian dan hasil pemeriksaan ada di `PLAN.md`. Isi laporan di bawah dipertahankan sebagai
> catatan audit awal. Ringkasan lanjutan untuk sesi baru ada di `AGENTS.md`.
>
> Setelah Fase 4, pekerjaan di luar rencana selesai: **Opsi B** — foto fosil dan rekonstruksi
> artistik ditampilkan bersama (commit `7af1af7`, 17 test Playwright lolos). Skema manifest versi 2
> diperluas (`image` + `rekonstruksi`, bidang `jenis`), 113 gambar rekonstruksi dikonversi ke WebP,
> `Detail`/`Kredit` ditambahi, dan tes serta dokumen diperbarui.
>
> **2026-12-27 (commit `b9d7f12`):** Opsi 1 dan 3 selesai. Seluruh 117 artikel Wikipedia dan 224
> sumber gambar Commons diverifikasi langsung (semua lisensi terbuka); data, judul Wikipedia, dan
> gambar Miragaia/Tawa/Saturnalia diperbaiki, termasuk penggantian gambar Miragaia dengan foto fosil
> CC BY-SA 3.0 dan placeholder jujur untuk Tawa/Saturnalia (total 8 placeholder gambar utama).
> Audio kini memakai 10 efek suara generik CC0 Freesound yang dipetakan lewat
> `scripts/audio-catalog.json` untuk semua 117 entri, dengan label jelas "Efek suara rekaan — bukan
> rekaman asli hewan purba." Pemeriksaan: lint, typecheck, 5 test skrip, 18 test Playwright, build
> 617,69 kB / 134,51 kB gzip, audit 0; detail di `AGENTS.md` dan `PLAN.md`.
>
> **2026-12-29:** Opsi 6 selesai. Dari lima rekonstruksi ber-flag Commons,
> `sinosauropteryx` diganti dengan karya Conty (CC BY 3.0) dan `saturnalia` dengan karya CaetaMS
> (CC BY-SA 4.0); `lufengosaurus`, `minmi`, dan `chasmosaurus` dipertahankan dengan `catatan`
> peringatan yang lebih spesifik karena tidak ada pengganti layak. Test Playwright pengganti
> ditambahkan (total 19 test); pemeriksaan lolos (lint, typecheck, 5 test skrip, 19 Playwright,
> build 617,59 kB / 134,51 kB gzip, audit 0); detail di `AGENTS.md` dan `PLAN.md`.
>
> **2026-12-29 (lanjutan):** kredit sumber audio per pemutar ditambahkan di commit `9ed930b`
> (`Suara: … · platform · lisensi`; tautan penulis, platform, dan lisensi). Rencana berikutnya yang
> dipilih adalah **Opsi 7 — infrastruktur audio aman** (kemudian selesai di-commit `7b40f5e`;
> rincian di `PLAN.md`). Pada tahap itu `docs/peningkatan/` hanya berisi `sitasi.json`; artefak
> perencanaan lain sudah dihapus.
>
> **2026-12-29 (lanjutan):** footer dedikasi ditambahkan di commit `35f66ce`. Naskah cerita fiksi
> Revisi 2 diterapkan ke 117 entri (`cerita-baru.md` disinkronkan, `scripts/cerita.test.mjs`
> menjaga format dan pelunakan klaim, `tests/app.spec.ts` memeriksa naskah baru di halaman detail);
> `cerita-baru.json` dan `check-cerita.mjs` sementara dihapus setelah integrasi. Pemeriksaan lolos:
> lint, typecheck, 7 test skrip, 20 test Playwright, build 665,00 kB / 147,59 kB gzip, audit 0.
> `docs/peningkatan/` kini berisi `sitasi.json`, `cerita-baru.md`, dan `catatan-fact-check.md`.
>
> **2026-12-31:** Opsi 7 bagian 7.1–7.4 selesai dikerjakan (kemudian di-commit `7b40f5e`). Skema audio
> mendapat field opsional (`fallbackUrl`, `durasi`, `alasan`, `sitasi`, `slot`, `varian`),
> `build-manifest.mjs` menormalisasi katalog (`file`/`url`, `fallback`, `kelompok` string/array,
> `khusus` menang) serta memvalidasi sitasi dan `pola_terlarang`, `resolveAudio()` memilih varian
> deterministik lewat `getAssets()`, dan `AudioPlayer` menampilkan `<source>` fallback serta `alasan`
> hanya bila ada. Metadata 10 audio lama juga dilengkapi: setiap entri `suara` di
> `scripts/audio-catalog.json` kini memiliki `alasan` dan `sitasi` (`senter2008`, ditambah
> `riede2016` untuk entri dinosaurus). 7.5 selesai: `scripts/check-audio.mjs` memeriksa katalog
> dan manifest audio (field wajib, berkas, `source`, lisensi, id sitasi, `pola_terlarang`,
> pemetaan `kelompok`/`khusus`); `npm run check:audio` berjalan dengan `--strict`. Test: 11 test
> skrip + 23 Playwright (termasuk 117 halaman audio lama tanpa error konsol); build 687,17 kB /
> 149,39 kB gzip; `manifest.json` 315.856 byte (+24.440 byte dari metadata); `npm audit` saat itu
> melaporkan 1 kerentanan moderat `minimatch` (kemudian 0 setelah `npm audit fix`). Rincian di
> `AGENTS.md` dan `PLAN.md`.
>
> **2026-12-31 (lanjutan):** Opsi 7 di-commit `7b40f5e`; **Tahap 1 “Quick wins”** dari `PLAN.md`
> selesai dikerjakan dan di-commit `d178878`. Router pindah ke History API dengan redirect hash lama;
> meta/JSON-LD per halaman dari `src/lib/meta.ts` + `Seo`; 122 kartu OG JPEG + favicon/manifest web;
> sitemap 122 URL + robots; 123 HTML statis + `dist/404.html`; urutan build OG/sitemap → Vite →
> inject head; hero kontras memadai; header mobile 64 px dengan drawer aksesibel; copy dan footer
> diselaraskan. Keputusan produksi: `https://dino.kaderjenengan.xyz` (Cloudflare Pages dari GitHub,
> root subdomain), belum ada kanal kontak publik. Test: 14 skrip + 27 Playwright; build
> 699,03 kB / 153,09 kB gzip; `npm audit` kini 0 kerentanan setelah `npm audit fix` (minimatch
> 11.0.31, `@isaacs/nonrecursive-glob-match` 1.1.14; `package-lock.json` sudah di-commit).
>
> **2027-01-02:** Tahap 2 butir 1 `PLAN.md` selesai dikerjakan dan sudah di-commit.
> `vite-plugin-singlefile` dilepas; JS/CSS ber-hash di `dist/static/` (`assetsDir: "static"` +
> chunk `vendor`), rute selain Beranda dimuat `React.lazy` + `Suspense`, `src/lib/filters.ts`
> dipisah dari halaman, `public/_headers` mengatur cache Cloudflare Pages (`/static/*` immutable,
> `/assets/*` must-revalidate), dan `AudioPlayer` memakai cek `readyState` + listener native agar
> audio dari cache tidak tertahan "Memeriksa audio…". Muat awal Beranda turun dari 153,09 kB gzip
> menjadi ± 143,2 kB gzip (dua permintaan JS + CSS); `dist/index.html` 0,96 kB. Test: 15 skrip
> (+1 di `seo.test.mjs`) + 27 Playwright; lint, typecheck, `check:audio` ketat, build, audit 0.
>
> **2027-01-02 (Tahap 2 butir 2):** token `--font-sans` tidak lagi menyebut "Nunito" yang tidak
> pernah dimuat; aplikasi memakai tumpukan font sistem (`ui-rounded`, `Segoe UI`, `system-ui`,
> dst.) tanpa webfont tambahan. CSS build 29,87 kB / 6,16 kB gzip; lint, typecheck, 15 test skrip,
> 27 Playwright, dan build lolos. Sudah di-commit `102188d`.
>
> **2027-01-02 (Tahap 2 butir 3):** varian gambar responsif 480 px untuk 220 gambar (total 4.154
> kB vs 9.830 kB berkas asli), metadata `width`/`height`/`src480` di manifest, `srcset`/`sizes`/
> `loading="lazy"` (kecuali hero) di `DinoImage`, plus script `build:responsive` dan test
> `responsif.test.mjs`/Playwright baru (16 test skrip + 28 Playwright). Bootstrap JS 79,02 kB gzip
> (+2,26 kB). AVIF diukur (-33% pada sampel 480 px) tetapi belum dipakai. Sudah di-commit.
>
> **2027-01-02 (Tahap 3 Opsi 4, sudah di-commit):** enam gambar utama placeholder diganti foto
> fosil/kerangka berlisensi terbuka dari Wikimedia Commons (`cetiosaurus`, `shunosaurus`,
> `archaeopteryx`, `anchiornis`, `minmi`, `leaellynasaura`), masing-masing dengan varian 480 px;
> `minmi` (tulang kaki holotipe) dan `leaellynasaura` (tengkorak holotipe) memakai `image.catatan`
> agar keterbatasan foto tetap terlihat. `build-manifest.mjs` kini mempertahankan `image.catatan`.
> Gambar utama tersedia 115/117; `tawa` dan `saturnalia` tetap placeholder jujur karena Commons
> tidak menyediakan foto fosil (hanya rekonstruksi/gambar kerangka). Test: 16 skrip + 29 Playwright;
> manifest 341.044 byte; bootstrap JS 455,31 kB / 79,70 kB gzip; build, lint, typecheck,
> `check:audio`, dan `npm audit` 0 lolos. Detail di `AGENTS.md` dan `PLAN.md`.

## Ringkasan

Aplikasi web statis React (React 19 + TypeScript + Vite 7 + Tailwind CSS 4, aset ber-hash dipisah
per rute di `dist/static/`).
Isi: ensiklopedia 117 entri (112 dinosaurus + 5 hewan prasejarah lain), beranda, filter/pencarian,
detail, garis waktu, kuis 10 soal, favorit di `localStorage`, dan halaman kredit. Tanpa server,
tanpa akun, tanpa pelacakan.

**Asumsi beban:** banyak pengunjung anonim yang saling terpisah, masing-masing memakai browsernya
sendiri (perangkat rumah/sekolah); satu pengelola menjalankan skrip riset sesekali. Tidak ada
state bersama antar-pengguna.

**Pemeriksaan yang dijalankan (semua lolos sebelum audit ini ditulis):**

- `npm run lint`
- `npm run typecheck`
- `npm run build` — `dist/index.html` 559.837 byte (126.141 byte gzip) + aset
- `npm test` — 6 test Playwright (Chromium)
- `npm audit` — 0 kerentanan
- Pemeriksaan konsistensi data via Node: 117 entri ↔ 117 manifest, 0 ID duplikat, 0 field enum
  tidak valid, 0 rentang waktu terbalik, 0 hash gambar duplikat, semua lisensi gambar termasuk
  kategori terbuka (Public Domain, CC0, CC BY, CC BY-SA).
- Uji manual Playwright sementara (tidak dikomit): kartu periode di Beranda → Garis Waktu memilih
  periode yang benar; simulasi `sessionStorage` diblokir.

**Kesimpulan:** inti aplikasi sehat; tidak ada lubang keamanan atau masalah skala. Perbaiki temuan
1, 2, dan 3 lebih dulu.

**Peluang ramping:** -10 baris kode dan -2 dependency.

---

## Harus diperbaiki

### 1. Halaman Garis Waktu kosong saat browser memblokir penyimpanan

- **Lokasi:** `src/pages/Timeline.tsx:13-17`, `src/pages/Home.tsx:102`
- **Apa ini:** Garis Waktu menyimpan periode yang dipilih di `sessionStorage` (penyimpanan browser
  per tab).
- **Masalah:** Bila penyimpanan diblokir (mis. browser sekolah yang dikunci, iframe, sebagian mode
  privasi), `sessionStorage.getItem` melempar error saat render. Hasil uji Playwright: seluruh
  halaman jadi kosong dengan error `denied`. Kartu periode di Beranda juga menulis tanpa penjagaan.
- **Perbaikan:** Baca/hapus/tulis lewat blok `try/catch`; jika gagal, pakai nilai cadangan `"jura"`
  dan abaikan kegagalan tulis (sekitar 6 baris, tanpa berkas baru).
- **Jika dilewati:** Sebagian pengguna yang peduli privasi di perangkat sekolah melihat halaman
  kosong saat membuka Garis Waktu.
- **Status (2026-12-19):** Selesai — `Timeline.tsx` dan `Home.tsx` memakai `try/catch`; dua test
  Playwright terkait lolos.

### 2. Kuis bisa menandai jawaban benar sebagai salah

- **Lokasi:** `src/pages/Quiz.tsx:67-71`, `src/data/dinos-jura.ts:250`,
  `src/data/dinos-kapur-1.ts:34,186`
- **Apa ini:** Soal "Apa arti nama …?" membentuk tiga pengecoh dari arti nama dinosaurus lain.
- **Masalah:** Tiga dinosaurus memakai arti `"kadal berduri"` dan dua memakai `"mendekati kadal"`.
  Jika pengecoh punya teks sama dengan jawaban benar, dua tombol menampilkan kata yang sama.
  Indeks benar dicari dengan `indexOf`, sehingga menekan salinan kedua dihukumi salah.
- **Perbaikan:** Saat memilih pengecoh, buang entri dengan arti yang sama:
  `dArti.filter(x => x.id !== d.id && x.arti !== d.arti)`. Satu kondisi.
- **Jika dilewati:** Sebagian kecil kuis menampilkan tombol kembar dan salah menilai jawaban benar.
- **Status (2026-12-19):** Selesai — pengecoh disaring berdasarkan `id` dan `arti` unik; test
  `buildRound` kasus bentrok arti lolos.

### 3. 16 rentang waktu bertentangan dengan pemeriksaan database proyek sendiri

- **Lokasi:** `scripts/out/verify.txt:15,45,66`; data antara lain
  `src/data/dinos-jura.ts:138`, `src/data/dinos-kapur-1.ts:63`,
  `src/data/dinos-kapur-2.ts:69`
- **Apa ini:** Setiap dinosaurus punya rentang usia (`mya`) yang tampil di kartu dan halaman detail.
  Skrip riset membandingkannya dengan Paleobiology Database (PBDB).
- **Masalah:** 16 entri selisih lebih dari 2 juta tahun dari rentang PBDB. Contoh: Monolophosaurus
  ditulis 170–160 padahal PBDB 165,3–161,5; Argentinosaurus 110–94 vs 110,1–106,3; Utahraptor
  139–130 vs 137,05–132,6. Daftar lengkap (16): `monolophosaurus`, `tuojiangosaurus`,
  `giganotosaurus`, `argentinosaurus`, `utahraptor`, `microraptor`, `minmi`, `muttaburrasaurus`,
  `leaellynasaura`, `patagotitan`, `dreadnoughtus`, `amargasaurus`, `ouranosaurus`,
  `gigantoraptor`, `suchomimus`, `mussaurus`.
- **Perbaikan:** Periksa tiap entri ke PBDB dan sumber rujukannya, lalu perbaiki `mya` di berkas data.
  Jalankan ulang `build-manifest` dan pastikan tidak ada lagi tanda `<<` di `verify.txt`.
- **Jika dilewati:** Anak membaca angka yang bertentangan dengan database yang dikutip aplikasi, dan
  laporan verifikasi terus menandai entri tersebut.
- **Status (2026-12-19):** Selesai — 16 entri diperiksa dan diperbarui; `verify.txt` tanpa `<<`.
  Tujuh selisih PBDB yang masih ada dijelaskan di `ragu` dan dicatat sebagai `catatan:`; sumber
  Wikipedia Minmi dibetulkan ke `Minmi paravertebra`.

---

## Sebaiknya diperbaiki

### 4. Skrip perawatan diam-diam melewatkan entri bila format teks berubah

- **Lokasi:** `scripts/build-manifest.mjs:10-16`, `scripts/fetch-assets.mjs:22-32`
- **Apa ini:** Kedua skrip membaca berkas data TypeScript baris per baris dengan regex.
- **Masalah:** Skrip mewajibkan `id`, `nama`, dan `ilmiah` dalam satu baris, dan `wiki` hanya
  terbaca bila berada di baris yang sama. Jika kontributor menulis entri baru beberapa baris atau
  menaruh `wiki` terpisah, entri dianggap tidak ada: gambar tidak diambil, manifest tidak dibuat,
  tanpa peringatan.
- **Perbaikan:** Pisahkan berkas menjadi blok per entri pada batas `id:` lalu baca field per blok,
  atau jadikan katalog sumber JSON. Tambahkan satu test untuk parser dengan contoh multi-baris.
- **Jika dilewati:** Dinosaurus baru bisa ditambahkan dengan benar di kode tetapi tidak pernah
  mendapat aset atau sumber.
- **Status (2026-12-20):** Selesai — parser bersama `scripts/lib/parse-data.mjs` dipakai kedua
  skrip, membaca entri multi-baris dan `wiki` di baris terpisah; test `node --test` 3 test lolos.

### 5. Pengambil gambar butuh ImageMagick, gagal diam-diam, dan tidak mencoba ulang

- **Lokasi:** `scripts/fetch-assets.mjs:83,120-123`
- **Apa ini:** Skrip mengunduh gambar lalu mengonversinya dengan perintah luar `convert`.
- **Masalah:** Jika ImageMagick tidak terpasang, setiap kandidat melempar error yang ditelan, lalu
  entri disimpan sebagai `done` tanpa gambar. Jalankan ulang tidak menolong karena entri dilewati
  (`done && wikiOk`). README tidak menyebut ImageMagick.
- **Perbaikan:** Cek `convert -version` sekali di awal dan berhenti dengan pesan jelas. Jangan tandai
  entri selesai bila tidak ada gambar karena alat bermasalah. Tulis kebutuhannya di README.
- **Jika dilewati:** Pengelola baru melihat `no-img` tanpa sebab dan tidak bisa mengambil ulang
  kecuali tahu harus menghapus berkas cache.
- **Status (2026-12-20):** Selesai — `convert -version` dicek di awal dan berhenti dengan pesan
  jelas; kegagalan konversi tidak menandai entri `done`; kebutuhan ImageMagick ada di README.

### 6. Skrip rebuild tidak memberi petunjuk saat cache hilang

- **Lokasi:** `scripts/build-manifest.mjs:6`
- **Apa ini:** Skrip membaca `scripts/out/found.json` di baris pertama.
- **Masalah:** `scripts/out/` diabaikan Git. Di clone baru, menjalankan
  `node scripts/build-manifest.mjs` seperti saran README gagal dengan `ENOENT`.
- **Perbaikan:** Periksa keberadaan berkas di awal dan cetak satu baris: jalankan
  `fetch-assets.mjs` dulu. Atau simpan `found.json` kecil di repo bila itu catatan riset.
- **Jika dilewati:** Kontributor baru mendapat error mentah saat mengikuti README.
- **Status (2026-12-20):** Selesai — `build-manifest.mjs` mencetak petunjuk `fetch-assets.mjs`
  lalu keluar kode 1 saat `scripts/out/found.json` tidak ada.

### 7. Test belum memeriksa penilaian kuis; logika filter belum dites

- **Lokasi:** `tests/app.spec.ts:50-62`
- **Apa ini:** Test kuis menekan jawaban pertama 10 kali lalu hanya mengecek halaman hasil muncul.
- **Masalah:** Pengecekan skor menerima `0 / 10`, jadi bila penentuan jawaban benar rusak total,
  test tetap lolos. Ganti tab "Bukan dinosaurus", filter dropdown, reset, dan parser data juga
  belum dites.
- **Perbaikan:** Di test kuis, hitung jawaban yang ditandai benar dari umpan balik lalu samakan
  dengan skor akhir. Tambah satu test ganti kategori + filter.
- **Jika dilewati:** Regresi pada kuis dan filter lolos tanpa ketahuan.
- **Status (2026-12-20):** Selesai — test kuis mencocokkan hitungan umpan balik dengan skor akhir;
  test kategori "Bukan dinosaurus", filter, dan reset ditambahkan; test parser ikut dijalankan.

### 8. README belum memuat tooling baru dan kebutuhan skrip

- **Lokasi:** `README.md:6-12`
- **Apa ini:** README hanya mencantumkan `dev`, `build`, `preview`.
- **Masalah:** `npm run lint`, `npm run typecheck`, `npm test`, `npx playwright install chromium`,
  dan kebutuhan ImageMagick tidak terdokumentasi. Clone baru yang menjalankan `npm test` gagal
  karena browser belum terpasang.
- **Perbaikan:** Tambahkan perintah dan kebutuhan itu di bagian "Menjalankan".
- **Jika dilewati:** Onboarding mengandalkan tebakan.
- **Status (2026-12-20):** Selesai — README memuat Node, lint, typecheck, test, test:scripts,
  Playwright Chromium, build, preview, dan kebutuhan ImageMagick.

### 9. Helper, dua paket, dan satu ekspor tidak terpakai

- **Lokasi:** `src/utils/cn.ts:1-6`, `package.json:12-13`, `src/lib/router.tsx:22-24`
- **Apa ini:** `cn()` menggabungkan kelas CSS dengan `clsx` dan `tailwind-merge`; `navigate()`
  mengubah rute hash.
- **Masalah:** Tidak ada berkas yang mengimpor `cn`, `clsx`, atau `tailwind-merge`; tidak ada yang
  memanggil `navigate`. Pencarian dilakukan di seluruh repositori termasuk test dan konfigurasi.
- **Perbaikan:** Hapus `src/utils/cn.ts`, hapus `clsx` dan `tailwind-merge` dari `package.json`,
  hapus `navigate` beserta namanya di daftar allow ESLint.
- **Jika dilewati:** Pembaca dan proses instalasi membawa kode yang tidak pernah jalan.
- **Status (2026-12-20):** Selesai — `src/utils/cn.ts`, `navigate`, `clsx`, dan `tailwind-merge`
  dihapus; `npm ls` tidak lagi memuat keduanya.

---

## Baik untuk nanti

### 10. Tautan "Dinosaurus lain" bisa menuju bukan dinosaurus

- **Lokasi:** `src/pages/Detail.tsx:9,159-166`
- **Apa ini:** Tombol sebelumnya/berikutnya di bawah halaman detail menelusuri seluruh 117 entri.
- **Masalah:** Daftar mencakup 5 hewan bukan dinosaurus, jadi tautan berikutnya setelah Dilophosaurus
  adalah Dimetrodon dengan label "Dinosaurus lain". Contoh: buka `#/dino/dilophosaurus`.
- **Perbaikan:** Susun daftar sebelumnya/berikutnya sesuai kategori entri aktif, atau ganti label
  menjadi "Entri lain".
- **Jika dilewati:** Tautan bertentangan dengan peringatan aplikasi sendiri.
- **Status (2026-12-20):** Selesai — daftar sebelum/berikutnya disaring per kategori dan label
  navigasi menyesuaikan; test Playwright untuk Dilophosaurus dan Pteranodon lolos.

### 11. Manifest membawa field yang tidak pernah dibaca UI

- **Lokasi:** `src/data/manifest.json`, `src/lib/manifest.ts:12-44`
- **Apa ini:** Manifest menambah sekitar 30 KB teks ke bundel HTML tunggal (berkas 235 KB, 22 KB
  gzip) dan di-inline untuk setiap pengunjung.
- **Masalah:** Field `id`, `nama`, `verifikasi`, `credit` gambar, `description` gambar, dan `modified`
  tidak dibaca aplikasi. Menghapusnya memangkas sekitar 30 KB mentah / 3,7 KB gzip.
- **Perbaikan:** Berhenti menulis field itu di `scripts/build-manifest.mjs` dan hapus dari
  antarmuka TypeScript. Simpan hanya di laporan audit bila perlu.
- **Jika dilewati:** Setiap halaman mem-parse dan mengunduh data yang tidak ditampilkan. Dampak kecil.
- **Status (2026-12-20):** Selesai — field tak terpakai dihentikan penulisannya dan dihapus dari
  tipe; `manifest.json` 235.900 → 195.082 byte, `dist/index.html` 561,47 → 527,94 kB (gzip
  126,80 → 123,15 kB).

---

## Tidak diperiksa

- Kebenaran ilmiah tiap fakta, nama, lafal, dan ukuran terhadap sumber luar.
- Kesesuaian subjek gambar dengan nama hewan, dan verifikasi lisensi langsung ke Wikimedia Commons.
- Peramban Firefox/WebKit, hosting di subpath, dan jaringan lambat.
- `package-lock.json` baris per baris.
- Pemutaran audio asli: seluruh 117 berkas audio masih placeholder kosong (sesuai desain).
