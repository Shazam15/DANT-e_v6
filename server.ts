// DANT-e: Elysia sirve las páginas compiladas (bun run build) y monta la API de Hono en /api.
// En Vercel la app se exporta por defecto y los archivos de public/ los sirve la CDN; en local escucha en PORT.
import { Elysia } from "elysia";
import { join } from "node:path";
import { api } from "./src/server/api.ts";
import { pages } from "./src/server/site.gen.ts";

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

// Archivos de public/ (og.jpg y /static/*). En Vercel no llegan aquí: los atiende la CDN antes que la función.
const PUBLIC = join(import.meta.dir, "public");
const servePublic = async (path: string) => {
  const file = Bun.file(join(PUBLIC, path));
  if (path.includes("..") || !(await file.exists())) return page(notFound, 404);
  const cache = path.startsWith("/static/") ? "public, max-age=31536000, immutable" : "public, max-age=3600";
  return new Response(file, { headers: { ...SECURITY, "Cache-Control": cache } });
};

const app = new Elysia()
  .mount("/api", api.fetch)
  .get("/robots.txt", () => new Response(`User-agent: *
Allow: /
Disallow: /api/
Sitemap: ${SITE}/sitemap.xml
`, { headers: { ...TXT, "Content-Type": "text/plain" } }))
  .get("/sitemap.xml", () => new Response(sitemap, { headers: { ...TXT, "Content-Type": "application/xml" } }))
  .get("/og.jpg", () => servePublic("/og.jpg"))
  .get("/static/*", ({ path }) => servePublic(path))
  .onError(({ code }) => { if (code === "NOT_FOUND") return page(notFound, 404); });

for (const p of pages) if (p.url !== "/404") app.get(p.url, () => page(p));

export default app;

// Vercel no admite app.listen(): solo se escucha en un puerto fuera de Vercel.
if (!process.env.VERCEL) {
  app.listen(Number(process.env.PORT ?? 3000));
  console.log(`DANT-e en http://localhost:${app.server?.port}`);
}
