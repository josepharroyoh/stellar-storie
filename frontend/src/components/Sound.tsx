// src/components/Sound.tsx — el botón silencia y, al pasar el ratón, abre el volumen; si no se oye nada, un aviso lo recuerda
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useApp } from "../i18n";
import { canVolume, isBlocked, wake } from "../voice";

// En el celular solo hay botón: el volumen se sube con las teclas del equipo
const slider = canVolume && matchMedia("(hover:hover)").matches;

export default function Sound() {
  const { t, voice, setVoice, volume, setVolume } = useApp(), [show, setShow] = useState(false), [blocked, setBlocked] = useState(isBlocked), timer = useRef(0), drag = useRef(false);
  const open = useCallback(() => { clearTimeout(timer.current); setShow(true); }, []);
  const hide = useCallback((ms: number) => { if (drag.current) return; clearTimeout(timer.current); timer.current = window.setTimeout(() => setShow(false), ms); }, []);

  useEffect(() => {
    const wait = (e: Event) => setBlocked((e as CustomEvent<boolean>).detail);
    // Al soltar la barra pasa como mucho un segundo hasta que ya no se ve: 0,6 de espera y 0,3 de cierre
    const drop = () => { if (drag.current) { drag.current = false; hide(600); } };
    addEventListener("sound-blocked", wait); addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    return () => { clearTimeout(timer.current); removeEventListener("sound-blocked", wait); removeEventListener("pointerup", drop); removeEventListener("pointercancel", drop); };
  }, [hide]);

  const on = voice && !blocked, level = on ? Math.round(volume * 100) : 0, label = on ? t.mute : t.unmute;
  const press = () => { if (voice && blocked) wake(); else setVoice(!voice); };
  return (
    <div className="sound" data-show={show || undefined} data-on={on || undefined} data-wait={(voice && blocked) || undefined} onPointerLeave={() => hide(300)}>
      <button type="button" aria-label={label} title={label} onPointerEnter={() => { if (slider) open(); }} onClick={press}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9.5v5h3.5L13 19V5L7.5 9.5z" fill="currentColor" strokeWidth="1.6" />
          {on ? <><path d="M16.2 9a4.2 4.2 0 0 1 0 6" />{volume > 0.5 && <path d="M18.8 6.4a8 8 0 0 1 0 11.2" />}</> : <path d="m16.5 9.3 5.4 5.4m0-5.4-5.4 5.4" />}
        </svg>
      </button>
      {slider && <div className="vol" onPointerEnter={open}><input type="range" min="0" max="100" step="5" value={level} aria-label={t.volume} style={{ "--v": level + "%" } as CSSProperties} onPointerDown={() => { open(); drag.current = true; }} onChange={(e) => { if (blocked) wake(); setVolume(+e.target.value / 100); }} /></div>}
      {!on && <button type="button" className="remind" tabIndex={-1} onClick={press}>{t.remind}</button>}
    </div>
  );
}
