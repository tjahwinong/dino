import { useEffect, useRef, useState } from "react";
import type { Dino } from "../data/types";
import { getAssets } from "../lib/manifest";

type Status = "checking" | "ok" | "none";

function namaPlatform(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host.includes("freesound.org") ? "Freesound" : host;
  } catch {
    return "sumber";
  }
}

function urlProfilPenulis(url: string) {
  try {
    const u = new URL(url);
    const m = u.pathname.match(/^\/people\/[^/]+\//);
    return m ? `${u.origin}${m[0]}` : url;
  } catch {
    return url;
  }
}

function labelLisensi(lisensi: string) {
  return lisensi === "CC0 1.0" ? "CC0" : lisensi;
}

function mimeAudio(url: string) {
  const path = url.split(/[?#]/)[0].toLowerCase();
  if (path.endsWith(".opus") || path.endsWith(".ogg")) return "audio/ogg";
  if (path.endsWith(".mp3")) return "audio/mpeg";
  if (path.endsWith(".wav")) return "audio/wav";
  if (path.endsWith(".webm")) return "audio/webm";
  return undefined;
}

/**
 * Pemutar audio. Kontrol hanya aktif bila berkas audio benar-benar valid
 * (dapat dimuat dan berdurasi > 0). Berkas kosong/rusak/tidak ada → "Audio belum tersedia".
 * Tidak pernah memutar otomatis.
 */
export function AudioPlayer({ dino }: { dino: Dino }) {
  const audio = getAssets(dino.id, dino.nama).audio;
  const ref = useRef<HTMLAudioElement>(null);
  const [status, setStatus] = useState<Status>("checking");
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setStatus((s) => (s === "checking" ? "none" : s)), 6000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const cek = () => {
      const d = a.duration;
      if (Number.isFinite(d) && d > 0) {
        setDur(d);
        setStatus("ok");
      } else if (a.error) {
        setStatus("none");
      }
    };
    const gagal = () => setStatus("none");
    cek();
    a.addEventListener("loadedmetadata", cek);
    a.addEventListener("error", gagal);
    return () => {
      a.removeEventListener("loadedmetadata", cek);
      a.removeEventListener("error", gagal);
    };
  }, [dino.id]);

  useEffect(() => {
    if (ref.current) ref.current.volume = volume;
  }, [volume, status]);

  const toggle = () => {
    const a = ref.current;
    if (!a || status !== "ok") return;
    if (a.paused) {
      a.play().catch(() => setStatus("none"));
    } else {
      a.pause();
    }
  };
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  return (
    <section aria-labelledby="audio-judul" className="rounded-3xl border-2 border-earth-100 bg-white p-5">
      <h3 id="audio-judul" className="text-lg font-bold text-forest-900">
        <span aria-hidden="true">🔊 </span>Audio
      </h3>
      <audio
        ref={ref}
        {...(audio.fallbackUrl ? {} : { src: audio.url })}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      >
        {audio.fallbackUrl && (
          <>
            <source src={audio.url} type={mimeAudio(audio.url)} />
            <source src={audio.fallbackUrl} type={mimeAudio(audio.fallbackUrl)} />
          </>
        )}
      </audio>
      {status !== "ok" ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" disabled aria-disabled="true" className="inline-flex min-h-12 cursor-not-allowed items-center gap-2 rounded-full bg-earth-100 px-5 font-bold text-earth-600">
            <span aria-hidden="true">▶</span> Putar
          </button>
          <p className="font-bold text-earth-700">{status === "checking" ? "Memeriksa audio…" : "Audio belum tersedia"}</p>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? `Jeda audio ${dino.nama}` : `Putar audio ${dino.nama}`}
              className="inline-flex min-h-12 min-w-28 items-center justify-center gap-2 rounded-full bg-forest-700 px-5 font-bold text-white hover:bg-forest-800"
            >
              <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
              {playing ? "Jeda" : "Putar"}
            </button>
            <label className="flex items-center gap-2 text-sm font-bold text-earth-700">
              <span aria-hidden="true">🔉</span>
              Volume
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume audio"
                className="w-32"
              />
            </label>
            <span className="text-sm tabular-nums text-earth-600" aria-live="off">
              {fmt(time)} / {fmt(dur)}
            </span>
          </div>
          {audio.label && <p className="rounded-xl bg-sun-100 px-3 py-2 text-sm font-bold text-sun-700">{audio.label}</p>}
          {audio.transcript && (
            <details className="rounded-xl bg-cream-100 p-3">
              <summary className="cursor-pointer font-bold text-forest-800">Transkrip audio</summary>
              <p className="mt-2 text-earth-700">{audio.transcript}</p>
            </details>
          )}
        </div>
      )}
      {audio.alasan && <p className="mt-3 text-sm text-earth-700">{audio.alasan}</p>}
      {audio.source && (
        <p className="mt-3 text-sm text-earth-600">
          Suara:{" "}
          <a
            href={urlProfilPenulis(audio.source.pageUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-forest-700 underline"
          >
            {audio.source.author}
          </a>
          {" · "}
          <a
            href={audio.source.pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-forest-700 underline"
          >
            {namaPlatform(audio.source.pageUrl)}
          </a>
          {" · "}
          <a
            href={audio.source.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-forest-700 underline"
          >
            {labelLisensi(audio.source.license)}
          </a>
        </p>
      )}
      {status !== "ok" && (
        <p className="mt-3 text-sm text-earth-600">
          Tidak ada rekaman suara dinosaurus yang asli — dinosaurus punah jutaan tahun lalu. Bila ada audio, itu hanya efek atau rekonstruksi, dan akan diberi label.
        </p>
      )}
    </section>
  );
}
