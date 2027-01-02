import { byId, dinosaurs, otherAnimals } from "../data/catalog";
import { AudioPlayer } from "../components/AudioPlayer";
import { FavButton, MakananChip, PeriodeChip, btnPrimary } from "../components/Bits";
import { DinoImage } from "../components/DinoImage";
import { KELOMPOK_PENJELASAN, MAKANAN_INFO, PERIODE_INFO, formatMya } from "../lib/info";
import { getAssets, pilihGaleri } from "../lib/manifest";
import type { Dino } from "../data/types";
import type { ImageAsset } from "../lib/manifest";
import { Link } from "../lib/router";

const urutNama = (a: { nama: string }, b: { nama: string }) => a.nama.localeCompare(b.nama, "id");
const NAMA_BANDING = {
  dinosaurus: [...dinosaurs].sort(urutNama),
  "bukan-dinosaurus": [...otherAnimals].sort(urutNama),
};

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-cream-100 p-4">
      <dt className="text-sm font-bold uppercase tracking-wide text-earth-600">{label}</dt>
      <dd className="mt-1 font-bold text-forest-900">{children}</dd>
    </div>
  );
}

function KreditGambar({ dino, asset, label }: { dino: Dino; asset: ImageAsset; label: string }) {
  const src = asset.source;
  return (
    <figcaption className="bg-cream-100 px-4 py-2 text-sm text-earth-700">
      <div className="font-bold mb-1">{label}</div>
      {src ? (
        <>
          {src.author.slice(0, 110)} ·{" "}
          <a href={src.pageUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-forest-700 underline">
            Wikimedia Commons
          </a>{" "}
          ·{" "}
          {src.licenseUrl ? (
            <a href={src.licenseUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-forest-700 underline">{src.license}</a>
          ) : (
            <span className="font-bold">{src.license}</span>
          )}
          . Ukuran dan format diubah.
          {label === "Rekonstruksi artistik" && (
            <> Rekonstruksi berdasarkan bukti fosil; warna, kulit, dan bentuk lunak adalah perkiraan artistik, bukan foto hewan hidup.</>
          )}
        </>
      ) : (
        <>Foto atau gambar fosil belum tersedia untuk {dino.nama}. Berkas pengganti dapat diletakkan di <code>{asset.path}</code>.</>
      )}
      {asset.catatan && (
        <p className="mt-1 text-sun-700 font-bold">⚠️ {asset.catatan}</p>
      )}
    </figcaption>
  );
}

export function Detail({ id }: { id: string }) {
  const d = byId.get(id);
  if (!d) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div aria-hidden="true" className="text-6xl">🦴</div>
        <h1 className="mt-3 text-3xl font-bold text-forest-900">Fosil ini belum ditemukan</h1>
        <p className="mt-2 text-earth-700">Halaman yang kamu cari tidak ada di katalog.</p>
        <Link to="/ensiklopedia" className={`${btnPrimary} mt-6 no-underline`}>Kembali ke ensiklopedia</Link>
      </div>
    );
  }
  const a = getAssets(d.id, d.nama);
  const g = pilihGaleri(a);
  const isDino = d.kategori === "dinosaurus";
  const banding = NAMA_BANDING[d.kategori];
  const idx = banding.findIndex((x) => x.id === d.id);
  const prev = banding[(idx - 1 + banding.length) % banding.length];
  const next = banding[(idx + 1) % banding.length];
  const periode = PERIODE_INFO[d.periode];

  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/ensiklopedia" className="inline-flex min-h-11 items-center gap-1 font-bold text-forest-700 underline">
        <span aria-hidden="true">←</span> Kembali ke ensiklopedia
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          {g.fosil && (
            <figure className="overflow-hidden rounded-3xl border-4 border-white bg-white shadow-lg">
              <DinoImage dino={d} asset={g.fosil} eager fit="contain" sizes="(min-width: 1024px) 560px, calc(100vw - 2rem)" className="aspect-[4/3] w-full" />
              <KreditGambar dino={d} asset={g.fosil} label="Foto fosil / kerangka" />
            </figure>
          )}
          {g.rekonstruksi && (
            <figure className="overflow-hidden rounded-3xl border-4 border-white bg-white shadow-lg">
              <DinoImage
                dino={d}
                asset={g.rekonstruksi}
                eager={!g.fosil}
                fit="contain"
                sizes="(min-width: 1024px) 560px, calc(100vw - 2rem)"
                className="aspect-[4/3] w-full"
              />
              <KreditGambar dino={d} asset={g.rekonstruksi} label="Rekonstruksi artistik" />
            </figure>
          )}
          {!g.fosil && !g.rekonstruksi && (
            <p className="text-earth-700">
              Gambar belum tersedia untuk {d.nama}. Berkas pengganti dapat diletakkan di <code>{a.image.path}</code>.
            </p>
          )}
        </div>

        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-4xl font-bold text-forest-900 sm:text-5xl">{d.nama}</h1>
              <p className="mt-1 text-lg italic text-earth-700">{d.ilmiah}</p>
            </div>
            <FavButton dino={d} />
          </div>
          <p className="mt-3 text-earth-800">
            <span className="font-bold">Cara baca:</span> “{d.lafal}” <span className="text-sm text-earth-600">(perkiraan pengucapan)</span>
          </p>
          <p className="text-earth-800"><span className="font-bold">Arti nama:</span> {d.arti}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <PeriodeChip periode={d.periode} />
            <MakananChip makan={d.makan} />
            <span className="rounded-full bg-earth-100 px-2.5 py-0.5 text-sm font-bold text-earth-700">{d.kelompok}</span>
          </div>

          {!isDino && (
            <div className="mt-4 rounded-2xl border-2 border-sun-400 bg-sun-100 p-4">
              <p className="font-bold text-sun-700">Perhatian: {d.nama} bukan dinosaurus!</p>
              <p className="mt-1 text-earth-900">{d.fakta}</p>
              <p className="mt-1 text-sm text-earth-700">Dinosaurus adalah reptil darat dengan kaki yang tegak di bawah tubuhnya. Pterosaurus (reptil terbang), reptil laut, dan kerabat mamalia purba memang hidup di sekitar mereka, tetapi termasuk kelompok yang berbeda.</p>
            </div>
          )}

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <Fact label="Hidup pada">{periode.nama}, {formatMya(d.mya)} <span className="block text-sm font-normal text-earth-600">Rentang waktu adalah perkiraan.</span></Fact>
            <Fact label="Makanan">{d.makan} <span className="block text-sm font-normal text-earth-600">{MAKANAN_INFO[d.makan].arti}</span></Fact>
            <Fact label="Fosil ditemukan di">{d.wilayah.join(", ")} <span className="block text-sm font-normal text-earth-600">{d.lokasi}</span></Fact>
            <Fact label="Perkiraan ukuran">{d.ukuran}</Fact>
          </dl>
          {KELOMPOK_PENJELASAN[d.kelompok] && (
            <p className="mt-3 text-sm text-earth-700"><span className="font-bold">Kelompok {d.kelompok}:</span> {KELOMPOK_PENJELASAN[d.kelompok]}</p>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="fakta" className="rounded-3xl border-2 border-forest-200 bg-forest-50 p-6">
          <h2 id="fakta" className="flex items-center gap-2 text-2xl font-bold text-forest-900"><span aria-hidden="true">🔬</span> Fakta ilmiah</h2>
          <p className="mt-1 text-sm font-bold text-forest-700">Bagian ini berisi informasi berbasis penelitian.</p>
          <h3 className="mt-4 text-lg font-bold text-forest-800">Ciri fisik</h3>
          <p>{d.ciri}</p>
          <h3 className="mt-4 text-lg font-bold text-forest-800">Cara hidup</h3>
          <p>{d.hidup}</p>
          <h3 className="mt-4 text-lg font-bold text-forest-800">Fakta menarik</h3>
          <p>{d.fakta}</p>
          {d.ragu && (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-sun-600 bg-cream-50 p-4">
              <p className="font-bold text-sun-700">❓ Belum diketahui pasti / masih diperdebatkan</p>
              <p className="mt-1">{d.ragu}</p>
            </div>
          )}
          <p className="mt-4 text-sm text-earth-600">Ukuran, rentang waktu, dan penafsiran dapat berbeda antarpenelitian; selalu dibaca sebagai perkiraan.</p>
        </section>

        <div className="space-y-6">
          <AudioPlayer dino={d} />
          <section aria-labelledby="cerita" className="rounded-3xl border-2 border-dashed border-sun-600 bg-sun-100 p-6">
            <h2 id="cerita" className="flex items-center gap-2 text-2xl font-bold text-sun-700"><span aria-hidden="true">📖</span> Cerita</h2>
            <p className="mt-1 inline-block rounded-full bg-sun-600 px-3 py-0.5 text-sm font-bold text-white">Hanya imajinasi — bukan fakta ilmiah</p>
            <p className="mt-3 font-serif text-lg italic text-earth-900">{d.cerita}</p>
          </section>
        </div>
      </div>

      <section aria-labelledby="sumber" className="mt-10 rounded-3xl border-2 border-earth-100 bg-white p-6">
        <h2 id="sumber" className="text-xl font-bold text-forest-900">Sumber referensi</h2>
        {a.sumber.length > 0 ? (
          <ul className="mt-3 list-disc space-y-1 pl-6">
            {a.sumber.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-bold text-forest-700 underline">{s.judul}</a>{" "}
                <span className="text-sm text-earth-600">({s.jenis})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-earth-700">Belum ada sumber yang tercatat untuk entri ini.</p>
        )}
        <p className="mt-3 text-sm text-earth-600">
          Teks ringkasan ditulis ulang dalam bahasa sederhana dan diperiksa silang dengan sumber di atas. Lihat juga{" "}
          <Link to="/kredit" className="font-bold text-forest-700 underline">Kredit dan Sumber</Link>.
        </p>
      </section>

      <nav aria-label={isDino ? "Dinosaurus lain" : "Hewan prasejarah lain"} className="mt-8 flex flex-wrap justify-between gap-3">
        <Link to={`/dino/${prev.id}`} className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-forest-700 px-5 font-bold text-forest-800 no-underline hover:bg-forest-100">
          <span aria-hidden="true">←</span> {prev.nama}
        </Link>
        <Link to={`/dino/${next.id}`} className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-forest-700 px-5 font-bold text-forest-800 no-underline hover:bg-forest-100">
          {next.nama} <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </article>
  );
}
