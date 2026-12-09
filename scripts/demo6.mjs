// Recorrido de v6: baja por las cinco páginas a ritmo constante. Uso: BASE=http://localhost:3001 node scripts/demo6.mjs <carpeta-salida>
import { chromium } from "playwright";

const out = process.argv[2] ?? "video";
const base = process.env.BASE ?? "http://localhost:3001";
const viewport = { width: 1440, height: 900 };
const browser = await chromium.launch();
const context = await browser.newContext({ viewport, recordVideo: { dir: out, size: viewport } });
await context.addInitScript(() => localStorage.setItem("lang", "es"));
const page = await context.newPage();

// [ruta, píxeles por segundo]
const tour = [["/", 820], ["/servicios", 800], ["/proyectos", 760], ["/nosotros", 700], ["/cotizar", 400]];
for (const [path, speed] of tour) {
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(1800);
  await page.evaluate(v => new Promise(done => {
    const end = document.documentElement.scrollHeight - innerHeight, t0 = performance.now();
    (function step(t) {
      const y = Math.min(end, ((t - t0) / 1000) * v);
      scrollTo(0, y);
      y >= end ? done() : requestAnimationFrame(step);
    })(t0);
  }), speed);
  await page.waitForTimeout(1200);
}
await context.close();
await browser.close();
