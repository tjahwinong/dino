import type { Kelompok, Makanan, Periode, Wilayah } from "../data/types";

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
