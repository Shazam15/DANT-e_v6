// QA de la entrega local. Use DANTE_DATA_DIR en el servidor para aislar la solicitud de prueba.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const base = process.env.BASE ?? "http://localhost:3000";
const routes = ["/", "/servicios", "/proyectos", "/nosotros", "/cotizar"];
const browser = await chromium.launch();

try {
  await Promise.all(["es", "en"].flatMap(lang => [1440, 390].map(async width => {
    const mobile = width === 390;
    const context = await browser.newContext({
      viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile,
    });
    await context.addInitScript(value => localStorage.setItem("lang", value), lang);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      if (response.status() >= 400) errors.push(response.status() + " " + response.url());
    });
    page.on("request", request => {
      if (!request.url().startsWith(base + "/")) errors.push("Red externa: " + request.url());
    });

    for (const path of routes) {
      const response = await page.goto(base + path, { waitUntil: "load" });
      assert.equal(response.status(), 200, path);
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
      assert.ok(await page.evaluate(() => [...document.images].filter(img => img.loading !== "lazy").every(img => img.naturalWidth > 0)));
      await page.addStyleTag({ content: ".reveal{animation:none!important;opacity:1!important;transform:none!important}" });
      const report = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      assert.deepEqual(report.violations.map(v => [v.id, v.nodes.map(node => node.target)]), [], lang + " " + width + " " + path);
      assert.deepEqual(errors, []);
    }
    console.log(lang, width, "5 rutas, imágenes locales y axe sin incidencias");
    await context.close();
  })));

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktop.goto(base, { waitUntil: "load" });
  const scene = async y => {
    await desktop.evaluate(y => scrollTo(0, y), y);
    await desktop.waitForTimeout(900);
    return desktop.evaluate(() => document.getElementById("tour").dataset.scene);
  };
  await desktop.waitForSelector("#tour.is-pinned");
  const start = await desktop.evaluate(() => document.getElementById("tour").offsetTop - document.querySelector("dt-header").offsetHeight);
  for (const [k, expected] of [[0, "0"], [1.8, "1"], [3.6, "2"], [5.0, "3"], [0, "0"]]) {
    assert.equal(await scene(start + k * 900), expected, "escena a " + k + " pantallas");
  }
  const t = await desktop.evaluate(() => getComputedStyle(document.querySelector(".media--switch")).getPropertyValue("--ex"));
  assert.ok(+t < .01, "El switch vuelve a estar cerrado al invertir el scroll");
  await desktop.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await mobile.goto(base, { waitUntil: "load" });
  await mobile.locator(".menu-btn").click();
  assert.equal(await mobile.locator(".menu-btn").getAttribute("aria-expanded"), "true");
  await mobile.keyboard.press("Escape");
  assert.equal(await mobile.locator(".menu-btn").getAttribute("aria-expanded"), "false");
  await mobile.goto(base + "/proyectos", { waitUntil: "load" });
  assert.equal(await mobile.locator(".vz .vz-b").count(), 5);
  await mobile.keyboard.press("Escape");
  await mobile.goto(base + "/nosotros");
  assert.equal(await mobile.locator(".pairs-people li").count(), 4);
  assert.ok(await mobile.locator(".pairs-canvas").evaluate(c => c.width > 0 && c.height > 0));
  await mobile.goto(base + "/cotizar");
  await mobile.locator("#versalles-example").click();
  assert.equal(await mobile.locator(".compact-estimate").isVisible(), true);
  assert.equal(await mobile.locator(".compact-estimate strong").textContent(), await mobile.locator("#tk-total").textContent());
  await mobile.close();

  const quote = await browser.newPage();
  await quote.goto(base + "/cotizar", { waitUntil: "load" });
  assert.equal(await quote.locator(".tk-total").isVisible(), false);
  await quote.locator("#versalles-example").click();
  assert.equal(await quote.locator('[name="datos"]').inputValue(), "352");
  assert.match(await quote.locator("#tk-total").textContent(), /56,855\.52/);
  await quote.locator(".send").click();
  assert.equal(await quote.locator('[name="nombre"]').getAttribute("aria-invalid"), "true");
  await quote.locator('[name="nombre"]').fill("Prueba Automática");
  await quote.locator('[name="email"]').fill("prueba@example.com");
  await quote.locator(".send").click();
  await quote.locator(".ticket.sent").waitFor();
  assert.match(await quote.locator("#stamp-folio").textContent(), /^COT-\d{4}-\d{4}$/);
  await quote.close();
  console.log("Ensamble reversible, navegación móvil, planta y formulario verificados.");
} finally {
  await browser.close();
}
