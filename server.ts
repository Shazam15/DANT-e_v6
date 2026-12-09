// DANT-e: Elysia sirve el sitio compilado por Bun (con el plugin de Vanilla Extract) y monta la API de Hono en /api.
import { Elysia } from "elysia";
import { createHash } from "node:crypto";
import { basename, join } from "node:path";
import { vanillaExtract } from "./scripts/build/ve-plugin.ts";
import { api } from "./src/server/api.ts";

const pages = ["index", "servicios", "proyectos", "nosotros", "cotizar", "404"];

const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};
// CSP: scripts solo propios más el script en línea del encabezado, autorizado por su hash.
const csp = (hashes: string[]) => ["default-src 'self'", "img-src 'self' data:", "font-src 'self' data:", "style-src 'self' 'unsafe-inline'", `script-src 'self' ${hashes.join(" ")}`, "frame-ancestors 'none'"].join("; ");

async function build() {
  const result = await Bun.build({
    entrypoints: pages.map(name => join(import.meta.dir, "src/pages", name + ".html")),
    target: "browser",
    publicPath: "/static/",
    splitting: true,
    minify: true,
    plugins: [vanillaExtract()],
    loader: { ".woff2": "file", ".webp": "file", ".svg": "file", ".jpg": "file", ".png": "file" },
    naming: { entry: "[name].[ext]", chunk: "chunk-[hash].[ext]", asset: "[name]-[hash].[ext]" },
  });
  if (!result.success) throw new AggregateError(result.logs, "Site build failed");
  const extra: { url: string; serve: () => Response }[] = [];
  const outs = await Promise.all(result.outputs.map(async asset => {
    const file = basename(asset.path);
    const html = file.endsWith(".html");
    const url = html ? (file === "index.html" ? "/" : "/" + file.slice(0, -5)) : "/static/" + file;
    const headers: Record<string, string> = { ...SECURITY, "Content-Type": asset.type, "Cache-Control": html ? "no-cache" : "public, max-age=31536000, immutable" };
    if (html) {
      const text = await asset.text();
      const hashes = [...text.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`);
      headers["Content-Security-Policy"] = csp(hashes);
      return { url, serve: () => new Response(text, { headers }) };
    }
    if (file.endsWith(".css")) {
      // Bun incrusta imágenes y fuentes del CSS como data URI y el CSS (bloqueante) pesa más de 1 MB: se sirven como archivos aparte.
      const text = (await asset.text()).replace(/url\((")?data:([a-z]+\/[a-z0-9+.-]+);base64,([A-Za-z0-9+/=]+)\1\)/g, (_m, _q, mime: string, b64: string) => {
        const name = "/static/d-" + createHash("sha1").update(b64).digest("hex").slice(0, 12) + "." + mime.split("/")[1].replace("svg+xml", "svg");
        if (!extra.some(e => e.url === name)) extra.push({ url: name, serve: () => new Response(Buffer.from(b64, "base64"), { headers: { ...SECURITY, "Content-Type": mime, "Cache-Control": "public, max-age=31536000, immutable" } }) });
        return `url(${name})`;
      });
      return { url, serve: () => new Response(text, { headers }) };
    }
    return { url, serve: () => new Response(asset, { headers }) };
  }));
  return [...outs, ...extra];
}

const routes = await build();
const notFound = routes.find(r => r.url === "/404")!;
const TXT = { ...SECURITY, "Cache-Control": "public, max-age=3600" };
const SITE = process.env.SITE_URL ?? "https://dante-engineering.com";
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", "servicios", "proyectos", "nosotros", "cotizar"].map(p => `  <url><loc>${SITE}/${p}</loc></url>`).join("\n")}
</urlset>
`;

const app = new Elysia()
  .mount("/api", api.fetch)
  .get("/robots.txt", () => new Response(`User-agent: *
Allow: /
Disallow: /api/
Sitemap: ${SITE}/sitemap.xml
`, { headers: { ...TXT, "Content-Type": "text/plain" } }))
  .get("/og.jpg", () => new Response(Bun.file(join(import.meta.dir, "public/og.jpg")), { headers: { ...TXT, "Content-Type": "image/jpeg" } }))
  .get("/sitemap.xml", () => new Response(sitemap, { headers: { ...TXT, "Content-Type": "application/xml" } }))
  .onError(({ code }) => { if (code !== "NOT_FOUND") return; const r = notFound.serve(); return new Response(r.body, { status: 404, headers: r.headers }); });

for (const { url, serve } of routes) if (url !== "/404") app.get(url, serve);

app.listen(Number(process.env.PORT ?? 3000));
console.log(`DANT-e en http://localhost:${app.server?.port}`);
