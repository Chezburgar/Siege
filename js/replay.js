// The last seconds of everybody's movement and shots, kept in a ring. After a death it runs again through the killer's eyes.
import { wrap, clamp } from './world.js';
const HZ = 30, LEN = 9 * HZ, N = 14; // x y z yaw pitch height lean stance moving step weapon hands flags aim
export class Tape {
  constructor() { this.T = new Float64Array(LEN); this.clear(0); }
  clear(n) { this.n = n; this.d = new Float32Array(LEN * Math.max(1, n) * N); this.c = 0; this.ev = []; this.acc = 0; }
  first() { return this.c ? this.T[Math.max(0, this.c - LEN + 1) % LEN] : 0; }
  push(t, dt, P) {
    if (P.length !== this.n) this.clear(P.length); this.acc -= dt; if (this.acc > 0) return; this.acc = Math.max(this.acc, -1 / HZ) + 1 / HZ; const f = this.c++ % LEN, d = this.d; this.T[f] = t;
    P.forEach((p, i) => { const b = p.b, o = (f * this.n + i) * N; d[o] = b.x; d[o + 1] = b.y; d[o + 2] = b.z; d[o + 3] = b.yaw; d[o + 4] = b.pitch; d[o + 5] = b.h; d[o + 6] = b.lean || 0; d[o + 7] = b.stance; d[o + 8] = b.moving || 0; d[o + 9] = b.step || 0; d[o + 10] = p.w || 0; d[o + 11] = p.eq || 0; d[o + 12] = p.fl || 0; d[o + 13] = p.vads || 0; });
  }
  note(e) { this.ev.push(e); if (this.ev.length > 200) this.ev.shift(); }
  at(t, i) { // where player i was at time t
    if (!this.c) return null; const lo = Math.max(0, this.c - LEN), T = this.T, d = this.d; let a = this.c - 1; while (a > lo && T[a % LEN] > t) a--; const b = Math.min(this.c - 1, a + 1), ta = T[a % LEN], tb = T[b % LEN], k = tb > ta ? clamp((t - ta) / (tb - ta), 0, 1) : 0, A = ((a % LEN) * this.n + i) * N, B = ((b % LEN) * this.n + i) * N, jump = Math.hypot(d[B] - d[A], d[B + 2] - d[A + 2]) > 3, L = j => jump ? d[A + j] : d[A + j] + (d[B + j] - d[A + j]) * k;
    return { x: L(0), y: L(1), z: L(2), yaw: d[A + 3] + wrap(d[B + 3] - d[A + 3]) * k, pitch: L(4), h: L(5), lean: L(6), stance: d[A + 7], moving: L(8), step: L(9), w: d[A + 10], eq: d[A + 11], fl: d[A + 12], ads: L(13) };
  }
}
