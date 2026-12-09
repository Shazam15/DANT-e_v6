import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// "El viaje de la señal": cada fotograma hace zoom hacia su abertura y el siguiente sale de la suya.
// Aberturas en % (x y) medidas sobre cada imagen.
export const OPEN = [[50, 38], [49, 47], [50, 47], [50, 45], [49, 47], [50, 35], [50, 47], [50, 48], [43, 50], [50, 54], [53, 41]];
// Capas de luz por fotograma: s = rayos (602), m = partículas (603), f = fibra (604), d = datos (605)
const FX = { 1: "s", 2: "d", 3: "m", 6: "d", 7: "f", 8: "f", 9: "s", 10: "m" };

const VERT = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
// Zoom con profundidad: lo cercano crece más rápido que lo lejano (paralaje real al entrar), más deriva con el cursor.
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D c,d;uniform vec2 o,fit,par;uniform float s,a;
void main(){
  float z=texture2D(d,v).r;
  float se=1.+(s-1.)*(.55+.9*z);
  vec2 u=o+(v-o)/se;
  z=texture2D(d,u).r;
  u+=(z-.5)*par;
  u=(u-.5)*fit+.5;
  gl_FragColor=vec4(texture2D(c,u).rgb,a);
}`;

const load = el => new Promise(res => { if (el.complete && el.naturalWidth) res(el); else { el.addEventListener("load", () => res(el), { once: true }); el.addEventListener("error", () => res(null), { once: true }); } });

function makeGL(canvas, colors, depths) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const u = { c: U("c"), d: U("d"), o: U("o"), fit: U("fit"), par: U("par"), s: U("s"), a: U("a") };
  gl.uniform1i(u.c, 0); gl.uniform1i(u.d, 1);
  const tex = (img, unit) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const ct = colors.map(i => tex(i, 0)), dt = depths.map(i => tex(i, 1));
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const ia = colors[0].naturalWidth / colors[0].naturalHeight;
  return {
    resize() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5), w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const ca = w / h; this.fit = ca > ia ? [1, ia / ca] : [ca / ia, 1];
    },
    draw(st, px, py) {
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      st.forEach((f, i) => {
        if (f.autoAlpha < .003) return;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ct[i]);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, dt[i]);
        gl.uniform2f(u.o, OPEN[i][0] / 100, OPEN[i][1] / 100); gl.uniform2fv(u.fit, this.fit);
        gl.uniform2f(u.par, px * .018, py * .012); gl.uniform1f(u.s, f.scale); gl.uniform1f(u.a, Math.min(1, f.autoAlpha));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
    },
  };
}

export function initJourney(root) {
  const frames = [...root.querySelectorAll(".jr-frame")];
  const depthEls = [...root.querySelectorAll(".jr-depth")];
  const caps = [...root.querySelectorAll(".jr-cap li")];
  const canvas = root.querySelector(".jr-gl");
  const fx = { s: root.querySelector(".jr-fx-s"), m: root.querySelector(".jr-fx-m"), f: root.querySelector(".jr-fx-f"), d: root.querySelector(".jr-fx-d"), flare: root.querySelector(".jr-fx-flare") };
  const n = frames.length, Z = 5;
  frames.forEach((f, i) => { f.style.transformOrigin = `${OPEN[i][0]}% ${OPEN[i][1]}%`; });

  // Estado por fotograma: el cronograma anima estos objetos; luego se pintan en WebGL o en las <img>.
  const st = frames.map((_, i) => ({ scale: i ? Z : 1, autoAlpha: i ? 0 : 1 }));
  let glr = null, px = 0, py = 0, tx = 0, ty = 0, visible = false;
  const paintDom = () => frames.forEach((f, i) => { f.style.opacity = st[i].autoAlpha; f.style.visibility = st[i].autoAlpha > .003 ? "visible" : "hidden"; f.style.transform = `scale(${st[i].scale})`; });
  const paint = () => (glr ? glr.draw(st, px, py) : paintDom());
  paintDom();

  const wantGL = canvas && matchMedia("(min-width: 900px) and (pointer: fine)").matches;
  if (wantGL) {
    Promise.all([...frames, ...depthEls].map(load)).then(all => {
      if (all.includes(null)) return;
      glr = makeGL(canvas, all.slice(0, n), all.slice(n));
      if (!glr) return;
      root.classList.add("jr-webgl"); glr.resize(); paint();
      addEventListener("resize", () => { glr.resize(); paint(); });
    });
    root.addEventListener("pointermove", e => { const r = root.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
  }
  // deriva: cursor suavizado + respiración lenta; solo corre mientras la sección se ve
  let raf = 0;
  const loop = t => {
    px += (tx + Math.sin(t / 2600) * .35 - px) * .05; py += (ty + Math.cos(t / 3100) * .25 - py) * .05;
    if (glr) paint();
    raf = visible ? requestAnimationFrame(loop) : 0;
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(root);

  const tl = gsap.timeline({ defaults: { ease: "none" }, onUpdate: paint });
  st.forEach((f, i) => {
    if (i < n - 1) tl.to(f, { scale: Z, duration: .4, ease: "power3.in" }, i + .6).to(f, { autoAlpha: 0, duration: .25 }, i + .75);
    if (i > 0) tl.fromTo(f, { scale: Z, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .4, ease: "power3.out", immediateRender: false }, i - .4).to(f, { scale: 1.08, duration: .6 }, i);
    else tl.to(f, { scale: 1.08, duration: .6 }, 0);
  });
  tl.set({}, {}, n);

  const bump = (x, a, b) => (x > a && x < b ? Math.sin(Math.PI * (x - a) / (b - a)) : 0);
  ScrollTrigger.create({
    animation: tl, trigger: root, pin: root.querySelector(".jr-pin"), scrub: .6, anticipatePin: 1,
    invalidateOnRefresh: true, start: "top top", end: () => `+=${innerHeight * n * .55}`,
    onUpdate({ progress }) {
      const x = progress * n, k = Math.min(n - 1, Math.round(x - .2));
      caps.forEach((c, j) => c.classList.toggle("on", j === k));
      root.style.setProperty("--p", progress.toFixed(3));
      // luz: cada capa se enciende en sus fotogramas; el destello cubre el corte entre fotogramas
      for (const key of ["s", "m", "f", "d"]) if (fx[key]) fx[key].style.opacity = FX[k] === key ? 1 : 0;
      if (fx.flare) fx.flare.style.opacity = (.85 * bump(x % 1, .55, 1)).toFixed(3);
    },
  });
}
