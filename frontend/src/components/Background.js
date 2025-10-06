import { jsx as _jsx } from "react/jsx-runtime";
// src/components/Background.tsx
import { useEffect, useRef } from "react";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MeteorWarp = ({ 
// defaults más tranquilos
quantity = 22, speedZ = 0.06, baseSize = 1.0, parallax = 0.6, color = "#E6F1FF", opacity = 0.9, fixed = true, // <- por defecto fijo en toda la app
zIndex = -2, interactive = false, // por defecto sin interacción
showTrails = false, // por defecto sin estelas
 }) => {
    const canvasRef = useRef(null);
    const wrapRef = useRef(null);
    const starsRef = useRef([]);
    const rafRef = useRef(null);
    const lastRef = useRef(performance.now());
    const mouseT = useRef({ x: 0, y: 0 });
    const mouse = useRef({ x: 0, y: 0 });
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d", { alpha: true });
        let w = 1, h = 1, dpr = Math.max(1, window.devicePixelRatio || 1);
        const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const farZ = 1.0, nearZ = 0.08;
        const respawn = () => ({
            x: (Math.random() * 2 - 1) * 1.1,
            y: (Math.random() * 2 - 1) * 1.1,
            z: farZ * (0.85 + Math.random() * 0.15),
            px: 0, py: 0,
            a: opacity * (0.4 + Math.random() * 0.6),
            s: 0.6 + Math.random() * 1.3,
        });
        const hexOrCssWithAlpha = (c, a) => {
            if (c.startsWith("#")) {
                const { r, g, b } = hexToRgb(c);
                return `rgba(${r},${g},${b},${clamp(a, 0, 1)})`;
            }
            if (c.startsWith("rgb("))
                return c.replace("rgb(", "rgba(").replace(")", `,${clamp(a, 0, 1)})`);
            if (c.startsWith("rgba("))
                return c.replace(/rgba\(([^)]+)\)/, (_m, inner) => {
                    const [r, g, b] = inner.split(",").slice(0, 3).map((s) => s.trim());
                    return `rgba(${r},${g},${b},${clamp(a, 0, 1)})`;
                });
            return c;
        };
        const resize = () => {
            if (fixed) {
                w = window.innerWidth;
                h = window.innerHeight;
            }
            else {
                const el = (wrapRef.current?.parentElement ?? document.body);
                const r = el.getBoundingClientRect();
                w = Math.max(1, Math.floor(r.width));
                h = Math.max(1, Math.floor(r.height));
            }
            dpr = Math.max(1, window.devicePixelRatio || 1);
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const arr = [];
            for (let i = 0; i < quantity; i++)
                arr.push(respawn());
            starsRef.current = arr;
        };
        const ro = new ResizeObserver(resize);
        if (!fixed && wrapRef.current?.parentElement)
            ro.observe(wrapRef.current.parentElement);
        window.addEventListener("resize", resize, { passive: true });
        resize();
        const onMove = (e) => {
            if (!interactive)
                return;
            const cx = w / 2, cy = h / 2;
            mouseT.current.x = clamp((e.clientX - cx) / cx, -1, 1);
            mouseT.current.y = clamp((e.clientY - cy) / cy, -1, 1);
        };
        if (interactive)
            window.addEventListener("mousemove", onMove, { passive: true });
        const draw = (ts) => {
            const dt = Math.min(0.033, (ts - lastRef.current) / 1000);
            lastRef.current = ts;
            // limpiar fondo: si no hay estelas, limpieza completa transparente
            ctx.globalCompositeOperation = "source-over";
            if (showTrails) {
                ctx.fillStyle = "rgba(0,0,0,0.08)";
                ctx.fillRect(0, 0, w, h);
            }
            else {
                ctx.clearRect(0, 0, w, h); // transparente; debajo ya hay negro del body
            }
            // parallax suave sólo si interactive
            if (interactive) {
                mouse.current.x += (mouseT.current.x - mouse.current.x) * 0.06;
                mouse.current.y += (mouseT.current.y - mouse.current.y) * 0.06;
            }
            else {
                mouse.current.x = 0;
                mouse.current.y = 0;
            }
            const f = Math.min(w, h) * 0.8;
            ctx.globalCompositeOperation = "lighter";
            const stars = starsRef.current;
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                s.z -= speedZ * dt;
                if (s.z <= nearZ) {
                    stars[i] = respawn();
                    continue;
                }
                const parX = (interactive ? mouse.current.x : 0) * parallax * (1 - s.z) * 0.8;
                const parY = (interactive ? mouse.current.y : 0) * parallax * (1 - s.z) * 0.8;
                const sx = (s.x + parX) * (f / s.z) + w / 2;
                const sy = (s.y + parY) * (f / s.z) + h / 2;
                // Estela (opcional)
                if (showTrails && s.px && s.py) {
                    ctx.lineWidth = Math.max(1, (baseSize * s.s) * (1.2 - s.z));
                    const grad = ctx.createLinearGradient(sx, sy, s.px, s.py);
                    grad.addColorStop(0, hexOrCssWithAlpha(color, s.a));
                    grad.addColorStop(1, hexOrCssWithAlpha(color, 0));
                    ctx.strokeStyle = grad;
                    ctx.beginPath();
                    ctx.moveTo(sx, sy);
                    ctx.lineTo(s.px, s.py);
                    ctx.stroke();
                }
                // “cabeza”
                const r = Math.max(0.6, baseSize * s.s * (1.1 - s.z) * 1.6);
                const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.5);
                g.addColorStop(0, hexOrCssWithAlpha(color, Math.min(1, s.a)));
                g.addColorStop(1, hexOrCssWithAlpha(color, 0));
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(sx, sy, r * 1.6, 0, Math.PI * 2);
                ctx.fill();
                s.px = sx;
                s.py = sy;
                if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) {
                    stars[i] = respawn();
                }
            }
            rafRef.current = requestAnimationFrame(draw);
        };
        if (!prefersReduced)
            rafRef.current = requestAnimationFrame(draw);
        else {
            ctx.clearRect(0, 0, w, h);
            for (const s of starsRef.current) {
                const sx = s.x * (Math.min(w, h) * 0.8 / s.z) + w / 2;
                const sy = s.y * (Math.min(w, h) * 0.8 / s.z) + h / 2;
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(sx, sy, baseSize * s.s, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        return () => {
            if (rafRef.current)
                cancelAnimationFrame(rafRef.current);
            window.removeEventListener("resize", resize);
            if (interactive)
                window.removeEventListener("mousemove", onMove);
            ro.disconnect();
        };
    }, [quantity, speedZ, baseSize, parallax, color, opacity, fixed, zIndex, interactive, showTrails]);
    return (_jsx("div", { ref: wrapRef, "aria-hidden": true, style: {
            position: fixed ? "fixed" : "absolute",
            inset: 0,
            zIndex,
            pointerEvents: "none",
            contain: "strict", // <- aísla del layout (no crea scroll)
            transform: "translateZ(0)", // compositor
        }, children: _jsx("canvas", { ref: canvasRef, style: {
                width: "100%",
                height: "100%",
                display: "block",
                /* sin background: el lienzo se limpia por frame y debajo el body es negro */
            } }) }));
};
function hexToRgb(hex) {
    const s = hex.replace("#", "");
    const full = s.length === 3 ? s.split("").map(c => c + c).join("") : s;
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
export default MeteorWarp;
