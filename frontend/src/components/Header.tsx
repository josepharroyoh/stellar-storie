// src/components/Header.tsx — menú, sonido e idioma
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { asset } from "../asset";
import { LANGS, LANG_NAME, useApp } from "../i18n";
import { canSpeak } from "../voice";
import Sound from "./Sound";

export default function Header() {
  const loc = useLocation(), { t, lang, setLang } = useApp(), [open, setOpen] = useState(false), wrap = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const out = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, []);

  const home = loc.pathname === "/";
  return (
    <header className={home ? "bar" : "bar loose"} ref={wrap}>
      <Link to="/" className="brand" onClick={() => setOpen(false)}><img src={asset("logo.svg")} alt="CACHIMIRZ" width="552" height="396" /><span>Stellar Storie</span></Link>
      {home && canSpeak() && <Sound />}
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
