import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initLit } from "./lit.js";
import { buildRack } from "./rack.js";
import { buildVz } from "./vz.js";
import { initJourney } from "./journey.js";

const tour = document.getElementById("tour");
gsap.registerPlugin(ScrollTrigger);

const pin = tour.querySelector(".tour-pin");
const [s0, s1, s2, s3] = tour.querySelectorAll(".scene");
const buttons = [...tour.querySelectorAll("[data-go]")];
const rail = tour.querySelector(".rail");
const sw = tour.querySelector(".media--switch");
const header = document.querySelector("dt-header");
tour.classList.add("is-pinned");
tour.querySelectorAll("img[loading=lazy]").forEach(img => { img.loading = "eager"; });

// ---- Piezas dibujadas por código ----
const world = tour.querySelector(".world");
const rackEl = tour.querySelector(".rack-stage");
const homeEl = tour.querySelector(".rack-home");
const slotEl = tour.querySelector(".rack-slot");
const isoWrap = tour.querySelector(".iso-wrap");
const rk = buildRack(rackEl);
const iso = buildVz(tour.querySelector("[data-iso]"));
isoWrap.style.aspectRatio = "996 / 1229";
slotEl.style.left = iso.slot.x + "%";
slotEl.style.top = iso.slot.y + "%";

// Cada trazo se dibuja con stroke-dashoffset: arranca oculto y el scroll lo revela.
const len = p => p.getTotalLength();
const hide = paths => paths.forEach(p => { p.style.strokeDasharray = len(p); p.style.strokeDashoffset = len(p); });
const rkPaths = rk.cords.map(c => [...c.querySelectorAll("path")]);
rkPaths.forEach(hide);
iso.dock.style.strokeDasharray = 1; iso.dock.style.strokeDashoffset = 1;
iso.riser.style.strokeDasharray = 1; iso.riser.style.strokeDashoffset = 1;
gsap.set(rk.pulses, { opacity: 0 });

// El rack grande viaja hasta su lugar en la planta baja del edificio (posición, escala y centro medidos en cada refresco).
const dock = () => {
  const a = homeEl.getBoundingClientRect(), b = slotEl.getBoundingClientRect();
  return { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), s: b.width / a.width };
};

// ---- Línea de tiempo ----
const TOTAL = 6.4;
const rest = [0.9, 3.1, 5.0, 6.3];
const bounds = [0, 1.65, 3.55, 5.55, TOTAL];
const LIT = [4.5, 4.95, 5.4]; // instantes en que se enciende cada nivel

const tl = gsap.timeline({ defaults: { ease: "none" } });
const copyIn = (scene, at) => tl.fromTo(scene.querySelectorAll(".copy > *"), { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .06, ease: "power2.out" }, at);
const draw = (paths, at, dur = .5) => paths.forEach(p => tl.fromTo(p, { strokeDashoffset: len(p) }, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" }, at));

// 0 · el switch se abre
tl.fromTo(sw, { "--ex": 0 }, { "--ex": 1, duration: 1, ease: "power2.inOut" }, 0);

// 1 · el rack se arma: los equipos entran uno a uno desde los lados, luego se tienden los cables
tl.to(sw, { scale: .86, duration: .6, ease: "power2.in" }, 1.3)
  .to(s0, { autoAlpha: 0, duration: .45 }, 1.45)
  .to(s1, { autoAlpha: 1, duration: .3 }, 1.6)
  .to(world, { opacity: 1, duration: .4 }, 1.55)
  .fromTo(rk.frame, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5, ease: "power2.out" }, 1.6);
rk.leds.forEach(l => tl.fromTo(l, { scale: 0 }, { scale: 1, duration: .15, ease: "back.out(3)" }, 2.45));
rk.devs.forEach((_, k) => {
  const dev = rk.devs[rk.devs.length - 1 - k];
  tl.fromTo(dev, { xPercent: k % 2 ? 38 : -38, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .34, ease: "back.out(1.3)" }, 1.75 + k * .055);
});
rkPaths.forEach((paths, i) => draw(paths, 2.55 + i * .06));
tl.to(rk.pulses, { opacity: 1, duration: .3, stagger: .08 }, 3.1);
copyIn(s1, 1.75);

// 2 · el rack viaja al edificio y se vuelve su cuarto técnico; la fibra sube y los niveles se encienden
tl.to(s1, { autoAlpha: 0, duration: .45 }, 3.45)
  .to(s2, { autoAlpha: 1, duration: .4 }, 3.7)
  .to(rackEl, { x: () => dock().x, y: () => dock().y, scale: () => dock().s, duration: .9, ease: "power3.inOut" }, 3.5)
  .to(isoWrap, { opacity: 1, duration: .6 }, 3.75)
  .fromTo(isoWrap, { scale: .94 }, { scale: 1, duration: .9, ease: "power2.out" }, 3.75)
  .to(iso.dock, { strokeDashoffset: 0, duration: .4 }, 4.15)
  .to(iso.riser, { strokeDashoffset: 0, duration: .7, ease: "power1.inOut" }, 4.3);
copyIn(s2, 3.85);

// 3 · Versalles: el texto cambia, el edificio queda
tl.to(s2.querySelector(".copy"), { autoAlpha: 0, duration: .4 }, 5.45)
  .to(s3, { autoAlpha: 1, duration: .3 }, 5.6);
copyIn(s3, 5.7);
tl.set({}, {}, TOTAL);

const st = ScrollTrigger.create({
  animation: tl, trigger: tour, pin, anticipatePin: 1, scrub: .6, invalidateOnRefresh: true,
  start: () => `top top+=${header.offsetHeight}`,
  end: () => `+=${innerHeight * 5.6}`,
  onUpdate({ progress }) {
    const t = progress * TOTAL;
    const i = bounds.findLastIndex((b, k) => k < 4 && t >= b);
    tour.dataset.scene = String(i);
    rail.style.setProperty("--p", progress.toFixed(3));
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    iso.floors.forEach((f, k) => f.classList.toggle("on", t >= LIT[k]));
    iso.nodes.forEach((n, k) => n.classList.toggle("on", t >= LIT[k]));
  },
});

const go = i => scrollTo({ top: st.start + (rest[i] / TOTAL) * (st.end - st.start), behavior: "smooth" });
buttons.forEach((b, i) => {
  b.addEventListener("click", () => go(i));
  b.addEventListener("keydown", e => {
    const next = { ArrowUp: (i + 3) % 4, ArrowDown: (i + 1) % 4, ArrowLeft: (i + 3) % 4, ArrowRight: (i + 1) % 4, Home: 0, End: 3 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons[next].focus({ preventScroll: true });
    go(next);
  });
});

initJourney(document.getElementById("viaje"));
document.querySelectorAll(".lit").forEach(el => initLit(el));
addEventListener("load", () => ScrollTrigger.refresh());
