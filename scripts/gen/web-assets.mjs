// Exporta fotos de cuadro completo de assets-gpt/out a src/assets/photo/<id>-<w>.webp (640/1280/1920).
// ponytail: solo cuadros completos; los recortes con alfa (switch, rack, edificios) van aparte (matting).
// Uso: node scripts/gen/web-assets.mjs
import { execFileSync } from "node:child_process";
import { readdirSync, mkdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const src = join(root, "assets-gpt", "out");
const dst = join(root, "src", "assets", "photo");
mkdirSync(dst, { recursive: true });

// ids de cuadro completo (fondo propio, sin recorte)
const FULL = /^(203|40\d|41\d|503|504|60[1-5]|60[7-9]|610|611|70\d|802|803|804|100\d)/;
const WIDTHS = [640, 1280, 1920];
let n = 0, bytes = 0;

for (const pack of readdirSync(src)) {
  const dir = join(src, pack);
  if (!statSync(dir).isDirectory()) continue;
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".png")) continue;
    const m = f.match(/^(\d+(?:-[a-z]+)?)/i);
    if (!m || !FULL.test(f)) continue;
    // id limpio: "401-K01-aerial-REVISAR.png" -> "401-k01-aerial"
    const id = f.replace(/\.png$/, "").replace(/-REVISAR$/, "").toLowerCase();
    for (const w of WIDTHS) {
      const out = join(dst, `${id}-${w}.webp`);
      execFileSync("magick", [join(dir, f), "-resize", `${w}x>`, "-strip", "-quality", "80", out]);
      bytes += statSync(out).size;
      n++;
    }
  }
}
console.log(`${n} archivos, ${(bytes / 1048576).toFixed(1)} MB en src/assets/photo`);

// ---- recortes con alfa (fondo gris) -> src/assets/cut/<nombre>.webp ----
const cutDst = join(root, "src", "assets", "cut");
mkdirSync(cutDst, { recursive: true });
const tmp = join(root, ".build", "cut");
const find = id => { for (const p of readdirSync(src)) { const d = join(src, p); if (!statSync(d).isDirectory()) continue; const f = readdirSync(d).find(x => x.startsWith(id) && x.endsWith(".png")); if (f) return join(d, f); } throw new Error(id); };
// [id, nombres de pieza por orden | null = una sola pieza entera]
const SHEETS = {
  "501-products-sheet-1": ["prod-dome", "prod-bullet", "prod-ap", "prod-outlet", "prod-fiberbox", "prod-tray"],
  "502-products-sheet-2": ["prod-switch8", "prod-ups", "prod-cassette", "prod-cabinet", null, "prod-reel", null],
  "305-skyline-sheet": ["sky-versalles", "sky-altamar", "sky-brisas", "sky-pair", "sky-office"],
  "101-switch-parts": ["part-fan1", "part-fan2", "part-heat1", "part-heat2", "part-psu", "part-sfp", "part-jack", "part-pcb"],
  "104-cable-pack": ["cable-1", "cable-2", "cable-3", "cable-4", "cable-5", "cable-6"],
};
const WHOLE = { "102-switch-orbit-1": "switch-1", "102-switch-orbit-2": "switch-2", "102-switch-orbit-3": "switch-3", "102-switch-orbit-4": "switch-4", "102-switch-orbit-5": "switch-5",
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => [`103-plugin-${i}`, `plug-${i}`])),
  "105-cat6a-anatomy": "anat-cat6a", "106-fiber-anatomy": "anat-fiber", "301-versalles-exploded-lit": "vz-lit", "302-versalles-exploded-unlit": "vz-unlit",
  "303-altamar-exploded": "vz-altamar", "304-brisas-exploded": "vz-brisas", "306-school": "school", "306-warehouse": "warehouse", "803-404-unplugged": "unplugged" };
const run = (id, args) => execFileSync("python", [join(root, "scripts/gen/cutout.py"), find(id), join(tmp, id), ...args], { stdio: "inherit" });
const emit = (png, name) => { const out = join(cutDst, `${name}.webp`); execFileSync("magick", [png, "-resize", "1400x1400>", "-strip", "-quality", "88", "-define", "webp:alpha-quality=95", out]); bytes += statSync(out).size; n++; };
for (const [id, names] of Object.entries(SHEETS)) { run(id, []); names.forEach((nm, i) => nm && emit(join(tmp, id, `${String(i + 1).padStart(2, "0")}.png`), nm)); }
for (const [id, nm] of Object.entries(WHOLE)) { run(id, ["--whole"]); emit(join(tmp, id, "01.png"), nm); }
console.log(`+ recortes: total ${n} archivos, ${(bytes / 1048576).toFixed(1)} MB`);
