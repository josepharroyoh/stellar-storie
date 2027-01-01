// src/scene/SpaceScene.tsx — conecta el mundo 3D con la página
import { useEffect, useRef } from "react";
import { load } from "../boot";
import { createWorld } from "./world";
import type { World } from "./world";

type Props = { step: number; zoom: number; lang: string; free: React.RefObject<HTMLElement | null>; marker: React.RefObject<HTMLElement | null>; tip: React.RefObject<HTMLElement | null>; onReady: () => void };

export default function SpaceScene({ step, zoom, lang, free, marker, tip, onReady }: Props) {
  const host = useRef<HTMLDivElement | null>(null), world = useRef<World | null>(null), first = useRef({ step, lang });

  useEffect(() => {
    const el = host.current!;
    try {
      world.current = createWorld(el, {
        free: () => free.current?.getBoundingClientRect(),
        mark: (x, y) => { const m = marker.current; if (m) m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; },
        country: (name, x, y) => { const p = tip.current; if (!p) return; p.dataset.on = name ? "1" : ""; if (name) { p.textContent = name; p.style.transform = `translate(${x}px,${y}px)`; } },
        load, ready: onReady,
      }, first.current.step, first.current.lang);
    } catch (e) { console.warn(e); el.classList.add("no-webgl"); onReady(); }
    return () => { world.current?.destroy(); world.current = null; };
  }, [free, marker, tip, onReady]);

  useEffect(() => { first.current.step = step; world.current?.goTo(step); }, [step]);
  useEffect(() => { world.current?.zoom(zoom); }, [zoom]);
  useEffect(() => { if (first.current.lang !== lang) { first.current.lang = lang; world.current?.lang(lang); } }, [lang]);

  return <div ref={host} className="space" aria-hidden="true" />;
}
