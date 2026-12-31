// src/scene/bake.ts — funde muchas piezas en una sola malla con el color en cada vértice: de cientos de dibujos por fotograma a unos pocos
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const PAINT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });

const paint = (g: THREE.BufferGeometry, c: THREE.Color) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
const plain = (src: THREE.BufferGeometry, m: THREE.Matrix4) => { const g = src.index ? src.toNonIndexed() : src.clone(); for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k); g.morphAttributes = {}; g.applyMatrix4(m); g.clearGroups(); return g; };
const isPlain = (m: THREE.Material | THREE.Material[]) => !Array.isArray(m) && (m as THREE.MeshStandardMaterial).isMeshStandardMaterial && !(m as THREE.MeshStandardMaterial).map && !m.transparent && (m as THREE.MeshStandardMaterial).emissiveIntensity * (m as THREE.MeshStandardMaterial).emissive.getHex() === 0 && m.side === THREE.FrontSide && (m as THREE.MeshStandardMaterial).roughness > 0.6;

/** Funde las piezas lisas que cuelgan de root. "stop" son las partes que se mueven solas: se funden aparte */
export function bake(root: THREE.Object3D, stop: THREE.Object3D[] = []) {
  const own = stop.filter((s) => { for (let p = s.parent; p; p = p.parent) if (p === root) return true; return false; });
  [...own, root].forEach((o) => fuse(o, stop));
}
function fuse(root: THREE.Object3D, stop: THREE.Object3D[]) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), geos: THREE.BufferGeometry[] = [], gone: THREE.Mesh[] = [];
  const walk = (o: THREE.Object3D) => { for (const ch of o.children) { if (stop.includes(ch) || (ch as any).isInstancedMesh || !ch.visible) continue; const m = ch as THREE.Mesh; if (m.isMesh && isPlain(m.material) && m.castShadow) { geos.push(paint(plain(m.geometry, new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)), (m.material as THREE.MeshStandardMaterial).color)); gone.push(m); } walk(ch); } };
  walk(root); if (geos.length < 2) return;
  gone.forEach((m) => { if (m.children.some((k) => !gone.includes(k as THREE.Mesh))) { const g = new THREE.Group(); g.position.copy(m.position); g.quaternion.copy(m.quaternion); g.scale.copy(m.scale); g.add(...m.children.filter((k) => !gone.includes(k as THREE.Mesh))); m.parent?.add(g); } m.removeFromParent(); });
  const one = new THREE.Mesh(mergeGeometries(geos)!, PAINT); one.castShadow = one.receiveShadow = true; root.add(one);
}

/** Funde los países (tapa y borde), sus líneas y sus rótulos */
export function bakeGlobe(globe: THREE.Object3D, kind: "polygon" | "label") {
  globe.updateMatrixWorld(true); const inv = globe.matrixWorld.clone().invert(), faces: THREE.BufferGeometry[] = [], lines: THREE.BufferGeometry[] = [], c = new THREE.Color();
  globe.traverse((o: any) => {
    if (o.__globeObjType !== kind) return;
    o.traverse((m: any) => {
      if (!m.geometry?.attributes?.position) return; const mx = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
      if (m.isLine || m.isLineSegments) { const g = plain(m.geometry, mx); g.deleteAttribute("normal"); lines.push(g); return; } if (!m.isMesh) return;
      const mats = [m.material].flat(), src = m.geometry as THREE.BufferGeometry, g = plain(src, mx); if (!g.attributes.normal) g.computeVertexNormals(); paint(g, c.set("#fff"));
      const col = g.attributes.color as THREE.BufferAttribute; for (const gr of src.groups.length ? src.groups : [{ start: 0, count: col.count, materialIndex: 0 }]) { const k = (mats[gr.materialIndex ?? 0] ?? mats[0]).color as THREE.Color; for (let i = gr.start; i < Math.min(col.count, gr.start + gr.count); i++) col.setXYZ(i, k.r, k.g, k.b); }
      faces.push(g);
    });
  });
  return { faces: faces.length ? mergeGeometries(faces) : null, lines: lines.length ? mergeGeometries(lines) : null };
}

/** ¿Cae el punto (longitud, latitud) dentro del país? */
export function inside(f: any, lo: number, la: number) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  return polys.some((rings: number[][][]) => { let hit = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (Math.abs(xi - xj) < 180 && yi > la !== yj > la && lo < ((xj - xi) * (la - yi)) / (yj - yi) + xi) hit = !hit; } return hit; });
}
