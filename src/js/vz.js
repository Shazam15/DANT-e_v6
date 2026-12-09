import data from "./vz-bands.json";
import offA from "../assets/cut/vz-b1-off.webp"; import onA from "../assets/cut/vz-b1.webp";
import offB from "../assets/cut/vz-b2-off.webp"; import onB from "../assets/cut/vz-b2.webp";
import offC from "../assets/cut/vz-b3-off.webp"; import onC from "../assets/cut/vz-b3.webp";
import offD from "../assets/cut/vz-b4-off.webp"; import onD from "../assets/cut/vz-b4.webp";
import offE from "../assets/cut/vz-b5-off.webp"; import onE from "../assets/cut/vz-b5.webp";

// Versalles en despiece (foto de la maqueta cortada en 5 bandas: techo, nivel 2, nivel 1, planta baja, base).
// Cada banda tiene una versión apagada y otra encendida; "on" las cruza. Misma API que building.js.
const IMG = [[offA, onA], [offB, onB], [offC, onC], [offD, onD], [offE, onE]];
const GROUPS = [[3, 4], [2], [1, 0]]; // planta baja (+ base), nivel 1, nivel 2 (+ techo)

export function buildVz(root) {
  const { w, h, bands } = data;
  root.classList.add("vz");
  root.style.setProperty("--ratio", `${w} / ${h}`);
  root.innerHTML = bands.map((b, i) => `
    <div class="vz-b" data-b="${i}" style="left:${b.x / w * 100}%;top:${b.y / h * 100}%;width:${b.w / w * 100}%;height:${b.h / h * 100}%;--i:${i - 2}">
      <img class="vz-off" src="${IMG[i][0]}" alt="" fetchpriority="low"><img class="vz-on" src="${IMG[i][1]}" alt="" fetchpriority="low">
    </div>`).join("") + `
    <svg class="vz-net" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <path class="vz-riser" d="M150 1090V90" pathLength="1" />
      <path class="vz-dock" d="M0 1110C70 1110 120 1100 150 1090" pathLength="1" />
    </svg>`;
  const el = [...root.querySelectorAll(".vz-b")];
  const floors = GROUPS.map(g => ({ classList: { toggle: (c, on) => g.forEach(i => el[i].classList.toggle(c, on)) } }));
  return {
    floors, nodes: [], bands: el,
    slot: { x: 14, y: 90 },
    riser: root.querySelector(".vz-riser"), dock: root.querySelector(".vz-dock"),
  };
}
