export const SITE = {
  nama: "Jelajah Dino",
  url: "https://dino.kaderjenengan.xyz",
  locale: "id_ID",
  bahasa: "id",
  themeColor: "#163523",
  tanggalKonten: "31 Desember 2026",
  tanggalKontenIso: "2026-12-31",
  ogDefault: "/assets/og/halaman-beranda.jpg",
} as const;

export function urlAbsolut(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}
