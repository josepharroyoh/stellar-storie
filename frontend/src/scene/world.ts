// src/scene/world.ts — un solo mundo 3D: el Sol, el viaje y la Tierra, con la granja y la ciudad sobre su superficie.
// SHOTS dice qué se ve en cada momento; anime.js lleva la cámara, la luz y a Cori de uno a otro.
import * as THREE from "three";
import { feature } from "topojson-client";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { animate, createTimeline } from "animejs";
// @ts-ignore: el mapa viaja con la página, no se pide a otro servidor
import topo from "world-atlas/countries-110m.json";
import iso from "./iso.json";
import * as S from "./shaders";
import { TILE, canvasTex, ground, makeCity, makeCloudSea, makeEarthClouds, makeFarm, makeISS, makePlane, rowBend } from "./models";
import type { Pop } from "./models";
import { bake, inside } from "./bake";
import { MAP_SCALE, mapa } from "./mapa";
import { drawFace } from "./face";
import type { Mood } from "./face";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type T3 = [number, number, number];
type Place = "space" | "iss" | "sky" | "farm" | "city";
type Shot = {
  at: Place; pos: T3; look: T3; pivot: T3; cori: [number, number, number, number]; mark: T3;
  sky: [string, string, string]; hor: number; stars: number; sun: [string, number]; key: T3; hemi: [string, string, number]; fog: number;
  bloom: number; aurora: number; field: number; wind: number; tail: number; mood: Mood; wide?: number; tall?: Partial<Shot>;
};
// Las posiciones van en el sistema del lugar: x a la derecha, y hacia arriba, z hacia quien mira. En "space", son las del mundo.
// Cori va en la pantalla: x, y (de -1 a 1), a qué distancia de la cámara y tamaño.
const SUN = V(-1500, 0, 0), SUN_R = 170;
const NIGHT: [string, string, string] = ["#05061a", "#090c2c", "#101746"];
export const SHOTS: Shot[] = [
  { at: "space", pos: [-1650, 60, 700], look: [-1272, 14, 234], pivot: [-1500, 0, 0], cori: [0.13, -0.04, 420, 0.46], mark: [-1330, 118, 260],
    sky: ["#0b0418", "#1a0820", "#2a0c1c"], hor: 0, stars: 0.9, sun: ["#ffd9a0", 3], key: [-1, 0.3, 0.6], hemi: ["#6a6fc0", "#2a1440", 1.2], fog: 9000, bloom: 0.5, aurora: 0.6, field: 0, wind: 0.9, tail: 1.1, mood: "happy", wide: 2.5,
    tall: { pos: [-1900, 330, 300], look: [-1360, 135, 125], cori: [0.14, 0.2, 420, 0.36], mark: [-1500, 268, 190], wide: 1.8 } },
  { at: "space", pos: [-700, 70, 330], look: [-330, 24, 100], pivot: [0, 0, 0], cori: [-0.36, 0, 330, 0.42], mark: [-440, 84, 88],
    sky: ["#04061c", "#070d30", "#0c1748"], hor: 0, stars: 1, sun: ["#ffe6bf", 3.2], key: [-1, 0.35, 0.75], hemi: ["#86a0ff", "#1a1550", 1.3], fog: 9000, bloom: 0.45, aurora: 0.7, field: 0, wind: 1, tail: 1.8, mood: "curious", wide: 2.2,
    tall: { pos: [-700, 230, 310], look: [-193, 92, 20], cori: [-0.4, 0.4, 330, 0.32], mark: [40, 118, 60], wide: 1.8 } },
  { at: "iss", pos: [1.2, 7.2, 23], look: [-2.8, 0.1, 0], pivot: [0, 0, 0], cori: [-0.7, 0.36, 44, 0.42], mark: [1.9, 2.3, 1.5],
    sky: ["#04061c", "#081036", "#0e2163"], hor: -0.3, stars: 1, sun: ["#fff0d6", 2.9], key: [-0.6, 0.5, 0.8], hemi: ["#b5c5ff", "#3a62c8", 1.35], fog: 9000, bloom: 0.35, aurora: 0, field: 0, wind: 0.8, tail: 1.5, mood: "worried", wide: 2.3,
    tall: { pos: [1.5, 10, 31], look: [0, 2.2, 0], cori: [-0.55, 0.66, 60, 0.26] } },
  { at: "sky", pos: [5, 3.2, 19], look: [-0.6, 0.2, 0], pivot: [0, 0, 0], cori: [-0.74, 0.5, 60, 0.4], mark: [2.2, 2.6, 0],
    sky: ["#1650c4", "#4796ee", "#a9d8ff"], hor: -0.16, stars: 0, sun: ["#fff1d6", 2.0], key: [-0.6, 0.85, 0.65], hemi: ["#cfe6ff", "#6f9df0", 1.05], fog: 150, bloom: 0.1, aurora: 0, field: 0, wind: 0.35, tail: 1.3, mood: "worried", wide: 2.1,
    tall: { pos: [6, 4.4, 26], look: [0.2, -2.2, 0], cori: [-0.5, 0.66, 60, 0.28] } },
  { at: "farm", pos: [2.5, 10.5, 22.5], look: [1.2, 2.6, -2.5], pivot: [2, 1, 0], cori: [-0.4, 0.66, 80, 0.36], mark: [4.4, 5.6, 0.6],
    sky: ["#2a76d8", "#6fbdf5", "#ffe9c4"], hor: -0.2, stars: 0, sun: ["#fff0cc", 2.9], key: [-0.7, 0.9, 0.5], hemi: ["#dcefff", "#a6c98a", 1.2], fog: 130, bloom: 0.15, aurora: 0, field: 0, wind: 0, tail: 1.2, mood: "worried", wide: 2.0,
    tall: { pos: [4, 13, 28], look: [3.4, 3.8, -2.5], cori: [-0.5, 0.62, 80, 0.26] } },
  { at: "city", pos: [0.6, 5.8, 21], look: [0.4, 4.1, -3], pivot: [0, 2, -2], cori: [-0.2, 0.64, 90, 0.36], mark: [-9, 6.2, -2],
    sky: NIGHT, hor: -0.2, stars: 0.85, sun: ["#a9c0ff", 1.7], key: [-0.45, 0.8, 0.75], hemi: ["#7fa0ff", "#3b3f95", 1.25], fog: 190, bloom: 0.3, aurora: 1, field: 0, wind: 0, tail: 1.6, mood: "wow", wide: 2.05,
    tall: { pos: [0.4, 8, 32], look: [0.4, 6.4, -3], cori: [-0.35, 0.6, 90, 0.28] } },
  { at: "space", pos: [-222, 155, 405], look: [26, 6, 20], pivot: [0, 0, 0], cori: [0.52, 0.26, 330, 0.44], mark: [-60, 96, 70],
    sky: ["#03071a", "#07142f", "#0a2a48"], hor: 0, stars: 1, sun: ["#ffe9c8", 2.9], key: [-0.7, 0.5, 0.75], hemi: ["#8fb2ff", "#25306e", 1.35], fog: 9000, bloom: 0.45, aurora: 1.1, field: 0.55, wind: 0.3, tail: 1.4, mood: "thoughtful", wide: 2.0,
    tall: { pos: [-200, 170, 520], look: [14, 38, 0], cori: [0.42, 0.62, 330, 0.3], mark: [-72, 92, 60] } },
];

const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export type WorldHooks = { free: () => DOMRect | undefined; card: () => HTMLElement | null; mark: (x: number, y: number) => void; country: (name: string, x: number, y: number) => void; ready: () => void };

export function createWorld(el: HTMLElement, hooks: WorldHooks, first: number, lang0: string) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  gl.debug.checkShaderErrors = false; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); el.appendChild(gl.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.5, 6000), time = { value: 0 };
  scene.fog = new THREE.Fog("#000", 40, 9000);
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(gl, rt); composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.6, 1); composer.addPass(bloom); composer.addPass(new OutputPass());

  const uni = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
  const sh = (vertexShader: string, fragmentShader: string, u: Record<string, unknown> = {}, p: THREE.ShaderMaterialParameters = {}) =>
    new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { o: { value: 1 }, hit: { value: 0 }, ...uni(u), t: time }, transparent: true, depthWrite: false, ...p });
  const ADD: THREE.ShaderMaterialParameters = { blending: THREE.AdditiveBlending, side: THREE.DoubleSide };

  // Cielo, luz y viento solar
  const cube = new THREE.WebGLCubeRenderTarget(1024, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  let starry = async () => {};
  { const tmp = new THREE.Scene(), g = new THREE.BoxGeometry(10, 10, 10), m = new THREE.ShaderMaterial({ vertexShader: S.starsVert, fragmentShader: S.starsFrag, side: THREE.BackSide }); tmp.add(new THREE.Mesh(g, m)); starry = async () => {
    // Cada cara del cielo en su propio cuadro, para no frenar la pantalla de carga
    const cc = new THREE.CubeCamera(0.1, 50, cube); cc.coordinateSystem = gl.coordinateSystem; cc.updateCoordinateSystem(); cc.updateMatrixWorld();
    for (let i = 0; i < 6; i++) { if (dead) return; cube.texture.generateMipmaps = i === 5; gl.setRenderTarget(cube, i); gl.render(tmp, cc.children[i] as THREE.Camera); gl.setRenderTarget(null); if (i % 2) await breathe(); }
    g.dispose(); m.dispose();
  }; }
  const skyM = sh(S.skyVert, S.skyFrag, { map: cube.texture, up: V(0, 1, 0), top: new THREE.Color(), mid: new THREE.Color(), low: new THREE.Color(), stars: 1, hor: 0 }, { side: THREE.BackSide, transparent: false, depthTest: false });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skyM); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const hemi = new THREE.HemisphereLight(); scene.add(hemi);
  const key = new THREE.DirectionalLight(); key.shadow.mapSize.set(1536, 1536); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05; key.shadow.radius = 5; scene.add(key, key.target);
  Object.assign(key.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 140 });
  const N = 520, wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); wg.setAttribute("seed", new THREE.BufferAttribute(new Float32Array(N * 4).map(() => Math.random()), 4));
  const windM = sh(S.windVert, S.windFrag, { at: V(), size: V(1, 1, 1), dir: V(1, 0.02, 0), px: 1 }, ADD); const wind = new THREE.Points(wg, windM); wind.frustumCulled = false; wind.renderOrder = 4; scene.add(wind);

  // Sol
  const sunG = new THREE.Group(); sunG.position.copy(SUN); scene.add(sunG); const quad = new THREE.PlaneGeometry(2, 2);
  const sunM = sh(S.sunVert, S.sunFrag, {}, { transparent: false, depthWrite: true }); const sunBall = new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 96, 64), sunM); sunG.add(sunBall);
  const corM = sh(S.quadVert, S.coronaFrag, {}, ADD); const corona = new THREE.Mesh(quad, corM); corona.scale.setScalar(SUN_R / 0.42); corona.renderOrder = 1; sunG.add(corona);
  const loopM = sh(S.quadVert, S.loopFrag, {}, ADD); const loops: THREE.Mesh[] = [];
  for (const [a, b, r, w] of [[0.02, 0.62, 30, 3.2], [-0.1, 0.05, 20, 2.4], [0.08, -0.5, 26, 2.8], [2.95, 0.75, 34, 3.4], [3.05, -0.3, 24, 2.6]]) { const n = V(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)); const m = new THREE.Mesh(new THREE.TorusGeometry(r, w, 12, 60, Math.PI), loopM); m.position.copy(n).multiplyScalar(SUN_R * 0.985); m.quaternion.setFromUnitVectors(V(0, 1, 0), n); m.rotateY(a * 5); m.renderOrder = 2; sunG.add(m); loops.push(m); }

  // Tierra
  const earth = new THREE.Group(); scene.add(earth); const BASE = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0.28, -0.2)); earth.quaternion.copy(BASE);
  const countries = (feature(topo as any, (topo as any).objects.countries) as any).features as any[];
  const centre = (f: any): [number, number] => {
    const g = f.geometry, ring: number[][] = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map((p: any) => p[0]).sort((a: any, b: any) => b.length - a.length)[0], v = V();
    ring.forEach(([lo, la]) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180; v.add(V(Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a))); });
    return [Math.atan2(v.z, Math.hypot(v.x, v.y)) * 180 / Math.PI, Math.atan2(v.y, v.x) * 180 / Math.PI];
  };
  countries.forEach((f) => { f.c = centre(f); });
  let names: Intl.DisplayNames | null = null;
  const nameOf = (f: any): string => { const a = (iso as Record<string, string>)[String(f.id ?? "").padStart(3, "0")]; try { return (a && names?.of(a)) || f.properties.name; } catch { return f.properties.name; } };
  const labels = () => countries.map((f) => ({ text: nameOf(f), lat: f.c[0], lng: f.c[1], s: 1.35 * Math.min(1.7, 0.75 + Math.sqrt(JSON.stringify(f.geometry).length) / 170) }));
  const setNames = (l: string) => { try { names = new Intl.DisplayNames([l === "pt" ? "pt-BR" : l], { type: "region" }); } catch { names = null; } };
  setNames(lang0);
  let hover: any = null;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(100, 90, 45), new THREE.MeshStandardMaterial({ color: "#1f7fd6", roughness: 0.42, emissive: "#0a3a86", emissiveIntensity: 0.35 })); earth.add(globe);
  const coords = (lat: number, lng: number, r: number) => { const p = (90 - lat) * Math.PI / 180, q = (90 - lng) * Math.PI / 180; return V(r * Math.sin(p) * Math.cos(q), r * Math.cos(p), r * Math.sin(p) * Math.sin(q)); };
  // Los 177 países son dos dibujos, tierra y fronteras, que llegan ya preparados en un archivo
  const landG = new THREE.Group(), text = new THREE.Group(), words = new Map<string, THREE.Mesh>(), lift = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: "#fffbe8", emissive: "#fff3c8", emissiveIntensity: 0.35, roughness: 0.8 })); lift.visible = false; earth.add(landG, text, lift);
  const caps = new Map<any, [number, number]>(), faces = new THREE.BufferGeometry(); let tongue = lang0;
  const loadMap = async () => {
    const m = await mapa(), n = m.tone.length, pal = m.pal.map((c) => new THREE.Color(c)), rgb = new Float32Array(n * 3), whole = (a: Int16Array) => Float32Array.from(a, (x) => x / MAP_SCALE); for (let i = 0; i < n; i++) pal[m.tone[i]].toArray(rgb, i * 3);
    faces.setAttribute("position", new THREE.BufferAttribute(whole(m.pos), 3)); faces.setAttribute("normal", new THREE.BufferAttribute(Float32Array.from(m.nor, (x) => x / 127), 3)); faces.setAttribute("color", new THREE.BufferAttribute(rgb, 3)); faces.setIndex(new THREE.BufferAttribute(m.tri, 1));
    const line = new THREE.BufferGeometry(); line.setAttribute("position", new THREE.BufferAttribute(whole(m.line), 3)); line.setIndex(new THREE.BufferAttribute(m.seg, 1)); countries.forEach((f, i) => { if (m.parts[i * 2 + 1]) caps.set(f, [m.parts[i * 2], m.parts[i * 2 + 1]]); });
    landG.add(new THREE.Mesh(faces, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), new THREE.LineSegments(line, new THREE.LineBasicMaterial({ color: "#282254", transparent: true, opacity: 0.6 })));
    lift.geometry.attributes = { position: faces.attributes.position, normal: faces.attributes.normal }; lift.geometry.setIndex(faces.index);
  };
  // Los nombres se escriben todos en una sola imagen por idioma, y cada país muestra su trozo
  const showNames = () => {
    setNames(tongue); if (!words.has(tongue)) {
      const PX = 46, ROW = 62, WIDE = 2048, list = labels(), spots: [number, number, number][] = []; let x = 0, y = 0;
      const tex = canvasTex(WIDE, 2048, (c) => { c.font = `700 ${PX}px Andika,"Trebuchet MS",sans-serif`; c.fillStyle = "#1e1842"; c.textBaseline = "middle"; for (const l of list) { const w = Math.ceil(c.measureText(l.text).width) + 8; if (x + w > WIDE) { x = 0; y += ROW; } c.fillText(l.text, x + 4, y + ROW / 2); spots.push([x, y, w]); x += w; } }); tex.anisotropy = 4;
      const p = new Float32Array(list.length * 12), uv = new Float32Array(list.length * 8), ix: number[] = [];
      list.forEach((l, i) => { const [sx, sy, w] = spots[i], k = l.s * 2 * Math.PI * 100 / 360 * 1.36 / PX, o = coords(l.lat, l.lng, 101.6), n = o.clone().normalize(), e = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(e);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], j) => { o.clone().addScaledVector(e, a * w * k / 2).addScaledVector(u, b * ROW * k / 2).toArray(p, i * 12 + j * 3); uv[i * 8 + j * 2] = (sx + (a > 0 ? w : 0)) / WIDE; uv[i * 8 + j * 2 + 1] = 1 - (sy + (b < 0 ? ROW : 0)) / 2048; }); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.renderOrder = 1; words.set(tongue, m); text.add(m); if (live) gl.initTexture(tex);
    }
    words.forEach((m, l) => { m.visible = l === tongue; });
  };
  const airM = sh(S.airVert, S.airFrag, { col: new THREE.Color("#7cc4ff") }, { side: THREE.BackSide, blending: THREE.AdditiveBlending }); const air = new THREE.Mesh(new THREE.SphereGeometry(116, 64, 48), airM); earth.add(air);
  const puffs = makeEarthClouds(); earth.add(puffs);
  const aur = sh(S.auroraVert, S.auroraFrag, {}, ADD), la = 66 * Math.PI / 180, ovals = new THREE.Group(); earth.add(ovals);
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(103 * Math.cos(la), 103 * Math.cos(la), 30, 160, 8, true), aur); m.position.y = s * (103 * Math.sin(la) + 13); if (s < 0) m.rotation.x = Math.PI; m.renderOrder = 6; ovals.add(m); }
  // Campo magnético: arcos por los que resbala la energía hasta los polos
  const fieldG = new THREE.Group(); scene.add(fieldG); const fieldM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#59dcff"), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const beads: { m: THREE.Mesh; c: THREE.CatmullRomCurve3; p: number }[] = [], beadM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#a6ffe0").multiplyScalar(2), transparent: true });
  for (const L of [1.55, 2.0, 2.6]) for (let q = 0; q < 6; q++) { const a = q * Math.PI / 3 + L, out = V(Math.cos(a), 0, Math.sin(a)), m = Math.acos(Math.sqrt(1.02 / L)), pts: THREE.Vector3[] = [], k = 1 + (L - 1) * 0.5 * out.x; for (let i = 0; i <= 40; i++) { const b = -m + (2 * m * i) / 40, r = 100 * L * Math.cos(b) ** 2; pts.push(out.clone().multiplyScalar(r * Math.cos(b) * k).setY(r * Math.sin(b))); } const cv = new THREE.CatmullRomCurve3(pts); const tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 56, 0.42, 5), fieldM); tube.renderOrder = 5; fieldG.add(tube); for (let b = 0; b < 2; b++) { const d = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), beadM); fieldG.add(d); beads.push({ m: d, c: cv, p: Math.random() }); } }
  fieldG.quaternion.copy(BASE);

  // Lugares: cada uno con su vertical y su "adelante"
  const spot = (lat: number, lng: number) => coords(lat, lng, 1).applyQuaternion(BASE);
  const pole = V(0, 1, 0).applyQuaternion(BASE);
  const frame = (n: THREE.Vector3, r: number, ahead: THREE.Vector3) => { const f = ahead.clone().addScaledVector(n, -ahead.dot(n)).normalize(), right = f.clone().cross(n); return new THREE.Matrix4().makeBasis(right, n, f.clone().negate()).setPosition(n.clone().multiplyScalar(r)); };
  const nISS = V(-0.42, 0.62, 0.66).normalize(), nSky = V(-0.55, 0.72, 0.42).normalize();
  const PLACE: Record<Place, THREE.Matrix4> = { space: new THREE.Matrix4(), iss: frame(nISS, 111, V(0.5, 0.3, -1)), sky: frame(nSky, 124, V(0.4, 0.2, -1)), farm: frame(spot(41, -98), 101.4, V(0.2, 0.4, -1)), city: frame(spot(54, -73), 101.4, pole) };
  const put = (o: THREE.Object3D, p: Place) => { const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(PLACE[p]); g.add(o); scene.add(g); return g; };

  const iss = makeISS(), issG = put(iss.g, "iss"); iss.g.rotation.set(0.1, -0.3, 0.06);
  const shM = sh(S.shieldVert, S.shieldFrag, {}, { blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); const shield = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), shM); shield.scale.set(10.4, 5.9, 6); shield.renderOrder = 8; iss.g.add(shield);
  const jet = makePlane(), jetRig = new THREE.Group(); jetRig.add(jet.g); jetRig.rotation.set(0.26, 0.4, 0.05); jetRig.scale.setScalar(1.08); const jetG = put(jetRig, "sky"), seaC = makeCloudSea(); jetG.add(seaC.g);
  const farm = makeFarm(), farmG = put(farm.g, "farm"), city = makeCity(), cityG = put(city.g, "city");
  // La lámpara de la ciudad cuelga del mundo y solo se enciende allí: si apareciera y desapareciera, habría que preparar cada material dos veces
  let lamp: THREE.PointLight | null = null; cityG.traverse((o) => { if ((o as THREE.PointLight).isPointLight) lamp = o as THREE.PointLight; }); const glow = lamp as THREE.PointLight | null, shine = glow?.intensity ?? 0; if (glow) scene.attach(glow);
  const curtains = [[0, -58, 150, 40, 9, 0], [-14, -72, 180, 52, 14, 2.1], [20, -86, 200, 62, 18, 4.4]].map(([x, z, w, h, y, ph]) => { const m = sh(S.curtainVert, S.curtainFrag, { ph }, ADD); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 140, 6), m); p.position.set(x, y + h / 2 - 9, z); p.renderOrder = 1; p.frustumCulled = false; city.g.add(p); return m; });
  bake(iss.g, [...iss.wings, iss.arm, iss.head]); bake(jet.g); bake(farm.tractor, [...farm.wheels, farm.farmer.g, farm.farmer.head, farm.farmer.l, farm.farmer.r]);
  [...farm.pops, farm.sat].forEach((o) => bake(o, [farm.blades, ...farm.sheep])); const folk = [city.op, ...city.crowd]; city.pops.forEach((o) => bake(o, folk.flatMap((p) => [p.g, p.head, p.l, p.r])));
  const groups: Record<Place, THREE.Object3D | null> = { space: null, iss: issG, sky: jetG, farm: farmG, city: cityG };
  for (const m of [farm, city]) m.pops.forEach((o) => { o.userData.s0 = o.scale.x; });

  // Cori
  const cori = new THREE.Group(); scene.add(cori); const coriM = sh(S.quadVert, S.coriFrag, { d: new THREE.Vector2(1, 0), len: 1.2 }); const body = new THREE.Mesh(quad, coriM); body.scale.setScalar(2.2); body.renderOrder = 14; cori.add(body);
  const faceT = canvasTex(256, 256, () => {}), faceC = (faceT.image as HTMLCanvasElement).getContext("2d")!; const face = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: faceT, transparent: true, depthWrite: false, fog: false })); face.renderOrder = 15; face.position.z = 0.02; cori.add(face);

  // Bruma: al pasar de un lugar a otro tapa el cambio de decorado. Cori la cruza por delante
  const mistM = sh(S.mistVert, S.mistFrag, { mid: skyM.uniforms.mid.value, low: skyM.uniforms.low.value, wide: 1 }, { depthTest: false }), mist = new THREE.Mesh(quad, mistM), haze = { a: 0 }; mist.frustumCulled = false; mist.renderOrder = 13; scene.add(mist);

  // ——— Estado: una lista de números por momento ———
  let W = 1, H = 1, fw = 1, fh = 1, y0 = 0, step = first, tall = false;
  const merged = (i: number): Shot => { const s = SHOTS[i]; return tall && s.tall ? { ...s, ...s.tall } : s; };
  const world = (s: Shot, p: T3) => V(...p).applyMatrix4(PLACE[s.at]);
  const lk = new THREE.Matrix4(), T15 = Math.tan(15 * Math.PI / 180);
  const target = (i: number) => {
    const s = merged(i), n = s.at === "space" ? V(0, 1, 0) : V(0, 1, 0).transformDirection(PLACE[s.at]);
    const look = world(s, s.look), pivot = world(s, s.pivot); let pos = world(s, s.pos);
    const need = tall ? (s.wide ?? 2) * 0.52 : s.wide ?? 2, k = Math.max(1, Math.pow(need / (fw / fh), 0.85)); pos = look.clone().add(pos.sub(look).multiplyScalar(k));
    const q = new THREE.Quaternion().setFromRotationMatrix(lk.lookAt(pos, look, n)); const col = (h: string) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
    const [cx, cy, cd] = s.cori, cori = pos.clone().add(V(cx * T15 * cd * fw / fh, cy * T15 * cd, -cd).applyQuaternion(q));
    const kd = V(...s.key).transformDirection(PLACE[s.at]);
    return { pos, q, n, pivot, cori, kd, v: [...col(s.sky[0]), ...col(s.sky[1]), ...col(s.sky[2]), ...col(s.sun[0]), ...col(s.hemi[0]), ...col(s.hemi[1]), s.hor, s.stars, s.sun[1], s.hemi[2], Math.log(s.fog), s.aurora, s.field, s.wind, s.tail, Math.log(s.cori[3] * T15 * s.cori[2]), s.bloom] };
  };
  type St = ReturnType<typeof target>;
  const copy = (a: St): St => ({ pos: a.pos.clone(), q: a.q.clone(), n: a.n.clone(), pivot: a.pivot.clone(), cori: a.cori.clone(), kd: a.kd.clone(), v: a.v.slice() });
  let from: St, to: St, cur: St; const go = { k: 1, c: 1, hop: 0 };
  // Alrededor de la Tierra se viaja en arco, para no atravesarla
  const arc = (a: THREE.Vector3, b: THREE.Vector3, k: number, hop: number, out: THREE.Vector3) => { const ra = a.length(), rb = b.length(), da = a.clone().divideScalar(ra), db = b.clone().divideScalar(rb), w = Math.acos(THREE.MathUtils.clamp(da.dot(db), -1, 1)); if (w < 1e-4) return out.copy(a).lerp(b, k); const s = Math.sin(w); return out.copy(da).multiplyScalar(Math.sin((1 - k) * w) / s).addScaledVector(db, Math.sin(k * w) / s).multiplyScalar(Math.exp(Math.log(ra) + (Math.log(rb) - Math.log(ra)) * k) + hop * Math.sin(Math.PI * k)); };
  const blend = () => { const k = go.k; arc(from.pos, to.pos, k, go.hop, cur.pos); cur.q.slerpQuaternions(from.q, to.q, k); cur.n.copy(from.n).lerp(to.n, k).normalize(); cur.kd.copy(from.kd).lerp(to.kd, k).normalize(); cur.pivot.copy(from.pivot).lerp(to.pivot, k); arc(from.cori, to.cori, go.c, go.hop * 0.8, cur.cori); for (let i = 0; i < cur.v.length; i++) cur.v[i] = from.v[i] + (to.v[i] - from.v[i]) * k; };

  // Niveles de calidad: se empieza según la tarjeta gráfica y se baja si no llega a ir fluido
  const LEVELS = [{ px: 2, glow: 1, msaa: 4, shadow: 2048 }, { px: 1.5, glow: 1, msaa: 4, shadow: 1536 }, { px: 1.15, glow: 0.5, msaa: 2, shadow: 1024 }, { px: 1.5, glow: 0, msaa: 0, shadow: 1024 }, { px: 1.1, glow: 0, msaa: 0, shadow: 1024 }, { px: 0.8, glow: 0, msaa: 0, shadow: 0 }, { px: 0.5, glow: 0, msaa: 0, shadow: 0 }], LOW = LEVELS.length - 1; let trim = 1;
  const info = gl.getContext().getExtension("WEBGL_debug_renderer_info"), chip = info ? String(gl.getContext().getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  let level = /swiftshader|basic render|llvmpipe|software/i.test(chip) ? LOW : /intel(?!.*arc)|mali|adreno|powervr|radeon\(tm\) (graphics|vega)/i.test(chip) ? 3 : 1, Q = LEVELS[level];
  const quality = (n: number) => { level = n; Q = LEVELS[n]; gl.setPixelRatio(Math.min(devicePixelRatio || 1, Q.px) * trim); if (rt.samples !== Q.msaa && Q.glow) { composer.renderTarget1.samples = composer.renderTarget2.samples = Q.msaa; composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); } if (key.shadow.mapSize.x !== Q.shadow && Q.shadow) { key.shadow.mapSize.setScalar(Q.shadow); key.shadow.map?.dispose(); key.shadow.map = null; } };
  // Cuando se abre la tarjeta, la escena entera se aparta: se encoge lo justo y se centra en el hueco que queda libre
  const room = { r: 0, was: 0, k: 1, x: 0, y: 0 }; let roomTl: ReturnType<typeof createTimeline> | null = null;
  const place = () => { const c = hooks.card(); if (!c) return; if (c.offsetWidth < W * 0.6) { const l = c.offsetLeft + c.offsetWidth + 16; room.k = (W - l) / W; room.x = l / 2; room.y = 0; } else { const t = c.offsetTop + c.offsetHeight + 4; room.k = Math.max(0.3, (fh - t) / fh); room.x = 0; room.y = t / 2; } };
  const lens = () => { const r = (room.was = room.r), k = 1 + (room.k - 1) * r; cam.fov = 2 * Math.atan(T15 * H / (fh * k)) * 180 / Math.PI; cam.aspect = W / H; cam.setViewOffset(W, H, -room.x * r, H / 2 - (y0 + fh / 2 + room.y * r), W, H); cam.updateProjectionMatrix(); };
  const makeRoom = (open: boolean) => { place(); roomTl?.pause(); roomTl = createTimeline().add(room, { r: open ? 1 : 0, duration: calm ? 1 : 700, ease: "inOutSine" }, 0); if (open && room.r === 1) lens(); };
  const measure = () => {
    W = el.clientWidth || 1; H = el.clientHeight || 1; const r = hooks.free(), top = el.getBoundingClientRect().top; y0 = r ? r.top - top : 0; fh = Math.max(150, r ? r.height : H); fw = W; tall = fw / fh < 1.15;
    gl.setSize(W, H, false); if (Q.glow) { composer.setPixelRatio(gl.getPixelRatio()); composer.setSize(W, H); bloom.setSize(W * Q.glow, H * Q.glow); }
    place(); lens(); windM.uniforms.px.value = gl.getPixelRatio() * H / 700;
    to = target(step); if (!cur || go.k >= 1) { from = copy(to); cur = copy(to); }
  };
  quality(level); const ro = new ResizeObserver(measure); ro.observe(el); measure();

  // ——— Llegada y salida de cada lugar ———
  // Solo se dibuja un lugar a la vez
  let here: Place = SHOTS[first].at; const settleIn = () => { here = SHOTS[step].at; (Object.keys(groups) as Place[]).forEach((p) => { const g = groups[p]; if (g) g.visible = p === here; }); if (glow) glow.intensity = here === "city" ? shine : 0; };
  settleIn();
  const pop = (list: Pop[], delay: number) => { if (calm) return; list.forEach((o) => o.scale.setScalar(0.001)); list.forEach((o, i) => { const s = o.userData.s0 ?? 1, a = { s: 0.001 }; animate(a, { s, duration: 900, delay: delay + i * 26, ease: "outBack(1.7)", onUpdate: () => o.scale.setScalar(a.s) }); }); };
  const act = { shield: 0, wave: 0, roll: 0, jump: 0, lights: 1, sheep: 0, op: 0, coriHop: 0, squash: 1, lost: 0 };
  let tl: ReturnType<typeof createTimeline> | null = null, live = false, dead = false;
  const enter = (i: number, delay: number) => {
    const at = SHOTS[i].at; if (at === "farm") { pop(farm.pops, delay); act.lost = 0; animate(act, { lost: 1, duration: 2600, delay: delay + 1100, ease: "inOutSine" }); } if (at === "city") pop(city.pops, delay);
    if (at === "iss") { act.shield = 0; animate(act, { shield: 1, duration: 1300, delay: delay + 500, ease: "outExpo" }); }
  };
  const goTo = (i: number) => {
    if (!live) { first = i; return; } if (i === step) return; const old = SHOTS[step].at, now = SHOTS[i].at; from = copy(cur); step = i; to = target(i); tl?.pause();
    if (calm) { go.k = go.c = 1; cur = copy(to); settleIn(); if (now === "iss") act.shield = 1; act.lost = 1; return; }
    const low = (p: Place) => p === "farm" || p === "city"; go.k = go.c = 0; go.hop = old !== now && (low(old) || low(now)) && old !== "space" && now !== "space" ? 34 : 0;
    const ms = old === "space" && now === "space" ? 2600 : 3000; enter(i, ms * 0.5);
    tl = createTimeline().add(go, { k: 1, duration: ms, ease: inOut }, 0).add(go, { c: 1, duration: ms * 0.92, ease: "inOutSine" }, ms * 0.12);
    if (now !== here) tl.add(haze, { a: 1, duration: ms * 0.4, ease: "inOutSine" }, 0).call(settleIn, ms * 0.44).add(haze, { a: 0, duration: ms * 0.4, ease: "inOutSine" }, ms * 0.5); else tl.add(haze, { a: 0, duration: 300 }, 0);
  };

  // ——— Tocar, arrastrar, acercar ———
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), par = { x: 0, y: 0, gx: 0, gy: 0 }, orb = { y: 0, x: 0, gy: 0, gx: 0 }; let drag: null | { x: number; y: number; moved: boolean } = null, zoom = 1, zoomGoal = 1, spin = 0, spinV = 0.03, idle = 0, lastPick = 0;
  const bump = (m: THREE.ShaderMaterial, ms = 1100) => animate(m.uniforms.hit, { value: [0, 1, 0], duration: ms, ease: "outQuad" });
  const cheer = () => { animate(coriM.uniforms.hit, { value: [0, 1], duration: 1000, ease: "outQuad", onComplete: () => { coriM.uniforms.hit.value = 0; } }); animate(act, { squash: [1, 1.22, 0.9, 1.06, 1], duration: 900, ease: "inOutSine" }); animate(act, { coriHop: [0, 1, 0], duration: 700, ease: "outQuad" }); };
  const TOUCH: [() => THREE.Object3D, Place | "any", () => void][] = [
    [() => body, "any", cheer], [() => sunBall, "space", () => { bump(sunM, 1500); bump(corM, 1500); loops.forEach((l, i) => animate(l.scale, { y: [1, 1.9, 1], x: [1, 1.2, 1], duration: 1500, delay: i * 80, ease: "inOutSine" })); }],
    [() => iss.g, "iss", () => { bump(shM, 1400); animate(act, { wave: [0, 1, 0], duration: 2600, ease: "inOutSine" }); }], [() => jet.g, "sky", () => animate(act, { roll: [0, 1], duration: 1700, ease: "inOutCubic", onComplete: () => { act.roll = 0; } })],
    [() => farm.tractor, "farm", () => { animate(act, { jump: [0, 1, 0, 0.35, 0], duration: 900, ease: "inOutQuad" }); animate(act, { lost: [act.lost, 0, 0, 1], duration: 5200, ease: "inOutSine" }); }], [() => farm.g, "farm", () => { animate(act, { sheep: [0, 1, 0, 0.6, 0], duration: 1100, ease: "inOutQuad" }); farm.pops.slice(3, 13).forEach((o, i) => { const s = o.userData.s0 ?? 1, a = { s }; animate(a, { s: [s, s * 1.12, s], duration: 600, delay: i * 35, ease: "inOutSine", onUpdate: () => o.scale.setScalar(a.s) }); }); }],
    [() => city.g, "city", () => { animate(act, { lights: [1, 0.05, 0.7, 0.1, 1], duration: 1500, ease: "inOutQuad" }); animate(act, { op: [0, 1, 0], duration: 1700, ease: "inOutSine" }); curtains.forEach((m) => bump(m, 2200)); }],
  ];
  const aim = (e: PointerEvent) => { const r = el.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / W) * 2 - 1, 1 - ((e.clientY - r.top) / H) * 2); ray.setFromCamera(mouse, cam); };
  // Cada objeto se toca por su caja, no triángulo a triángulo: mover el ratón no debe costar nada
  const boxes = new Map<THREE.Object3D, THREE.Box3>(), local = new THREE.Ray(), inv = new THREE.Matrix4();
  const hits = (o: THREE.Object3D) => {
    if (o === farm.g || o === city.g) return true; if (o === body) { const h = ray.intersectObject(o, false)[0]; return !!h && h.uv!.distanceTo(new THREE.Vector2(0.5, 0.5)) < 0.24; }
    inv.copy(o.matrixWorld).invert(); let b = boxes.get(o);
    if (!b) { b = new THREE.Box3(); const one = new THREE.Box3(); o.traverse((m: any) => { if (!m.isMesh || m === shield) return; m.geometry.computeBoundingBox(); b!.union(one.copy(m.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld))); }); boxes.set(o, b); }
    return local.copy(ray.ray).applyMatrix4(inv).intersectsBox(b);
  };
  const touched = () => { const at = SHOTS[step].at; for (const [o, p, f] of TOUCH) if ((p === "any" || p === at) && hits(o())) return f; return null; };
  const ball = new THREE.Sphere(V(), 101);
  const land = () => { if (SHOTS[step].at !== "space" || step === 0) return null; const p = ray.ray.intersectSphere(ball, V()); if (!p) return null; p.applyQuaternion(earth.quaternion.clone().invert()).normalize(); const la = Math.asin(p.y) * 180 / Math.PI, lo = ((90 - Math.atan2(p.z, p.x) * 180 / Math.PI + 540) % 360) - 180; return countries.find((f) => inside(f, lo, la)) ?? null; };
  const paint = (d: any) => { hover = d; const g = d && caps.get(d); lift.visible = !!g; if (g) { lift.geometry.setDrawRange(g[0], g[1]); if (!calm) animate(lift.scale, { x: [1, 1.022], y: [1, 1.022], z: [1, 1.022], duration: 320, ease: "outBack(2)" }); else lift.scale.setScalar(1.022); } };
  const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: false }; };
  const move = (e: PointerEvent) => {
    if (e.pointerType === "mouse") { par.gx = e.clientX / innerWidth - 0.5; par.gy = 0.5 - e.clientY / innerHeight; }
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; if (drag.moved) { if (SHOTS[step].at === "space" && step > 0) { spin += dx * 0.006; spinV = dx * 0.25; idle = 2; } else orb.gy = THREE.MathUtils.clamp(orb.gy - dx * 0.004, -0.6, 0.6); orb.gx = THREE.MathUtils.clamp(orb.gx - dy * 0.003, -0.3, 0.12); drag.x = e.clientX; drag.y = e.clientY; } return; }
    if (e.pointerType !== "mouse" || e.timeStamp - lastPick < 80 || go.k < 1) return; lastPick = e.timeStamp; aim(e); const f = touched(), d = f ? null : land(); if (d !== hover) paint(d); hooks.country(d ? nameOf(d) : "", e.clientX, e.clientY); el.style.cursor = f || d ? "pointer" : "grab";
  };
  const up = (e: PointerEvent) => { if (drag && !drag.moved && e.type === "pointerup") { aim(e); const f = touched(); if (f) f(); else { const d = land(); if (d) { paint(d); hooks.country(nameOf(d), e.clientX, e.clientY); idle = 3; } } } drag = null; };
  el.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);

  // ——— Cada fotograma ———
  let raf = 0, prev = performance.now(), faceKey = "", shot = 0; const p3 = V(), q1 = new THREE.Quaternion(), rt3 = V(), v2 = V(), glance: [number, number] = [0, 0], tail = new THREE.Vector2(1, 0);
  const drawScreen = (t: number) => { const x = city.screenCtx; x.fillStyle = "#0d1b45"; x.fillRect(0, 0, 512, 256); x.strokeStyle = "#23408a"; x.lineWidth = 2; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 256); x.stroke(); } for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(512, i * 64); x.stroke(); } x.strokeStyle = "#8dffb0"; x.lineWidth = 9; x.lineJoin = "round"; x.beginPath(); for (let i = 0; i <= 128; i++) { const u = i * 4, storm = Math.exp(-(((u - ((t * 90) % 700) + 90) / 60) ** 2)); x.lineTo(u, 128 + Math.sin(i * 0.32 - t * 5) * 34 + storm * Math.sin(i * 1.9) * 74); } x.stroke(); city.screen.needsUpdate = true; };
  const render = (now: number) => {
    const dt = THREE.MathUtils.clamp((now - prev) / 1000, 0, 0.05); prev = Math.max(prev, now); if (!calm) time.value += dt; const t = time.value; if (go.k < 1 || go.c < 1) blend();
    const s = merged(step), e = 1 - Math.exp(-dt * 5), v = cur.v; zoom += (zoomGoal - zoom) * (calm ? 1 : e);
    par.x += (par.gx - par.x) * e * 0.6; par.y += (par.gy - par.y) * e * 0.6; if (!drag) { orb.gy *= Math.exp(-dt * 0.35); orb.gx *= Math.exp(-dt * 0.35); } orb.y += (orb.gy - orb.y) * e; orb.x += (orb.gx - orb.x) * e;
    if (room.r !== room.was) lens();
    // Cámara: gira alrededor de lo que se está contando
    const yaw = orb.y + (calm ? 0 : par.x * -0.12), pitch = orb.x + (calm ? 0 : par.y * -0.05); rt3.set(1, 0, 0).applyQuaternion(cur.q); q1.setFromAxisAngle(cur.n, yaw).multiply(new THREE.Quaternion().setFromAxisAngle(rt3, pitch));
    cam.position.copy(p3.copy(cur.pos).sub(cur.pivot).divideScalar(zoom).applyQuaternion(q1)).add(cur.pivot); cam.quaternion.copy(q1).multiply(cur.q); cam.updateMatrixWorld();
    const alt = cam.position.length() - 100, near = THREE.MathUtils.clamp(1 - (alt - 22) / 50, 0, 1);
    // Cielo y luz
    const U = skyM.uniforms; U.top.value.setRGB(v[0], v[1], v[2]); U.mid.value.setRGB(v[3], v[4], v[5]); U.low.value.setRGB(v[6], v[7], v[8]); U.up.value.copy(cur.n); U.hor.value = v[18]; U.stars.value = v[19]; key.color.setRGB(v[9], v[10], v[11]); key.intensity = v[20]; hemi.color.setRGB(v[12], v[13], v[14]); hemi.groundColor.setRGB(v[15], v[16], v[17]); hemi.intensity = v[21]; hemi.position.copy(cur.n);
    const fog = scene.fog as THREE.Fog; fog.far = Math.exp(v[22]); fog.near = fog.far * 0.24; fog.color.setRGB(v[6], v[7], v[8]); bloom.strength = v[28];
    key.castShadow = Q.shadow > 0; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = here !== "space"; mist.visible = haze.a > 0.002; mistM.uniforms.o.value = haze.a; mistM.uniforms.wide.value = W / H; key.target.position.copy(cur.pivot); key.position.copy(cur.pivot).addScaledVector(cur.kd, 60);
    // Sol y Tierra
    sunG.visible = cam.position.x < -500; corona.quaternion.copy(cam.quaternion); sunBall.rotation.y = t * 0.02;
    idle = Math.max(0, idle - dt); if (s.at === "space" && step > 0) { if (!drag) { spinV += (0.035 - spinV) * Math.min(1, dt * 1.5); if (!calm && idle === 0) spin += spinV * dt; } } else spin += (Math.round(spin / 6.28319) * 6.28319 - spin) * Math.min(1, dt * 3);
    earth.quaternion.copy(BASE).multiply(q1.setFromAxisAngle(V(0, 1, 0), spin)); puffs.rotation.y = t * 0.008; puffs.visible = near < 0.6; ovals.visible = v[23] > 0.02 && near < 0.9; aur.uniforms.o.value = v[23] * (1 - near); airM.uniforms.o.value = 1 - near * 0.7; air.visible = near < 0.98; globe.visible = s.at !== "city" && s.at !== "farm" || near < 0.98;
    text.visible = near < 0.5 && 100 / (alt + 100) / Math.tan(cam.fov * Math.PI / 360) * H / 2 > 190; landG.visible = globe.visible; fieldM.opacity = v[24] * 0.34; fieldG.visible = v[24] > 0.02; beadM.opacity = Math.min(1, v[24] * 1.6); if (fieldG.visible) beads.forEach((b) => { const u = (b.p + t * 0.11) % 1; b.c.getPoint(u < 0.5 ? 0.5 - u : u, b.m.position); });
    windM.uniforms.o.value = v[25]; const ws = here === "space" ? 420 : 60; windM.uniforms.size.value.setScalar(ws); windM.uniforms.at.value.copy(cam.position).addScaledVector(v2.set(0, 0, -1).applyQuaternion(cam.quaternion), ws * 0.5);
    // Cori: siempre de cara, con la cola hacia el Sol y mirando a quien la mira
    const sz = Math.exp(v[27]); cori.position.copy(cur.cori).addScaledVector(cur.n, sz * (Math.sin(t * 1.1) * 0.06 + act.coriHop * 0.35)); cori.quaternion.copy(cam.quaternion); cori.scale.set(sz * (2 - act.squash), sz * act.squash, sz);
    if (go.k < 1 && !calm) { v2.copy(to.cori).sub(from.cori); } else v2.set(1, 0, 0); v2.applyQuaternion(q1.copy(cam.quaternion).invert()); const hx = Math.abs(v2.x) + Math.abs(v2.y) > 0.3 * v2.length() ? v2.x : 1, hy = Math.abs(v2.x) + Math.abs(v2.y) > 0.3 * v2.length() ? v2.y : -0.4; const rest = s.at === "space" ? (step === 6 ? [0.9, 0.42] : [0.96, -0.1]) : [0.72, -0.62]; const tx = rest[0] + (go.c < 1 ? hx / (v2.length() || 1) * 0.2 : 0), ty = rest[1] + (go.c < 1 ? hy / (v2.length() || 1) * 0.2 : 0);
    tail.x += (tx - tail.x) * e * 0.5; tail.y += (ty - tail.y) * e * 0.5; coriM.uniforms.d.value.copy(tail).normalize(); coriM.uniforms.len.value = v[26] + (go.c < 1 ? Math.sin(go.c * Math.PI) * 1.1 : 0);
    const base = s.mood === "thoughtful" ? [-0.9, -0.5] : s.at === "space" ? [0.7, 0.05] : [0.7, -0.65]; const gx = THREE.MathUtils.clamp(base[0] + par.x * 1.1, -1, 1), gy = THREE.MathUtils.clamp(base[1] + par.y * 1.1, -1, 1); glance[0] += (gx - glance[0]) * e; glance[1] += (gy - glance[1]) * e;
    const b = t % 4.3, blink = b < 0.16 ? Math.abs(b / 0.08 - 1) : 1, lx = Math.round(glance[0] * 24) / 24, ly = Math.round(glance[1] * 24) / 24, fk = [s.mood, lx, ly, blink.toFixed(1)].join(); if (fk !== faceKey) { faceKey = fk; drawFace(faceC, s.mood, [lx, ly], blink); faceT.needsUpdate = true; }
    // Estación
    if (issG.visible) { iss.g.position.y = Math.sin(t * 0.7) * 0.16; iss.g.rotation.z = 0.06 + Math.sin(t * 0.4) * 0.02; iss.wings.forEach((w, i) => { w.rotation.y = Math.sin(t * 0.3 + i * 0.2) * 0.22; }); shM.uniforms.o.value = act.shield; shield.scale.set(10.4, 5.9, 6).multiplyScalar(0.82 + act.shield * 0.18); iss.arm.rotation.z = -0.5 + Math.sin(t * (2 + act.wave * 7)) * (0.12 + act.wave * 0.34); iss.head.rotation.set(-0.05 + Math.sin(t * 0.8) * 0.05, -0.35 + Math.sin(t * 0.5) * 0.3, 0); }
    // Avión y nubes
    if (jetG.visible) { const gl1 = Math.max(0, Math.sin(t * 1.2)) ** 6; jet.g.rotation.x = act.roll * Math.PI * 2 + Math.sin(t * 0.9) * 0.05; jet.g.position.y = Math.sin(t * 1.3) * 0.22 + gl1 * Math.sin(t * 40) * 0.03; jet.g.rotation.z = Math.sin(t * 0.7) * 0.025; jet.nav.forEach((n, i) => { n.visible = (t + i * 0.5) % 1.2 < 0.6; }); seaC.g.children.slice(0, 3).forEach((m, i) => { m.position.x = (((i - 1) * TILE - t * 5 + TILE * 1.5) % (TILE * 3) + TILE * 3) % (TILE * 3) - TILE * 1.5; }); seaC.wisps.forEach((w) => { w.position.x = 32 - ((w.userData.x + t * w.userData.v) % 64); }); }
    // Granja: el tractor sigue su línea hasta que la señal tiembla
    if (farmG.visible) { const lost = act.lost, x = 3.4 + (calm ? 0 : Math.sin(t * 0.35) * 0.35), z = 0.7 * (1 - lost) + (rowBend(x) - 0.5) * lost, slope = (rowBend(x + 0.1) - rowBend(x - 0.1)) / 0.2 * lost; farm.tractor.position.set(x, ground(x, z) + 0.05 + act.jump * 1.3 + (calm ? 0 : Math.abs(Math.sin(t * 9)) * 0.025), z); farm.tractor.rotation.y = -Math.atan(slope) + lost * Math.sin(t * 2.4) * 0.07; farm.wheels.forEach((w) => { w.rotation.z = -x / w.userData.r * 2; }); farm.farmer.l.rotation.x = -1.1; farm.farmer.r.rotation.x = -1.1 - lost * 1.2; farm.farmer.r.rotation.z = 0.25 + lost * (0.5 + Math.sin(t * 3) * 0.12); farm.blades.rotation.z = t * 0.9; farm.sheep.forEach((o, i) => { o.position.y = act.sheep * 1.1 * (i === 1 ? 0.7 : 1); o.rotation.z = Math.sin(t * 1.4 + i * 2) * 0.03; });
      const bad = lost * (0.55 + 0.45 * Math.sin(t * 7)); farm.guide.forEach((d, i) => { d.visible = !(lost > 0.5 && (Math.floor(t * 6) + i * 5) % 7 < 3); d.position.z = 0.7 + bad * Math.sin(i * 1.7 + t * 12) * 0.12; }); farm.sat.position.y = 8.6 + Math.sin(t * 0.8) * 0.25; const a = farm.sat.position, d0 = farm.tractor.position; farm.dots.forEach((d, i) => { const u = (i / 13 + t * 0.16) % 1; d.position.set(a.x + (d0.x - 0.8 - a.x) * u + bad * Math.sin(u * 31 + t * 15) * 0.55, a.y - 0.8 + (d0.y + 3.6 - a.y + 0.8) * u + bad * Math.cos(u * 27 - t * 13) * 0.45, a.z + (d0.z - a.z) * u); const c = (d.material as THREE.MeshBasicMaterial).color; c.set(lost > 0.4 && (i + Math.floor(t * 5)) % 3 ? "#ff6b5e" : "#59e9ff").multiplyScalar(1.7); d.scale.setScalar(Math.sin(u * Math.PI) * 0.6 + 0.55); }); }
    // Ciudad
    if (cityG.visible) { const flick = act.lights * (1 - 0.35 * Math.max(0, Math.sin(t * 0.9)) ** 24); city.lit.forEach((m, i) => { m.emissiveIntensity = 1.15 * (i % 2 ? act.lights : flick); }); curtains.forEach((m, i) => { m.uniforms.o.value = v[23] * [1, 0.75, 0.6][i]; }); city.sparks.forEach((m, i) => { const w = city.wires[i % 6]; w.getPoint((i * 0.37 + t * 0.32) % 1, m.position); m.scale.setScalar(0.7 + act.lights * 0.5); }); city.op.head.rotation.y = -0.5 + Math.sin(t * 0.7) * 0.35; city.op.r.rotation.x = -1.2 + Math.sin(t * 9) * 0.09 - act.op * 1.4; city.op.l.rotation.x = -1.2 + Math.cos(t * 8) * 0.09; city.crowd.forEach((p, i) => { p.g.position.y = Math.max(0, Math.sin(t * 3 + i * 2)) ** 8 * (i === 1 ? 0.22 : 0.08); }); if (shot++ % 3 === 0) drawScreen(t); }
    // Marcador "+" pegado a su objeto
    v2.copy(world(s, s.mark)).project(cam); hooks.mark(THREE.MathUtils.clamp(((v2.x + 1) / 2) * W, 40 + room.x * 2 * room.r, fw - 40), THREE.MathUtils.clamp(((1 - v2.y) / 2) * H - y0, 26 + room.y * 2 * room.r, fh - 40));
    if (Q.glow) composer.render(dt); else gl.render(scene, cam);
  };
  // ——— Antes de empezar: todo se monta, se compila y se mide detrás de la pantalla de carga, para que nada se detenga después ———
  const px1 = new Uint8Array(4), ctx = gl.getContext(), done = () => ctx.readPixels(0, 0, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, px1);
  const breathe = () => new Promise<void>((ok) => { let hit = false; const go1 = () => { if (!hit) { hit = true; setTimeout(ok); } }; requestAnimationFrame(go1); setTimeout(go1, 120); });
  const pose = (i: number) => { step = i; to = target(i); from = copy(to); cur = copy(to); go.k = go.c = 1; settleIn(); };
  // Dos cuadros seguidos y un respiro, dos veces: la tarjeta gráfica queda libre entre medias y la carga sigue fluida
  const PLACES = [0, 2, 3, 4, 5], cost = async (times = 2) => { let best = 1e9; for (let i = 0; i < times && !dead; i++) { await breathe(); render(performance.now()); done(); const t0 = performance.now(); render(t0); done(); best = Math.min(best, performance.now() - t0); } return best; };
  const apply = (n: number) => { quality(n); measure(); };
  // El nivel elegido se recuerda un mes (un día si salió bajo, por si el equipo estaba ocupado): al recargar no hay que volver a medir. En el celular la barra del navegador cambia el alto, así que cuenta la pantalla entera
  const memo = () => ["nivel2", chip, ...(matchMedia("(pointer:coarse)").matches ? [screen.width, screen.height, W > H] : [W, H]), devicePixelRatio].join("|"), keep = () => { try { localStorage.setItem(memo(), [level, trim, Date.now()].join()); } catch { /* sin almacenamiento */ } };
  const compile = async () => { gl.setRenderTarget(Q.glow ? composer.renderTarget1 : null); const all = gl.compileAsync(scene, cam); gl.setRenderTarget(null); await Promise.race([all, new Promise((ok) => setTimeout(ok, 8000))]); };
  // Dibuja todo una vez, también lo que aún no se ve, para que texturas y mallas ya estén en la tarjeta gráfica
  // Va por tandas y sobre un lienzo diminuto: así no cuesta casi nada pintar y ningún cuadro se alarga
  const warm = async () => { const was: [THREE.Object3D, boolean, boolean][] = []; scene.traverse((o) => { was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); key.castShadow = Q.shadow > 0; gl.shadowMap.autoUpdate = false;
    // Sin brillo se pinta directo en la página: los programas son otros, así que el ensayo va al mismo sitio
    const tiny = Q.glow ? new THREE.WebGLRenderTarget(32, 32, { type: THREE.HalfFloatType, samples: Q.msaa }) : null, drawn = was.map(([o]) => o).filter((o: any) => o.material), layers = drawn.map((o) => o.layers.mask);
    const paint = (shadow: boolean) => { gl.shadowMap.needsUpdate = shadow; gl.setRenderTarget(tiny); if (!tiny) gl.setViewport(0, 0, 32, 32); gl.render(scene, cam); gl.setRenderTarget(null); };
    drawn.forEach((o) => { o.layers.mask = 2; });
    for (let i = 0; i < drawn.length && !dead;) { const t0 = performance.now(); while (i < drawn.length && performance.now() - t0 < 8) { const a = i; i = Math.min(drawn.length, i + 10); for (let k = a; k < i; k++) drawn[k].layers.mask = layers[k]; paint(false); for (let k = a; k < i; k++) drawn[k].layers.mask = 2; done(); } await breathe(); }
    drawn.forEach((o, i) => { o.layers.mask = layers[i]; }); if (key.castShadow && !dead) { paint(true); await breathe(); }
    tiny?.dispose(); gl.setViewport(0, 0, W, H); was.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; }); };
  const prepare = async () => {
    const fonts = Promise.race([document.fonts?.load('700 46px Andika').catch(() => null), new Promise((ok) => setTimeout(ok, 1500))]);
    await breathe(); await starry(); if (dead) return; await loadMap().catch((e) => console.warn(e)); await fonts; await breathe(); if (dead) return;
    showNames(); await breathe(); let saved: number[] | null = null; try { const s = localStorage.getItem(memo())?.split(",").map(Number); if (s && Date.now() - s[2] < (s[0] > 4 ? 864e5 : 2592e6)) saved = s; } catch { /* sin almacenamiento */ }
    if (saved) { trim = saved[1]; apply(saved[0]); }
    key.castShadow = Q.shadow > 0; await compile(); if (dead) return; await breathe(); await warm(); if (dead) return;
    // El nivel se elige una sola vez, con el momento más pesado, y es el mejor que este equipo mueve a 60 por segundo
    if (!saved && level < LOW) {
      let worst = 0, top = 0; for (const i of PLACES) { pose(i); const ms = await cost(1); if (dead) return; if (ms > top) { top = ms; worst = i; } }
      const at = async (n: number) => { const glow = !!Q.glow; apply(n); key.castShadow = Q.shadow > 0; if (glow !== !!Q.glow || !Q.shadow) await compile(); return cost(); }; pose(worst);
      // Una tarjeta recién despierta tarda más: antes de bajar la nitidez se repite la medida, y al nivel borroso solo se llega si de verdad no puede
      if (top > 13) top = await cost(4); if (dead) return;
      if (top > 13) { while (level < LOW && top > (level + 1 === LOW ? 30 : 13)) { top = await at(level + 1); if (dead) return; } } else while (level > 0) { const ms = await at(level - 1); if (dead) return; if (ms > 11) { await at(level + 1); break; } }
      if (Q.glow || !Q.shadow) await warm(); if (dead) return; keep();
    }
    for (const i of PLACES) { pose(i); render(performance.now()); done(); await breathe(); if (dead) return; }
    pose(first); haze.a = 0; if (calm) { act.shield = 1; act.lost = 1; }
    // Primera escena: Cori se desprende del Sol
    if (!calm && first === 0) { from = copy(to!); from.cori.copy(SUN).add(V(-60, 10, 150)); from.v[27] = Math.log(8); from.pos.add(V(-140, 30, 190)); go.k = go.c = 0; go.hop = 0; cur = copy(from); tl = createTimeline().add(go, { k: 1, duration: 3200, ease: "outCubic" }, 0).add(go, { c: 1, duration: 2600, ease: "outBack(1.4)" }, 500); setTimeout(() => { bump(sunM, 1800); bump(corM, 1800); }, 300); } else enter(first, 200);
    live = true; prev = performance.now(); render(prev); el.dataset.on = "1"; hooks.ready(); raf = requestAnimationFrame(loop);
  };
  // Si aun así el ritmo decae, baja un poco la resolución: es instantáneo. Si no ayuda, la devuelve y no insiste
  let sum = 0, count = 0, slow = 0, before = 0, stuck = false;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop); if (document.hidden) { prev = now; return; } const gap = now - prev;
    if (!stuck && go.k >= 1 && gap < 400) { sum += gap; if (++count >= 90) { const mean = sum / count; sum = count = 0;
      if (before) { if (mean > before * 0.92) { trim /= 0.82; stuck = true; } before = 0; slow = 0; apply(level); keep(); }
      else if (mean < 21) slow = 0; else if (++slow > 1 && trim > 0.5) { before = mean; trim *= 0.82; apply(level); } } }
    render(now);
  };
  prepare().catch((e) => { console.warn(e); hooks.ready(); });

  return {
    goTo, cheer, zoom: (z: number) => { zoomGoal = z; }, lang: (l: string) => { tongue = l; if (words.size) showNames(); }, room: makeRoom,
    destroy: () => { dead = true; cancelAnimationFrame(raf); tl?.pause(); roomTl?.pause(); ro.disconnect(); el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); scene.traverse((o: any) => { o.geometry?.dispose?.(); [o.material].flat().forEach((m: any) => { m?.map?.dispose?.(); m?.dispose?.(); }); }); composer.dispose(); cube.dispose(); gl.dispose(); gl.domElement.remove(); },
  };
}
export type World = ReturnType<typeof createWorld>;

