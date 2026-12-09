// "Cuatro pares": cada persona es un busto dibujado con un par trenzado (dos hilos que giran uno alrededor del otro).
// Al final los cuatro pares se desenrollan y se funden en un solo cable. Canvas 2D con mezcla aditiva.
const TAU = Math.PI * 2;
const M = 340; // puntos por hilo
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);

// Busto parametrizado: hombros, cuello y cabeza con una variación de volumen (peinado) por persona.
function bustPoints({ head = .28, shoulder = .55, hair = () => 1 }) {
  const raw = [];
  const bez = (a, b, c, d, n) => { for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; raw.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } };
  const cy = -.26 - head * .85, alpha = Math.asin(.85), neck = head * Math.cos(alpha);
  bez([-shoulder - .06, .56], [-shoulder - .06, .26], [-shoulder, .02], [-shoulder * .7, -.08], 24);
  bez([-shoulder * .7, -.08], [-neck - .3, -.14], [-neck - .02, -.2], [-neck, -.26], 24);
  const a0 = Math.PI - alpha, a1 = TAU + alpha;
  for (let i = 1; i <= 90; i++) { const th = lerp(a0, a1, i / 90); const r = head * hair(th); raw.push([r * Math.cos(th), cy + r * Math.sin(th)]); }
  bez([neck, -.26], [neck + .02, -.2], [neck + .3, -.14], [shoulder * .7, -.08], 24);
  bez([shoulder * .7, -.08], [shoulder, .02], [shoulder + .06, .26], [shoulder + .06, .56], 24);
  // remuestreo por longitud de arco
  const len = [0];
  for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const out = [];
  for (let k = 0, j = 1; k < M; k++) {
    const target = (len[len.length - 1] * k) / (M - 1);
    while (j < raw.length - 1 && len[j] < target) j++;
    const t = (target - len[j - 1]) / Math.max(1e-6, len[j] - len[j - 1]);
    out.push([lerp(raw[j - 1][0], raw[j][0], t), lerp(raw[j - 1][1], raw[j][1], t)]);
  }
  return out;
}

const PEOPLE = [
  { color: [255, 106, 43], head: .27, shoulder: .56, hair: th => 1 + .22 * Math.exp(-(((th - 1.5 * Math.PI) / .26) ** 2)) },   // moño
  { color: [95, 208, 140], head: .29, shoulder: .6, hair: () => 1 },                                                            // pelo corto
  { color: [96, 168, 255], head: .26, shoulder: .5, hair: th => 1 + .07 * Math.sin(th * 9) },                                   // rizos
  { color: [214, 160, 110], head: .3, shoulder: .58, hair: th => 1 + .12 * Math.exp(-(((th - 1.5 * Math.PI) / .9) ** 2)) },     // gorra
];

export function createPairs(canvas) {
  const ctx = canvas.getContext("2d");
  const shapes = PEOPLE.map(p => bustPoints(p));
  const pointer = { x: -999, y: -999 };
  const state = { draw: [0, 0, 0, 0], active: -1, morph: 0 };
  const cur = { draw: [0, 0, 0, 0], active: [.5, .5, .5, .5], morph: 0 };
  let W = 0, H = 0, dpr = 1, raf = 0, running = false, t0 = performance.now(), lost = 0, last = t0;

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  }

  function layout(i) {
    const wide = W / Math.max(H, 1) > 1.1;
    if (wide) { // el texto vive a la izquierda; los cuatro bustos ocupan el resto
      const x0 = W * .33, cw = (W * .66) / 4;
      return { cx: x0 + cw * (i + .5), cy: H * .5, S: Math.min(cw * .6, H * .44) };
    }
    const cw = W / 2, ch = (H * .6) / 2;
    return { cx: cw * (i % 2 + .5), cy: H * .08 + ch * (Math.floor(i / 2) + .5), S: Math.min(cw * .62, ch * .62) };
  }

  // Posición final de cada hilo cuando los pares forman un único cable trenzado
  function cablePoint(pair, s, time) {
    const wide = W / Math.max(H, 1) > 1.1;
    const x = lerp(wide ? W * .3 : W * .06, W * .98, s);
    const y = (wide ? H * .5 : H * .74) + Math.sin(TAU * pair / 4 + s * 14 - time * 1.4) * H * .035;
    return [x, y];
  }

  function frame(now) {
    if (document.documentElement.dataset.motion === "off") lost += now - last;
    last = now;
    const time = (now - t0 - lost) / 1000;
    // suavizado hacia el estado objetivo
    for (let i = 0; i < 4; i++) {
      cur.draw[i] += (state.draw[i] - cur.draw[i]) * .08;
      const target = state.active < 0 ? .75 : state.active === i ? 1 : .22;
      cur.active[i] += (target - cur.active[i]) * .1;
    }
    cur.morph += (state.morph - cur.morph) * .06;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const m = ease(clamp(cur.morph));

    for (let p = 0; p < 4; p++) {
      const { cx, cy, S } = layout(p);
      const vis = Math.floor(clamp(cur.draw[p]) * (M - 1));
      if (vis < 2) continue;
      const [r, g, b] = PEOPLE[p].color;
      const a = cur.active[p];
      // trayectoria base (busto → cable)
      const pts = new Array(vis);
      for (let i = 0; i < vis; i++) {
        const [sx, sy] = shapes[p][i];
        let x = cx + sx * S, y = cy + sy * S;
        if (m > 0) { const [tx, ty] = cablePoint(p, i / (M - 1), time); x = lerp(x, tx, m); y = lerp(y, ty, m); }
        const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy);
        if (d < 90 && d > 0) { const f = (1 - d / 90) ** 2 * 18; x += (dx / d) * f; y += (dy / d) * f; }
        pts[i] = [x, y];
      }
      const amp = lerp(S * .035, S * .03, m) + 2.2;
      const spin = (state.active === p ? 4.2 : 1.6) * (1 + m);
      for (const pass of [0, 1]) { // 0 = hilo trasero, 1 = hilo delantero
        for (let i = 1; i < vis; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
          const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1;
          for (let strand = 0; strand < 2; strand++) {
            const ph = i * .21 - time * spin + strand * Math.PI;
            const z = Math.cos(ph);
            if ((z >= 0 ? 1 : 0) !== pass) continue;
            const o = Math.sin(ph) * amp;
            const ox = (nx / nl) * o, oy = (ny / nl) * o;
            const white = strand === 1;
            const k = (pass ? 1 : .42) * (.35 + .65 * a) * (.65 + .35 * Math.abs(z));
            const col = white ? `rgba(${lerp(r, 238, .62) | 0},${lerp(g, 240, .62) | 0},${lerp(b, 244, .62) | 0},` : `rgba(${r},${g},${b},`;
            const w = (pass ? 2.6 : 1.7) * (1 + .5 * a) * (.75 + .25 * z);
            ctx.strokeStyle = col + (.16 * k) + ")"; ctx.lineWidth = w * 3.4;
            ctx.beginPath(); ctx.moveTo(x0 + ox, y0 + oy); ctx.lineTo(x1 + ox, y1 + oy); ctx.stroke();
            ctx.strokeStyle = col + (.95 * k) + ")"; ctx.lineWidth = w;
            ctx.beginPath(); ctx.moveTo(x0 + ox, y0 + oy); ctx.lineTo(x1 + ox, y1 + oy); ctx.stroke();
          }
        }
      }
    }
    ctx.globalCompositeOperation = "source-over";
    if (running) raf = requestAnimationFrame(frame);
  }

  const onMove = e => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
  const onLeave = () => { pointer.x = pointer.y = -999; };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  new ResizeObserver(resize).observe(canvas);
  resize();

  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(frame); }
    else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
  });
  io.observe(canvas);

  return { state };
}
