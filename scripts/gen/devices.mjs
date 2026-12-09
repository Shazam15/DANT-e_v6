// Genera los equipos de un rack como SVG vectorial (vista frontal, 1U = 92 unidades sobre 1000 de ancho),
// los rasteriza con Chromium (2x, fondo transparente) y escribe un manifiesto con puertos y LEDs.
// Luego scripts/gen/realism.py les añade grano, brillo y oclusión. Uso: node scripts/gen/devices.mjs
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

import { fileURLToPath } from "node:url";
const OUT = fileURLToPath(new URL("../../.build/rack/", import.meta.url));
mkdirSync(OUT, { recursive: true });
const W = 1000, U = 92;
const manifest = {};

const defs = (id, top, mid, bot) => `<defs>
  <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".08" stop-color="${mid}"/><stop offset=".92" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
  <linearGradient id="ear" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d646b"/><stop offset=".5" stop-color="#7a828a"/><stop offset="1" stop-color="#4d535a"/></linearGradient>
  <radialGradient id="led-g"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="currentColor"/></radialGradient>
</defs>`;

function plate(h, { top = "#6b7279", mid = "#2d3237", bot = "#14171a" } = {}) {
  const screws = [0.28, 0.72].map(f => `<ellipse cx="22" cy="${h * f}" rx="9" ry="5.5" fill="#0b0c0e" stroke="#9aa1a8" stroke-width="1.2"/><ellipse cx="${W - 22}" cy="${h * f}" rx="9" ry="5.5" fill="#0b0c0e" stroke="#9aa1a8" stroke-width="1.2"/>`).join("");
  return `${defs("g", top, mid, bot)}
  <rect x="0" y="0" width="${W}" height="${h}" fill="url(#g)"/>
  <rect x="0" y="0" width="44" height="${h}" fill="url(#ear)"/><rect x="${W - 44}" y="0" width="44" height="${h}" fill="url(#ear)"/>
  <rect x="44" y="0" width="1.5" height="${h}" fill="#000" opacity=".5"/><rect x="${W - 45.5}" y="0" width="1.5" height="${h}" fill="#000" opacity=".5"/>
  <rect x="0" y="0" width="${W}" height="2" fill="#fff" opacity=".35"/><rect x="0" y="${h - 3}" width="${W}" height="3" fill="#000" opacity=".55"/>${screws}`;
}
const rj = (x, y, c = "#0b0c0e") => `<g><rect x="${x}" y="${y}" width="32" height="28" rx="2.5" fill="#1d2024" stroke="#6b737b" stroke-width="1.4"/>
  <rect x="${x + 3}" y="${y + 3}" width="26" height="22" rx="1.5" fill="${c}"/><rect x="${x + 12}" y="${y + 1}" width="8" height="4" fill="#000"/>
  ${Array.from({ length: 8 }, (_, i) => `<rect x="${x + 5.4 + i * 2.8}" y="${y + 15}" width="1.5" height="8" fill="#c8a24a"/>`).join("")}</g>`;
const led = (x, y, c, r = 3.4) => `<g style="color:${c}"><circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#led-g)"/></g>`;
const txt = (x, y, s, size = 11, fill = "#c9ced3", extra = "") => `<text x="${x}" y="${y}" font-family="Inter, Arial, sans-serif" font-size="${size}" font-weight="600" fill="${fill}" ${extra}>${s}</text>`;

const devices = {
  fiber: { u: 1, svg() {
    const ports = [], pos = [];
    for (let i = 0; i < 12; i++) { const x = 120 + i * 62; pos.push(x + 17);
      ports.push(`<g><rect x="${x}" y="30" width="34" height="34" rx="3" fill="#10171a" stroke="#5fb8b0" stroke-width="1.6"/><rect x="${x + 5}" y="37" width="10" height="20" rx="1.5" fill="#5fd0c8"/><rect x="${x + 19}" y="37" width="10" height="20" rx="1.5" fill="#5fd0c8"/><rect x="${x + 7}" y="40" width="6" height="6" fill="#0b2a28"/><rect x="${x + 21}" y="40" width="6" height="6" fill="#0b2a28"/></g>${txt(x + 11, 80, String(i + 1).padStart(2, "0"), 10, "#8fa3a1")}`); }
    manifest.fiber = { ports: pos, leds: [] };
    return plate(U, { top: "#555c63", mid: "#1c2024", bot: "#0f1113" }) + ports.join("") + txt(70, 52, "FIBER", 13, "#5fd0c8", 'letter-spacing="2"') + txt(70, 70, "OM3 · LC", 10, "#8a9399");
  } },
  patch: { u: 1, svg() {
    const ports = [], pos = [];
    for (let i = 0; i < 24; i++) { const x = 72 + i * 35.8; pos.push(x + 16); const col = i % 6 < 3 ? "#0b0c0e" : "#0b0c0e";
      ports.push(rj(x, 24, col), `<rect x="${x + 4}" y="14" width="24" height="5" fill="${i % 2 ? "#2f6fb0" : "#d8dde2"}" opacity=".9"/>`, txt(x + 8, 74, String(i + 1).padStart(2, "0"), 9.5, "#9aa1a8")); }
    manifest.patch = { ports: pos, leds: [] };
    return plate(U, { top: "#555c63", mid: "#202428", bot: "#101214" }) + ports.join("");
  } },
  manager: { u: 1, svg() {
    const slots = Array.from({ length: 9 }, (_, i) => { const x = 90 + i * 92; return `<rect x="${x}" y="22" width="64" height="48" rx="6" fill="#050607" stroke="#4a5158" stroke-width="1.5"/><path d="M${x + 6} 34h52M${x + 6} 46h52M${x + 6} 58h52" stroke="#16191c" stroke-width="3"/>`; }).join("");
    manifest.manager = { ports: [], leds: [] };
    return plate(U, { top: "#4d545b", mid: "#181b1f", bot: "#0d0f11" }) + slots;
  } },
  blank: { u: 1, svg() { manifest.blank = { ports: [], leds: [] }; return plate(U, { top: "#4d545b", mid: "#1a1d21", bot: "#0d0f11" }) + txt(W / 2 - 24, 54, "DANT-e", 14, "#555c63", 'letter-spacing="4"'); } },
  switch: { u: 1, svg() {
    const top = [], bot = [], pos = [], leds = [];
    for (let i = 0; i < 24; i++) { const x = 70 + i * 28.4; pos.push(x + 14);
      top.push(`<rect x="${x}" y="16" width="26" height="24" rx="2" fill="#0d0e10" stroke="#8d949a" stroke-width="1.2"/><rect x="${x + 3}" y="19" width="20" height="18" rx="1" fill="#050607"/>${Array.from({ length: 6 }, (_, k) => `<rect x="${x + 4.4 + k * 2.9}" y="30" width="1.3" height="6" fill="#c8a24a"/>`).join("")}`);
      bot.push(`<rect x="${x}" y="48" width="26" height="24" rx="2" fill="#0d0e10" stroke="#8d949a" stroke-width="1.2"/><rect x="${x + 3}" y="51" width="20" height="18" rx="1" fill="#050607"/>${Array.from({ length: 6 }, (_, k) => `<rect x="${x + 4.4 + k * 2.9}" y="62" width="1.3" height="6" fill="#c8a24a"/>`).join("")}`);
      if (i % 3 !== 2) { leds.push({ x: x + 6, y: 13, c: "#3cff7a" }); leds.push({ x: x + 6, y: 45, c: i % 5 === 0 ? "#ffb23c" : "#3cff7a" }); } }
    const sfp = Array.from({ length: 4 }, (_, i) => { const x = 790 + (i % 2) * 70, y = i < 2 ? 18 : 50; return `<rect x="${x}" y="${y}" width="60" height="26" rx="2" fill="#bfc4c9" stroke="#6b737b"/><rect x="${x + 5}" y="${y + 5}" width="50" height="16" fill="#060708"/>`; }).join("");
    manifest.switch = { ports: pos, leds: leds.map(l => ({ x: l.x, y: l.y, c: l.c })), sfp: [820, 890] };
    return plate(U, { top: "#f3f5f6", mid: "#c3c8cc", bot: "#7c838a" }) + top.join("") + bot.join("") + sfp + leds.map(l => led(l.x, l.y, l.c, 2.4)).join("")
      + txt(66, 88, "SW-48", 8, "#4a5157") + `<rect x="950" y="30" width="18" height="32" rx="3" fill="#ff6a2b"/>`;
  } },
  server: { u: 2, svg() {
    const h = U * 2, bays = [], leds = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 90 + i * 128, y = 22 + r * 78; bays.push(`<rect x="${x}" y="${y}" width="116" height="66" rx="4" fill="#0a0b0d" stroke="#454c53" stroke-width="1.4"/><path d="M${x + 12} ${y + 20}h92M${x + 12} ${y + 32}h92M${x + 12} ${y + 44}h92" stroke="#1b1e22" stroke-width="3"/>`); leds.push({ x: x + 104, y: y + 10, c: "#3cff7a" }); }
    manifest.server = { ports: [], leds };
    return plate(h, { top: "#5b6269", mid: "#23272b", bot: "#101214" }) + bays.join("") + leds.map(l => led(l.x, l.y, l.c, 2.6)).join("");
  } },
  ups: { u: 2, svg() {
    const h = U * 2, vents = Array.from({ length: 12 }, (_, i) => `<rect x="${560 + i * 30}" y="30" width="18" height="${h - 60}" rx="3" fill="#050607"/>`).join("");
    manifest.ups = { ports: [], leds: [{ x: 120, y: 30, c: "#3cff7a" }] };
    return plate(h, { top: "#565d64", mid: "#1b1e22", bot: "#0b0c0e" }) + `<rect x="90" y="40" width="190" height="${h - 80}" rx="5" fill="#04140c" stroke="#59616a" stroke-width="2"/>`
      + txt(112, 88, "100 %", 28, "#46ff86", 'font-family="monospace"') + txt(112, 118, "ONLINE", 12, "#2fbf62") + led(120, 30, "#3cff7a", 3) + `<circle cx="340" cy="${h / 2}" r="20" fill="#0e1012" stroke="#8d949a" stroke-width="2"/>` + vents;
  } },
};

const frameH = 12 * U + 60, FW = 1140;
const frame = () => {
  const holes = side => Array.from({ length: 12 * 3 }, (_, i) => `<rect x="${side + 18}" y="${40 + i * (U / 3) + 7}" width="14" height="14" rx="2" fill="#000"/>`).join("");
  return `${defs("g", "#6b7279", "#3a4046", "#171a1d")}<rect x="0" y="0" width="${FW}" height="${frameH}" fill="#07080a"/>
    <rect x="0" y="0" width="${FW}" height="22" fill="url(#g)"/><rect x="0" y="${frameH - 22}" width="${FW}" height="22" fill="url(#g)"/>
    <rect x="10" y="22" width="50" height="${frameH - 44}" fill="url(#ear)"/><rect x="${FW - 60}" y="22" width="50" height="${frameH - 44}" fill="url(#ear)"/>${holes(10)}${holes(FW - 60)}
    <rect x="60" y="22" width="${FW - 120}" height="${frameH - 44}" fill="#030405"/>
    <rect x="60" y="22" width="${FW - 120}" height="30" fill="#000" opacity=".5"/>`;
};

const jobs = [["frame", FW, frameH, frame()]];
manifest.frame = { w: FW, h: frameH, offsetX: 70, offsetY: 30, u: U };
for (const [id, d] of Object.entries(devices)) { const body = d.svg(); jobs.push([id, W, U * d.u, body]); manifest[id].u = d.u; }

const b = await chromium.launch();
const page = await b.newPage({ deviceScaleFactor: 2 });
for (const [id, w, h, body] of jobs) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg></body>`);
  await page.screenshot({ path: `${OUT}${id}.png`, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
}
await b.close();
writeFileSync(`${OUT}manifest.json`, JSON.stringify(manifest));
console.log("ok", Object.keys(manifest).join(" "));
