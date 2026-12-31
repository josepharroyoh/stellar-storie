// src/scene/models.ts — todo lo que se ve de cerca, modelado en código con el mismo acabado de juguete mate
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const R = 101.4; // radio del suelo de la granja y de la ciudad (la Tierra mide 100)
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...o });
const cache = new Map<string, THREE.MeshStandardMaterial>();
const c = (color: string) => { if (!cache.has(color)) cache.set(color, mat(color)); return cache.get(color)!; };
const glow = (color: string, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
type M = THREE.Material | string;
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: M, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const o = new THREE.Mesh(geo, typeof m === "string" ? c(m) : m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const box = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (r: number, h: number, r2 = r, s = 28) => new THREE.CylinderGeometry(r2, r, h, s);
const ball = (r: number) => new THREE.SphereGeometry(r, 28, 20);
export const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const rng = (q: number) => () => (q = (q * 16807) % 2147483647) / 2147483647;
/** Altura del suelo curvo en (x, z) */
export const ground = (x: number, z: number) => Math.sqrt(Math.max(0, R * R - x * x - z * z)) - R;
const sit = (o: THREE.Object3D, x: number, z: number, dy = 0) => { const y = ground(x, z); o.position.set(x, y + dy, z); o.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(x, y + R, z).normalize())); return o; };
/** Lo que brota del suelo al llegar, como en un libro desplegable */
export type Pop = THREE.Object3D & { userData: { s0?: number } };

export function person(shirt: string, skin: string, hair: string, k = 1) {
  const g = new THREE.Group();
  add(g, new THREE.CapsuleGeometry(0.3, 0.5, 6, 16), shirt, 0, 0.62, 0); add(g, cyl(0.12, 0.4), "#27305e", -0.13, 0.14, 0); add(g, cyl(0.12, 0.4), "#27305e", 0.13, 0.14, 0);
  const head = new THREE.Group(); head.position.y = 1.38; g.add(head);
  add(head, ball(0.33), skin); const h = add(head, new THREE.SphereGeometry(0.36, 24, 14, 0, 6.3, 0, 1.45), hair, 0, 0.03, -0.03); h.rotation.x = -0.35;
  for (const s of [-1, 1]) add(head, ball(0.04), "#1c1430", s * 0.12, 0, 0.31);
  const arm = (s: number) => { const a = new THREE.Group(); a.position.set(s * 0.3, 0.92, 0); const m = add(a, new THREE.CapsuleGeometry(0.085, 0.42, 4, 10), shirt, 0, -0.24, 0); add(a, ball(0.1), skin, 0, -0.52, 0); m.castShadow = true; g.add(a); return a; };
  const l = arm(-1), r = arm(1); l.rotation.z = -0.25; r.rotation.z = 0.25; g.scale.setScalar(k);
  return { g, head, l, r };
}

export function makeISS() {
  const g = new THREE.Group(), wings: THREE.Object3D[] = [];
  const cells = canvasTex(128, 256, (x) => { x.fillStyle = "#1c2f86"; x.fillRect(0, 0, 128, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? "#2b49b8" : "#2540a4"; x.fillRect(i * 32 + 2, j * 32 + 2, 28, 28); } x.fillStyle = "#ffc857"; x.fillRect(62, 0, 4, 256); });
  const panel = mat("#ffffff", { map: cells, roughness: 0.35, metalness: 0.25 });
  add(g, box(17, 0.42, 0.42, 0.12), "#dfe6f5", 0, 0.9, -1.2);
  for (let i = -16; i <= 16; i++) add(g, box(0.09, 0.62, 0.62, 0.03), "#9aa8cc", i * 0.5, 0.9, -1.2);
  for (const x of [-7.6, -5.1, 5.1, 7.6]) { const w = new THREE.Group(); w.position.set(x, 0.9, -1.2); g.add(w); wings.push(w); for (const s of [-1, 1]) { add(w, box(1.95, 4.3, 0.09, 0.03), panel, 0, s * 2.6, 0); add(w, cyl(0.07, 0.6), "#c9d3ea", 0, s * 0.35, 0); } }
  for (const x of [-2.9, 2.9]) for (const s of [0, 1]) add(g, box(1.1, 2.4, 0.07, 0.03), "#f7f9ff", x, 2.4 - s * 0, -1.4 - s * 0.9, 0.25);
  // Módulos
  const hull = mat("#eef2fb", { roughness: 0.5 });
  add(g, new THREE.CapsuleGeometry(1.0, 6.4, 8, 32), hull, 0, 0, 0, 0, 0, Math.PI / 2);
  for (const x of [-3.3, -2.0, 2.0, 3.3]) add(g, new THREE.TorusGeometry(1.02, 0.07, 10, 40), "#ff9d5c", x, 0, 0, 0, Math.PI / 2);
  add(g, new THREE.CapsuleGeometry(0.8, 3.4, 8, 28), hull, -2.65, -1.7, 0); add(g, cyl(0.84, 0.35), "#ffc857", -2.65, -2.1, 0);
  add(g, cyl(0.72, 1.5, 0.5), "#c6d0e8", 2.65, -1.5, 0); add(g, new THREE.ConeGeometry(0.72, 0.9, 28), "#7d8cb8", 2.65, -2.6, 0, Math.PI);
  const dish = add(g, new THREE.SphereGeometry(0.75, 28, 12, 0, 6.3, 0, 1.0), mat("#ffffff", { side: THREE.DoubleSide }), 3.2, 1.7, 0.4, 2.2, 0, -0.5); add(dish, cyl(0.03, 0.8), "#ff9d5c", 0, 0.4, 0);
  for (const x of [-3.0, 3.0]) { add(g, new THREE.TorusGeometry(0.36, 0.09, 10, 28), "#9aa8cc", x, 0.1, 0.92); add(g, new THREE.CircleGeometry(0.33, 28), glow("#ffdf9a", 1.1), x, 0.1, 0.99); }
  // La cúpula, con el astronauta dentro
  const cup = new THREE.Group(); cup.position.set(0, 0.1, 0.75); g.add(cup);
  add(cup, new THREE.CircleGeometry(1.42, 48), mat("#ffb25e", { emissive: "#ff9a3c", emissiveIntensity: 0.35 }), 0, 0, 0.02);
  for (const [x, y, k] of [[-0.95, 0.35, 0.3], [0.95, 0.4, 0.26], [0.85, -0.3, 0.2]]) add(cup, box(k * 1.6, k, 0.08, 0.04), glow(k > 0.25 ? "#5fe0ff" : "#8dffb0", 1), x, y, 0.08);
  const a = new THREE.Group(); a.position.set(0, -0.5, 0.45); cup.add(a);
  add(a, new THREE.CapsuleGeometry(0.52, 0.4, 8, 24), "#f7f9ff", 0, -0.35, 0); add(a, box(0.5, 0.3, 0.14, 0.05), "#4b6bff", 0, -0.2, 0.5);
  const head = new THREE.Group(); head.position.y = 0.5; a.add(head);
  add(head, ball(0.44), "#e6a87c"); const cap = add(head, new THREE.SphereGeometry(0.48, 28, 16, 0, 6.3, 0, 1.5), "#fdfdff"); cap.rotation.x = -0.45; add(head, new THREE.TorusGeometry(0.47, 0.05, 8, 30, Math.PI), "#3a2a52", 0, 0, -0.05);
  for (const s of [-1, 1]) { add(head, ball(0.055), "#23162f", s * 0.16, 0.02, 0.41); add(head, ball(0.07), "#f08a72", s * 0.27, -0.12, 0.33); add(head, ball(0.12), "#3a2a52", s * 0.47, -0.02, 0); }
  add(head, new THREE.TorusGeometry(0.1, 0.025, 8, 16, Math.PI), "#7a2f33", 0, -0.12, 0.415, 0, 0, Math.PI);
  const arm = new THREE.Group(); arm.position.set(0.5, -0.12, 0.1); a.add(arm); add(arm, new THREE.CapsuleGeometry(0.15, 0.5, 6, 14), "#f7f9ff", 0, 0.32, 0); add(arm, ball(0.19), "#4b6bff", 0, 0.75, 0); arm.rotation.z = -0.5;
  const glass = new THREE.MeshPhysicalMaterial({ color: "#bfeaff", transparent: true, opacity: 0.2, roughness: 0.05, clearcoat: 1, depthWrite: false });
  const dome = add(cup, new THREE.SphereGeometry(1.42, 40, 20, 0, 6.3, 0, Math.PI / 2), glass, 0, 0, 0, Math.PI / 2); dome.castShadow = false; dome.renderOrder = 3;
  add(cup, new THREE.TorusGeometry(1.45, 0.16, 14, 56), "#ffc857", 0, 0, 0.02); 
  for (let i = 0; i < 12; i++) add(cup, ball(0.06), "#a86b1f", Math.cos(i * 0.5236) * 1.45, Math.sin(i * 0.5236) * 1.45, 0.17);
  return { g, wings, arm, head };
}

export function makePlane() {
  const g = new THREE.Group(), L = 11;
  const pts: THREE.Vector2[] = []; for (let i = 0; i <= 48; i++) { const u = i / 48, nose = Math.pow(Math.min(1, u / 0.2), 0.52), tail = Math.pow(Math.min(1, (1 - u) / 0.42), 0.72); pts.push(new THREE.Vector2(Math.max(0.001, 1.12 * nose * (0.1 + 0.9 * tail)), -u * L)); }
  // El fuselaje se pinta en una textura: u da la vuelta, v va del morro (1) a la cola (0)
  const skin = canvasTex(1024, 2048, (x) => {
    x.fillStyle = "#fbfcff"; x.fillRect(0, 0, 1024, 2048);
    const Y = (u: number) => u * 2048, side = [256, 768];
    x.fillStyle = "#ff6b57"; x.fillRect(0, Y(0.8), 1024, 2048); x.fillStyle = "#ffc857"; x.fillRect(0, Y(0.76), 1024, Y(0.04));
    // Panza (alrededor de u = 0.5 → 512)
    x.fillStyle = "#38b6a5"; x.fillRect(512 - 150, 0, 300, Y(0.76));
    for (const s of side) { for (let i = 0; i < 17; i++) { x.fillStyle = "#1d2b66"; x.beginPath(); x.roundRect(s - 26 + (s < 512 ? -34 : 34), Y(0.2 + i * 0.03), 52, 34, 15); x.fill(); } }
    x.fillStyle = "#1d2b66"; for (const [a, w] of [[-150, 130], [-8, 0], [20, 130]]) if (w) { for (const o of [0, 1024]) { x.beginPath(); x.roundRect(o + a, Y(0.075), w, 78, 26); x.fill(); } }
  });
  const body = new THREE.LatheGeometry(pts, 48); body.rotateZ(-Math.PI / 2); // eje a lo largo de x, morro en +x… y se centra
  body.translate(L / 2, 0, 0); body.rotateX(-Math.PI / 2);
  add(g, body, mat("#ffffff", { map: skin, roughness: 0.45, side: THREE.DoubleSide }));
  const wing = (span: number, root: number, tip: number, sweep: number, t: number) => { const s = new THREE.Shape(); s.moveTo(root / 2, 0); s.lineTo(root / 2 - sweep, span - 0.3); s.quadraticCurveTo(root / 2 - sweep - 0.1, span, root / 2 - sweep - 0.4, span); s.lineTo(root / 2 - sweep - tip, span); s.lineTo(-root / 2, 0); return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); };
  const main = wing(5.6, 2.7, 0.9, 2.5, 0.12), small = wing(2.1, 1.25, 0.6, 1.0, 0.08), fin = wing(2.3, 1.7, 0.8, 1.5, 0.14);
  add(g, main, "#e9eefb", 0.3, -0.42, 0.5, Math.PI / 2 - 0.1); add(g, main, "#e9eefb", 0.3, -0.36, -0.5, -Math.PI / 2 + 0.1);
  add(g, small, "#e9eefb", -4.4, 0.35, 0.2, Math.PI / 2 - 0.06); add(g, small, "#e9eefb", -4.4, 0.4, -0.2, -Math.PI / 2 + 0.06);
  add(g, fin, "#ff6b57", -4.2, 0.55, -0.07); 
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? 0.17 : 0.38; star[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  for (const s of [-1, 1]) add(g, new THREE.ShapeGeometry(star), new THREE.MeshStandardMaterial({ color: "#ffe08a", side: THREE.DoubleSide }), -4.95, 1.75, s * 0.16);
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(0.75, -0.95, s * 2.2); g.add(e); add(e, cyl(0.42, 1.5, 0.52), "#ffc857", 0, 0, 0, 0, 0, -Math.PI / 2); add(e, new THREE.TorusGeometry(0.5, 0.08, 10, 32), "#fbfcff", 0.76, 0, 0, 0, Math.PI / 2); add(e, new THREE.CircleGeometry(0.46, 28), "#27305e", 0.77, 0, 0, 0, Math.PI / 2); add(e, ball(0.15), "#fbfcff", 0.78, 0, 0); add(e, box(0.8, 0.5, 0.12), "#dbe3f5", -0.1, 0.45, 0); }
  const nav = [add(g, ball(0.1), glow("#ff4b4b", 3), -1.6, 0.18, 6.15), add(g, ball(0.1), glow("#4bff9a", 3), -1.6, 0.2, -6.15)];
  return { g, nav };
}

const puffGeo = () => { const p = [[0, 0, 0, 1], [0.95, -0.12, 0.1, 0.72], [-0.95, -0.15, 0, 0.68], [0.45, 0.4, -0.2, 0.7], [-0.4, 0.32, 0.25, 0.66], [1.6, -0.3, 0, 0.42], [-1.55, -0.32, 0.1, 0.44]]; return mergeGeometries(p.map(([x, y, z, r]) => { const s = new THREE.IcosahedronGeometry(r, 3); s.translate(x, y, z); return s; }))!; };
export const cloudMat = () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#7fa8ff", emissiveIntensity: 0.16, transparent: true });
/** Mar de nubes: una losa que se repite cada TILE unidades para poder correr sin fin */
export const TILE = 150;
export function makeCloudSea() {
  const g = new THREE.Group(), r = rng(11), n = 230, geo = puffGeo(), m = cloudMat(); const list: THREE.Matrix4[] = [];
  for (let i = 0; i < n; i++) { const z = -78 + r() * 88, s = 1.9 + r() * 3.4 + Math.max(0, -z) * 0.03; list.push(new THREE.Matrix4().compose(V((r() - 0.5) * TILE, -9.5 - s * 0.6 + r() * 1.5 + z * 0.02, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0)), V(s, s * 0.72, s))); }
  for (const k of [-1, 0, 1]) { const im = new THREE.InstancedMesh(geo, m, n); list.forEach((x, i) => im.setMatrixAt(i, x)); im.position.x = k * TILE; im.frustumCulled = false; g.add(im); }
  const wisps: THREE.Object3D[] = []; // jirones sueltos cerca del avión
  for (let i = 0; i < 7; i++) { const w = new THREE.Mesh(geo, m), s = 0.5 + r() * 0.8; w.scale.set(s * 1.5, s * 0.7, s); w.userData = { x: r() * 60, v: 7 + r() * 6 }; w.position.set(0, -4.5 + (i % 3) * 0.6 + (i === 6 ? 8 : 0), i % 2 ? 6 : -9 - r() * 10); g.add(w); wisps.push(w); }
  return { g, wisps };
}
/** Nubecitas que rodean la Tierra vista de lejos */
export function makeEarthClouds() {
  const r = rng(29), N = 24, im = new THREE.InstancedMesh(puffGeo(), cloudMat(), N), o = new THREE.Object3D();
  for (let i = 0; i < N; i++) { const y = r() * 1.7 - 0.85, a = r() * 6.28, q = Math.sqrt(1 - y * y), n = V(q * Math.cos(a), y, q * Math.sin(a)); o.position.copy(n).multiplyScalar(106); o.quaternion.setFromUnitVectors(V(0, 1, 0), n); o.rotateY(r() * 6); const s = 4 + r() * 3.6; o.scale.set(s * 1.1, s * 0.62, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  return im;
}

const capGeo = (deg: number, rot = 0) => { const s = new THREE.SphereGeometry(R, 96, 40, rot, Math.PI * 2, 0, deg * Math.PI / 180); s.translate(0, -R, 0); return s; };
const tree = (green: string, k: number) => { const t = new THREE.Group(); add(t, cyl(0.2, 1, 0.14), "#8a5a3c", 0, 0.5, 0); for (const [x, y, z, r] of [[0, 1.8, 0, 0.95], [0.6, 1.35, 0.2, 0.66], [-0.6, 1.4, -0.1, 0.62], [0.1, 2.5, 0, 0.6]]) add(t, new THREE.IcosahedronGeometry(r, 3), green, x, y, z); t.scale.setScalar(k); return t; };
const pine = (green: string, k: number) => { const t = new THREE.Group(); add(t, cyl(0.16, 0.6), "#4a3350", 0, 0.3, 0); for (let i = 0; i < 3; i++) { add(t, new THREE.ConeGeometry(0.95 - i * 0.22, 1.15, 20), green, 0, 0.95 + i * 0.68, 0); } t.scale.setScalar(k); return t; };

/** Por dónde va cada surco: recto al principio, torcido cuando falla la señal */
export const rowBend = (x: number) => (x < -7 ? 0 : Math.sin((x + 7) * 0.72) * Math.min(1, (x + 7) / 6) * 1.25);
export function makeFarm() {
  const g = new THREE.Group(), pops: Pop[] = []; const pop = <T extends THREE.Object3D>(o: T, x: number, z: number, dy = 0) => { sit(o, x, z, dy); g.add(o); pops.push(o as unknown as Pop); return o; };
  add(g, capGeo(34), "#7cc36a").castShadow = false;
  // Campos de otros colores hacia el horizonte
  const patch = (x: number, z: number, w: number, d: number, col: string, ry: number) => { const p = new THREE.PlaneGeometry(w, d, 24, 24); p.rotateX(-Math.PI / 2); p.rotateY(ry); const a = p.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i) + x, Z = a.getZ(i) + z; a.setXYZ(i, X, ground(X, Z) + 0.05, Z); } p.computeVertexNormals(); add(g, p, col).castShadow = false; };
  patch(1, -0.5, 30, 11.5, "#8a5b45", 0); patch(-19, -17, 15, 13, "#f2cf63", 0.12); patch(3, -19, 17, 11, "#a5d86e", -0.08); patch(23, -17, 15, 15, "#f0b45a", 0.1); patch(-27, -1, 14, 15, "#a5d86e", 0.05); patch(28, 1, 14, 15, "#5fb277", -0.05);
  // Surcos y brotes: siguen al tractor
  const leaf = mergeGeometries([0, 1, 2].map((i) => { const s = new THREE.SphereGeometry(0.2, 10, 8); s.scale(0.55, 1.25, 0.32); s.translate(0, 0.22, 0); s.rotateZ(0.55); s.rotateY(i * 2.09); return s; }))!;
  const spots: [number, number][] = []; for (let r = -3; r <= 3; r++) for (let x = -13.5; x < 15.5; x += 0.52) { const z = r * 1.52 - 0.5; if (Math.abs(r) <= 1 && x > 2.6) continue; if (x > 4 && r > 1) continue; spots.push([x, z + (r === -3 ? 0 : rowBend(x))]); }
  const crops = new THREE.InstancedMesh(leaf, c("#6fd06a"), spots.length), o = new THREE.Object3D(); spots.forEach(([x, z], i) => { o.position.set(x, ground(x, z) + 0.05, z); o.rotation.y = i * 1.7; o.scale.setScalar(0.85 + (i % 5) * 0.09); o.updateMatrix(); crops.setMatrixAt(i, o.matrix); }); crops.castShadow = true; g.add(crops);
  // La línea recta que marcaba el GPS
  const guide: THREE.Mesh[] = []; for (let x = -1; x < 15.5; x += 1.15) { const d = add(g, box(0.62, 0.05, 0.15, 0.02), glow("#59e9ff", 1.5), x, ground(x, 0.7) + 0.5, 0.7); d.castShadow = false; guide.push(d); }
  // Tractor
  const t = new THREE.Group(), wheels: THREE.Object3D[] = [];
  add(t, box(2.3, 0.85, 1.05, 0.25), "#f2503f", 0.75, 1.15, 0); add(t, box(0.16, 0.6, 0.8, 0.06), "#ffe08a", 1.92, 1.12, 0); add(t, box(1.25, 0.5, 1.3, 0.14), "#c93a34", -0.75, 0.95, 0);
  for (const s of [-1, 1]) { add(t, box(1.25, 0.14, 0.42, 0.06), "#f2503f", -0.75, 1.68, s * 0.86); add(t, ball(0.13), glow("#fff1b8", 1.4), 1.95, 1.42, s * 0.33); for (const x of [-1.25, -0.2]) add(t, cyl(0.05, 1.25), "#3a3f63", x, 2.15, s * 0.5); }
  add(t, box(1.5, 0.16, 1.4, 0.07), "#ffc857", -0.72, 2.84, 0); add(t, cyl(0.07, 0.8), "#3a3f63", 1.2, 1.9, 0.25); const dome = add(t, new THREE.SphereGeometry(0.26, 24, 12, 0, 6.3, 0, 1.6), glow("#59e9ff", 1.6), -0.72, 2.92, 0);
  const wheel = (x: number, z: number, r: number) => { const w = new THREE.Group(); w.position.set(x, r, z); t.add(w); wheels.push(w); w.userData.r = r; add(w, new THREE.TorusGeometry(r * 0.72, r * 0.28, 14, 34), "#2b2e4d"); add(w, cyl(r * 0.52, 0.22), "#ffc857", 0, 0, 0, Math.PI / 2); for (let i = 0; i < 14; i++) add(w, box(r * 0.16, r * 0.2, 0.36, 0.03), "#2b2e4d", Math.cos(i * 0.4488) * r * 0.97, Math.sin(i * 0.4488) * r * 0.97, 0, 0, 0, i * 0.4488 + Math.PI / 2); };
  for (const s of [-1, 1]) { wheel(-0.85, s * 0.98, 0.88); wheel(1.3, s * 0.78, 0.52); }
  const far = person("#4b7bec", "#c98a62", "#3b2436"); far.g.position.set(-0.62, 1.2, 0); far.g.rotation.y = 1.15; far.g.scale.setScalar(0.82); t.add(far.g); add(far.head, cyl(0.62, 0.06), "#f7d98b", 0, 0.22, 0); add(far.head, cyl(0.34, 0.3, 0.28), "#f7d98b", 0, 0.36, 0); add(far.head, cyl(0.35, 0.09), "#f2503f", 0, 0.28, 0);
  const seeder = new THREE.Group(); seeder.position.set(-2.5, 0, 0); t.add(seeder); add(seeder, box(0.3, 0.3, 3.4, 0.08), "#38b6a5", 0, 0.75, 0); add(seeder, box(1.6, 0.12, 0.14, 0.04), "#3a3f63", 0.8, 0.7, 0); for (let i = -2; i <= 2; i++) { add(seeder, box(0.5, 0.6, 0.46, 0.1), i % 2 ? "#ffc857" : "#38b6a5", 0, 1.12, i * 0.68); add(seeder, cyl(0.26, 0.1), "#2b2e4d", -0.2, 0.26, i * 0.68, Math.PI / 2); }
  t.scale.setScalar(1.18); g.add(t);
  // Granero, silo, molino, árboles, cerca, ovejas y colinas
  const barn = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-2, 0); sh.lineTo(-2, 2.4); sh.lineTo(-1.3, 3.7); sh.lineTo(0, 4.4); sh.lineTo(1.3, 3.7); sh.lineTo(2, 2.4); sh.lineTo(2, 0);
  add(barn, new THREE.ExtrudeGeometry(sh, { depth: 4.6, bevelEnabled: false }), "#e2543f", 0, 0, -4.6);
  for (const s of [-1, 1]) { add(barn, box(1.75, 0.16, 5.1, 0.05), "#5b3a5e", s * 0.72, 4.12, -2.3, 0, 0, -s * 0.5); add(barn, box(1.65, 0.16, 5.1, 0.05), "#5b3a5e", s * 1.75, 3.0, -2.3, 0, 0, -s * 1.08); }
  add(barn, box(1.7, 1.9, 0.12, 0.04), "#fff4dd", 0, 0.95, 0.03); add(barn, box(1.45, 1.65, 0.12, 0.04), "#c23f35", 0, 0.9, 0.08); for (const s of [-1, 1]) add(barn, box(2.1, 0.12, 0.06, 0.02), "#fff4dd", 0, 0.9, 0.16, 0, 0, s * 0.85); add(barn, cyl(0.42, 0.14), "#fff4dd", 0, 3.1, 0.02, Math.PI / 2); add(barn, cyl(0.3, 0.16), "#5b3a5e", 0, 3.1, 0.04, Math.PI / 2);
  barn.rotation.y = 0.45; barn.scale.setScalar(1.15); pop(barn, -11, -10.5);
  const silo = new THREE.Group(); add(silo, cyl(1.05, 5), "#e8edf8", 0, 2.5, 0); add(silo, new THREE.SphereGeometry(1.08, 28, 12, 0, 6.3, 0, 1.58), "#38b6a5", 0, 5, 0); for (const y of [1, 2.3, 3.6]) add(silo, new THREE.TorusGeometry(1.06, 0.05, 8, 36), "#b8c3de", 0, y, 0, Math.PI / 2); pop(silo, -15.6, -12);
  const mill = new THREE.Group(); add(mill, cyl(0.16, 6.4, 0.09), "#f7f9ff", 0, 3.2, 0); const blades = new THREE.Group(); blades.position.set(0, 6.4, 0.3); mill.add(blades); add(blades, ball(0.24), "#ffc857"); for (let i = 0; i < 6; i++) { const b = new THREE.Group(); b.rotation.z = i * Math.PI / 3; blades.add(b); add(b, box(0.42, 1.7, 0.05, 0.02), i % 2 ? "#f7f9ff" : "#ff8a5b", 0, 1.1, 0, 0, 0.35); } pop(mill, 13.5, -12);
  [[-6, -13.5, 1.3, "#3fa56b"], [-19, -8, 1.5, "#4db877"], [7, -11, 1.15, "#3fa56b"], [9.6, -13, 1.5, "#4db877"], [19, -9, 1.4, "#3fa56b"], [22, -12, 1.8, "#4db877"], [-24, -13, 1.7, "#3fa56b"], [1, -26, 1.8, "#4db877"], [15, -25, 2, "#3fa56b"], [-13, -26, 2, "#4db877"]].forEach(([x, z, k, col]) => pop(tree(col as string, k as number), x as number, z as number));
  for (let i = 0; i < 15; i++) { const f = new THREE.Group(); add(f, box(0.2, 0.95, 0.2, 0.05), "#fff4dd", 0, 0.45, 0); for (const y of [0.4, 0.72]) add(f, box(2.1, 0.12, 0.08, 0.03), "#fff4dd", 1, y, 0); pop(f, -15 + i * 2, -7.6); }
  const sheep: THREE.Object3D[] = []; for (const [x, z, ry] of [[-3.4, -9.6, 0.4], [0.4, -10.4, -0.7], [3.2, -9.2, 2.6]]) { const s = new THREE.Group(); for (const [a, b, d, r] of [[0, 0.7, 0, 0.5], [0.35, 0.75, 0.1, 0.36], [-0.35, 0.72, 0, 0.38], [0, 0.95, 0, 0.36]]) add(s, ball(r), "#fffaf0", a, b, d); add(s, ball(0.26), "#4a3350", 0.72, 0.9, 0); for (const k of [-1, 1]) { add(s, ball(0.05), "#ffffff", 0.92, 0.97, k * 0.11); for (const w of [-0.25, 0.25]) add(s, cyl(0.06, 0.45), "#4a3350", w, 0.2, k * 0.2); } s.rotation.y = ry; const holder = new THREE.Group(); holder.add(s); pop(holder, x, z); sheep.push(s); }
  [[-30, -34, 9, "#5fb277"], [-8, -40, 12, "#6cc07e"], [18, -38, 10, "#5fb277"], [38, -30, 9, "#6cc07e"]].forEach(([x, z, r, col]) => { const h = new THREE.Group(), m = add(h, ball(r as number), col as string); m.scale.y = 0.42; m.castShadow = false; pop(h, x as number, z as number, -0.6); });
  // Satélite GPS y las señales que manda al tractor
  const sat = new THREE.Group(); add(sat, box(1, 1, 1, 0.12), "#ffc857"); for (const s of [-1, 1]) { add(sat, box(1.9, 0.9, 0.08, 0.03), "#2540a4", s * 1.7, 0, 0); add(sat, cyl(0.05, 0.4), "#dfe6f5", s * 0.65, 0, 0, 0, 0, Math.PI / 2); } add(sat, new THREE.SphereGeometry(0.42, 20, 10, 0, 6.3, 0, 1.1), "#f7f9ff", 0, -0.85, 0); sat.position.set(11, 8.6, -5); sat.rotation.set(0.2, -0.4, 0.35); g.add(sat);
  const dots = Array.from({ length: 13 }, () => { const m = add(g, ball(0.13), glow("#59e9ff", 1.8)); m.castShadow = false; return m; });
  return { g, pops, tractor: t, wheels, dome, guide, sheep, blades, sat, dots, farmer: far, crops };
}

export function makeCity() {
  const g = new THREE.Group(), pops: Pop[] = [], r = rng(77); const pop = <T extends THREE.Object3D>(o: T, x: number, z: number, dy = 0) => { sit(o, x, z, dy); g.add(o); pops.push(o as unknown as Pop); return o; };
  add(g, capGeo(34), "#4a56a6").castShadow = false;
  // Edificios con ventanas encendidas
  const lit: THREE.MeshStandardMaterial[] = [];
  const facade = (base: string, seed: number) => { const q = rng(seed), on: [number, number, string][] = []; const paint = (em: boolean) => canvasTex(128, 256, (x) => { x.fillStyle = em ? "#000" : base; x.fillRect(0, 0, 128, 256); if (!em) for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) on[j * 4 + i] = [i, j, q() > 0.24 ? (q() > 0.25 ? "#ffd27a" : "#ffb56b") : ""]; for (const [i, j, k] of on) { x.fillStyle = k || (em ? "#000" : "#1b2352"); x.beginPath(); x.roundRect(13 + i * 28, 14 + j * 27, 18, 17, 4); x.fill(); } }); const map = paint(false), m = mat("#ffffff", { map, emissiveMap: paint(true), emissive: "#ffffff", emissiveIntensity: 1.25 }); lit.push(m); return m; };
  const faces = ["#5b68c4", "#6f5bb8", "#3f7fb5", "#7a4f9c", "#4a59ad"].map((b, i) => facade(b, 31 + i * 17));
  const building = (w: number, h: number, i: number) => { const b = new THREE.Group(); const side = faces[i % 5], top = c(["#8d9af0", "#a58bea", "#6fb4e6"][i % 3]); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), [side, side, top, top, side, side]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; b.add(m); add(b, box(w + 0.18, 0.2, w + 0.18, 0.06), top, 0, h, 0); if (i % 3 === 0) { add(b, cyl(0.05, 1.3), "#cfd8ff", 0, h + 0.7, 0); add(b, ball(0.11), glow("#ff5c6c", 3), 0, h + 1.4, 0); } else if (i % 3 === 1) add(b, box(w * 0.4, 0.5, w * 0.4, 0.06), top, w * 0.15, h + 0.3, 0); else { add(b, cyl(0.42, 0.7), "#ff9d5c", 0, h + 0.55, 0); add(b, new THREE.ConeGeometry(0.5, 0.35, 24), "#ffc857", 0, h + 1.05, 0); } return b; };
  let i = 0; for (let z = -9; z >= -24; z -= 3.7) for (let x = -3; x <= 17; x += 2.9) { const near = -9 - z, h = 2.2 + r() * 3.4 + near * 0.17 + (Math.abs(x - 8) < 4 ? 1.9 : 0); const b = building(1.75 + r() * 0.5, h, i++); b.rotation.y = 0.12; pop(b, x + r() * 0.7, z + r() * 0.6); }
  for (const [x, z] of [[-16, -13], [-13, -17], [-19, -19], [-9.5, -15], [-22, -14], [21, -13], [23, -18], [-6.5, -20], [-25, -22], [-15.5, -23], [20, -8.5], [-20, -8.5], [-10, -11]]) pop(pine(r() > 0.5 ? "#2f8f86" : "#2a7a86", 1 + r() * 0.7), x, z);
  [[-34, -32, 11, "#3d4a9c"], [-12, -40, 13, "#4452a8"], [16, -42, 12, "#3d4a9c"], [38, -32, 11, "#4452a8"]].forEach(([x, z, k, col]) => { const h = new THREE.Group(), m = add(h, ball(k as number), col as string); m.scale.y = 0.4; m.castShadow = false; pop(h, x as number, z as number, -0.6); });
  // Torres eléctricas y cables por los que corre la energía
  const wires: THREE.CatmullRomCurve3[] = [], tops: THREE.Vector3[][] = [];
  for (const [x, z] of [[-1.2, -1.6], [6.2, -4.8], [14.5, -6.6], [24, -8]]) { const p = new THREE.Group(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const m = add(p, cyl(0.07, 5.4), "#cfd8ff", a * 0.32, 2.65, b * 0.32); m.rotation.set(-b * 0.1, 0, a * 0.1); } for (const y of [1.2, 2.4, 3.5]) { const w = 1.3 - y * 0.23; add(p, box(w, 0.08, 0.08, 0.02), "#cfd8ff", 0, y, 0.25); add(p, box(0.08, 0.08, w, 0.02), "#cfd8ff", 0.25, y, 0); } add(p, box(0.12, 0.12, 2.9, 0.04), "#cfd8ff", 0, 4.7, 0); add(p, box(0.12, 0.12, 2.0, 0.04), "#cfd8ff", 0, 5.3, 0); const gy = ground(x, z); tops.push([-1.35, 1.35].map((k) => V(x, gy + 4.4, z + k))); for (const k of [-1.35, 1.35]) add(p, ball(0.13), "#ff9d5c", 0, 4.5, k); pop(p, x, z); }
  for (let k = 0; k < 3; k++) for (const s of [0, 1]) { const a = tops[k][s], b = tops[k + 1][s], m = a.clone().lerp(b, 0.5); m.y -= 0.9; const cv = new THREE.CatmullRomCurve3([a, m, b]); wires.push(cv); add(g, new THREE.TubeGeometry(cv, 24, 0.035, 5), "#dfe6ff"); }
  const sparks = Array.from({ length: 12 }, () => { const m = add(g, ball(0.13), glow("#ffe27a", 2.6)); m.castShadow = false; return m; });
  // Sala de control, abierta por delante como una casa de muñecas
  const room = new THREE.Group(); add(room, box(7.6, 0.3, 4, 0.1), "#7b86d9", 0, 0.15, 0); add(room, box(7.6, 4.2, 0.25, 0.08), "#39459a", 0, 2.2, -1.9); add(room, box(0.25, 4.2, 4, 0.08), "#4a57b4", -3.7, 2.2, 0); add(room, box(8, 0.3, 4.4, 0.1), "#ff9d5c", 0, 4.35, 0); add(room, box(2.6, 0.9, 0.2, 0.08), "#ffc857", 1.9, 4.9, 1.5);
  const bolt = new THREE.Shape(); [[0.1, 0.36], [-0.2, -0.04], [0, -0.04], [-0.1, -0.36], [0.2, 0.06], [0, 0.06]].forEach(([x, y], n) => bolt[n ? "lineTo" : "moveTo"](x, y)); add(room, new THREE.ShapeGeometry(bolt), "#2b2458", 1.9, 4.9, 1.62);
  const screenCtx = document.createElement("canvas"); screenCtx.width = 512; screenCtx.height = 256; const screen = new THREE.CanvasTexture(screenCtx); screen.colorSpace = THREE.SRGBColorSpace;
  add(room, box(4.5, 2.3, 0.16, 0.08), "#1a2150", 0.75, 2.75, -1.72); add(room, new THREE.PlaneGeometry(4.2, 2.05), new THREE.MeshBasicMaterial({ map: screen }), 0.75, 2.75, -1.62);
  for (const y of [1.6, 2.5, 3.4]) add(room, box(0.9, 0.62, 0.14, 0.06), glow(y > 3 ? "#ff8a5b" : y > 2 ? "#59e9ff" : "#8dffb0", 0.9), -2.6, y, -1.7);
  add(room, box(3.6, 0.16, 1.15, 0.06), "#fff4dd", 1.25, 1.35, 0.05); for (const x of [-0.35, 2.85]) add(room, box(0.16, 1.1, 1, 0.05), "#ffc857", x, 0.8, 0.05); add(room, box(1.25, 0.8, 0.1, 0.05), "#1a2150", 2.0, 2.0, -0.15, 0, -0.5); add(room, new THREE.PlaneGeometry(1.1, 0.65), glow("#59e9ff", 0.8), 1.97, 2.0, -0.08, 0, -0.5); add(room, box(0.8, 0.06, 0.32, 0.02), "#7b86d9", 1.3, 1.46, 0.25);
  const op = person("#ff9d5c", "#8d5a3c", "#221530", 1.35); op.g.position.set(0.1, 0.35, 0.5); op.g.rotation.y = 0.75; room.add(op.g); op.r.rotation.x = -1.2; op.l.rotation.x = -1.2; add(op.head, new THREE.TorusGeometry(0.36, 0.045, 8, 28, Math.PI), "#59e9ff"); for (const s of [-1, 1]) add(op.head, ball(0.11), "#59e9ff", s * 0.35, -0.02, 0);
  const lamp = new THREE.PointLight("#ffcf8a", 26, 11, 1.8); lamp.position.set(0.6, 3.6, 1.6); room.add(lamp);
  room.rotation.y = 0.2; room.scale.setScalar(1.05); pop(room, -8.4, -2.4);
  // Gente que salió a mirar la aurora
  const crowd: ReturnType<typeof person>[] = []; for (const [x, z, sh, sk, ha, k, ry] of [[7.6, -0.2, "#ff6b8a", "#e6a87c", "#5a2f22", 1.15, 2.7], [9.0, 0.2, "#59c9ff", "#8d5a3c", "#221530", 0.78, 3.0], [10.4, -0.3, "#8ddf7a", "#c98a62", "#2f2140", 1.2, 3.5]] as [number, number, string, string, string, number, number][]) { const p = person(sh, sk, ha, k); p.g.rotation.y = ry; p.head.rotation.x = -0.45; crowd.push(p); const h = new THREE.Group(); h.add(p.g); pop(h, x, z); } crowd[0].r.rotation.z = 2.5; crowd[1].l.rotation.z = -2.6; crowd[1].r.rotation.z = 2.6;
  return { g, pops, lit, wires, sparks, op, crowd, screen, screenCtx: screenCtx.getContext("2d")!, room };
}
