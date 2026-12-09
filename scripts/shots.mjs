// Capturas para revisar el diseño. Uso: node scripts/shots.mjs [ruta] [--mobile] [--scroll=0,0.3,1] [--out=dir]
// --scroll toma fracciones del alto total de la página; sin él captura la página completa.
import { chromium } from "playwright";

const args = process.argv.slice(2);
const path = args.find((a) => a.startsWith("/")) ?? "/";
const mobile = args.includes("--mobile");
const scroll = args.find((a) => a.startsWith("--scroll="))?.slice(9).split(",").map(Number);
const out = args.find((a) => a.startsWith("--out="))?.slice(6) ?? "shots";
const lang = args.find((a) => a.startsWith("--lang="))?.slice(7) ?? "es";
const base = process.env.BASE ?? "http://localhost:3000";

const browser = await chromium.launch();
const page = await browser.newPage(mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
page.on("pageerror", (e) => console.log("pageerror:", e.message));
await page.addInitScript((l) => localStorage.setItem("lang", l), lang);
await page.goto(base + path, { waitUntil: "load" });
await page.waitForTimeout(2000);
const tag = `${path.replace(/\W/g, "") || "home"}${mobile ? "-m" : ""}${lang === "en" ? "-en" : ""}`;
if (scroll) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (const f of scroll) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(h * f));
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/${tag}-${f}.png` });
  }
} else {
  // recorrer la página para disparar animaciones de entrada
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/${tag}-full.png`, fullPage: true });
}
await browser.close();
console.log("ok", tag);
