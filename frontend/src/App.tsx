// src/App.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserRouter, MemoryRouter, Navigate, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Equipo from "./pages/Equipo";
import Home from "./pages/Home";
import { AppCtx, firstLang } from "./i18n";
import type { Lang } from "./i18n";
import { hush } from "./voice";
import "./styles.css";

// La vista previa no vive en la raíz de un dominio, así que ahí las rutas van en memoria
const Router = import.meta.env.MODE === "preview" ? MemoryRouter : BrowserRouter;

export default function App() {
  const [lang, keep] = useState<Lang>(firstLang), [voice, setVoice] = useState(false);
  const setLang = useCallback((l: Lang) => { keep(l); try { localStorage.setItem("lang", l); } catch { /* sin almacenamiento */ } }, []);
  useEffect(() => { document.documentElement.lang = lang === "pt" ? "pt-BR" : lang; }, [lang]);
  useEffect(() => hush, []);
  const ctx = useMemo(() => ({ lang, setLang, voice, setVoice }), [lang, setLang, voice]);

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
