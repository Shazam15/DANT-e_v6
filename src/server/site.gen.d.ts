// Tipos de src/server/site.gen.ts, que genera `bun run build` (no está en git).
// Permite revisar tipos (como hace Vercel tras instalar) aunque el sitio aún no se haya compilado.
export declare const pages: { url: string; html: string; csp: string }[];
export declare const assets: Record<string, { type: string; body: string }>;
