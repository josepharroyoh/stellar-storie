// src/boot.ts — pantalla de carga: está en index.html para verse y moverse al instante, y aquí solo se pone y se quita
const el = () => document.getElementById("boot");
let since = 0, ends: Animation[] = [];
export function boot() { const b = el(); if (b?.classList.contains("off")) { ends.forEach((a) => a.cancel()); ends = []; since = performance.now(); b.classList.remove("off"); } }
/** Cori llega a la Tierra y la pantalla se va. Con `took` se recuerda cuánto tardó, para que la próxima vez avance a ese ritmo */
export function unboot(took = false) {
  const b = el(); if (!b || b.classList.contains("off")) return;
  const last = (q: string, transform: string, easing: string) => { const e = b.querySelector<HTMLElement>(q)!; return e.animate([{ transform: getComputedStyle(e).transform }, { transform }], { duration: 260, easing, fill: "forwards" }); };
  ends = [last(".ride", "rotate(34deg)", "ease-out"), last(".num>div", "translateY(-100em)", "steps(8)")];
  b.classList.add("off"); const s = ((performance.now() - since) / 1000).toFixed(1);
  if (took) { try { localStorage.setItem("carga", s); } catch { /* sin almacenamiento */ } b.style.setProperty("--d", Math.min(15, Math.max(1.5, +s)) + "s"); }
}
