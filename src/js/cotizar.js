import { estimate, TIPOS, LIMITS } from "./pricing.js";
import { lang } from "./main.js";

const $ = (s) => document.querySelector(s);
const form = $("#qf");
const money = (n) => "B/. " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const LINES = {
  cableado: ["Cableado Cat 6A instalado", "Installed Cat 6A cabling"],
  certificacion: ["Certificación DSX-8000", "DSX-8000 certification"],
  salas: ["Salas MDF / IDF", "MDF / IDF rooms"],
  backbone: ["Backbone fibra OM3", "OM3 fiber backbone"],
  switches: ["Switches de acceso 48p", "48p access switches"],
  core: ["Core L3 + firewall", "L3 core + firewall"],
};

import skyV from "../assets/cut/sky-versalles.webp";
import skyA from "../assets/cut/sky-altamar.webp";
import skyB from "../assets/cut/sky-brisas.webp";
import skyS from "../assets/cut/school.webp";
import skyW from "../assets/cut/warehouse.webp";
const SKY = { comercial: skyV, oficinas: skyB, residencial: skyA, educativo: skyS, industrial: skyW };
// Tipos de edificio como teclas de selección
$("#tipos").innerHTML = Object.entries(TIPOS).map(([k, v], i) => `
  <label class="seg-key"><input type="radio" name="tipo" value="${k}" ${i === 0 ? "checked" : ""}><span><img src="${SKY[k]}" alt=""><span lang="es">${v.es}</span><span lang="en">${v.en}</span></span></label>`).join("");

// Valores iniciales desde la URL (viene del estimado rápido de la portada)
const qs = new URLSearchParams(location.search);
for (const k of Object.keys(LIMITS)) if (qs.has(k)) form.elements[k].value = qs.get(k);

const read = () => {
  const f = form.elements;
  return { tipo: f.tipo.value, niveles: f.niveles.value, datos: f.datos.value, voz: f.voz.value, cctv: f.cctv.value, ap: f.ap.value, activos: f.activos.checked };
};

function render() {
  const e = estimate(read());
  const L = lang() === "en" ? 1 : 0;
  const hasEstimate = e.enlaces > 0;
  $(".tk-total").hidden = !hasEstimate;
  $("#tk-details").hidden = !hasEstimate;
  $("#tk-empty").hidden = hasEstimate;
  // sincroniza deslizadores con los campos numéricos
  for (const r of form.querySelectorAll("input[type=range]")) {
    r.value = e.input[r.dataset.for];
    r.style.setProperty("--p", (Math.min(+r.max, r.value) / r.max) * 100 + "%");
  }
  $("#tk-date").textContent = new Intl.DateTimeFormat(L ? "en-PA" : "es-PA", {
    dateStyle: "medium", timeZone: "America/Panama",
  }).format(new Date());
  $("#tk-type").textContent = `${TIPOS[e.input.tipo][L ? "en" : "es"]} · ${e.enlaces} ${L ? "links" : "enlaces"}`;
  $("#tk-lines").innerHTML = e.lines.filter((l) => l.qty).map((l) => `
    <tr><td>${LINES[l.key][L]}<small>${l.qty} × ${money(l.unit)}</small></td><td class="num">${money(l.total)}</td></tr>`).join("") ||
    `<tr><td class="muted">${L ? "Add drops to start" : "Agregue puntos para empezar"}</td><td></td></tr>`;
  $("#tk-ges").textContent = money(e.gestion);
  $("#tk-sub").textContent = money(e.subtotal);
  $("#tk-itb").textContent = money(e.itbms);
  $("#tk-total").textContent = money(e.total);
  $(".compact-estimate").hidden = !hasEstimate;
  $(".compact-estimate strong").textContent = money(e.total);
  $("#tk-range").textContent = `${money(e.rango[0])} – ${money(e.rango[1])}`;
  $("#tk-per").textContent = e.enlaces ? money(e.porEnlace) : "—";
  $("#tk-days").textContent = e.dias ? `${e.dias} ${L ? "w. days" : "días háb."}` : "—";
}

form.addEventListener("input", (ev) => {
  if (ev.target.type === "range") form.elements[ev.target.dataset.for].value = ev.target.value;
  ticket.classList.remove("sent");
  render();
});
form.querySelectorAll(".stepper .key").forEach((b) => b.addEventListener("click", () => {
  const input = b.parentElement.querySelector("input");
  input.value = Math.min(+input.max, Math.max(+input.min, (+input.value || 0) + +b.dataset.d));
  ticket.classList.remove("sent");
  render();
}));
$("#versalles-example").addEventListener("click", () => {
  for (const [key, value] of Object.entries({ niveles: 3, datos: 352, voz: 84, cctv: 24, ap: 0 })) {
    form.elements[key].value = value;
  }
  form.elements.tipo.value = "comercial";
  form.elements.activos.checked = false;
  ticket.classList.remove("sent");
  render();
});
// Los campos numéricos toman como nombre accesible el texto visible de su fila
function labelDials() {
  for (const d of form.querySelectorAll(".dial")) {
    const name = [...d.querySelectorAll(".field-l > span")].find((s) => s.offsetParent !== null || getComputedStyle(s).display !== "none")?.textContent;
    d.querySelectorAll("input").forEach((i) => i.setAttribute("aria-label", name));
    for (const button of d.querySelectorAll("[data-d]")) {
      const increase = Number(button.dataset.d) > 0;
      const verb = lang() === "en" ? (increase ? "Increase" : "Decrease") : (increase ? "Aumentar" : "Reducir");
      button.setAttribute("aria-label", verb + " " + name);
    }
  }
}
labelDials();
document.addEventListener("langchange", () => { labelDials(); render(); });
render();

// ---------- Envío ----------
const ticket = $("#ticket");
const msg = $(".form-msg");
const say = (es, en, ok = false) => {
  msg.hidden = false;
  msg.classList.toggle("ok", ok);
  msg.innerHTML = `<span lang="es">${es}</span><span lang="en">${en}</span>`;
};

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const f = form.elements;
  for (const el of [f.nombre, f.email]) el.setAttribute("aria-invalid", String(!el.checkValidity()));
  if (!f.nombre.checkValidity() || !f.email.checkValidity()) {
    say("Revise su nombre y correo.", "Please check your name and email.");
    (f.nombre.checkValidity() ? f.email : f.nombre).focus();
    return;
  }
  const btn = form.querySelector(".send");
  btn.disabled = true;
  try {
    const res = await fetch("/api/cotizacion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: f.nombre.value, email: f.email.value, empresa: f.empresa.value,
        telefono: f.telefono.value, mensaje: f.mensaje.value, web: f.web.value, proyecto: read(),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    $("#stamp-folio").textContent = data.folio;
    ticket.classList.add("sent");
    say(`Solicitud registrada con el folio <b>${data.folio}</b> en esta demostración.`,
      `Request recorded under reference <b>${data.folio}</b> in this demo.`, true);
  } catch {
    say("No pudimos registrar la solicitud. Intente de nuevo.", "We could not record the request. Please try again.");
  } finally {
    btn.disabled = false;
  }
});
