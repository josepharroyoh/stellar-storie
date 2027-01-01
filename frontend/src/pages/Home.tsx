// src/pages/Home.tsx — la historia: escena 3D a pantalla completa y, sobre el horizonte, la ruta y el texto
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import Cockpit from "../components/Cockpit";
import Rail from "../components/Rail";
import Story from "../components/Story";
import { boot, load, unboot } from "../boot";
import { useApp } from "../i18n";
import { hold } from "../voice";
import "./Home.css";

// El texto aparece enseguida; la escena 3D se descarga aparte. Si no llega, el cuento se lee igual
const NoScene: typeof import("../scene/SpaceScene").default = ({ onReady }) => { useEffect(onReady, [onReady]); return <div className="space no-webgl" />; };
const scene = () => import("../scene/SpaceScene").then((m) => { load(0.3); return m; }).catch(() => ({ default: NoScene }));
const early = location.pathname === "/" ? scene() : null, SpaceScene = lazy(() => early ?? scene());

export default function Home() {
  const { t, lang } = useApp(), total = t.story.length;
  const [step, setStep] = useState(0), [zoom, setZoom] = useState(1), [fact, setFact] = useState(false), [ready, setReady] = useState(false);
  const free = useRef<HTMLDivElement | null>(null), marker = useRef<HTMLDivElement | null>(null), tip = useRef<HTMLDivElement | null>(null), card = useRef<HTMLDivElement | null>(null);
  const go = useCallback((f: (s: number) => number) => { setFact(false); setZoom(1); setStep((s) => Math.max(0, Math.min(total - 1, f(s)))); }, [total]);

  // La pantalla de carga se queda hasta que el mundo 3D está listo del todo
  const onReady = useCallback(() => { setReady(true); unboot(); }, []);
  useEffect(() => { boot(); const id = setTimeout(onReady, 20000); return () => { clearTimeout(id); unboot(); }; }, [onReady]);

  // Mientras se lee el dato curioso, la voz espera
  useEffect(() => { if (!fact) return; hold(true); return () => hold(false); }, [fact]);

  // Flechas del teclado, rueda del ratón y deslizar el dedo sobre el texto
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === "INPUT") return; if (e.key === "ArrowRight") go((s) => s + 1); if (e.key === "ArrowLeft") go((s) => s - 1); if (e.key === "Escape") setFact(false); };
    let sum = 0, rest = 0; const onWheel = (e: WheelEvent) => { if (e.ctrlKey || e.timeStamp < rest) return; sum += e.deltaY; if (Math.abs(sum) > 90) { const d = Math.sign(sum); sum = 0; rest = e.timeStamp + 1500; go((s) => s + d); } };
    let x0 = 0, y0 = 0, on = false; const start = (e: TouchEvent) => { on = !!(e.target as HTMLElement).closest?.(".horizon"); x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }; const end = (e: TouchEvent) => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (on && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) go((s) => s + (dx < 0 ? 1 : -1)); };
    addEventListener("keydown", onKey); addEventListener("wheel", onWheel, { passive: true }); addEventListener("touchstart", start, { passive: true }); addEventListener("touchend", end, { passive: true });
    return () => { removeEventListener("keydown", onKey); removeEventListener("wheel", onWheel); removeEventListener("touchstart", start); removeEventListener("touchend", end); };
  }, [go]);

  return (
    <div className="home" data-step={step + 1} data-ready={ready || undefined}>
      <Suspense fallback={null}><SpaceScene step={step} zoom={zoom} lang={lang} open={fact} card={card} free={free} marker={marker} tip={tip} onReady={onReady} /></Suspense>

      <div className="free" ref={free}>
        <Cockpit />
        <div className="marker" ref={marker} key={step} data-open={fact || undefined}>
          <button type="button" className="spark" aria-expanded={fact} aria-label={t.more} onClick={() => setFact((v) => !v)}><i>?</i></button>
        </div>
        {/* La escena se aparta para dejarle sitio a la tarjeta: no tapa a nadie, ni el texto */}
        {fact && <div className="fact" ref={card} role="status"><strong>{t.more}</strong><p>{t.story[step].fact}</p><button type="button" aria-label={t.close} onClick={() => setFact(false)}>×</button></div>}
        <div className="earth-zoom">
          <button type="button" onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.2).toFixed(1)))} aria-label={t.zoomIn}>+</button>
          <button type="button" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} aria-label={t.zoomOut}>−</button>
        </div>
      </div>
      <div className="country" ref={tip} aria-hidden="true" />

      <div className="horizon">
        <Rail step={step} total={total} label={t.moment} go={(i) => go(() => i)} />
        <div className="page-turn">
          <button type="button" className="prev" onClick={() => go((s) => s - 1)} disabled={step === 0}><Arrow back /><span>{t.previous}</span></button>
          <div className="tale"><Story step={step} on={ready} /></div>
          <button type="button" className="next" onClick={() => go((s) => s + 1)} disabled={step === total - 1}><span>{t.next}</span><Arrow /></button>
        </div>
      </div>
    </div>
  );
}

const Arrow = ({ back }: { back?: boolean }) => <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style={back ? { transform: "scaleX(-1)" } : undefined}><path d="M4 12h15M13 5.5 19.5 12 13 18.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
