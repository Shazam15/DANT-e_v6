// Foto fija del edificio isométrico (todos los niveles encendidos) para usar como imagen. Requiere el sitio en BASE.
import { chromium } from "playwright";
const base = process.env.BASE ?? "http://localhost:3001";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
await p.goto(base + "/proyectos", { waitUntil: "load" });
await p.waitForSelector(".bld");
await p.addStyleTag({ content: "html,body{background:transparent!important}.lit-pin,.vz-media{background:none!important;height:auto!important;overflow:visible!important}.bld .floor{opacity:1!important;transform:none!important;transition:none!important}.bld .floor .shop .top{fill:#ffc27a!important}.bld .run{opacity:1!important;stroke-dasharray:none!important;animation:none!important}.bld .node{opacity:1!important}" });
const el = await p.locator(".bld");
await el.evaluate(e => { e.style.width = "900px"; e.scrollIntoView(); });
await el.screenshot({ path: process.argv[2], omitBackground: true });
await b.close();
console.log("iso ok");
