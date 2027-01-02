import { useState } from "react";
import type { Dino } from "../data/types";
import type { ImageAsset } from "../lib/manifest";
import { emojiFor, PERIODE_INFO } from "../lib/info";
import { getAssets, pilihAsetUtama } from "../lib/manifest";

interface Props {
  dino: Dino;
  asset?: ImageAsset;
  className?: string;
  fit?: "cover" | "contain";
  eager?: boolean;
  compact?: boolean;
  sizes?: string;
}

/**
 * Menampilkan gambar dinosaurus. Jika berkas kosong, rusak, atau tidak ditemukan,
 * browser memicu onError dan komponen menampilkan placeholder visual yang jelas
 * berlabel "Gambar belum tersedia" (bukan gambar palsu).
 */
export function DinoImage({ dino, asset, className = "", fit = "cover", eager = false, compact = false, sizes }: Props) {
  const aset = asset ?? pilihAsetUtama(getAssets(dino.id, dino.nama));
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const srcSet = aset.src480 && aset.width ? `${aset.src480} 480w, ${aset.url} ${aset.width}w` : undefined;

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
        src={aset.url}
        srcSet={srcSet}
        sizes={srcSet ? sizes : undefined}
        width={aset.width}
        height={aset.height}
        alt={aset.alt}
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
