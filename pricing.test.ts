import { expect, test } from "bun:test";
import { estimate, normalize } from "./src/js/pricing.js";

test("Versalles cae cerca del precio de referencia del pliego (B/. 53,400)", () => {
  const e = estimate({ tipo: "comercial", niveles: 3, datos: 352, voz: 84, cctv: 24 });
  expect(e.enlaces).toBe(460);
  expect(e.salas).toBe(4);
  expect(Math.abs(e.subtotal - 53400) / 53400).toBeLessThan(0.01);
  expect(e.dias).toBeLessThanOrEqual(60); // plazo del pliego: 60 días hábiles
});

test("entradas hostiles se normalizan", () => {
  const q = normalize({ tipo: "__proto__", niveles: -4, datos: "1e9", voz: "abc", activos: "yes" });
  expect(q).toEqual({ tipo: "comercial", niveles: 1, datos: 5000, voz: 0, cctv: 0, ap: 0, activos: false });
});

test("equipos activos suman switches por cada 48 puertos", () => {
  const e = estimate({ niveles: 1, datos: 49, activos: true });
  expect(e.lines.find((l) => l.key === "switches")?.qty).toBe(2);
});

// la API de Hono se prueba sin red: se llama al manejador directamente
import { api } from "./src/server/api.ts";
test("la API rechaza una cotización sin email válido", async () => {
  const res = await api.request("/cotizacion", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ nombre: "Ana", email: "x" }) });
  expect(res.status).toBe(422);
  expect(await res.json()).toEqual({ error: "validation", fields: ["email"] });
});
