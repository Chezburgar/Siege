// Sound travels through openings, not walls. Rooms are nodes; doors, arches, stairs, hatches and blown-out walls are portals.
// The cheapest route decides how loud and how dull a sound is, and which doorway it seems to come from.
import { ROOMS, STAIRS, LV, roomAt, lvOf } from './map.js';
const OUT = -1, D3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export class Acoustics {
  constructor(world) {
    this.w = world; const P = this.P = []; const idx = (x, y, z) => { const r = roomAt(x, y, z); return r ? ROOMS.indexOf(r) : OUT; }; this.idx = idx;
    const side = (o, y) => o.axis === 'x' ? [idx(o.c - .6, y, o.u ?? (o.u0 + o.u1) / 2), idx(o.c + .6, y, o.u ?? (o.u0 + o.u1) / 2)] : [idx(o.u ?? (o.u0 + o.u1) / 2, y, o.c - .6), idx(o.u ?? (o.u0 + o.u1) / 2, y, o.c + .6)];
    const add = (x, y, z, ab, f) => { if (ab[0] !== ab[1]) P.push({ x, y, z, a: ab[0], b: ab[1], f }); };
    for (const o of world.openings) { const y = (o.y0 + o.y1) / 2, q = o.panel >= 0 ? world.panels[o.panel] : null; add(o.axis === 'x' ? o.c : o.u, y, o.axis === 'x' ? o.u : o.c, side(o, y), () => q && q.up ? (q.touched ? 2.5 : 5) : 0); }
    for (const q of world.panels) if (q.kind === 'soft') { const c = world.center(q), y = q.v0 + 1.5; add(c.x, y, c.z, side(q, y), () => q.touched ? this.gap(q) : 99); } else if (q.kind === 'hatch') { const c = world.center(q); add(c.x, c.y, c.z, [idx(c.x, c.y - 1, c.z), idx(c.x, c.y + 1, c.z)], () => q.up ? 9 : 0); }
    for (const s of STAIRS) if (!s.ext) { const x = (s.lo + s.hi) / 2, z = (s.z0 + s.z1) / 2, y = LV[s.lv + 1]; add(x, y, z, [idx(x, y - 1, z), idx(x, y + 1, z)], () => 0); }
    this.by = new Map(); P.forEach((p, i) => { p.i = i; for (const r of [p.a, p.b]) { if (!this.by.has(r)) this.by.set(r, []); this.by.get(r).push(p); } }); for (const p of P) { const nb = [], ds = []; for (const r of [p.a, p.b]) for (const t of this.by.get(r)) if (t !== p) { nb.push(t.i); ds.push(D3(p, t) + 1); } p.nb = Int32Array.from(nb); p.ds = Float32Array.from(ds); } this.cost = new Float64Array(P.length); this.cv = -1; this.slots = []; this.rm = -2;
  }
  gap(q) { if (q.gapV === q.ver && q.gapC !== undefined) return q.gapC; let n = 0; for (const c of q.m) if (!c) n++; q.gapV = q.ver; return q.gapC = n < 3 ? 99 : Math.max(.5, 7 - n * .05); }
  from(l, now) { // one flood from each listener, reused until they move or the building changes
    const V = this.w.ver, S = this.slots; let q = S.find(q => q.ver === V && now - q.ts < .4 && now >= q.ts && D3(l, q.at) < .5); if (q) { this.d = q.d; this.first = q.first; this.rm = q.rm; return; }
    const { P } = this, cost = this.cost; if (this.cv !== V) { this.cv = V; for (const p of this.w.panels) if (p.touched) p.ver = V; for (const p of P) cost[p.i] = p.f(); }
    q = S.length < 14 ? { d: new Float64Array(P.length), first: new Int32Array(P.length) } : S.shift(); S.push(q); q.ver = V; q.ts = now; q.at = { x: l.x, y: l.y, z: l.z }; q.rm = this.idx(l.x, l.y, l.z); const d = this.d = q.d, first = this.first = q.first; this.rm = q.rm; d.fill(1e9);
    const H = [], F = [], push = (k, f) => { let i = H.length; H.push(k); F.push(f); while (i) { const u = (i - 1) >> 1; if (F[u] <= f) break; H[i] = H[u]; F[i] = F[u]; i = u; } H[i] = k; F[i] = f; }, pop = () => { const r = H[0], k = H.pop(), f = F.pop(), n = H.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && F[c + 1] < F[c]) c++; if (F[c] >= f) break; H[i] = H[c]; F[i] = F[c]; i = c; } H[i] = k; F[i] = f; } return r; };
    for (const p of this.by.get(q.rm) || []) if (cost[p.i] < 99) { d[p.i] = D3(l, p) + cost[p.i]; first[p.i] = p.i; push(p.i, d[p.i]); }
    while (H.length) { const f = F[0], k = pop(), m = d[k]; if (f > m) continue; if (m > 60) break; const { nb, ds } = P[k]; for (let i = 0; i < nb.length; i++) { const t = nb[i], c = cost[t]; if (c >= 99) continue; const v = m + ds[i] + c; if (v < d[t]) { d[t] = v; first[t] = first[k]; push(t, v); } } }
  }
  // how the listener hears a source: effective distance, bends, and the portal it arrives through
  hear(l, s, now) {
    const direct = D3(l, s); if (direct < 1) return { d: direct, muf: 0, at: s }; const r = this.idx(s.x, s.y, s.z); this.from(l, now); if (r === this.rm) return { d: direct, muf: r === OUT && !this.w.los(l, s) ? .45 : 0, at: s };
    let best = 1e9, k = -1; for (const p of this.by.get(r) || []) { const v = this.d[p.i] + D3(p, s); if (v < best) { best = v; k = p.i; } } const wall = direct + 9 + Math.abs(lvOf(s.y) - lvOf(l.y)) * 2; // straight through the structure
    if (k < 0 || wall < best) return { d: wall, muf: 1, at: s }; return { last: this.P[k], d: best, muf: Math.min(.85, Math.max(0, (best - direct) / 14) + .12), at: this.P[this.first[k]] };
  }
}
