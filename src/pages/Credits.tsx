import { useState } from "react";
import { allEntries } from "../data/catalog";
import { manifest, getAssets, pilihGaleri } from "../lib/manifest";
import type { AudioSource } from "../lib/manifest";
import { Link } from "../lib/router";

export function Credits() {
  const [showAll, setShowAll] = useState(false);
  const rows = allEntries.map((d) => ({ d, g: pilihGaleri(getAssets(d.id, d.nama)) }));
  const kredit = rows.flatMap(({ d, g }) => {
    const out = [];
    if (g.fosil?.source) out.push({ d, jenis: "fosil", asset: g.fosil });
    if (g.rekonstruksi?.source && g.rekonstruksi !== g.fosil) out.push({ d, jenis: "rekonstruksi", asset: g.rekonstruksi });
    return out;
  });
  const withImg = rows.filter((r) => r.g.fosil?.source || r.g.rekonstruksi?.source);
  const noImg = rows.length - withImg.length;
  const fosilHilang = rows.filter((r) => !r.g.fosil?.source).length;
  const audioRows = allEntries.map((d) => ({ d, a: getAssets(d.id, d.nama) }));
  const withAudio = audioRows.filter((r) => r.a.audio.status === "tersedia" && r.a.audio.source);
  const noAudio = audioRows.length - withAudio.length;
  const audioGroups = new Map<string, { source: AudioSource; nama: string[] }>();
  for (const { d, a } of withAudio) {
    const source = a.audio.source;
    if (!source) continue;
    const group = audioGroups.get(source.pageUrl) ?? { source, nama: [] };
    group.nama.push(d.nama);
    audioGroups.set(source.pageUrl, group);
  }
  const audioSumber = [...audioGroups.values()];
  const shown = showAll ? kredit : kredit.slice(0, 20);

  const jenisLabel = (jenis: string) => (jenis === "fosil" ? "Foto fosil / kerangka" : "Rekonstruksi artistik");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold text-forest-900 sm:text-4xl">Kredit dan Sumber</h1>
      <p className="mt-2 text-lg text-earth-700">Halaman ini mencatat dari mana informasi dan aset aplikasi berasal. Hanya sumber dan aset yang benar-benar digunakan yang dicantumkan.</p>

      <section className="mt-8 rounded-3xl border-2 border-earth-100 bg-white p-6">
        <h2 className="text-2xl font-bold text-forest-900">Cara informasi disusun</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          <li>Teks fakta, cerita, dan penjelasan ditulis ulang dalam bahasa sederhana untuk aplikasi ini; bukan salinan dari sumber mana pun.</li>
          <li>Keberadaan setiap genus diperiksa pada <strong>Paleobiology Database</strong>, artikel rujukan diperiksa pada <strong>Wikipedia</strong>, dan beberapa entri memiliki halaman di <strong>Dino Directory NHM London</strong>. Tautan ke halaman-halaman ini ada pada tiap dinosaurus.</li>
          <li>Rentang waktu dan ukuran adalah <strong>perkiraan</strong> dan bisa berbeda antarpenelitian. Hal yang belum pasti ditandai “belum diketahui pasti / masih diperdebatkan”.</li>
          <li>“Cerita” selalu ditandai sebagai imajinasi. “Fakta ilmiah” dipisahkan dengan jelas.</li>
          <li>Bila kamu menemukan kekeliruan, sampaikan kepada pengelola situs yang membagikan halaman ini.</li>
        </ul>
      </section>

      <section className="mt-6 rounded-3xl border-2 border-earth-100 bg-white p-6">
        <h2 className="text-2xl font-bold text-forest-900">Rujukan umum</h2>
        <ul className="mt-3 list-disc space-y-1 pl-6">
          {manifest.umum.map((s) => (
            <li key={s.url}>
              <a className="font-bold text-forest-700 underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.judul}</a>{" "}
              <span className="text-sm text-earth-600">({s.jenis})</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-3xl border-2 border-earth-100 bg-white p-6">
        <h2 className="text-2xl font-bold text-forest-900">Kredit gambar ({kredit.length})</h2>
        <p className="mt-2 text-earth-700">
          Semua gambar diunduh dari Wikimedia Commons dan hanya yang berlisensi Public Domain, CC0, CC BY, atau CC BY-SA yang dipakai. Lisensi dibaca dari halaman berkas aslinya. Berkas disimpan secara lokal; ukurannya diperkecil (maks. 800 px) dan diubah ke format WebP tanpa mengedit isinya. Untuk gambar CC BY-SA, berkas turunan ini dibagikan dengan lisensi yang sama.
        </p>
        <p className="mt-2 text-earth-700">
          Setiap entri menampilkan rekonstruksi artistik. Foto fosil/kerangka ditampilkan bila tersedia;{" "}
          <strong>{fosilHilang}</strong> entri masih belum memiliki foto fosil/kerangka (berkas kosong sudah disiapkan), sehingga hanya rekonstruksi yang ditampilkan.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <caption className="sr-only">Daftar kredit gambar</caption>
            <thead>
              <tr className="border-b-2 border-earth-200 text-earth-700">
                <th scope="col" className="py-2 pr-3">Hewan</th>
                <th scope="col" className="py-2 pr-3">Jenis</th>
                <th scope="col" className="py-2 pr-3">Pembuat</th>
                <th scope="col" className="py-2 pr-3">Halaman sumber</th>
                <th scope="col" className="py-2">Lisensi</th>
                <th scope="col" className="py-2">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ d, jenis, asset }) => (
                <tr key={`${d.id}-${jenis}`} className="border-b border-earth-100 align-top">
                  <th scope="row" className="py-2 pr-3 font-bold"><Link to={`/dino/${d.id}`} className="text-forest-700 underline">{d.nama}</Link></th>
                  <td className="py-2 pr-3 text-earth-700">{jenisLabel(jenis)}</td>
                  <td className="py-2 pr-3">{asset.source?.author.slice(0, 120)}</td>
                  <td className="py-2 pr-3"><a className="text-forest-700 underline" href={asset.source?.pageUrl} target="_blank" rel="noopener noreferrer">{asset.source?.file.replace(/^File:/, "").slice(0, 50)}</a></td>
                  <td className="py-2">
                    {asset.source?.licenseUrl ? <a className="text-forest-700 underline" href={asset.source.licenseUrl} target="_blank" rel="noopener noreferrer">{asset.source.license}</a> : asset.source?.license}
                  </td>
                  <td className="py-2 text-earth-600">{asset.catatan || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {kredit.length > 20 && (
          <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 min-h-11 rounded-full border-2 border-forest-700 px-5 font-bold text-forest-800 hover:bg-forest-100">
            {showAll ? "Tampilkan lebih sedikit" : `Tampilkan semua ${kredit.length} kredit`}
          </button>
        )}
      </section>

      <section className="mt-6 rounded-3xl border-2 border-earth-100 bg-white p-6">
        <h2 className="text-2xl font-bold text-forest-900">Kredit audio</h2>
        {withAudio.length === 0 ? (
          <p className="mt-2 text-earth-700">Belum ada audio yang dipakai. Tidak ditemukan audio berlisensi terbuka yang sesuai, sehingga semua berkas audio masih berupa placeholder kosong dan aplikasi menampilkan “Audio belum tersedia”.</p>
        ) : (
          <>
            <p className="mt-2 text-earth-700">
              Semua audio adalah <strong>efek suara rekaan</strong>, bukan rekaman asli hewan purba. Berkas berupa efek suara generik berlisensi CC0 dari <strong>Freesound</strong> (pratinjau MP3), dipakai bersama untuk beberapa entri sesuai kelompoknya. Setiap pemutar menampilkan label dan transkrip bahwa suaranya rekaan.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
                <caption className="sr-only">Daftar kredit audio</caption>
                <thead>
                  <tr className="border-b-2 border-earth-200 text-earth-700">
                    <th scope="col" className="py-2 pr-3">Suara</th>
                    <th scope="col" className="py-2 pr-3">Pembuat</th>
                    <th scope="col" className="py-2 pr-3">Halaman sumber</th>
                    <th scope="col" className="py-2 pr-3">Lisensi</th>
                    <th scope="col" className="py-2">Dipakai untuk</th>
                  </tr>
                </thead>
                <tbody>
                  {audioSumber.map(({ source, nama }) => (
                    <tr key={source.pageUrl} className="border-b border-earth-100 align-top">
                      <th scope="row" className="py-2 pr-3 font-bold">{source.title}</th>
                      <td className="py-2 pr-3">{source.author}</td>
                      <td className="py-2 pr-3"><a className="text-forest-700 underline" href={source.pageUrl} target="_blank" rel="noopener noreferrer">Freesound</a></td>
                      <td className="py-2 pr-3"><a className="text-forest-700 underline" href={source.licenseUrl} target="_blank" rel="noopener noreferrer">{source.license}</a></td>
                      <td className="py-2 text-earth-700">
                        {nama.length} entri: {nama.slice(0, 4).join(", ")}{nama.length > 4 ? `, dan ${nama.length - 4} lainnya` : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="mt-6 rounded-3xl border-2 border-sun-400 bg-sun-100 p-6">
        <h2 className="text-2xl font-bold text-sun-700">Aset yang perlu diganti</h2>
        <p className="mt-2">
          Gambar utama/fosil belum tersedia untuk <strong>{noImg === 0 ? fosilHilang : noImg}</strong> entri{noAudio > 0 ? <> dan audio belum tersedia untuk <strong>{noAudio}</strong> entri</> : <>, sedangkan audio sudah tersedia untuk semua entri</>}. Aplikasi menampilkan placeholder yang jelas berlabel untuk aset yang belum tersedia. Rekonstruksi artistik tersedia untuk semua entri. Daftar lengkap ada di berkas <code>docs/ASET_YANG_PERLU_DIGANTI.md</code>.
        </p>
        {noImg > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer font-bold">Lihat entri tanpa gambar utama/fosil ({noImg === 0 ? fosilHilang : noImg})</summary>
            <ul className="mt-2 list-disc pl-6">
              {rows.filter((r) => !r.g.fosil?.source).map(({ d, g }) => (
                <li key={d.id}>{d.nama} → <code>{g.fosil?.path ?? g.rekonstruksi?.path ?? aImagePath(d.id)}</code></li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </div>
  );
}

function aImagePath(id: string): string {
  return `public/assets/dinosaurs/${id}.webp`;
}
