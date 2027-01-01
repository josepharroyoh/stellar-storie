// mapa.ts — prepara el mapa de la Tierra al publicar, no en el equipo de quien visita. De aquí sale un archivo pequeño que la escena solo tiene que leer
import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { Plugin } from "vite";

/* eslint-disable @typescript-eslint/no-explicit-any */
async function make() {
  const g = globalThis as any; g.window ??= g; g.self ??= g; let on = true; g.requestAnimationFrame = (f: any) => (on ? setTimeout(() => f(performance.now()), 1) : 0); g.cancelAnimationFrame = clearTimeout;
  const { default: Globe } = (await import("three-globe")) as any, { feature } = await import("topojson-client"), { mergeVertices } = await import("three/examples/jsm/utils/BufferGeometryUtils.js"), { bakeGlobe } = await import("./src/scene/bake");
  const topo = JSON.parse(readFileSync(createRequire(import.meta.url).resolve("world-atlas/countries-110m.json"), "utf8")), countries = (feature(topo, topo.objects.countries) as any).features as any[];
  // Paleta de países: cálidos y fríos que se distinguen entre sí sobre el azul del mar. El último es el borde
  const PAL = ["#ffc857", "#ff8a5b", "#7bd389", "#38b6a5", "#f26d85", "#b8de6f", "#e9a6e0", "#3a2c60"], hue = (n = "") => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 7; };
  const globe = new Globe({ animateIn: false, waitForGlobeReady: false }).showGraticules(false).showAtmosphere(false).polygonsData(countries).polygonCapColor((d: any) => PAL[hue(d.properties?.name)]).polygonSideColor(() => PAL[7]).polygonStrokeColor(() => "#282254").polygonAltitude(0.011).polygonsTransitionDuration(0);
  let objs: any[] = []; for (let i = 0; i < 400; i++) { await new Promise((r) => setTimeout(r, 25)); objs = []; globe.traverse((o: any) => { if (o.__globeObjType === "polygon") objs.push(o); }); if (objs.length === countries.length && objs.at(-1).children.some((o: any) => o.geometry?.attributes?.position)) break; }
  const { faces, lines } = bakeGlobe(globe, "polygon"); if (!faces || !lines) throw new Error("mapa: no salieron los países");
  on = false; // si no, la animación de la librería no dejaría terminar la publicación
  // Qué triángulos son de cada país, para levantar el que se toca
  const parts: number[] = new Array(countries.length * 2).fill(0); let at = 0;
  for (const o of objs) { const n = bakeGlobe(o, "polygon").faces?.attributes.position.count ?? 0, k = countries.indexOf(o.__data?.data ?? o.__data); parts[k * 2] = at; parts[k * 2 + 1] = n; at += n; }
  if (at !== faces.attributes.position.count) throw new Error("mapa: los países no cuadran");
  const { Color } = await import("three"), tones = PAL.map((c) => new Color(c)), a = mergeVertices(faces, 1e-4), b = mergeVertices(lines, 1e-4), S = 32000 / 104;
  const pos = (x: any) => Int16Array.from(x.attributes.position.array as Float32Array, (v) => Math.round(v * S)), col = a.attributes.color, nor = a.attributes.normal;
  const tone = new Uint8Array(col.count); for (let i = 0; i < col.count; i++) { let best = 9; tones.forEach((t, k) => { const d = Math.abs(t.r - col.getX(i)) + Math.abs(t.g - col.getY(i)) + Math.abs(t.b - col.getZ(i)); if (d < best) { best = d; tone[i] = k; } }); }
  const arrays = [pos(a), Int8Array.from(nor.array as Float32Array, (v) => Math.round(v * 127)), tone, Uint16Array.from(a.index!.array), pos(b), Uint16Array.from(b.index!.array)];
  // Cada número se guarda como diferencia con el anterior del mismo eje: así el archivo pesa mucho menos
  const less = <T extends Int16Array | Int8Array | Uint16Array>(x: T, step: number) => { for (let i = x.length - 1; i >= step; i--) x[i] -= x[i - step]; const y = x.slice() as T, n = x.length / step; for (let i = 0; i < x.length; i++) y[(i % step) * n + Math.floor(i / step)] = x[i]; x.set(y); };
  less(arrays[0] as Int16Array, 3); less(arrays[1] as Int8Array, 3); less(arrays[3] as Uint16Array, 1); less(arrays[4] as Int16Array, 3); less(arrays[5] as Uint16Array, 1);
  const head = Buffer.from(JSON.stringify({ parts, pal: PAL, len: arrays.map((x) => x.length) })), pad = (x: Uint8Array) => Buffer.concat([x, Buffer.alloc((4 - (x.length % 4)) % 4)]), size = Buffer.alloc(4); size.writeUInt32LE(head.length);
  return gzipSync(Buffer.concat([size, pad(head), ...arrays.map((x) => pad(new Uint8Array(x.buffer, x.byteOffset, x.byteLength)))]), { level: 9 });
}

export function mapa(): Plugin {
  const id = "virtual:mapa"; let file: Promise<Buffer> | null = null, live = false;
  return {
    name: "mapa", configResolved(c) { live = c.command === "serve"; }, resolveId(x) { return x === id ? "\0" + id : null; },
    async load(x) { if (x !== "\0" + id) return null; const data = await (file ??= make()); if (live) return `export default "data:application/octet-stream;base64,${data.toString("base64")}"`; return `export default import.meta.ROLLUP_FILE_URL_${this.emitFile({ type: "asset", name: "mapa.bin", source: data })}`; },
  };
}
