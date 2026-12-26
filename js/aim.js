// What the gadget in your hand is about to do: the flight path of a throw, or a see-through copy where it would be set down.
import { THREE } from './gfx.js';
import { launch, fly, place } from './sim.js';
import { eyeOf, dirOf } from './world.js';
import { THROW } from './data.js';
const N = 96, A = new THREE.Vector3(), B = new THREE.Vector3(), S = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
const basic = (color, opacity, x) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, ...x });
export class Aim {
  constructor(scene) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d'); const bar = (x, w, a) => { const q = g.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, '#0000'); q.addColorStop(.14, `rgba(8,12,12,${a * .75})`); q.addColorStop(.28, `rgba(8,12,12,${a * .85})`); q.addColorStop(.36, `rgba(255,255,255,${a})`); q.addColorStop(.64, `rgba(255,255,255,${a})`); q.addColorStop(.72, `rgba(8,12,12,${a * .85})`); q.addColorStop(.86, `rgba(8,12,12,${a * .75})`); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(x, 0, w, 32); }; bar(0, 64, .42); bar(6, 40, 1); const t = this.tex = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const G = this.geo = new THREE.BufferGeometry(), I = []; this.pos = new Float32Array(N * 6); this.col = new Float32Array(N * 8); this.uv = new Float32Array(N * 4); for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); G.setIndex(I); G.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); G.setAttribute('color', new THREE.BufferAttribute(this.col, 4)); G.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2));
    this.line = new THREE.Mesh(G, basic(0xffffff, 1, { map: t, vertexColors: true })); this.line.frustumCulled = false; this.line.renderOrder = 6;
    this.ring = new THREE.Group(); this.rm = basic(0xffd27a, .95); this.ring.add(new THREE.Mesh(new THREE.RingGeometry(.1, .13, 28), this.rm), new THREE.Mesh(new THREE.CircleGeometry(.03, 14), this.rm), new THREE.Mesh(new THREE.RingGeometry(.128, .142, 28), basic(0x0a0f0f, .7)), new THREE.Mesh(new THREE.RingGeometry(.088, .102, 28), basic(0x0a0f0f, .7))); this.ring.children.forEach(m => { m.renderOrder = 7; }); this.end = new THREE.Mesh(new THREE.RingGeometry(.05, .07, 20), basic(0xf4f0e2, .5)); this.end.renderOrder = 7;
    this.gm = basic(0x7ff0c8, .38, { side: THREE.FrontSide }); this.scene = scene; this.gh = null; this.gid = ''; for (const m of [this.line, this.ring, this.end]) { m.visible = false; scene.add(m); }
  }
  hide() { this.line.visible = this.ring.visible = this.end.visible = false; if (this.gh) this.gh.visible = false; this.why = ''; }
  dispose() { this.scene.remove(this.line, this.ring, this.end); if (this.gh) this.scene.remove(this.gh); }
  // The same launch and flight the host runs, so the line is where the throw will go
  path(world, b, id) {
    const q = launch(eyeOf(b), dirOf(b.yaw, b.pitch), id), P = [[q.x, q.y, q.z]], o = { P, hit: null, at: 0 }; let bounce = 0, t = 0;
    while (P.length < N && t < q.fuse && t < 3.2) { t += 1 / 30; const h = fly(world, q, 1 / 30); P.push([q.x, q.y, q.z]); if (h) { if (!o.hit) { o.hit = h; o.at = P.length - 1; o.x = q.x; o.y = q.y; o.z = q.z; } if (q.stick || id === 'impact' || q.rest || ++bounce > 2) break; } if (q.y < -7) break; } return o;
  }
  show(world, b, id, cam, held, hand, t) {
    const o = this.path(world, b, id), P = o.P, n = P.length, last = o.hit ? o.at : n - 1, p = this.pos, c = this.col, v = this.uv, W = world, al = held ? 1 : .7; if (this.gh) this.gh.visible = false; let len = 0; const Q = i => A.set(...P[i]);
    // the line leaves the hand, not the eye: slide the first two metres sideways toward it
    const off = [hand[0] - P[0][0], hand[1] - P[0][1], hand[2] - P[0][2]]; let l = 0; for (let i = 0; i < n; i++) { if (i) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); P[i][3] = l; const k = Math.max(0, 1 - l / 2.6) ** 2; P[i][4] = P[i][0] + off[0] * k; P[i][5] = P[i][1] + off[1] * k; P[i][6] = P[i][2] + off[2] * k; }
    for (let i = 0; i < N; i++) { const j = Math.min(i, n - 1), a = P[Math.max(0, j - 1)], z = P[Math.min(n - 1, j + 1)], q = P[j]; A.set(z[4] - a[4], z[5] - a[5], z[6] - a[6]); B.set(cam.position.x - q[4], cam.position.y - q[5], cam.position.z - q[6]); const d = B.length(); S.crossVectors(A, B).normalize().multiplyScalar(Math.min(.085, .008 + d * .0052)); if (!isFinite(S.x)) S.set(0, 0, 0); for (const [k, s] of [[0, 1], [1, -1]]) { const m = (i * 2 + k) * 3; p[m] = q[4] + S.x * s; p[m + 1] = q[5] + S.y * s; p[m + 2] = q[6] + S.z * s; v[(i * 2 + k) * 2] = q[3] * 1.9 - t * 1.4; v[(i * 2 + k) * 2 + 1] = k; const e = (i * 2 + k) * 4, f = i >= n ? 0 : i <= last ? Math.min(1, q[3] / .5) * al : Math.max(0, .55 - (i - last) * .022) * al; c[e] = held ? 1 : .96; c[e + 1] = held ? .84 : .94; c[e + 2] = held ? .5 : .88; c[e + 3] = f; } }
    for (const a of ['position', 'color', 'uv']) this.geo.attributes[a].needsUpdate = true; this.line.visible = true; this.rm.color.setHex(held ? 0xffc34d : 0xf4f0e2); this.rm.opacity = al;
    if (o.hit) { const h = o.hit.n, s = Math.max(.35, Math.min(3, .4 + Math.hypot(cam.position.x - o.x, cam.position.y - o.y, cam.position.z - o.z) * .2)); this.ring.position.set(o.x - h[0] * .015, o.y - h[1] * .015, o.z - h[2] * .015); this.ring.quaternion.setFromUnitVectors(Z, S.set(...h)); this.ring.scale.setScalar(s * (held ? 1 + Math.sin(t * 9) * .06 : 1)); this.ring.visible = true; } else this.ring.visible = false;
    const e = P[n - 1]; this.end.visible = o.hit && last < n - 1; if (this.end.visible) { this.end.position.set(e[0], e[1] - .02, e[2]); this.end.rotation.set(-Math.PI / 2, 0, 0); } return o;
  }
  // see-through copy of something that is set down by hand
  ghost(world, ents, b, id, mesh, t) {
    this.line.visible = this.ring.visible = this.end.visible = false; const q = place(world, ents, b, id), ok = q && !q.why; this.why = q && q.why || (ok ? '' : 'none'); const key = id + (ok ? (q.ax || '') + (q.n || []).map(v => v.toFixed(1)).join() + (q.w || '') + (q.len ? q.len.toFixed(1) : '') : '');
    if (ok && this.gid !== key) { if (this.gh) this.scene.remove(this.gh); this.gh = mesh({ type: id, ...q }); this.gh.traverse(m => { if (m.isMesh) { m.material = this.gm; m.renderOrder = 6; } }); if (id === 'gate') this.gh.children[1].scale.set(3.2, 3.2, q.len); this.scene.add(this.gh); this.gid = key; }
    if (!this.gh) return q; this.gh.visible = !!ok; if (ok) { this.gh.position.set(q.x, q.y, q.z); if (['damp', 'inter', 'wire', 'shield', 'gate'].includes(id)) this.gh.rotation.y = q.yaw; this.gm.opacity = .34 + Math.sin(t * 4) * .07; } return q;
  }
}
export const flies = id => id in THROW && id !== 'bolt';
