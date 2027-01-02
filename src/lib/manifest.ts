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
  width?: number; // dimensi asli berkas (px), diisi build-manifest untuk mencegah pergeseran tata letak
  height?: number;
  src480?: string; // varian 480 px untuk srcset bila tersedia
  catatan?: string; // mis. peringatan rekonstruksi kurang akurat/usang
}
export interface AudioSource {
  title: string;
  author: string;
  pageUrl: string;
  license: string;
  licenseUrl: string;
}
export interface AudioVariant {
  url: string;
  fallbackUrl?: string;
  durasi?: number;
  transcript: string | null;
  label: string | null;
  source: AudioSource | null;
}
export interface AudioAsset {
  url: string;
  fallbackUrl?: string;
  durasi?: number;
  alasan?: string;
  sitasi?: string | string[];
  slot?: string;
  varian?: AudioVariant[];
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

function hashId(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Pilih satu varian audio secara deterministik berdasarkan ID, termasuk kredit sumbernya. */
function resolveAudio(id: string, audio: AudioAsset): AudioAsset {
  if (!audio.varian || audio.varian.length === 0) return audio;
  const v = audio.varian[hashId(id) % audio.varian.length];
  return {
    url: v.url,
    status: audio.status,
    transcript: v.transcript,
    label: v.label,
    source: v.source,
    ...(v.fallbackUrl ? { fallbackUrl: v.fallbackUrl } : {}),
    ...(v.durasi !== undefined ? { durasi: v.durasi } : {}),
    ...(audio.alasan ? { alasan: audio.alasan } : {}),
    ...(audio.sitasi ? { sitasi: audio.sitasi } : {}),
    ...(audio.slot ? { slot: audio.slot } : {}),
  };
}

/** Entri manifest; bila belum ada (dinosaurus baru), buat bawaan berstatus placeholder. */
export function getAssets(id: string, nama: string): ManifestItem {
  const found = (items as unknown as Record<string, ManifestItem>)[id];
  if (found) {
    return { ...found, audio: resolveAudio(id, found.audio) };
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
