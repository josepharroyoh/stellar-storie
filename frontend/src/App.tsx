// src/App.tsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Background from "./components/Background";
import Header from "./components/Header";
import Equipo from "./pages/Equipo";
import Contacto from "./pages/Contacto";
import Home from "./pages/Home";
import "./styles.css";

export default function App() {
  return (
    <BrowserRouter>
      {/* Fondo fijo detrás: no afecta layout */}
      <Background />

      {/* Shell de la app: ocupa el viewport */}
      <div className="app-content">
        <Header />
        <main className="page">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/equipo" element={<Equipo />} />
            <Route path="/contacto" element={<Contacto />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
