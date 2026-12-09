// API de DANT-e con Hono. Elysia la monta en /api (ver server.ts), por eso las rutas aquí no llevan el prefijo.
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { estimate } from "../js/pricing.js";

// Solo APIs de Node: en Vercel la función puede ejecutarse con Node aunque en local se use Bun.
// En Vercel el disco es de solo lectura salvo /tmp, que se borra cuando la función se recicla: ahí las cotizaciones no persisten.
const directory = process.env.DANTE_DATA_DIR || (process.env.VERCEL ? "/tmp/dante-data" : join(import.meta.dirname, "../../data"));
const DB = join(directory, "cotizaciones.json");
await mkdir(directory, { recursive: true });

// ponytail: archivo JSON con escritura serializada en un solo proceso; pasar a SQLite (bun:sqlite) si hay varios procesos
let queue: Promise<unknown> = Promise.resolve();
const append = (record: object) =>
  (queue = queue.then(async () => {
    const list: object[] = await readFile(DB, "utf8").then(JSON.parse, () => []);
    list.push(record);
    await writeFile(DB, JSON.stringify(list, null, 2));
    return list.length;
  }));

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export const api = new Hono()
  .get("/salud", c => c.json({ ok: true }))
  .post("/cotizacion", bodyLimit({ maxSize: 16 * 1024, onError: c => c.json({ error: "payload" }, 413) }), async c => {
    let body: any;
    try { body = await c.req.json(); } catch { return c.json({ error: "json" }, 400); }
    if (str(body.web, 200)) return c.json({ ok: true, folio: "COT-0000" }); // honeypot: los bots lo llenan

    const contacto = {
      nombre: str(body.nombre, 80), email: str(body.email, 254), empresa: str(body.empresa, 120),
      telefono: str(body.telefono, 30), mensaje: str(body.mensaje, 2000),
    };
    const fields: string[] = [];
    if (contacto.nombre.length < 2) fields.push("nombre");
    if (!EMAIL.test(contacto.email)) fields.push("email");
    if (fields.length) return c.json({ error: "validation", fields }, 422);

    const est = estimate(body.proyecto ?? {});
    const n = await append({ recibido: new Date().toISOString(), contacto, estimado: est });
    const folio = `COT-${new Date().getFullYear()}-${String(n).padStart(4, "0")}`;
    console.log(`[cotización] ${folio} ${contacto.email} ${est.enlaces} enlaces B/. ${est.total}`);
    return c.json({ ok: true, folio, total: est.total });
  });
