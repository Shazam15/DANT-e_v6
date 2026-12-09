// Modelo de estimación de DANT-e. Lo usa el cotizador (navegador) y el servidor,
// que recalcula siempre: nunca se confía en el total que manda el cliente.
// Calibrado con el caso Versalles: 460 enlaces, 4 salas, 3 fibras = B/. 53,136 sin ITBMS
// (precio de referencia del pliego: B/. 53,400).

export const RATES = {
  enlace: 84,        // Cat 6A U/FTP: cable promedio 50 m, 2 jacks, cordones, mano de obra
  certificacion: 6,  // prueba Fluke DSX-8000 por enlace, con reporte
  sala: 1500,        // rack, paneles, organizadores, bandeja, TGB (ANSI/TIA-607)
  fibra: 600,        // enlace de backbone OM3 de 12 hilos, ODF y pruebas OTDR
  gestion: 0.08,     // documentación as-built, TIA-606 y dirección de proyecto
  itbms: 0.07,       // impuesto de Panamá
  switch48: 2300,    // switch de acceso 48 puertos PoE+ con 4 SFP+
  core: 6500,        // switch core capa 3
  firewall: 2800,
  rango: 0.12,       // incertidumbre antes de la visita técnica
};

export const TIPOS = {
  comercial:   { factor: 1.0,  es: "Comercial",   en: "Retail" },
  oficinas:    { factor: 1.05, es: "Oficinas",    en: "Offices" },
  residencial: { factor: 0.95, es: "Residencial", en: "Residential" },
  educativo:   { factor: 1.0,  es: "Educativo",   en: "Education" },
  industrial:  { factor: 1.15, es: "Industrial",  en: "Industrial" },
};

export const LIMITS = { niveles: [1, 60], datos: [0, 5000], voz: [0, 2000], cctv: [0, 1000], ap: [0, 500] };

const int = (v, [lo, hi]) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
};

export function normalize(input = {}) {
  return {
    tipo: Object.hasOwn(TIPOS, input.tipo) ? input.tipo : "comercial",
    niveles: int(input.niveles, LIMITS.niveles),
    datos: int(input.datos, LIMITS.datos),
    voz: int(input.voz, LIMITS.voz),
    cctv: int(input.cctv, LIMITS.cctv),
    ap: int(input.ap, LIMITS.ap),
    activos: input.activos === true || input.activos === "on" || input.activos === "true",
  };
}

const r2 = (n) => Math.round(n * 100) / 100;

export function estimate(raw) {
  const q = normalize(raw);
  const enlaces = q.datos + q.voz + q.cctv + q.ap;
  const idf = q.niveles;
  const salas = 1 + idf; // MDF + un IDF por nivel
  const f = TIPOS[q.tipo].factor;

  const lines = [
    { key: "cableado", qty: enlaces, unit: RATES.enlace * f },
    { key: "certificacion", qty: enlaces, unit: RATES.certificacion },
    { key: "salas", qty: salas, unit: RATES.sala * f },
    { key: "backbone", qty: idf, unit: RATES.fibra },
  ];
  if (q.activos) {
    const puertos = q.datos + q.cctv + q.ap; // la voz queda pasiva hasta definir telefonía
    lines.push(
      { key: "switches", qty: Math.ceil(puertos / 48), unit: RATES.switch48 },
      { key: "core", qty: enlaces > 0 ? 1 : 0, unit: RATES.core + RATES.firewall },
    );
  }
  for (const l of lines) l.total = r2(l.qty * l.unit);
  const base = lines.reduce((s, l) => s + l.total, 0);
  const gestion = r2(base * RATES.gestion);
  const subtotal = r2(base + gestion);
  const itbms = r2(subtotal * RATES.itbms);
  const total = r2(subtotal + itbms);
  // Ritmo de 12 enlaces por día hábil con 2 cuadrillas + 10 días de diseño, pruebas y entrega
  const dias = enlaces ? 10 + Math.ceil(enlaces / 12) : 0;

  return {
    input: q, enlaces, salas, lines, gestion, subtotal, itbms, total, dias,
    rango: [r2(total * (1 - RATES.rango)), r2(total * (1 + RATES.rango))],
    porEnlace: enlaces ? r2(subtotal / enlaces) : 0,
  };
}
