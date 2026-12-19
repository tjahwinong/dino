import { useState } from "react";
import { allEntries } from "../data/catalog";
import { manifest, getAssets } from "../lib/manifest";
import { Link } from "../lib/router";

export function Credits() {
  const [showAll, setShowAll] = useState(false);
  const rows = allEntries.map((d) => ({ d, a: getAssets(d.id, d.nama) }));
  const withImg = rows.filter((r) => r.a.image.status === "tersedia" && r.a.image.source);
  const noImg = rows.filter((r) => !(r.a.image.status === "tersedia" && r.a.image.source));
  const withAudio = rows.filter((r) => r.a.audio.status === "tersedia" && r.a.audio.source);
  const noAudio = rows.length - withAudio.length;
  const shown = showAll ? withImg : withImg.slice(0, 20);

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
          <li>Bila kamu menemukan kekeliruan, perbaiki berkas di <code>src/data</code>.</li>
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
        <h2 className="text-2xl font-bold text-forest-900">Kredit gambar ({withImg.length})</h2>
        <p className="mt-2 text-earth-700">
          Semua gambar diunduh dari Wikimedia Commons dan hanya yang berlisensi Public Domain, CC0, CC BY, atau CC BY-SA yang dipakai. Lisensi dibaca dari halaman berkas aslinya. Berkas disimpan secara lokal; ukurannya diperkecil (maks. 800 px) dan diubah ke format WebP tanpa mengedit isinya. Untuk gambar CC BY-SA, berkas turunan ini dibagikan dengan lisensi yang sama.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <caption className="sr-only">Daftar kredit gambar</caption>
            <thead>
              <tr className="border-b-2 border-earth-200 text-earth-700">
                <th scope="col" className="py-2 pr-3">Hewan</th>
                <th scope="col" className="py-2 pr-3">Pembuat</th>
                <th scope="col" className="py-2 pr-3">Halaman sumber</th>
                <th scope="col" className="py-2">Lisensi</th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ d, a }) => (
                <tr key={d.id} className="border-b border-earth-100 align-top">
                  <th scope="row" className="py-2 pr-3 font-bold"><Link to={`/dino/${d.id}`} className="text-forest-700 underline">{d.nama}</Link></th>
                  <td className="py-2 pr-3">{a.image.source?.author.slice(0, 120)}</td>
                  <td className="py-2 pr-3"><a className="text-forest-700 underline" href={a.image.source?.pageUrl} target="_blank" rel="noopener noreferrer">{a.image.source?.file.replace(/^File:/, "").slice(0, 50)}</a></td>
                  <td className="py-2">
                    {a.image.source?.licenseUrl ? <a className="text-forest-700 underline" href={a.image.source.licenseUrl} target="_blank" rel="noopener noreferrer">{a.image.source.license}</a> : a.image.source?.license}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {withImg.length > 20 && (
          <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 min-h-11 rounded-full border-2 border-forest-700 px-5 font-bold text-forest-800 hover:bg-forest-100">
            {showAll ? "Tampilkan lebih sedikit" : `Tampilkan semua ${withImg.length} kredit`}
          </button>
        )}
      </section>

      <section className="mt-6 rounded-3xl border-2 border-earth-100 bg-white p-6">
        <h2 className="text-2xl font-bold text-forest-900">Kredit audio</h2>
        {withAudio.length === 0 ? (
          <p className="mt-2 text-earth-700">Belum ada audio yang dipakai. Tidak ditemukan audio berlisensi terbuka yang sesuai, sehingga semua berkas audio masih berupa placeholder kosong dan aplikasi menampilkan “Audio belum tersedia”.</p>
        ) : (
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {withAudio.map(({ d, a }) => (
              <li key={d.id}>{d.nama}: {a.audio.source?.title} — {a.audio.source?.author}, <a className="text-forest-700 underline" href={a.audio.source?.pageUrl} target="_blank" rel="noopener noreferrer">{a.audio.source?.license}</a></li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 rounded-3xl border-2 border-sun-400 bg-sun-100 p-6">
        <h2 className="text-2xl font-bold text-sun-700">Aset yang perlu diganti</h2>
        <p className="mt-2">Gambar belum tersedia untuk <strong>{noImg.length}</strong> entri, dan audio belum tersedia untuk <strong>{noAudio}</strong> entri. Aplikasi menampilkan placeholder yang jelas berlabel untuk aset tersebut. Daftar lengkap ada di berkas <code>docs/ASET_YANG_PERLU_DIGANTI.md</code>.</p>
        {noImg.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer font-bold">Lihat gambar yang belum tersedia ({noImg.length})</summary>
            <ul className="mt-2 list-disc pl-6">
              {noImg.map(({ d, a }) => <li key={d.id}>{d.nama} → <code>{a.image.path}</code></li>)}
            </ul>
          </details>
        )}
      </section>
    </div>
  );
}
