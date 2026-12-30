import { Link } from "../lib/router";
import { btnPrimary, btnSecondary } from "../components/Bits";

export function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div aria-hidden="true" className="text-6xl">🦴</div>
      <h1 className="mt-3 text-3xl font-bold text-forest-900">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-earth-700">Halaman yang kamu cari tidak ada di Jelajah Dino.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className={`${btnPrimary} no-underline`}>Kembali ke beranda</Link>
        <Link to="/ensiklopedia" className={`${btnSecondary} no-underline`}>Buka ensiklopedia</Link>
      </div>
    </div>
  );
}
