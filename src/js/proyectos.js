import { initLit } from "./lit.js";
import { buildVz } from "./vz.js";

const vz = buildVz(document.querySelector("[data-bld]"));
const { floors } = vz;
document.querySelector("[data-bld]").style.setProperty("--sep", 1);
const show = i => {
  floors.forEach((f, k) => f.classList.toggle("on", k === i));
  document.querySelectorAll(".bld .node").forEach((n, k) => n.classList.toggle("on", k === i));
};
show(0);
document.querySelectorAll(".lit").forEach(root => initLit(root, show));
addEventListener("load", () => import("gsap/ScrollTrigger").then(m => m.ScrollTrigger.refresh()));

// Tipos de edificio: pestañas accesibles (flechas, Home, End)
document.querySelectorAll(".types-tabs").forEach(list => {
  const tabs = [...list.querySelectorAll("[role=tab]")];
  const pick = i => tabs.forEach((t, k) => {
    t.setAttribute("aria-selected", String(k === i));
    t.tabIndex = k === i ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = k !== i;
  });
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(i));
    t.addEventListener("keydown", e => {
      const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const k = (n + tabs.length) % tabs.length;
      pick(k); tabs[k].focus();
    });
  });
});
