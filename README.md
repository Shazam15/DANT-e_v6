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
bun run start     # http://localhost:3000 (PORT para cambiarlo)
bun run dev       # reconstruye al editar
bun test
node scripts/check.mjs   # axe WCAG AA en 5 rutas, ES/EN, escritorio y móvil
```

## Assets generados

```sh
node scripts/gen/devices.mjs     # equipos del rack en SVG → PNG
python scripts/gen/realism2.py   # relieve con Depth Anything V2 (ONNX, CPU) + iluminación + bloom
node scripts/gen/composite.cjs   # rack armado en una imagen
```
El modelo `dav2s.onnx` va en `.build/models/` (descarga de Hugging Face: `onnx-community/depth-anything-v2-small`).
