// Small geometry helpers shared by everything that is built from primitives.
import { THREE } from './gfx.js';
export const H = Math.PI / 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const T = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
export const bx = (w, h, d, x, y, z, rx, ry, rz) => T(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
export const cy = (r, h, x, y, z, rx = 0, ry = 0, rz = 0, r2 = r, s = 8) => T(new THREE.CylinderGeometry(r2, r, h, s), x, y, z, rx, ry, rz);
export const sp = (r, x, y, z, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 10, 8); g.scale(sx, sy, sz); g.computeVertexNormals(); return T(g, x, y, z); };
export const cap = (r, l, x = 0, y = 0, z = 0, rx, ry, rz) => T(new THREE.CapsuleGeometry(r, l, 3, 9), x, y, z, rx, ry, rz);
export const tor = (r, t, x, y, z, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2, s = 14) => T(new THREE.TorusGeometry(r, t, 5, s, arc), x, y, z, rx, ry, rz);
// upper part of a ball: helmets, hats, pads. cut: how far down it goes, 1 = half
export const dome = (r, x, y, z, sx = 1, sy = 1, sz = 1, cut = 1, rx = 0, ry = 0, rz = 0) => { const g = new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, H * cut); g.scale(sx, sy, sz); g.computeVertexNormals(); return T(g, x, y, z, rx, ry, rz); };
// oval tube from y0 to y1 with its own width and depth at each end: jackets, skirts, hoods, capes
export const tube = (y0, y1, w0, d0, w1, d1, x = 0, z = 0, open = false, a0 = 0, arc = Math.PI * 2, s = 12) => { const h = y1 - y0, g = new THREE.CylinderGeometry(1, 1, h, s, 1, open, a0, arc), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * (t ? w1 : w0) / 2 + x, p.getY(i) + (y0 + y1) / 2, p.getZ(i) * (t ? d1 : d0) / 2 + z); } g.computeVertexNormals(); return g; };
// the same surface seen from the inside, for open cloth
export const flip = g => { const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const q = i[k]; i[k] = i[k + 1]; i[k + 1] = q; } const n = g.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, -n.getX(k), -n.getY(k), -n.getZ(k)); return g; };
