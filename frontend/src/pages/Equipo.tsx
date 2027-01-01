// src/pages/Equipo.tsx — cada persona asoma a la ventana de su propia nave, con una órbita alrededor
import { useEffect, useRef } from "react";
import { animate, createScope, createTimeline, onScroll, splitText, stagger } from "animejs";
import { asset } from "../asset";
import { unboot } from "../boot";
import { useApp } from "../i18n";

const team = [
  { id: "f", name: "Rubén Mauricio", img: "/ruben_romero.jpg", links: { GitHub: "https://github.com/rudimirz", LinkedIn: "https://www.linkedin.com/in/rudimirz/", Web: "https://rudimirz.com/" } },
  { id: "a", name: "Joseph Arroyo", img: "/joseph_arroyo.jpg", links: { GitHub: "https://github.com/josepharroyoh", LinkedIn: "https://www.linkedin.com/in/josepharroyohernandez/", Web: "https://josepharroyo.cloud" } },
];

// ICONOS
const IconGithub = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 .5C5.73.5.75 5.48.75 11.76c0 4.9 3.17 9.06 7.57 10.53.55.1.75-.24.75-.53 0-.26-.01-1.12-.01-2.03-3.08.67-3.73-1.45-3.73-1.45-.5-1.28-1.22-1.62-1.22-1.62-.99-.68.08-.67.08-.67 1.09.08 1.67 1.12 1.67 1.12.97 1.66 2.55 1.18 3.17.9.1-.7.38-1.18.7-1.45-2.46-.28-5.05-1.23-5.05-5.49 0-1.21.43-2.19 1.12-2.96-.11-.28-.49-1.4.11-2.9 0 0 .91-.29 2.98 1.13.86-.25 1.79-.36 2.71-.37.92.01 1.85.12 2.71.37 2.07-1.42 2.98-1.13 2.98-1.13.6 1.5.22 2.62.11 2.9.7.77 1.12 1.75 1.12 2.96 0 4.27-2.59 5.21-5.06 5.49.39.34.74 1.01.74 2.04 0 1.47-.01 2.66-.01 3.02 0 .29.2.63.76.52 4.39-1.47 7.56-5.64 7.56-10.53C23.25 5.48 18.27.5 12 .5z"
    />
  </svg>
);
const IconLinkedIn = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M4.98 3.5C3.88 3.5 3 4.38 3 5.48s.88 1.98 1.98 1.98S6.96 6.57 6.96 5.48 6.07 3.5 4.98 3.5zM3.5 8.98h3v11.02h-3V8.98zM10.5 8.98h2.87v1.52h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.6v6.46h-3v-5.73c0-1.37-.03-3.13-1.9-3.13-1.9 0-2.19 1.48-2.19 3.02v5.84h-3V8.98z"
    />
  </svg>
);
const IconWeb = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2zm6.9 9H18a15.6 15.6 0 0 0-1.1-4.1A8.02 8.02 0 0 1 18.9 11zM12 4.1c.9 1.6 1.6 3.6 1.9 6h-3.8c.3-2.4 1-4.4 1.9-6zM4.1 13H6a15.6 15.6 0 0 0 1.1 4.1A8.02 8.02 0 0 1 4.1 13zM8.1 7.1A15.6 15.6 0 0 0 6 11h-1.9A8.02 8.02 0 0 1 8.1 7.1zM12 19.9c-.9-1.6-1.6-3.6-1.9-6h3.8c-.3 2.4-1 4.4-1.9 6zM15.9 18.9A15.6 15.6 0 0 0 18 13h1.9a8.02 8.02 0 0 1-4 5.9z"
    />
  </svg>
);

const ICON: Record<string, React.ReactNode> = { GitHub: <IconGithub />, LinkedIn: <IconLinkedIn />, Web: <IconWeb /> };

// Lo que gira alrededor de cada uno: una nube con rayo (campo eléctrico) y un satélite con datos
const Rider = ({ id }: { id: string }) => id === "f"
  ? <svg viewBox="0 0 72 72" aria-hidden="true"><path d="M20 42a12 12 0 0 1 1-24 16 16 0 0 1 30 3 10.5 10.5 0 0 1 1 21z" fill="#fff" /><path d="M38 36 27 52h8l-4 14 15-19h-8l5-11z" fill="#ffc857" stroke="#241a52" strokeWidth="2.5" strokeLinejoin="round" /></svg>
  : <svg viewBox="0 0 72 72" aria-hidden="true"><path d="M4 27h18v18H4zM50 27h18v18H50z" fill="#59e9ff" /><path d="M13 27v18M4 36h18M59 27v18M50 36h18" stroke="#1d3a8f" strokeWidth="2" /><path d="M22 36h28" stroke="#fff" strokeWidth="4" /><rect x="26" y="23" width="20" height="26" rx="5" fill="#ffc857" /><circle cx="36" cy="36" r="5" fill="#241a52" /></svg>;

export default function Equipo() {
  const { t, lang } = useApp(), root = useRef<HTMLDivElement | null>(null);

  useEffect(unboot, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scope = createScope({ root: root.current! }).add(() => {
      const h = splitText(".team-head h1", { chars: true, accessible: false });
      createTimeline().add(h.chars, { y: ["60%", 0], opacity: [0, 1], rotate: [12, 0], duration: 700, delay: stagger(45), ease: "outBack(2)" }).add(".team-head p", { opacity: [0, 1], y: [14, 0], duration: 600, ease: "outQuad" }, 350);
      root.current!.querySelectorAll<HTMLElement>(".crew").forEach((c) => {
        const q = (s: string) => c.querySelectorAll(s);
        createTimeline({ autoplay: onScroll({ target: c, enter: "bottom-=80 top" }) })
          .add(q(".port"), { scale: [0.4, 1], rotate: [-40, 0], opacity: [0, 1], duration: 1100, ease: "outBack(1.4)" })
          .add(q(".orbit"), { opacity: [0, 1], duration: 700, ease: "linear" }, 500)
          .add(q(".say>*"), { opacity: [0, 1], y: [30, 0], duration: 700, delay: stagger(90), ease: "outCubic" }, 300);
        animate(q(".spin"), { rotate: "1turn", duration: 26000, loop: true, ease: "linear" }); animate(q(".rider"), { rotate: "-1turn", duration: 26000, loop: true, ease: "linear" });
      });
    });
    // La foto se inclina un poco hacia el ratón
    const tilt = (e: PointerEvent) => { if (e.pointerType === "mouse") root.current?.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3)); };
    addEventListener("pointermove", tilt);
    return () => { scope.revert(); removeEventListener("pointermove", tilt); };
  }, [lang]);

  return (
    <div className="team" ref={root} key={lang}>
      <div className="stars" aria-hidden="true" />
      <header className="team-head"><img className="crest" src={asset("logo.svg")} alt="CACHIMIRZ" width="552" height="396" /><h1>{t.team}</h1><p>{t.teamLead}</p></header>
      {team.map((m) => { const p = t.people[m.id]; return (
        <article className="crew" data-id={m.id} key={m.id}>
          <div className="window">
            <div className="orbit"><div className="spin"><i className="rider"><Rider id={m.id} /></i></div></div>
            <div className="port"><img src={asset(m.img)} alt={m.name} />{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 30}deg)` }} />)}</div>
          </div>
          <div className="say">
            <h2>{m.name}</h2>
            <p className="role">{p.role}<span>{p.location}</span></p>
            <p className="bio">{p.bio}</p>
            <ul aria-label={`${t.links} ${m.name}`}>{Object.entries(m.links).map(([k, url]) => <li key={k}><a href={url} target="_blank" rel="noopener noreferrer">{ICON[k]}{k}</a></li>)}</ul>
          </div>
        </article>
      ); })}
      <svg className="planet" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <defs><clipPath id="pl"><circle cx="800" cy="1640" r="1500" /></clipPath><radialGradient id="air" gradientUnits="userSpaceOnUse" cx="800" cy="1640" r="1600"><stop offset=".936" stopColor="#8fd0ff" stopOpacity=".75" /><stop offset="1" stopColor="#8fd0ff" stopOpacity="0" /></radialGradient></defs>
        <circle cx="800" cy="1640" r="1600" fill="url(#air)" /><circle cx="800" cy="1640" r="1500" fill="#1f7fd6" />
        <g clipPath="url(#pl)" stroke="#2b2458" strokeOpacity=".35" strokeWidth="3" strokeLinejoin="round">
          <path fill="#7bd389" d="M470 170l70-34 96 4 44 26 74-8 28 40-52 30-10 44-62 8-34 50-58-6-30-52-66-18-28-40z" /><path fill="#e9a6e0" d="M636 140l130-10 62 10-26 32-48-14-74 8z" /><path fill="#ffc857" d="M1010 176l64-22 92 22 46 48-28 58-66 6-34 54-62-14-18-66-34-30z" /><path fill="#ff8a5b" d="M1166 176l92 34 60 52-42 22-64-12-28 10 28-58z" /><path fill="#ff8a5b" d="M160 330l92-46 72 14 34 54-60 90H120z" /><path fill="#38b6a5" d="M1390 300l74 20 90 60v60h-170l-32-70z" />
        </g>
        <g fill="#fff"><path d="M330 236a24 24 0 0 1 8-46 38 38 0 0 1 70-6 28 28 0 0 1 14 52z" /><path d="M1226 330a22 22 0 0 1 6-42 36 36 0 0 1 66-6 26 26 0 0 1 14 48z" /></g>
      </svg>
    </div>
  );
}
