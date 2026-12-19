import { useState } from "react";
import { dinosaurs } from "../data/catalog";
import { Link } from "../lib/router";
import { PERIODE_INFO, formatMya, shuffle } from "../lib/info";
import { btnPrimary, btnSecondary } from "../components/Bits";
import type { Wilayah } from "../data/types";

interface Q {
  teks: string;
  opsi: string[];
  benar: number;
  penjelasan: string;
  dino?: string; // id untuk tautan "baca selengkapnya"
}

/** Pertanyaan tetap (sudah diperiksa terhadap data katalog). Jawaban benar selalu di indeks 0 sebelum diacak. */
const CURATED: { teks: string; opsi: string[]; penjelasan: string; dino?: string }[] = [
  { teks: "Mana di antara hewan berikut yang BUKAN dinosaurus?", opsi: ["Pteranodon", "Triceratops", "Stegosaurus", "Velociraptor"], penjelasan: "Pteranodon adalah pterosaurus — reptil terbang. Ia kerabat dinosaurus, tetapi bukan dinosaurus.", dino: "pteranodon" },
  { teks: "Mosasaurus adalah…", opsi: ["Reptil laut, bukan dinosaurus", "Dinosaurus yang pandai berenang", "Dinosaurus terbang", "Kerabat Tyrannosaurus"], penjelasan: "Mosasaurus hidup di laut dan bukan dinosaurus. Ia reptil laut yang kekerabatannya lebih dekat dengan kadal dan ular masa kini.", dino: "mosasaurus" },
  { teks: "Mana yang hidup lebih dulu, Stegosaurus atau Tyrannosaurus rex?", opsi: ["Stegosaurus (±150 juta tahun lalu)", "Tyrannosaurus rex (±68 juta tahun lalu)", "Keduanya hidup bersamaan", "Tidak ada yang tahu"], penjelasan: "Stegosaurus hidup pada periode Jura, sekitar 80 juta tahun sebelum T. rex di periode Kapur. Mereka tidak pernah bertemu!", dino: "stegosaurus" },
  { teks: "Urutan periode zaman dinosaurus dari yang paling tua adalah…", opsi: ["Trias → Jura → Kapur", "Kapur → Jura → Trias", "Jura → Trias → Kapur", "Jura → Kapur → Trias"], penjelasan: "Urutannya Trias (±252–201 juta tahun lalu), Jura (±201–145), lalu Kapur (±145–66)." },
  { teks: "Mengapa nama Oviraptor (“pencuri telur”) dianggap keliru?", opsi: ["Telur yang dikira dicurinya kemungkinan telurnya sendiri", "Ia hanya makan tumbuhan", "Ia tidak punya paruh", "Ia hidup di laut"], penjelasan: "Fosil pertamanya ditemukan di atas sarang telur dan dikira sedang mencuri. Penelitian kemudian menunjukkan telur itu kemungkinan miliknya sendiri.", dino: "oviraptor" },
  { teks: "Apa yang sebaiknya dilakukan ilmuwan ketika belum yakin tentang sebuah fakta dinosaurus?", opsi: ["Menyebutnya perkiraan dan terus meneliti", "Menebak lalu menganggapnya pasti", "Menghapus fosilnya", "Menunggu film dibuat"], penjelasan: "Dalam sains, “belum diketahui pasti” adalah jawaban yang jujur. Itu sebabnya banyak ukuran dan tahun di sini ditulis sebagai perkiraan." },
  { teks: "Dari mana kita tahu salah satu makanan Compsognathus?", opsi: ["Fosil dengan sisa kadal kecil di perutnya", "Dari rekaman suaranya", "Dari lukisan kuno", "Dari jejak kaki saja"], penjelasan: "Salah satu fosilnya menyimpan sisa kadal kecil di dalam perutnya — bukti langsung makanan terakhirnya.", dino: "compsognathus" },
  { teks: "Hewan masa kini yang merupakan keturunan dinosaurus theropoda adalah…", opsi: ["Burung", "Buaya", "Kadal", "Katak"], penjelasan: "Burung berevolusi dari dinosaurus theropoda berbulu. Jadi, dinosaurus sebenarnya masih ada di sekitar kita — dalam bentuk burung!" },
  { teks: "Apa fungsi jambul berongga Parasaurolophus menurut dugaan ilmuwan?", opsi: ["Membantu menghasilkan suara", "Menyimpan air minum", "Menyimpan makanan", "Menangkap ikan"], penjelasan: "Jambul berongganya diduga berfungsi seperti pengeras suara. Suara yang bisa kita dengar dari komputer hanyalah rekonstruksi perkiraan.", dino: "parasaurolophus" },
  { teks: "Dinosaurus mana yang punya cakar tangan sepanjang sekitar 50 cm?", opsi: ["Therizinosaurus", "Compsognathus", "Triceratops", "Stegosaurus"], penjelasan: "Therizinosaurus punya cakar tangan yang sangat panjang, sekitar 50 cm. Meski tampak seram, ia diduga pemakan tumbuhan.", dino: "therizinosaurus" },
  { teks: "Apa yang membuat Dimetrodon bukan dinosaurus?", opsi: ["Ia hidup sebelum dinosaurus dan lebih dekat dengan kerabat mamalia", "Ukurannya terlalu kecil", "Ia tidak punya gigi", "Ia hanya hidup di laut"], penjelasan: "Dimetrodon hidup sekitar 40 juta tahun sebelum dinosaurus pertama dan termasuk kelompok yang lebih dekat dengan nenek moyang mamalia.", dino: "dimetrodon" },
  { teks: "Triceratops hidup pada periode…", opsi: ["Kapur", "Trias", "Jura", "Perm"], penjelasan: "Triceratops hidup di akhir periode Kapur, sekitar 68–66 juta tahun lalu, bersama Tyrannosaurus rex.", dino: "triceratops" },
];

const SKIP_WAKTU = (d: { ragu?: string }) => !!d.ragu && /waktu/i.test(d.ragu);
const SKIP_MAKAN = (d: { ragu?: string }) => !!d.ragu && /makan/i.test(d.ragu);

function pick<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

export function buildRound(total = 10): Q[] {
  const qs: Q[] = [];
  // 4 pertanyaan tetap
  for (const c of pick(CURATED, 4)) {
    const correct = c.opsi[0];
    const opsi = shuffle(c.opsi);
    qs.push({ teks: c.teks, opsi, benar: opsi.indexOf(correct), penjelasan: c.penjelasan, dino: c.dino });
  }
  // Periode
  for (const d of pick(dinosaurs.filter((x) => !SKIP_WAKTU(x)), 2)) {
    const opsi = ["Trias", "Jura", "Kapur"];
    qs.push({ teks: `Pada periode apa ${d.nama} hidup?`, opsi, benar: opsi.indexOf(PERIODE_INFO[d.periode].nama), penjelasan: `${d.nama} hidup pada periode ${PERIODE_INFO[d.periode].nama}, ${formatMya(d.mya)} (perkiraan).`, dino: d.id });
  }
  // Makanan
  for (const d of pick(dinosaurs.filter((x) => x.makan !== "Belum pasti" && !SKIP_MAKAN(x)), 2)) {
    const opsi = ["Pemakan daging (karnivor)", "Pemakan tumbuhan (herbivor)", "Pemakan tumbuhan dan hewan (omnivor)"];
    const idx = d.makan === "Karnivor" ? 0 : d.makan === "Herbivor" ? 1 : 2;
    qs.push({ teks: `Apa makanan utama ${d.nama}?`, opsi, benar: idx, penjelasan: `${d.nama} termasuk ${d.makan.toLowerCase()}. ${d.hidup}`, dino: d.id });
  }
  // Wilayah
  const dWil = pick(dinosaurs.filter((x) => x.wilayah.length === 1), 1);
  for (const d of dWil) {
    const benar = d.wilayah[0];
    const lain = pick((["Amerika Utara", "Amerika Selatan", "Eropa", "Afrika", "Asia", "Australia"] as Wilayah[]).filter((w) => w !== benar), 3);
    const opsi = shuffle([benar, ...lain]);
    qs.push({ teks: `Fosil ${d.nama} ditemukan di wilayah mana?`, opsi, benar: opsi.indexOf(benar), penjelasan: `Fosil ${d.nama} ditemukan di ${d.lokasi}.`, dino: d.id });
  }
  // Arti nama
  const dArti = dinosaurs.filter((x) => /^“[^”,]{3,28}”$/.test(x.arti));
  for (const d of pick(dArti, total - qs.length)) {
    const lain = pick(dArti.filter((x) => x.id !== d.id && x.arti !== d.arti), 3).map((x) => x.arti);
    const opsi = shuffle([d.arti, ...lain]);
    qs.push({ teks: `Apa arti nama ${d.nama}?`, opsi, benar: opsi.indexOf(d.arti), penjelasan: `Nama ${d.nama} berarti ${d.arti}.`, dino: d.id });
  }
  return shuffle(qs).slice(0, total);
}

const PRAISE = ["Tepat sekali! 🎉", "Hebat, jawabanmu benar! 🌟", "Benar! Kamu pandai. 🦖"];
const GENTLE = ["Belum tepat, tidak apa-apa — begitulah cara kita belajar! 🌱", "Hampir! Ilmuwan pun sering keliru, lalu belajar lagi. 🔎", "Jawaban itu menarik, tetapi belum tepat. Ayo lihat penjelasannya. 📚"];

export function Quiz() {
  const [round, setRound] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const start = () => {
    setRound(buildRound());
    setI(0);
    setChosen(null);
    setScore(0);
  };

  if (!round) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div aria-hidden="true" className="text-7xl">🧠</div>
        <h1 className="mt-2 text-4xl font-bold text-forest-900">Kuis Dinosaurus</h1>
        <p className="mt-3 text-lg text-earth-700">10 pertanyaan pilihan ganda tentang dinosaurus, periode, makanan, dan cara kerja ilmuwan. Tidak ada batas waktu. Jika jawabanmu belum tepat, kamu akan mendapat penjelasan yang membantu. Urutan soal selalu diacak.</p>
        <button type="button" onClick={start} className={`${btnPrimary} mt-6 text-lg`}>Mulai kuis</button>
      </div>
    );
  }

  const done = i >= round.length;
  if (done) {
    const msg = score >= 9 ? "Luar biasa! Kamu seperti paleontolog sungguhan! 🏆" : score >= 6 ? "Bagus sekali! Pengetahuanmu sudah kuat. 🌟" : score >= 3 ? "Awal yang baik! Baca ensiklopedia lalu coba lagi. 🌿" : "Setiap penjelajah mulai dari nol. Ayo jelajahi ensiklopedia dan coba lagi! 🦴";
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center" aria-live="polite">
        <div aria-hidden="true" className="text-7xl">🎖️</div>
        <h1 className="mt-2 text-4xl font-bold text-forest-900">Kuis selesai!</h1>
        <p className="mt-3 text-5xl font-bold text-sun-600">{score} / {round.length}</p>
        <p className="mt-3 text-lg text-earth-700">{msg}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={start} className={btnPrimary}>Coba lagi</button>
          <Link to="/ensiklopedia" className={`${btnSecondary} no-underline`}>Buka ensiklopedia</Link>
        </div>
      </div>
    );
  }

  const q = round[i];
  const answered = chosen !== null;
  const correct = chosen === q.benar;
  const next = () => { setI(i + 1); setChosen(null); };
  const answer = (n: number) => {
    if (answered) return;
    setChosen(n);
    if (n === q.benar) setScore((s) => s + 1);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between text-sm font-bold text-earth-700">
        <span>Pertanyaan {i + 1} dari {round.length}</span>
        <span>Skor: {score}</span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-earth-100" role="progressbar" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={i + (answered ? 1 : 0)} aria-label="Kemajuan kuis">
        <div className="h-full rounded-full bg-forest-500 transition-all" style={{ width: `${((i + (answered ? 1 : 0)) / round.length) * 100}%` }} />
      </div>
      <h1 className="mt-6 font-serif text-2xl font-bold text-forest-900 sm:text-3xl" id="soal">{q.teks}</h1>
      <div role="group" aria-labelledby="soal" className="mt-5 grid gap-3">
        {q.opsi.map((o, n) => {
          const isRight = answered && n === q.benar;
          const isWrong = answered && n === chosen && !correct;
          return (
            <button
              key={o}
              type="button"
              onClick={() => answer(n)}
              disabled={answered}
              aria-pressed={chosen === n}
              className={`min-h-14 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold transition ${
                isRight ? "border-forest-600 bg-forest-100 text-forest-900" : isWrong ? "border-sun-600 bg-sun-100 text-earth-900" : "border-earth-200 bg-white text-earth-900 hover:border-forest-500 hover:bg-forest-50"
              } disabled:cursor-default`}
            >
              <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-cream-200 text-sm">{String.fromCharCode(65 + n)}</span>
              {o}
              {isRight && <span className="ml-2" aria-label="jawaban benar">✓</span>}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-5">
        {answered && (
          <div className={`rounded-2xl border-2 p-4 ${correct ? "border-forest-400 bg-forest-50" : "border-sun-400 bg-sun-100"}`}>
            <p className="text-lg font-bold text-forest-900">{correct ? PRAISE[i % PRAISE.length] : GENTLE[i % GENTLE.length]}</p>
            {!correct && <p className="mt-1">Jawaban yang benar: <strong>{q.opsi[q.benar]}</strong></p>}
            <p className="mt-1 text-earth-800">{q.penjelasan}</p>
            {q.dino && <Link to={`/dino/${q.dino}`} className="mt-2 inline-flex min-h-11 items-center font-bold text-forest-700 underline">Baca selengkapnya →</Link>}
            <div className="mt-3">
              <button type="button" onClick={next} className={btnPrimary}>{i + 1 === round.length ? "Lihat hasil" : "Pertanyaan berikutnya"}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
