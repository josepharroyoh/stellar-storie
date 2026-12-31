// src/components/Header.tsx — menú, narración e idioma
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { asset } from "../asset";
import { LANGS, LANG_NAME, useApp } from "../i18n";
import { canSpeak } from "../voice";

export default function Header() {
  const loc = useLocation(), { t, lang, setLang, voice, setVoice } = useApp(), [open, setOpen] = useState(false), wrap = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const out = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, []);

  const home = loc.pathname === "/";
  return (
    <header className={home ? "bar" : "bar loose"} ref={wrap}>
      <Link to="/" className="brand" onClick={() => setOpen(false)}><img src={asset("logo.svg")} alt="CACHIMIRZ" width="552" height="396" /><span>Stellar Storie</span></Link>
      {home && canSpeak() && (
        <button type="button" className="listen" aria-pressed={voice} onClick={() => setVoice(!voice)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />{voice ? <path className="waves" d="M16.2 9a4.2 4.2 0 0 1 0 6M18.8 6.4a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /> : <path d="M16.2 9a4.2 4.2 0 0 1 0 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}</svg>
          <span>{voice ? t.stop : t.listen}</span>
        </button>
      )}
      <button type="button" className={`hamb ${open ? "open" : ""}`} aria-label={open ? t.closeMenu : t.openMenu} aria-expanded={open} onClick={() => setOpen((v) => !v)}><i /><i /><i /></button>
      <div className={`menu ${open ? "show" : ""}`}>
        <nav aria-label={t.menu}>
          <Link to="/" className={home ? "active" : ""} aria-current={home ? "page" : undefined} onClick={() => setOpen(false)}>{t.home}</Link>
          <Link to="/equipo" className={home ? "" : "active"} aria-current={home ? undefined : "page"} onClick={() => setOpen(false)}>{t.team}</Link>
        </nav>
        <div className="langs" role="group" aria-label={t.language}>
          {LANGS.map((l) => <button key={l} type="button" lang={l} aria-label={LANG_NAME[l]} aria-pressed={l === lang} onClick={() => { setLang(l); setOpen(false); }}>{l.toUpperCase()}</button>)}
        </div>
      </div>
    </header>
  );
}
