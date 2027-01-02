import { useMemo, useState } from "react";
import { dinosaurs, otherAnimals, byId } from "../data/catalog";
import { DinoCard } from "../components/DinoCard";
import { DinoImage } from "../components/DinoImage";
import { SectionTitle, btnPrimary, btnSecondary } from "../components/Bits";
import { MAKANAN_INFO, PERIODE_INFO, PERIODE_UTAMA, shuffle } from "../lib/info";
import { Link } from "../lib/router";
import { defaultFilters, type Filters } from "../lib/filters";

const FEATURED = ["tyrannosaurus-rex", "triceratops", "stegosaurus", "velociraptor", "spinosaurus", "parasaurolophus", "patagotitan", "ankylosaurus"];

function HeroScene() {
  return (
    <svg viewBox="0 0 600 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde5c6" />
          <stop offset="1" stopColor="#fffaf0" />
        </linearGradient>
      </defs>
      <rect width="600" height="300" fill="url(#sky)" />
      <circle cx="470" cy="80" r="46" fill="#f59a3c" opacity="0.9" />
      <circle cx="470" cy="80" r="64" fill="#f59a3c" opacity="0.2" />
      <path d="M0 210 Q100 140 200 200 T400 190 T600 170 V300 H0Z" fill="#8fc7a2" />
      <path d="M0 240 Q120 190 240 235 T480 225 T600 215 V300 H0Z" fill="#3f8a5f" />
      <path d="M0 275 Q150 240 300 270 T600 260 V300 H0Z" fill="#1f4932" />
      {/* pakis */}
      <g fill="#265a3d" opacity="0.95">
        <path d="M60 280 Q60 220 20 200 Q70 205 75 250 Q85 210 130 195 Q95 225 90 280Z" />
        <path d="M520 285 Q520 235 560 215 Q510 222 505 262 Q495 225 450 212 Q485 240 490 285Z" />
      </g>
    </svg>
  );
}

export function Home({ setFilters }: { setFilters: (f: Filters) => void }) {
  const featured = useMemo(() => FEATURED.map((id) => byId.get(id)).filter((d) => !!d), []);
  const heroDino = byId.get("tyrannosaurus-rex");
  const [factIdx, setFactIdx] = useState(() => Math.floor(Math.random() * dinosaurs.length));
  const fact = dinosaurs[factIdx];
  const nextFact = () => setFactIdx(shuffle(dinosaurs.map((_, i) => i).filter((i) => i !== factIdx))[0]);

  const go = (f: Partial<Filters>) => setFilters({ ...defaultFilters, ...f });

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream-100">
        <HeroScene />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:py-16 lg:grid-cols-[1.2fr_1fr]">
          <div className="animate-rise rounded-3xl bg-cream-50 p-5 shadow-lg sm:p-6">
            <p className="inline-block rounded-full bg-forest-800 px-4 py-1 text-sm font-bold text-cream-50">Ensiklopedia petualangan untuk anak 9+ tahun</p>
            <h1 className="mt-4 text-4xl font-bold text-forest-900 sm:text-5xl lg:text-6xl">
              Petualangan ke <span className="text-sun-700">Zaman Dinosaurus</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-earth-700">
              Kenali {dinosaurs.length} dinosaurus dari tiga periode: Trias, Jura, dan Kapur. Baca fakta ilmiahnya, baca cerita imajinatifnya, lalu uji pengetahuanmu dalam kuis.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/ensiklopedia" onClick={() => go({})} className={`${btnPrimary} no-underline`}>
                Mulai menjelajah <span aria-hidden="true">→</span>
              </Link>
              <Link to="/kuis" className={`${btnSecondary} no-underline`}>
                Coba kuis
              </Link>
            </div>
          </div>
          {heroDino && (
            <div className="animate-floaty mx-auto w-full max-w-md">
              <div className="rotate-2 rounded-[2rem] border-4 border-cream-50 bg-cream-50 p-2 shadow-xl">
                <DinoImage dino={heroDino} eager fit="cover" sizes="(min-width: 640px) 432px, calc(100vw - 3rem)" className="aspect-[4/3] w-full rounded-[1.5rem]" />
                <p className="px-2 pb-1 pt-2 text-center font-serif text-lg font-bold text-forest-900">{heroDino.nama}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Pilihan */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <SectionTitle sub="Beberapa dinosaurus yang paling sering ditanyakan.">Dinosaurus pilihan</SectionTitle>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.slice(0, 8).map((d) => d && <DinoCard key={d.id} dino={d} />)}
        </div>
        <div className="mt-6 text-center">
          <Link to="/ensiklopedia" onClick={() => go({})} className={`${btnSecondary} no-underline`}>
            Lihat semua {dinosaurs.length} dinosaurus
          </Link>
        </div>
      </section>

      {/* Kategori */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <SectionTitle sub="Pilih sebuah jalur untuk mulai menjelajah.">Jelajahi berdasarkan kategori</SectionTitle>
        <h3 className="mb-3 text-lg font-bold text-forest-800">Periode</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {PERIODE_UTAMA.map((p) => {
            const info = PERIODE_INFO[p];
            const n = dinosaurs.filter((d) => d.periode === p).length;
            return (
              <Link key={p} to="/garis-waktu" onClick={() => { try { sessionStorage.setItem("periode-pilihan", p); } catch { /* penyimpanan diblokir: abaikan */ } }} className={`rounded-3xl bg-gradient-to-br ${info.warna} border-2 border-earth-100 p-5 no-underline shadow-sm transition hover:-translate-y-1 hover:shadow-md`}>
                <span aria-hidden="true" className="text-4xl">{info.emoji}</span>
                <h4 className="mt-1 font-serif text-2xl font-bold text-forest-900">{info.nama}</h4>
                <p className="text-sm font-bold text-earth-700">{info.rentang}</p>
                <p className="mt-1 text-earth-700">{info.ringkas}</p>
                <p className="mt-2 font-bold text-sun-700">{n} dinosaurus →</p>
              </Link>
            );
          })}
        </div>
        <h3 className="mb-3 mt-8 text-lg font-bold text-forest-800">Makanan</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["Karnivor", "Herbivor", "Omnivor"] as const).map((m) => (
            <Link key={m} to="/ensiklopedia" onClick={() => go({ makan: m })} className="rounded-2xl border-2 border-earth-100 bg-white p-4 text-center no-underline shadow-sm transition hover:-translate-y-1 hover:border-forest-400">
              <span aria-hidden="true" className="text-3xl">{MAKANAN_INFO[m].emoji}</span>
              <p className="font-bold text-forest-900">{m}</p>
              <p className="text-sm text-earth-600">{MAKANAN_INFO[m].arti}</p>
            </Link>
          ))}
          <Link to="/ensiklopedia" onClick={() => go({ kategori: "lain" })} className="rounded-2xl border-2 border-dashed border-sun-600 bg-sun-100 p-4 text-center no-underline transition hover:-translate-y-1">
            <span aria-hidden="true" className="text-3xl">🦈</span>
            <p className="font-bold text-sun-700">Bukan dinosaurus</p>
            <p className="text-sm text-earth-700">{otherAnimals.length} hewan prasejarah lain</p>
          </Link>
        </div>
      </section>

      {/* Fakta + Kuis */}
      <section className="mx-auto mt-14 grid max-w-6xl gap-6 px-4 lg:grid-cols-2">
        <div className="rounded-3xl border-2 border-forest-200 bg-forest-50 p-6">
          <p className="text-sm font-bold uppercase tracking-wide text-forest-700">Tahukah kamu? · Fakta ilmiah</p>
          <h3 className="mt-1 font-serif text-2xl font-bold text-forest-900">{fact.nama}</h3>
          <p className="mt-2 text-lg text-earth-700" aria-live="polite">{fact.fakta}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={nextFact} className={btnSecondary}>Fakta lainnya</button>
            <Link to={`/dino/${fact.id}`} className={`${btnPrimary} no-underline`}>Baca tentang {fact.nama}</Link>
          </div>
        </div>
        <div className="rounded-3xl bg-forest-800 p-6 text-cream-50">
          <span aria-hidden="true" className="text-5xl">🧠</span>
          <h3 className="mt-2 font-serif text-2xl font-bold">Siap menguji ilmumu?</h3>
          <p className="mt-2 text-cream-100">Kuis pilihan ganda dengan 10 pertanyaan. Tidak ada batas waktu, dan setiap jawaban disertai penjelasan yang ramah.</p>
          <Link to="/kuis" className={`${btnPrimary} mt-4 no-underline`}>Mulai kuis</Link>
        </div>
      </section>
    </div>
  );
}
