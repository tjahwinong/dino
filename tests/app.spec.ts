import { expect, test } from "@playwright/test";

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

test("detail: fakta ilmiah, cerita berlabel, dan audio placeholder", async ({ page }) => {
  await page.goto("/#/dino/tyrannosaurus-rex");
  await expect(page.getByRole("heading", { level: 1, name: "Tyrannosaurus rex" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fakta ilmiah" })).toBeVisible();
  await expect(page.getByText("Hanya imajinasi — bukan fakta ilmiah")).toBeVisible();
  await expect(page.getByText("Audio belum tersedia")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("figure img")).toHaveJSProperty("complete", true);
});

test("gambar yang belum tersedia menampilkan placeholder berlabel", async ({ page }) => {
  await page.goto("/#/dino/cetiosaurus");
  await expect(page.getByRole("img", { name: "Gambar Cetiosaurus belum tersedia" })).toBeVisible();
  await expect(page.getByText("Gambar belum tersedia", { exact: true })).toBeVisible();
});

test("favorit tersimpan di localStorage dan bertahan setelah reload", async ({ page }) => {
  await page.goto("/#/dino/triceratops");
  await page.getByRole("button", { name: "Tambahkan Triceratops ke favorit" }).click();

  await page.getByRole("link", { name: /^Favorit/ }).click();
  await expect(page.getByRole("heading", { name: "Koleksi Favoritku" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat detail Triceratops" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("link", { name: "Lihat detail Triceratops" })).toBeVisible();
});

test("garis waktu bisa berpindah periode", async ({ page }) => {
  await page.goto("/#/garis-waktu");
  await expect(page.getByRole("heading", { name: /^Periode/ })).toBeVisible();
  await page.getByRole("button", { name: /Trias/ }).click();
  await expect(page.getByRole("heading", { name: /^.*Periode Trias/ })).toBeVisible();
});

test("kuis berjalan 10 soal sampai hasil akhir", async ({ page }) => {
  await page.goto("/#/kuis");
  await page.getByRole("button", { name: "Mulai kuis" }).click();

  for (let i = 0; i < 10; i++) {
    const options = page.locator('[role="group"][aria-labelledby="soal"] button');
    await expect(options.first()).toBeEnabled();
    await options.first().click();
    await page.getByRole("button", { name: i === 9 ? "Lihat hasil" : "Pertanyaan berikutnya" }).click();
  }

  await expect(page.getByRole("heading", { name: "Kuis selesai!" })).toBeVisible();
  await expect(page.getByText(/\d+ \/ 10/)).toBeVisible();
});
