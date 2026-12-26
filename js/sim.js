// Host-authoritative match. Humans own their own movement; everything that hurts, breaks or scores is decided here.
import { ATK, DEF, RULES, WEAPONS, SECOND, OPS, OP, EYE, USE, THROW, fit, fits, kit, GNAME, SAYS, STD, POOL } from './data.js';
import { SITES, SPAWNS, ROOMS, LV, W, D, insideXZ, inside } from './map.js';
import { World, Nav, newBody, movePlayer, eyeOf, dirOf, clamp, dist3, wrap, SOLID, EMPTY, GLASS, PORT } from './world.js';
import { Acoustics } from './acoustics.js';
import { Bot, Team } from './bots.js';
import { proof } from './admin.js';
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
export const ELECTRONIC = new Set(['drone', 'zdrone', 'eye', 'cam', 'bulk', 'squeak', 'damp', 'inter', 'rail', 'trip', 'bell']), CAMS = new Set(['cam', 'eye', 'bulk']);
export const ENT_R = { drone: .16, zdrone: .16, cam: .15, eye: .1, damp: .16, inter: .17, rail: .16, trip: .13, bell: .13, shard: .14, tangle: .13, wire: 0, c4: 0, breach: .2, lance: .3, drill: .2, bolt: .1, satchel: .14, gate: .11, squeak: .12, bulk: .16, uplink: 0, ext: .1, gas: .15 };
const PROP = new Set(['ext', 'gas']), solid = e => e.type === 'gas' ? [.16, 1.05, .15] : e.type === 'ext' ? [-.2, .16, .1] : e.type === 'gate' ? [.06, .24, .1] : [.05, .08, ENT_R[e.type]]; // hit shape: bottom, top, radius

// World-changing events are applied by this one function on every peer
export function applyWorld(w, e) {
  if (e.e === 'carve') { let n = 0; const run = new Set(); for (const c of e.c) { const p = w.panels[c[0]], k = w.carve(p, c[1], c[2], c[3], c[4], c[5]); if (k) { n += k; run.add(p.run); } } for (const r of run) w.settle(r.find(p => p.up) || r[0]); e.n = n; }
  else if (e.e === 'fill') { const p = w.panels[e.p]; p.reinf = e.r || 0; w.fill(p, e.v); if (p.kind === 'barr' && e.v && w.openings[p.opening].kind === 'door') { for (let j = 0; j < 3; j++) for (let i = 4; i < 8; i++) p.m[j * p.nu + i] = 0; w.onPanel && w.onPanel(p); } }
  else if (e.e === 'glass') w.glass(w.panels[e.p], e.u, e.v, e.s); else if (e.e === 'cg') w.crack(w.panels[e.p], e.u, e.v, e.k); else if (e.e === 'eject') w.unglass(w.panels[e.p]);
  else if (e.e === 'box') w.addBox({ ...e.b }); else if (e.e === 'unbox') w.removeBox(e.id); else if (e.e === 'reset') { w.reset(); for (const o of w.openings) if (o.ext && o.panel >= 0) applyWorld(w, { e: 'fill', p: o.panel, v: SOLID }); }
}
export function moveDrone(w, d, i, dt) {
  const f = i.f || 0, s = i.s || 0, l = Math.max(1, Math.hypot(f, s)), sp = 2.9, sn = Math.sin(d.yaw), cs = Math.cos(d.yaw), a = Math.min(1, dt * 6); d.vx += ((-sn * f + cs * s) / l * sp - d.vx) * a; d.vz += ((-cs * f - sn * s) / l * sp - d.vz) * a; d.vy -= 13 * dt;
  // Coyote time and a short input buffer: a press just before landing or just after an edge still counts.
  d.air = d.ground ? 0 : (d.air ?? 1) + dt; d.want = i.jump ? .16 : Math.max(0, (d.want || 0) - dt); if (d.want > 0 && d.air < .1) { d.vy = 5; d.want = 0; d.air = 1; d.hop = 1; }
  const free = (x, y, z) => !w.blocked(x - .12, y + .02, z - .12, x + .12, y + .16, z + .12), n = 3; let g = 0;
  for (let q = 0; q < n; q++) {
    const x = d.x + d.vx * dt / n, z = d.z + d.vz * dt / n, st = d.air < .1; if (free(x, d.y, d.z)) d.x = x; else if (st && free(x, d.y + .22, d.z)) { d.x = x; d.y += .22; } else d.vx = 0; if (free(d.x, d.y, z)) d.z = z; else if (st && free(d.x, d.y + .22, z)) { d.z = z; d.y += .22; } else d.vz = 0;
    const y = d.y + d.vy * dt / n; if (free(d.x, y, d.z)) d.y = y; else { if (d.vy < 0) { g = 1; if (d.vy < -2.5) d.land = -d.vy; } d.vy = 0; }
  }
  d.ground = g;
}
const inRoom = (r, b) => { const y = LV[r.lv]; return b.x > r.x0 && b.x < r.x1 && b.z > r.z0 && b.z < r.z1 && Math.abs(b.y - y) < 1.2; };
export const inSite = (site, b) => inRoom(ROOMS[SITES[site].ra], b) || inRoom(ROOMS[SITES[site].rb], b);
// What would holding F do right now? Shared by HUD prompts, bots and the host.
export function interaction(c, p) {
  const a = reach(c, p); if (a && ['revive', 'disarm', 'plant'].includes(a.k) || !p.alive || p.down || p.b.vault || p.b.rappel || !['prep', 'action'].includes(c.phase)) return a;
  for (const e of c.ents.values()) if (e.type === 'c4' && e.on === p.i) return { k: 'unc4', id: e.id, t: RULES.unc4, label: `Pull the C4 off (${RULES.unc4} s)` };
  return a;
}
function reach(c, p) {
  const b = p.b; if (!p.alive || p.down || b.vault) return null; const w = c.world, act = c.phase === 'action' || c.phase === 'prep'; if (!act) return null;
  if (b.rappel) return null;
  for (const q of c.players) if (q !== p && q.team === p.team && q.alive && q.down && dist3(q.b, b) < 1.6) return { k: 'revive', id: q.i, t: RULES.revive, label: 'Revive ' + q.name };
  const up = c.uplink; if (up && up.planted && p.team === DEF && dist3(up, b) < 1.6) return { k: 'disarm', id: 0, t: c.opts.plant, label: 'Disable uplink' };
  if (c.phase === 'action' && p.team === ATK && up) { if (!up.planted && up.carrier < 0 && dist3(up, b) < 1.6) return { k: 'pickup', id: 0, t: .2, label: 'Pick up uplink' }; if (up.carrier === p.i && inSite(c.site, b)) return { k: 'plant', id: 0, t: c.opts.plant, label: 'Plant uplink' }; }
  const e = eyeOf(b), d = dirOf(b.yaw, b.pitch), h = w.ray(e.x, e.y, e.z, d[0], d[1], d[2], 2.1);
  if (p.team === DEF && h && h.panel && h.panel.reinforceable && !h.panel.reinf && p.reinf > 0) { let n = 0; for (const x of h.panel.m) if (x) n++; if (n > h.panel.m.length * .6 && !h.panel.m.includes(GLASS)) return { k: 'reinforce', id: h.panel.id, t: RULES.reinforce, label: h.panel.kind === 'hatch' ? 'Reinforce hatch' : 'Reinforce wall' }; }
  for (const o of w.openings) { if (o.panel < 0 || Math.abs(o.y0 - (o.kind === 'win' ? .9 : 0) - b.y) > .5) continue; const x = o.axis === 'x' ? o.c : o.u, z = o.axis === 'x' ? o.u : o.c, dx = x - b.x, dz = z - b.z, r = Math.hypot(dx, dz); if (r > 1.6 || r < .35 || (dx * d[0] + dz * d[2]) / r < .6 * Math.hypot(d[0], d[2])) continue; const P = w.panels[o.panel]; if (!P.up) return { k: 'barricade', id: P.id, t: RULES.barricade, label: 'Barricade' }; if (p.team === DEF) return { k: 'unbar', id: P.id, t: RULES.unbar, label: 'Tear down barricade' }; }
  return null;
}
function segHit(o, d, a, b, r) { // ray vs capsule, approximate entry distance
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = o[0] - a[0], wy = o[1] - a[1], wz = o[2] - a[2], B = d[0] * ux + d[1] * uy + d[2] * uz, C = ux * ux + uy * uy + uz * uz, D1 = d[0] * wx + d[1] * wy + d[2] * wz, E = ux * wx + uy * wy + uz * wz, den = C - B * B; let s = den > 1e-6 ? (E - B * D1) / den : 0; s = clamp(s, 0, 1); const t = s * B - D1; if (t < 0) return -1; const x = wx + d[0] * t - ux * s, y = wy + d[1] * t - uy * s, z = wz + d[2] * t - uz * s, q = x * x + y * y + z * z; return q > r * r ? -1 : Math.max(0, t - Math.sqrt(r * r - q));
}
export function hitBody(o, d, b) {
  const sn = Math.sin(b.yaw), cs = Math.cos(b.yaw), L = (b.lean || 0) * .42, hx = b.x + cs * L, hz = b.z - sn * L; let parts;
  if (b.inv || b.rappel && b.rappel.inv) { const y = b.y + b.h; parts = [['head', [hx, y + .05, hz], [hx, y - .03, hz], .14], ['body', [hx * .85 + b.x * .15, y + .32, hz * .85 + b.z * .15], [b.x, y + .78, b.z], .23], ['limb', [b.x, y + .84, b.z], [b.x, y + 1.4, b.z], .17]]; } else
  if (b.stance === 2) { const bx = sn, bz = cs; parts = [['head', [hx, b.y + b.h, hz], [hx, b.y + b.h - .04, hz], .15], ['body', [hx + bx * .25, b.y + .2, hz + bz * .25], [b.x + bx * .85, b.y + .18, b.z + bz * .85], .22], ['limb', [b.x + bx * .9, b.y + .14, b.z + bz * .9], [b.x + bx * 1.6, b.y + .1, b.z + bz * 1.6], .16]]; }
  else { const y = b.y; parts = [['head', [hx, y + b.h + .03, hz], [hx, y + b.h - .05, hz], .14], ['body', [hx * .85 + b.x * .15, y + b.h - .32, hz * .85 + b.z * .15], [b.x, y + b.h * .52, b.z], .23], ['limb', [b.x, y + b.h * .48, b.z], [b.x, y + .12, b.z], .17]]; }
  let best = null; for (const [k, p, q, r] of parts) { const t = segHit(o, d, p, q, r); if (t >= 0 && (!best || t < best.t)) best = { t, part: k }; } return best;
}

// ---- thrown and placed gadgets. The host and the player's preview share this code, so what you see is where it goes.
export const launch = (e, d, id) => { const sp = THROW[id][0]; return { kind: id, x: e.x + d[0] * .3, y: e.y + d[1] * .3 - .05, z: e.z + d[2] * .3, vx: d[0] * sp, vy: d[1] * sp + (sp > 20 ? 0 : 1.6), vz: d[2] * sp, fuse: THROW[id][1], stick: THROW[id][2] }; };
export function fly(w, e, dt) { // one step of flight; returns what was struck
  e.vy -= (e.kind === 'bolt' ? 2 : 13) * dt; const l = Math.hypot(e.vx, e.vy, e.vz), s = l * dt; if (l <= .05) return null;
  const d = [e.vx / l, e.vy / l, e.vz / l], h = w.ray(e.x, e.y, e.z, ...d, s + .05); if (!h) { e.x += d[0] * s; e.y += d[1] * s; e.z += d[2] * s; return null; }
  e.x = h.x + h.n[0] * .04; e.y = h.y + h.n[1] * .04; e.z = h.z + h.n[2] * .04; if (e.stick || e.kind === 'impact') return h;
  const n = e.vx * h.n[0] + e.vy * h.n[1] + e.vz * h.n[2]; e.vx = (e.vx - 1.45 * n * h.n[0]) * .62; e.vy = (e.vy - 1.45 * n * h.n[1]) * .62; e.vz = (e.vz - 1.45 * n * h.n[2]) * .62; h.hard = l > 2; if (h.n[1] > .5 && Math.hypot(e.vx, e.vy, e.vz) < .7) e.rest = 1; return h;
}
export function place(w, ents, b, id, dir) { // where a gadget would go if it were set down now, or null
  const e = eyeOf(b), d = dir || dirOf(b.yaw, b.pitch), h = w.ray(e.x, e.y, e.z, ...d, 2.4), up = [0, 1, 0], sn = Math.sin(b.yaw), cs = Math.cos(b.yaw);
  const stick = () => ({ x: h.x + h.n[0] * .03, y: h.y + h.n[1] * .03, z: h.z + h.n[2] * .03, n: h.n, yaw: b.yaw, panel: h.panel ? h.panel.id : -1 }), under = f => f.panel ? f.panel.id : -1;
  const floorAt = (r, s = sn, c = cs) => { const f = w.ray(b.x - s * r, b.y + .9, b.z - c * r, 0, -1, 0, 2.4); return f && Math.abs(f.y - b.y) < .85 && !w.blocked(f.x - .2, f.y + .05, f.z - .2, f.x + .2, f.y + .6, f.z + .2) ? f : null; };
  switch (id) {
    case 'breach': case 'lance': return h && h.panel && h.cell !== GLASS && (id === 'lance' || !h.panel.reinf) ? stick() : null;
    case 'drill': return h && (h.panel || h.box.slab) ? { ...stick(), d } : null;
    case 'damp': case 'inter': { const f = floorAt(.8); return f && { x: f.x, y: f.y + .02, z: f.z, yaw: b.yaw, n: up, panel: under(f) }; }
    case 'wire': { const f = floorAt(1.1); return f && { x: f.x, y: f.y, z: f.z, yaw: b.yaw, n: up, panel: under(f) }; }
    case 'gate': { const yaw = dir ? Math.atan2(-dir[0], -dir[2]) : b.yaw, s = Math.sin(yaw), c = Math.cos(yaw), f = floorAt(.8, s, c), q = f && w.ray(f.x, f.y + .16, f.z, -s, 0, -c, 1.75); return f && { x: f.x, y: f.y, z: f.z, yaw, n: up, panel: under(f), len: q ? Math.max(.25, q.t) : 1.75 }; }
    case 'bulk': return h && (h.box || h.panel.kind !== 'barr' && h.cell !== GLASS) ? stick() : null;
    case 'shield': { const f = floorAt(.95); if (!f) return null; const al = Math.abs(sn) > .7, hx = al ? .06 : .6, hz = al ? .6 : .06; return w.blocked(f.x - hx, f.y + .08, f.z - hz, f.x + hx, f.y + .9, f.z + hz) ? null : { x: f.x, y: f.y, z: f.z, yaw: al ? Math.PI / 2 : 0, n: up, hx, hz, panel: under(f) }; }
    case 'trip': {
      let o = null, bd = 1.8; const L = [...ents.values()]; for (const q of w.openings) { const c = { x: q.axis === 'x' ? q.c : q.u, y: q.y0 - (q.kind === 'win' ? .9 : 0), z: q.axis === 'x' ? q.u : q.c }, k = dist3(c, b), dx = c.x - b.x, dz = c.z - b.z; if (k < bd && q.kind !== 'arch' && (-sn * dx - cs * dz) / (Math.hypot(dx, dz) || 1) > .3 && !L.some(x => x.type === 'trip' && x.op === q.id)) { bd = k; o = q; } }
      if (!o) return null; const s = o.axis === 'x' ? Math.sign(b.x - o.c) || 1 : Math.sign(b.z - o.c) || 1; return { op: o.id, x: o.axis === 'x' ? o.c + s * .14 : o.u0 + .08, z: o.axis === 'x' ? o.u0 + .08 : o.c + s * .14, y: o.y0 + .35, n: o.axis === 'x' ? [0, 0, 1] : [1, 0, 0], ax: o.axis, w: o.u1 - o.u0, yaw: 0 };
    }
    case 'port': {
      const P = h && h.panel; if (!P || P.kind !== 'soft' || P.garage) return null; const [u0, v0] = w.uv(P, h.x, h.y, h.z); if (P.u1 - P.u0 < PORT.a * 2 + .24 || P.m.includes(GLASS)) return { why: 'No room for a Porthole here' };
      const snap = (q, a, o, c) => { const n = Math.round(2 * a / c); return o + (Math.round((q - o) / c - n / 2) + n / 2) * c; }, u = snap(clamp(u0, P.u0 + PORT.a + .11, P.u1 - PORT.a - .11), PORT.a, P.u0, P.cu), v = snap(clamp(v0, P.v0 + 1.2, P.v0 + 1.6), PORT.b, P.v0, P.cv);
      return { x: P.axis === 'x' ? P.c : u, y: v, z: P.axis === 'x' ? u : P.c, n: h.n, yaw: 0, ax: P.axis, panel: P.id, side: P.axis === 'x' ? Math.sign(h.n[0]) : Math.sign(h.n[2]), u: +u.toFixed(4), v: +v.toFixed(4) };
    }
  }
  return null;
}

// Where the lens of a drone or camera sits. The picture and the scan both start here.
export const isDrone = e => e.type === 'drone' || e.type === 'zdrone';
const outward = (n, d) => Math.abs(n[1]) > .5 ? Math.atan2(-d[0], -d[2]) : Math.atan2(-n[0], -n[2]); // a camera on a wall looks into the room, one on the floor the way it was put down
export const lens = (e, yaw) => { if (isDrone(e)) return { x: e.x, y: e.y + .13, z: e.z }; const n = e.n || [0, 0, 0]; return { x: e.x + n[0] * .08 - Math.sin(yaw) * .12, y: e.y + (n[1] || 0) * .08, z: e.z + n[2] * .08 - Math.cos(yaw) * .12 }; };
export const SCAN = { t: 1, cone: .84, far: 45 }; // seconds to hold, cosine of the half angle, metres

export class Sim {
  constructor(world, opts, roster, out) {
    this.world = world; this.opts = { ...STD, diff: 1, site: -1, subs: true, ...opts }; this.out = out; this.t = 0; this.score = [0, 0]; this.round = 0; this.ents = new Map(); this.eid = 1; this.phase = 'init'; this.left = 0; this.uplink = null; this.site = 0; this.nav = new Nav(world); this.ac = new Acoustics(world); this.later = [];
    this.players = roster.map((r, i) => ({ i, name: r.name, team: r.team, side: r.team, bot: !!r.bot, peer: r.peer ?? null, op: null, prim: null, sec: null, spawn: 0, alive: false, down: false, hp: 0, max: 100, b: newBody(0, 0, 0, 0), w: 0, ads: 0, sv: -1, bv: [null, null], rk: 0, cl: 0, gad: 0, secN: 0, drones: 0, reinf: 0, use: false, act: null, hist: [], k: 0, d: 0, a: 0, pts: 0, seen: 0, pings: [], hits: new Map(), stun: 0, slow: 0, conc: 0, quiet: 0, tp: 0, eq: 0, ready: false, nextShot: 0, shield: false }));
    this.teams = [new Team(this, ATK), new Team(this, DEF)]; this.brains = new Map(); for (const p of this.players) if (p.bot && !this.opts.sandbox) this.brains.set(p.i, new Bot(this, p));
    this.flip = 0; this.used = [[], []]; this.m0 = this.count(p => p.side); this.n0 = [0, 0]; this.banned = []; this.pool = POOL; this.free = []; this.emit({ e: 'rules', o: this.opts }); if (this.opts.bans && !this.opts.sandbox && this.players.some(p => !p.bot)) { this.setPhase('ban', 25); this.roster(); } else this.nextRound();
  }
  count(f) { const n = [0, 0]; for (const p of this.players) if (!p.gone) n[f(p)]++; return n; }
  // ---- operator bans: before the first round each team takes one attacker and one defender out of the match
  ban(i, m) { const p = this.players[i], o = OP[m.op]; if (this.phase !== 'ban' || !o) return; p.bv[o.team] = p.bv[o.team] === o.id ? null : o.id; this.roster(); if (this.players.every(q => q.bot || q.gone || q.bv[0] && q.bv[1])) this.left = Math.min(this.left, 2.5); }
  top(l) { const n = new Map(); let b = 0; for (const v of l) { n.set(v, (n.get(v) || 0) + 1); b = Math.max(b, n.get(v)); } const t = [...n].filter(q => q[1] === b); return t.length ? t[Math.floor(Math.random() * t.length)][0] : null; }
  banEnd() { const l = []; for (const t of [0, 1]) for (const r of [ATK, DEF]) { const team = this.players.filter(p => p.side === t && !p.gone), v = team.filter(p => p.bv[r]).map(p => p.bv[r]), id = this.top(v) || (team.some(p => !p.bot) ? null : OPS.filter(o => o.team === r && !l.some(q => q.id === o.id))[Math.floor(Math.random() * 9)]?.id); if (id && !l.some(q => q.id === id)) l.push({ id, t }); } this.banned = l.map(q => q.id); this.emit({ e: 'banned', l }); this.nextRound(); }
  leave(p) { // somebody closed the game: a bot takes over, or in a match without bots the place stays empty
    if (this.opts.subs) return this.toBot(p); for (const e of [...this.ents.values()]) if (e.type === 'c4' && e.owner === p.i) this.del(e); if (p.alive && ['prep', 'action'].includes(this.phase)) { p.d--; this.kill(p, -1, { w: 'left' }); } Object.assign(p, { gone: true, alive: false, down: false, peer: null, ready: true, act: null, use: false }); this.roster();
  }
  toBot(p) { for (const e of [...this.ents.values()]) if (e.type === 'c4' && e.owner === p.i) this.del(e); p.bot = true; p.peer = null; p.name += ' (bot)'; this.brains.set(p.i, new Bot(this, p)); this.roster(); }
  emit(e) { applyWorld(this.world, e); this.out(e); }
  roster() { this.emit({ e: 'roster', p: this.players.map(p => ({ i: p.i, name: p.name, team: p.team, side: p.side, bot: p.bot, peer: p.peer, op: p.op, prim: p.prim, sec: p.sec, att: p.att, k: p.k, d: p.d, a: p.a, pts: p.pts, sv: p.sv, bv: p.bv, seen: p.seen ? 1 : 0, gone: p.gone ? 1 : 0, ready: p.ready, max: p.max })) }); }
  setPhase(ph, left, x = {}) { this.phase = ph; this.left = left; this.emit({ e: 'phase', ph, left, round: this.round, score: this.score, site: this.site, found: this.found ? 1 : 0, ...x }); }
  award(p, n, s) { p.pts += n; if (!p.bot) this.emit({ e: 'pts', i: p.i, n, s }); }
  nextRound() {
    const O = this.opts, half = Math.max(1, O.toWin - 1), left = this.count(p => p.side); if (this.m0[0] && this.m0[1] && !(left[0] && left[1])) { this.score[left[0] ? 0 : 1] = O.toWin; this.over = true; this.setPhase('over', 999, { why: 'The other team left' }); return; }
    this.round++; const r = this.round; if (r > 1 && O.swap !== 'never' && (O.swap === 'each' || r === half + 1 || r > half * 2)) { this.flip ^= 1; for (const p of this.players) p.team = 1 - p.team; }
    this.found = 0; for (const p of this.players) { p.seen = 0; p.sv = -1; p.rk = 0; p.cl = 0; p.hits.clear(); p.op = null; p.ready = false; p.alive = false; p.down = false; p.act = null; p.use = false; } this.ents.clear(); this.later = []; this.uplink = null; this.hijack = 0; this.quake = 0; this.quakeOn = 0; this.emit({ e: 'reset' }); this.ents.clear();
    this.world.map.cams.forEach(c => this.add('cam', { x: c.x, y: c.y, z: c.z, yaw: c.yaw, team: DEF, owner: -1, label: c.n, pitch: -.3 })); for (const q of this.world.map.props) this.add(q.k, { x: q.x, y: q.y, z: q.z, n: q.n, team: -1, owner: -1 });
    this.free = []; if (O.site >= 0) this.site = O.site; else { const U = this.used[this.flip ? 0 : 1]; if (U.length >= SITES.length) U.length = 0; const free = SITES.map((s, i) => i).filter(i => !U.includes(i) && (r < 2 || i !== this.site || SITES.length - U.length < 2)); this.site = free[Math.floor(Math.random() * free.length)] ?? 0; this.free = free; } // a site the defenders have held is not offered to them again until the others have had a turn
    this.setPhase('pick', this.opts.pick, { free: this.free }); this.roster();
  }
  // Attackers can still change operator, loadout and entry point while the drones are out, until two seconds before the round goes live.
  canRepick(p) { return p.alive && !p.bot && (this.opts.sandbox ? this.phase !== 'pick' : this.phase === 'prep' && p.team === ATK && this.left > 2); }
  repick(p, m) {
    const o = OP[m.op]; if (o && o.team === p.team && !this.banned.includes(o.id) && !this.players.some(q => q !== p && q.team === p.team && q.op === o.id && !q.gone)) { const was = p.op; p.op = o.id; p.prim = o.prim.includes(m.prim) ? m.prim : o.prim[0]; p.sec = o.sec.includes(m.sec) ? m.sec : o.sec[0]; p.att = fit(p.prim, m.att).join('.'); this.gear(p); if (was !== p.op) p.seen = 0; this.roster(); this.emit({ e: 'gear', i: p.i }); }
    if (m.spawn !== undefined && this.phase === 'prep' && p.team === ATK && SPAWNS[m.spawn | 0] && (m.spawn | 0) !== p.spawn) { p.spawn = m.spawn | 0; const q = this.spot(SPAWNS[p.spawn], p.slot || 0); Object.assign(p.b, q); p.tp++; this.emit({ e: 'tp', i: p.i, x: r3(q.x), y: q.y, z: r3(q.z), yaw: r3(q.yaw), n: p.tp }); }
  }
  spot(s, n) { const a = (n - 2) * 1.2; return { x: s.x + Math.cos(s.yaw) * a, y: .02, z: s.z - Math.sin(s.yaw) * a, yaw: s.yaw }; }
  gear(p) { const o = OP[p.op]; Object.assign(p, { hp: o.hp, max: o.hp, w: 0, ads: 0, gad: o.gad.n, secN: SECOND[p.sec].n, shield: p.op === 'bulwark', quiet: 0 }); }
  pick(i, m) { const p = this.players[i]; if (this.canRepick(p)) return this.repick(p, m); if (this.phase !== 'pick') return; if (p.team === DEF && this.free.includes(m.site)) p.sv = m.site; if (m.op && OP[m.op] && !this.banned.includes(m.op) && OP[m.op].team === p.team && !this.players.some(q => q !== p && q.team === p.team && q.op === m.op && !q.bot)) { for (const q of this.players) if (q !== p && q.op === m.op) q.op = null; p.op = m.op; p.prim = OP[m.op].prim.includes(m.prim) ? m.prim : OP[m.op].prim[0]; p.sec = OP[m.op].sec.includes(m.sec) ? m.sec : OP[m.op].sec[0]; p.att = fit(p.prim, m.att).join('.'); } if (m.spawn !== undefined) p.spawn = clamp(m.spawn | 0, 0, SPAWNS.length - 1); if (m.ready) p.ready = true; this.roster(); if (this.players.every(q => q.bot || q.ready || q.gone)) this.left = Math.min(this.left, 1.5); }
  deploy() {
    const votes = this.players.filter(p => p.team === DEF && !p.gone && p.sv >= 0).map(p => p.sv); if (votes.length) this.site = this.top(votes); this.pool = POOL;
    const slot = [0, 0], S = SITES[this.site], botSpawn = Math.floor(Math.random() * SPAWNS.length);
    this.n0 = this.count(p => p.team); for (const p of this.players) if (!p.op && !p.gone) { const free = OPS.filter(o => o.team === p.team && !this.banned.includes(o.id) && !this.players.some(q => q.team === p.team && q.op === o.id)); const o = free[Math.floor(Math.random() * free.length)]; const any = l => l[Math.floor(Math.random() * l.length)]; p.op = o.id; p.prim = o.prim[Math.random() < .68 ? 0 : o.prim.length - 1]; p.sec = any(o.sec); p.att = fit(p.prim, fits(p.prim).map(any).join('.')).join('.'); }
    for (const p of this.players) {
      if (p.gone) continue; const n = p.slot = slot[p.team]++; this.gear(p); Object.assign(p, { alive: true, down: false, drones: p.team === ATK ? 2 : 0, reinf: p.team === DEF ? this.pool : 0, stun: 0, slow: 0, conc: 0, outT: 0, hist: [], act: null, use: false, regen: 0 });
      let x, y, z, yaw; if (p.team === ATK) { ({ x, y, z, yaw } = this.spot(SPAWNS[p.bot ? (n % 2 ? botSpawn : (botSpawn + 1) % SPAWNS.length) : p.spawn], n)); }
      else { const q = n % 2 ? S.b : S.a; const k = this.nav.near(q[0] + [0, 0, 1.2, -1.2, 0][n], q[1], q[2] + [0, 0, .6, .6, 1.4][n]), v = this.nav.pos(k); x = v.x; y = v.y; z = v.z; yaw = n * 1.3; }
      p.b = newBody(x, y, z, yaw); p.tp++; this.emit({ e: 'tp', i: p.i, x: r3(x), y: r3(y), z: r3(z), yaw: r3(yaw), n: p.tp });
      if (p.team === ATK) { const outX = clamp(x, -4, W + 4), outZ = clamp(z, -4, D + 4); this.launchDrone(p, 'drone', outX + (n - 2) * .5, .1, outZ); }
    }
    this.roster(); this.nav = new Nav(this.world); this.found = this.opts.reveal ? 1 : 0; this.setPhase('prep', this.opts.prep); for (const t of this.teams) t.newRound(); for (const b of this.brains.values()) b.newRound();
  }
  // ---- entities
  add(type, o) { const e = { id: this.eid++, type, off: 0, x: 0, y: 0, z: 0, yaw: 0, n: [0, 1, 0], hp: 1, born: this.t, ...o }; this.ents.set(e.id, e); this.emit({ e: 'add', ent: { id: e.id, type, owner: e.owner, team: e.team, x: r3(e.x), y: r3(e.y), z: r3(e.z), yaw: r3(e.yaw), pitch: e.pitch, n: e.n, kind: e.kind, label: e.label, ax: e.ax, w: e.w, ch: e.ch, on: e.on, len: e.len && r2(e.len) } }); return e; }
  del(e, fx) { if (!this.ents.has(e.id)) return; this.ents.delete(e.id); if (e.boxId) this.emit({ e: 'unbox', id: e.boxId }); this.emit({ e: 'del', id: e.id, fx, x: r2(e.x), y: r2(e.y), z: r2(e.z) }); }
  launchDrone(p, type, x, y, z) { return this.add(type, { x, y, z, yaw: p.b.yaw, owner: p.i, team: p.team, vx: 0, vy: 0, vz: 0, ch: type === 'zdrone' ? 3 : 0 }); }
  // What sticks to a wall, or stands on a floor, goes when that spot is shot or blown away.
  adrift(e) { const P = this.world.panels[e.panel]; if (!P) return false; if (!P.up) return true; const [u, v] = this.world.uv(P, e.x, e.y, e.z); return !P.m[clamp(Math.floor((v - P.v0) / P.cv), 0, P.nv - 1) * P.nu + clamp(Math.floor((u - P.u0) / P.cu), 0, P.nu - 1)]; }
  short(e, r, dur) { this.emit({ e: 'boom', x: e.x, y: e.y, z: e.z, r, fx: 'emp' }); for (const x of this.ents.values()) if (ELECTRONIC.has(x.type) && x.team !== e.team && dist3(x, e) < r) { x.off = this.t + dur; this.emit({ e: 'off', id: x.id, dur }); } }
  jammed(e, r = 2.8) { for (const j of this.ents.values()) if (j.type === 'damp' && j.off < this.t && dist3(j, e) < r) return true; return false; }
  // ---- damage
  hurt(q, dmg, by, o = {}) {
    if (!q.alive || this.phase !== 'action') return; const O = this.opts, a = by >= 0 ? this.players[by] : null, mate = a && a !== q && a.team === q.team, gun = WEAPONS[o.w], armor = [1, .82, .91, 1][OP[q.op].speed]; if (mate) { if (O.rff) { this.hurt(a, dmg, -1, { ...o, part: 'limb', w: 'back' }); return; } if (!O.ff) return; if (O.ff < 100 && o.part === 'head') { o = { ...o, part: 'body' }; dmg *= 1.5; } dmg *= O.ff / 100; } else if (a && a !== q) { if (O.hs && gun && o.part !== 'head') return; dmg *= O.dmg / 100; } if (o.part === 'head') dmg = q.down ? 200 : 999; else dmg *= armor * (o.part === 'limb' ? .75 : 1); dmg = Math.max(1, Math.round(dmg)); q.hp -= dmg; q.hurtT = this.t; q.lastBy = by; if (a && a.team !== q.team) q.hits.set(by, (q.hits.get(by) || 0) + dmg); const br = this.brains.get(q.i); if (br && a) br.onHurt(a);
    this.emit({ e: 'hurt', i: q.i, by, d: Math.min(dmg, 200), part: o.part, x: a ? r2(a.b.x) : r2(o.x ?? q.b.x), z: a ? r2(a.b.z) : r2(o.z ?? q.b.z) });
    if (q.hp > 0) return; if (!q.down && o.part !== 'head' && q.hp > -40 && this.players.some(z => z !== q && z.team === q.team && z.alive && !z.down)) { q.down = true; q.hp = RULES.bleed; q.act = null; q.downBy = by; if (a && a.team !== q.team) this.award(a, 50, 'Enemy downed'); this.dropUplink(q); this.emit({ e: 'down', i: q.i, by, w: o.w || '' }); return; }
    this.kill(q, by, o);
  }
  kill(q, by, o = {}) { if (!q.alive) return; q.alive = false; q.down = false; q.d++; q.act = null; const a = by >= 0 ? this.players[by] : null; if (a && a !== q) { if (a.team !== q.team) { a.k++; a.rk++; if (this.opts.replay) this.known(a, -1); this.award(a, 100, 'Enemy eliminated'); if (o.part === 'head' && o.w !== 'melee') this.award(a, 25, 'Headshot'); } else this.award(a, -100, 'Teammate killed'); } for (const [k, n] of q.hits) { const z = this.players[k]; if (k !== by && z.team !== q.team && n >= 25) { z.a++; this.award(z, 40, 'Kill assist'); } } if (q.scanBy >= 0 && q.scanBy !== by && this.t - q.scanT < 6 && !q.hits.has(q.scanBy)) { const z = this.players[q.scanBy]; if (z.team !== q.team) { z.a++; this.award(z, 25, 'Scan assist'); } } this.known(q, -1); this.dropUplink(q); this.emit({ e: 'kill', i: q.i, by, w: o.w || '', head: o.part === 'head' ? 1 : 0, hp: a ? Math.ceil(a.hp) : 0 }); const l = this.players.filter(p => p.team === q.team && p.alive), f = this.players.filter(p => p.team !== q.team && p.alive).length; if (l.length === 1 && !l[0].cl && this.n0[q.team] > 1 && f) { l[0].cl = f; this.emit({ e: 'last', i: l[0].i, n: f }); } this.roster(); }
  dropUplink(q) { if (this.uplink && this.uplink.carrier === q.i) { this.uplink = { carrier: -1, planted: false, x: q.b.x, y: q.b.y, z: q.b.z }; this.upl(); } }
  upl() { const u = this.uplink; this.emit({ e: 'uplink', u: u && { carrier: u.carrier, planted: u.planted, x: r2(u.x || 0), y: r2(u.y || 0), z: r2(u.z || 0), left: u.left } }); }
  stun(q, kind, dur) { q[kind === 'flash' ? 'stun' : 'conc'] = this.t + dur; this.emit({ e: 'stun', i: q.i, kind, dur: r2(dur) }); }
  explode(x, y, z, r, dmg, by, { carve = 0, power = 2, fx = 'boom' } = {}) {
    this.emit({ e: 'boom', x: r2(x), y: r2(y), z: r2(z), r, fx });
    if (carve) { const out = []; this.world.blastPanels(x, y, z, carve, power, out); if (out.length) { this.emit({ e: 'carve', c: out }); this.opened(out); } }
    for (const q of this.players) { if (!q.alive) continue; const c = { x: q.b.x, y: q.b.y + q.b.h * .6, z: q.b.z }, d = Math.hypot(c.x - x, c.y - y, c.z - z); if (d > r) continue; if (!this.world.los({ x, y: y + .12, z }, c, false)) continue; if (q.shield && this.facing(q, { x, z }) > .5) continue; this.hurt(q, dmg * (1 - Math.max(0, d - .8) / r), by, { w: fx, x, z }); }
    for (const e of [...this.ents.values()]) if (e.type !== 'proj' && e.type !== 'smoke' && Math.hypot(e.x - x, e.y - y, e.z - z) < Math.min(r, 2.2)) PROP.has(e.type) ? this.pop(e, by, true) : this.del(e, 'spark');
    this.noise(x, y, z, 30, by);
  }
  // Extinguishers burst into a thick cloud that shakes whoever stands next to them. Gas bottles catch fire first and go off after a moment, or at once when hit again.
  pop(e, by, now) {
    if (!this.ents.has(e.id)) return; const x = e.x + e.n[0] * .25, y = e.y, z = e.z + e.n[2] * .25;
    if (e.type === 'ext') { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.emit({ e: 'boom', x: r2(x), y: r2(y), z: r2(z), r: 1.4, fx: 'ext' }); this.add('smoke', { x: e.x + e.n[0] * 1.1, y: y - .9, z: e.z + e.n[2] * 1.1, team: -1, owner: by, kind: 'foam', until: this.t + 9 }); for (const q of this.players) if (q.alive && dist3({ x, y: y - .5, z }, q.b) < 2.6 && this.world.los({ x, y, z }, eyeOf(q.b), false)) this.stun(q, 'conc', 1.8); this.noise(x, y, z, 24, by); }
    else { e.by = by; if (now) e.blow = this.t + .12; else if (!e.blow) { e.blow = this.t + 2.6; this.emit({ e: 'burn', id: e.id, dur: 2.6 }); this.noise(x, y, z, 18, by); } else if (e.blow > this.t + .2) e.blow = this.t; }
  }
  facing(q, p) { const dx = p.x - q.b.x, dz = p.z - q.b.z, l = Math.hypot(dx, dz) || 1; return (-Math.sin(q.b.yaw) * dx - Math.cos(q.b.yaw) * dz) / l; }
  noise(x, y, z, r, by) { const s = { x, y: y + .4, z }; for (const b of this.brains.values()) if (b.p.alive && b.p.i !== by && Math.hypot(x - b.p.b.x, y - b.p.b.y, z - b.p.b.z) < r) b.hear(s, r, by); }
  opened(c) { for (const q of c) if (q[4] >= 2) { const p = this.world.panels[q[0]]; if (p.kind !== 'floor') this.nav.refresh(p, p.lv); } }
  carveWall(p, u, v, r, pow, sq = 1) { const c = this.world.panels.filter(q => q.up && q.axis === p.axis && q.kind === p.kind && Math.abs(q.c - p.c) < .01 && q.lv === p.lv && q.u1 > u - r && q.u0 < u + r).map(q => [q.id, r2(u), r2(v), r, pow, sq]); this.emit({ e: 'carve', c }); this.opened(c); }
  // ---- weapons
  shot(i, m) {
    const p = this.players[i]; if (!p.alive || p.down || this.phase !== 'action' && !(this.phase === 'prep' && p.team === DEF)) return; const id = m.w ? OP[p.op].side : p.prim, W0 = kit(id, m.w ? '' : p.att); if (!W0 || this.t < p.nextShot - .06) return; p.nextShot = this.t + 60 / W0.rpm * .8; p.quiet = Math.min(p.quiet, this.t); const o = m.o, rt = clamp(m.rt ?? this.t, this.t - .4, this.t), hs = [], cv = []; this.thru = [];
    if (Math.hypot(o[0] - p.b.x, o[1] - p.b.y - p.b.h, o[2] - p.b.z) > 2) return;
    for (const d of m.d.slice(0, W0.pellets || 1)) hs.push(this.bullet(p, o, d, W0, id, rt, cv)); if (cv.length) { const e = { e: 'carve', c: cv }; this.emit(e); if (e.n > 5) for (const k of new Set(cv.map(c => c[0]))) this.nav.refresh(this.world.panels[k], this.world.panels[k].lv); } this.emit({ e: 'shot', i, w: id, o: o.map(r2), h: hs, p: this.thru.length ? this.thru : undefined }); this.noise(p.b.x, p.b.y, p.b.z, W0.quiet ? 11 : 32, i);
  }
  past(q, t) { const h = q.hist; for (let k = h.length - 1; k > 0; k--) if (h[k - 1].t <= t) { const a = h[k - 1], b = h[k], f = clamp((t - a.t) / Math.max(1e-3, b.t - a.t), 0, 1); return { ...b, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, h: a.h + (b.h - a.h) * f }; } return q.b; }
  bullet(p, o, d, wp, id, rt, cv) {
    let dmg = wp.dmg, t = 0; const skip = new Set(), max = 90, bodies = this.players.filter(q => q !== p && q.alive).map(q => [q, hitBody(o, d, this.past(q, rt))]).filter(x => x[1]).sort((a, b) => a[1].t - b[1].t);
    let ent = null; for (const e of this.ents.values()) { if (e.type === 'port') { const s = segHit(o, d, [e.x + e.n[0] * .13 - (e.ax === 'z' ? .12 : 0), e.y - PORT.b - .1, e.z + e.n[2] * .13 - (e.ax === 'x' ? .12 : 0)], [e.x + e.n[0] * .13 + (e.ax === 'z' ? .12 : 0), e.y - PORT.b - .1, e.z + e.n[2] * .13 + (e.ax === 'x' ? .12 : 0)], .075); if (s >= 0 && (!ent || s < ent.t)) ent = { t: s, e }; continue; } const R = ENT_R[e.type]; if (!R || (e.owner === p.i && e.type !== 'drone')) continue; const [lo, hi] = solid(e), s = segHit(o, d, [e.x, e.y + lo, e.z], [e.x, e.y + hi, e.z], R); if (s >= 0 && (!ent || s < ent.t)) ent = { t: s, e }; }
    for (let n = 0; n < 7; n++) {
      const h = this.world.ray(o[0], o[1], o[2], d[0], d[1], d[2], max, { skip }), ht = h ? h.t : max, B = bodies[0];
      if (ent && ent.t < ht && (!B || ent.t < B[1].t)) { if (ent.e.type === 'port') { this.eject(ent.e); return this.at(o, d, ent.t, 'metal'); } if (PROP.has(ent.e.type)) { this.pop(ent.e, p.i); return this.at(o, d, ent.t, 'metal'); } if (ent.e.type === 'bulk' && d[0] * ent.e.n[0] + d[1] * ent.e.n[1] + d[2] * ent.e.n[2] < 0) return this.at(o, d, ent.t, 'metal', ent.e.n); if (ent.e.team !== p.team && !['wire'].includes(ent.e.type)) { this.award(p, 10, GNAME[ent.e.type] + ' destroyed'); this.del(ent.e, 'spark'); } return this.at(o, d, ent.t, 'metal'); }
      if (B && B[1].t < ht) { const [q, hb] = B, dd = hb.t, fall = dd < wp.fall[0] ? 1 : dd > wp.fall[1] ? wp.fall[2] : 1 - (1 - wp.fall[2]) * (dd - wp.fall[0]) / (wp.fall[1] - wp.fall[0]); if (q.shield && !q.down && q.b.stance < 2 && (q.b.yaw, this.facing(q, p.b) > .45) && !(q.ads > .5 && hb.part === 'head')) return this.at(o, d, hb.t, 'metal'); this.hurt(q, dmg * fall, p.i, { part: wp.pellets && hb.t > 5 && hb.part === 'head' ? 'body' : hb.part, w: id }); return this.at(o, d, hb.t, 'flesh'); }
      if (!h) return this.at(o, d, max, 'air');
      if (h.panel) { const P = h.panel; if (h.cell === GLASS) { const [u, v] = this.world.uv(P, h.x, h.y, h.z); this.emit({ e: 'cg', p: P.id, u: r2(u), v: r2(v), k: .06, x: r2(h.x), y: r2(h.y), z: r2(h.z) }); return this.at(o, d, h.t, 'glass', h.n); } if (P.reinf) return this.at(o, d, h.t, 'metal', h.n); { const [u, v] = this.world.uv(P, h.x, h.y, h.z), k = h.t + (t || 0) * .5, R = wp.pellets ? wp.hole * clamp(1.12 - k / 15, 0, 1) : 0; cv.push(R > .034 ? [P.id, r2(u), r2(v), r2(R), 1.2, Math.round(wp.wear * clamp(1.3 - k / 9, .3, 1))] : [P.id, r2(u), r2(v), wp.hole, 1, Math.round(wp.wear * (wp.pellets ? .3 : 1))]); } this.thru.push(this.at(o, d, h.t, P.kind === 'barr' || P.kind === 'hatch' ? 'plank' : P.kind === 'floor' ? 'wood' : 'plaster', h.n)); dmg *= P.kind === 'barr' ? .85 : .7; skip.add(P); if (t === 0) t = h.t; }
      else { if (h.box.pen && h.t1 - h.t < 1.3) { dmg *= .5; this.thru.push(this.at(o, d, h.t, h.box.mat, h.n)); skip.add(h.box); if (!t) t = h.t; } else return this.at(o, d, h.t, h.box.mat, h.n); }
      if (dmg < 5) return this.at(o, d, h.t, 'plaster', h.n);
    } return this.at(o, d, max, 'air');
  }
  at(o, d, t, s, n) { return [r2(o[0] + d[0] * t), r2(o[1] + d[1] * t), r2(o[2] + d[2] * t), s, n || 0]; }
  melee(i, ram) {
    const p = this.players[i]; if (!p.alive || p.down || this.t < (p.nextMelee || 0)) return; p.nextMelee = this.t + .55; const e = eyeOf(p.b), d = dirOf(p.b.yaw, p.b.pitch), o = [e.x, e.y, e.z]; let h = this.world.ray(...o, ...d, ram ? 1.9 : 1.5); const ht = h ? h.t : 1.6; this.emit({ e: 'melee', i, ram: ram ? 1 : 0 }); this.noise(e.x, e.y, e.z, ram ? 18 : 9, i);
    for (const q of this.players) if (q !== p && q.alive && q.team !== p.team && this.phase === 'action') { const b = hitBody(o, d, { ...q.b }); if (b && b.t < Math.min(ht, 1.5)) { this.hurt(q, 999, i, { w: 'melee', part: 'head' }); return; } }
    for (const x of [...this.ents.values()]) if (x.team !== p.team && !['proj', 'smoke', 'cam', 'port'].includes(x.type) && Math.hypot(x.x - e.x - d[0], x.y + (x.type === 'gas' ? .7 : 0) - e.y - d[1], x.z - e.z - d[2]) < 1.1) { if (PROP.has(x.type)) { this.pop(x, i); return; } x.hp -= x.type === 'wire' ? .5 : 1; if (x.hp <= 0) this.del(x, 'spark'); return; }
    if (!h || !h.panel || h.panel.kind !== 'barr') for (const q of this.world.openings) { // swings connect with a barricade even through its holes
      const P = q.panel >= 0 && this.world.panels[q.panel]; if (!P || !P.up) continue; const D0 = q.axis === 'x' ? d[0] : d[2], tt = (q.c - (q.axis === 'x' ? e.x : e.z)) / (D0 || 1e-9); if (tt < 0 || tt > 1.6 || (h && h.t < tt - .1)) continue; const u = (q.axis === 'x' ? e.z + d[2] * tt : e.x + d[0] * tt), v = e.y + d[1] * tt; if (u < q.u0 || u > q.u1 || v < q.y0 || v > q.y1) continue;
      h = { panel: P, x: e.x + d[0] * tt, y: v, z: e.z + d[2] * tt }; break; }
    if (h && h.box && !ram) this.emit({ e: 'thud', x: r2(h.x), y: r2(h.y), z: r2(h.z), m: h.box.mat }); if (!h || !h.panel) return; const P = h.panel, [u, v] = this.world.uv(P, h.x, h.y, h.z);
    if (h.cell === GLASS && !(ram && !P.reinf)) { this.emit({ e: 'cg', p: P.id, u: r2(u), v: r2(v), k: 1, x: r2(h.x), y: r2(h.y), z: r2(h.z) }); this.noise(h.x, h.y, h.z, 16, i); return; }
    if (ram) { if (P.reinf) { this.emit({ e: 'clang', x: r2(h.x), y: r2(h.y), z: r2(h.z) }); return; } p.gad--; if (P.kind === 'soft') this.carveWall(P, u, P.axis === 'y' ? v : Math.max(v, P.v0 + .5), .62, 2, 0); else this.emit({ e: 'carve', c: [[P.id, r2(u), r2(v), P.kind === 'floor' ? .8 : 2, 2]] }); this.nav.refresh(P, P.lv); return; }
    if (P.kind === 'barr') { P.hp--; if (P.hp <= 0) this.emit({ e: 'fill', p: P.id, v: EMPTY }); else this.emit({ e: 'carve', c: [[P.id, r2(u), r2(v), .24, 1.5]] }); this.emit({ e: 'crack', x: r2(h.x), y: r2(h.y), z: r2(h.z) }); }
    else if (P.reinf) this.emit({ e: 'clang', x: r2(h.x), y: r2(h.y), z: r2(h.z) }); else if (P.kind === 'soft') this.emit({ e: 'carve', c: [[P.id, r2(u), r2(v), .14, 1.5]] }); else if (P.kind === 'hatch') { this.emit({ e: 'carve', c: [[P.id, r2(u), r2(v), .14, 1.5]] }); this.emit({ e: 'crack', x: r2(h.x), y: r2(h.y), z: r2(h.z) }); if (!P.up) this.nav.refresh(P, P.lv); } else this.emit({ e: 'thud', x: r2(h.x), y: r2(h.y), z: r2(h.z), m: 'wood' });
  }
  eject(e) { const P = this.world.panels[e.panel]; this.emit({ e: 'eject', p: P.id, x: r2(e.x), y: r2(e.y), z: r2(e.z) }); this.noise(e.x, e.y, e.z, 20, -1); this.del(e); }
  // Announce a gadget as it is being readied, so everyone sees and hears the wind-up. Bots wait for it too.
  ready(i, s, h) { const p = this.players[i], id = s === 'g' ? OP[p.op].gad.id : p.sec; if (p.alive && !p.down) this.emit({ e: 'gs', i, id, h: h ? 1 : undefined }); return id; }
  windup(i, m) { const p = this.players[i], id = this.ready(i, m.s), [d, k] = USE[id]; p.busy = this.t + d; this.later.push({ t: this.t + d * k, f: () => { if (p.alive && !p.down) this.gadget(i, m); } }); return d; }
  // ---- gadgets. slot 'g' unique, 's' secondary
  gadget(i, m) {
    const p = this.players[i], O = OP[p.op]; if (!p.alive || p.down || !(this.phase === 'action' || (this.phase === 'prep' && p.team === DEF)) || this.t < (p.nextGad || 0)) return; const g = m.s === 'g', id = g ? O.gad.id : p.sec, left = g ? p.gad : p.secN; if (left <= 0) return; const use = () => { g ? p.gad-- : p.secN--; p.nextGad = this.t + .5; };
    const e = eyeOf(p.b), d = m.d || dirOf(p.b.yaw, p.b.pitch), h = this.world.ray(e.x, e.y, e.z, ...d, 2.4), own = { owner: i, team: p.team }, W1 = this.world;
    const pl = id in USE && !(id in THROW) ? place(W1, this.ents, p.b, id, m.d) : null, set = x => { this.add(id, { ...own, ...pl, d: undefined, ...x }); use(); };
    switch (id) {
      case 'ram': this.melee(i, true); break;
      case 'zap': if (![...this.ents.values()].some(x => x.type === 'zdrone' && x.owner === i)) { const z = this.launchDrone(p, 'zdrone', e.x + d[0] * .4, p.b.y + .5, e.z + d[2] * .4); z.vx = d[0] * 4; z.vz = d[2] * 4; use(); } break;
      case 'breach': case 'lance': if (pl) set(); break;
      case 'drill': if (pl) set({ d, blow: this.t + 2.6 }); break;
      case 'pulse': case 'frag': case 'smoke': case 'stun': case 'impact': case 'bolt': case 'satchel': case 'tangle': case 'shard': case 'rail': case 'eye': case 'bell': case 'jolt': case 'squeak': this.add('proj', { ...own, ...launch(e, d, id) }); use(); break;
      case 'quake': if (this.quake < this.t) { use(); this.quake = this.t + 5.5; this.quakeOn = this.t + 3; this.emit({ e: 'quake', by: i }); } break;
      case 'glare': { use(); this.emit({ e: 'glare', i }); for (const q of this.players) if (q.team !== p.team && q.alive && dist3(q.b, p.b) < 6.5 && this.facing(p, q.b) > .75 && W1.los(e, eyeOf(q.b)) && this.facing(q, p.b) > .1) this.stun(q, 'flash', 2.8); break; }
      case 'hijack': use(); this.hijack = this.t + 15; this.emit({ e: 'hijack', dur: 15 }); break;
      case 'trip': case 'wire': case 'gate': if (pl) set(); break;
      case 'bulk': if (pl) set({ yaw: outward(pl.n, d), pitch: 0, label: SECOND.bulk.name }); break;
      case 'damp': case 'inter': if (pl) set({ ch: id === 'inter' ? 2 : 0 }); break;
      case 'shield': if (pl) { const id2 = 1e6 + this.eid, { hx, hz } = pl; this.nav.refresh({ x0: pl.x - hx, x1: pl.x + hx, z0: pl.z - hz, z1: pl.z + hz }, this.nav.lvl(pl.y)); this.emit({ e: 'box', b: { x0: r3(pl.x - hx), x1: r3(pl.x + hx), y0: r3(pl.y), y1: r3(pl.y + .95), z0: r3(pl.z - hz), z1: r3(pl.z + hz), mat: 'metal', id: id2 } }); set({ boxId: id2 }); } break;
      case 'port': if (pl && pl.why) this.emit({ e: 'tell', i, s: pl.why }); else if (pl) { this.emit({ e: 'glass', p: pl.panel, u: pl.u, v: pl.v, s: pl.side }); set(); } break;
      case 'quiet': use(); p.quiet = this.t + 10; this.emit({ e: 'quiet', i, dur: 10 }); break;
      case 'dose': { let q = null, bt = 15; for (const x of this.players) if (x !== p && x.alive && x.team === p.team) { const k = hitBody([e.x, e.y, e.z], d, x.b); if (k && k.t < bt && (!h || k.t < W1.ray(e.x, e.y, e.z, ...d, 15)?.t || true) && W1.los(e, eyeOf(x.b))) { bt = k.t; q = x; } } q = q || p; if (!q.down && q.hp >= q.max) break; use(); if (q.down) { q.down = false; q.hp = 75; this.emit({ e: 'up', i: q.i }); } else q.hp = Math.min(q.max, q.hp + 40); this.award(p, 20, q === p ? 'Healed' : 'Teammate healed'); this.emit({ e: 'dose', i, to: q.i }); break; }
    }
  }
  detonate(i) { for (const e of [...this.ents.values()]) if (e.owner === i && ['breach', 'lance', 'satchel'].includes(e.type) && e.off < this.t && this.t - e.born > .4) { if (e.type !== 'satchel' && this.jammed(e)) { this.emit({ e: 'fizz', x: r2(e.x), y: r2(e.y), z: r2(e.z) }); continue; } if (e.type === 'lance') { if (!e.blow) { e.blow = this.t + 1.6; this.emit({ e: 'burn', id: e.id, dur: 1.6 }); } } else this.blow(e); } }
  blow(e) {
    this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); const P = e.panel >= 0 ? this.world.panels[e.panel] : null, n = e.n;
    if (e.type === 'breach' || e.type === 'lance') { const L = e.type === 'lance'; if (P && P.up) { const [u, v] = this.world.uv(P, e.x, e.y, e.z); if (P.kind === 'soft') this.carveWall(P, u, P.v0 + (L ? 1.05 : .95), L ? 1.05 : .95, L ? 3 : 2); else { this.emit({ e: 'carve', c: [[P.id, r2(u), r2(v), 1.2, L ? 3 : 2]] }); this.nav.refresh(P, P.lv); } } this.explode(e.x - n[0] * .4, e.y - n[1] * .4, e.z - n[2] * .4, 2.6, L ? 90 : 70, e.owner, { fx: L ? 'therm' : 'boom' }); }
    else if (e.type === 'satchel') this.explode(e.x + n[0] * .1, e.y + n[1] * .1 + .05, e.z + n[2] * .1, 4.2, 190, e.owner, { carve: 1.1 });
    else if (e.type === 'drill') { const T = P ? .35 : .4, x = e.x - n[0] * T, y = e.y - n[1] * T, z = e.z - n[2] * T; if (P && !P.reinf) { const [u, v] = this.world.uv(P, e.x, e.y, e.z); this.emit({ e: 'carve', c: [[P.id, r2(u), r2(v), .16, 2]] }); } this.explode(x - n[0] * .5, y - n[1] * .9, z - n[2] * .5, 4, 130, e.owner, {}); }
  }
  droneFire(i, m) { const e = this.ents.get(m.id); if (!e || e.owner !== i || e.type !== 'zdrone' || e.ch <= 0 || this.jammed(e) || this.t < (e.next || 0)) return; e.ch--; e.next = this.t + .6; const o = [e.x, e.y + .1, e.z]; let best = null; for (const x of this.ents.values()) if (x.team !== e.team && ELECTRONIC.has(x.type)) { const t = segHit(o, m.d, [x.x, x.y, x.z], [x.x, x.y + .05, x.z], .3); if (t >= 0 && t < 14 && (!best || t < best.t)) best = { t, x }; } const h = this.world.ray(...o, ...m.d, 14), end = best && (!h || h.t > best.t - .35) ? best.t : h ? h.t : 14; if (best && end === best.t) { this.award(this.players[i], 20, GNAME[best.x.type] + ' destroyed'); this.del(best.x, 'spark'); } this.emit({ e: 'zap', id: e.id, o: o.map(r2), h: this.at(o, m.d, end, 'metal'), ch: e.ch }); }
  // ---- intel. A team learns who it is up against by looking: a scan, a pinged gadget, or a body on the floor.
  known(q, by) { if (q.seen || !q.op) return; q.seen = 1; this.emit({ e: 'id', i: q.i, by }); if (by >= 0) this.award(this.players[by], 10, 'Operator identified'); }
  eyeOn(p, id) { const e = this.ents.get(id); return e && e.off < this.t && !this.jammed(e) && (isDrone(e) || CAMS.has(e.type)) && (e.team === p.team || p.team === ATK && this.hijack > this.t && !isDrone(e)) ? e : null; }
  spotted(q, p, src) { // the one place where being seen by a lens turns into a red marker
    q.scanBy = p.i; q.scanT = this.t; this.known(q, p.i); this.mark(q, p.team, 2.6); if (this.t - (q.warnT ?? -9) > 2.2) { q.warnT = this.t; this.emit({ e: 'spotted', i: q.i, k: src.type }); }
  }
  scan(i, m) { // hold-to-scan from a drone or camera: everyone in the middle of the picture is marked, named and warned
    const p = this.players[i], src = this.eyeOn(p, m.id); if (!src || !['prep', 'action'].includes(this.phase) || this.t < (p.nextScan || 0) || !Number.isFinite(m.y + m.p)) return; p.nextScan = this.t + SCAN.t * .8; const o = lens(src, m.y), d = dirOf(m.y, m.p); let n = 0;
    for (const q of this.players) if (q.alive && q.team !== p.team && q.quiet < this.t && this.inView(o, d, q)) { n++; if (this.t - (q.scanT ?? -9) > 4) this.award(p, 10, 'Enemy scanned'); this.spotted(q, p, src); } this.emit({ e: 'scan', i, n });
  }
  inView(o, d, q, cone = SCAN.cone, far = SCAN.far) { for (const k of [1, .7, .3]) { const c = { x: q.b.x, y: q.b.y + q.b.h * k, z: q.b.z }, l = dist3(c, o); if (l < far && (d[0] * (c.x - o.x) + d[1] * (c.y - o.y) + d[2] * (c.z - o.z)) / (l || 1) > cone && this.world.los(o, c) && !this.smokeBlocks(o, c)) return true; } return false; }
  ping(i, m) { // quick, silent and not exact, unless it lands on an enemy gadget
    const p = this.players[i], T = this.t; if (!['prep', 'action'].includes(this.phase) || !Array.isArray(m.d) || !m.d.every(Number.isFinite)) return; p.pings = p.pings.filter(t => t > T - 3); if (p.pings.length > 7) return; p.pings.push(T); const n = SAYS[m.n] ? m.n : undefined; if (n !== undefined && !SAYS[n][1]) { this.emit({ e: 'say', i, team: p.team, n }); return; }
    let src = null; if (m.id !== undefined) { src = this.eyeOn(p, m.id); if (!src) return; } else if (!p.alive) return; const v = src ? lens(src, Math.atan2(-m.d[0], -m.d[2])) : eyeOf(p.b), o = [v.x, v.y, v.z], d = m.d, h = this.world.ray(...o, ...d, 60, { sight: true }), max = h ? h.t : 60; let g = null;
    if (n === undefined) for (const e of this.ents.values()) if (e.team !== p.team && GNAME[e.type] && e.type !== 'proj') { const [lo, hi] = PROP.has(e.type) ? solid(e) : [0, .12], t = segHit(o, d, [e.x, e.y + lo, e.z], [e.x, e.y + hi, e.z], e.type === 'port' ? .5 : .2); if (t >= 0 && t < max + .35 && (!g || t < g.t) && this.world.los(v, { x: e.x + e.n[0] * .1, y: e.y + e.n[1] * .1 + .08, z: e.z + e.n[2] * .1 })) g = { t, e }; }
    if (g) { const e = g.e, q = e.owner >= 0 ? this.players[e.owner] : null; if (q) this.known(q, i); this.emit({ e: 'ping', team: p.team, i, g: e.id, w: GNAME[e.type], by: q ? q.i : -1, x: r2(e.x), y: r2(e.y), z: r2(e.z) }); return; }
    const P = h && h.panel, w = !P ? '' : h.cell === GLASS ? 'Porthole' : P.reinf ? 'Reinforced' : P.kind === 'barr' ? 'Barricade' : P.kind === 'hatch' ? 'Hatch' : ''; this.emit({ e: 'ping', team: p.team, i, n, w, x: r2(o[0] + d[0] * (max - .05)), y: r2(o[1] + d[1] * (max - .05)), z: r2(o[2] + d[2] * (max - .05)) });
  }
  seek() { // the attackers do not know which rooms to hit until a drone or one of them has seen inside
    const S = SITES[this.site], R = [ROOMS[S.ra], ROOMS[S.rb]], C = [S.a, S.b].map(([x, y, z]) => ({ x, y: y + 1.1, z })), look = (o, who) => { if (this.found) return; if (R.some(r => inRoom(r, o)) || C.some(c => dist3(c, o) < 9 && Math.abs(c.y - o.y) < 2.2 && this.world.los({ x: o.x, y: o.y + (who.type ? .13 : 1.4), z: o.z }, c))) { this.found = 1; const i = who.type ? who.owner : who.i; this.emit({ e: 'found', i, k: who.type ? 'drone' : 'eye' }); this.award(this.players[i], 25, 'Site found'); } };
    for (const e of this.ents.values()) if (isDrone(e) && e.team === ATK && e.off < this.t) look(e, e); if (this.phase === 'action') for (const p of this.players) if (p.team === ATK && p.alive) look(p.b, p);
  }
  mark(q, team, dur) { this.emit({ e: 'mark', i: q.i, team, dur, x: r2(q.b.x), y: r2(q.b.y + q.b.h * .7), z: r2(q.b.z) }); this.teams[team].report(q, .5); }
  // ---- messages from humans
  input(i, m) {
    const p = this.players[i]; if (!p) return;
    switch (m.k) {
      case 'pose': if (m.n !== p.tp || !p.alive || ![m.x, m.y, m.z, m.yaw, m.pitch, m.h].every(Number.isFinite)) return; Object.assign(p.b, { yaw: m.yaw, pitch: m.pitch, h: m.h, stance: m.st, lean: m.l, rappel: m.r ? { inv: m.r === 2 } : null, vault: m.v ? {} : null, moving: m.mv, sprint: m.sp }); if (!(this.phase === 'prep' && p.team === ATK)) { const far = Math.hypot(m.x - p.b.x, m.z - p.b.z); if (far < 4) { p.b.x = m.x; p.b.y = m.y; p.b.z = m.z; } else { p.tp++; this.emit({ e: 'tp', i, x: r3(p.b.x), y: r3(p.b.y), z: r3(p.b.z), yaw: p.b.yaw, n: p.tp }); } } p.w = m.w; p.ads = m.a; p.use = !!m.u; p.eq = m.q; if (m.dr) { const e = this.ents.get(m.dr[0]); if (e && e.owner === i && e.off < this.t && !this.jammed(e)) { e.x = m.dr[1]; e.y = m.dr[2]; e.z = m.dr[3]; e.yaw = m.dr[4]; e.pitch = m.dr[5]; e.held = this.t; } } break;
      case 'pick': this.pick(i, m); break; case 'ban': this.ban(i, m); break; case 'shot': this.shot(i, m); break; case 'melee': this.melee(i); break; case 'gad': this.gadget(i, m); break; case 'gs': this.ready(i, m.s === 'g' ? 'g' : 's', m.h); break; case 'gr': if (p.alive) this.emit({ e: 'gr', i, x: m.x ? 1 : 0 }); break; case 'det': if ([...this.ents.values()].some(e => e.owner === i && ['breach', 'lance', 'satchel'].includes(e.type))) { this.emit({ e: 'gs', i, id: 'det' }); this.later.push({ t: this.t + .18, f: () => p.alive && this.detonate(i) }); } break; case 'scan': this.scan(i, m); break; case 'ping': this.ping(i, m); break; case 'dfire': this.droneFire(i, m); break; case 'adm': proof(m.t).then(ok => { if (ok && this.players[i] === p && !p.bot) this.admin(p, m); }); break;
      case 'dep': if (p.alive && !p.down) this.emit({ e: 'gs', i, id: 'throwd' }); break; case 'drone': if (p.alive && !p.down && p.drones > 1 && this.phase === 'action') { p.drones--; const e = eyeOf(p.b), d = dirOf(p.b.yaw, 0), n = this.launchDrone(p, 'drone', p.b.x + d[0] * .5, p.b.y + .4, p.b.z + d[2] * .5); this.emit({ e: 'ctl', i, id: n.id }); } break;
      case 'reload': this.emit({ e: 'reload', i, w: m.w }); this.noise(p.b.x, p.b.y, p.b.z, 7, i); break;
      case 'fall': this.hurt(p, clamp(m.d, 0, 60), -1, { part: 'limb' }); break; case 'chat': { const s = String(m.s).trim().slice(0, 140); p.said = (p.said || []).filter(t => t > this.t - 6); if (!s || p.said.length > 5) break; p.said.push(this.t); this.emit({ e: 'chat', i, s, team: m.team ? p.team : -1 }); break; }
    }
  }
  // ---- admin panel: a charge stuck to an opponent's backside. Only its owner can set it off; the victim needs ten seconds to pull it off.
  admin(p, m) {
    const c4 = [...this.ents.values()].filter(e => e.type === 'c4'), tell = s => this.emit({ e: 'tell', i: p.i, s });
    if (m.c === 'stick') { const q = this.players[m.to]; if (!q || q.team === p.team || !q.alive || !['prep', 'action'].includes(this.phase) || c4.some(e => e.on === q.i)) return; this.add('c4', { owner: p.i, team: p.team, on: q.i, x: q.b.x, y: q.b.y + .9, z: q.b.z }); }
    else if (m.c === 'blow') { const l = c4.filter(e => e.owner === p.i && (m.id === undefined || e.id === m.id) && !e.blow); if (!l.length) return; if (this.phase !== 'action') return tell('It only goes off once the round is live'); for (const e of l) { e.blow = this.t + .35; this.emit({ e: 'arm', id: e.id }); } }
  }
  finish(p, a) {
    switch (a.k) {
      case 'unc4': { const e = this.ents.get(a.id); if (!e || e.blow) break; this.del(e, 'spark'); this.award(p, 20, 'C4 removed'); this.emit({ e: 'tell', i: p.i, s: 'C4 removed' }); this.emit({ e: 'tell', i: e.owner, s: p.name + ' pulled your C4 off' }); break; }
      case 'revive': { const q = this.players[a.id]; q.down = false; q.hp = 40; this.award(p, 50, 'Teammate revived'); this.emit({ e: 'up', i: q.i }); break; }
      case 'reinforce': this.pool = Math.max(0, this.pool - 1); for (const q of this.players) if (q.team === DEF) q.reinf = this.pool; this.award(p, 10, 'Reinforced'); this.emit({ e: 'fill', p: a.id, v: SOLID, r: 1, by: p.i }); break;
      case 'barricade': this.emit({ e: 'fill', p: a.id, v: SOLID, by: p.i }); break; case 'unbar': this.emit({ e: 'fill', p: a.id, v: EMPTY }); break;
      case 'pickup': this.uplink = { carrier: p.i, planted: false }; this.upl(); break;
      case 'plant': { const b = p.b; this.uplink = { carrier: -1, planted: true, x: b.x - Math.sin(b.yaw) * .5, y: b.y, z: b.z - Math.cos(b.yaw) * .5, left: this.opts.fuse }; this.award(p, 100, 'Uplink planted'); this.left = this.opts.fuse; this.upl(); this.setPhase('action', this.opts.fuse, { planted: 1 }); break; }
      case 'disarm': this.award(p, 100, 'Uplink disabled'); this.uplink.dead = true; this.endRound(DEF, 'Uplink disabled'); break;
    }
  }
  endRound(team, why) { if (this.phase !== 'action') return; const w = this.flip ? 1 - team : team; this.score[w]++; if (team === DEF) this.used[w].push(this.site); for (const p of this.players) { p.act = null; if (p.team !== team) continue; this.award(p, 50, 'Round won'); if (p.alive && p.cl > 1) this.award(p, 40 * p.cl, 'Clutch, 1 against ' + p.cl); if (p.rk >= 5) this.award(p, 150, 'Ace'); } const over = this.score[w] >= this.opts.toWin; this.roster(); this.over = over; this.setPhase('end', over ? 10 : RULES.end, { win: team, side: w, why, over }); }
  // ---- main tick
  tick(dt) {
    this.t += dt; this.left -= dt; const T = this.t; if (this.opts.sandbox) this.range();
    if (this.phase === 'ban') { if (this.left <= 0) this.banEnd(); return; }
    if (this.phase === 'pick') { if (this.left <= 0) this.deploy(); return; }
    if (this.phase === 'end') { if (this.left <= 0) { if (this.over) { this.setPhase('over', 999); return; } this.nextRound(); return; } }
    if (this.phase === 'over') return;
    if (this.phase === 'prep' && this.left <= 0) { const l = this.players.filter(p => p.team === ATK && p.alive), h = l.filter(p => !p.bot), c = (h.length ? h : l)[Math.floor(Math.random() * (h.length || l.length))]; this.uplink = c ? { carrier: c.i, planted: false } : null; this.upl(); this.setPhase('action', this.opts.action); }
    if (this.later.length) { const due = this.later.filter(q => q.t <= T); this.later = this.later.filter(q => q.t > T); for (const q of due) q.f(); }
    for (const t of this.teams) t.tick(dt); for (const b of this.brains.values()) try { b.tick(dt); } catch (e) { if (!this.botErr) console.error('bot', e); this.botErr = (this.botErr || 0) + 1; } // one confused bot must not stop the match
    for (const p of this.players) {
      if (!p.alive) continue; p.hist.push({ t: T, x: p.b.x, y: p.b.y, z: p.b.z, h: p.b.h, yaw: p.b.yaw, stance: p.b.stance, lean: p.b.lean, inv: p.b.rappel ? p.b.rappel.inv : 0 }); if (p.hist.length > 20) p.hist.shift(); if (!p.bot && p.b.moving > .9 && !p.b.rappel && p.quiet < T && (p.stepT = (p.stepT || 0) - dt) < 0) { p.stepT = .46; this.noise(p.b.x, p.b.y, p.b.z, p.b.sprint ? 16 : p.b.moving > 1.7 && !p.b.stance ? 9 : 3.4, p.i); }
      if (p.down) { const helped = this.players.some(q => q.act && q.act.k === 'revive' && q.act.id === p.i); if (!helped) { p.hp -= dt * (p.b.moving > .2 ? 1.6 : 1); if (p.hp <= 0) this.kill(p, p.downBy, {}); } p.b.stance = 2; continue; }
      if (p.use) { let a = interaction(this, p); if (a && p.bot && p.team === ATK && a.k === 'barricade') a = null; if (a && p.act && p.act.k === a.k && p.act.id === a.id) { p.act.p += dt / a.t; if (p.act.p >= 1) { p.act = null; if (p.bot) p.use = false; this.finish(p, a); } } else { p.act = a && !(p.doneT > T) ? { k: a.k, id: a.id, p: 0 } : null; if (p.act) { this.emit({ e: 'act', i: p.i, k: a.k, id: a.id, t: a.t }); this.noise(p.b.x, p.b.y, p.b.z, a.k === 'plant' || a.k === 'reinforce' ? 14 : 6, p.i); } } } else p.act = null;
      p.slow = p.conc > T ? .4 : 0; if (this.phase === 'action' && p.team === DEF && !this.opts.sandbox) { if (inside(p.b)) p.outT = 0; else { const was = p.outT; p.outT += dt; if (was < .4 && p.outT >= .4) this.emit({ e: 'tell', i: p.i, s: 'You are outside. Get back in within 3 seconds or be revealed.', w: 1 }); if (was <= 3 && p.outT > 3) this.emit({ e: 'tell', i: p.i, s: 'Your location is revealed to the attackers', w: 1 }); if (p.outT > 3 && T - (p.outM || 0) > .7) { p.outM = T; this.mark(p, ATK, .9); } } }
    }
    this.tickEnts(dt); if (!this.found && ['prep', 'action'].includes(this.phase) && (this.seekT = (this.seekT || 0) - dt) < 0) { this.seekT = .2; this.seek(); }
    if (this.quakeOn && T > this.quakeOn && T < this.quake && this.phase === 'action') for (const q of this.players) if (q.team === DEF && q.alive && !q.down && q.b.moving > .4 && q.quiet < T && T - (q.qm || 0) > .5) { q.qm = T; this.mark(q, ATK, .7); }
    if (this.phase === 'action') {
      const up = [ATK, DEF].map(t => this.players.filter(p => p.team === t && p.alive && !p.down).length), pl = this.uplink && this.uplink.planted;
      if (this.opts.sandbox && !(pl && this.left <= 0)) return; if (!up[DEF] && this.n0[DEF]) this.endRound(ATK, 'Defenders eliminated'); else if (!up[ATK] && this.n0[ATK] && !pl) this.endRound(DEF, 'Attackers eliminated');
      else if (this.left <= 0) { if (pl) { if (!this.players.some(p => p.act && p.act.k === 'disarm' && p.act.p > .97)) { const u = this.uplink; this.endRound(ATK, 'Uplink complete'); this.emit({ e: 'boom', x: u.x, y: u.y, z: u.z, r: 6, fx: 'uplink' }); } } else if (!this.players.some(p => p.act && p.act.k === 'plant')) this.endRound(DEF, 'Time expired'); }
    }
  }
  range() { // empty building: stationary targets respawn, gadgets refill, the clock stops
    if (this.phase === 'action') this.left = Math.max(this.left, this.uplink && this.uplink.planted ? this.left : 600);
    for (const p of this.players) { if (this.phase !== 'action' && this.phase !== 'prep') return; if (!p.alive) { p.back = (p.back || 0) + 1; if (p.back > 90) { p.back = 0; p.hp = p.max; p.alive = true; p.down = false; p.tp++; this.emit({ e: 'tp', i: p.i, x: p.b.x, y: p.b.y, z: p.b.z, yaw: p.b.yaw, n: p.tp }); } } else if (!p.bot) { if ((p.gad < OP[p.op].gad.n || p.secN < SECOND[p.sec].n) && this.t - (p.nextGad || 0) > 4) { p.gad = OP[p.op].gad.n; p.secN = SECOND[p.sec].n; p.nextGad = this.t; } this.pool = POOL; p.reinf = p.team === DEF ? POOL : 0; if (p.team === ATK) p.drones = 2; } }
  }
  tickEnts(dt) {
    const T = this.t, live = this.phase === 'action';
    for (const e of [...this.ents.values()]) {
      if (!this.ents.has(e.id)) continue; if (e.panel >= 0 && e.type !== 'port' && this.adrift(e)) { this.del(e, 'spark'); continue; } const on = e.off < T, foe = (r, dy = 1.2) => this.players.find(q => q.alive && !q.down && q.team !== e.team && Math.abs(q.b.y + .6 - e.y) < dy && Math.hypot(q.b.x - e.x, q.b.z - e.z) < r);
      switch (e.type) {
        case 'proj': this.tickProj(e, dt); break;
        case 'drone': case 'zdrone': if (e.held === undefined || T - e.held > .2) { const inp = e.ai || {}; if (Math.abs(e.vx) + Math.abs(e.vz) + Math.abs(e.vy) > .02 || inp.f || !e.ground) moveDrone(this.world, e, on && !this.jammed(e) ? inp : {}, dt); } break;
        case 'smoke': if (T > e.until) this.del(e); break;
        case 'gas': if (!e.blow) break; if (T >= e.blow) { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.explode(e.x + e.n[0] * .2, e.y + .6, e.z + e.n[2] * .2, 4.2, 120, e.by ?? -1, { carve: 1.2 }); } else if (T - (e.dm || 0) > .4) { e.dm = T; for (const q of this.players) if (q.alive && Math.abs(q.b.y - e.y) < 1.2 && Math.hypot(q.b.x - e.x - e.n[0] * .4, q.b.z - e.z - e.n[2] * .4) < 1) this.hurt(q, 7, e.by ?? -1, { part: 'limb', w: 'gas' }); } break;
        case 'lance': case 'bolt': case 'drill': { if (e.blow && on && T >= e.blow) { if (e.type === 'bolt') { const P = this.world.panels[e.panel]; this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); if (P) { const [u, v] = this.world.uv(P, e.x, e.y, e.z); if (P.kind === 'soft') this.carveWall(P, u, v, .5, 3); else this.emit({ e: 'carve', c: [[P.id, r2(u), r2(v), 1, 3]] }); } this.explode(e.x - e.n[0] * .3, e.y - e.n[1] * .3, e.z - e.n[2] * .3, 1.8, 45, e.owner, { fx: 'therm' }); } else this.blow(e); break; }
          if (e.panel >= 0 && this.world.panels[e.panel].reinf) for (const r of this.ents.values()) if (r.type === 'rail' && r.off < T && dist3(r, e) < 2.6 && T - e.born > .5) { this.del(e, 'arc'); break; } if (e.type !== 'lance' && this.ents.has(e.id) && this.jammed(e)) this.del(e, 'spark'); break; }
        case 'shard': if (live && !e.blow && foe(1.9)) { e.blow = T + .9; this.emit({ e: 'arm', id: e.id }); } if (e.blow && T >= e.blow) { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.explode(e.x + e.n[0] * .1, e.y + e.n[1] * .1 + .05, e.z + e.n[2] * .1, 3, 62, e.owner, { fx: 'shard' }); } break;
        case 'bell': if (live && on) { const q = foe(1.8); if (q) { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.emit({ e: 'boom', x: e.x, y: e.y, z: e.z, r: 3.5, fx: 'bell' }); for (const z of this.players) if (z.alive && dist3(z.b, e) < 4 && this.world.los({ x: e.x + e.n[0] * .1, y: e.y + .1, z: e.z + e.n[2] * .1 }, eyeOf(z.b))) this.stun(z, 'conc', 6); } } break;
        case 'tangle': if (live) { const q = foe(1.7); if (q) { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.emit({ e: 'boom', x: e.x, y: e.y, z: e.z, r: 2, fx: 'bell' }); this.stun(q, 'conc', 4); this.hurt(q, 10, e.owner, { part: 'limb', w: 'tangle' }); this.mark(q, ATK, 3); } } break;
        case 'trip': if (live && on) { const o = this.world.openings[e.op]; for (const q of this.players) if (q.alive && q.team !== e.team && Math.abs((o.axis === 'x' ? q.b.x : q.b.z) - o.c) < .4 && Math.abs((o.axis === 'x' ? q.b.z : q.b.x) - o.u) < .8 && q.b.y > o.y0 - 1.2 && q.b.y < o.y1) { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.emit({ e: 'boom', x: e.x, y: e.y, z: e.z, r: 2.5, fx: 'boom' }); this.hurt(q, 55, e.owner, { w: 'trip' }); break; } } break;
        case 'gate': if (live && T - e.born > 1) { const dx = -Math.sin(e.yaw), dz = -Math.cos(e.yaw); if (this.players.some(q => { if (!q.alive || q.down || q.team === e.team || Math.abs(q.b.y - e.y) > .9) return false; const X = q.b.x - e.x, Z = q.b.z - e.z, k = X * dx + Z * dz; return k > 0 && k < e.len + .2 && Math.abs(X * dz - Z * dx) < .36; })) { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.explode(e.x + dx * .45, e.y + .3, e.z + dz * .45, 2.7, 110, e.owner); } } break;
        case 'squeak': if (live && on && T - (e.rang ?? -9) > 1.4) { const q = foe(2.5, 1.7); if (q) { e.rang = T; this.emit({ e: 'whistle', id: e.id }); this.noise(e.x, e.y, e.z, 26, q.i); } } break;
        case 'wire': for (const q of this.players) if (q.alive && q.team !== e.team && Math.abs(q.b.y - e.y) < .6 && Math.hypot(q.b.x - e.x, q.b.z - e.z) < 1.15) { q.slow = Math.max(q.slow, .5); if (T - (e.rat || 0) > .6 && q.b.moving > .3) { e.rat = T; this.emit({ e: 'rattle', x: r2(e.x), y: r2(e.y), z: r2(e.z) }); this.noise(e.x, e.y, e.z, 12, q.i); if (live && [...this.ents.values()].some(r => r.type === 'rail' && r.off < T && dist3(r, e) < 2.6)) this.hurt(q, 3, e.owner, { part: 'limb', w: 'rail' }); } } break;
        case 'c4': { const q = this.players[e.on]; if (!q.alive) { this.del(e); break; } e.x = q.b.x; e.y = q.b.y + q.b.h * .55; e.z = q.b.z; if (e.blow && T >= e.blow) { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); if (!live) break; this.kill(q, e.owner, { w: 'c4' }); this.explode(e.x, e.y, e.z, 2.4, 60, e.owner, { carve: .6 }); } break; }
        case 'port': if (!this.world.panels[e.panel].m.includes(GLASS)) this.del(e); break;
        case 'inter': if (on && e.ch > 0) for (const x of this.ents.values()) if (x.type === 'proj' && x.team !== e.team && dist3(x, e) < 4 && this.world.los({ x: e.x, y: e.y + .25, z: e.z }, x)) { e.ch--; this.emit({ e: 'zap', id: e.id, o: [r2(e.x), r2(e.y + .25), r2(e.z)], h: [r2(x.x), r2(x.y), r2(x.z), 'metal', 0] }); this.del(x, 'spark'); break; } break;
      }
    }
  }
  tickProj(e, dt) {
    const w = this.world; e.fuse -= dt; const h = e.rest ? null : fly(w, e, dt); if (h) {
      if (e.kind === 'impact') { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.explode(e.x, e.y, e.z, 2.4, 62, e.owner, { carve: .75 }); return; } if (e.kind === 'jolt') { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); this.short(e, 2.6, 9); return; }
      if (e.stick) { this.ents.delete(e.id); this.emit({ e: 'del', id: e.id }); if (e.kind === 'bolt' && !h.panel) { this.emit({ e: 'fizz', x: r2(e.x), y: r2(e.y), z: r2(e.z) }); return; } this.add(e.kind, { owner: e.owner, team: e.team, x: h.x + h.n[0] * .02, y: h.y + h.n[1] * .02, z: h.z + h.n[2] * .02, n: h.n, yaw: outward(h.n, [e.vx, 0, e.vz]), pitch: 0, panel: h.panel ? h.panel.id : -1, blow: e.kind === 'bolt' ? this.t + 1.6 : 0, label: e.kind === 'eye' ? 'Watch Eye' : undefined }); return; }
      if (h.hard) this.emit({ e: 'tink', x: r2(e.x), y: r2(e.y), z: r2(e.z) });
    }
    if (e.y < -6) { this.del(e); return; } if (e.fuse > 0) return; this.ents.delete(e.id); this.emit({ e: 'del', id: e.id });
    if (e.kind === 'frag') this.explode(e.x, e.y + .05, e.z, 5, 150, e.owner, { carve: .6 });
    else if (e.kind === 'smoke') this.add('smoke', { x: e.x, y: e.y, z: e.z, team: e.team, owner: e.owner, until: this.t + 12 });
    else if (e.kind === 'stun') { this.emit({ e: 'boom', x: e.x, y: e.y, z: e.z, r: 1, fx: 'flash' }); for (const q of this.players) if (q.alive) { const c = eyeOf(q.b), d = dist3(c, e); if (d < 11 && w.los({ x: e.x, y: e.y + .1, z: e.z }, c)) { const f = this.facing(q, e); this.stun(q, 'flash', (f > .3 ? 3.4 : 1.1) * (1 - d / 16)); } } }
    else if (e.kind === 'pulse') this.short(e, 5, 12);
  }
  smokeBlocks(a, b) { for (const s of this.ents.values()) if (s.type === 'smoke') { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = dx * dx + dy * dy + dz * dz || 1, t = clamp(((s.x - a.x) * dx + (s.y + .8 - a.y) * dy + (s.z - a.z) * dz) / l, 0, 1); if (Math.hypot(a.x + dx * t - s.x, a.y + dy * t - s.y - .8, a.z + dz * t - s.z) < 2.1) return true; } return false; }
  snapshot() {
    return { t: r3(this.t), ph: this.phase, left: r2(this.left), pl: this.players.map(p => { const b = p.b; return [(p.alive ? 1 : 0) | (p.down ? 2 : 0) | (b.rappel ? 4 : 0) | (b.sprint ? 8 : 0) | (p.shield ? 16 : 0) | (p.quiet > this.t ? 32 : 0) | (b.vault ? 64 : 0) | (p.conc > this.t ? 128 : 0) | (b.rappel && b.rappel.inv ? 256 : 0), r2(b.x), r2(b.y), r2(b.z), r3(b.yaw), r3(b.pitch), r2(b.h), r2(b.lean), b.stance, p.w, Math.ceil(p.hp), p.act ? p.act.k : 0, p.act ? r2(p.act.p) : 0, r2(p.ads), r2(b.moving || 0), p.gad, p.secN, p.eq, p.reinf, p.drones, r2(p.slow), p.act ? p.act.id : -1]; }), en: [...this.ents.values()].filter(e => e.type === 'proj' || e.type === 'drone' || e.type === 'zdrone').map(e => [e.id, r2(e.x), r2(e.y), r2(e.z), r2(e.yaw), r2(e.pitch || 0)]) };
  }
}
