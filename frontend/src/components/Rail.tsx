// src/components/Rail.tsx — el viaje del Sol a la Tierra dibujado sobre el horizonte: dice dónde va Cori y deja saltar a otro momento
import { useEffect, useRef } from "react";
import { animate } from "animejs";

type Props = { step: number; total: number; label: string; go: (i: number) => void };
const LEFT = 0.13, SPAN = 0.74; // tramo del horizonte que ocupa la ruta
const y = (u: number) => (2 * u - 1) ** 2 * 100; // misma curva que el horizonte, en % de su alto

export default function Rail({ step, total, label, go }: Props) {
  const cori = useRef<HTMLElement | null>(null), done = useRef<SVGPathElement | null>(null), pos = useRef({ u: LEFT });
  useEffect(() => {
    const to = LEFT + (SPAN * step) / (total - 1), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const b = cori.current!, W = b.parentElement!.clientWidth, H = b.parentElement!.clientHeight; b.style.left = to * 100 + "%"; b.style.top = y(to) + "%";
    const draw = () => {
      const u = pos.current.u; b.style.transform = `translate(${((u - to) * W).toFixed(1)}px,${(((y(u) - y(to)) / 100) * H).toFixed(1)}px)`;
      let d = ""; for (let i = 0; i <= 40; i++) { const k = LEFT + ((u - LEFT) * i) / 40; d += (i ? "L" : "M") + (k * 1000).toFixed(1) + " " + y(k).toFixed(2); } done.current?.setAttribute("d", d);
    };
    const a = animate(pos.current, { u: to, duration: calm ? 0 : 2400, ease: "inOutCubic", onUpdate: draw, onComplete: draw }); draw();
    return () => { a.pause(); };
  }, [step, total]);

  return (
    <nav className="rail" aria-label={label}>
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 101Q500 -100 1000 101z" className="fill" /><path d="M0 100Q500 -100 1000 100" className="edge" /><path ref={done} className="done" />
      </svg>
      <i className="end sol" style={{ left: "5.5%", top: y(0.055) + "%" }} /><i className="end tierra" style={{ left: "94.5%", top: y(0.945) + "%" }} />
      {Array.from({ length: total }, (_, i) => { const u = LEFT + (SPAN * i) / (total - 1); return <button key={i} type="button" className={i < step ? "past" : i === step ? "on" : ""} style={{ left: u * 100 + "%", top: y(u) + "%" }} aria-label={`${label} ${i + 1}`} aria-current={i === step ? "step" : undefined} onClick={() => go(i)} />; })}
      <b ref={cori} className="mini" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M34 20c0 9-6 14-14 14S3 29 5 20 2 9 12 10s6-6 12-3 10 5 10 13z" fill="#ff9a2e" /><circle cx="21" cy="20" r="10" fill="#ffe08a" /><circle cx="17.5" cy="19" r="1.9" fill="#43121c" /><circle cx="25" cy="19" r="1.9" fill="#43121c" /><path d="M18 23q3 3.4 6 0" stroke="#43121c" strokeWidth="1.7" fill="none" strokeLinecap="round" /></svg></b>
    </nav>
  );
}
