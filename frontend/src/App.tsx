// src/App.tsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrowserRouter, MemoryRouter, Navigate, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Equipo from "./pages/Equipo";
import Home from "./pages/Home";
import { AppCtx, firstLang } from "./i18n";
import type { Lang } from "./i18n";
import { hush, setLevel } from "./voice";
import "./styles.css";

// La vista previa no vive en la raíz de un dominio, así que ahí las rutas van en memoria
const Router = import.meta.env.MODE === "preview" ? MemoryRouter : BrowserRouter;

// El cuento suena solo, salvo que la persona lo haya silenciado antes
const savedSound = () => {
  try { const s = JSON.parse(localStorage.getItem("sound") ?? "null"); if (s && typeof s.voice === "boolean" && s.volume >= 0 && s.volume <= 1) return s as { voice: boolean; volume: number }; } catch { /* sin almacenamiento */ }
  return { voice: true, volume: 1 };
};

export default function App() {
  const [lang, keep] = useState<Lang>(firstLang), [sound, setSound] = useState(savedSound), { voice, volume } = sound;
  const setVoice = useCallback((v: boolean) => setSound((s) => ({ voice: v, volume: v && !s.volume ? 0.7 : s.volume })), []);
  const setVolume = useCallback((v: number) => setSound({ voice: v > 0, volume: v }), []);
  useEffect(() => { setLevel(volume); try { localStorage.setItem("sound", JSON.stringify({ voice, volume })); } catch { /* sin almacenamiento */ } }, [voice, volume]);
  const swap = useRef(0);
  // El texto se apaga, cambia de idioma cuando ya no se ve y vuelve a encenderse
  const setLang = useCallback((l: Lang) => {
    const root = document.documentElement; root.dataset.swap = ""; clearTimeout(swap.current);
    swap.current = window.setTimeout(() => { keep(l); swap.current = window.setTimeout(() => { delete root.dataset.swap; }, 40); }, 160); try { localStorage.setItem("lang", l); } catch { /* sin almacenamiento */ } }, []);
  useEffect(() => { document.documentElement.lang = lang === "pt" ? "pt-BR" : lang; }, [lang]);
  useEffect(() => hush, []);
  const ctx = useMemo(() => ({ lang, setLang, voice, setVoice, volume, setVolume }), [lang, setLang, voice, setVoice, volume, setVolume]);

  return (
    <AppCtx.Provider value={ctx}>
      <Router>
        <Header />
        <main className="page">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/equipo" element={<Equipo />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </Router>
    </AppCtx.Provider>
  );
}
