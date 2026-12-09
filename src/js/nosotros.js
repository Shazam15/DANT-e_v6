import "../styles/ve/nosotros.css.ts";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createPairs } from "./pairs-art.js";

gsap.registerPlugin(ScrollTrigger);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const root = document.querySelector(".pairs");
const art = createPairs(root.querySelector(".pairs-canvas"));
const items = [...root.querySelectorAll(".pairs-people li")];
const end = root.querySelector(".pairs-end");
const header = document.querySelector("dt-header");
root.classList.add("is-pinned");

// Entrada: los cuatro busts se dibujan solos, uno tras otro, en cuanto la sección aparece.
const intro = { v: 0 };
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  gsap.to(intro, { v: 1, duration: 3.2, ease: "power1.inOut", onUpdate() { for (let i = 0; i < 4; i++) art.state.draw[i] = clamp(intro.v * 1.7 - i * .3); } });
}, { threshold: .1 }).observe(root.querySelector(".pairs-canvas"));

// El scroll elige a quién se destaca y, al final, funde los cuatro pares en un solo cable.
ScrollTrigger.create({
  trigger: root, pin: root.querySelector(".pairs-pin"), scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
  start: () => `top top+=${header.offsetHeight}`,
  end: () => `+=${innerHeight * 5.5}`,
  onUpdate({ progress: p }) {
    const active = p < .08 ? -1 : p < .78 ? Math.min(3, Math.floor((p - .08) / .175)) : -1;
    art.state.active = active;
    art.state.morph = clamp((p - .8) / .14);
    items.forEach((li, k) => li.classList.toggle("on", k === active));
    end.classList.toggle("on", p > .92);
  },
});
addEventListener("load", () => ScrollTrigger.refresh());
