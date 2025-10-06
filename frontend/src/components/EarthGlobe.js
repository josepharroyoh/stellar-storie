import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/components/EarthGlobe.tsx
import { useEffect, useRef, useState } from "react";
import Globe from "globe.gl";
import { feature } from "topojson-client";
const COUNTRIES_TOPO = "https://unpkg.com/world-atlas@2/countries-110m.json";
// Datos para las auroras (ESTA SECCIÓN ESTÁ ELIMINADA EN LA VERSIÓN ORIGINAL)
const AURORAS_DATA = [];
export default function EarthGlobe({ vh = 68, widthVw = 44, offsetTopVh = 3, offsetLeftVw = 1.5, autoRotate = true, autoRotateSpeed = 0.7, onCountryClick, }) {
    const containerRef = useRef(null);
    const globeRef = useRef(null);
    const [altitude, setAltitude] = useState(2.0);
    const loadCountries = async () => {
        const res = await fetch(COUNTRIES_TOPO);
        const topo = (await res.json());
        // Corregido el error de conversión de tipo
        const fc = feature(topo, topo.objects.countries);
        return fc.features;
    };
    const colorFromName = (name, alpha = 0.55) => {
        if (!name)
            return `hsla(210, 20%, 40%, ${alpha})`;
        let h = 0;
        for (let i = 0; i < name.length; i++)
            h = (h * 31 + name.charCodeAt(i)) >>> 0;
        h = h % 360;
        return `hsla(${h}, 60%, 50%, ${alpha})`;
    };
    // --- Zoom con botones ---
    const applyPOV = (a) => {
        const g = globeRef.current;
        if (!g)
            return;
        const curr = g.pointOfView();
        g.pointOfView({ lat: curr.lat, lng: curr.lng, altitude: a }, 280);
    };
    const zoomIn = () => {
        const next = Math.max(0.9, +(altitude - 0.2).toFixed(2));
        setAltitude(next);
        applyPOV(next);
    };
    const zoomOut = () => {
        const next = Math.min(5, +(altitude + 0.2).toFixed(2));
        setAltitude(next);
        applyPOV(next);
    };
    useEffect(() => {
        if (!containerRef.current)
            return;
        const globe = new Globe(containerRef.current)
            .backgroundColor("rgba(0,0,0,0)")
            .globeImageUrl("//unpkg.com/three-globe/example/img/earth-dark.jpg")
            .bumpImageUrl("//unpkg.com/three-globe/example/img/earth-topology.png")
            .showGraticules(true)
            .atmosphereColor("#94d3ff")
            .atmosphereAltitude(0.14)
            .pointOfView({ lat: 8, lng: -60, altitude }, 0);
        globe.controls().autoRotate = autoRotate;
        globe.controls().autoRotateSpeed = autoRotateSpeed;
        globe.controls().enableZoom = false;
        globeRef.current = globe;
        loadCountries().then((features) => {
            globe
                .polygonsData(features)
                // Corregida la función para el color, ya no usa polygonHoverObject
                .polygonCapColor((d) => colorFromName(d?.properties?.name, 0.55))
                .polygonSideColor(() => "rgba(0,0,0,0.10)")
                .polygonStrokeColor(() => "rgba(220,230,255,0.35)")
                // Corregida la función para la altitud, estableciendo un valor base
                .polygonAltitude(() => 0.006)
                // Esta es la función que maneja el "hover" y eleva el polígono
                .onPolygonHover((d, prevD) => {
                if (d !== prevD) {
                    globe.polygonAltitude((f) => (f === d ? 0.02 : 0.006));
                    globe.polygonCapColor((f) => colorFromName(f?.properties?.name, f === d ? 0.72 : 0.55));
                }
            })
                .onPolygonClick((d) => {
                const { lat, lng } = centroid(d);
                globe.pointOfView({ lat, lng, altitude: 1.5 }, 650);
                onCountryClick?.(d);
            });
            const labels = features.map((f) => {
                const c = centroid(f);
                return { text: f?.properties?.name, lat: c.lat, lng: c.lng };
            });
            globe
                .labelsData(labels)
                .labelText((d) => d.text)
                .labelLat((d) => d.lat)
                .labelLng((d) => d.lng)
                .labelAltitude(0.015)
                .labelDotRadius(0)
                .labelSize(0.9)
                .labelColor(() => "rgba(245,250,255,0.9)")
                .labelsTransitionDuration(0);
        });
        const resize = () => {
            const w = Math.round((widthVw / 100) * window.innerWidth);
            const h = Math.round((vh / 100) * window.innerHeight);
            globe.width(w);
            globe.height(h);
        };
        resize();
        window.addEventListener("resize", resize);
        return () => {
            window.removeEventListener("resize", resize);
            if (containerRef.current) {
                while (containerRef.current.firstChild) {
                    containerRef.current.removeChild(containerRef.current.firstChild);
                }
            }
        };
    }, [vh, widthVw, autoRotate, autoRotateSpeed]);
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: "earth-globe-wrap left-pack", style: {
                    height: `${vh}svh`,
                    width: `${widthVw}vw`,
                    marginTop: `${offsetTopVh}svh`,
                    marginLeft: `${offsetLeftVw}vw`,
                }, children: [_jsx("div", { ref: containerRef, className: "earth-globe-canvas" }), _jsxs("div", { className: "earth-zoom side-tight", children: [_jsx("button", { onClick: zoomIn, children: "+" }), _jsx("button", { onClick: zoomOut, children: "\u2212" })] })] }), _jsx("style", { children: `
        .earth-globe-wrap {
          position: relative;
          border-radius: 20px;
          overflow: visible;
          background: transparent;
          box-shadow: none;
        }
        .earth-globe-canvas { width: 100%; height: 100%; }

        .earth-zoom {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          display: flex; flex-direction: column; gap: 6px;
          z-index: 2;
        }
        .earth-zoom.side-tight { right: -16px; }

        .earth-zoom button {
          width: 32px; height: 32px;
          border-radius: 10px;
          border: 1px solid rgba(140,180,255,0.35);
          background: rgba(12,30,60,0.78);
          color: #e7f1ff;
          font-size: 16px; line-height: 1;
          cursor: pointer;
          backdrop-filter: blur(4px);
        }
        .earth-zoom button:hover {
          background: rgba(20,50,95,0.9);
        }
      ` })] }));
}
function centroid(feature) {
    const geom = feature?.geometry;
    if (!geom)
        return { lat: 0, lng: 0 };
    const coords = geom.type === "Polygon" ? geom.coordinates[0] : geom.coordinates[0][0];
    let x = 0, y = 0, z = 0;
    coords.forEach(([lon, lat]) => {
        const la = (lat * Math.PI) / 180;
        const lo = (lon * Math.PI) / 180;
        x += Math.cos(la) * Math.cos(lo);
        y += Math.cos(la) * Math.sin(lo);
        z += Math.sin(la);
    });
    const n = coords.length || 1;
    x /= n;
    y /= n;
    z /= n;
    const hyp = Math.sqrt(x * x + y * y);
    return {
        lat: (Math.atan2(z, hyp) * 180) / Math.PI,
        lng: (Math.atan2(y, x) * 180) / Math.PI,
    };
}
