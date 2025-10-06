import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
const Header = () => {
    const loc = useLocation();
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);
    const buttonRef = useRef(null);
    useEffect(() => {
        const onDocClick = (e) => {
            if (!wrapRef.current)
                return;
            if (!wrapRef.current.contains(e.target))
                setOpen(false);
        };
        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, []);
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape")
                setOpen(false);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);
    useEffect(() => {
        if (!open && buttonRef.current) {
            const id = setTimeout(() => buttonRef.current?.blur(), 0);
            return () => clearTimeout(id);
        }
    }, [open]);
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: "fab-wrap", ref: wrapRef, children: [_jsxs("button", { ref: buttonRef, type: "button", className: `fab ${open ? "open" : ""}`, "aria-label": open ? "Cerrar menú" : "Abrir menú", "aria-expanded": open, onClick: () => setOpen(v => !v), children: [_jsx("img", { src: "/logo.png", alt: "", className: "fab-logo" }), _jsx("span", { className: "fab-title", children: "Stellar Storie" }), _jsxs("span", { className: "hamb", children: [_jsx("i", {}), _jsx("i", {}), _jsx("i", {})] })] }), _jsxs("nav", { className: `dropup ${open ? "show" : ""}`, role: "navigation", "aria-label": "Men\u00FA r\u00E1pido", children: [_jsx(Link, { to: "/", className: loc.pathname === "/" ? "active" : "", onClick: () => setOpen(false), children: "P\u00E1gina principal" }), _jsx(Link, { to: "/equipo", className: loc.pathname === "/equipo" ? "active" : "", onClick: () => setOpen(false), children: "Equipo" }), _jsx(Link, { to: "/contacto", className: loc.pathname === "/contacto" ? "active" : "", onClick: () => setOpen(false), children: "Contacto" })] })] }), _jsx("style", { children: `
        .fab-wrap{
          position:fixed;
          right: clamp(18px, 2vw, 28px);
          bottom: clamp(18px, 2vh, 28px);
          z-index: 140;
        }

        /* ===== FAB (más grande, translúcido, borde animado) ===== */
        .fab{
          position: relative;
          display:flex; align-items:center; gap:14px;
          height:66px; padding:10px 16px 10px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(12,16,28,0.48);     /* más transparente */
          backdrop-filter: blur(14px);
          color:#ecf6ff;
          cursor:pointer;
          box-shadow: 0 10px 30px rgba(0,0,0,0.45);
          transition: transform .18s ease, background .25s ease, box-shadow .25s ease;
          overflow: hidden;
        }
        .fab:hover{ background: rgba(16,22,38,0.58); box-shadow: 0 14px 34px rgba(0,0,0,0.55); }
        .fab:active{ transform: translateY(1px) scale(.99); }

        @keyframes spinBorder { to { transform: rotate(360deg); } }

        .fab-logo{
          width:46px; height:46px; border-radius:12px; object-fit:contain;
          box-shadow: 0 0 10px rgba(73,211,255,0.25);
        }

        .fab-title{
          max-width: 36ch;            /* evita que sea muy largo */
          font-weight: 700; 
          font-size: .92rem;
          letter-spacing: .2px;
          color:#eaf4ff;
          opacity: .95;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .fab-title em{ font-style: normal; opacity:.8; }

        .hamb{ margin-left: 6px; display:flex; flex-direction:column; gap:5px; }
        .hamb i{
          display:block; width:22px; height:2px; border-radius:2px;
          background: #eaf3ff; transform-origin:left center; transition: transform .22s ease, opacity .22s ease;
        }
        .fab.open .hamb i:nth-child(1){ transform: rotate(40deg) translateY(7px); }
        .fab.open .hamb i:nth-child(2){ opacity:0; transform: scaleX(0); }
        .fab.open .hamb i:nth-child(3){ transform: rotate(-40deg) translateY(-7px); }

        /* Foco accesible SOLO con teclado */
        .fab:focus{ outline: none; }
        .fab:focus-visible{ outline:2px solid #4dd0ff; outline-offset:3px; }

        /* ===== DROP-UP ===== */
        .dropup{
          position:absolute;
          right: 0;
          bottom: 74px; /* aparece encima del FAB */
          display:flex; flex-direction:column; gap:8px;
          padding: 12px;
          min-width: 240px;
          background: rgba(10,14,24,0.88);
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: 14px;
          box-shadow: 0 14px 40px rgba(0,0,0,0.55);
          pointer-events: none;
          opacity: 0;
          transform: translateY(8px) scale(.98);
          transition: opacity .18s ease, transform .18s ease;
        }
        .dropup.show{
          pointer-events: auto;
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        .dropup a{
          text-decoration:none;
          color:#dbe8ff;
          font-weight: 700;
          font-size: 1rem;
          padding: 10px 12px;
          border-radius: 10px;
          transition: background .18s ease, color .18s ease, transform .1s ease;
        }
        .dropup a:hover{ background: rgba(255,255,255,0.08); color:#fff; transform: translateX(2px); }
        .dropup a.active{
          color:#4dd0ff;
          background: rgba(77,208,255,0.12);
          border: 1px solid rgba(77,208,255,0.28);
        }
        /* Foco accesible en enlaces solo con teclado */
        .dropup a:focus{ outline: none; }
        .dropup a:focus-visible{ outline:2px solid #4dd0ff; outline-offset:2px; }

        /* Móvil: acorta el título para no tapar */
        @media (max-width: 780px){
          .fab{ height:64px; }
          .fab-title{
            max-width: 18ch;
            font-size: .86rem;
          }
        }
        @media (max-width: 480px){
          .fab-title{ display:none; }  /* solo logo + hamburguesa */
        }
      ` })] }));
};
export default Header;
