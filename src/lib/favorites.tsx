import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// Favorit disimpan hanya di local storage perangkat ini. Tanpa akun, tanpa server.
const KEY = "jelajah-dino:favorit:v1";

interface Ctx {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  clear: () => void;
}
const FavCtx = createContext<Ctx | null>(null);

function load(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* penyimpanan penuh/diblokir: abaikan, aplikasi tetap jalan */
    }
  }, [ids]);
  const toggle = useCallback((id: string) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])), []);
  const clear = useCallback(() => setIds([]), []);
  const value = useMemo<Ctx>(() => ({ ids, has: (id) => ids.includes(id), toggle, clear }), [ids, toggle, clear]);
  return <FavCtx.Provider value={value}>{children}</FavCtx.Provider>;
}

export function useFavorites(): Ctx {
  const c = useContext(FavCtx);
  if (!c) throw new Error("FavoritesProvider belum dipasang");
  return c;
}
