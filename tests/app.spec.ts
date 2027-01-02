import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

type SumberAudio = { author: string; pageUrl: string; license: string; licenseUrl: string };

async function pindahRute(page: Page, path: string): Promise<void> {
  await page.evaluate((tujuan) => {
    window.history.pushState({}, "", tujuan);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, path);
}

const manifest = JSON.parse(readFileSync(new URL("../src/data/manifest.json", import.meta.url), "utf8")) as {
  items: Record<string, { audio?: { url?: string; source?: SumberAudio | null } }>;
};

const satuSumberPerAudio = (() => {
  const unik = new Map<string, { id: string; source: SumberAudio }>();
  for (const [id, item] of Object.entries(manifest.items)) {
    const source = item.audio?.source;
    if (!source) continue;
    const kunci = `${source.author}|${source.pageUrl}`;
    if (!unik.has(kunci)) unik.set(kunci, { id, source });
  }
  return [...unik.values()];
})();

test("beranda, navigasi, dan pencarian ensiklopedia", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Petualangan ke");
  await expect(page.getByRole("link", { name: "Jelajah Dino" }).first()).toBeVisible();

  await page.getByRole("link", { name: "Ensiklopedia", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Ensiklopedia Dinosaurus" })).toBeVisible();

  await page.locator("#cari").fill("Stegosaurus");
  await expect(page.getByRole("status")).toContainText("Menampilkan 1 dari");
  await expect(page.getByRole("link", { name: "Lihat detail Stegosaurus" })).toBeVisible();
});

test("detail: fakta ilmiah, cerita berlabel, dan audio efek rekaan", async ({ page }) => {
  await page.goto("/dino/tyrannosaurus-rex");
  await expect(page.getByRole("heading", { level: 1, name: "Tyrannosaurus rex" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fakta ilmiah" })).toBeVisible();
  await expect(page.getByText("Hanya imajinasi — bukan fakta ilmiah")).toBeVisible();
  await expect(page.getByRole("button", { name: "Putar audio Tyrannosaurus rex" })).toBeVisible({ timeout: 8000 });
  await expect(page.getByText("Efek suara rekaan — bukan rekaman asli hewan purba.")).toBeVisible();
  await expect(page.getByText("Transkrip audio")).toBeVisible();
  await page.getByRole("button", { name: "Putar audio Tyrannosaurus rex" }).click();
  await expect(page.getByRole("button", { name: "Jeda audio Tyrannosaurus rex" })).toBeVisible();
  const kreditRex = page.locator('section[aria-labelledby="audio-judul"]').getByText(/^Suara: /);
  await expect(kreditRex).toHaveText("Suara: Logicogonist · Freesound · CC0");
  await expect(page.locator("figure img").first()).toHaveJSProperty("complete", true);
  await expect(page.locator("figure img").nth(1)).toHaveJSProperty("complete", true);

  for (const { id, source } of satuSumberPerAudio) {
    await page.goto(`/dino/${id}`);
    const kredit = page.locator('section[aria-labelledby="audio-judul"]').getByText(/^Suara: /);
    await expect(kredit).toHaveText(`Suara: ${source.author} · Freesound · CC0`);
    const profil = source.pageUrl.match(/^https:\/\/freesound\.org(\/people\/[^/]+\/)/);
    await expect(kredit.getByRole("link", { name: source.author, exact: true })).toHaveAttribute(
      "href",
      profil ? `https://freesound.org${profil[1]}` : source.pageUrl,
    );
    await expect(kredit.getByRole("link", { name: "Freesound", exact: true })).toHaveAttribute("href", source.pageUrl);
    await expect(kredit.getByRole("link", { name: "CC0", exact: true })).toHaveAttribute("href", source.licenseUrl);
  }
});

test("detail: cerita imajinatif memakai naskah baru yang dilunakkan", async ({ page }) => {
  await page.goto("/dino/triceratops");
  await expect(page.getByText("Hanya imajinasi — bukan fakta ilmiah")).toBeVisible();
  await expect(page.getByText(/Fosil Triceratops dewasa biasanya ditemukan sendirian/)).toBeVisible();
  await expect(page.getByText(/hanya dugaan — masuk akal, tetapi belum terbukti/)).toBeVisible();

  await page.goto("/dino/brachiosaurus");
  await expect(page.getByText(/tidak ada yang tahu bagaimana sauropoda sebesar ini tidur/)).toBeVisible();
  await expect(page.getByText(/tidur berdiri/)).toHaveCount(0);
});

test("detail: foto fosil dan rekonstruksi artistik ditampilkan dengan kredit", async ({ page }) => {
  await page.goto("/dino/tyrannosaurus-rex");
  await expect(page.getByText("Foto fosil / kerangka")).toBeVisible();
  await expect(page.getByText("Rekonstruksi artistik")).toBeVisible();
  await expect(page.getByText(/perkiraan artistik, bukan foto hewan hidup/)).toBeVisible();
  await expect(page.locator("figure img")).toHaveCount(2);
});

test("detail: rekonstruksi yang ditandai Commons kurang akurat/usang tampil catatan peringatan", async ({ page }) => {
  await page.goto("/dino/minmi");
  await expect(page.getByText(/Commons menandai rekonstruksi ini tidak akurat/)).toBeVisible();
});

test("detail: rekonstruksi pengganti memakai kredit baru tanpa peringatan usang", async ({ page }) => {
  await page.goto("/dino/saturnalia");
  await expect(page.locator("figcaption").filter({ hasText: "CaetaMS" })).toBeVisible();
  await expect(page.getByText(/Commons menandai rekonstruksi ini/)).toHaveCount(0);

  await page.goto("/dino/sinosauropteryx");
  await expect(page.locator("figcaption").filter({ hasText: "Conty" })).toBeVisible();
  await expect(page.getByText(/Commons menandai rekonstruksi ini/)).toHaveCount(0);
});

test("detail: tautan sebelumnya/berikutnya tetap dalam kategori yang sama", async ({ page }) => {
  await page.goto("/dino/dilophosaurus");
  const navDino = page.locator('nav[aria-label="Dinosaurus lain"]');
  await expect(navDino).toBeVisible();
  await expect(navDino.getByRole("link", { name: /Diplodocus/ })).toBeVisible();
  await expect(navDino.getByRole("link", { name: /Dimetrodon/ })).toHaveCount(0);

  await page.goto("/dino/pteranodon");
  const navLain = page.locator('nav[aria-label="Hewan prasejarah lain"]');
  await expect(navLain).toBeVisible();
  await expect(navLain.getByRole("link", { name: /Quetzalcoatlus/ })).toBeVisible();
  await expect(navLain.getByRole("link", { name: /Tyrannosaurus/ })).toHaveCount(0);
});

test("detail: entri tanpa foto fosil tetap menampilkan rekonstruksi", async ({ page }) => {
  await page.goto("/dino/tawa");
  await expect(page.getByText("Rekonstruksi artistik")).toBeVisible();
  await expect(page.getByText("Foto fosil / kerangka")).toHaveCount(0);
  await expect(page.getByText("Gambar belum tersedia", { exact: true })).toHaveCount(0);
});

test("kartu ensiklopedia menampilkan rekonstruksi bila foto fosil belum tersedia", async ({ page }) => {
  await page.goto("/ensiklopedia");
  await page.locator("#cari").fill("Tawa");
  await expect(page.getByRole("status")).toContainText("Menampilkan 1 dari");
  const card = page.locator("article").filter({ has: page.getByRole("link", { name: /Lihat detail Tawa/ }) });
  await expect(card.locator("img")).toBeVisible();
  await expect(card.getByText("Gambar belum tersedia", { exact: true })).toHaveCount(0);
});

test("detail: pengganti foto fosil utama tampil dengan kredit dan catatan", async ({ page }) => {
  await page.goto("/dino/cetiosaurus");
  await expect(page.getByText("Foto fosil / kerangka")).toBeVisible();
  await expect(page.locator("figcaption").filter({ hasText: "Paul Stainthorp" })).toBeVisible();
  await page.goto("/dino/shunosaurus");
  await expect(page.locator("figcaption").filter({ hasText: "Daderot" })).toBeVisible();
  await page.goto("/dino/archaeopteryx");
  await expect(page.locator("figcaption").filter({ hasText: "H. Raab" })).toBeVisible();
  await page.goto("/dino/anchiornis");
  await expect(page.locator("figcaption").filter({ hasText: "Johan Lindgren" })).toBeVisible();
  await page.goto("/dino/minmi");
  await expect(page.getByText("Foto fosil / kerangka")).toBeVisible();
  await expect(page.getByText(/hanya menampilkan tulang kaki kiri holotipe/)).toBeVisible();
  await page.goto("/dino/leaellynasaura");
  await expect(page.getByText("Foto fosil / kerangka")).toBeVisible();
  await expect(page.locator("figcaption").filter({ hasText: "Benjamin Healley" })).toBeVisible();
  await expect(page.getByText(/hanya menampilkan tengkorak holotipe/)).toBeVisible();
});

test("favorit tersimpan di localStorage dan bertahan setelah reload", async ({ page }) => {
  await page.goto("/dino/triceratops");
  await page.getByRole("button", { name: "Tambahkan Triceratops ke favorit" }).click();

  await page.getByRole("link", { name: /^Favorit/ }).click();
  await expect(page.getByRole("heading", { name: "Koleksi Favoritku" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat detail Triceratops" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("link", { name: "Lihat detail Triceratops" })).toBeVisible();
});

test("garis waktu bisa berpindah periode", async ({ page }) => {
  await page.goto("/garis-waktu");
  await expect(page.getByRole("heading", { name: /^Periode/ })).toBeVisible();
  await page.getByRole("button", { name: /Trias/ }).click();
  await expect(page.getByRole("heading", { name: "Periode Trias", exact: true })).toBeVisible();
});

test("kartu periode di beranda membuka garis waktu pada periode terpilih", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /^Trias/ }).click();
  await expect(page).toHaveURL(/\/garis-waktu$/);
  await expect(page.getByRole("heading", { name: "Periode Trias", exact: true })).toBeVisible();
});

test("garis waktu tetap tampil saat sessionStorage diblokir", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/garis-waktu");
  await expect(page.getByRole("heading", { name: "Periode Jura", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("kuis berjalan 10 soal sampai hasil akhir dan skor sesuai umpan balik", async ({ page }) => {
  await page.goto("/kuis");
  await page.getByRole("button", { name: "Mulai kuis" }).click();

  let benar = 0;
  for (let i = 0; i < 10; i++) {
    const options = page.locator('[role="group"][aria-labelledby="soal"] button');
    await expect(options.first()).toBeEnabled();
    await options.first().click();
    const next = page.getByRole("button", { name: i === 9 ? "Lihat hasil" : "Pertanyaan berikutnya" });
    await expect(next).toBeVisible();
    if ((await page.getByText("Jawaban yang benar:").count()) === 0) benar++;
    await next.click();
  }

  await expect(page.getByRole("heading", { name: "Kuis selesai!" })).toBeVisible();
  await expect(page.getByText(`${benar} / 10`)).toBeVisible();
});

test("ensiklopedia: kategori bukan dinosaurus, filter, dan hapus filter", async ({ page }) => {
  await page.goto("/ensiklopedia");
  const status = page.getByRole("status");
  await expect(status).toContainText("Menampilkan 112 dari 112 dinosaurus");

  await page.getByRole("button", { name: "Bukan dinosaurus" }).click();
  await expect(status).toContainText("Menampilkan 5 dari 5 hewan prasejarah lain");
  await expect(page.getByText("Mengapa mereka tidak termasuk dinosaurus?")).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat detail Pteranodon" })).toBeVisible();

  await page.getByRole("button", { name: "Dinosaurus", exact: true }).click();
  await expect(status).toContainText("Menampilkan 112 dari 112 dinosaurus");

  const jumlah = async () => Number((await status.textContent())?.match(/Menampilkan (\d+) dari/)?.[1] ?? NaN);

  await page.getByRole("combobox", { name: /^Makanan/ }).selectOption("Karnivor");
  await expect.poll(jumlah).toBeLessThan(112);
  const setelahMakanan = await jumlah();
  expect(setelahMakanan).toBeGreaterThan(0);

  await page.getByRole("combobox", { name: /^Periode/ }).selectOption("jura");
  await expect.poll(jumlah).toBeLessThan(setelahMakanan);
  expect(await jumlah()).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Hapus semua filter" }).click();
  await expect(status).toContainText("Menampilkan 112 dari 112 dinosaurus");
});

test("kuis tidak menampilkan opsi arti nama yang kembar", async ({ page }) => {
  await page.goto("/kuis");
  const rounds = await page.evaluate(async () => {
    Math.random = () => 0.19;
    const modPath = "/src/pages/Quiz.tsx";
    const mod = (await import(modPath)) as { buildRound: () => { teks: string; opsi: string[]; benar: number }[] };
    return mod.buildRound();
  });
  const arti = rounds.filter((q) => q.teks.startsWith("Apa arti nama"));
  expect(arti).toHaveLength(1);
  expect(arti[0].teks).toContain("Tuojiangosaurus");
  expect(new Set(arti[0].opsi).size).toBe(arti[0].opsi.length);
  expect(arti[0].opsi[arti[0].benar]).toBe("“kadal dari Sungai Tuo”");
});

test("tautan beranda dan footer mengatur ulang filter ensiklopedia", async ({ page }) => {
  const status = page.getByRole("status");
  const kategoriLain = () => page.getByRole("link", { name: /^Bukan dinosaurus/ });

  await page.goto("/");
  await expect(page.locator("footer")).toContainText(
    "didedikasikan untuk buah hati yang sedang suka sekali dino, cakrawala kerinduanku",
  );
  await kategoriLain().click();
  await expect(status).toContainText("Menampilkan 5 dari 5 hewan prasejarah lain");

  await page.getByRole("link", { name: "Semua dinosaurus" }).click();
  await expect(status).toContainText("Menampilkan 112 dari 112 dinosaurus");

  await page.getByRole("link", { name: "Jelajah Dino" }).first().click();
  await kategoriLain().click();
  await expect(status).toContainText("Menampilkan 5 dari 5 hewan prasejarah lain");
  await page.getByRole("link", { name: "Jelajah Dino" }).first().click();
  await page.getByRole("link", { name: /^Lihat semua 112 dinosaurus$/ }).click();
  await expect(status).toContainText("Menampilkan 112 dari 112 dinosaurus");

  await page.getByRole("link", { name: "Jelajah Dino" }).first().click();
  await kategoriLain().click();
  await expect(status).toContainText("Menampilkan 5 dari 5 hewan prasejarah lain");
  await page.getByRole("link", { name: "Jelajah Dino" }).first().click();
  await page.getByRole("link", { name: /^Mulai menjelajah/ }).click();
  await expect(status).toContainText("Menampilkan 112 dari 112 dinosaurus");
});

test("kredit: audio efek rekaan CC0 ditampilkan per sumber", async ({ page }) => {
  await page.goto("/kredit");
  await expect(page.getByRole("heading", { name: "Kredit audio" })).toBeVisible();
  const tabel = page.getByRole("table", { name: "Daftar kredit audio" });
  await expect(tabel.locator("tbody tr")).toHaveCount(10);
  const baris = tabel.getByRole("row", { name: /dinosaur roar 1/ });
  await expect(baris).toContainText("Logicogonist");
  await expect(baris).toContainText("CC0 1.0");
  await expect(baris.getByRole("link", { name: "Freesound" })).toHaveAttribute("href", "https://freesound.org/people/Logicogonist/sounds/810951/");
  await expect(page.getByText(/bukan rekaman asli hewan purba/).first()).toBeVisible();
});

test("favorit membuang ID lama dan duplikat saat dimuat", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("jelajah-dino:favorit:v1", JSON.stringify(["triceratops", "triceratops", "id-lama"]));
  });
  await page.goto("/favorit");
  await expect(page.getByRole("link", { name: "Lihat detail Triceratops" })).toHaveCount(1);
  await expect(page.locator('span[aria-label="1 favorit"]')).toHaveText("1");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("jelajah-dino:favorit:v1"))).toBe(JSON.stringify(["triceratops"]));
});

test("favorit tetap berfungsi saat localStorage diblokir", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/dino/triceratops");
  await page.getByRole("button", { name: "Tambahkan Triceratops ke favorit" }).click();
  await expect(page.getByRole("button", { name: "Hapus Triceratops dari favorit" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: /^Favorit/ }).click();
  await expect(page.getByRole("heading", { name: "Koleksi Favoritku" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat detail Triceratops" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Koleksi Favoritku" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Koleksimu masih kosong" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("detail: audio menampilkan fallback dan alasan hanya bila tersedia", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await page.evaluate(async () => {
    const modPath = "/src/lib/manifest.ts";
    const mod = (await import(modPath)) as {
      manifest: { items: Record<string, { audio: Record<string, unknown> }> };
    };
    const audio = mod.manifest.items["tyrannosaurus-rex"].audio;
    audio.fallbackUrl = "assets/audio/theropod-snarl.mp3";
    audio.alasan = "Alasan uji tampil.";
    window.history.pushState({}, "", "/dino/tyrannosaurus-rex");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });

  const audioRex = page.locator('section[aria-labelledby="audio-judul"] audio');
  await expect(audioRex.locator("source")).toHaveCount(2);
  await expect(audioRex.locator("source").nth(0)).toHaveAttribute("src", "assets/audio/theropod-roar.mp3");
  await expect(audioRex.locator("source").nth(0)).toHaveAttribute("type", "audio/mpeg");
  await expect(audioRex.locator("source").nth(1)).toHaveAttribute("src", "assets/audio/theropod-snarl.mp3");
  await expect(audioRex.locator("source").nth(1)).toHaveAttribute("type", "audio/mpeg");
  await expect(audioRex).not.toHaveAttribute("src", /.*/);
  await expect(page.getByText("Alasan uji tampil.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Putar audio Tyrannosaurus rex" })).toBeVisible({ timeout: 8000 });

  await page.evaluate(() => {
    window.history.pushState({}, "", "/dino/stegosaurus");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  const audioLain = page.locator('section[aria-labelledby="audio-judul"] audio');
  await expect(audioLain).toHaveAttribute("src", "assets/audio/stegosaur-call.mp3");
  await expect(audioLain.locator("source")).toHaveCount(0);
  await expect(page.getByText("Alasan uji tampil.")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("detail: varian audio dipilih deterministik dan kredit mengikuti varian", async ({ page }) => {
  await page.goto("/");
  const dipilih = await page.evaluate(async () => {
    const modPath = "/src/lib/manifest.ts";
    const mod = (await import(modPath)) as {
      manifest: { items: Record<string, { audio: Record<string, unknown> }> };
      getAssets: (id: string, nama: string) => { audio: { url: string; source?: { author?: string } | null } };
    };
    const sumber = (author: string, pageUrl: string) => ({
      title: author,
      author,
      pageUrl,
      license: "CC0 1.0",
      licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    });
    const audio = mod.manifest.items["stegosaurus"].audio;
    audio.varian = [
      {
        url: "assets/audio/stegosaur-call.mp3",
        label: "Label A",
        transcript: "Transkrip A",
        source: sumber("Penulis A", "https://freesound.org/people/A/sounds/1/"),
      },
      {
        url: "assets/audio/herbivore-call.mp3",
        label: "Label B",
        transcript: "Transkrip B",
        source: sumber("Penulis B", "https://freesound.org/people/B/sounds/2/"),
      },
    ];
    const a = mod.getAssets("stegosaurus", "Stegosaurus").audio;
    const b = mod.getAssets("stegosaurus", "Stegosaurus").audio;
    return { a, b };
  });

  expect(dipilih.a.url).toBe(dipilih.b.url);
  expect(dipilih.a.source?.author).toBe(dipilih.b.source?.author);
  const varianA = dipilih.a.url === "assets/audio/stegosaur-call.mp3";
  const label = varianA ? "Label A" : "Label B";
  const transkrip = varianA ? "Transkrip A" : "Transkrip B";
  const penulis = varianA ? "Penulis A" : "Penulis B";

  await page.evaluate(() => {
    window.history.pushState({}, "", "/dino/stegosaurus");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.getByRole("button", { name: "Putar audio Stegosaurus" })).toBeVisible({ timeout: 8000 });
  const kredit = page.locator('section[aria-labelledby="audio-judul"]').getByText(/^Suara: /);
  await expect(kredit).toHaveText(`Suara: ${penulis} · Freesound · CC0`);
  await expect(page.getByText(label, { exact: true })).toBeVisible();
  await page.getByText("Transkrip audio", { exact: true }).click();
  await expect(page.getByText(transkrip, { exact: true })).toBeVisible();

  await page.evaluate(() => {
    window.history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Petualangan ke");
  await page.evaluate(() => {
    window.history.pushState({}, "", "/dino/stegosaurus");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(kredit).toHaveText(`Suara: ${penulis} · Freesound · CC0`);
  await expect(page.getByText(label, { exact: true })).toBeVisible();
});

test("semua 117 halaman detail memuat audio lama tanpa error konsol", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const ids = Object.keys(manifest.items);
  expect(ids).toHaveLength(117);
  await page.goto("/");
  for (const id of ids) {
    const url = manifest.items[id].audio?.url;
    expect(url).toBeTruthy();
    await pindahRute(page, `/dino/${id}`);
    const audio = page.locator('section[aria-labelledby="audio-judul"] audio');
    await expect(audio).toHaveAttribute("src", url!);
    await expect(audio.locator("source")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
test("router: URL bersih, tautan hash lama dialihkan, dan tombol kembali berfungsi", async ({ page }) => {
  await page.goto("/#/dino/triceratops");
  await expect(page).toHaveURL(/\/dino\/triceratops$/);
  await expect(page.getByRole("heading", { level: 1, name: "Triceratops" })).toBeVisible();

  await page.getByRole("link", { name: "Ensiklopedia", exact: true }).click();
  await expect(page).toHaveURL(/\/ensiklopedia$/);
  await expect(page.getByRole("heading", { name: "Ensiklopedia Dinosaurus" })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/dino\/triceratops$/);
  await expect(page.getByRole("heading", { level: 1, name: "Triceratops" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Triceratops" })).toBeVisible();
});

test("meta: judul, canonical, OG, dan JSON-LD mengikuti halaman", async ({ page }) => {
  const ld = async () => {
    const teks = await page.locator('script[data-seo="jsonld"]').textContent();
    return JSON.parse(teks ?? "[]") as { "@type": string }[];
  };

  await page.goto("/");
  await expect(page).toHaveTitle("Jelajah Dino — Ensiklopedia Dinosaurus Interaktif");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://dino.kaderjenengan.xyz/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://dino.kaderjenengan.xyz/assets/og/halaman-beranda.jpg",
  );
  expect((await ld()).map((x) => x["@type"])).toEqual(["WebSite"]);

  await page.goto("/dino/triceratops");
  await expect(page).toHaveTitle(/^Triceratops.* — Jelajah Dino$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://dino.kaderjenengan.xyz/dino/triceratops",
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://dino.kaderjenengan.xyz/assets/og/dino-triceratops.jpg",
  );
  expect((await ld()).map((x) => x["@type"])).toEqual(["Article", "BreadcrumbList"]);

  await page.goto("/kuis");
  expect((await ld()).map((x) => x["@type"])).toEqual(["Quiz"]);
  await page.getByRole("link", { name: "Beranda", exact: true }).click();
  expect((await ld()).map((x) => x["@type"])).toEqual(["WebSite"]);
  await page.goto("/ensiklopedia");
  expect((await ld()).map((x) => x["@type"])).not.toContain("Quiz");
});

test("header mobile: tinggi maksimal 64 px, menu dapat diakses, dan fokus terkelola", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const header = page.locator("header");
  const box = await header.boundingBox();
  expect(box?.height).toBeLessThanOrEqual(64);

  const buka = page.getByRole("button", { name: "Buka menu navigasi" });
  await expect(buka).toHaveAttribute("aria-expanded", "false");
  await buka.click();
  await expect(page.getByRole("button", { name: "Tutup menu navigasi" })).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#menu-mobile");
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Beranda", exact: true })).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(menu.getByRole("link", { name: /^Favorit/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link", { name: "Beranda", exact: true })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Buka menu navigasi" })).toBeFocused();

  await page.getByRole("button", { name: "Buka menu navigasi" }).click();
  await page.locator("#menu-mobile").getByRole("link", { name: "Kuis", exact: true }).click();
  await expect(page).toHaveURL(/\/kuis$/);
  await expect(page.getByRole("heading", { name: "Kuis Dinosaurus" })).toBeVisible();
  await expect(page.locator("#menu-mobile")).toHaveCount(0);
});

test("gambar responsif: srcset, sizes, dimensi eksplisit, dan lazy kecuali hero", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const hero = page.locator("#isi section").first().locator("img").first();
  await expect(hero).toHaveAttribute("loading", "eager");
  await expect(hero).toHaveAttribute("width", "800");
  await expect(hero).toHaveAttribute("height", "530");
  await expect(hero).toHaveAttribute("srcset", /^assets\/dinosaurs\/tyrannosaurus-rex-480\.webp 480w, assets\/dinosaurs\/tyrannosaurus-rex\.webp 800w$/);
  await expect(hero).toHaveAttribute("sizes", /./);
  await expect.poll(() => hero.evaluate((img: HTMLImageElement) => img.currentSrc)).toContain("tyrannosaurus-rex-480.webp");

  const card = page.locator("#isi section").nth(1).locator("img").first();
  await expect(card).toHaveAttribute("loading", "lazy");
  await expect(card).toHaveAttribute("srcset", /-480\.webp 480w, assets\/dinosaurs\/.+\.webp 800w$/);
  await expect(card).toHaveAttribute("sizes", /./);
  expect(await card.getAttribute("width")).toMatch(/^\d+$/);
  expect(await card.getAttribute("height")).toMatch(/^\d+$/);

  await page.goto("/dino/triceratops");
  const gambar = page.locator("#isi figure img");
  await expect(gambar.first()).toHaveAttribute("loading", "eager");
  await expect(gambar.nth(1)).toHaveAttribute("loading", "lazy");
});

test("hero, copy, dan footer: kontras memadai, cerita dibaca, dan tanggal pembaruan tampil", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/Baca fakta ilmiahnya, baca cerita imajinatifnya/)).toBeVisible();
  await expect(page.getByText(/dengarkan cerita imajinatifnya/)).toHaveCount(0);
  await expect(page.locator("footer")).toContainText("Konten diperbarui 31 Desember 2026");

  const kontras = await page.evaluate(() => {
    const h1 = document.querySelector("main section h1");
    const panel = h1?.parentElement;
    const span = h1?.querySelector("span");
    if (!panel || !span) return 0;
    const rgb = (warna: string) => (warna.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
    const lum = (warna: string) => {
      const [r, g, b] = rgb(warna).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const a = lum(getComputedStyle(span).color);
    const b = lum(getComputedStyle(panel).backgroundColor);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
  expect(kontras).toBeGreaterThanOrEqual(4.5);

  await page.goto("/kredit");
  await expect(page.getByText(/sampaikan kepada pengelola situs/)).toBeVisible();
  await expect(page.getByText(/perbaiki berkas di/)).toHaveCount(0);
});
