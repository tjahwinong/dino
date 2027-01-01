import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { muatMeta } from "./lib/load-meta.mjs";

const meta = await muatMeta();

test("meta: semua rute nyata punya canonical, gambar OG, dan berkas OG tersedia", () => {
  const rute = meta.semuaRute();
  assert.equal(rute.length, 123);
  assert.equal(new Set(rute.map((m) => m.path)).size, rute.length);
  for (const m of rute) {
    assert.match(m.canonical ?? "", /^https:\/\/dino\.kaderjenengan\.xyz\//);
    assert.match(m.image, /^https:\/\/dino\.kaderjenengan\.xyz\/assets\/og\/.+\.jpg$/);
    const file = path.join(process.cwd(), "public", m.image.replace(meta.SITE.url, ""));
    assert.ok(existsSync(file), `OG hilang: ${file}`);
    assert.ok(statSync(file).size > 1000, `OG terlalu kecil: ${file}`);
    assert.ok(m.title.length > 0 && m.description.length > 0);
  }
  assert.equal(meta.daftarKartuOg().length, 122);
  assert.equal(meta.META_TIDAK_DITEMUKAN.canonical, undefined);
  assert.equal(meta.metaUntukRute(["dino", "tidak-ada"]).path, "/404");
});

test("meta: JSON-LD sesuai jenis halaman dan hanya /kuis memakai Quiz", () => {
  const tipe = (route) => meta.metaUntukRute(route).jsonLd.map((x) => x["@type"]);
  assert.deepEqual(tipe([]), ["WebSite"]);
  assert.deepEqual(tipe(["dino", "triceratops"]), ["Article", "BreadcrumbList"]);
  assert.deepEqual(tipe(["kuis"]), ["Quiz"]);
  for (const m of meta.semuaRute()) {
    if (m.path !== "/kuis") assert.ok(!m.jsonLd.some((x) => x["@type"] === "Quiz"), m.path);
  }
  assert.equal(meta.metaUntukRute(["dino", "tyrannosaurus-rex"]).title, "Tyrannosaurus rex — Jelajah Dino");
  assert.match(meta.metaUntukRute(["dino", "triceratops"]).title, /^Triceratops \(.+\) — Jelajah Dino$/);
});

test("cache: _headers membedakan aset ber-hash dan aset publik", () => {
  const headers = readFileSync(path.join(process.cwd(), "public", "_headers"), "utf8");
  const blok = new Map(
    headers
      .split(/\n\s*\n/)
      .map((b) => b.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))
      .filter((l) => l.length > 0)
      .map((l) => [l[0], l.slice(1).join("\n")])
  );
  assert.match(blok.get("/static/*") ?? "", /Cache-Control: public, max-age=31536000, immutable/);
  assert.match(blok.get("/assets/*") ?? "", /Cache-Control: public, max-age=0, must-revalidate/);
  assert.ok(!/immutable/.test(blok.get("/assets/*") ?? ""));
});

test("meta: sitemap dan robots memuat rute yang ada saja", () => {
  const sitemap = meta.ruteSitemap();
  assert.equal(sitemap.length, 122);
  assert.ok(!sitemap.some((m) => m.path === "/favorit" || m.path === "/404"));
  assert.ok(sitemap.some((m) => m.path === "/dino/triceratops"));
  const xml = readFileSync(path.join(process.cwd(), "public", "sitemap.xml"), "utf8");
  assert.equal((xml.match(/<url>/g) ?? []).length, 122);
  assert.ok(xml.includes("<loc>https://dino.kaderjenengan.xyz/dino/triceratops</loc>"));
  assert.ok(!xml.includes("/favorit"));
  assert.ok(xml.includes("<lastmod>2026-12-31</lastmod>"));
  const robots = readFileSync(path.join(process.cwd(), "public", "robots.txt"), "utf8");
  assert.ok(robots.includes("Sitemap: https://dino.kaderjenengan.xyz/sitemap.xml"));
});
