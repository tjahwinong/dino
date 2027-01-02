import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { ukuranWebp } from "./lib/webp.mjs";

const manifest = JSON.parse(readFileSync(path.join(process.cwd(), "src/data/manifest.json"), "utf8"));

test("responsif: gambar tersedia punya dimensi dan varian 480 px yang konsisten", () => {
  let dengan480 = 0;
  let tanpa480 = 0;
  for (const [id, item] of Object.entries(manifest.items)) {
    const aset = [item.image, item.rekonstruksi].filter((a) => a && a.status === "tersedia");
    for (const a of aset) {
      assert.ok(a.width > 0 && a.height > 0, `${id}: dimensi gambar wajib ada`);
      const berkas = path.join(process.cwd(), "public", a.url);
      assert.ok(existsSync(berkas), `${id}: berkas gambar hilang ${berkas}`);
      const ukuran = ukuranWebp(readFileSync(berkas));
      assert.deepEqual(ukuran, { width: a.width, height: a.height }, `${id}: dimensi manifest tidak cocok dengan berkas`);
      if (a.width > 480) {
        assert.equal(a.src480, a.url.replace(/\.webp$/, "-480.webp"), `${id}: URL varian 480 salah`);
        const berkas480 = path.join(process.cwd(), "public", a.src480);
        assert.ok(existsSync(berkas480), `${id}: varian 480 hilang ${berkas480}`);
        assert.ok(statSync(berkas480).size > 0, `${id}: varian 480 kosong`);
        const ukuran480 = ukuranWebp(readFileSync(berkas480));
        assert.equal(ukuran480?.width, 480, `${id}: lebar varian 480 tidak tepat`);
        dengan480++;
      } else {
        assert.equal(a.src480, undefined, `${id}: gambar <= 480 px tidak perlu varian`);
        tanpa480++;
      }
    }
  }
  assert.ok(dengan480 > 0, "harus ada gambar dengan varian 480 px");
  assert.ok(tanpa480 >= 0);
});
