import type { ReactNode } from "react";
import { Link } from "../lib/router";
import { useFavorites } from "../lib/favorites";

const NAV = [
  { to: "/", label: "Beranda", key: "" },
  { to: "/ensiklopedia", label: "Ensiklopedia", key: "ensiklopedia" },
  { to: "/garis-waktu", label: "Garis Waktu", key: "garis-waktu" },
  { to: "/kuis", label: "Kuis", key: "kuis" },
  { to: "/favorit", label: "Favorit", key: "favorit" },
];

export function Layout({ route, resetFilters, children }: { route: string[]; resetFilters: () => void; children: ReactNode }) {
  const fav = useFavorites();
  const active = route[0] === "dino" ? "ensiklopedia" : route[0] ?? "";
  return (
    <div className="paper flex min-h-screen flex-col">
      <a href="#isi" onClick={(e) => { e.preventDefault(); document.getElementById("isi")?.focus(); }} className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-full focus:bg-sun-600 focus:px-4 focus:py-2 focus:text-white">
        Lewati ke konten
      </a>
      <header className="sticky top-0 z-40 border-b-4 border-forest-800 bg-forest-900 text-cream-50 shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2">
          <Link to="/" className="flex items-center gap-2 py-1 font-serif text-xl font-bold text-cream-50 no-underline">
            <span aria-hidden="true" className="text-3xl">🦖</span>
            Jelajah Dino
          </Link>
          <nav aria-label="Navigasi utama" className="-mx-1 flex flex-wrap gap-1">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                aria-current={active === n.key ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-1 rounded-full px-3.5 font-bold no-underline transition ${
                  active === n.key ? "bg-sun-600 text-white" : "text-cream-100 hover:bg-forest-700"
                }`}
              >
                {n.label}
                {n.key === "favorit" && fav.ids.length > 0 && (
                  <span className="rounded-full bg-cream-50 px-2 text-sm text-forest-900" aria-label={`${fav.ids.length} favorit`}>
                    {fav.ids.length}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="isi" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <footer className="mt-16 bg-earth-900 text-cream-100">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3">
          <div>
            <p className="font-serif text-xl font-bold text-cream-50">🦖 Jelajah Dino</p>
            <p className="mt-2 text-sm text-cream-200">Ensiklopedia dinosaurus berbahasa Indonesia untuk anak usia 9 tahun ke atas, orang tua, dan guru.</p>
          </div>
          <div className="text-sm text-cream-200">
            <p className="font-bold text-cream-50">Aman untuk anak</p>
            <p className="mt-2">Tanpa iklan, tanpa akun, tanpa obrolan, tanpa pelacakan. Favorit hanya disimpan di perangkat ini.</p>
          </div>
          <div className="text-sm">
            <p className="font-bold text-cream-50">Informasi</p>
            <ul className="mt-2 space-y-1">
              <li><Link to="/kredit" className="inline-flex min-h-9 items-center text-sun-400 underline hover:text-sun-100">Kredit dan Sumber</Link></li>
              <li><Link to="/ensiklopedia" onClick={resetFilters} className="inline-flex min-h-9 items-center text-sun-400 underline hover:text-sun-100">Semua dinosaurus</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-earth-700">
          <p className="mx-auto max-w-6xl px-4 py-4 text-center text-sm italic text-cream-200">
            didedikasikan untuk buah hati yang sedang suka sekali dino, cakrawala kerinduanku
          </p>
        </div>
      </footer>
    </div>
  );
}
