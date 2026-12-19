import { useState } from "react";
import type { Dino } from "../data/types";
import { emojiFor, PERIODE_INFO } from "../lib/info";
import { getAssets } from "../lib/manifest";

interface Props {
  dino: Dino;
  className?: string;
  fit?: "cover" | "contain";
  eager?: boolean;
  compact?: boolean;
}

/**
 * Menampilkan gambar dinosaurus. Jika berkas kosong, rusak, atau tidak ditemukan,
 * browser memicu onError dan komponen menampilkan placeholder visual yang jelas
 * berlabel "Gambar belum tersedia" (bukan gambar palsu).
 */
export function DinoImage({ dino, className = "", fit = "cover", eager = false, compact = false }: Props) {
  const asset = getAssets(dino.id, dino.nama).image;
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={`Gambar ${dino.nama} belum tersedia`}
        className={`flex flex-col items-center justify-center gap-1 bg-gradient-to-br ${PERIODE_INFO[dino.periode].warna} text-earth-700 ${className}`}
      >
        <span aria-hidden="true" className={compact ? "text-4xl" : "text-6xl"}>
          {emojiFor(dino)}
        </span>
        <span className="rounded-full bg-cream-50/80 px-3 py-0.5 text-xs font-bold text-earth-700">Gambar belum tersedia</span>
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden bg-cream-100 ${className}`}>
      {!loaded && <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-cream-200/70" />}
      <img
        src={asset.url}
        alt={asset.alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={(e) => {
          if (e.currentTarget.naturalWidth === 0) setFailed(true);
          else setLoaded(true);
        }}
        onError={() => setFailed(true)}
        className={`absolute inset-0 h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"}`}
      />
    </div>
  );
}
