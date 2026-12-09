> **Reemplazado.** El catálogo vigente (72 prompts listos para pegar) está en `assets-gpt/INDEX.md`. Este documento queda solo como auditoría inicial.

# DANT-e · Plan de assets y prompts para GPT

Este documento es la lista de compras visual del proyecto. Primero la auditoría (qué falta y por qué), luego el orden de trabajo, la "biblia de estilo" que se pega al inicio de cada prompt y los prompts uno por uno. Los prompts están en inglés porque la generación de imágenes de GPT es más fiable así; las notas de uso están en español.

---

## 1. Auditoría: qué tenemos y qué falta

### Lo que ya funciona
- Switch en despiece (`tray`, `board`, `lid`): cámara y escala coherentes. Es el mejor activo del sitio.
- Maquetas de arquitectura (`model`, `altamar`, `brisas`, `vivienda`): estilo uniforme, lectura inmediata.
- Cable de 4 pares (`pairs`), tester en campo (`field-certification`), manos con latiguillo (`patch-install`).
- Rack por código (SVG + visión por computador): gusta, pero se nota sintético de cerca.
- Edificio isométrico vectorial: claro y limpio, pero es un diagrama, no una pieza "majestuosa".

### Lo que falta (en orden de impacto)
1. **El edificio es el protagonista y solo existe como una foto entera.** No se puede separar en pisos ni animar en capas. Un modelo en despiece permitiría que los niveles floten, se separen y se encienda la red piso por piso con material fotorreal, no con cajas vectoriales.
2. **El rack es sintético.** Una elevación frontal fotorreal de cada equipo (conservando mis cables y LED animados encima) subiría el realismo más que cualquier filtro.
3. **Servicios no muestra lo que se vende.** Faltan cámaras IP, puntos de acceso Wi-Fi, tomas de pared, gabinete de fibra y bandeja portacables. Hoy "Lo que instalamos" usa cable, fibra, rack y manos.
4. **Los 4 pasos del proceso** (Diseño, Instalación, Certificación, Entrega) tienen solo 1 foto buena. Faltan 3 escenas fotográficas.
5. **Cotizar ofrece 5 tipos de edificio** y solo hay 3 maquetas. Faltan Educativo e Industrial.
6. **El switch del hero** se puede enriquecer: ventiladores, disipadores, fuente y módulo SFP flotando a su alrededor.
7. **Marca**: el logo es un `.webp` de 1086 px. Falta una marca vectorizable (símbolo), una tarjeta para compartir (Open Graph) y un favicon decente.
8. **Fondos ambientales**: ninguna sección tiene un fondo fotográfico cinematográfico (bandeja de cables en techo, pasillo de datos, fibra en macro).
9. **Texturas de material** (aluminio cepillado, goma, forro naranja) para que mi pipeline de realismo tenga mejor materia prima.

### Lo que NO se arregla con imágenes (lo haré yo)
- Rendimiento: presupuesto de peso por página, imágenes responsivas (`srcset`), LCP.
- Pausa para las animaciones (hoy ignoran `prefers-reduced-motion` por decisión tuya; un botón de pausa es la salida honesta).
- Open Graph, `sitemap.xml`, `robots.txt`, página 404 con diseño.
- Cuadre de los spans ES/EN (hay 2 de diferencia por página que aún no ubiqué).
- Cotizar con el mismo lenguaje visual que el resto (hoy conserva el estilo anterior).

### Datos reales que necesito de ti (no se generan)
Teléfono, correo, WhatsApp, dirección o zona de oficina en Panamá, redes sociales, horario, y si quieren mantener nombres reales del equipo. Sin esto el pie de página y Cotizar siguen siendo de demostración.

---

## 2. Orden de trabajo (prioridades)

| Prioridad | ID | Asset | Dónde se usa |
| --- | --- | --- | --- |
| **P0** | A1 | Versalles en despiece (2 variantes) | Hero (escena Versalles), Proyectos |
| **P0** | A2 | Equipos del rack re-renderizados desde mi plano (2 hojas) | Hero (escena rack), Servicios |
| **P0** | A3 | Piezas del switch en despiece | Hero (escena switch) |
| **P0** | A4 | Pack de cables y conectores | Hero, Servicios, Cotizar |
| **P1** | B1 | Hoja de productos (cámara, AP, toma, fibra, bandeja) | Servicios "Lo que instalamos" |
| **P1** | B2 | 3 escenas de proceso (diseño, instalación, entrega) | Servicios, lista iluminada |
| **P1** | B3 | Maquetas Educativo e Industrial | Cotizar, Servicios |
| **P1** | B4 | 3 fondos cinematográficos | Cierres, portadas |
| **P2** | C1 | Símbolo de marca + tarjeta social | Logo, Open Graph, favicon |
| **P2** | C2 | 4 texturas continuas | Pipeline de realismo |
| **P2** | C3 | Panorama de iluminación de estudio | Reflejos metálicos |

Genera en este orden. Cada bloque P0 por sí solo ya cambia la percepción del sitio.

---

## 3. Cómo generar (por chat de ChatGPT)

El chat no deja elegir tamaño, calidad ni fondo transparente, así que todo se pide dentro del mensaje y el fondo se resuelve de forma que no dependa de la transparencia.

1. **Un mensaje = una imagen.** No pidas varias seguidas en el mismo mensaje. Para tener variantes, reenvía: *"Generate another variant of the same image, same composition, same camera, same lighting."* Haz 2 o 3 y elige la mejor.
2. **Una conversación por serie.** Todo lo de A1 en un chat, todo lo de A2 en otro, etc. GPT mantiene mejor el estilo y la escala dentro de una misma conversación.
3. **Adjunta la referencia que indica cada prompt** y mantén el mensaje exacto "Use the attached image(s) as…". Sin referencia el ángulo y la escala no coinciden y las piezas no apilan.
4. **El fondo gris es la regla, no la excepción.** Todos los prompts de objetos piden un fondo gris plano `#808080` sin sombra. No pidas transparencia: en el chat a veces dibuja un tablero de ajedrez. Yo recorto con BiRefNet (segmentación) y genero las sombras de contacto yo mismo.
5. **Formato**: se pide con palabras dentro del prompt ("wide landscape 3:2", "tall portrait 2:3", "square 1:1"). El prompt ya lo incluye. Acepta lo que salga: yo amplío con Real-ESRGAN.
6. **Si algo sale mal, repite el mismo prompt y añade UNA línea** con el defecto ("the five layers must be perfectly parallel", "no text anywhere"). No reescribas todo.
7. **Descarta al instante** cualquier imagen con texto legible, logotipos o manos deformes.
8. **Nombres**: guarda con el ID (`A1-versalles-lit.png`, `A2-rack-sheet1.png`…) en `assets-gpt/`. Con eso los ingiero sin preguntar.

## 4. Biblia de estilo (pegar al inicio de CADA prompt)

```
STYLE BIBLE. Premium editorial product/architecture CGI, as if photographed in a dark photography studio.
LIGHTING: one large soft key light from the upper left (about 45 degrees above, 35 degrees left of the camera), a faint cool-blue rim light from behind on the right, very low fill, deep graphite-black falloff. No visible light stands or softboxes in frame.
MATERIALS: satin brushed aluminum with fine horizontal grain; anodized graphite-black metal; matte black plastic; translucent aqua polymer for optical fiber (#5FD0C8); cable jackets in vivid safety orange (#FF6A2B) with a soft sheen; gold-plated contacts.
PALETTE: neutral graphite, black and silver, with exactly two accent colors, orange #FF6A2B and aqua #5FD0C8. No other saturated colors, except tiny status LEDs (green and amber).
CAMERA: 85mm-equivalent lens, minimal perspective distortion, subject centered with an 8% empty margin on every side, nothing cropped.
DETAIL: sharp focus across the whole subject, visible micro-detail (screws, vents, seams, bevels), physically plausible proportions.
FORBIDDEN: no text, no letters, no numbers, no logos, no brand names, no watermarks (use blank, unprinted labels). No people unless the prompt asks for hands.
BACKGROUND: a perfectly flat, uniform mid-gray (#808080) filling the whole canvas, with no gradient, no floor, no cast shadow on the background, no reflection, no vignette and no texture. Do NOT make the background transparent and do NOT draw a checkerboard.
```

Para los assets de **ambiente** (B2, B4) y la tarjeta social (C1) cambia solo la última línea por: *"BACKGROUND: the full photographic scene, dark and low-key, no transparency."*

---

## 5. Prompts

### A1 · Versalles en despiece (P0) — dos variantes

**Adjuntar:** `model.webp` (referencia de estilo y de cámara).
**Formato:** vertical 2:3 ("tall portrait 2:3"). **Variantes:** A1a iluminada y A1b apagada (en el mismo chat, una tras otra).
**Uso:** yo separo cada nivel por segmentación en las bandas vacías entre ellos. Con eso los pisos flotan, se separan y se encienden uno a uno, y sobre el modelo dibujo la red de cobre y fibra.

```
[paste STYLE BIBLE]

Use the attached image as the exact style and camera reference (same architectural-model look, same camera angle, same material language: white-ivory 3D-printed / basswood model, glass atrium, miniature palm trees, shop fronts).

Create an EXPLODED architectural presentation model of a modern three-level shopping center, split into FIVE separate horizontal layers that float above one another along one shared vertical axis, with equal clear empty gaps between them (each gap about 15% of one floor's height, with only background visible in the gap):
1. Bottom layer: a thin landscaped plinth with a drop-off driveway, small parking bays and miniature palm trees.
2. Ground-floor level: a complete shop level with 40 identical small shop units around a long central corridor, glass shopfronts, a central open void.
3. First level: another full shop level with shop units on both sides, two escalator openings, glass balustrades.
4. Second level: a smaller upper level with a food-court area, tables as tiny blocks, glass balustrade.
5. Top layer: the curved, wing-shaped roof with a long skylight strip, lifted above everything.

Rules: every layer is complete, perfectly parallel to the others and perfectly aligned on the same vertical axis. Same isometric angle for all layers: camera about 30 degrees above the horizon, rotated about 35 degrees from the long façade. The floors are open at the top so their interior is clearly visible from above. No cables, no wires, no pipes, no people. No text. Everything is a clean, precise miniature model.

VARIANT A1a (lit): the shop interiors glow a warm amber (#FFB561), subtle.
VARIANT A1b (unlit): the same exact model, no glow, all materials neutral white and light gray, evenly lit.

Canvas: tall portrait 2:3. Subject centered with an 8% margin.
```

---

### A2 · Rack fotorreal en elevación frontal (P0) — 2 hojas

**El problema:** un equipo de 1U mide 482 × 44 mm (proporción 10.9 : 1) y el chat solo da formatos 3:2, 2:3 y 1:1. Si pides el rack entero en un cuadrado, cada equipo queda diminuto y GPT inventa proporciones.

**La solución:** en vez de pedirle el rack, le damos un **plano de mi diseño** y solo le pedimos que lo re-renderice en fotorreal sin mover nada. El ancho completo del lienzo (1536 px) es el ancho de 19" de los equipos, así que cada 1U ocupa 141 px de alto y caben 7 apilados en un lienzo 3:2. Con la referencia GPT no puede cambiar la posición de puertos, LED ni bordes, y yo reemplazo los renders vectoriales 1:1, sin recortar ni adivinar.

**Adjuntar (en este orden, un archivo por chat):**
- Chat A2-1: `assets-gpt/refs/REF-A2-sheet1.png` (7 equipos de 1U)
- Chat A2-2: `assets-gpt/refs/REF-A2-sheet2.png` (panel ciego de 1U, servidor de 2U y UPS de 2U)

**Formato:** horizontal 3:2 ("wide landscape 3:2"). Una imagen por mensaje.
**Uso:** yo detecto las filas por las líneas oscuras entre equipos, corrijo cualquier deriva con una homografía, recorto y sustituyo los equipos del rack. Mis cables, LED y pulsos animados se mantienen encima.

```
[paste STYLE BIBLE]

The attached image is a LAYOUT PLAN, not a style reference. It shows network rack equipment faceplates stacked vertically on a flat gray canvas, each one spanning the full width of the image. RE-RENDER THIS EXACT LAYOUT as a photorealistic, perfectly orthographic FRONT ELEVATION (dead-on, zero perspective), the way a high-end product catalogue photographs a rack unit straight from the front.

STRICT RULES, nothing may change:
- Keep every faceplate in exactly the same position, exactly the same height and exactly the same width as in the plan; they still touch the left and right edges of the image.
- Keep every port, jack, LED, slot, drive bay, vent, display and button in exactly the same position, size and count as in the plan. Do not add, remove, merge, move or resize any element. Port counts must stay identical (for example a row of 24 jacks stays 24).
- Keep the thin dark gaps between devices and the flat gray background below the last device.
- Do not add any rack posts, cables, patch cords, shadows on the background, text, numbers or logos. Port numbers become tiny blank marks.

WHAT TO CHANGE: only the surface quality. Render the faceplates as real hardware: satin brushed aluminum with fine horizontal grain on the silver switch plate; anodized graphite-black metal and matte black plastic on the black panels; chamfered edges with thin bright bevel highlights; recessed RJ45 ports with real gold contacts and visible depth; tiny LEDs that glow softly (green, amber); aqua polymer LC adapters with visible ferrules; real screws with slots in the rack ears; subtle ambient occlusion in the recesses; very faint fingerprints and micro scratches. Even, flat, soft lighting so no strong shadow crosses a faceplate.

Canvas: wide landscape 3:2, same framing as the attached plan.
```

Si GPT deriva (puertos movidos o conteos cambiados), reenvía con una línea: *"You moved or changed elements. Redo it, keeping every port position and count identical to the plan."* Si aun así falla, usa el resultado como textura de superficie: puedo transferirlo sobre mis renders sin reposicionar nada.

---

### A3 · Piezas del switch en despiece (P0)

**Adjuntar:** `tray.webp`, `board.webp`, `lid.webp` (los tres; la cámara debe coincidir).
**Formato:** horizontal 3:2 ("wide landscape 3:2"). **Uso:** pequeñas piezas que orbitan al switch al abrirse (ventiladores, disipadores, fuente, módulo óptico). Yo las recorto una a una.

```
[paste STYLE BIBLE]

Use the three attached images as the exact camera angle, scale logic, lighting and material reference (same three-quarter view from above, same brushed-aluminum look).

Create ONE sheet that shows EIGHT separate hardware components of a 1U network switch, laid out in a clean 4 x 2 grid on the background, each component fully inside its own cell with generous empty space between them, all viewed from the same three-quarter angle as the references and drawn at consistent real-world scale relative to each other:
1. A square 40mm black cooling fan module with orange-red wiring harness and a small connector.
2. A second identical cooling fan module (rotated 90 degrees, to show the other side).
3. A finned aluminum heatsink block (wide, with fine parallel fins).
4. A second, smaller finned aluminum heatsink.
5. A compact internal power supply module (silver metal box with a honeycomb vent grille and a short black power cable).
6. An SFP+ optical transceiver module (silver metal body, with a pull-tab bail in orange).
7. A 4-port RJ45 stacked jack cage (metal shield with four ports).
8. A matte-green circuit board fragment densely populated with tiny black chips, gold capacitors and gold vias.

No text, no labels, no logos. Canvas: wide landscape 3:2.
```

---

### A4 · Pack de cables y conectores (P0)

**Adjuntar:** `plug.webp` y `pairs.webp` (referencia de material).
**Formato:** horizontal 3:2 ("wide landscape 3:2"). **Uso:** cierres de sección, tarjetas de Servicios, adornos de Cotizar. Yo los recorto.

```
[paste STYLE BIBLE]

Use the attached images as the exact material reference for the orange cable jackets and the RJ45 connectors.

Create ONE sheet with SIX separate cable assemblies arranged in a loose 3 x 2 grid, each fully visible with generous empty space around it, all lit identically:
1. An orange Cat6A patch cord with a RJ45 plug at each end, forming a smooth wide S-curve.
2. An orange Cat6A patch cord forming a single large loop (ring) with both plugs pointing down.
3. A tight coil of orange Cat6A cable, like a neatly wound service loop, with one plug sticking out.
4. An aqua duplex LC-to-LC fiber patch cord (two thin aqua cables with blue-gray LC connectors) forming a gentle U-curve.
5. A bundle of FIVE Cat6A cables (orange, orange, orange, aqua, black) tied together with two black velcro straps, running diagonally.
6. A close view of a single RJ45 plug with transparent body, gold contacts visible, orange boot.

No text, no logos. Canvas: wide landscape 3:2.
```

---

### B1 · Productos que instalamos (P1)

**Adjuntar:** `plug.webp` (consistencia de material).
**Formato:** horizontal 3:2 ("wide landscape 3:2"). **Uso:** tarjetas de Servicios ("Cámaras", "Wi-Fi", "Tomas", "Fibra", "Bandejas").

```
[paste STYLE BIBLE]

Create ONE sheet with SIX separate pieces of structured-cabling and low-voltage hardware arranged in a 3 x 2 grid, each fully inside its own cell with generous empty space, same three-quarter view and the same lighting, drawn at plausible relative scale:
1. A ceiling-mounted dome IP security camera: white-and-graphite dome, tinted black glass bubble, a faint lens glint, a short orange Ethernet pigtail.
2. A bullet-style IP camera on a wall bracket.
3. A ceiling Wi-Fi access point: low white disc with a small status LED ring glowing aqua.
4. A wall outlet faceplate with a dual RJ45 keystone insert (one orange patch cord plugged into the left port), flush-mounted in a small piece of white drywall wall with a matte paint finish.
5. A wall-mounted fiber distribution enclosure with its door open: black metal box, a splice tray visible inside with coiled aqua fibers and six duplex LC adapters.
6. A galvanized steel cable tray segment (ladder style) carrying a loose bundle of orange, aqua and black cables with black velcro straps.

No text, no logos, no brand names. Canvas: wide landscape 3:2.
```

---

### B2 · Escenas del proceso (P1) — 3 imágenes

**Adjuntar:** `field-certification.webp` (nivel de realismo y oscuridad que busco) y `patch-install.webp`.
**Formato:** horizontal 3:2 ("wide landscape 3:2"), una imagen por mensaje. **Uso:** pasos "Diseño", "Instalación" y "Entrega" de la lista iluminada de Servicios. Cambia solo el bloque `[SCENE]`.

```
[paste STYLE BIBLE, but replace the BACKGROUND line with: "BACKGROUND: the full photographic scene, dark and low-key, shallow depth of field, no transparency."]

Use the attached images as the exact reference for realism, darkness, color grading and orange/aqua accent usage. Cinematic documentary photograph, 35mm look, subtle film grain, no text anywhere (screens show abstract line drawings only, never readable text).

[SCENE B2-1, Design]: a pair of gloved-free hands resting on a matte black desk, one hand holding a stylus over a tablet whose screen shows an abstract glowing line drawing of a building floor plan in aqua lines on near-black, a roll of architectural drawings and a small scale ruler beside it, a single orange cable lying across the desk. Only the hands and forearms are visible, no faces.

[SCENE B2-2, Installation]: a technician's black-gloved hands pulling a bundle of orange and aqua cables through an opening in a ceiling above a drop-ceiling grid, a headlamp beam lighting the cables from the left, ceiling tiles stacked aside. Only hands and arms visible, no faces.

[SCENE B2-3, Handover]: a neat close-up of a fully patched and dressed copper patch panel with perfectly combed orange patch cords, each cable carrying a small blank white cable label flag, next to a closed black technical binder lying on a rack shelf and a tablet face-down. Labels are blank.
```

---

### B3 · Maquetas Educativo e Industrial (P1) — 2 imágenes

**Adjuntar:** `model.webp`, `altamar.webp`, `brisas.webp` (las tres, para el estilo).
**Formato:** horizontal 3:2 ("wide landscape 3:2"). **Uso:** tarjetas de tipo de edificio en Cotizar y Servicios.

```
[paste STYLE BIBLE]

Use the attached three images as the exact reference: same architectural-presentation-model style, same white-ivory material, same warm-lit interiors, same landscaping, same cutaway approach and the same camera angle and scale logic.

Create ONE architectural cutaway model of a [TYPE]:
- TYPE E (Educational): a three-story school campus building with a central covered courtyard, a long classroom wing with identical windows, an open gym volume, a small sports court, miniature trees. Cutaway so classrooms and corridors are visible.
- TYPE I (Industrial): a modern logistics warehouse with a two-level office block attached at one end, loading docks along one long side with tiny truck-trailer blocks, tall racking visible through a cutaway of the warehouse, a small yard. 

No people, no text, no cables. Subject centered with an 8% margin.
```

(Genera dos imágenes: una con `TYPE E` y otra con `TYPE I`, mismo chat.)

---

### B4 · Fondos cinematográficos (P1) — 3 imágenes

**Adjuntar:** `field-certification.webp`.
**Formato:** horizontal 3:2 ("wide landscape 3:2"). **Uso:** fondos de portada de sección y cierres. Se oscurecen con degradado y llevan el texto encima, así que **deja la mitad izquierda tranquila y oscura**.

```
[paste STYLE BIBLE, replace BACKGROUND with: "BACKGROUND: full photographic scene, dark, low-key, shallow depth of field, no transparency."]

Cinematic wide photograph, 24mm look, subtle film grain, no text anywhere, no people. Composition: the LEFT 45% of the frame is calm, dark and nearly empty (for overlaid text); all interest sits in the right half.

[SCENE B4-1]: an overhead ceiling cable tray running diagonally in the back-of-house corridor of a shopping mall, carrying neat bundles of orange Cat6A and aqua fiber cables, with a few warm point lights receding into the distance.
[SCENE B4-2]: a long, dark data-hall aisle between two rows of black server racks, orange patch cords visible on a few racks, floor reflections, cool blue ambient light, vanishing point on the right half.
[SCENE B4-3]: an extreme macro of aqua optical fiber strands glowing at the tips, curving through the frame with creamy bokeh, on near-black.
```

---

### C1 · Marca y tarjeta social (P2)

**Adjuntar:** `src/assets/dante-a1.webp` (logo actual, solo como referencia de intención).
**Formato:** el símbolo cuadrado 1:1; la tarjeta horizontal 3:2. **Uso:** logo vectorizable (yo lo trazo), favicon y Open Graph. **El texto lo pongo yo con Inter**, no lo pidas a GPT.

```
Symbol only, no text and no letters. A minimal, geometric brand mark for a network-cabling company: an isometric hexagon outline made of thin, precise lines, with a small solid node dot on each of the six vertices and one brighter node in the center connected to three of the vertices by thin lines (like a cube seen from a corner, built from network nodes). Canvas: square 1:1. Single color: pure white on a flat, uniform pure-black background, perfectly centered with a 20% margin, crisp vector-like edges, even stroke weight, no gradients, no glow, no shadow, no 3D effects.
```

```
[paste STYLE BIBLE, replace BACKGROUND with: "BACKGROUND: the full scene, no transparency."]
A wide landscape 3:2 social-share hero image, no text: the right half shows a single glowing orange Cat6A cable and a thin aqua fiber cable twisting together across a pure black background with deep bokeh, entering from the right and ending in soft focus; the left 45% is empty black for overlaid text.
```

---

### C2 · Texturas continuas (P2) — 4 imágenes

**Sin adjuntos.** **Formato:** cuadrado 1:1 ("square 1:1"), una imagen por mensaje. **Uso:** capas de material en mi pipeline de realismo (multiplicar sobre los equipos). Pide siempre *seamless/tileable*.

```
A perfectly seamless, tileable square texture, flat orthographic top-down view, uniform even lighting, no shadows, no vignette, no objects, no text. Canvas: square 1:1. 

TEXTURE C2-1: satin brushed aluminum, fine horizontal grain, light silver.
TEXTURE C2-2: anodized graphite-black brushed metal, fine horizontal grain, very dark.
TEXTURE C2-3: matte black rubberized plastic with a subtle micro-pebble finish.
TEXTURE C2-4: safety-orange (#FF6A2B) cable jacket, extreme close-up of the outer surface with a faint longitudinal ribbing and a soft sheen.
```

---

### C3 · Panorama de iluminación de estudio (P2)

**Sin adjuntos.** **Formato:** horizontal 3:2 ("wide landscape 3:2"). **Uso:** mapa de entorno para los reflejos de metal (no se muestra al usuario).

```
A photographic reference of the inside of a dark photography studio, no people: a large rectangular white softbox glowing at the upper left, a thinner cool-blue strip light at the lower right, a faint warm bounce card in the center, everything else deep black with smooth falloff. Canvas: wide landscape 3:2, no text.
```

---

## 6. Qué haré con cada entrega (para que sepas qué esperar)

| Asset | Lo que hago | Resultado en el sitio |
| --- | --- | --- |
| A1 | Segmento los 5 niveles por las bandas vacías, genero el canal alfa, cuadro los niveles con superposición de prueba, dibujo encima la red naranja y la fibra aqua | Los pisos flotan, se separan en 3D con el scroll y se encienden uno por uno, con el rack acoplado abajo |
| A2 | Detecto las filas, corrijo cualquier deriva con una homografía, sustituyo 1:1 mis renders vectoriales y aplico mi relieve con Depth Anything V2 | Rack fotorreal con mis cables, LED y pulsos animados encima |
| A3 | Recorto cada pieza, las pongo en órbita alrededor del switch | El switch se "desarma" con más piezas flotando |
| A4 | Recorto los 6 ensamblajes, genero sombras de contacto | Adornos y tarjetas con cables reales |
| B1 | Recorto 6 productos | Servicios muestra cámaras, Wi-Fi, tomas, fibra y bandejas |
| B2 | Gradación unificada y oscurecido lateral | Pasos 1, 2 y 4 de Servicios con foto propia |
| B3 | Recorto y uniformo con las otras maquetas | Las 5 tarjetas de tipo de edificio completas |
| B4 | Degradados y paralaje por CSS | Portadas y cierres cinematográficos |
| C1 | Vectorizo el símbolo (trazado automático), exporto favicon y Open Graph | Marca nítida a cualquier tamaño |
| C2/C3 | Las uso como entradas del pipeline de iluminación | Mejor realismo en metal y plástico |

---

## 7. Lista de verificación antes de enviármelos

- [ ] Ningún texto legible, ni logos, ni marcas.
- [ ] A1: los 5 niveles son paralelos y están alineados en un mismo eje; hay vacío real entre ellos.
- [ ] A2: mismas posiciones y conteos de puertos que el plano de referencia; ningún cable ni poste.
- [ ] A3/A4/B1: cada objeto está completo dentro de su celda, sin tocar el borde ni a su vecino.
- [ ] Fondo gris `#808080` plano, sin sombra, sin tablero de ajedrez.
- [ ] Nombres con el ID (`A1-versalles-lit.png`, `A2-rack-front.png`, …) en `assets-gpt/`.
