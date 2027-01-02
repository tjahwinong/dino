import type { Dino } from "../data/types";
import { formatMya } from "../lib/info";
import { Link } from "../lib/router";
import { DinoImage } from "./DinoImage";
import { FavButton, MakananChip, PeriodeChip } from "./Bits";

export function DinoCard({ dino, showMya = false }: { dino: Dino; showMya?: boolean }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border-2 border-earth-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/dino/${dino.id}`} className="flex flex-1 flex-col" aria-label={`Lihat detail ${dino.nama}`}>
        <DinoImage
          dino={dino}
          compact
          sizes="(min-width: 1280px) 360px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3] w-full"
        />
        <div className="flex flex-1 flex-col gap-2 p-4">
          <div>
            <h3 className="text-xl font-bold leading-tight text-forest-900">{dino.nama}</h3>
            <p className="text-sm italic text-earth-600">{dino.ilmiah}</p>
          </div>
          <div className="mt-auto flex flex-wrap gap-1.5">
            <PeriodeChip periode={dino.periode} />
            <MakananChip makan={dino.makan} />
          </div>
          {showMya && <p className="text-sm text-earth-600">{formatMya(dino.mya)}</p>}
          {dino.kategori === "bukan-dinosaurus" && (
            <p className="text-sm font-bold text-sun-700">Bukan dinosaurus</p>
          )}
        </div>
      </Link>
      <FavButton dino={dino} className="absolute right-3 top-3" />
    </article>
  );
}
