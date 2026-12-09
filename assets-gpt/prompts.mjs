// Catálogo de assets para GPT. scripts/gen/prompts.mjs expande cada entrada en un archivo listo para pegar
// (biblia de estilo + cuerpo + formato). Edita aquí; no edites los .txt generados.
//
// Campos: id, pack, title, tier (0 imprescindible · 1 gran impacto · 2 efecto "wow" · 3 pulido),
//         bible (obj | scene | overlay | line | none), canvas (wide | tall | square), file (nombre sugerido),
//         attach (qué adjuntar), uses (para qué lo uso), body (prompt), fix (línea de corrección), repeat (plantilla con {{v}}).

export const PACKS = {
  "0": "Ancla de estilo",
  "1": "Objetos héroe (switch, plug, cables)",
  "2": "Rack fotorreal",
  "3": "Familia de edificios y skyline",
  "4": "Película de scroll: el viaje de la señal",
  "5": "Universo Servicios",
  "6": "Atmósfera y fondos",
  "7": "Planos de línea (blueprint)",
  "8": "Marca y sistema",
  "9": "Materiales y entorno",
  "10": "Vida real (opcional)",
};

export const ASSETS = [
  // ───────────────────────── 0 · ANCLA ─────────────────────────
  {
    id: "000", pack: "0", tier: 0, bible: "obj", canvas: "wide", file: "000-style-anchor.png",
    title: "Tablero de ancla de estilo",
    attach: "lid.webp, board.webp, plug.webp, pairs.webp (las 4 a la vez)",
    uses: "Se adjunta además de la referencia propia en TODAS las series de objetos para fijar materiales, luz y paleta. Genéralo primero.",
    body: `Use the four attached images as the exact material and lighting reference.
Create ONE hero still life that combines their visual language: on the flat gray background, a small group of hardware arranged diagonally: a brushed-aluminum 1U network switch chassis (seen from a three-quarter angle), an orange Cat6A cable with RJ45 plug resting across it, a short length of aqua optical fiber with an LC connector, and a loose circuit-board fragment with a finned heatsink. Same camera angle, same key-light direction, same orange and aqua accent colors and same material finish as the references. This image will be used as the master style board for dozens of other images, so make the materials, edge highlights and contact-shadow-free isolation as clean and consistent as possible.`,
    fix: "Keep exactly the lighting direction and orange/aqua accent colors of the attached references.",
  },

  // ───────────────────────── 1 · OBJETOS HÉROE ─────────────────────────
  {
    id: "101", pack: "1", tier: 0, bible: "obj", canvas: "wide", file: "101-switch-parts.png",
    title: "Piezas del switch (ventiladores, disipadores, fuente, SFP)",
    attach: "000-style-anchor.png + tray.webp + board.webp + lid.webp",
    uses: "Piezas que orbitan al switch cuando se abre en el hero. Yo las recorto una a una.",
    body: `Use the attached images as the exact camera angle, scale logic, lighting and material reference (same three-quarter view from above).
Create ONE photograph of EIGHT separate real hardware components of a 1U network switch, placed on the backdrop in a clean 4 x 2 grid. Each component sits fully inside its own cell with generous empty space (at least 12% of the cell size) around it, all at the same three-quarter angle and at consistent real-world scale:
1. A square 40mm black cooling fan module with an orange-red wiring harness and small connector.
2. A second identical fan module rotated 90 degrees to show its other side.
3. A wide finned aluminum heatsink block with fine parallel fins.
4. A second, smaller finned heatsink.
5. A compact internal power supply (silver metal box, honeycomb vent grille, short black power cable).
6. An SFP+ optical transceiver (silver body, orange pull-tab bail).
7. A 4-port RJ45 stacked jack cage with metal shield.
8. A green circuit-board fragment densely populated with tiny black chips, gold capacitors and gold vias.`,
    fix: "Each object must be completely inside its own cell and must not touch the cell border or another object.",
  },
  {
    id: "102", pack: "1", tier: 1, bible: "obj", canvas: "wide", file: "102-switch-orbit-{{v}}.png",
    title: "Switch en órbita (5 vistas encadenadas)",
    attach: "tray.webp + lid.webp (solo para la vista 1). Para las vistas 2 a 5: la imagen anterior.",
    uses: "Secuencia de 5 vistas del switch cerrado girando. Con flujo óptico entre vistas, el scroll lo hace rotar como si fuera 3D.",
    repeat: [
      { v: "1", az: "0", extra: "This is VIEW 1: use the two attached images (the chassis and the lid) to assemble the closed switch, with the lid on, and show it exactly at the same three-quarter angle as the attached chassis." },
      { v: "2", az: "20", extra: "This is VIEW 2. Use the previously generated image as the exact reference for the object." },
      { v: "3", az: "40", extra: "This is VIEW 3. Use the previously generated image as the exact reference for the object." },
      { v: "4", az: "60", extra: "This is VIEW 4. Use the previously generated image as the exact reference for the object." },
      { v: "5", az: "80", extra: "This is VIEW 5. Use the previously generated image as the exact reference for the object." },
    ],
    body: `{{extra}}
Show the SAME closed 1U 48-port network switch (brushed-aluminum vented lid, silver front panel with two rows of 24 RJ45 ports, four SFP+ cages on the right, an orange pull-tab on the right ear) rotated around its vertical axis. The camera is on a fixed tripod; the object turns. This view is rotated {{az}} degrees clockwise (seen from above) from view 1, so each view reveals a bit more of the right side of the chassis (rack ear, side vents). Keep the object at exactly the same size and the same position in the frame as in the previous views, centered with an 8% margin. Same lighting direction in the image (the light does not turn with the object).`,
    fix: "The object must keep exactly the same scale and vertical position as the previous view; only its rotation changes.",
  },
  {
    id: "103", pack: "1", tier: 1, bible: "obj", canvas: "wide", file: "103-plugin-{{v}}.png",
    title: "Secuencia de conexión del plug (8 fotogramas)",
    attach: "plug.webp (solo fotograma 1). Para los siguientes: el fotograma anterior.",
    uses: "Microanimación: el plug entra al puerto y se enciende el LED. La reproduzco con el scroll o al pasar el cursor sobre los botones de cotizar.",
    repeat: [
      { v: "1", d: "60 mm", led: "off", extra: "FRAME 1: use the attached plug image as the exact reference for the plug." },
      { v: "2", d: "42 mm", led: "off", extra: "FRAME 2: use the previous frame as the exact reference." },
      { v: "3", d: "28 mm", led: "off", extra: "FRAME 3: use the previous frame as the exact reference." },
      { v: "4", d: "16 mm", led: "off", extra: "FRAME 4: use the previous frame as the exact reference." },
      { v: "5", d: "8 mm", led: "off", extra: "FRAME 5: use the previous frame as the exact reference." },
      { v: "6", d: "2 mm, touching the port opening", led: "off", extra: "FRAME 6: use the previous frame as the exact reference." },
      { v: "7", d: "0 mm, fully inserted and seated, the latch clicked", led: "off", extra: "FRAME 7: use the previous frame as the exact reference." },
      { v: "8", d: "0 mm, fully inserted", led: "ON, a bright green LED glowing on the jack and a faint green glow washing over the panel", extra: "FRAME 8: use the previous frame as the exact reference." },
    ],
    body: `{{extra}}
Macro product photograph, camera fixed at the same position and angle in all 8 frames. A black 1U copper patch panel section with ONE RJ45 jack in the center of the frame (the other jacks are blurred out of focus on both sides) and an orange Cat6A patch-cord plug (transparent body, gold contacts, orange strain-relief boot) approaching the jack from the lower right along a straight line. In this frame the plug tip is {{d}} from the jack opening. The status LED above the jack is {{led}}. Everything else is identical to the other frames: same camera, same plug orientation, same lighting, same background.`,
    fix: "Only the distance between plug and jack changes between frames; the camera, the jack and the lighting stay identical.",
  },
  {
    id: "104", pack: "1", tier: 1, bible: "obj", canvas: "wide", file: "104-cable-pack.png",
    title: "Pack de cables y conectores (6 ensamblajes)",
    attach: "000-style-anchor.png + plug.webp + pairs.webp",
    uses: "Adornos de cierre de sección, tarjetas de Servicios y fondos de Cotizar. Yo los recorto.",
    body: `Use the attached images as the exact material reference for the orange cable jackets and RJ45 connectors.
Create ONE photograph of SIX separate real cable assemblies placed on the backdrop in a loose 3 x 2 grid, each fully visible with generous empty space, all lit identically:
1. An orange Cat6A patch cord with an RJ45 plug at each end forming a smooth wide S-curve.
2. An orange Cat6A patch cord forming one large loop (ring) with both plugs pointing down.
3. A tight neat coil of orange Cat6A cable (a service loop) with one plug sticking out.
4. An aqua duplex LC-to-LC fiber patch cord (two thin aqua cables, blue-gray LC connectors) in a gentle U-curve.
5. A bundle of five Cat6A cables (orange, orange, orange, aqua, black) tied with two black velcro straps, running diagonally.
6. A single RJ45 plug close-up with transparent body, gold contacts visible and orange boot.`,
    fix: "Each assembly must be complete and must not touch the cell border.",
  },
  {
    id: "105", pack: "1", tier: 1, bible: "obj", canvas: "wide", file: "105-cat6a-anatomy.png",
    title: "Anatomía exploded del cable Cat6A",
    attach: "pairs.webp",
    uses: "Servicios: cable interactivo donde cada capa se separa y se explica. Es el recurso más didáctico de todo el sitio.",
    body: `Use the attached image as the exact material reference.
Create a PHOTOGRAPH of a real shielded Cat6A cable that has been carefully cut and dissected: its layers have been pulled out and laid in a straight horizontal row on the backdrop with clear gaps between them, all on the same horizontal axis, in this order from left to right:
1. the outer orange jacket (a short tube section, cut open so its inside is visible),
2. the metallic foil shield (a crinkled aluminum-foil sleeve with a thin drain wire),
3. the plastic cross-shaped spline (a black X-shaped separator),
4. the four twisted pairs fanned out (orange/white-orange, green/white-green, blue/white-blue, brown/white-brown), each pair twisted with a different twist rate,
5. the bare copper conductors exposed at the tip.
A single photograph, one camera, crisp focus on every piece.`,
    fix: "All pieces must be on the same horizontal axis, with clear gaps between them, and none overlapping.",
  },
  {
    id: "106", pack: "1", tier: 1, bible: "obj", canvas: "wide", file: "106-fiber-anatomy.png",
    title: "Anatomía exploded de la fibra óptica",
    attach: "000-style-anchor.png",
    uses: "Servicios: segunda anatomía interactiva (fibra).",
    body: `Create a PHOTOGRAPH of a real duplex indoor optical-fiber cable that has been carefully cut and dissected: its layers have been pulled out and laid in a straight horizontal row on the backdrop with clear gaps between them, all on the same horizontal axis, from left to right:
1. the outer aqua jacket (a short tube cut open),
2. the aramid strength yarn (a fluffy bundle of yellow-white fibers),
3. the tight buffer (a thin translucent tube),
4. the glass cladding and the glowing core (a hair-thin glass strand with a bright aqua light running inside it, with a soft glow),
5. the polished fiber end face in an LC ferrule (a small ceramic cylinder, with light emerging as a soft cone).
A single photograph, one camera, crisp focus on every piece.`,
    fix: "All pieces must stay on one axis with clear gaps, and none may overlap.",
  },

  // ───────────────────────── 2 · RACK FOTORREAL ─────────────────────────
  {
    id: "201", pack: "2", tier: 0, bible: "obj", canvas: "wide", file: "201-rack-sheet1.png",
    title: "Equipos del rack, hoja 1 (7 equipos de 1U)",
    attach: "assets-gpt/refs/REF-A2-sheet1.png",
    uses: "Sustituye 1:1 mis renders vectoriales del rack. Mis cables, LED y pulsos animados siguen encima.",
    body: `The attached image is a LAYOUT PLAN, not a style reference. It shows network rack equipment faceplates stacked vertically on a flat gray canvas, each one spanning the full width of the image. RE-RENDER THIS EXACT LAYOUT as a photorealistic, perfectly orthographic FRONT ELEVATION (dead-on, zero perspective), the way a high-end product catalogue photographs a rack unit straight from the front.

STRICT RULES, nothing may change:
- Keep every faceplate in exactly the same position, height and width as in the plan; they still touch the left and right edges of the image.
- Keep every port, jack, LED, slot, drive bay, vent, display and button in exactly the same position, size and count as in the plan. Do not add, remove, merge, move or resize any element. A row of 24 jacks stays 24.
- Keep the thin dark gaps between devices and the flat gray background below the last device.
- Do not add rack posts, cables, patch cords, shadows on the background, text, numbers or logos. Port numbers become tiny blank marks.

WHAT TO CHANGE: only the surface quality. Real hardware: satin brushed aluminum with fine horizontal grain on the silver switch plate; anodized graphite-black metal and matte black plastic on the black panels; chamfered edges with thin bright bevel highlights; recessed RJ45 ports with real gold contacts and visible depth; tiny LEDs that glow softly (green, amber); aqua polymer LC adapters with visible ferrules; real screws with slots in the rack ears; subtle ambient occlusion in the recesses; very faint fingerprints and micro scratches. Even, flat, soft lighting so no strong shadow crosses a faceplate.`,
    fix: "You moved or changed elements. Redo it, keeping every port position and count identical to the plan.",
  },
  {
    id: "202", pack: "2", tier: 0, bible: "obj", canvas: "wide", file: "202-rack-sheet2.png",
    title: "Equipos del rack, hoja 2 (panel ciego, servidor 2U, UPS 2U)",
    attach: "assets-gpt/refs/REF-A2-sheet2.png",
    uses: "Igual que la hoja 1, para los equipos de la parte baja del rack.",
    body: `The attached image is a LAYOUT PLAN, not a style reference. It shows three rack equipment faceplates stacked vertically on a flat gray canvas: a 1U blank filler panel, a 2U server with 12 drive bays and a 2U UPS with a display. RE-RENDER THIS EXACT LAYOUT as a photorealistic, perfectly orthographic FRONT ELEVATION (dead-on, zero perspective).

STRICT RULES: keep every faceplate in exactly the same position, height and width; keep every bay, LED, slot, vent, display and button in exactly the same position, size and count (12 drive bays stay 12, the vents stay 12). Keep the thin dark gaps and the flat gray background. No rack posts, cables, text, numbers or logos; the display shows only abstract glowing green shapes, never readable digits.

WHAT TO CHANGE: only the surface quality. Anodized graphite-black metal, matte black plastic, chamfered edges with thin bevel highlights, drive-bay carriers with real depth and tiny glowing green LEDs, a UPS display with a soft green glow and a believable LCD pixel structure, a power button with a metal ring, real vent slots with depth, screws with slots in the rack ears, subtle ambient occlusion, faint micro scratches. Even, flat, soft lighting.`,
    fix: "You moved or changed elements. Redo it, keeping every bay, LED and vent identical to the plan.",
  },
  {
    id: "203", pack: "2", tier: 1, bible: "scene", canvas: "wide", file: "203-rack-dressed-photo.png",
    title: "Rack real con cableado peinado (foto)",
    attach: "field-certification.webp, patch-install.webp",
    uses: "Servicios (paso Entrega) y la escena 5 de la película. Muestra cómo se ve el trabajo bien hecho.",
    body: `Use the attached images as the exact reference for realism, darkness and color grading.
A photograph of the front of a real, well-dressed 42U network rack in a dark telecom room, camera slightly from the right at 20 degrees, shallow depth of field focused on the middle of the rack. Dozens of orange Cat6A patch cords combed perfectly into neat vertical bundles with black velcro straps, each cord ending in a labeled flag (blank labels), horizontal cable managers, a silver 48-port switch with tiny green LEDs, an aqua fiber patch panel, cool blue ambient light with a warm spill from the left. No people, no text.`,
    fix: "No readable text anywhere, labels are blank.",
  },

  // ───────────────────────── 3 · EDIFICIOS ─────────────────────────
  {
    id: "301", pack: "3", tier: 0, bible: "obj", canvas: "tall", file: "301-versalles-exploded-lit.png",
    title: "Versalles en despiece, iluminado",
    attach: "model.webp",
    uses: "Los 5 niveles flotan y se separan; la red se dibuja encima. Sustituye al edificio isométrico vectorial del hero y de Proyectos.",
    body: `Use the attached image as the exact style and camera reference (same architectural-model look, same camera angle, same material language: white-ivory 3D-printed or basswood model, glass atrium, miniature palm trees, shop fronts).
Create a PHOTOGRAPH of a real, physical EXPLODED architectural presentation scale model of a modern three-level shopping center, split into FIVE separate horizontal layers that levitate above one another (no visible rods, wires or supports) along one shared vertical axis, with equal clear empty gaps between them (each gap about 15% of one floor's height, with only the gray background visible in the gap):
1. Bottom layer: a thin landscaped plinth with a drop-off driveway, parking bays and miniature palm trees.
2. Ground-floor level: a complete shop level with 40 identical small shop units around a long central corridor, glass shopfronts, a central open void.
3. First level: another full shop level with shop units on both sides, two escalator openings, glass balustrades.
4. Second level: a smaller upper level with a food-court area, tables as tiny blocks, glass balustrade.
5. Top layer: the curved, wing-shaped roof with a long skylight strip, lifted above everything.
Every layer is complete, perfectly parallel to the others and aligned on the same vertical axis. Same isometric angle for all layers: camera about 30 degrees above the horizon, rotated about 35 degrees from the long façade. Floors are open at the top so their interior is visible. The shop interiors glow a subtle warm amber (#FFB561). No cables, no pipes, no people, no text. Subject centered with an 8% margin.`,
    fix: "The five layers must be perfectly parallel, vertically aligned, with clear empty gaps between them.",
  },
  {
    id: "302", pack: "3", tier: 0, bible: "obj", canvas: "tall", file: "302-versalles-exploded-unlit.png",
    title: "Versalles en despiece, apagado (misma imagen sin luces)",
    attach: "301-versalles-exploded-lit.png (el que acabas de elegir)",
    uses: "Estado 'apagado'. Entre 301 y 302 interpolo el encendido de la red piso por piso.",
    body: `Use the attached image as the exact reference: the exact same exploded model, the exact same layers, same positions, same camera, same size. Change only the lighting of the interiors: turn all the warm amber interior glows OFF so every shop interior is neutral and unlit, all materials neutral white and light gray, evenly lit by the studio key light. Do not move, resize or redesign anything.`,
    fix: "Everything must be in exactly the same position as the attached image; only the warm interior glow is removed.",
  },
  {
    id: "303", pack: "3", tier: 1, bible: "obj", canvas: "tall", file: "303-altamar-exploded.png",
    title: "Residencias Altamar en despiece",
    attach: "altamar.webp",
    uses: "Proyectos: el segundo caso, con el mismo tratamiento que Versalles.",
    body: `Use the attached image as the exact style and camera reference.
Create a PHOTOGRAPH of a real, physical EXPLODED architectural scale model of this slim 16-story residential tower, split into FIVE horizontal blocks that levitate above one another (no visible supports) along one vertical axis with equal clear empty gaps (about 10% of a block's height): (1) a landscaped plinth with a basement-parking cutaway, (2) floors 1-5, (3) floors 6-10, (4) floors 11-15, (5) the penthouse and roof garden. Balconies, glass railings and warm amber apartment lights as in the reference. Same isometric camera for all blocks, blocks perfectly parallel and aligned. No cables, no people, no text. Subject centered with an 8% margin.`,
    fix: "The five blocks must be perfectly parallel and aligned, with clear empty gaps.",
  },
  {
    id: "304", pack: "3", tier: 1, bible: "obj", canvas: "tall", file: "304-brisas-exploded.png",
    title: "Brisas del Golf en despiece",
    attach: "brisas.webp",
    uses: "Proyectos: el tercer caso.",
    body: `Use the attached image as the exact style and camera reference.
Create a PHOTOGRAPH of a real, physical EXPLODED architectural scale model of this ten-story office building, split into FIVE horizontal blocks levitating above one another (no visible supports) along one vertical axis with equal clear empty gaps: (1) the lobby and landscaped plinth with the canopy, (2) floors 1-3 of open-plan offices with desks as tiny blocks, (3) floors 4-6, (4) floors 7-9, (5) the roof terrace with the pergola and the rooftop plant room. Same isometric camera for every block, perfectly parallel and aligned, warm amber office lights as in the reference. No cables, no people, no text. Subject centered with an 8% margin.`,
    fix: "The five blocks must be perfectly parallel and aligned, with clear empty gaps.",
  },
  {
    id: "305", pack: "3", tier: 1, bible: "obj", canvas: "wide", file: "305-skyline-sheet.png",
    title: "Skyline de 6 edificios (mismo ángulo y escala)",
    attach: "model.webp, altamar.webp, brisas.webp",
    uses: "Proyectos: un 'portafolio skyline' donde cada edificio es un botón. También Cotizar (selector de tipo).",
    body: `Use the three attached images as the exact style, material and camera reference.
Create ONE photograph of SIX different real physical architectural cutaway scale models standing on the backdrop in a clean 3 x 2 grid. Each model stands on its own thin square plinth fully inside its own cell with generous empty space around it. Identical isometric camera angle, identical lighting and identical scale logic for all six:
1. a curved-roof shopping center,
2. a slim residential tower,
3. a ten-story glass office building,
4. a three-story school with a courtyard,
5. a logistics warehouse with loading docks and a small office block,
6. a modern clinic with a canopy entrance and a rooftop helipad-free flat roof.
Real scale-model craft: white-ivory 3D-printed and basswood parts with visible fine layer lines and glue seams, tiny warm LED interior lights, hand-made miniature trees. No cables, no people, no text.`,
    fix: "Every model must be fully inside its cell and must not touch the cell border or another model.",
  },
  {
    id: "306", pack: "3", tier: 2, bible: "obj", canvas: "wide", file: "306-{{v}}.png",
    title: "Maquetas Educativo e Industrial (en grande)",
    attach: "model.webp, altamar.webp, brisas.webp",
    uses: "Tarjetas de tipo de edificio en Cotizar y Servicios, en grande.",
    repeat: [
      { v: "school", type: "a three-story school campus building with a central covered courtyard, a long classroom wing with identical windows, an open gym volume, a small sports court, miniature trees; cutaway so classrooms and corridors are visible" },
      { v: "warehouse", type: "a modern logistics warehouse with a two-level office block attached at one end, loading docks along one long side with tiny truck-trailer blocks, tall racking visible through a cutaway of the warehouse, a small yard" },
    ],
    body: `Use the attached images as the exact style reference: same architectural-presentation-model style, same white-ivory material, same warm-lit interiors, same landscaping, same cutaway approach, same camera angle and scale logic.
Create ONE photograph of a real, physical architectural cutaway scale model of {{type}}. No people, no text, no cables. Subject centered with an 8% margin.`,
    fix: "Keep exactly the camera angle and material look of the attached references.",
  },

  // ───────────────────────── 4 · PELÍCULA DE SCROLL ─────────────────────────
  // Cadena de 11 fotogramas clave. Regla: el centro de cada imagen es una "abertura" oscura (puerta, tragaluz,
  // puerto) por la que la cámara entra en la siguiente. Los cortes se ocultan en esa abertura.
  ...[
    {
      n: "01", name: "aerial", title: "K01 · Vista aérea de Versalles al atardecer", attach: "model.webp (solo referencia de edificio)",
      body: `Cinematic aerial photograph at dusk: the camera is 60 meters above and 80 meters in front of a modern three-level shopping center with a curved wing-shaped roof, looking down at about 40 degrees. Warm amber light glows from the shop interiors, a deep blue-black sky above. At the EXACT CENTER of the frame is a long dark glass skylight strip in the roof (the aperture), about 14% of the frame width, clearly darker than everything around it. Lower third: a parking lot and palm trees, soft bokeh. No cars with visible plates, no people, no text.`,
    },
    {
      n: "02", name: "atrium", title: "K02 · Atrio visto desde arriba", attach: "K01 (la imagen elegida)",
      body: `Use the attached image as the reference for the SAME building at the SAME dusk. The camera has now entered through the skylight and looks straight down the open central atrium from high above: three levels of shop balconies spiral down, escalators crossing, palms in planters, warm amber shopfronts, glass railings, people only as tiny blurred silhouettes. At the EXACT CENTER of the frame, far below on the ground floor, is a dark steel service door in a plain wall (the aperture), about 12% of the frame width, clearly darker than its surroundings. No readable signs, no text.`,
    },
    {
      n: "03", name: "corridor", title: "K03 · Pasillo de servicio con bandeja de cables", attach: "K02",
      body: `Use the attached image as continuity reference: we have passed through the dark service door at the center and now stand in the back-of-house corridor behind the shops. Camera at 1.6 meters height, looking straight down the corridor in perfect one-point perspective, symmetrical. Bare concrete walls, a galvanized ladder cable tray along the ceiling carrying neat bundles of orange Cat6A and aqua fiber cables, a few pipes, small emergency lights glowing amber. At the vanishing point, EXACTLY centered, is an open dark doorway (the aperture), about 10% of the frame width. No people, no text.`,
    },
    {
      n: "04", name: "telecom-room", title: "K04 · Cuarto de telecomunicaciones", attach: "K03",
      body: `Use the attached image as continuity reference: the camera has gone through the dark doorway and is inside a small telecom room. One-point perspective down a row of three black server racks receding to the back wall, orange patch cords neatly dressed, cool-blue indicator LEDs, perforated floor tiles reflecting the light, a warm spill of light coming from the doorway behind the camera. At the EXACT CENTER of the frame, at the far end, there is a narrow dark vertical gap between two racks (the aperture), about 8% of the frame width. No people, no text.`,
    },
    {
      n: "05", name: "rack-front", title: "K05 · Frente del rack, cableado peinado", attach: "K04, 203-rack-dressed-photo.png",
      body: `Use the attached images as continuity and realism reference: the camera has moved close to the middle rack and now faces its front, slightly angled. A copper patch panel with perfectly dressed orange patch cords. The jack at the EXACT CENTER of the frame is empty: a single RJ45 port with its dust cover removed, its opening a deep black rectangle (the aperture), about 10% of the frame width. Shallow depth of field, everything else softly blurred. No text.`,
    },
    {
      n: "06", name: "port-macro", title: "K06 · Macro del puerto RJ45", attach: "K05, plug.webp",
      body: `Use the attached images as continuity reference. Extreme macro: the camera has dived into the RJ45 port from K05. The jack opening fills the center of the frame (about 40% of the frame width) with its gold contacts glowing softly, an orange plug tip entering from the lower right. The deep black center of the opening (the aperture) is EXACTLY at the center of the frame. Very shallow depth of field, cinematic.`,
    },
    {
      n: "07", name: "copper-tunnel", title: "K07 · Túnel de pares trenzados", attach: "K06, pairs.webp",
      body: `Use the attached images as continuity and material reference. We are now INSIDE the cable: a tunnel-like macro view looking down the axis, with eight copper strands (orange and white, blue and white, green and white, brown and white) spiraling around the axis in four twisted pairs, glowing rim light, receding to a bright warm-white glow at the EXACT CENTER of the frame (the aperture is light now). Symmetrical composition, cinematic.`,
    },
    {
      n: "08", name: "fiber-tunnel", title: "K08 · Túnel de fibra óptica", attach: "K07",
      body: `Use the attached image as continuity reference. The copper tunnel has turned into optical fiber: we look down the axis of a single aqua glass fiber core, its walls glowing aqua, tiny bright beads of light (data pulses) travelling along it toward the viewer and away, the vanishing point a blazing white-aqua light at the EXACT CENTER of the frame. Symmetrical, cinematic, no text.`,
    },
    {
      n: "09", name: "wall-outlet", title: "K09 · Emerge en la toma de la tienda", attach: "K08, 104-cable-pack.png (si ya lo tienes)",
      body: `Use the attached image as continuity reference. The light at the center has resolved into the opening of a wall RJ45 outlet in a retail store wall: macro shot, white faceplate, an orange patch cord plugged into the left port of a dual keystone, the right port empty and glowing softly aqua from inside (the aperture, EXACTLY at the center of the frame). The warm, blurred interior of a shop beyond. No text.`,
    },
    {
      n: "10", name: "store", title: "K10 · Tienda conectada", attach: "K09",
      body: `Use the attached image as continuity reference. Pull back: the interior of a warm-lit modern retail store, shot at eye level, shallow depth of field: a checkout counter with a point-of-sale screen showing only abstract shapes, a ceiling IP dome camera, a white Wi-Fi access point with a small aqua LED ring, shelves and softly blurred shoppers as silhouettes. At the EXACT CENTER of the frame, the shop's glass front door shows a bright aqua-tinted exit (the aperture), about 10% of the frame width. No text, no readable signs.`,
    },
    {
      n: "11", name: "aerial-network", title: "K11 · Vista aérea final con la red encendida", attach: "K01",
      body: `Use the attached image as the exact reference: the SAME aerial dusk view of the SAME building, same camera, same framing as the attached image, but now a faint network of glowing orange light lines runs through the building like veins: vertical riser lines through the atrium, horizontal lines along each level, tiny glowing aqua nodes at the junctions, as if the building were X-rayed to reveal its cabling. The lines are thin, elegant, additive light and never cover the architecture. The skylight at the center is bright now.`,
    },
  ].map(k => ({
    id: "4" + k.n, pack: "4", tier: k.n === "01" || k.n === "11" ? 1 : 2, bible: "scene", canvas: "wide", file: `4${k.n}-K${k.n}-${k.name}.png`,
    title: k.title, attach: k.attach,
    uses: "Fotograma clave de la película 'El viaje de la señal': el scroll desciende desde el edificio hasta el puerto y llega a la tienda. Entre fotogramas interpolo con profundidad (Depth Anything V2) y flujo óptico; la abertura central oculta el corte. Cada imagen también sirve sola como fondo con paralaje.",
    body: k.body + `\nKeep the exact same time of day, color grade and level of realism as the attached image.`,
    fix: "The dark (or bright) aperture must be exactly at the center of the frame; keep the same color grade as the attached image.",
  })),

  // ───────────────────────── 5 · UNIVERSO SERVICIOS ─────────────────────────
  {
    id: "501", pack: "5", tier: 1, bible: "obj", canvas: "wide", file: "501-products-sheet-1.png",
    title: "Productos instalados, hoja 1 (cámara, Wi-Fi, toma, fibra, bandeja)",
    attach: "000-style-anchor.png, plug.webp",
    uses: "Servicios: 'Lo que instalamos' por fin muestra lo que se vende.",
    body: `Use the attached images as the exact material and lighting reference.
Create ONE photograph of SIX separate real pieces of structured-cabling and low-voltage hardware placed on the backdrop in a 3 x 2 grid, each fully inside its own cell with generous empty space, same three-quarter view and lighting, plausible relative scale:
1. A ceiling-mounted dome IP security camera: white-and-graphite dome, tinted black glass bubble, a faint lens glint, a short orange Ethernet pigtail.
2. A bullet-style IP camera on a wall bracket.
3. A ceiling Wi-Fi access point: a low white disc with a small status LED ring glowing aqua.
4. A wall outlet faceplate with a dual RJ45 keystone insert (one orange patch cord plugged into the left port) mounted in a small piece of white drywall wall.
5. A wall-mounted fiber distribution enclosure with its door open: black metal box, a splice tray with coiled aqua fibers and six duplex LC adapters.
6. A galvanized steel ladder cable tray segment carrying a loose bundle of orange, aqua and black cables with black velcro straps.`,
    fix: "Each object must be completely inside its own cell and must not touch the cell border.",
  },
  {
    id: "502", pack: "5", tier: 2, bible: "obj", canvas: "wide", file: "502-products-sheet-2.png",
    title: "Productos instalados, hoja 2 (PoE, UPS, cassette, tester, rack mural)",
    attach: "000-style-anchor.png, 501-products-sheet-1.png",
    uses: "Servicios y Cotizar: segunda tanda de producto para tarjetas y para el cotizador.",
    body: `Use the attached images as the exact material, lighting and camera reference.
Create ONE photograph of SIX separate real pieces of hardware placed on the backdrop in a 3 x 2 grid, each fully inside its own cell with generous empty space, same three-quarter view and lighting as the reference:
1. A compact 8-port PoE switch, silver, with small LEDs.
2. A small desktop UPS, black, with a green LED.
3. A 1U rack-mounted fiber cassette tray pulled half out, with aqua duplex LC adapters.
4. A wall-mounted 9U network cabinet (black steel, glass door ajar, a hint of equipment inside).
5. A punch-down tool, a modular-plug crimper and a pair of cable cutters arranged together as a small tool kit.
6. A reel of orange Cat6A cable on a plastic spool, with the free end pulled out and coiled.`,
    fix: "Each object must be completely inside its own cell and must not touch the cell border.",
  },
  {
    id: "503", pack: "5", tier: 1, bible: "scene", canvas: "wide", file: "503-process-{{v}}.png",
    title: "Escenas del proceso (diseño, instalación, entrega)",
    attach: "field-certification.webp y patch-install.webp",
    uses: "Pasos 1, 2 y 4 de la lista iluminada de Servicios.",
    repeat: [
      { v: "design", scene: "gloved-free hands resting on a matte black desk, one holding a stylus over a tablet whose screen shows an abstract glowing line drawing of a building floor plan in aqua lines on near-black (no text, no numbers), a roll of architectural drawings and a small scale ruler beside it, one orange cable lying across the desk. Only hands and forearms are visible" },
      { v: "install", scene: "a technician's black-gloved hands pulling a bundle of orange and aqua cables through an opening in a ceiling above a drop-ceiling grid, a headlamp beam lighting the cables from the left, ceiling tiles stacked aside. Only hands and arms are visible" },
      { v: "handover", scene: "a close-up of a fully patched and dressed copper patch panel with perfectly combed orange patch cords, each cord carrying a small blank white cable-label flag, next to a closed black technical binder lying on a rack shelf and a tablet lying face-down. Labels are blank" },
    ],
    body: `Use the attached images as the exact reference for realism, darkness, color grading and orange/aqua accent usage.
Cinematic documentary photograph, 35mm look. Scene: {{scene}}.`,
    fix: "No readable text anywhere; no faces.",
  },
  {
    id: "504", pack: "5", tier: 2, bible: "scene", canvas: "wide", file: "504-hands-ports-macro.png",
    title: "Macro de manos terminando un conector",
    attach: "patch-install.webp",
    uses: "Fondo de la sección Certificación y cierre de Servicios.",
    body: `Use the attached image as the exact reference for realism and color grading.
An extreme macro photograph: a technician's gloved fingers seating an orange Cat6A cable's twisted pairs into a keystone jack with a punch-down tool, color-coded wires (orange, green, blue, brown) fanned out, tiny copper strand ends, a headlamp rim light, very shallow depth of field. No faces, no text.`,
    fix: "No faces and no readable text.",
  },

  // ───────────────────────── 6 · ATMÓSFERA Y FONDOS ─────────────────────────
  ...[
    ["601", "flare", "Destello anamórfico horizontal", "a thin horizontal anamorphic lens-flare streak in orange (#FF6A2B) with a hot white core, spanning 90% of the frame width at the vertical middle, with tiny secondary streaks and a faint aqua fringe at its ends"],
    ["602", "shafts", "Haces de luz volumétricos con polvo", "three soft diagonal volumetric light shafts in warm amber (#FFB561) coming from the upper left, with fine dust particles floating inside the beams, strongest at the top left and fading to black before the center"],
    ["603", "motes", "Partículas flotantes (bokeh)", "sparse, out-of-focus floating dust particles and bokeh discs in soft white, orange and aqua, of varied sizes from tiny to large, very uneven density with large empty black areas"],
    ["604", "fiber-glow", "Resplandor de fibra", "a soft aqua (#5FD0C8) light-leak glow rising from the bottom-left corner with thin glowing optical-fiber strands curving through it and fading to black toward the center"],
    ["605", "data-streaks", "Estelas de datos verticales", "many thin vertical speed streaks of light, white, orange and aqua, of varied length and brightness like a long-exposure of data, denser at the right and fading to black toward the left"],
    ["606", "grain", "Grano de película (tileable)", "a perfectly seamless, tileable film-grain noise texture, fine monochrome grain, mid-gray average, uniform over the whole square, no pattern, no vignette"],
  ].map(([id, name, title, desc]) => ({
    id, pack: "6", tier: id === "606" ? 3 : 2, bible: id === "606" ? "none" : "overlay", canvas: id === "606" ? "square" : "wide", file: `${id}-${name}.png`,
    title, attach: "(sin adjuntos)",
    uses: id === "606" ? "Capa de grano sobre todo el sitio para unificar las imágenes." : "Capa de luz que se mezcla con 'screen' sobre escenas, portadas y la película. Un solo archivo, cero peso extra de vídeo.",
    body: id === "606" ? `A real scan of fine analog film grain, monochrome, mid-gray average (#808080), uniform over the whole square, no pattern, no gradient, no vignette, no objects (I will make it seamless afterwards).` : `A real photograph of ${desc}.`,
    fix: "The background must be pure black everywhere, including the corners.",
  })),
  ...[
    ["607", "tray", "Fondo: bandeja de cables en el techo", "an overhead ceiling cable tray running diagonally through the back-of-house corridor of a shopping mall, carrying neat bundles of orange Cat6A and aqua fiber cables, with warm point lights receding into the distance"],
    ["608", "aisle", "Fondo: pasillo de racks", "a long, dark data-hall aisle between two rows of black server racks, orange patch cords visible on a few racks, glossy floor reflections, cool blue ambient light, vanishing point on the right half"],
    ["609", "fiber-macro", "Fondo: fibra óptica en macro", "an extreme macro of aqua optical-fiber strands glowing at their tips, curving through the frame with creamy bokeh, on near-black"],
    ["610", "mall-night", "Fondo: fachada del centro comercial de noche", "the glass facade of a modern shopping center at night seen from the street, warm amber interiors, a wet reflective pavement, soft bokeh car lights, a few blurred pedestrian silhouettes"],
    ["611", "datacenter-orange", "Fondo: cableado naranja difuminado", "a dense mass of orange Cat6A cables in a cable manager, extreme close-up, a razor-thin plane of focus across the middle, the rest melting into warm bokeh"],
  ].map(([id, name, title, desc]) => ({
    id, pack: "6", tier: 2, bible: "scene", canvas: "wide", file: `${id}-bg-${name}.png`, title, attach: "field-certification.webp",
    uses: "Fondo de portada o de cierre. Se oscurece con degradado y lleva el texto encima.",
    body: `Use the attached image as the exact reference for realism, darkness and color grading.\nCinematic wide photograph, 24mm look. Composition: the LEFT 45% of the frame is calm, dark and nearly empty (for overlaid text); all interest sits in the right half. Scene: ${desc}. No people unless stated, no text.`,
    fix: "Keep the left 45% dark and nearly empty.",
  })),

  // ───────────────────────── 7 · PLANOS DE LÍNEA ─────────────────────────
  ...[
    ["701", "rack-iso", "Rack en isométrico (despiece lineal)", "an isometric exploded line drawing of a network rack: the empty frame with its two posts and, floating beside it in a column, eight equipment units (switches, patch panels, a server, a UPS) drawn as plain boxes with port rows as fine dashes, with dashed construction lines showing where each unit slides in. The orange accent line traces one cable from a switch port up to a patch panel port."],
    ["702", "riser", "Diagrama del montante del edificio", "an isometric line drawing of a three-level building drawn as three thin floor slabs stacked with gaps, a vertical riser shaft on the left, and cable routes: the orange line runs from a telecom room at the ground floor up the riser and along the corridor of the top floor to the last shop. Small boxes mark the shops along each corridor."],
    ["703", "floorplan", "Planta de un nivel en isométrico", "an isometric line drawing of one shopping-center floor: two rows of shop units along a long corridor, an atrium void, two escalator openings, the telecom room at one end. The orange accent line runs from the telecom room along the corridor to the farthest shop."],
    ["704", "cable-section", "Sección del cable en línea", "a technical cut-away line drawing of a shielded Cat6A cable: the outer jacket, shield foil, the cross-shaped spline and four twisted pairs, seen in perspective along the axis with the cut face in front. The orange accent line follows one of the four pairs."],
  ].map(([id, name, title, desc]) => ({
    id, pack: "7", tier: 2, bible: "line", canvas: "wide", file: `${id}-line-${name}.png`, title, attach: "(sin adjuntos)",
    uses: "Paso 'Diseño' de Servicios y divisores de sección. Se dibujan con trazo animado (stroke-dashoffset) tras trazarlas en vector.",
    body: `The printed drawing is ${desc}`,
    fix: "Overhead photograph of a real printed drawing, white ink on black paper, exactly one hand-drawn orange marker line, no text.",
  })),

  // ───────────────────────── 8 · MARCA Y SISTEMA ─────────────────────────
  {
    id: "801", pack: "8", tier: 2, bible: "none", canvas: "square", file: "801-brand-mark.png",
    title: "Símbolo de marca (única excepción: gráfico, no foto)",
    attach: "dante-a1.webp (solo como intención)",
    uses: "Logo vectorizable (yo lo trazo), favicon y Open Graph. El texto lo pongo yo con Inter.",
    body: `Symbol only, no text and no letters. A minimal, geometric brand mark for a network-cabling company: an isometric hexagon outline made of thin, precise lines, with a small solid node dot on each of the six vertices and one brighter node in the center connected to three of the vertices by thin lines (like a cube seen from a corner, built from network nodes). Single color: pure white on a flat, uniform pure-black background, perfectly centered with a 20% margin, crisp vector-like edges, even stroke weight, no gradients, no glow, no shadow, no 3D effects.`,
    fix: "Only the symbol, in pure white on pure black, with no text.",
  },
  {
    id: "802", pack: "8", tier: 2, bible: "scene", canvas: "wide", file: "802-og-card.png",
    title: "Tarjeta para compartir (Open Graph)",
    attach: "pairs.webp",
    uses: "Imagen de vista previa en WhatsApp, LinkedIn y buscadores.",
    body: `A social-share hero image, no text: the right half shows a single glowing orange Cat6A cable and a thin aqua fiber cable twisting together across a pure black background with deep bokeh, entering from the right and ending in soft focus; the left 45% is empty black for overlaid text.`,
    fix: "No text anywhere; keep the left 45% empty and black.",
  },
  {
    id: "803", pack: "8", tier: 2, bible: "obj", canvas: "wide", file: "803-404-unplugged.png",
    title: "Ilustración de la página 404 (cable desconectado)",
    attach: "plug.webp",
    uses: "Página 404 con personalidad: 'Este cable no lleva a ninguna parte'.",
    body: `Use the attached image as the exact material reference.
An orange Cat6A patch cord whose plug floats loose a few centimeters in front of an empty RJ45 jack set in a small black panel, the cord making a playful curve, a tiny spark of aqua light between plug and jack, as if the connection was just interrupted. Calm, minimal, centered composition with a lot of empty space.`,
    fix: "Keep the composition minimal with lots of empty space; no text.",
  },
  {
    id: "804", pack: "8", tier: 3, bible: "none", canvas: "square", file: "804-braid-pattern.png",
    title: "Fondo de cables trenzados (foto; lo hago continuo yo)",
    attach: "(sin adjuntos)",
    uses: "Fondo sutil para Cotizar y el pie de página.",
    body: `An overhead photograph of many real thin cables, dim orange, aqua and gray, densely braided and twisting diagonally across the whole frame on a pure-black surface, evenly distributed, low contrast and dark so that text can sit on top, no focal point, no vignette (I will make it seamless afterwards).`,
    fix: "Keep it dark and low contrast, with no focal point.",
  },

  // ───────────────────────── 9 · MATERIALES Y ENTORNO ─────────────────────────
  ...[
    ["901", "alu-light", "satin brushed aluminum, fine horizontal grain, light silver"],
    ["902", "alu-dark", "anodized graphite-black brushed metal, fine horizontal grain, very dark"],
    ["903", "rubber", "matte black rubberized plastic with a subtle micro-pebble finish"],
    ["904", "orange-jacket", "safety-orange (#FF6A2B) cable jacket, extreme close-up of the outer surface with faint longitudinal ribbing and a soft sheen"],
  ].map(([id, name, desc]) => ({
    id, pack: "9", tier: 3, bible: "none", canvas: "square", file: `${id}-tex-${name}.png`, title: `Textura (foto macro): ${name}`, attach: "(sin adjuntos)",
    uses: "Capa de material en mi pipeline de realismo (se multiplica sobre equipos y cables).",
    body: `A real macro photograph of a material sample shot straight from above, uniform even lighting, no shadows, no vignette, no objects, no text, the material filling the entire frame to every edge (I will make it seamless afterwards): ${desc}.`,
    fix: "The material must fill the whole frame evenly, with no edges, shadows or vignette.",
  })),
  {
    id: "905", pack: "9", tier: 3, bible: "none", canvas: "wide", file: "905-studio-env.png",
    title: "Panorama de iluminación de estudio",
    attach: "(sin adjuntos)",
    uses: "Mapa de entorno para los reflejos metálicos (no se muestra).",
    body: `A photographic reference of the inside of a dark photography studio, no people: a large rectangular white softbox glowing at the upper left, a thinner cool-blue strip light at the lower right, a faint warm bounce card in the center, everything else deep black with smooth falloff, no text.`,
    fix: "Keep everything dark except the three light sources.",
  },

  // ───────────────────────── 10 · VIDA REAL (OPCIONAL) ─────────────────────────
  ...[
    ["1001", "mall-lifestyle", "Atrio del centro comercial con gente (borrosa)", "the central atrium of a modern shopping center in the evening, shot from a mezzanine looking across to the opposite balcony, escalators, palms, warm amber shopfronts, many people only as soft motion-blurred silhouettes"],
    ["1002", "open-office", "Oficina abierta con Wi-Fi", "an open-plan office at dusk, rows of desks with monitors showing only abstract glows, a ceiling Wi-Fi access point with a small aqua LED ring in the foreground, floor-to-ceiling glass and a city view, colleagues only as blurred silhouettes"],
    ["1003", "apartment", "Apartamento con internet en cada cuarto", "a modern apartment living room in the evening, a person's silhouette on a sofa with a tablet glowing, a small white wall outlet with a neat orange patch cord visible in the foreground, shallow depth of field, calm and warm"],
  ].map(([id, name, title, desc]) => ({
    id, pack: "10", tier: 3, bible: "scene", canvas: "wide", file: `${id}-life-${name}.png`, title, attach: "field-certification.webp",
    uses: "Mostrar al cliente final qué obtiene (comercio, oficina, hogar). Para tarjetas de 'Redes para cada tipo de edificio'.",
    body: `Use the attached image as the exact reference for realism, darkness and color grading.\nCinematic photograph, 35mm look. Scene: ${desc}. No recognizable faces, no readable text.`,
    fix: "No recognizable faces and no readable text.",
  })),
];
