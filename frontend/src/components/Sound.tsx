// src/components/Sound.tsx — el botón silencia; el volumen se ve unos segundos al cargar y luego solo al pasar el ratón
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useApp } from "../i18n";
import { canVolume, justWoke } from "../voice";

export default function Sound() {
  const { t, voice, setVoice, volume, setVolume } = useApp(), [show, setShow] = useState(false), [blocked, setBlocked] = useState(false), timer = useRef(0);
  const peek = useCallback((ms: number) => { setShow(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setShow(false), ms); }, []);

  useEffect(() => {
    const ready = () => peek(6000), wait = (e: Event) => setBlocked((e as CustomEvent<boolean>).detail);
    addEventListener("boot-done", ready); addEventListener("sound-blocked", wait);
    return () => { clearTimeout(timer.current); removeEventListener("boot-done", ready); removeEventListener("sound-blocked", wait); };
  }, [peek]);

  const on = voice && !blocked, level = voice ? Math.round(volume * 100) : 0, label = on ? t.mute : t.unmute;
  return (
    <div className="sound" data-show={show || undefined} data-on={on || undefined} data-wait={(voice && blocked) || undefined}>
      <button type="button" aria-label={label} title={label} onClick={() => { peek(1000); if (!voice || !justWoke()) setVoice(!voice); }}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9.5v5h3.5L13 19V5L7.5 9.5z" fill="currentColor" strokeWidth="1.6" />
          {on ? <><path d="M16.2 9a4.2 4.2 0 0 1 0 6" />{volume > 0.5 && <path d="M18.8 6.4a8 8 0 0 1 0 11.2" />}</> : <path d="m16.5 9.3 5.4 5.4m0-5.4-5.4 5.4" />}
        </svg>
      </button>
      {canVolume && <div className="vol"><input type="range" min="0" max="100" step="5" value={level} aria-label={t.volume} style={{ "--v": level + "%" } as CSSProperties} onPointerDown={() => peek(60000)} onPointerUp={() => peek(1000)} onPointerCancel={() => peek(1000)} onKeyUp={() => peek(1000)} onChange={(e) => { setVolume(+e.target.value / 100); }} /></div>}
    </div>
  );
}
