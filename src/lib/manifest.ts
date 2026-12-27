import { items, umum, versi, dibuat, catatan } from "../data/manifest-data.ts";

export interface ImageSource {
  file: string;
  pageUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
}
export interface ImageAsset {
  path: string; // lokasi berkas di proyek
  url: string; // URL relatif di web
  alt: string;
  status: "tersedia" | "placeholder";
  source: ImageSource | null;
  jenis: "fosil" | "rekonstruksi" | "lain"; // "lain" = tidak ditampilkan sebagai bukti fosil
  catatan?: string; // mis. peringatan rekonstruksi kurang akurat/usang
}
export interface AudioSource {
  title: string;
  author: string;
  pageUrl: string;
  license: string;
  licenseUrl: string;
}
export interface AudioAsset {
  url: string;
  status: "tersedia" | "placeholder";
  transcript: string | null;
  label: string | null; // mis. "Rekonstruksi suara, bukan rekaman asli"
  source: AudioSource | null;
}
export interface Sumber {
  judul: string;
  url: string;
  jenis: string;
}
export interface AsetGaleri {
  utama: ImageAsset;
  fosil: ImageAsset | null;
  rekonstruksi: ImageAsset | null;
}
export interface ManifestItem {
  image: ImageAsset;
  rekonstruksi: ImageAsset | null;
  audio: AudioAsset;
  sumber: Sumber[];
}
export interface Manifest {
  versi: number;
  dibuat: string;
  catatan: string;
  umum: Sumber[];
  items: Record<string, ManifestItem>;
}

export const manifest: Manifest = {
  versi,
  dibuat,
  catatan,
  umum,
  items: items as unknown as Manifest["items"],
};

/** Entri manifest; bila belum ada (dinosaurus baru), buat bawaan berstatus placeholder. */
export function getAssets(id: string, nama: string): ManifestItem {
  const found = (items as unknown as Record<string, ManifestItem>)[id];
  if (found) {
    return found;
  }
  return {
    image: {
      path: `public/assets/dinosaurs/${id}.webp`,
      url: `assets/dinosaurs/${id}.webp`,
      alt: `Gambar ${nama}`,
      status: "placeholder",
      source: null,
      jenis: "fosil",
    },
    rekonstruksi: null,
    audio: {
      url: `assets/audio/${id}.mp3`,
      status: "placeholder",
      transcript: null,
      label: null,
      source: null,
    },
    sumber: [],
  };
}

/** Pilihan aset untuk kartu/utama: fosil prioritas, kalau tidak ada gunakan rekonstruksi. */
export function pilihAsetUtama(a: ManifestItem): ImageAsset {
  return pilihGaleri(a).utama;
}

/** Pisahkan aset galeri: utama, fosil, dan rekonstruksi. */
export function pilihGaleri(a: ManifestItem): AsetGaleri {
  const image = a.image;
  const rek = a.rekonstruksi;
  const rekUtama = image.status === "tersedia" && image.jenis === "rekonstruksi";
  if (rekUtama) {
    return { utama: image, fosil: null, rekonstruksi: image };
  }
  const fosilUsable = image.status === "tersedia" && image.jenis !== "lain";
  const rekUsable = rek?.status === "tersedia" && !!rek.source;
  const utama = fosilUsable ? image : rekUsable ? rek! : image;
  return { utama, fosil: fosilUsable ? image : null, rekonstruksi: rekUsable ? rek : null };
}
