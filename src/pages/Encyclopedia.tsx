import { useMemo, useState } from "react";
import { allEntries } from "../data/catalog";
import type { Kelompok, Makanan, Periode, Wilayah } from "../data/types";
import { DinoCard } from "../components/DinoCard";
import { Empty, btnPrimary, btnSecondary } from "../components/Bits";
import { KELOMPOK_DINO, MAKANAN, PERIODE_INFO, PERIODE_UTAMA, WILAYAH, norm } from "../lib/info";

export interface Filters {
  q: string;
  periode: "" | Periode;
  makan: "" | Makanan;
  wilayah: "" | Wilayah;
  kelompok: "" | Kelompok;
  sort: "nama-az" | "nama-za" | "tua" | "muda";
  kategori: "dinosaurus" | "lain";
}
export const defaultFilters: Filters = { q: "", periode: "", makan: "", wilayah: "", kelompok: "", sort: "nama-az", kategori: "dinosaurus" };

const PAGE = 24;

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-bold text-forest-800">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="min-h-11 rounded-xl border-2 border-earth-200 bg-white px-3 text-base font-normal text-earth-900">
        {children}
      </select>
    </label>
  );
}

export function Encyclopedia({ filters, setFilters }: { filters: Filters; setFilters: (f: Filters) => void }) {
  const [limit, setLimit] = useState(PAGE);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => {
    setFilters({ ...filters, [k]: v });
    setLimit(PAGE);
  };

  const results = useMemo(() => {
    const q = norm(filters.q.trim());
    const list = allEntries.filter((d) => {
      if ((filters.kategori === "dinosaurus") !== (d.kategori === "dinosaurus")) return false;
      if (q && !norm(d.nama).includes(q) && !norm(d.ilmiah).includes(q)) return false;
      if (filters.periode && d.periode !== filters.periode) return false;
      if (filters.makan && d.makan !== filters.makan) return false;
      if (filters.wilayah && !d.wilayah.includes(filters.wilayah)) return false;
      if (filters.kelompok && d.kelompok !== filters.kelompok) return false;
      return true;
    });
    list.sort((a, b) => {
      switch (filters.sort) {
        case "nama-za": return b.nama.localeCompare(a.nama, "id");
        case "tua": return b.mya[0] - a.mya[0] || a.nama.localeCompare(b.nama, "id");
        case "muda": return a.mya[0] - b.mya[0] || a.nama.localeCompare(b.nama, "id");
        default: return a.nama.localeCompare(b.nama, "id");
      }
    });
    return list;
  }, [filters]);

  const isDino = filters.kategori === "dinosaurus";
  const kelompokList = isDino ? KELOMPOK_DINO : (["Pterosauria", "Reptil laut", "Synapsida"] as Kelompok[]);
  const periodeList: Periode[] = isDino ? PERIODE_UTAMA : ["perm", "jura", "kapur"];
  const total = allEntries.filter((d) => (d.kategori === "dinosaurus") === isDino).length;
  const active = filters.q || filters.periode || filters.makan || filters.wilayah || filters.kelompok;
  const reset = () => { setFilters({ ...defaultFilters, kategori: filters.kategori }); setLimit(PAGE); };
  const switchCat = (k: Filters["kategori"]) => { setFilters({ ...defaultFilters, kategori: k }); setLimit(PAGE); };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-forest-900 sm:text-4xl">Ensiklopedia Dinosaurus</h1>
      <p className="mt-2 max-w-3xl text-earth-700">Cari berdasarkan nama, lalu saring menurut periode, makanan, wilayah penemuan fosil, dan kelompok.</p>

      <div role="group" aria-label="Pilih jenis hewan" className="mt-5 inline-flex rounded-full border-2 border-forest-700 bg-cream-50 p-1">
        {([["dinosaurus", "Dinosaurus"], ["lain", "Bukan dinosaurus"]] as const).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={filters.kategori === k} onClick={() => switchCat(k)} className={`min-h-11 rounded-full px-5 font-bold transition ${filters.kategori === k ? "bg-forest-800 text-white" : "text-forest-800 hover:bg-forest-100"}`}>
            {label}
          </button>
        ))}
      </div>

      {!isDino && (
        <div className="mt-4 rounded-2xl border-2 border-sun-400 bg-sun-100 p-4 text-earth-900">
          <p className="font-bold">Mengapa mereka tidak termasuk dinosaurus?</p>
          <p className="mt-1">Hewan di halaman ini hidup pada zaman yang sama atau berdekatan dengan dinosaurus, tetapi bukan dinosaurus. Pterosaurus adalah reptil terbang; mosasaurus dan plesiosaurus adalah reptil laut; Dimetrodon adalah kerabat jauh mamalia yang hidup jauh sebelum dinosaurus.</p>
        </div>
      )}

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-6 rounded-3xl border-2 border-earth-100 bg-white p-4 shadow-sm">
        <label className="block text-sm font-bold text-forest-800" htmlFor="cari">Cari nama</label>
        <div className="mt-1 flex gap-2">
          <input
            id="cari"
            type="search"
            value={filters.q}
            onChange={(e) => set("q", e.target.value)}
            placeholder="Contoh: Tyrannosaurus, Stego…"
            className="min-h-12 w-full rounded-xl border-2 border-earth-200 bg-cream-50 px-4 text-base"
            autoComplete="off"
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
          <Select label="Periode" value={filters.periode} onChange={(v) => set("periode", v as Filters["periode"])}>
            <option value="">Semua periode</option>
            {periodeList.map((p) => <option key={p} value={p}>{PERIODE_INFO[p].nama}</option>)}
          </Select>
          <Select label="Makanan" value={filters.makan} onChange={(v) => set("makan", v as Filters["makan"])}>
            <option value="">Semua makanan</option>
            {MAKANAN.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <Select label="Wilayah fosil" value={filters.wilayah} onChange={(v) => set("wilayah", v as Filters["wilayah"])}>
            <option value="">Semua wilayah</option>
            {WILAYAH.map((w) => <option key={w} value={w}>{w}</option>)}
          </Select>
          <Select label="Kelompok" value={filters.kelompok} onChange={(v) => set("kelompok", v as Filters["kelompok"])}>
            <option value="">Semua kelompok</option>
            {kelompokList.map((k) => <option key={k} value={k}>{k}</option>)}
          </Select>
          <Select label="Urutkan" value={filters.sort} onChange={(v) => set("sort", v as Filters["sort"])}>
            <option value="nama-az">Nama A–Z</option>
            <option value="nama-za">Nama Z–A</option>
            <option value="tua">Periode: tertua dulu</option>
            <option value="muda">Periode: termuda dulu</option>
          </Select>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-bold text-earth-700" role="status" aria-live="polite">
            Menampilkan {results.length} dari {total} {isDino ? "dinosaurus" : "hewan prasejarah lain"}
          </p>
          {active && <button type="button" onClick={reset} className={btnSecondary}>Hapus semua filter</button>}
        </div>
      </form>

      <div className="mt-8">
        {results.length === 0 ? (
          <Empty emoji="🔍" title="Belum ada yang cocok">
            <p>Coba periksa ejaan nama, atau kurangi beberapa filter. Dinosaurus yang kamu cari mungkin belum ada di katalog ini.</p>
            <button type="button" onClick={reset} className={`${btnPrimary} mt-4`}>Tampilkan semua</button>
          </Empty>
        ) : (
          <>
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.slice(0, limit).map((d) => (
                <li key={d.id}><DinoCard dino={d} showMya /></li>
              ))}
            </ul>
            {limit < results.length && (
              <div className="mt-8 text-center">
                <button type="button" onClick={() => setLimit((l) => l + PAGE)} className={btnPrimary}>
                  Muat lebih banyak ({results.length - limit} lagi)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
