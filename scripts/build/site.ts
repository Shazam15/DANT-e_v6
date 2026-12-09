// Compila el sitio con Bun (y el plugin de Vanilla Extract) antes de arrancar el servidor o desplegar en Vercel.
// - JS, CSS, imágenes y fuentes → public/static/ (en Vercel los sirve la CDN; en local, server.ts).
// - Páginas HTML con su CSP → src/server/site.gen.ts, que server.ts importa y por eso viaja dentro de la función.
import { createHash } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import { basename, join } from "node:path";
import { vanillaExtract } from "./ve-plugin.ts";

const root = join(import.meta.dir, "../..");
const STATIC = join(root, "public/static");
const pages = ["index", "servicios", "proyectos", "nosotros", "cotizar", "404"];

// CSP: scripts solo propios más el script en línea del encabezado, autorizado por su hash.
const csp = (hashes: string[]) => ["default-src 'self'", "img-src 'self' data:", "font-src 'self' data:", "style-src 'self' 'unsafe-inline'", `script-src 'self' ${hashes.join(" ")}`, "frame-ancestors 'none'"].join("; ");

const result = await Bun.build({
  entrypoints: pages.map(name => join(root, "src/pages", name + ".html")),
  target: "browser",
  publicPath: "/static/",
  splitting: true,
  minify: true,
  plugins: [vanillaExtract()],
  loader: { ".woff2": "file", ".webp": "file", ".svg": "file", ".jpg": "file", ".png": "file" },
  naming: { entry: "[name].[ext]", chunk: "chunk-[hash].[ext]", asset: "[name]-[hash].[ext]" },
});
if (!result.success) throw new AggregateError(result.logs, "Site build failed");

await rm(STATIC, { recursive: true, force: true });
await mkdir(STATIC, { recursive: true });

const html: { url: string; html: string; csp: string }[] = [];
for (const asset of result.outputs) {
  const file = basename(asset.path);
  if (file.endsWith(".html")) {
    const text = await asset.text();
    const hashes = [...text.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash("sha256").update(m[1] ?? "").digest("base64")}'`);
    html.push({ url: file === "index.html" ? "/" : "/" + file.slice(0, -5), html: text, csp: csp(hashes) });
  } else if (file.endsWith(".css")) {
    // Bun incrusta imágenes y fuentes del CSS como data URI y el CSS (bloqueante) pesa más de 1 MB: se sacan a archivos aparte.
    const extracted = new Map<string, Buffer>();
    const text = (await asset.text()).replace(/url\((")?data:([a-z]+\/[a-z0-9+.-]+);base64,([A-Za-z0-9+/=]+)\1\)/g, (_m, _q, mime: string, b64: string) => {
      const name = "d-" + createHash("sha1").update(b64).digest("hex").slice(0, 12) + "." + (mime.split("/")[1] ?? "").replace("svg+xml", "svg");
      extracted.set(name, Buffer.from(b64, "base64"));
      return `url(/static/${name})`;
    });
    await Bun.write(join(STATIC, file), text);
    for (const [name, bytes] of extracted) await Bun.write(join(STATIC, name), bytes);
  } else {
    await Bun.write(join(STATIC, file), asset);
  }
}

await Bun.write(join(root, "src/server/site.gen.ts"), `// Generado por scripts/build/site.ts. No editar.\nexport const pages: { url: string; html: string; csp: string }[] = ${JSON.stringify(html)};\n`);
console.log(`Sitio compilado: ${html.length} páginas, ${result.outputs.length - html.length} archivos en public/static`);
