// src/components/Story.tsx — el texto de cada momento: entra palabra por palabra y se ilumina al compás de la voz
import { useEffect, useRef, useState } from "react";
import { createTimeline, splitText, stagger } from "animejs";
import { useApp } from "../i18n";
import { hush, say } from "../voice";

export default function Story({ step, on }: { step: number; on: boolean }) {
  const { t, lang, voice } = useApp(), p = t.story[step], root = useRef<HTMLDivElement | null>(null), words = useRef<{ el: HTMLElement; from: number; to: number }[]>([]), plain = useRef(""), told = useRef(""), seen = useRef(-1), [ended, setEnded] = useState(false), [times, setTimes] = useState(0);

  useEffect(() => {
    const el = root.current!, main = el.querySelector<HTMLElement>(".panel-text")!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    main.classList.remove("rest"); main.innerHTML = p.text; plain.current = main.textContent ?? "";
    const sp = splitText(main, { words: { class: "w" }, accessible: false }); let at = 0;
    // La puntuación suelta se queda con su palabra, para que nunca empiece un renglón
    sp.words.forEach((w, i) => { const b = sp.words[i - 1] as HTMLElement | undefined; if (b && /^[,.;:!?»”)]+$/.test(w.textContent ?? "")) { const k = document.createElement("i"); k.className = "dot"; k.textContent = w.textContent; b.append(k); (w as HTMLElement).remove(); } });
    const list = (sp.words as HTMLElement[]).filter((w) => w.isConnected);
    words.current = list.map((w) => { const s = w.textContent ?? "", from = Math.max(0, plain.current.indexOf(s, at)); at = from + s.length; return { el: w, from, to: at }; });
    // Al cambiar solo de idioma el texto ya está en su sitio: no vuelve a entrar palabra por palabra
    if (calm || (on && seen.current === step)) { main.classList.add("rest"); return; } if (on) seen.current = step;
    list.forEach((w) => { w.style.opacity = "0"; }); el.querySelector<HTMLElement>(".panel-visual")!.style.opacity = "0"; if (!on) return;
    const wait = step === 0 ? 700 : 850;
    const tl = createTimeline().add(list, { y: ["0.7em", 0], opacity: [0, 1], rotate: [4, 0], duration: 620, delay: stagger(34), ease: "outBack(1.5)" }, wait).add(el.querySelector(".panel-visual")!, { opacity: [0, 1], y: [8, 0], duration: 700, ease: "outQuad" }, wait - 250).call(() => main.classList.add("rest"), wait + 800 + list.length * 34);
    return () => { tl.pause(); };
  }, [p, step, on]);

  useEffect(() => {
    if (!on) return; const key = lang + step, wait = told.current === key ? 0 : 1100; told.current = key; if (!voice) return; const clear = () => words.current.forEach((w) => w.el.classList.remove("now"));
    const read = () => say(lang, step + 1, plain.current, (i) => words.current.forEach((w) => w.el.classList.toggle("now", i >= w.from && i < w.to + 1)), () => { clear(); setEnded(true); });
    // Al activar la voz con el botón se lee en el acto: el iPhone solo deja sonar dentro del propio toque
    const id = wait ? window.setTimeout(read, wait) : (read(), 0);
    return () => { clearTimeout(id); hush(); clear(); setEnded(false); };
  }, [voice, lang, step, on, times]);

  return (
    <>
    <div className="story-panel" ref={root} aria-live="polite" key={lang + step}>
      <p className="panel-visual">{p.visual}</p>
      <p className="panel-text" />
    </div>
    {ended && <button type="button" className="again" onClick={() => setTimes((n) => n + 1)}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7L4.5 8.6" /><path d="M4.5 4v4.6h4.6" /></svg><span>{t.again}</span></button>}
    </>
  );
}
