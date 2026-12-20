import { useMemo, useState } from "react";
import { dinosaurs, otherAnimals } from "../data/catalog";
import type { Periode } from "../data/types";
import { DinoCard } from "../components/DinoCard";
import { btnPrimary } from "../components/Bits";
import { PERIODE_INFO, PERIODE_UTAMA } from "../lib/info";
import { Link } from "../lib/router";
import { defaultFilters, type Filters } from "./Encyclopedia";

const PAGE = 12;
const TOTAL = PERIODE_INFO.trias.mulai - PERIODE_INFO.kapur.akhir; // 186 juta tahun

function initial(): Periode {
  try {
    const s = sessionStorage.getItem("periode-pilihan");
    sessionStorage.removeItem("periode-pilihan");
    return s === "trias" || s === "jura" || s === "kapur" ? s : "jura";
  } catch {
    return "jura";
  }
}

export function Timeline({ setFilters }: { setFilters: (f: Filters) => void }) {
  const [sel, setSel] = useState<Periode>(initial);
  const [limit, setLimit] = useState(PAGE);
  const info = PERIODE_INFO[sel];
  const list = useMemo(() => dinosaurs.filter((d) => d.periode === sel).sort((a, b) => b.mya[0] - a.mya[0] || a.nama.localeCompare(b.nama)), [sel]);
  const others = otherAnimals.filter((d) => d.periode === sel);
  const choose = (p: Periode) => { setSel(p); setLimit(PAGE); };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-forest-900 sm:text-4xl">Garis Waktu Zaman Dinosaurus</h1>
      <p className="mt-2 max-w-3xl text-lg text-earth-700">
        Dinosaurus tidak hidup bersamaan. Zaman dinosaurus berlangsung lebih dari 160 juta tahun dan terbagi menjadi tiga periode. Tiap dinosaurus hidup pada masa yang berbeda — banyak yang tidak pernah bertemu satu sama lain.
      </p>

      {/* Garis waktu interaktif */}
      <div className="mt-8 rounded-3xl border-2 border-earth-100 bg-white p-4 shadow-sm sm:p-6">
        <p className="mb-2 text-sm font-bold text-earth-600">Pilih satu periode (lebar balok sebanding dengan lamanya periode)</p>
        <div role="group" aria-label="Pilih periode" className="flex gap-2">
          {PERIODE_UTAMA.map((p) => {
            const i = PERIODE_INFO[p];
            const on = sel === p;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={on}
                onClick={() => choose(p)}
                style={{ flexGrow: i.mulai - i.akhir, flexBasis: 0 }}
                className={`min-h-24 rounded-2xl border-4 px-2 py-3 text-center transition ${on ? "border-sun-600 bg-gradient-to-br " + i.warna + " shadow-md" : "border-earth-100 bg-cream-100 hover:border-forest-400"}`}
              >
                <span aria-hidden="true" className="text-3xl">{i.emoji}</span>
                <span className="block font-serif text-xl font-bold text-forest-900">{i.nama}</span>
                <span className="block text-xs font-bold text-earth-700 sm:text-sm">{i.rentang}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-xs font-bold text-earth-600 sm:text-sm">
          <span>← lebih lama (±252 juta tahun lalu)</span>
          <span>lebih baru (±66 juta tahun lalu) →</span>
        </div>
        <p className="sr-only">Total rentang sekitar {TOTAL} juta tahun.</p>
      </div>

      {/* Ringkasan */}
      <section aria-live="polite" className={`mt-6 rounded-3xl border-2 border-earth-100 bg-gradient-to-br ${info.warna} p-6`}>
        <h2 className="text-3xl font-bold text-forest-900"><span aria-hidden="true">{info.emoji} </span>Periode {info.nama}</h2>
        <p className="font-bold text-earth-700">{info.rentang}</p>
        <p className="mt-2 text-lg text-earth-900">{info.ringkas}</p>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-earth-900">
          {info.ciri.map((c) => <li key={c}>{c}</li>)}
        </ul>
        <p className="mt-3 text-sm text-earth-700">Angka tahun adalah perkiraan menurut Bagan Kronostratigrafi Internasional (ICS) dan dapat disesuaikan ketika penelitian diperbarui.</p>
      </section>

      <div className="mt-6 rounded-2xl bg-forest-800 p-5 text-cream-50">
        <p className="font-bold">💡 Tahukah kamu?</p>
        <p className="mt-1">Stegosaurus (Jura, ±150 juta tahun lalu) hidup sekitar 80 juta tahun sebelum Tyrannosaurus rex (Kapur, ±68 juta tahun lalu). Jarak itu lebih jauh daripada jarak waktu antara T. rex dan masa kini (±66 juta tahun)!</p>
      </div>

      <h2 className="mb-4 mt-10 text-2xl font-bold text-forest-900">{list.length} dinosaurus periode {info.nama}</h2>
      <p className="-mt-2 mb-4 text-earth-600">Diurutkan dari yang hidup paling awal. Angka di kartu adalah perkiraan rentang waktu hidup.</p>
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.slice(0, limit).map((d) => <li key={d.id}><DinoCard dino={d} showMya /></li>)}
      </ul>
      {limit < list.length && (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className={btnPrimary}>Muat lebih banyak ({list.length - limit} lagi)</button>
        </div>
      )}
      {others.length > 0 && (
        <p className="mt-8 rounded-2xl bg-sun-100 p-4 text-earth-900">
          Pada periode ini juga hidup hewan prasejarah yang <strong>bukan dinosaurus</strong>: {others.map((o) => o.nama).join(", ")}.{" "}
          <Link to="/ensiklopedia" className="font-bold text-forest-700 underline" onClick={() => setFilters({ ...defaultFilters, kategori: "lain", periode: sel })}>Lihat di ensiklopedia</Link> (tab “Bukan dinosaurus” sudah dipilih).
        </p>
      )}
    </div>
  );
}
