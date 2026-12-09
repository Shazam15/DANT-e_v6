// Estilos de Nosotros con Vanilla Extract. Los selectores apuntan a las clases del HTML estático y usan los tokens tipados del tema.
import { globalStyle } from "@vanilla-extract/css";
import { vars } from "./theme.css";

const heroGradient = "radial-gradient(ellipse 60% 55% at 70% 50%, #1b1b1b, #000 72%)";
const mobile = "(max-width: 900px)";

// ---- Portada ----
globalStyle(".about-hero", { position: "relative", minHeight: `calc(100svh - var(--header-h))`, display: "grid", alignItems: "center", isolation: "isolate", overflow: "clip", background: heroGradient });
globalStyle(".about-hero-art", { position: "absolute", zIndex: -1, right: "-4vw", top: "50%", translate: "0 -50%", width: "min(70vw, 1300px)", containerType: "inline-size" });
globalStyle(".about-hero-art img", { width: "100%", height: "auto", filter: "drop-shadow(0 3cqw 3cqw rgb(0 0 0 / .6))" });
globalStyle(".about-hero-copy", { maxWidth: "var(--maxw)", marginInline: "auto", width: "100%", padding: `${vars.space["3xl"]} var(--gutter)` });
globalStyle(".about-hero-copy > *", { maxWidth: "32vw" });
globalStyle(".about-hero-copy h1", { fontSize: "clamp(2.8rem, 5.6vw, 6.4rem)", fontWeight: 300, lineHeight: 0.96, letterSpacing: "-.045em", maxWidth: "7ch" });
globalStyle(".about-hero-copy .lede", { maxWidth: "26ch" });

// ---- Pares: canvas fijo con el escenario del equipo ----
globalStyle(".pairs", { position: "relative", borderTop: `1px solid ${vars.color["line"]}` });
globalStyle(".pairs-pin", { position: "relative", minHeight: "calc(100svh - var(--header-h))", display: "grid" });
globalStyle(".pairs.is-pinned .pairs-pin", { height: "calc(100svh - var(--header-h))", overflow: "clip" });
globalStyle(".pairs-canvas", { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "pan-y" });
globalStyle(".pairs-copy", { position: "relative", alignSelf: "center", paddingBlock: vars.space["2xl"], pointerEvents: "none", display: "grid", gap: vars.space.m });
globalStyle(".pairs-copy > *", { maxWidth: "min(30vw, 440px)" });
globalStyle(".pairs-copy .hx", { maxWidth: "14ch", fontSize: "clamp(2rem, 4vw, 4.4rem)" });
globalStyle(".pairs-people", { listStyle: "none", margin: 0, padding: 0, display: "grid" });
globalStyle(".pairs-people li", { display: "grid", gap: ".35rem", maxWidth: "36ch", color: vars.color["text"] });
globalStyle(".pairs-people b", { fontWeight: 300, fontSize: "clamp(1.6rem, 2.8vw, 3rem)", letterSpacing: "-.035em", lineHeight: 1.05 });
globalStyle(".pairs-people .role", { color: vars.color["text-faint"], fontSize: ".85rem" });
globalStyle(".pairs-people p", { color: vars.color["text-muted"], maxWidth: "34ch" });
// con JS solo se ve la persona activa
globalStyle(".pairs.is-pinned .pairs-people", { position: "relative", minHeight: "9.5rem" });
globalStyle(".pairs.is-pinned .pairs-people li", { position: "absolute", inset: "0 auto auto 0", opacity: 0, transform: "translateY(18px)", transition: "opacity .5s cubic-bezier(.4,0,.2,1), transform .7s cubic-bezier(.22,1,.36,1)" });
globalStyle(".pairs.is-pinned .pairs-people li.on", { opacity: 1, transform: "none" });
globalStyle(".pairs-end", { display: "none", margin: 0 });
globalStyle(".pairs.is-pinned .pairs-end", { display: "block", position: "absolute", right: "var(--gutter)", bottom: vars.space["2xl"], opacity: 0, transform: "translateY(18px)", transition: "opacity .6s, transform .8s cubic-bezier(.22,1,.36,1)" });
globalStyle(".pairs.is-pinned .pairs-end.on", { opacity: 1, transform: "none" });

// ---- Principios ----
globalStyle(".values ol", { listStyle: "none", margin: `${vars.space.l} 0 0`, padding: 0 });
globalStyle(".values li", { display: "grid", gridTemplateColumns: "4rem minmax(0, 1.2fr) minmax(0, 1fr)", gap: vars.space.m, alignItems: "baseline", paddingBlock: vars.space.l, borderTop: `1px solid ${vars.color["line"]}` });
globalStyle(".values li:last-child", { borderBottom: `1px solid ${vars.color["line"]}` });
globalStyle(".values b", { font: `500 .8rem/1 ${vars.font["mono"]}`, color: vars.color["cable-orange"] });
globalStyle(".values h3", { fontSize: "clamp(1.8rem, 3.6vw, 3.8rem)", fontWeight: 300, letterSpacing: "-.04em", lineHeight: 1.02 });
globalStyle(".values p", { color: vars.color["text-muted"], maxWidth: "34ch" });

globalStyle(".about-hero", { "@media": { [mobile]: { display: "flex", flexDirection: "column", alignItems: "stretch" } } });
globalStyle(".about-hero-art", { "@media": { [mobile]: { position: "relative", right: "auto", top: "auto", translate: "none", order: -1, width: "100%", zIndex: 0, marginTop: vars.space.m } } });
globalStyle(".about-hero-copy > *", { "@media": { [mobile]: { maxWidth: "none" } } });
globalStyle(".about-hero-copy h1", { "@media": { [mobile]: { fontSize: "clamp(2.4rem, 11vw, 3.6rem)" } } });
globalStyle(".values li", { "@media": { [mobile]: { gridTemplateColumns: "2.5rem 1fr" } } });
globalStyle(".values li p", { "@media": { [mobile]: { gridColumn: 2 } } });
globalStyle(".pairs.is-pinned .pairs-end", { "@media": { [mobile]: { right: "auto", left: "var(--gutter)", bottom: "auto", top: vars.space.m } } });

globalStyle(".pairs-copy", { "@media": { [mobile]: { alignSelf: "end" } } });
globalStyle(".pairs-copy > *", { "@media": { [mobile]: { maxWidth: "none" } } });
