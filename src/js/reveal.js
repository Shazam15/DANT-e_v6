// Entrada suave al hacer scroll y cifras que cuentan. El CSS (.js [data-reveal]) esconde hasta que el elemento entra.
const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("in");
    if (e.target.dataset.count) count(e.target);
    io.unobserve(e.target);
  }
}, { rootMargin: "0px 0px -8% 0px", threshold: .12 });

function count(el) {
  const end = Number(el.dataset.count), t0 = performance.now(), dur = 1500;
  const step = t => {
    const p = Math.min(1, (t - t0) / dur);
    el.firstChild.nodeValue = Math.round(end * (1 - (1 - p) ** 4));
    if (p < 1) requestAnimationFrame(step);
  };
  el.firstChild.nodeValue = "0"; requestAnimationFrame(step);
}
document.querySelectorAll("[data-reveal], [data-count]").forEach(el => io.observe(el));
