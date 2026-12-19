import type { Dino, DinoRaw } from "./types";
import { triasDinos } from "./dinos-trias";
import { juraDinos } from "./dinos-jura";
import { kapurDinos1 } from "./dinos-kapur-1";
import { kapurDinos2 } from "./dinos-kapur-2";
import { kapurDinos3 } from "./dinos-kapur-3";
import { nonDinos } from "./non-dinosaurus";

// Untuk menambah dinosaurus: tambahkan objek ke salah satu berkas dinos-*.ts
// (atau buat berkas baru lalu daftarkan di sini).
const dinoRaw: DinoRaw[] = [...triasDinos, ...juraDinos, ...kapurDinos1, ...kapurDinos2, ...kapurDinos3];

function dedupe<T extends DinoRaw>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter((d) => {
    if (seen.has(d.id)) return false; // hindari duplikat
    seen.add(d.id);
    return true;
  });
}

export const dinosaurs: Dino[] = dedupe(dinoRaw).map((d) => ({ ...d, kategori: "dinosaurus" as const }));
export const otherAnimals: Dino[] = dedupe(nonDinos).map((d) => ({ ...d, kategori: "bukan-dinosaurus" as const }));
export const allEntries: Dino[] = [...dinosaurs, ...otherAnimals];

export const byId = new Map(allEntries.map((d) => [d.id, d] as const));
