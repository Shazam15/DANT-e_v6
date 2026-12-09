import "../styles/ve/theme.css.ts";
// Cromo compartido de todas las páginas: encabezado, pie e idioma.

import companyLogo from "../assets/dante-a1.webp";

export const LOGO = `<img class="brand-art" src="${companyLogo}" width="1086" height="320" alt="DANT-e Engineering">`;

const NAV = [
  ["/", "Inicio", "Home"],
  ["/servicios", "Servicios", "Services"],
  ["/proyectos", "Proyectos", "Projects"],
  ["/nosotros", "Nosotros", "About"],
  ["/cotizar", "Cotizar", "Quote"],
];

const t = (es, en) => `<span lang="es">${es}</span><span lang="en">${en}</span>`;

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};

export function setLang(lang) {
  document.documentElement.dataset.lang = lang;
  document.documentElement.lang = lang;
  store.set("lang", lang);
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.l === lang)));
  // Atributos traducibles: data-es-placeholder / data-en-placeholder, etc.
  for (const attr of ["placeholder", "aria-label", "title"]) {
    document.querySelectorAll(`[data-${lang}-${attr}]`).forEach((el) => el.setAttribute(attr, el.getAttribute(`data-${lang}-${attr}`)));
  }
  document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
}
export const lang = () => document.documentElement.dataset.lang || "es";

class Header extends HTMLElement {
  connectedCallback() {
    const here = location.pathname.replace(/\/$/, "") || "/";
    this.innerHTML = `
      <a class="skip key" href="#main">${t("Saltar al contenido", "Skip to content")}</a>
      <header class="hdr">
        <div class="wrap">
          <a class="brand" href="/">${LOGO}</a>
          <nav class="nav" id="nav" aria-label="Navegación principal" data-es-aria-label="Navegación principal" data-en-aria-label="Main navigation">
            ${NAV.map(([href, es, en]) => `<a href="${href}" ${href === here ? 'aria-current="page"' : ""}>${t(es, en)}</a>`).join("")}
          </nav>
          <div class="hdr-tools">
            <div class="lang" role="group" aria-label="Idioma / Language">
              <button type="button" data-l="es" aria-pressed="false" aria-label="ES Español">ES</button>
              <button type="button" data-l="en" aria-pressed="false" aria-label="EN English">EN</button>
            </div>
            <button type="button" class="key motion-btn" aria-pressed="false" data-es-aria-label="Pausar animaciones" data-en-aria-label="Pause animations" aria-label="Pausar animaciones"><span aria-hidden="true">❚❚</span></button>
            <a class="key key--signal header-quote" href="/cotizar">${t("Cotizar", "Get a quote")}</a>
            <button class="key menu-btn" type="button" aria-expanded="false" aria-controls="nav">${t("Menú", "Menu")}</button>
          </div>
        </div>
      </header>`;
    const hdr = this.querySelector(".hdr");
    const button = this.querySelector(".menu-btn");
    const setOpen = (open) => {
      hdr.classList.toggle("open", open);
      button.setAttribute("aria-expanded", String(open));
      if (open) this.querySelector(".nav a").focus();
    };
    button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
    hdr.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && hdr.classList.contains("open")) {
        setOpen(false);
        button.focus();
      }
    });
    hdr.addEventListener("focusout", (event) => {
      if (!hdr.contains(event.relatedTarget)) setOpen(false);
    });
    this.querySelectorAll(".nav a").forEach(link => link.addEventListener("click", () => setOpen(false)));
    matchMedia("(min-width: 901px)").addEventListener("change", () => setOpen(false));
    const mo = this.querySelector(".motion-btn");
    const setMotion = off => { document.documentElement.dataset.motion = off ? "off" : "on"; mo.setAttribute("aria-pressed", String(off)); mo.firstElementChild.textContent = off ? "▶" : "❚❚"; store.set("motion", off ? "off" : "on"); };
    setMotion(store.get("motion") === "off");
    mo.addEventListener("click", () => setMotion(mo.getAttribute("aria-pressed") !== "true"));
    this.querySelectorAll(".lang button").forEach(button => button.addEventListener("click", () => setLang(button.dataset.l)));
  }
}

class Footer extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="ftr">
        <div class="wrap">
          <div class="ftr-top">
            <div class="stack">
              <a class="brand" href="/">${LOGO}</a>
              <p class="muted">${t("Diseño, instalación y certificación de redes en Ciudad de Panamá.", "Network design, installation and certification in Panama City.")}</p>
            </div>
            <div><h2>${t("Explore el sitio", "Explore the site")}</h2>
              <ul>${NAV.slice(1).map(([href, es, en]) => `<li><a href="${href}">${t(es, en)}</a></li>`).join("")}</ul>
            </div>
            <div><h2>${t("Hablemos de su proyecto", "Let’s talk about your project")}</h2>
              <a class="text-action" href="/cotizar">${t("Solicitar cotización", "Request a quote")} <span aria-hidden="true">↗</span></a>
              <ul>
                <li><a href="tel:+50762345678">+507 6234-5678</a></li>
                <li><a href="mailto:contacto@dante-engineering.com">contacto@dante-engineering.com</a></li>
                <li>${t("Lunes a viernes, 8:00 a 17:00", "Monday to Friday, 8:00 to 17:00")}</li>
              </ul>
            </div>
          </div>
          <p class="ftr-note">${t("DANT-e Engineering · Ciudad de Panamá", "DANT-e Engineering · Panama City")}</p>
        </div>
      </footer>`;
  }
}

customElements.define("dt-header", Header);
customElements.define("dt-footer", Footer);

// Índice lateral: marca la sección visible
function scrollSpy() {
  const links = [...document.querySelectorAll(".doc-index a")];
  if (!links.length) return;
  const map = new Map(links.map((a) => [document.querySelector(a.hash), a]));
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a === map.get(e.target)));
  }, { rootMargin: "-30% 0px -60% 0px" });
  map.forEach((_, sec) => sec && io.observe(sec));
}

setLang(store.get("lang") || (navigator.language?.startsWith("en") ? "en" : "es"));
scrollSpy();
import "./reveal.js";

// El enchufe de los cierres entra al puerto mientras el cierre sube a pantalla (8 fotogramas).
document.querySelectorAll(".plug").forEach(fig => {
  const imgs = [...fig.children], host = fig.parentElement;
  const update = () => {
    const r = host.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height * 1.1)));
    const k = Math.round(p * (imgs.length - 1));
    imgs.forEach((img, i) => { img.style.opacity = i === k ? 1 : 0; });
  };
  addEventListener("scroll", update, { passive: true }); update();
});
