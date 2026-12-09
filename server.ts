// DANT-e: Elysia sirve el sitio compilado (bun run build) y monta la API de Hono en /api.
// En Vercel la app se exporta por defecto; en local escucha en PORT.
import { Elysia } from "elysia";
// Imports con .js: Vercel compila cada .ts a .js sin reescribir los imports. TypeScript y Bun resuelven .js → .ts en local.
import { api } from "./src/server/api.js";
import { assets, pages } from "./src/server/site.gen.js";

const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};
const page = (p: (typeof pages)[number], status = 200) =>
  new Response(p.html, { status, headers: { ...SECURITY, "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-cache", "Content-Security-Policy": p.csp } });
const notFound = pages.find(p => p.url === "/404")!;

const TXT = { ...SECURITY, "Cache-Control": "public, max-age=3600" };
const SITE = process.env.SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://dante-engineering.com");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", "servicios", "proyectos", "nosotros", "cotizar"].map(p => `  <url><loc>${SITE}/${p}</loc></url>`).join("\n")}
</urlset>
`;

// JS, CSS, imágenes, fuentes y og.jpg salen del módulo generado, no del disco: así funcionan dentro de la función de Vercel.
// Solo APIs de Node (nada de Bun.*): en Vercel la función puede ejecutarse con Node.
// Vercel-CDN-Cache-Control hace que la CDN de Vercel guarde la respuesta y no vuelva a llamar a la función.
const decoded = new Map<string, Buffer>();
const serveAsset = (path: string) => {
  const asset = assets[path];
  if (!asset) return page(notFound, 404);
  let body = decoded.get(path);
  if (!body) decoded.set(path, (body = Buffer.from(asset.body, "base64")));
  const maxAge = path.startsWith("/static/") ? "31536000" : "3600";
  return new Response(body, { headers: { ...SECURITY, "Content-Type": asset.type, "Cache-Control": `public, max-age=${maxAge}${maxAge === "31536000" ? ", immutable" : ""}`, "Vercel-CDN-Cache-Control": `max-age=${maxAge}` } });
};

const app = new Elysia()
  .mount("/api", api.fetch)
  .get("/robots.txt", () => new Response(`User-agent: *
Allow: /
Disallow: /api/
Sitemap: ${SITE}/sitemap.xml
`, { headers: { ...TXT, "Content-Type": "text/plain" } }))
  .get("/sitemap.xml", () => new Response(sitemap, { headers: { ...TXT, "Content-Type": "application/xml" } }))
  .get("/og.jpg", () => serveAsset("/og.jpg"))
  .get("/static/*", ({ path }) => serveAsset(path))
  .onError(({ code }) => { if (code === "NOT_FOUND") return page(notFound, 404); });

for (const p of pages) if (p.url !== "/404") app.get(p.url, () => page(p));

export default app;

// Vercel no admite app.listen(): solo se escucha en un puerto fuera de Vercel.
if (!process.env.VERCEL) {
  app.listen(Number(process.env.PORT ?? 3000));
  console.log(`DANT-e en http://localhost:${app.server?.port}`);
}
