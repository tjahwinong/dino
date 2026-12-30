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
npm run test:scripts   # test parser data, build-manifest, cerita & check-audio (node --test)
npm test               # test skrip + Playwright; butuh `npx playwright install chromium` sekali
npm run build          # build produksi -> dist/index.html (single-file) + dist/assets/*
npm run preview        # menyajikan hasil build
```

Catatan: aplikasi memuat gambar dari jalur relatif `assets/dinosaurs/<id>.webp` (serta
`assets/dinosaurs/rekonstruksi/<id>.webp`) dan audio dari `assets/audio/<slug>.mp3` (berasal dari
`public/assets/...`). Sajikan seluruh folder `dist/` agar gambar dan audio terlihat. Bila hanya
`index.html` yang disajikan, aplikasi tetap berjalan dan menampilkan placeholder "Gambar belum
tersedia" atau "Audio belum tersedia".

Semua audio saat ini adalah **efek suara rekaan** berlisensi CC0 dari Freesound (bukan rekaman asli
hewan purba), dipetakan ke entri lewat `scripts/audio-catalog.json` dan diberi label jelas di
pemutar serta halaman kredit.

Skrip riset aset (`node scripts/fetch-assets.mjs`) butuh koneksi jaringan dan perintah `convert` dari
[ImageMagick](https://imagemagick.org/) di `PATH` untuk mengonversi gambar ke WebP. Di Windows, pastikan
ImageMagick terpasang karena `convert.exe` bawaan sistem bukan alat yang dipakai. Skrip akan berhenti dengan
pesan jelas bila `convert` tidak ditemukan.

## Struktur

- `src/data/types.ts` — tipe data
- `src/data/dinos-*.ts` — katalog dinosaurus per periode; `non-dinosaurus.ts` — hewan prasejarah lain (kategori terpisah)
- `src/data/catalog.ts` — menggabungkan katalog dan membuang ID duplikat
- `src/data/manifest.json` — **manifest aset terpusat** (jalur, alt text, transkrip, sumber, lisensi, atribusi, status, jenis; `rekonstruksi` untuk gambar rekonstruksi artistik di `public/assets/dinosaurs/rekonstruksi/<id>.webp`)
- `src/pages/*` — Beranda, Ensiklopedia, Detail, Garis Waktu, Kuis, Favorit, Kredit
- `scripts/fetch-assets.mjs` — riset gambar (Wikimedia Commons) + verifikasi (PBDB, NHM, Wikipedia)
- `scripts/audio-catalog.json` — katalog efek suara rekaan CC0 bersama (kelompok + override per ID, `alasan`, `sitasi`)
- `scripts/check-audio.mjs` — QA katalog + manifest audio (`npm run check:audio`, mode ketat)
- `scripts/build-manifest.mjs` — membuat manifest (metadata manual untuk berkas yang sudah ada dipertahankan), placeholder kosong, dan `docs/ASET_YANG_PERLU_DIGANTI.md`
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
   fosil/utama) atau `public/assets/dinosaurs/rekonstruksi/<id>.webp` (rekonstruksi artistik).
   Untuk audio, tambahkan efek suara di `public/assets/audio/<slug>.mp3` dan daftarkan di
   `scripts/audio-catalog.json` (`suara`), lalu petakan lewat `kelompok` atau override `khusus`
   per ID. Override manual per-ID (`public/assets/audio/<id>.mp3`, > 1000 byte) juga didukung.
2. Perbarui entri `id` itu di `src/data/manifest.json`: ubah `status` menjadi `"tersedia"`, lalu isi `source`
   (pembuat, halaman sumber, lisensi, tautan lisensi), `alt` (teks alternatif), dan `jenis`; untuk rekonstruksi isi entri
   `rekonstruksi` (path, url, alt, status, source). Untuk audio isi `transcript` dan `label`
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
