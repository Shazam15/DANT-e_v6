// Compila el sitio con Bun (y el plugin de Vanilla Extract) antes de arrancar el servidor o desplegar en Vercel.
// Todo va a src/server/site.gen.ts, que server.ts importa: así viaja dentro de la función de Vercel,
// que con el preset Elysia no sirve public/ como archivos estáticos.
// - pages: HTML de cada página con su CSP.
// - assets: JS, CSS, imágenes, fuentes y og.jpg, en base64, indexados por URL.
import { createHash } from "node:crypto";
import { basename, join } from "node:path";
import { vanillaExtract } from "./ve-plugin.ts";

const root = join(import.meta.dir, "../..");
const pageNames = ["index", "servicios", "proyectos", "nosotros", "cotizar", "404"];

// CSP: scripts solo propios más el script en línea del encabezado, autorizado por su hash.
const csp = (hashes: string[]) => ["default-src 'self'", "img-src 'self' data:", "font-src 'self' data:", "style-src 'self' 'unsafe-inline'", `script-src 'self' ${hashes.join(" ")}`, "frame-ancestors 'none'"].join("; ");

const result = await Bun.build({
  entrypoints: pageNames.map(name => join(root, "src/pages", name + ".html")),
  target: "browser",
  publicPath: "/static/",
  splitting: true,
  minify: true,
  plugins: [vanillaExtract()],
  loader: { ".woff2": "file", ".webp": "file", ".svg": "file", ".jpg": "file", ".png": "file" },
  naming: { entry: "[name].[ext]", chunk: "chunk-[hash].[ext]", asset: "[name]-[hash].[ext]" },
});
if (!result.success) throw new AggregateError(result.logs, "Site build failed");

const pages: { url: string; html: string; csp: string }[] = [];
const assets: Record<string, { type: string; body: string }> = {};
const add = (url: string, type: string, bytes: Uint8Array) => { assets[url] = { type, body: Buffer.from(bytes).toString("base64") }; };

for (const asset of result.outputs) {
  const file = basename(asset.path);
  if (file.endsWith(".html")) {
    const text = await asset.text();
    const hashes = [...text.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash("sha256").update(m[1] ?? "").digest("base64")}'`);
    pages.push({ url: file === "index.html" ? "/" : "/" + file.slice(0, -5), html: text, csp: csp(hashes) });
  } else if (file.endsWith(".css")) {
    // Bun incrusta imágenes y fuentes del CSS como data URI y el CSS (bloqueante) pesa más de 1 MB: se sacan a archivos aparte.
    const text = (await asset.text()).replace(/url\((")?data:([a-z]+\/[a-z0-9+.-]+);base64,([A-Za-z0-9+/=]+)\1\)/g, (_m, _q, mime: string, b64: string) => {
      const url = "/static/d-" + createHash("sha1").update(b64).digest("hex").slice(0, 12) + "." + (mime.split("/")[1] ?? "").replace("svg+xml", "svg");
      assets[url] = { type: mime, body: b64 };
      return `url(${url})`;
    });
    add("/static/" + file, asset.type, new TextEncoder().encode(text));
  } else {
    add("/static/" + file, asset.type, new Uint8Array(await asset.arrayBuffer()));
  }
}
add("/og.jpg", "image/jpeg", new Uint8Array(await Bun.file(join(root, "public/og.jpg")).arrayBuffer()));

await Bun.write(join(root, "src/server/site.gen.ts"), `// Generado por scripts/build/site.ts. No editar.
export const pages: { url: string; html: string; csp: string }[] = ${JSON.stringify(pages)};
export const assets: Record<string, { type: string; body: string }> = ${JSON.stringify(assets)};
`);
const mb = Object.values(assets).reduce((n, a) => n + a.body.length, 0) / 1e6;
console.log(`Sitio compilado: ${pages.length} páginas, ${Object.keys(assets).length} archivos (${mb.toFixed(1)} MB en base64) en src/server/site.gen.ts`);
