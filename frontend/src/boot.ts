// src/boot.ts — pantalla de carga: está en index.html para verse al instante, y aquí se mueve y se quita
const el = () => document.getElementById("boot");
/** Avanza la carga, de 0 a 1 */
export function load(part: number) {
  const b = el(); if (!b) return;
  b.querySelector<HTMLElement>(".line i")!.style.transform = `translateX(${(part - 1) * 100}%)`; b.querySelector<HTMLElement>(".ride")!.style.transform = `translateX(${part * 100}%)`;
}
export function boot() { const b = el(); if (b?.classList.contains("off")) { load(0.1); b.classList.remove("off"); } }
export function unboot() { el()?.classList.add("off"); dispatchEvent(new Event("boot-done")); }
