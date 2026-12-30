import esbuild from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

export async function muatMeta() {
  const dir = mkdtempSync(path.join(tmpdir(), "jelajah-dino-meta-"));
  const outfile = path.join(dir, "meta.mjs");
  try {
    await esbuild.build({
      entryPoints: [path.resolve("src/lib/meta.ts")],
      bundle: true,
      platform: "node",
      format: "esm",
      target: "node20",
      outfile,
      logLevel: "silent",
    });
    return await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
