// Expande el catálogo en un .txt por prompt (listo para pegar a mano) y un INDEX.md.
// Uso: node scripts/gen/prompts.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { expand, PACKS } from "./catalog.mjs";

const OUT = new URL("../../assets-gpt/", import.meta.url);
const DIR = new URL("prompts/", OUT);
rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });

const refName = r => (r.startsWith("r:") ? `assets-gpt/refs/${r.slice(2)}.png` : `(generado antes) id ${r.slice(2)}`);
const items = expand();
for (const it of items) {
  const txt = `ID: ${it.id}   ·   PACK ${it.pack}: ${PACKS[it.pack]}   ·   PRIORIDAD ${it.tier}
TÍTULO: ${it.title}
ADJUNTAR (en este orden): ${it.refs.length ? it.refs.map(refName).join("  |  ") : "(nada)"}
GUARDAR COMO: assets-gpt/out/${it.out}
USO: ${it.uses}
SI FALLA, REENVÍA SOLO ESTA LÍNEA: ${it.fix}

================ COPIAR DESDE AQUÍ ================
${it.paste}
================ COPIAR HASTA AQUÍ ================
`;
  writeFileSync(new URL(`${it.id}-${it.slug}.txt`, DIR), txt);
}

const tierName = ["0 · imprescindible", "1 · gran impacto", "2 · efecto wow", "3 · pulido"];
let md = `# Assets para GPT · índice\n\nGenerado por \`node scripts/gen/prompts.mjs\`. Hay dos formas de producirlos:\n\n1. **Automática (recomendada)**: Codex (o tú) ejecuta \`assets-gpt/CODEX.md\`; genera de a uno, con sus referencias, controla la calidad y guarda en \`assets-gpt/out/\`.\n2. **Manual**: abre el \`.txt\` de \`assets-gpt/prompts/\`, adjunta lo que indica y pega el bloque.\n\n**Total: ${items.length} imágenes.** Todo es fotografía real salvo el símbolo de marca (\`801\`).\n\n`;
md += `## Orden recomendado\n\n1. \`000\` (ancla de estilo).\n2. Prioridad 0: \`101\`, \`201\`, \`202\`, \`301\`, \`302\`.\n3. Prioridad 1, luego 2, luego 3.\n\n`;
for (const t of [0, 1, 2, 3]) {
  const list = items.filter(r => r.tier === t);
  if (!list.length) continue;
  md += `## Prioridad ${tierName[t]} (${list.length})\n\n| ID | Asset | Carpeta y archivo | Referencias |\n| --- | --- | --- | --- |\n`;
  for (const r of list) md += `| ${r.id} | ${r.title} | \`out/${r.out}\` | ${r.refs.length ? r.refs.map(x => x.slice(2)).join(", ") : "-"} |\n`;
  md += "\n";
}
writeFileSync(new URL("INDEX.md", OUT), md);
console.log(`prompts: ${items.length}`);
