// src/scene/mapa.ts — trae el mapa de la Tierra ya preparado (sale de /mapa.ts al publicar)
import url from "virtual:mapa";

type Mapa = { parts: number[]; pal: string[]; pos: Int16Array; nor: Int8Array; tone: Uint8Array; tri: Uint16Array; line: Int16Array; seg: Uint16Array };
const unzip = async (r: Response): Promise<ArrayBuffer> => {
  if (typeof DecompressionStream !== "undefined" && r.body) return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const { gunzipSync } = await import("three/examples/jsm/libs/fflate.module.js"); return gunzipSync(new Uint8Array(await r.arrayBuffer())).slice().buffer as ArrayBuffer;
};
let got: Promise<Mapa> | null = null;
export const mapa = () => (got ??= (async () => {
  const buf = await unzip(await fetch(url)), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as { parts: number[]; pal: string[]; len: number[] };
  const up = (x: number) => x + ((4 - (x % 4)) % 4); let at = 4 + up(n); const next = <T,>(T: new (b: ArrayBuffer, o: number, l: number) => T, l: number, size: number) => { const a = new T(buf, at, l); at += up(l * size); return a; }, l = head.len;
  // Los números vienen como diferencias con el anterior del mismo eje
  const sum = <T extends Int16Array | Int8Array | Uint16Array>(x: T, step: number) => { const y = x.slice() as T, k = x.length / step; for (let i = 0; i < y.length; i++) { y[i] = x[(i % step) * k + Math.floor(i / step)]; if (i >= step) y[i] += y[i - step]; } return y; };
  return { ...head, pos: sum(next(Int16Array, l[0], 2), 3), nor: sum(next(Int8Array, l[1], 1), 3), tone: next(Uint8Array, l[2], 1), tri: sum(next(Uint16Array, l[3], 2), 1), line: sum(next(Int16Array, l[4], 2), 3), seg: sum(next(Uint16Array, l[5], 2), 1) };
})().catch((e) => { got = null; throw e; }));
/** Las posiciones vienen en números enteros: hay que dividirlas por esto */
export const MAP_SCALE = 32000 / 104;
