// Compone el rack ensamblado en una sola imagen (para la escena de enlaces). Uso: node scripts/gen/composite.cjs
const { execFileSync } = require("node:child_process");
const path = require("node:path");
process.chdir(path.join(__dirname, "../.."));
const m = require(path.join(process.cwd(), "src/js/rack-manifest.json"));
const ORDER = ["fiber", "patch", "manager", "switch", "patch", "manager", "switch", "blank", "server", "ups"];
const s = 0.8, D = "src/assets/rack/";
const args = ["-size", `${Math.round(m.frame.w * s)}x${Math.round(m.frame.h * s)}`, "xc:none", `(`, `${D}frame.webp`, "-resize", `${Math.round(m.frame.w * s)}x`, ")", "-composite"];
let cum = 0;
for (const id of ORDER) {
  const y = Math.round((m.frame.offsetY + cum * m.frame.u) * s);
  args.push("(", `${D}${id}.webp`, "-resize", `${Math.round(1000 * s)}x`, ")", "-geometry", `+${Math.round(m.frame.offsetX * s)}+${y}`, "-composite");
  cum += m[id].u;
}
args.push("-define", "webp:alpha-quality=95", "-quality", "86", `${D}composite.webp`);
execFileSync("magick", args, { stdio: "inherit" });
console.log("composite ok");
