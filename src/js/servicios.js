import { initLit } from "./lit.js";

document.querySelectorAll(".lit").forEach(el => initLit(el));
addEventListener("load", () => import("gsap/ScrollTrigger").then(m => m.ScrollTrigger.refresh()));

// Un switch por dentro: órbita (23 cuadros con flujo óptico) -> el chasis se abre -> seis piezas con línea guía.
{
  const root = document.getElementById("equipo-vivo");
  if (root) {
    const seq = [...root.querySelectorAll(".orb-seq img")], open = root.querySelector(".orb-open");
    const parts = [...root.querySelectorAll(".orb-part")], lines = [...root.querySelectorAll(".orb-lines line")], items = [...root.querySelectorAll(".orbit-parts li")];
    const c = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v);
    let shown = 0;
    const update = () => {
      const r = root.getBoundingClientRect(), p = c(-r.top / (r.height - innerHeight));
      const k = Math.round(c(p / .38) * (seq.length - 1));
      if (k !== shown) { seq[shown].style.visibility = "hidden"; seq[k].style.visibility = "visible"; shown = k; }
      const o = ease(c((p - .38) / .08));
      root.querySelector(".orb-seq").style.opacity = 1 - o; open.style.opacity = o;
      open.style.setProperty("--ex", ease(c((p - .46) / .12)).toFixed(3));
      let cur = -1;
      parts.forEach((el, i) => {
        const t = ease(c((p - (.58 + i * .065)) / .05)), x = +el.dataset.x, y = +el.dataset.y;
        el.style.opacity = t; el.style.left = x + (50 - x) * (1 - t) + "%"; el.style.top = y + (52 - y) * (1 - t) + "%"; el.style.scale = .55 + .45 * t;
        lines[i].style.opacity = (.8 * t).toFixed(3);
        if (t > .2) cur = i;
      });
      items.forEach((li, i) => li.classList.toggle("on", i === cur));
      root.dataset.phase = p < .4 ? 0 : p < .58 ? 1 : 2;
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  }
}
