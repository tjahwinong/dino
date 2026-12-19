import { byId } from "../data/catalog";
import type { Dino } from "../data/types";
import { DinoCard } from "../components/DinoCard";
import { Empty, btnPrimary, btnSecondary } from "../components/Bits";
import { useFavorites } from "../lib/favorites";
import { Link } from "../lib/router";

export function Favorites() {
  const fav = useFavorites();
  const items = fav.ids.map((id) => byId.get(id)).filter((d): d is Dino => !!d);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-forest-900 sm:text-4xl">Koleksi Favoritku</h1>
      <p className="mt-2 text-earth-700">Favorit disimpan hanya di peramban perangkat ini (local storage). Tidak perlu akun dan tidak ada data yang dikirim ke mana pun.</p>
      {items.length === 0 ? (
        <div className="mt-8">
          <Empty emoji="💚" title="Koleksimu masih kosong">
            <p>Tekan ikon hati pada kartu dinosaurus untuk menyimpannya di sini.</p>
            <Link to="/ensiklopedia" className={`${btnPrimary} mt-4 no-underline`}>Cari dinosaurus favorit</Link>
          </Empty>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-earth-700" role="status">{items.length} favorit</p>
            <button type="button" className={btnSecondary} onClick={() => { if (window.confirm("Hapus semua favorit?")) fav.clear(); }}>Hapus semua</button>
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((d) => <li key={d.id}><DinoCard dino={d} showMya /></li>)}
          </ul>
        </>
      )}
    </div>
  );
}
