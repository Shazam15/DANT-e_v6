# DANT-e Engineering · v6

Sitio de la empresa ficticia DANT-e Engineering (cableado estructurado y fibra). Demostración académica.

## Stack

| Capa | Herramienta |
| --- | --- |
| Servidor | **ElysiaJS** sirve el sitio compilado por Bun y monta la API |
| API | **Hono** (`src/server/api.ts`), montada por Elysia en `/api` |
| CSS | **CUBE CSS** en capas: `reset, vendor, tokens, composition, utility, block, exception` (`src/styles/site.css`) |
| Base | **Missing CSS** como capa de proveedor; sus choques se neutralizan en `exceptions.css` |
| Tokens | **Vanilla Extract** (`src/styles/ve/theme.css.ts`) con escalas fluidas **Utopia**; plugin propio para Bun en `scripts/build/` |
| CSS en JS | **Vanilla Extract** para páginas estáticas (Nosotros) y **Griffel** (`@griffel/core`) para lo que genera el rack en tiempo de ejecución |
| Animación | GSAP + ScrollTrigger, Canvas 2D |

## Iniciar

```sh
bun install
bun run start     # compila y sirve en http://localhost:3000 (PORT para cambiarlo)
bun run dev       # compila y reinicia el servidor al editar server.ts o la API
bun run build     # solo compila: genera src/server/site.gen.ts
bun test
node scripts/check.mjs   # axe WCAG AA en 5 rutas, ES/EN, escritorio y móvil
```

## Vercel

`vercel.json` activa el runtime de Bun y ejecuta `bun run build`. Vercel usa `server.ts` (preset Elysia), que exporta la app sin llamar a `listen()`. El preset Elysia no sirve `public/`, así que el build mete páginas, JS, CSS, imágenes y fuentes en `src/server/site.gen.ts` y la función las sirve con `Vercel-CDN-Cache-Control` para que la CDN las guarde. El código del servidor usa solo APIs de Node, porque en Vercel puede ejecutarse con Node. Las cotizaciones se guardan en `/tmp`, que Vercel borra al reciclar la función: no persisten.

## Assets generados

```sh
node scripts/gen/devices.mjs     # equipos del rack en SVG → PNG
python scripts/gen/realism2.py   # relieve con Depth Anything V2 (ONNX, CPU) + iluminación + bloom
node scripts/gen/composite.cjs   # rack armado en una imagen
```
El modelo `dav2s.onnx` va en `.build/models/` (descarga de Hugging Face: `onnx-community/depth-anything-v2-small`).
