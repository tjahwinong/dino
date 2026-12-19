import raw from "../data/manifest.json";

export interface ImageSource {
  file: string;
  pageUrl: string;
  author: string;
  credit: string;
  license: string;
  licenseUrl: string;
  description: string;
}
export interface ImageAsset {
  path: string; // lokasi berkas di proyek
  url: string; // URL relatif di web
  alt: string;
  status: "tersedia" | "placeholder";
  needsReplacement: boolean;
  modified: boolean;
  modification: string;
  source: ImageSource | null;
}
export interface AudioAsset {
  path: string;
  url: string;
  status: "tersedia" | "placeholder";
  needsReplacement: boolean;
  transcript: string | null;
  label: string | null; // mis. "Rekonstruksi suara, bukan rekaman asli"
  modified: boolean;
  source: { title: string; author: string; pageUrl: string; license: string; licenseUrl: string } | null;
}
export interface Sumber {
  judul: string;
  url: string;
  jenis: string;
}
export interface ManifestItem {
  id: string;
  nama: string;
  image: ImageAsset;
  audio: AudioAsset;
  sumber: Sumber[];
  verifikasi: { wikipedia: boolean; pbdb: boolean; nhm: boolean };
}
export interface Manifest {
  versi: number;
  dibuat: string;
  catatan: string;
  umum: Sumber[];
  items: Record<string, ManifestItem>;
}

export const manifest = raw as unknown as Manifest;

/** Entri manifest; bila belum ada (dinosaurus baru), buat bawaan berstatus placeholder. */
export function getAssets(id: string, nama: string): ManifestItem {
  const found = manifest.items[id];
  if (found) return found;
  return {
    id,
    nama,
    image: {
      path: `public/assets/dinosaurs/${id}.webp`,
      url: `assets/dinosaurs/${id}.webp`,
      alt: `Gambar ${nama}`,
      status: "placeholder",
      needsReplacement: true,
      modified: false,
      modification: "",
      source: null,
    },
    audio: {
      path: `public/assets/audio/${id}.mp3`,
      url: `assets/audio/${id}.mp3`,
      status: "placeholder",
      needsReplacement: true,
      transcript: null,
      label: null,
      modified: false,
      source: null,
    },
    sumber: [],
    verifikasi: { wikipedia: false, pbdb: false, nhm: false },
  };
}
