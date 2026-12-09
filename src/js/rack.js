// Rack armado por código: equipos (SVG rasterizado + realismo CV), cables con volumen y pulsos de luz.
// Los estilos de lo que genera este módulo son de Griffel (CSS atómico en tiempo de ejecución); los valores por elemento van en variables CSS.
import { makeStyles, createDOMRenderer } from "@griffel/core";
import m from "./rack-manifest.json";
import frame from "../assets/rack/frame.webp";
import jacket from "../assets/photo/jacket.webp";
import fiber from "../assets/rack/fiber.webp";
import patch from "../assets/rack/patch.webp";
import manager from "../assets/rack/manager.webp";
import blank from "../assets/rack/blank.webp";
import sw from "../assets/rack/switch.webp";
import server from "../assets/rack/server.webp";
import ups from "../assets/rack/ups.webp";

const IMG = { fiber, patch, manager, blank, switch: sw, server, ups };
const ORDER = ["fiber", "patch", "manager", "switch", "patch", "manager", "switch", "blank", "server", "ups"];
const { w: FW, h: FH, offsetX: OX, offsetY: OY, u: U } = m.frame;
const pct = (v, total) => `${(v / total) * 100}%`;

const renderer = createDOMRenderer(document);
const styles = makeStyles({
  frame: { position: "absolute", left: 0, top: 0, width: "100%", display: "block" },
  dev: { position: "absolute", display: "block", height: "auto", willChange: "transform, opacity", filter: "drop-shadow(0 .5cqw .8cqw rgba(0,0,0,.55))" },
  led: {
    position: "absolute", width: ".9cqw", aspectRatio: "1", borderRadius: "50%", translate: "-50% -50%",
    backgroundColor: "var(--c)", boxShadow: "0 0 .9cqw var(--c)",
    animationName: { "0%, 62%": { opacity: 1 }, "64%, 72%": { opacity: 0.15 }, "74%, 100%": { opacity: 1 } },
    animationDuration: "1.9s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: "var(--d)",
  },
  cords: { position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" },
  pulse: {
    offsetDistance: "0%", offsetRotate: "0deg", opacity: 0,
    animationName: { to: { offsetDistance: "100%" } }, animationDuration: "2.6s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "var(--d)",
    filter: "drop-shadow(0 0 5px #fff) drop-shadow(0 0 10px currentColor)",
  },
});
const cls = styles({ dir: "ltr", renderer });

// Capas de un cable: sombra, cuerpo y brillo, para que se lea como un tubo y no como una línea.
export const cable = (d, body, edge, extra = "") => `<g class="cord ${extra}" fill="none" stroke-linecap="round">
  <path class="c-shadow" d="${d}" stroke="#000" stroke-opacity=".55" stroke-width="13" transform="translate(5 8)"/>
  <path class="c-edge" d="${d}" stroke="${edge}" stroke-width="9.5"/>
  <path class="c-body" d="${d}" stroke="${body}" stroke-width="7"/>
  <path class="c-tex" d="${d}" stroke="url(#rk-jacket)" stroke-width="7" opacity=".85" style="mix-blend-mode:soft-light"/>
  <path class="c-hi" d="${d}" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" transform="translate(-1.6 -1.6)"/></g>`;

export function buildRack(root) {
  const slots = [];
  let cum = 0;
  for (const id of ORDER) { slots.push({ id, y: OY + cum * U, u: m[id].u }); cum += m[id].u; }
  const at = (idx, x, y) => [OX + x, slots[idx].y + y];

  const cords = [];
  const link = (a, b, body, edge, bulge = 70, side = 0) => {
    const [x1, y1] = a, [x2, y2] = b;
    cords.push({ d: `M${x1} ${y1} C${x1 + side} ${y1 - bulge}, ${x2 + side} ${y2 + bulge}, ${x2} ${y2}`, body, edge });
  };
  [[2, 3], [7, 8], [12, 13], [17, 18]].forEach(([i, j]) => link(at(3, m.switch.ports[i], 16), at(1, m.patch.ports[j], 52), "#ff6a2b", "#b8400f", 60));
  [[4, 5], [9, 10], [14, 15]].forEach(([i, j]) => link(at(6, m.switch.ports[i], 16), at(4, m.patch.ports[j], 52), "#ff8a3d", "#c24d12", 60));
  link(at(3, m.switch.sfp[0] + 30, 18), at(0, m.fiber.ports[9], 64), "#5fd0c8", "#237a73", 150, 60);
  link(at(3, m.switch.sfp[1] + 30, 18), at(0, m.fiber.ports[10], 64), "#7fe3da", "#2a8a82", 150, 90);

  const devs = slots.map((s, i) => `<img class="rk-dev ${cls.dev}" data-i="${i}" src="${IMG[s.id]}" alt="" style="left:${pct(OX, FW)};top:${pct(s.y, FH)};width:${pct(1000, FW)}">`).join("");
  const leds = [];
  slots.forEach(s => (m[s.id].leds || []).forEach((l, k) => { if (k % 2 === 0) leds.push(`<i class="rk-led ${cls.led}" style="left:${pct(OX + l.x, FW)};top:${pct(s.y + l.y, FH)};--c:${l.c};--d:${(k * .37 % 2).toFixed(2)}s"></i>`); }));

  root.innerHTML = `<img class="rk-frame ${cls.frame}" src="${frame}" alt="">${devs}${leds.join("")}
    <svg class="rk-cords ${cls.cords}" viewBox="0 0 ${FW} ${FH}" preserveAspectRatio="none"><defs><pattern id="rk-jacket" patternUnits="userSpaceOnUse" width="90" height="90"><image href="${jacket}" width="90" height="90"/></pattern></defs>${cords.map(c => cable(c.d, c.body, c.edge, "rk-cord")).join("")}
      ${cords.map((c, i) => `<circle class="rk-pulse ${cls.pulse}" r="5.5" style="offset-path:path('${c.d}');--d:${(i * .45).toFixed(2)}s;color:${c.body}" fill="${c.body}"/>`).join("")}</svg>`;
  return {
    frame: root.querySelector(".rk-frame"),
    devs: [...root.querySelectorAll(".rk-dev")],
    cords: [...root.querySelectorAll(".rk-cord")],
    leds: [...root.querySelectorAll(".rk-led")],
    pulses: [...root.querySelectorAll(".rk-pulse")],
  };
}
