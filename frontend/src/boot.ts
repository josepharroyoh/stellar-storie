// src/boot.ts — pantalla de carga: está en index.html para verse y moverse al instante, y aquí solo se pone y se quita
const el = () => document.getElementById("boot");
let since = 0, ends: Animation[] = [];
export function boot() { const b = el(); if (b?.classList.contains("off")) { ends.forEach((a) => a.cancel()); ends = []; since = performance.now(); b.classList.remove("off"); } }
/** Cori llega a la Tierra y la pantalla se va. Con `took` se recuerda cuánto tardó, para que la próxima vez avance a ese ritmo */
export function unboot(took = false) {
  const b = el(); if (!b || b.classList.contains("off")) return;
  ends = [...b.querySelectorAll<HTMLElement>(".line i,.ride")].map((e) => e.animate([{ transform: getComputedStyle(e).transform }, { transform: `translateX(${e.className ? 100 : 0}%)` }], { duration: 300, easing: "ease-out", fill: "forwards" }));
  b.classList.add("off"); const s = ((performance.now() - since) / 1000).toFixed(1);
  if (took) { try { localStorage.setItem("carga", s); } catch { /* sin almacenamiento */ } b.style.setProperty("--d", Math.min(15, Math.max(1.5, +s)) + "s"); }
}
