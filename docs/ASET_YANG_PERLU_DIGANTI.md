# Aset yang perlu diganti

Dibuat otomatis oleh `scripts/build-manifest.mjs` pada 2027-01-02.

- Gambar utama/fosil tersedia: **115 dari 117** entri
- Gambar utama/fosil belum ditemukan (berkas kosong sudah dibuat): **2**
- Rekonstruksi artistik tersedia: **117 dari 117** entri (termasuk entri yang gambar utamanya sudah merupakan rekonstruksi)
- Audio tersedia: **117** · belum tersedia: **0** (efek suara rekaan CC0 bersama dari `scripts/audio-catalog.json`, bukan rekaman asli)

Cara mengganti: timpa berkas kosong dengan berkas asli bernama sama, lalu perbarui entri di `src/data/manifest.json` (status → `tersedia`, isi `source`, lisensi, atribusi) atau jalankan ulang skrip. Berkas rekonstruksi diletakkan di `public/assets/dinosaurs/rekonstruksi/<id>.webp`. Efek suara rekaan diatur di `scripts/audio-catalog.json` dan disimpan bersama di `public/assets/audio/<slug>.mp3`.

## Gambar utama yang belum ditemukan

- [ ] `tawa` — Tawa → `public/assets/dinosaurs/tawa.webp` (rekonstruksi tetap ditampilkan bila tersedia)
- [ ] `saturnalia` — Saturnalia → `public/assets/dinosaurs/saturnalia.webp` (rekonstruksi tetap ditampilkan bila tersedia)

## Rekonstruksi yang belum ditemukan

Tidak ada.

## Audio yang belum ditemukan

Tidak ada. Semua entri memakai efek suara rekaan berlisensi CC0; dinosaurus tidak punya rekaman asli dan setiap pemutar memberi label rekaan.
