// Recorrido de la entrega local. Uso: node scripts/demo.mjs <carpeta-salida>
import { chromium } from "playwright";

const out = process.argv[2] ?? "video";
const base = process.env.BASE ?? "http://localhost:3000";
const viewport = { width: 1440, height: 900 };
const browser = await chromium.launch();
const context = await browser.newContext({ viewport, recordVideo: { dir: out, size: viewport } });
await context.addInitScript(() => localStorage.setItem("lang", "es"));
const page = await context.newPage();

const pause = (ms = 1200) => page.waitForTimeout(ms);
const go = async (path) => {
  await page.goto(base + path, { waitUntil: "networkidle" });
  await pause(900);
};
const show = async (locator) => {
  await page.locator(locator).scrollIntoViewIfNeeded();
  await pause();
};
const glide = (fraction, duration) => page.evaluate(([fraction, duration]) => new Promise(resolve => {
  const section = document.getElementById("install");
  const end = section.offsetTop + section.offsetHeight - innerHeight;
  const from = scrollY, to = end * fraction, start = performance.now();
  function frame(time) {
    const p = Math.min(1, (time - start) / duration);
    scrollTo(0, from + (to - from) * p * p * (3 - 2 * p));
    if (p === 1) resolve();
    else requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}), [fraction, duration]);

try {
  await go("/");
  await pause(1500);
  for (const fraction of [.29, .57, .833, 1]) {
    await glide(fraction, 1500);
    await pause(950);
  }
  await page.getByRole("link", { name: /Explorar Versalles/ }).first().click();
  await pause(2100);
  await page.locator('[data-floor="1"]').click();
  await pause(1500);
  await page.locator(".sheet-open").click();
  await pause(1400);
  await page.keyboard.press("Escape");
  await page.goto(base+"/proyectos#planta");
  await show(".plan-wrap");
  await page.locator(".plan-trace").click();
  await pause(2000);
  await page.locator("#plan-store").selectOption("PB-017");
  await pause(1700);
  await page.locator('#altamar [data-case-step="0"]').click();
  await pause(1100);
  await page.locator('#altamar [data-case-step="1"]').click();
  await pause(1050);
  await page.locator('#altamar [data-case-step="2"]').click();
  await page.locator('#altamar [data-room="5"]').click();
  await pause(1650);
  await page.locator('#brisas [data-case-step="1"]').click();
  await pause(1150);
  await page.locator('#brisas .case-lab button').click();
  await pause(1600);
  await page.locator('#brisas .case-lab button').click();
  await pause(650);
  await go("/servicios");
  await pause(1300);
  await show(".continuity-demo");
  await page.locator(".wire-toggle").click();
  await pause(1300);
  await page.locator(".wire-toggle").click();
  await pause(900);
  await go("/nosotros");
  await pause(950);
  await page.locator('a.pair-probe[href="#team-james"]').click();
  await pause(1400);
  await page.locator(".lang [data-l='en']").click();
  await pause(1300);
  await page.locator(".lang [data-l='es']").click();
  await go("/cotizar");
  await page.locator("#versalles-example").click();
  await show(".tk-total");
  await pause(800);
  await page.locator('[name="nombre"]').fill("Persona de prueba");
  await page.locator('[name="email"]').fill("demo@example.com");
  await page.locator('[name="mensaje"]').fill("Red para un proyecto comercial.");
  await page.locator(".send").click();
  await page.locator("#ticket.sent").waitFor();
  await show(".form-msg");
  await pause(2600);
} finally {
  await context.close();
  await browser.close();
}
console.log("Video listo en", await page.video().path());
