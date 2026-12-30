import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "../lib/router";
import { useFavorites } from "../lib/favorites";
import { SITE } from "../lib/site";

const NAV = [
  { to: "/", label: "Beranda", key: "" },
  { to: "/ensiklopedia", label: "Ensiklopedia", key: "ensiklopedia" },
  { to: "/garis-waktu", label: "Garis Waktu", key: "garis-waktu" },
  { to: "/kuis", label: "Kuis", key: "kuis" },
  { to: "/favorit", label: "Favorit", key: "favorit" },
];

function NavLinks({
  active,
  favCount,
  mobile,
  onNavigate,
}: {
  active: string;
  favCount: number;
  mobile: boolean;
  onNavigate?: () => void;
}) {
  return (
    <>
      {NAV.map((n) => (
        <Link
          key={n.to}
          to={n.to}
          onClick={onNavigate}
          aria-current={active === n.key ? "page" : undefined}
          className={
            mobile
              ? `flex min-h-12 items-center justify-between rounded-2xl px-4 font-bold no-underline transition ${
                  active === n.key ? "bg-sun-600 text-white" : "text-cream-100 hover:bg-forest-700"
                }`
              : `inline-flex min-h-11 items-center gap-1 rounded-full px-3.5 font-bold no-underline transition ${
                  active === n.key ? "bg-sun-600 text-white" : "text-cream-100 hover:bg-forest-700"
                }`
          }
        >
          {n.label}
          {n.key === "favorit" && favCount > 0 && (
            <span className="rounded-full bg-cream-50 px-2 text-sm text-forest-900" aria-label={`${favCount} favorit`}>
              {favCount}
            </span>
          )}
        </Link>
      ))}
    </>
  );
}

export function Layout({ route, resetFilters, children }: { route: string[]; resetFilters: () => void; children: ReactNode }) {
  const fav = useFavorites();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const active = route[0] === "dino" ? "ensiklopedia" : route[0] ?? "";

  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const menu = menuRef.current;
    const focusables = () => Array.from(menu?.querySelectorAll<HTMLElement>("a[href]") ?? []);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    focusables()[0]?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <div className="paper flex min-h-screen flex-col">
      <a href="#isi" onClick={(e) => { e.preventDefault(); document.getElementById("isi")?.focus(); }} className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-full focus:bg-sun-600 focus:px-4 focus:py-2 focus:text-white">
        Lewati ke konten
      </a>
      <header className="sticky top-0 z-40 h-16 border-b-4 border-forest-800 bg-forest-900 text-cream-50 shadow-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4">
          <Link to="/" className="flex min-w-0 items-center gap-2 py-1 font-serif text-xl font-bold text-cream-50 no-underline">
            <span aria-hidden="true" className="text-3xl">🦖</span>
            <span className="truncate">Jelajah Dino</span>
          </Link>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
            <NavLinks active={active} favCount={fav.ids.length} mobile={false} />
          </nav>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-cream-100/40 text-cream-50 hover:bg-forest-700 md:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
        {menuOpen && (
          <>
            <div className="fixed inset-0 top-16 z-30 bg-earth-900/50 md:hidden" aria-hidden="true" onClick={closeMenu} />
            <nav
              ref={menuRef}
              id="menu-mobile"
              aria-label="Navigasi seluler"
              className="absolute left-0 right-0 top-full z-40 border-b-4 border-forest-800 bg-forest-900 px-4 pb-4 pt-2 shadow-xl md:hidden"
            >
              <div className="mx-auto flex max-w-6xl flex-col gap-1">
                <NavLinks active={active} favCount={fav.ids.length} mobile onNavigate={() => setMenuOpen(false)} />
              </div>
            </nav>
          </>
        )}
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
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-4 py-4 text-center text-sm text-cream-200">
            <p className="italic">didedikasikan untuk buah hati yang sedang suka sekali dino, cakrawala kerinduanku</p>
            <p>Konten diperbarui <time dateTime={SITE.tanggalKontenIso}>{SITE.tanggalKonten}</time>.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
