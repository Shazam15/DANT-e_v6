// Versalles en isométrico: tres niveles flotando, iluminación de 3 tonos (100/75/50 %), montante de fibra y cobre por pasillo.
const S = 40, C = Math.cos(Math.PI / 6), OX = 330, OY = 366;
const L = 10, W = 3.6, GAP = 3.3;
const P = (x, y, z) => [OX + (x - y) * C * S, OY + (x + y) * .5 * S - z * S];
const pts = a => a.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ");

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.min(255, Math.round(v * k)));
  return `rgb(${c})`;
}
// Caja con tres tonos: techo 100 %, cara frontal-izquierda 75 %, frontal-derecha 50 %.
function box(x, y, z, dx, dy, dz, base, cls = "") {
  const top = [P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)];
  const left = [P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)];
  const right = [P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x + dx, y, z + dz)];
  return `<g class="${cls}"><polygon points="${pts(left)}" fill="${shade(base, .75)}"/><polygon points="${pts(right)}" fill="${shade(base, .5)}"/><polygon class="top" points="${pts(top)}" fill="${shade(base, 1)}"/></g>`;
}
const line = (a, b, cls) => { const [x1, y1] = P(...a), [x2, y2] = P(...b); return `<path class="${cls}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`; };

export function buildBuilding(root, floors = 3) {
  const out = [];
  const top = (floors - 1) * GAP;
  // Montante de fibra (atrás de los niveles)
  const rx = -.9, ry = W / 2 - .2;
  out.push(box(rx, ry, -1.2, .4, .4, top + 2.6, "#5fd0c8", "riser"));
  for (let f = 0; f < floors; f++) {
    const z = f * GAP; // planta baja abajo
    let g = `<g class="floor" data-f="${f}" style="--z:${z}">`;
    g += box(0, 0, z, L, W, .22, "#dfe3e6", "slab");
    // pasillo
    g += `<polygon class="aisle" points="${pts([P(.2, 1.15, z + .23), P(L - .2, 1.15, z + .23), P(L - .2, W - 1.15, z + .23), P(.2, W - 1.15, z + .23)])}"/>`;
    // cobre: tronco por el pasillo + ramales a cada local
    const cy = W / 2;
    g += line([-.4, cy, z + .25], [L - .2, cy, z + .25], "run");
    for (let i = 0; i < 9; i++) { const x = .55 + i * 1.04; g += line([x, cy, z + .25], [x, 1.15, z + .25], "run branch") + line([x, cy, z + .25], [x, W - 1.15, z + .25], "run branch"); }
    // acometida desde el montante
    g += line([rx + .2, cy, z + .25], [-.4, cy, z + .25], "tap");
    // locales: dos hileras
    for (const row of [0, 1]) for (let i = 0; i < 9; i++) {
      const x = .15 + i * 1.04, y = row ? W - 1.1 : 0;
      g += box(x, y, z + .22, .9, 1.1, .34, "#a9afb5", "shop");
    }
    g += box(rx - .55, W / 2 - .45, z, .6, .9, 1.0, "#2b3036", "idf");
    out.push(g + "</g>");
  }
  // Tomas de fibra por nivel (frente del montante)
  for (let f = 0; f < floors; f++) { const z = f * GAP + .3; const [x, y] = P(rx + .2, ry + .2, z); out.push(`<circle class="node" data-f="${f}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`); }
  const vb = "170 30 600 650";
  const slot = P(-3.2, W / 2 + 1.1, 0), base = P(rx + .2, ry + .2, -.4), toPct = ([x, y]) => [(x - 170) / 600 * 100, (y - 30) / 650 * 100];
  out.push(`<path class="dock-cable" d="M${slot[0].toFixed(1)} ${slot[1].toFixed(1)}C${(slot[0] + 40).toFixed(1)} ${(slot[1] + 30).toFixed(1)} ${(base[0] - 40).toFixed(1)} ${(base[1] + 30).toFixed(1)} ${base[0].toFixed(1)} ${base[1].toFixed(1)}" pathLength="1"/>`);
  root.innerHTML = `<svg class="bld" viewBox="${vb}" role="img" aria-label="Versalles en isométrico: tres niveles conectados por un montante de fibra" data-es-aria-label="Versalles en isométrico: tres niveles conectados por un montante de fibra" data-en-aria-label="Versalles in isometric view: three floors joined by a fiber riser">
    <defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <ellipse class="ground" cx="440" cy="655" rx="330" ry="34"/>${out.join("")}</svg>`;
  const [sx, sy] = toPct(slot);
  return { floors: [...root.querySelectorAll(".floor")], slot: { x: sx, y: sy }, riser: root.querySelector(".riser"), dock: root.querySelector(".dock-cable"), nodes: [...root.querySelectorAll(".node")] };
}
