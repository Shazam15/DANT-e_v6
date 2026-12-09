// Sección fija donde una lista se ilumina mientras cambia la imagen (patrón de terafab.x.com).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function initLit(root, onChange) {
  gsap.registerPlugin(ScrollTrigger);
  const items = [...root.querySelectorAll(".lit-list li")];
  const imgs = [...root.querySelectorAll(".lit-media img")];
  const header = document.querySelector("dt-header");
  let current = -1;
  const set = i => {
    if (i === current) return;
    current = i;
    items.forEach((li, k) => li.classList.toggle("on", k === i));
    imgs.forEach((im, k) => im.classList.toggle("on", k === i));
    onChange?.(i);
  };
  root.classList.add("is-pinned");
  set(0);
  const st = ScrollTrigger.create({
    trigger: root, pin: root.querySelector(".lit-pin"), anticipatePin: 1, invalidateOnRefresh: true,
    start: () => `top top+=${header.offsetHeight}`,
    end: () => `+=${innerHeight * items.length * .6}`,
    onUpdate: s => set(Math.min(items.length - 1, Math.floor(s.progress * items.length))),
  });
  items.forEach((li, k) => li.addEventListener("click", () =>
    scrollTo({ top: st.start + ((k + .5) / items.length) * (st.end - st.start), behavior: "smooth" })));
}
