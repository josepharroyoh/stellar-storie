// src/components/Story.tsx — el texto de cada momento: entra palabra por palabra y se ilumina al compás de la voz
import { useEffect, useRef } from "react";
import { createTimeline, splitText, stagger } from "animejs";
import { useApp } from "../i18n";
import { hush, say } from "../voice";

export default function Story({ step, on }: { step: number; on: boolean }) {
  const { t, lang, voice } = useApp(), p = t.story[step], root = useRef<HTMLDivElement | null>(null), words = useRef<{ el: HTMLElement; from: number; to: number }[]>([]), plain = useRef(""), told = useRef("");

  useEffect(() => {
    const el = root.current!, main = el.querySelector<HTMLElement>(".panel-text")!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    main.classList.remove("rest"); main.innerHTML = p.text; plain.current = main.textContent ?? "";
    const sp = splitText(main, { words: { class: "w" }, accessible: false }); let at = 0;
    // La puntuación suelta se queda con su palabra, para que nunca empiece un renglón
    sp.words.forEach((w, i) => { const b = sp.words[i - 1] as HTMLElement | undefined; if (b && /^[,.;:!?»”)]+$/.test(w.textContent ?? "")) { const k = document.createElement("i"); k.className = "dot"; k.textContent = w.textContent; b.append(k); (w as HTMLElement).remove(); } });
    const list = (sp.words as HTMLElement[]).filter((w) => w.isConnected);
    words.current = list.map((w) => { const s = w.textContent ?? "", from = Math.max(0, plain.current.indexOf(s, at)); at = from + s.length; return { el: w, from, to: at }; });
    if (calm) return;
    list.forEach((w) => { w.style.opacity = "0"; }); el.querySelector<HTMLElement>(".panel-visual")!.style.opacity = "0"; if (!on) return;
    const wait = step === 0 ? 700 : 850;
    const tl = createTimeline().add(list, { y: ["0.7em", 0], opacity: [0, 1], rotate: [4, 0], duration: 620, delay: stagger(34), ease: "outBack(1.5)" }, wait).add(el.querySelector(".panel-visual")!, { opacity: [0, 1], y: [8, 0], duration: 700, ease: "outQuad" }, wait - 250).call(() => main.classList.add("rest"), wait + 800 + list.length * 34);
    return () => { tl.pause(); };
  }, [p, step, on]);

  useEffect(() => {
    if (!on) return; const key = lang + step, wait = told.current === key ? 150 : 1100; told.current = key; if (!voice) return; const clear = () => words.current.forEach((w) => w.el.classList.remove("now"));
    const id = setTimeout(() => say(lang, step + 1, plain.current, (i) => words.current.forEach((w) => w.el.classList.toggle("now", i >= w.from && i < w.to + 1)), clear), wait);
    return () => { clearTimeout(id); hush(); clear(); };
  }, [voice, lang, step, on]);

  return (
    <div className="story-panel" ref={root} aria-live="polite" key={lang + step}>
      <p className="panel-visual">{p.visual}</p>
      <p className="panel-text" />
    </div>
  );
}
