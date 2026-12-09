// Catálogo expandido de assets: biblias de estilo (fotografía real), refs por asset y rutas de salida.
// Lo comparten scripts/gen/prompts.mjs (genera los .txt) y scripts/gen/assets-run.mjs (genera las imágenes).
import { ASSETS, PACKS } from "../../assets-gpt/prompts.mjs";

export { PACKS };
export const PACK_DIR = {
  "0": "00-ancla", "1": "01-objetos", "2": "02-rack", "3": "03-edificios", "4": "04-pelicula", "5": "05-servicios",
  "6": "06-atmosfera", "7": "07-planos", "8": "08-marca", "9": "09-materiales", "10": "10-vida-real",
};

const PHOTO = `This must look like a real photograph taken with a real camera: NOT a 3D render, NOT CGI, NOT an illustration, NOT a painting, NOT an AI-smoothed image. Natural sensor noise at pixel level, true optical depth of field, real-world micro-imperfections (tiny scratches, faint fingerprints, dust specks, slight color variation between parts, uneven wear), physically correct reflections and shadows, natural color science. Avoid the plastic AI sheen, avoid perfect symmetry, avoid over-smoothed surfaces and avoid any video-game look.`;

export const BIBLE = {
  obj: `STYLE BIBLE (PHOTOGRAPH OF A REAL OBJECT). ${PHOTO}
CAMERA: full-frame mirrorless camera, 85mm macro lens at f/8, ISO 100, focus-stacked so the whole subject is sharp, minimal perspective distortion, subject centered with an 8% empty margin on every side, nothing cropped.
LIGHTING: studio strobe through one large softbox at the upper left (about 45 degrees above, 35 degrees left of the camera), a small cool-blue strip light as a rim light from behind on the right, very low fill, deep falloff.
MATERIALS (true material response): satin brushed aluminum with anisotropic highlights along the grain; anodized graphite-black metal; matte black plastic; translucent aqua polymer for optical fiber (#5FD0C8); cable jackets in vivid safety orange (#FF6A2B) with a soft sheen; gold-plated contacts with specular glints.
PALETTE: neutral graphite, black and silver, with only two accent colors, orange #FF6A2B and aqua #5FD0C8. No other saturated colors, except tiny status LEDs (green and amber).
FORBIDDEN: no text, no letters, no numbers, no logos, no brand names, no watermarks (labels are blank and unprinted). No people unless the prompt asks for hands.
BACKGROUND: a seamless uniform mid-gray (#808080) paper backdrop, lit so evenly that it renders as flat gray across the whole canvas: no gradient, no visible floor line, no cast shadow on the backdrop, no reflection, no vignette. Do NOT make the background transparent and do NOT draw a checkerboard.`,
  scene: `STYLE BIBLE (REAL PHOTOGRAPH OF A SCENE). ${PHOTO}
CAMERA: full-frame mirrorless camera, prime lens (24mm to 50mm as the scene needs), f/1.8 to f/4 where depth of field is shallow, natural film-like grain, low-key exposure, slight natural lens vignetting only at the extreme corners.
LIGHT AND GRADE: dark, low-key grade; the light comes from real sources in the scene (warm amber practical lights #FFB561, cool blue ambient from LEDs and equipment); graphite and black base with exactly two saturated accents, orange #FF6A2B and aqua #5FD0C8.
FORBIDDEN: no readable text, no letters, no numbers on signs or screens (screens show only abstract glows), no logos, no brand names, no watermarks, no recognizable faces (people appear only as silhouettes, from behind or cropped).
FRAMING: a full scene filling the whole canvas to all edges, no transparency, no borders.`,
  overlay: `STYLE BIBLE (REAL PHOTOGRAPH OF LIGHT). This is a real long-exposure or real-optics photograph of a light phenomenon captured against a pure black space, to be blended onto other images with a screen/add blend mode. ${PHOTO}
BACKGROUND: PURE BLACK (#000000) filling the whole canvas including the corners; the content consists ONLY of light: glows, streaks, particles, haze, exactly as a real camera would capture them. No solid objects, no surfaces, no ground, no horizon, no text.
COLORS: warm orange #FF6A2B, amber #FFB561, aqua #5FD0C8 and soft white only. Smooth natural falloff to pure black toward the edges (never a visible edge or frame).`,
  line: `STYLE BIBLE (REAL PHOTOGRAPH OF A PRINTED DRAWING). ${PHOTO}
SUBJECT: an overhead photograph of a real technical drawing printed in thin white ink on matte black paper lying flat on a dark desk, with visible paper fibers and a very slight ink texture, lit by a soft light from the upper left, and ONE hand-drawn orange (#FF6A2B) marker line over the drawing that traces the cable route. The paper fills the whole frame, edges not visible.
DRAWING STYLE: isometric projection (30 degrees), uniform thin lines, no shading, no fills; dashed construction lines in dim gray allowed.
FORBIDDEN: no text, no numbers, no dimensions, no labels, no title block, no logos.`,
  none: "",
};
export const CANVAS = {
  wide: "Canvas: wide landscape 3:2.",
  tall: "Canvas: tall portrait 2:3.",
  square: "Canvas: square 1:1.",
};
export const SIZE = { wide: "1536x1024", tall: "1024x1536", square: "1024x1024" };

const fill = (s, vars) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : `{{${k}}}`));
const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

// Referencias por asset: "r:" = assets-gpt/refs/, "o:" = otro asset ya generado (por id). Se adjuntan en este orden.
const WORK = ["lid", "board", "plug", "pairs"];
export const REFS = {
  "000": ["r:lid", "r:board", "r:plug", "r:pairs"],
  "101": ["o:000", "r:tray", "r:board", "r:lid"],
  "102-1": ["r:tray", "r:lid"], "102-2": ["o:102-1"], "102-3": ["o:102-2"], "102-4": ["o:102-3"], "102-5": ["o:102-4"],
  "103-1": ["r:plug"], "103-2": ["o:103-1"], "103-3": ["o:103-2"], "103-4": ["o:103-3"], "103-5": ["o:103-4"], "103-6": ["o:103-5"], "103-7": ["o:103-6"], "103-8": ["o:103-7"],
  "104": ["o:000", "r:plug", "r:pairs"], "105": ["r:pairs"], "106": ["o:000"],
  "201": ["r:REF-A2-sheet1"], "202": ["r:REF-A2-sheet2"], "203": ["r:field-certification", "r:patch-install"],
  "301": ["r:model"], "302": ["o:301"], "303": ["r:altamar"], "304": ["r:brisas"],
  "305": ["r:model", "r:altamar", "r:brisas"], "306-school": ["r:model", "r:altamar", "r:brisas"], "306-warehouse": ["r:model", "r:altamar", "r:brisas"],
  "401": ["r:model"], "402": ["o:401"], "403": ["o:402"], "404": ["o:403"], "405": ["o:404", "o:203"], "406": ["o:405", "r:plug"],
  "407": ["o:406", "r:pairs"], "408": ["o:407"], "409": ["o:408", "o:104"], "410": ["o:409"], "411": ["o:401"],
  "501": ["o:000", "r:plug"], "502": ["o:000", "o:501"], "503-design": ["r:field-certification", "r:patch-install"], "503-install": ["r:field-certification", "r:patch-install"], "503-handover": ["r:field-certification", "r:patch-install"], "504": ["r:patch-install"],
  "607": ["r:field-certification"], "608": ["r:field-certification"], "609": ["r:field-certification"], "610": ["r:field-certification"], "611": ["r:field-certification"],
  "801": ["r:dante-a1"], "802": ["r:pairs"], "803": ["r:plug"],
  "1001": ["r:field-certification"], "1002": ["r:field-certification"], "1003": ["r:field-certification"],
};
void WORK;

export function expand() {
  const items = [];
  for (const a of ASSETS) {
    for (const v of a.repeat ?? [{}]) {
      const id = a.repeat ? `${a.id}-${v.v}` : a.id;
      const file = fill(a.file, v);
      const body = fill(a.body, v);
      items.push({
        id, pack: a.pack, tier: a.tier, title: a.title + (a.repeat ? ` (${v.v})` : ""), bible: a.bible, canvas: a.canvas,
        file, dir: PACK_DIR[a.pack], out: `${PACK_DIR[a.pack]}/${file}`, refs: REFS[id] ?? [],
        attach: a.attach, uses: a.uses, fix: a.fix, body,
        paste: [BIBLE[a.bible], body, CANVAS[a.canvas]].filter(Boolean).join("\n\n"),
        slug: slug(a.title),
      });
    }
  }
  return items;
}
