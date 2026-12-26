// The shooting readout of the empty building: where the last burst went, how the gun pulls when nobody holds it down, and what the shots did.
import { wrap } from './world.js';
const DEG = 180 / Math.PI, HEAD = .13; // radius of a head in metres, drawn as the dashed ring
// The path the muzzle takes over a full magazine without any mouse movement, in degrees. Same sums as Game.recoil(), minus the noise.
export function pull(w) { const q = w.kick, out = [[0, 0]]; let x = 0, y = 0; for (let n = 0; n < w.mag - 1; n++) { const g = q.grow ? 1 + (q.grow[1] - 1) * Math.min(1, n / q.grow[0]) : 1; x += q.side[n % q.side.length] * g; y += q.up * (n ? 1 : q.first) * g * (1 - (q.back || 0)); out.push([x, y]); } return out; }
export class Burst {
  constructor() { this.v = 0; this.n = 0; this.t = -9; }
  fire(w, b, ds, t) { // one shot leaves the gun; a pause starts a new burst
    if (!this.n || this.w.name !== w.name || t - this.t > Math.max(.45, 108 / w.rpm)) Object.assign(this, { w, o: [b.yaw, b.pitch], p: [], n: 0, got: 0, hits: 0, head: 0, body: 0, far: 0, near: 0, first: 0, fell: 0 });
    for (const d of ds) this.p.push({ x: -wrap(Math.atan2(-d[0], -d[2]) - this.o[0]) * Math.cos(this.o[1]) * DEG, y: (Math.asin(d[1]) - this.o[1]) * DEG, s: this.n, k: 0 });
    this.n++; this.t = t; this.v++;
  }
  hurt(e, t) { if (this.got >= this.n || !e.part) return; this.hits++; if (e.part === 'head') { this.head++; this.hd = 1; } else if (e.part === 'body') this.body = e.d; this.first = this.first || t; this.v++; } // the host reports what was hurt, then the shot that did it
  fall(t) { if (this.first && !this.fell) { this.fell = Math.max(.001, t - this.first); this.v++; } }
  shot(e) { const q = this.p.filter(p => p.s === this.got); e.h.forEach((h, i) => { const m = Math.hypot(h[0] - e.o[0], h[1] - e.o[1], h[2] - e.o[2]); if (h[3] === 'flesh') { if (q[i]) q[i].k = this.hd && q.length === 1 ? 2 : 1; this.near = this.near || m; } else if (h[3] !== 'air') this.far = this.far || m; }); this.got++; this.hd = 0; this.v++; }
  get dist() { return this.near || this.far; }
  get group() { let m = 0; for (const a of this.p) for (const b of this.p) m = Math.max(m, Math.hypot(a.x - b.x, a.y - b.y)); return 2 * Math.tan(m / DEG / 2) * this.dist * 100; } // widest gap between two shots, in cm where they landed
  html() {
    const P = this.p, w = this.w, f = v => v.toFixed(1), xs = P.map(p => p.x), ys = P.map(p => p.y), mid = a => (Math.min(...a) + Math.max(...a)) / 2, cx = mid(xs), cy = mid(ys), R = Math.max(.6, ...P.map(p => Math.max(Math.abs(p.x - cx), Math.abs(p.y - cy)) * 1.12)), X = p => 66 + (p.x - cx) / R * 60, Y = p => 66 - (p.y - cy) / R * 60, one = !w.pellets, ring = this.dist ? Math.atan(HEAD / this.dist) * DEG / R * 60 : 0;
    const mine = `<rect width="132" height="132" class="bg"/>${ring && ring < 120 ? `<circle cx="${f(X(P[0]))}" cy="${f(Y(P[0]))}" r="${f(ring)}" class="hd"/>` : ''}${one ? `<path d="M${P.map(p => f(X(p)) + ' ' + f(Y(p))).join('L')}" class="ln"/>` : ''}${P.map((p, i) => `<circle cx="${f(X(p))}" cy="${f(Y(p))}" r="${p.k === 2 ? 3.6 : p.k ? 2.9 : 1.9}" class="k${p.k}"/>${i || !one ? '' : `<circle cx="${f(X(p))}" cy="${f(Y(p))}" r="5.6" class="st"/>`}`).join('')}`;
    const L = pull(w), lx = L.map(p => p[0]), top = L[L.length - 1][1] || 1, sy = 112 / top, wide = Math.max(...lx) - Math.min(...lx) || 1, sx = Math.min(sy * 5, 58 / wide), mx = mid(lx), at = p => f(43 + (p[0] - mx) * sx) + ' ' + f(122 - p[1] * sy), n = Math.min(this.n, L.length), z = L[n - 1];
    const own = `<rect width="86" height="132" class="bg"/><path d="M${L.map(at).join('L')}" class="ln"/>${n > 1 ? `<path d="M${L.slice(0, n).map(at).join('L')}" class="go"/>` : ''}<circle cx="${at(z).split(' ')[0]}" cy="${at(z).split(' ')[1]}" r="3" class="k2"/>`;
    const st = (v, l) => `<div><b>${v}</b>${l}</div>`, d = this.dist;
    return `<h5>${w.name}<small>last burst</small></h5><div class="pl"><figure><svg viewBox="0 0 132 132">${mine}</svg><figcaption>Your shots${ring && ring < 120 ? '. Ring: a head' : ''}</figcaption></figure><figure><svg viewBox="0 0 86 132">${own}</svg><figcaption>Its own pull</figcaption></figure></div><p>${w.kick.feel}</p><div class="ss">${st(`${this.hits}<i>/${P.length}</i>`, one ? 'hits' : 'pellets hit')}${st(this.head, 'to the head')}${st(this.body || '–', 'per body hit')}${st(d ? f(d) + '<i> m</i>' : '–', 'distance')}${st(P.length > 1 && d ? Math.round(this.group) + '<i> cm</i>' : '–', 'spread')}${st(this.fell ? this.fell < .01 ? 'at once' : this.fell.toFixed(2) + '<i> s</i>' : '–', 'to put down')}</div>`;
  }
}
