// Genera los assets del catálogo con la API de imágenes de OpenAI: UNO A LA VEZ, con sus referencias adjuntas,
// control de calidad (fondo, tamaño), reintentos con la línea de corrección y registro en out/manifest.json.
//
//   OPENAI_API_KEY=... node scripts/gen/assets-run.mjs --dry                 (muestra el plan y las refs que faltan)
//   OPENAI_API_KEY=... node scripts/gen/assets-run.mjs --tier 0              (solo prioridad 0)
//   OPENAI_API_KEY=... node scripts/gen/assets-run.mjs --only 000,201        (ids concretos)
//   opciones: --pack N  --tier N (hasta N)  --from ID  --force  --retries N  --model NAME  --quality high|medium|low
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { expand } from "./catalog.mjs";

const ROOT = fileURLToPath(new URL("../../assets-gpt/", import.meta.url));
const OUT = ROOT + "out/";
const args = process.argv.slice(2);
const flag = n => args.includes("--" + n);
const opt = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : d; };
const MODEL = opt("model", process.env.IMAGE_MODEL ?? "gpt-image-1");
const QUALITY = opt("quality", "high");
const RETRIES = Number(opt("retries", 2));
const DRY = flag("dry");
const SIZE = { wide: "1536x1024", tall: "1024x1536", square: "1024x1024" };
const NO_BG_CHECK = new Set(["201", "202"]); // hojas que ocupan el lienzo completo

const all = expand();
const byId = new Map(all.map(i => [i.id, i]));
let list = all;
if (opt("only")) { const ids = new Set(opt("only").split(",")); list = all.filter(i => ids.has(i.id)); }
if (opt("pack")) list = list.filter(i => i.pack === opt("pack"));
if (opt("tier")) list = list.filter(i => i.tier <= Number(opt("tier")));
if (opt("from")) list = list.slice(Math.max(0, list.findIndex(i => i.id === opt("from"))));
list = [...list].sort((a, b) => a.tier - b.tier || all.indexOf(a) - all.indexOf(b));

const refPath = r => (r.startsWith("r:") ? `${ROOT}refs/${r.slice(2)}.png` : `${OUT}${byId.get(r.slice(2))?.out}`);
const manifestFile = OUT + "manifest.json";
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : {};
const save = () => { mkdirSync(OUT, { recursive: true }); writeFileSync(manifestFile, JSON.stringify(manifest, null, 2)); };

// Muestras de las cuatro esquinas (promedio RGB) con ImageMagick
function corners(file) {
  const out = [];
  for (const g of ["NorthWest", "NorthEast", "SouthWest", "SouthEast"]) {
    const t = execFileSync("magick", [file, "-gravity", g, "-crop", "48x48+0+0", "+repage", "-scale", "1x1!", "-format", "%[fx:round(255*r)],%[fx:round(255*g)],%[fx:round(255*b)]", "info:"]).toString().trim();
    out.push(t.split(",").map(Number));
  }
  return out;
}
function qa(it, file) {
  const reasons = [];
  if (!NO_BG_CHECK.has(it.id)) {
    if (it.bible === "obj") {
      for (const c of corners(file)) if (c.some(v => Math.abs(v - 128) > 18) || Math.max(...c) - Math.min(...c) > 12) { reasons.push(`el fondo no es gris plano #808080 (esquina rgb ${c.join(",")})`); break; }
    }
    if (it.bible === "overlay") {
      for (const c of corners(file)) if (Math.max(...c) > 14) { reasons.push(`el fondo no es negro puro (esquina rgb ${c.join(",")})`); break; }
    }
  }
  return reasons;
}

async function callApi(it, prompt) {
  const headers = { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` };
  for (let attempt = 0; attempt < 4; attempt++) {
    let res;
    if (it.refs.length) {
      const form = new FormData();
      form.set("model", MODEL); form.set("prompt", prompt); form.set("size", SIZE[it.canvas]); form.set("quality", QUALITY); form.set("n", "1");
      if (attempt < 2) form.set("input_fidelity", "high");
      for (const r of it.refs) form.append("image[]", new Blob([readFileSync(refPath(r))], { type: "image/png" }), r.replace(/\W/g, "_") + ".png");
      res = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers, body: form });
    } else {
      res = await fetch("https://api.openai.com/v1/images/generations", { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ model: MODEL, prompt, size: SIZE[it.canvas], quality: QUALITY, n: 1, output_format: "png" }) });
    }
    if (res.status === 429) { console.log("   límite de ritmo, espero 25 s"); await new Promise(r => setTimeout(r, 25000)); continue; }
    const json = await res.json();
    if (!res.ok) {
      if (/input_fidelity/.test(JSON.stringify(json))) continue; // modelo sin esa opción: reintenta sin ella
      throw new Error(`API ${res.status}: ${JSON.stringify(json.error ?? json).slice(0, 300)}`);
    }
    return Buffer.from(json.data[0].b64_json, "base64");
  }
  throw new Error("la API no respondió tras varios intentos");
}

console.log(`Modelo ${MODEL} · calidad ${QUALITY} · ${list.length} assets · ${DRY ? "SIMULACIÓN" : "generando uno a uno"}\n`);
if (!DRY && !process.env.OPENAI_API_KEY) { console.error("Falta OPENAI_API_KEY."); process.exit(1); }

let done = 0, failed = 0;
for (const it of list) {
  const file = OUT + it.out;
  const missing = it.refs.filter(r => !existsSync(refPath(r)));
  console.log(`[${it.id}] ${it.title}\n   refs: ${it.refs.map(r => r.slice(2)).join(", ") || "-"}  →  out/${it.out}`);
  if (existsSync(file) && !flag("force")) { console.log("   ya existe, se omite (usa --force para rehacerlo)\n"); continue; }
  if (missing.length) { console.log(`   FALTAN referencias: ${missing.join(", ")} ${DRY ? "" : "· se omite"}\n`); if (!DRY) { failed++; manifest[it.id] = { status: "falta-ref", missing }; save(); } continue; }
  if (DRY) { console.log(""); continue; }

  mkdirSync(dirname(file), { recursive: true });
  const reasons = [];
  let ok = false;
  for (let attempt = 0; attempt <= RETRIES && !ok; attempt++) {
    const prompt = attempt === 0 ? it.paste : `${it.paste}\n\nPREVIOUS ATTEMPT PROBLEM: ${reasons.at(-1)}. ${it.fix}`;
    try {
      console.log(`   intento ${attempt + 1}/${RETRIES + 1}…`);
      writeFileSync(file, await callApi(it, prompt));
      const problems = qa(it, file);
      if (!problems.length) ok = true; else { reasons.push(...problems); console.log(`   QA: ${problems.join("; ")}`); }
    } catch (e) { reasons.push(String(e.message)); console.log(`   error: ${e.message}`); }
  }
  manifest[it.id] = { status: ok ? "ok" : "revisar", file: `out/${it.out}`, attempts: reasons.length + (ok ? 1 : 0), problems: reasons, refs: it.refs, model: MODEL, at: new Date().toISOString() };
  save();
  ok ? done++ : failed++;
  console.log(ok ? "   listo\n" : "   NO pasó el control de calidad tras los reintentos; queda guardado para que lo revises\n");
}
console.log(`\nResumen: ${done} generados, ${failed} con problemas. Registro en assets-gpt/out/manifest.json`);
