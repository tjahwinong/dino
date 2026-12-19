import type { ReactNode } from "react";
import type { Dino } from "../data/types";
import { MAKANAN_INFO, PERIODE_INFO } from "../lib/info";
import { useFavorites } from "../lib/favorites";

export function PeriodeChip({ periode }: { periode: Dino["periode"] }) {
  const p = PERIODE_INFO[periode];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold ${p.chip}`}>
      <span aria-hidden="true">{p.emoji}</span>
      {p.nama}
    </span>
  );
}

export function MakananChip({ makan }: { makan: Dino["makan"] }) {
  const m = MAKANAN_INFO[makan];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold ${m.chip}`}>
      <span aria-hidden="true">{m.emoji}</span>
      {makan}
    </span>
  );
}

export function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.7 1.1 5.6 3.2C13.900 6.100 15.600 5 17.600 5 21 5 23.100 8.400 21.600 11.800 19.500 16.400 12 21 12 21z" />
    </svg>
  );
}

export function FavButton({ dino, className = "" }: { dino: Pick<Dino, "id" | "nama">; className?: string }) {
  const fav = useFavorites();
  const on = fav.has(dino.id);
  return (
    <button
      type="button"
      onClick={() => fav.toggle(dino.id)}
      aria-pressed={on}
      aria-label={on ? `Hapus ${dino.nama} dari favorit` : `Tambahkan ${dino.nama} ke favorit`}
      title={on ? "Hapus dari favorit" : "Tambahkan ke favorit"}
      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-sm transition-transform hover:scale-105 active:scale-95 ${
        on ? "border-sun-600 bg-sun-600 text-white" : "border-earth-200 bg-cream-50 text-earth-700 hover:border-sun-600 hover:text-sun-700"
      } ${className}`}
    >
      <HeartIcon filled={on} />
    </button>
  );
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-forest-900 sm:text-3xl">{children}</h2>
      {sub && <p className="mt-1 max-w-3xl text-earth-600">{sub}</p>}
    </div>
  );
}

export function Empty({ emoji, title, children }: { emoji: string; title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl border-2 border-dashed border-earth-200 bg-cream-100 p-8 text-center">
      <div aria-hidden="true" className="text-5xl">{emoji}</div>
      <h3 className="mt-3 text-xl font-bold text-forest-900">{title}</h3>
      <div className="mt-2 text-earth-600">{children}</div>
    </div>
  );
}

export const btnPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sun-600 px-6 py-2.5 font-bold text-white shadow-md transition hover:bg-sun-700 active:scale-95";
export const btnSecondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-forest-700 bg-cream-50 px-6 py-2.5 font-bold text-forest-800 transition hover:bg-forest-100 active:scale-95";
