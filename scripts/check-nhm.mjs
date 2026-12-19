import fs from "node:fs";
const f = JSON.parse(fs.readFileSync("scripts/out/found.json","utf8"));
const genus = {};
for (const fn of fs.readdirSync("src/data").filter(x=>/^dinos-/.test(x))) for (const line of fs.readFileSync("src/data/"+fn,"utf8").split("\n")) { const m=line.match(/^\s*id: "([^"]+)", nama: "[^"]+", ilmiah: "(\w+)/); if(m) genus[m[1]]=m[2]; }
let n=0;
for (const [id,g] of Object.entries(genus)) {
  try {
    const r = await fetch(`https://www.nhm.ac.uk/discover/dino-directory/${g.toLowerCase()}.html`, {headers:{"User-Agent":"DinoEnsiklopediaID/1.0"}});
    const t = r.ok ? (await r.text()).match(/<title>([^<]*)/)?.[1] ?? "" : "";
    f[id].nhm = t.toLowerCase().startsWith(g.toLowerCase());
    if (f[id].nhm) n++;
  } catch { f[id].nhm = false; }
  await new Promise(r=>setTimeout(r,250));
}
fs.writeFileSync("scripts/out/found.json", JSON.stringify(f,null,1));
console.log("NHM halaman valid:", n, "dari", Object.keys(genus).length);
