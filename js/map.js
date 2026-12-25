// "Saltmarsh Radio": an original map. A decommissioned coastal station built around an enclosed courtyard.
// Main block on three storeys (basement, ground, upper), a transmitter tower on the west side, a single-storey lifeboat
// annex whose roof is a terrace, a carriage arch into the courtyard, four stairwells and two outside basement entrances.
export const LV = [-3.2, 0, 3.2, 6.4], NL = 4, ROOF = 6.4, TOP = 9.6, DECK = 3.2, W = 56, D = 40, SLAB = .2, WH = 3.0;
export const BOUNDS = { x0: -20, x1: 78, z0: -18, z1: 60 };
// footprint: x0, z0, x1, z1, roof height
export const WINGS = [[0, 0, 12, 40, ROOF], [12, 0, 28, 16, ROOF], [28, 0, 40, 40, ROOF], [12, 28, 28, 40, ROOF], [40, 0, 56, 16, DECK]], TOWER = [0, 20, 12, 28], YARD = [12, 16, 28, 28];
const inR = (r, x, z, m = 0) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;
export const insideXZ = (x, z, m = 0) => WINGS.some(r => inR(r, x, z, m));
export const inTower = (x, z, m = 0) => inR(TOWER, x, z, m);
export const roofY = (x, z) => { if (inTower(x, z)) return TOP; for (const r of WINGS) if (inR(r, x, z)) return r[4]; return 0; };
export const lvOf = y => y < -.4 ? 0 : y < 2.9 ? 1 : y < 6.1 ? 2 : 3;
// outside faces for rappelling: axis, plane, extent, outward sign, foot and top height
export const FACADES = [['z', 0, 0, 40, -1, 0, ROOF], ['z', 0, 40, 56, -1, 0, DECK], ['x', 0, 0, 20, -1, 0, ROOF], ['x', 0, 20, 28, -1, 0, TOP], ['x', 0, 28, 40, -1, 0, ROOF], ['z', 40, 0, 40, 1, 0, ROOF], ['x', 40, 16, 40, 1, 0, ROOF], ['x', 40, 0, 16, 1, DECK, ROOF], ['x', 56, 0, 16, 1, 0, DECK], ['z', 16, 40, 49, 1, 0, DECK], ['z', 16, 51.2, 56, 1, 0, DECK],
  ['z', 16, 12, 28, 1, DECK, ROOF], ['x', 12, 18.2, 20, 1, 0, ROOF], ['x', 12, 20, 28, 1, 0, TOP], ['x', 28, 16, 28, -1, DECK, ROOF], ['z', 28, 12, 25.8, -1, 0, ROOF], ['z', 20, 0, 12, -1, ROOF, TOP], ['z', 28, 0, 12, 1, ROOF, TOP]]
  .map(([axis, c, a, b, s, base, top]) => ({ axis, c, a, b, s, base, top }));
const R = (lv, name, x0, z0, x1, z1, wall, floor, light = 0xffd9a8, li = 1, o = {}) => ({ lv, name, x0, z0, x1, z1, wall, floor, light, li, ...o });
const HL = { hall: 1 }; // corridors: hard floors, lamps kept clear of the stairwell
export const ROOMS = [
  // basement
  R(0, 'Boiler Room', 0, 0, 12, 8, 0x8a7260, 'conc', 0xff9a55, .9), R(0, 'Lower West Hall', 0, 8, 12, 12, 0x8f958f, 'conc', 0xe0f0ff, .8, HL), R(0, 'Tape Vault', 0, 12, 12, 20, 0x5f7a68, 'tile', 0xd8ffe0, 1.1), R(0, 'Cistern', 0, 20, 12, 28, 0x6a7c86, 'conc', 0x8cc4ff, .8),
  R(0, 'Dry Storage', 12, 0, 28, 8, 0x9b9a90, 'conc', 0xfff0d8, .9), R(0, 'Lower Corridor', 12, 8, 28, 11, 0x868d88, 'conc', 0xe0f0ff, .8, HL), R(0, 'Pump Room', 12, 11, 20, 16, 0x93806a, 'conc', 0xffc080), R(0, 'Battery Store', 20, 11, 28, 16, 0x7d7f96, 'conc', 0xc8d8ff, .9),
  R(0, 'Cold Store', 28, 0, 40, 8, 0xa9b9bd, 'tile', 0xd0ecff, .9), R(0, 'Lower East Hall', 28, 8, 40, 12, 0x8f958f, 'conc', 0xe0f0ff, .8, HL), R(0, 'Switchgear', 28, 12, 40, 24, 0x8b8f72, 'conc', 0xf0ffd0, .9),
  R(0, 'Lower South Hall', 0, 28, 12, 32, 0x8f958f, 'conc', 0xe0f0ff, .8, HL), R(0, 'Laundry', 0, 32, 12, 40, 0x9fb6b4, 'tile', 0xeafff8, 1), R(0, 'South Tunnel', 12, 28, 28, 31, 0x868d88, 'conc', 0xffdca8, .8, HL), R(0, 'Skittle Alley', 12, 31, 28, 40, 0x8a5a3f, 'wood', 0xffc48a, .9),
  R(0, 'Cable Tunnel', 28, 24, 40, 28, 0x7f847a, 'conc', 0xffc890, .8, HL), R(0, 'Lower Yard Hall', 28, 28, 40, 32, 0x8f958f, 'conc', 0xe0f0ff, .8, HL), R(0, 'Chain Locker', 28, 32, 40, 40, 0x7a7468, 'conc', 0xffd0a0, .9),
  // ground
  R(1, 'Record Archive', 0, 0, 12, 8, 0x8a5a45, 'wood', 0xffbf80), R(1, 'West Hall', 0, 8, 12, 12, 0xc2b79a, 'wood', 0xffe2b8, 1, HL), R(1, 'Studio A', 0, 12, 12, 20, 0x3f6f6d, 'carpet', 0xffb488), R(1, 'Workshop', 0, 20, 12, 28, 0x94876e, 'conc', 0xfff0d0),
  R(1, 'Reception', 12, 0, 20, 8, 0x7f9a83, 'tile', 0xffe6c0, 1.1), R(1, 'Canteen', 20, 0, 28, 8, 0xc9a95c, 'tile', 0xfff0d0, 1.1), R(1, 'Main Corridor', 12, 8, 28, 11, 0xc2b79a, 'wood', 0xffe2b8, 1, HL), R(1, 'Control Room', 12, 11, 20, 16, 0x4c5276, 'carpet', 0xa8ccff, .9), R(1, 'Kitchen', 20, 11, 28, 16, 0xb9c4bd, 'tile', 0xf4fff4, 1.1),
  R(1, 'Crew Room', 28, 0, 40, 8, 0x9c4f3c, 'wood', 0xffcf98), R(1, 'East Hall', 28, 8, 40, 12, 0xc2b79a, 'wood', 0xffe2b8, 1, HL), R(1, 'Generator Hall', 28, 12, 40, 24, 0x9a9c94, 'conc', 0xe8f0d0, 1.1),
  R(1, 'South Hall', 0, 28, 12, 32, 0xb7b49c, 'wood', 0xffe2b8, 1, HL), R(1, 'Sick Bay', 0, 32, 12, 40, 0xa8c4b6, 'tile', 0xf2fff6, 1.1), R(1, 'South Corridor', 12, 28, 28, 31, 0xb7b49c, 'wood', 0xffe2b8, 1, HL), R(1, 'Chart Room', 12, 31, 20, 40, 0x56708a, 'wood', 0xffd6a0), R(1, 'Projection Room', 20, 31, 28, 40, 0x6b3a48, 'carpet', 0xffb090, .85),
  R(1, 'Carriage Arch', 28, 24, 40, 28, 0xffffff, 'conc', 0xffd090, .8, { hall: 1, open: 1 }), R(1, 'Yard Hall', 28, 28, 40, 32, 0xb7b49c, 'wood', 0xffe2b8, 1, HL), R(1, 'Vehicle Bay', 28, 32, 40, 40, 0x8c9096, 'conc', 0xf0f4e0, 1.1),
  R(1, 'Lifeboat Hall', 40, 0, 56, 10.5, 0xb9c8cc, 'conc', 0xe8f4ff, 1.1), R(1, 'Rope Store', 40, 10.5, 46.5, 16, 0xa58d68, 'wood', 0xffcf98, .9), R(1, 'Harbour Office', 46.5, 10.5, 56, 16, 0x5d7f86, 'carpet', 0xffe0b8),
  // upper
  R(2, 'Station Office', 0, 0, 12, 8, 0x6f8052, 'wood', 0xffdca8), R(2, 'West Landing', 0, 8, 12, 12, 0xbfb09a, 'wood', 0xffe2b8, 1, HL), R(2, 'Server Room', 0, 12, 12, 20, 0x5f7384, 'tile', 0x9adcff, .9), R(2, 'Weather Room', 0, 20, 12, 28, 0xb0a88c, 'wood', 0xffe6bc),
  R(2, 'Newsroom', 12, 0, 20, 8, 0xb79468, 'carpet', 0xfff0dd, 1.1), R(2, 'Press Lounge', 20, 0, 28, 8, 0x5a6f86, 'carpet', 0xffd2a0), R(2, 'Upper Corridor', 12, 8, 28, 11, 0xbfb09a, 'wood', 0xffe2b8, 1, HL), R(2, 'Studio B', 12, 11, 20, 16, 0x7a4a62, 'carpet', 0xffa890, .9), R(2, 'Listening Lounge', 20, 11, 28, 16, 0xa8593f, 'carpet', 0xffb878),
  R(2, 'Bunk Room', 28, 0, 40, 8, 0x7f98a8, 'wood', 0xffd8a8), R(2, 'East Landing', 28, 8, 40, 12, 0xbfb09a, 'wood', 0xffe2b8, 1, HL), R(2, 'Transmitter Room', 28, 12, 40, 24, 0x7f8f78, 'conc', 0xd0ffdc),
  R(2, 'South Landing', 0, 28, 12, 32, 0xc4ab94, 'wood', 0xffe2b8, 1, HL), R(2, 'Signal School', 0, 32, 12, 40, 0xc2a35e, 'wood', 0xffeac8, 1.05), R(2, 'South Gallery', 12, 28, 28, 31, 0xc4ab94, 'wood', 0xffe2b8, 1, HL), R(2, 'Dark Room', 12, 31, 20, 40, 0x6a5a58, 'tile', 0xff4a30, .7, { deep: 1 }), R(2, 'Print Room', 20, 31, 28, 40, 0x8c9a72, 'carpet', 0xfff0dd, 1.05),
  R(2, 'Link Gallery', 28, 24, 40, 28, 0xc4ab94, 'wood', 0xffe2b8, 1, HL), R(2, 'Yard Landing', 28, 28, 40, 32, 0xc4ab94, 'wood', 0xffe2b8, 1, HL), R(2, "Warden's Flat", 28, 32, 40, 40, 0x5f7f7a, 'carpet', 0xffcf9c),
  // tower
  R(3, 'Lantern Room', 0, 20, 12, 28, 0xd0cbbb, 'wood', 0xffe0a0, .9),
];
const BYLV = LV.map((_, l) => ROOMS.filter(r => r.lv === l));
const ri = (lv, n) => ROOMS.findIndex(r => r.lv === lv && r.name === n);
export const SITES = [
  { name: 'Tape Vault / Pump Room', lv: 0, a: [6, -3.2, 17.9], b: [16, -3.2, 14.6], ra: ri(0, 'Tape Vault'), rb: ri(0, 'Pump Room') },
  { name: 'Laundry / Skittle Alley', lv: 0, a: [6.4, -3.2, 36.6], b: [18, -3.2, 35.2], ra: ri(0, 'Laundry'), rb: ri(0, 'Skittle Alley') },
  { name: 'Studio A / Control Room', lv: 1, a: [5.6, 0, 17.4], b: [15.8, 0, 13.4], ra: ri(1, 'Studio A'), rb: ri(1, 'Control Room') },
  { name: 'Canteen / Crew Room', lv: 1, a: [25.6, 0, 5.2], b: [35.6, 0, 5.2], ra: ri(1, 'Canteen'), rb: ri(1, 'Crew Room') },
  { name: 'Sick Bay / Chart Room', lv: 1, a: [8, 0, 35], b: [18.5, 0, 36.8], ra: ri(1, 'Sick Bay'), rb: ri(1, 'Chart Room') },
  { name: 'Lounge / Transmitter Room', lv: 2, a: [25.4, 3.2, 13.6], b: [34.6, 3.2, 16.4], ra: ri(2, 'Listening Lounge'), rb: ri(2, 'Transmitter Room') },
  { name: "Print Room / Warden's Flat", lv: 2, a: [23.2, 3.2, 38], b: [36.4, 3.2, 34], ra: ri(2, 'Print Room'), rb: ri(2, "Warden's Flat") },
];
export const SPAWNS = [
  { name: 'Boat Pier', x: 16, z: -14, yaw: Math.PI }, { name: 'Lifeboat Slip', x: 49, z: -14.5, yaw: Math.PI }, { name: 'Access Road', x: 73, z: 26, yaw: Math.PI / 2 }, { name: 'Marsh Trail', x: 21, z: 55, yaw: 0 }, { name: 'Mast Yard', x: -16.5, z: 12, yaw: -Math.PI / 2 },
];
// stair flights run along x. lv = lower storey, lo/hi = x of bottom/top, z0..z1 = strip. ext flights are outdoors.
export const STAIRS = [
  { lv: 0, lo: 3.4, hi: 8, z0: 10.5, z1: 11.9 }, { lv: 1, lo: 3.4, hi: 8, z0: 10.5, z1: 11.9 },
  { lv: 0, lo: 36.6, hi: 32, z0: 10.5, z1: 11.9 }, { lv: 1, lo: 36.6, hi: 32, z0: 10.5, z1: 11.9 },
  { lv: 0, lo: 8.6, hi: 4, z0: 30.5, z1: 31.9 }, { lv: 1, lo: 8.6, hi: 4, z0: 30.5, z1: 31.9 },
  { lv: 0, lo: 31.4, hi: 36, z0: 30.5, z1: 31.9 }, { lv: 1, lo: 31.4, hi: 36, z0: 30.5, z1: 31.9 },
  { lv: 2, lo: 2.4, hi: 7, z0: 26.4, z1: 27.8 },
  { lv: 0, lo: 41.6, hi: 46.2, z0: 16.7, z1: 18.1, ext: 1 }, { lv: 0, lo: 7.2, hi: 11.8, z0: 40.3, z1: 41.7, ext: 1 }, { lv: 1, lo: 13.6, hi: 18.2, z0: 18.1, z1: 19.5, ext: 1 }, { lv: 1, lo: 55.6, hi: 51, z0: 16.3, z1: 17.7, ext: 1 },
];
const PITS = [[40.15, 16.6, 46.2, 18.2], [5.3, 40.15, 11.8, 41.8]];
// steel walkways one storey up: the courtyard balcony with its east arm, and the landing of the terrace stairs
export const BALCONY = [[12.15, 16.15, 27.85, 18], [18.2, 18, 20, 19.5], [26, 18, 27.85, 27.85], [49.3, 16.15, 51, 17.7]];
export const HATCHES = [[1, 9.4, 13.6], [1, 9.6, 2.4], [1, 17.6, 14.4], [1, 25.6, 13], [1, 37.4, 20.6], [1, 3.6, 36.6], [1, 14, 38.2], [1, 37, 37.4],
  [2, 3.4, 18], [2, 16.1, 3.2], [2, 21.9, 1.5], [2, 36.4, 2.6], [2, 30.4, 21], [2, 8.4, 37.6], [2, 14.4, 33.4], [2, 25.6, 38], [2, 31.4, 34.4], [2, 45.4, 3],
  [3, 25, 13.6], [3, 37, 15], [3, 31, 3.4], [3, 9.2, 22.4], [3, 4, 35], [3, 17.2, 37], [3, 22.6, 33.4], [3, 36.6, 37], [3, 33.6, 25.4]];
export function roomAt(x, y, z) { if (!insideXZ(x, z) || y > roofY(x, z)) return null; const l = BYLV[lvOf(y)]; for (const r of l) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return r; return null; }
// under the building's own roof. The carriage arch is covered but counts as outdoors
export const insideAt = (x, y, z) => { const r = roomAt(x, y, z); return !!r && !r.open; };
export const inside = p => insideAt(p.x, p.y + .5, p.z);
const onStair = p => STAIRS.some(s => !s.ext && p.z > s.z0 && p.z < s.z1 && p.x > Math.min(s.lo, s.hi) && p.x < Math.max(s.lo, s.hi));
export function surfaceAt(p) { const r = roomAt(p.x, p.y + .5, p.z); if (r) return !r.open && onStair(p) ? 'wood' : r.floor; if (p.y > 2.8 && p.y < 4) return insideXZ(p.x, p.z) ? 'roof' : 'metal'; if (p.y > DECK) return 'roof'; if (p.y < -.5) return 'conc'; if (inR(YARD, p.x, p.z) || p.x > 40 && p.z > 16 && p.z < 40 || p.x > 45 && p.x < 51 && p.z < 0) return 'conc'; if (p.x > 13.4 && p.x < 18.6 && p.z < -9) return 'wood'; return 'dirt'; }
export function placeName(p) {
  const r = roomAt(p.x, p.y + .5, p.z); if (r) return r.name; if (insideXZ(p.x, p.z, .6) && p.y > 2.8) return p.y > TOP - .6 ? 'Tower Roof' : p.y > ROOF - .6 ? 'Roof' : p.x > W - 16 && p.z < 16.6 ? 'Terrace' : inR(YARD, p.x, p.z, .6) ? 'Balcony' : 'Outer Wall';
  if (p.y < -.6) return p.x > 38 ? 'Yard Bulkhead' : 'Drain Steps'; if (inR(YARD, p.x, p.z)) return p.y > 2 ? 'Balcony' : 'Courtyard';
  if (p.x > 40 && p.z > 15) return p.z < 41 ? p.x < 60 ? 'Loading Yard' : 'Access Road' : 'Marsh Side'; if (p.z < 0) return p.x > 40 ? 'Slipway' : 'Pier Side'; return p.x > W ? 'Road Side' : p.z > D ? 'Marsh Side' : 'Mast Yard';
}
// Tile the union of `rects` minus `holes` into boxes no longer than `max`, never crossing the given cut lines.
function tiles(rects, holes, cx = [], cz = [], max = 4.4) {
  const u = a => [...new Set(a.map(v => +v.toFixed(3)))].sort((m, n) => m - n), sub = s => { const r = [s[0]]; for (let i = 1; i < s.length; i++) { const n = Math.ceil((s[i] - s[i - 1]) / max - 1e-6); for (let k = 1; k <= n; k++) r.push(s[i - 1] + (s[i] - s[i - 1]) * k / n); } return r; };
  const out = [], xs0 = u([...rects.flatMap(r => [r[0], r[2]]), ...cx]);
  for (let i = 0; i < xs0.length - 1; i++) { // column bands between the major cuts, holes only split their own band
    const a = xs0[i], b = xs0[i + 1], band = rects.filter(r => r[0] <= a + .001 && r[2] >= b - .001); if (!band.length) continue; const zs0 = u([...band.flatMap(r => [r[1], r[3]]), ...cz]);
    for (let j = 0; j < zs0.length - 1; j++) {
      const c = zs0[j], d = zs0[j + 1], mz = (c + d) / 2; if (!band.some(r => mz > r[1] && mz < r[3])) continue; const hs = holes.filter(h => h[0] < b - .01 && h[2] > a + .01 && h[1] < d - .01 && h[3] > c + .01), cl = (v, p, q) => Math.max(p, Math.min(q, v));
      const xs = sub(u([a, b, ...hs.flatMap(h => [cl(h[0], a, b), cl(h[2], a, b)])]));
      for (let k = 0; k < xs.length - 1; k++) { const mx = (xs[k] + xs[k + 1]) / 2, hh = hs.filter(h => mx > h[0] && mx < h[2]), zs = sub(u([c, d, ...hh.flatMap(h => [cl(h[1], c, d), cl(h[3], c, d)])])); for (let q = 0; q < zs.length - 1; q++) { const m = (zs[q] + zs[q + 1]) / 2; if (hh.some(h => m > h[1] && m < h[3])) continue; out.push([xs[k], zs[q], xs[k + 1], zs[q + 1]]); } }
    }
  } return out;
}

export function buildMap() {
  const boxes = [], panels = [], openings = [], lights = [], cams = [], signs = [], props = [];
  const box = (x0, y0, z0, x1, y1, z1, mat, o = {}) => { boxes.push({ x0: Math.min(x0, x1), y0, z0: Math.min(z0, z1), x1: Math.max(x0, x1), y1, z1: Math.max(z0, z1), mat, ...o }); };
  const panel = p => { p.id = panels.length; panels.push(p); return p; };
  function wall(lv, axis, c, a, b, type, ops = []) { // axis 'x': plane x=c along z; 'z': plane z=c along x
    const y = LV[lv], ext = type === 'ext', T = type === 'soft' ? .14 : ext ? .3 : .22, h = T / 2, y1 = y + WH + (ext ? SLAB : 0);
    const seg = (u0, u1, v0, v1, mat, o, g = h) => axis === 'x' ? box(c - g, v0, u0, c + g, v1, u1, mat, o) : box(u0, v0, c - g, u1, v1, c + g, mat, o);
    const solid = (u0, u1, soft) => {
      if (u1 - u0 < .02) return;
      if (soft) { const n = Math.max(1, Math.round((u1 - u0) / 2.3)); for (let i = 0; i < n; i++) panel({ kind: 'soft', axis, c, t: .14, u0: u0 + (u1 - u0) * i / n, u1: u0 + (u1 - u0) * (i + 1) / n, v0: y, v1: y + WH, cell: .075, lv, reinforceable: true }); }
      else { const n = Math.max(1, Math.ceil((u1 - u0) / 4)); for (let i = 0; i < n; i++) seg(u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n, y, y1, ext ? 'ext' : 'hard', { wall: 1 }); }
    };
    let cur = ext ? a - (axis === 'z' ? .15 : -.15) : a; const end = ext ? b + (axis === 'z' ? .15 : -.15) : b, E = ext ? 'ext' : type === 'hard' ? 'hard' : 'plaster';
    for (const [k, p, w0] of ops.slice().sort((m, n) => m[1] - n[1])) {
      const w = w0 || (k === 'win' ? 1.4 : k === 'door' ? 1.2 : 2), u0 = p - w / 2, u1 = p + w / 2; solid(cur, u0, type === 'soft'); cur = u1;
      if (k === 'garage') { const n0 = panels.length; solid(u0, u1, true); panels.slice(n0).forEach(q => { q.garage = 1; q.ext = 1; }); seg(u0, u1, y + WH, y1, E, { wall: 1 }); continue; }
      const top = k === 'arch' && ext ? 2.75 : 2.2, sill = k === 'win' ? .9 : 0; seg(u0, u1, y + top, y1, E, { wall: 1 }); if (sill) seg(u0, u1, y, y + sill, E, { wall: 1 });
      const fc = ext ? 0xe4ddca : 0x4b3a2c, F = { col: fc, nocol: 1, prop: 1 }, G = h + .025; // frames
      seg(u0 - .07, u0 + .012, y + sill, y + top, 'wood', F, G); seg(u1 - .012, u1 + .07, y + sill, y + top, 'wood', F, G); seg(u0 - .07, u1 + .07, y + top - .012, y + top + .08, 'wood', F, G); if (sill) seg(u0 - .1, u1 + .1, y + sill - .05, y + sill + .012, 'wood', F, G + .03);
      const op = { id: openings.length, kind: k, axis, c, u: p, u0, u1, y0: y + sill, y1: y + top, lv, ext, panel: -1 };
      if (k !== 'arch') op.panel = panel({ kind: 'barr', axis, c, t: .06, u0, u1, v0: y + sill, v1: y + top, cell: .1, lv, opening: op.id, empty: !ext, ext }).id; openings.push(op);
      if (!ext && k !== 'win') for (const s of [1, -1]) { const q = axis === 'x' ? [c - s * .6, p] : [p, c - s * .6], rm = roomAt(q[0], y + 1, q[1]); if (rm) signs.push({ t: rm.name, axis, c: c + s * (h + .012), s, u: p, y: y + 2.5 }); }
    }
    solid(cur, end, type === 'soft');
  }
  const d = (p, w) => ['door', p, w], w = p => ['win', p], ar = (p, q = 2.2) => ['arch', p, q], gar = (p, q) => ['garage', p, q];
  // the outer shell, one storey at a time: north, west, south, east, then the four courtyard faces
  const ext = (lv, o) => { wall(lv, 'z', 0, 0, 40, 'ext', o.n); wall(lv, 'x', 0, 0, 40, 'ext', o.w); wall(lv, 'z', 40, 0, 40, 'ext', o.s); wall(lv, 'x', 40, lv === 1 ? 16 : 0, 40, 'ext', o.e); wall(lv, 'x', 12, 16, 28, 'ext', o.cw); wall(lv, 'z', 16, 12, 28, 'ext', o.cn); wall(lv, 'x', 28, 16, 28, 'ext', o.ce); wall(lv, 'z', 28, 12, 28, 'ext', o.cs); };
  const H12 = [d(1.7), d(10)], E12 = [d(30), d(38.4)], E32 = [d(29.6), d(38)];
  // basement
  ext(0, { n: [], w: [], s: [d(6.2)], e: [d(17.4)], cw: [], cn: [], ce: [], cs: [] });
  wall(0, 'z', 8, 0, 12, 'soft', [d(2), d(10)]); wall(0, 'z', 8, 12, 28, 'soft', [d(15), d(25)]); wall(0, 'z', 8, 28, 40, 'soft', [d(30.5), d(38)]); wall(0, 'z', 12, 0, 12, 'soft', H12); wall(0, 'z', 12, 28, 40, 'hard', E12); wall(0, 'z', 11, 12, 28, 'soft', [d(14), d(22.5)]);
  wall(0, 'x', 12, 0, 8, 'soft', [d(4)]); wall(0, 'x', 12, 8, 12, 'hard', [ar(9.5)]); wall(0, 'x', 12, 12, 16, 'soft', [d(14.4)]); wall(0, 'x', 28, 0, 8, 'soft', [d(5)]); wall(0, 'x', 28, 8, 12, 'hard', [ar(9.5)]); wall(0, 'x', 28, 12, 16, 'soft', [d(14)]); wall(0, 'x', 20, 11, 16, 'soft', [d(13.2)]); wall(0, 'z', 20, 0, 12, 'soft', [d(2.6), d(9.4)]);
  wall(0, 'z', 28, 0, 12, 'soft', [d(3), d(10.4)]); wall(0, 'x', 12, 28, 32, 'hard', [ar(29.5)]); wall(0, 'z', 32, 0, 12, 'soft', H12); wall(0, 'x', 12, 32, 40, 'soft', [d(36)]); wall(0, 'z', 31, 12, 28, 'soft', [d(14), d(25)]); wall(0, 'x', 28, 28, 32, 'hard', [ar(29.5)]); wall(0, 'x', 28, 32, 40, 'soft', [d(35)]); wall(0, 'z', 32, 28, 40, 'soft', E32); wall(0, 'z', 24, 28, 40, 'soft', [d(31), d(38)]); wall(0, 'z', 28, 28, 40, 'hard', [ar(30, 2.6)]);
  // ground
  ext(1, { n: [w(3), w(8), w(14), d(16.6), w(19), w(22.6), w(26), w(31), d(34.6), w(38)], w: [w(4), d(9.2), w(14.5), w(18), w(24.5), d(29.3), w(34.4), w(37.8)], s: [w(3.5), w(8.5), w(14.5), d(17.6), w(22.5), w(26), gar(34, 3.8)], e: [gar(21, 3.8), ar(26, 3.2), d(29.3), w(35.5)], cw: [w(18.2), d(24)], cn: [w(14.4), d(17.6), w(21.8), d(26)], ce: [w(18.4), d(21.4), ar(26, 3.2)], cs: [w(14.6), d(20), w(25.4)] });
  wall(1, 'z', 0, 40, 56, 'ext', [w(42.6), gar(48, 5), w(53.6)]); wall(1, 'x', 56, 0, 16, 'ext', [d(5), w(13)]); wall(1, 'z', 16, 40, 56, 'ext', [w(43), d(47.8), w(53.8)]);
  wall(1, 'z', 8, 0, 12, 'soft', [d(3), d(9.6)]); wall(1, 'z', 8, 12, 20, 'hard', [ar(16, 2.6)]); wall(1, 'z', 8, 20, 28, 'soft', [d(21.5), d(26.6)]); wall(1, 'z', 8, 28, 40, 'soft', [d(30), d(37)]); wall(1, 'z', 12, 0, 12, 'soft', H12); wall(1, 'z', 12, 28, 40, 'hard', E12); wall(1, 'z', 11, 12, 20, 'soft', [d(18.6)]); wall(1, 'z', 11, 20, 28, 'soft', [d(21.4)]);
  wall(1, 'x', 12, 0, 8, 'soft', [d(5.6)]); wall(1, 'x', 12, 8, 12, 'hard', [ar(9.5)]); wall(1, 'x', 12, 12, 16, 'soft', [d(14.6)]); wall(1, 'x', 20, 0, 8, 'soft', [d(3)]); wall(1, 'x', 20, 11, 16, 'soft', [d(14.4)]); wall(1, 'x', 28, 0, 8, 'soft', [d(5)]); wall(1, 'x', 28, 8, 12, 'hard', [ar(9.5)]); wall(1, 'x', 28, 12, 16, 'soft', [d(13.6)]); wall(1, 'z', 20, 0, 12, 'soft', [d(3), d(9.6)]);
  wall(1, 'z', 28, 0, 12, 'soft', [d(2.4), d(10)]); wall(1, 'x', 12, 28, 32, 'hard', [ar(29.5)]); wall(1, 'z', 32, 0, 12, 'soft', H12); wall(1, 'x', 12, 32, 40, 'soft', [d(36)]); wall(1, 'z', 31, 12, 20, 'soft', [d(18.4)]); wall(1, 'z', 31, 20, 28, 'soft', [d(21.6)]); wall(1, 'x', 20, 31, 40, 'soft', [d(34)]); wall(1, 'x', 28, 28, 32, 'hard', [ar(29.5)]); wall(1, 'x', 28, 32, 40, 'soft', [d(36)]); wall(1, 'z', 32, 28, 40, 'soft', E32);
  wall(1, 'z', 24, 28, 40, 'ext', [d(37)]); wall(1, 'z', 28, 28, 40, 'ext', [d(34.4)]); wall(1, 'x', 40, 0, 8, 'soft', [d(3.4)]); wall(1, 'x', 40, 8, 12, 'hard', [d(9.3)]); wall(1, 'x', 40, 12, 16, 'soft', [d(13.6)]); wall(1, 'z', 10.5, 40, 56, 'soft', [d(44), d(52.6)]); wall(1, 'x', 46.5, 10.5, 16, 'soft', [d(12.4)]);
  // upper
  ext(2, { n: [w(3), w(8), w(14), w(18), w(23), w(26), w(31), w(36)], w: [w(4), w(9.2), w(14.5), w(18), w(23.4), w(29.3), w(34.5), w(37.6)], s: [w(3.5), w(8.5), w(14.5), w(17.8), w(22.5), w(26), w(31.5), w(37.4)], e: [w(4), d(9.2), w(14), w(20), w(26), w(29.4), w(35.5)], cw: [d(17.05), w(22), w(25.5)], cn: [d(14.2), w(17.6), w(22), d(26)], ce: [d(17.05), w(21), d(26)], cs: [w(14.6), w(20), d(26.9)] });
  wall(2, 'z', 8, 0, 12, 'soft', [d(5), d(10)]); wall(2, 'z', 8, 12, 20, 'soft', [d(14)]); wall(2, 'z', 8, 20, 28, 'soft', [d(25.4)]); wall(2, 'z', 8, 28, 40, 'soft', [d(30), d(37)]); wall(2, 'z', 12, 0, 12, 'soft', H12); wall(2, 'z', 12, 28, 40, 'hard', E12); wall(2, 'z', 11, 12, 20, 'soft', [d(18)]); wall(2, 'z', 11, 20, 28, 'soft', [d(21.5)]);
  wall(2, 'x', 12, 0, 8, 'soft', [d(2.6)]); wall(2, 'x', 12, 8, 12, 'hard', [ar(9.5)]); wall(2, 'x', 12, 12, 16, 'soft', [d(13.4)]); wall(2, 'x', 20, 0, 8, 'soft', [d(6)]); wall(2, 'x', 20, 11, 16, 'soft', [d(13)]); wall(2, 'x', 28, 0, 8, 'soft', [d(3)]); wall(2, 'x', 28, 8, 12, 'hard', [ar(9.5)]); wall(2, 'x', 28, 12, 16, 'soft', [d(14.4)]); wall(2, 'z', 20, 0, 12, 'soft', [d(2), d(10)]);
  wall(2, 'z', 28, 0, 12, 'soft', [d(9.8)]); wall(2, 'x', 12, 28, 32, 'hard', [ar(29.5)]); wall(2, 'z', 32, 0, 12, 'soft', H12); wall(2, 'x', 12, 32, 40, 'soft', [d(34.5)]); wall(2, 'z', 31, 12, 20, 'soft', [d(18)]); wall(2, 'z', 31, 20, 28, 'soft', [d(26)]); wall(2, 'x', 20, 31, 40, 'soft', [d(37)]); wall(2, 'x', 28, 28, 32, 'hard', [ar(29.5)]); wall(2, 'x', 28, 32, 40, 'soft', [d(35)]); wall(2, 'z', 32, 28, 40, 'soft', E32); wall(2, 'z', 24, 28, 40, 'soft', [d(31), d(37)]); wall(2, 'z', 28, 28, 40, 'hard', [ar(30, 2.6)]); wall(2, 'x', 34, 35.6, 40, 'soft');
  // tower
  wall(3, 'z', 20, 0, 12, 'ext', [w(2.6), d(6)]); wall(3, 'x', 12, 20, 28, 'ext', [w(24)]); wall(3, 'z', 28, 0, 12, 'ext', [d(9.8)]); wall(3, 'x', 0, 20, 28, 'ext', [w(24)]);
  // ---- slabs. Corridors, halls and roofs are hard; room floors are soft
  const holeOf = lv => [...STAIRS.filter(s => !s.ext && s.lv === lv - 1).map(s => [Math.min(s.lo, s.hi), s.z0, Math.max(s.lo, s.hi), Math.round(s.z1 + .1)]), ...HATCHES.filter(h => h[0] === lv).map(h => [h[1] - .7, h[2] - .7, h[1] + .7, h[2] + .7])];
  for (const lv of [1, 2, 3]) {
    const hs = holeOf(lv), y = LV[lv], rs = ROOMS.filter(r => r.lv === lv);
    for (const r of rs) for (const q of tiles([[r.x0, r.z0, r.x1, r.z1]], hs)) if (r.hall || (lv === 1 && r.x0 >= 40)) box(q[0], y - SLAB, q[1], q[2], y, q[3], 'floor', { slab: 1 }); else panel({ kind: 'floor', axis: 'y', c: y - SLAB / 2, t: SLAB, u0: q[0], u1: q[2], v0: q[1], v1: q[3], cell: .2, lv });
    const roofs = lv === 3 ? [[0, 0, 12, 20], [0, 28, 12, 40], [12, 0, 28, 16], [28, 0, 40, 40], [12, 28, 28, 40]] : lv === 2 ? [[40, 0, 56, 16]] : []; if (roofs.length) for (const q of tiles(roofs, hs)) box(q[0], y - SLAB, q[1], q[2], y, q[3], 'roof', { slab: 1 });
  }
  for (const q of tiles([TOWER], [])) box(q[0], TOP - SLAB, q[1], q[2], TOP, q[3], 'roof', { slab: 1 });
  for (const [lv, x, z] of HATCHES) panel({ kind: 'hatch', axis: 'y', c: LV[lv] - SLAB / 2, t: .12, u0: x - .7, u1: x + .7, v0: z - .7, v1: z + .7, cell: .2, lv, reinforceable: 1, roof: !roomAt(x, LV[lv] + 1, z) });
  for (const r of ROOMS.filter(r => r.lv === 0)) for (const q of tiles([[r.x0, r.z0, r.x1, r.z1]], [])) box(q[0], LV[0] - .3, q[1], q[2], LV[0], q[3], 'floor', { slab: 1 });
  // parapets follow every roof edge, with a gap where the terrace stairs arrive
  for (const f of FACADES) { const e = f.axis === 'z' ? .15 : 0, gap = f.top === DECK && f.axis === 'z' && f.c === 16 ? [49.3, 51] : null; for (const [a, b] of gap ? [[f.a - e, gap[0]], [gap[1], f.b + e]] : [[f.a - e, f.b + e]]) { const p = f.c - f.s * .1, q = f.c + f.s * .15; f.axis === 'z' ? box(a, f.top, p, b, f.top + .5, q, 'ext', { wall: 1 }) : box(p, f.top, a, q, f.top + .5, b, 'ext', { wall: 1 }); } }
  // ---- stairs and rails
  const rail = (x0, z0, x1, z1, y, h = .95) => box(Math.min(x0, x1) - .03, y, Math.min(z0, z1) - .03, Math.max(x0, x1) + .03, y + h, Math.max(z0, z1) + .03, 'rail', { rail: 1 });
  for (const s of STAIRS) {
    const dir = Math.sign(s.hi - s.lo), st = Math.abs(s.hi - s.lo) / 16, y = LV[s.lv], yt = LV[s.lv + 1];
    for (let i = 0; i < 16; i++) box(s.lo + dir * st * i, Math.max(y, y + .2 * i - .15), s.z0, s.lo + dir * st * (i + 1), y + .2 * (i + 1), s.z1, s.ext ? 'conc' : 'step', { stair: 1, col: 0x9a9a94 });
    if (!s.ext) { rail(s.lo, s.z0, s.hi, s.z0, yt); if (!STAIRS.some(q => q.lv === s.lv + 1 && q.lo === s.lo && q.z0 === s.z0)) rail(s.lo, s.z0, s.lo, s.z1 + .1, yt); }
  }
  for (const p of PITS) { box(p[0] - .0, LV[0] - .3, p[1], p[2], LV[0], p[3], 'conc', { slab: 1, col: 0x7f827c }); for (const q of [[p[0], p[1] - .3, p[2] + .3, p[1]], [p[0], p[3], p[2] + .3, p[3] + .3], [p[2], p[1], p[2] + .3, p[3]]]) box(q[0], LV[0], q[1], q[2], q[0] === p[2] ? -.2 : -.02, q[3], 'conc', { col: 0x8a8d86 }); }
  box(5, LV[0], 40.15, 5.3, -.02, 41.8, 'conc', { col: 0x8a8d86 }); rail(40.2, 16.6, 46.2, 16.6, 0); rail(40.2, 18.2, 46.2, 18.2, 0); rail(5.3, 41.8, 11.8, 41.8, 0); rail(5.3, 40.2, 5.3, 41.8, 0);
  for (const b of BALCONY) box(b[0], 3.05, b[1], b[2], 3.2, b[3], 'rail', { slab: 1, col: 0x6a7672 });
  rail(12.2, 18, 18.2, 18, 3.2); rail(20, 18, 26, 18, 3.2); rail(20, 18, 20, 19.5, 3.2); rail(18.2, 19.5, 20, 19.5, 3.2); rail(26, 18, 26, 27.8, 3.2); rail(49.3, 16.2, 49.3, 17.7, 3.2); rail(49.3, 17.7, 51, 17.7, 3.2);
  for (const [x, z] of [[12.5, 17.8], [20.1, 17.8], [27.6, 17.6], [19.8, 19.3], [23.8, 17.8], [26.2, 22.6], [26.2, 27.5], [49.5, 17.5]]) box(x - .07, 0, z - .07, x + .07, 3.05, z + .07, 'metal', { col: 0x56625e, prop: 1 });
  // ---- ground outside
  const B = BOUNDS;
  for (const q of [[B.x0, B.z0, B.x1, -.15], [B.x0, -.15, -.15, 40.15], [B.x0, 40.15, B.x1, B.z1], [56.15, -.15, B.x1, 16.15], [40.15, 16.15, B.x1, 40.15], [12.15, 16.15, 27.85, 27.85]]) for (const g of tiles([q], PITS, [], [], 22)) box(g[0], -.4, g[1], g[2], 0, g[3], 'ground', { slab: 1 });
  for (const q of [[B.x0 - 1, B.z0 - 1, B.x0, B.z1 + 1], [B.x1, B.z0 - 1, B.x1 + 1, B.z1 + 1], [B.x0, B.z0 - 1, B.x1, B.z0], [B.x0, B.z1, B.x1, B.z1 + 1]]) box(q[0], -1, q[1], q[2], 14, q[3], 'none', { invis: 1 });

  // ---- furniture: one collision box, any number of visual boxes
  let cl = 1; const P = (x, z, sx, sy, sz, mat, col, o = {}) => { const y = LV[cl] + (o.y || 0); box(x - sx / 2, y, z - sz / 2, x + sx / 2, y + sy, z + sz / 2, mat, { col, prop: 1, pen: o.hard ? 0 : 1, nocol: o.n, glow: o.glow }); };
  const N = { n: 1 }, G = { n: 1, glow: 1 }, HD = { hard: 1 };
  const r4 = (r, a, b) => r % 2 ? [b, a] : [a, b]; // quarter turns: r 0 faces +z, 1 +x, 2 -z, 3 -x
  const off = (r, f, s = 0) => [[s, f], [f, -s], [-s, -f], [-f, s]][r];
  const mon = (x, z, r, y = .78, c = 0x3f7f9a) => { const [a, b] = r4(r, .56, .05), [dx, dz] = off(r, .032), [c1, c2] = r4(r, .5, .012); P(x, z, a, .34, b, 'metal', 0x16191c, { ...N, y: y + .08 }); P(x + dx, z + dz, c1, .28, c2, 'glow', c, { ...G, y: y + .11 }); const [e, f] = r4(r, .2, .14); P(x, z, e, .08, f, 'metal', 0x222528, { ...N, y }); };
  const chair = (x, z, r, c = 0x2b3a44) => { P(x, z, .46, .08, .46, 'fabric', c, { ...N, y: .42 }); P(x, z, .06, .42, .06, 'metal', 0x333638, N); const [dx, dz] = off(r, -.21), [a, b] = r4(r, .44, .06); P(x + dx, z + dz, a, .5, b, 'fabric', c, { ...N, y: .5 }); P(x, z, .44, .05, .08, 'metal', 0x333638, N); P(x, z, .08, .05, .44, 'metal', 0x333638, N); };
  const desk = (x, z, r, col = 0x7a5538, m = 1) => { const [a, b] = r4(r, 1.6, .75); P(x, z, a, .78, b, 'wood', col); const [dx, dz] = off(r, -.12); if (m) mon(x + dx, z + dz, r); const [px, pz] = off(r, .1, .5); P(x + px, z + pz, .24, .02, .3, 'fabric', 0xe8e2d0, { ...N, y: .78 }); const [cx, cz] = off(r, .72); chair(x + cx, z + cz, (r + 2) % 4); };
  const rack = (x, z, r, n = 1, col = 0x2a3036, led = 0x48e0b0) => { for (let i = 0; i < n; i++) { const X = x + (r % 2 ? 0 : i * .78), Z = z + (r % 2 ? i * .78 : 0); P(X, Z, .76, 2.05, .76, 'metal', col, HD); const [dx, dz] = off(r, .385); for (let k = 0; k < 6; k++) { const [a, b] = r4(r, .6, .02); P(X + dx, Z + dz, a, .2, b, 'metal', k % 2 ? 0x1b1f23 : 0x3c444b, { ...N, y: .16 + k * .31 }); const [e, f] = r4(r, .1 + (k * 7 % 4) * .1, .03); P(X + dx, Z + dz, e, .025, f, 'glow', k % 3 ? led : 0xffb040, { ...G, y: .3 + k * .31 }); } } };
  const shelf = (x, z, r, len, col = 0x7a5a3c, kind = 0) => { const [a, b] = r4(r, len, .42); P(x, z, a, 1.95, b, 'wood', col); const cs = kind ? [0x8a8d86, 0xb0763c, 0x5d6b62, 0xa8a294, 0x70563c] : [0x9c3d2e, 0x355c6b, 0xc9a44a, 0x4f6b45, 0xd9cfb8]; for (let k = 0; k < 4; k++) for (let i = 0, n = Math.floor(len / .38); i < n; i++) { const t = -len / 2 + .21 + i * .38, h = .24 + ((i * 5 + k * 3) % 4) * .035, [e, f] = r4(r, .33, .47); P(x + (r % 2 ? 0 : t), z + (r % 2 ? t : 0), e, h, f, 'fabric', cs[(i * 3 + k * 2 + (len * 7 | 0)) % 5], { ...N, y: .1 + k * .46 }); } };
  const crate = (x, z, s = 1, col = 0x8b6b42, y = 0) => { P(x, z, s, s, s, 'wood', col, { y }); for (const q of [-1, 1]) { P(x + q * s * .44, z, .08 * s, s + .02, s + .03, 'wood', 0x5f4529, { ...N, y }); P(x, z + q * s * .44, s + .03, .1 * s, .13 * s, 'wood', 0x5f4529, { ...N, y: y + s * .46 }); } };
  const sofa = (x, z, r, col, len = 2) => { const [a, b] = r4(r, len, .9); P(x, z, a, .44, b, 'fabric', col); const [dx, dz] = off(r, -.36), [c, e] = r4(r, len, .2); P(x + dx, z + dz, c, .5, e, 'fabric', col, { y: .44 }); for (const s of [-1, 1]) { const [px, pz] = off(r, 0, s * (len / 2 - .09)), [f, g] = r4(r, .18, .9); P(x + px, z + pz, f, .2, g, 'fabric', col, { ...N, y: .44 }); } };
  const table = (x, z, a, b, col = 0xb59a6c, seats = 0) => { P(x, z, a, .76, b, 'wood', col); if (seats) for (const s of [-1, 1]) for (let i = 0; i < seats; i++) { const t = (i + .5) / seats * (a > b ? a : b) - (a > b ? a : b) / 2; a > b ? chair(x + t, z + s * (b / 2 + .32), s > 0 ? 2 : 0, 0x7a4632) : chair(x + s * (a / 2 + .32), z + t, s > 0 ? 3 : 1, 0x7a4632); } };
  const lamp = (x, z, c = 0xffd090) => { P(x, z, .3, .04, .3, 'metal', 0x2c2c2a, N); P(x, z, .04, 1.4, .04, 'metal', 0x2c2c2a, N); P(x, z, .34, .3, .34, 'glow', c, { ...G, y: 1.38 }); };
  const plant = (x, z) => { P(x, z, .42, .45, .42, 'tile', 0xb0603c); for (let i = 0; i < 5; i++) P(x + Math.cos(i * 1.26) * .16, z + Math.sin(i * 1.26) * .16, .1, .75 + (i % 3) * .16, .1, 'fabric', i % 2 ? 0x3d6b38 : 0x55803f, { ...N, y: .42 }); };
  const pipe = (x0, z0, x1, z1, y, c = 0x7d5a40, t = .13) => P((x0 + x1) / 2, (z0 + z1) / 2, Math.max(t, Math.abs(x1 - x0)), t, Math.max(t, Math.abs(z1 - z0)), 'metal', c, { ...N, y });
  const tank = (x, z, a, h, b, c) => { P(x, z, a, h, b, 'metal', c, HD); P(x, z, a + .06, .1, b + .06, 'metal', 0x3a3f40, { ...N, y: .25 }); P(x, z, a + .06, .1, b + .06, 'metal', 0x3a3f40, { ...N, y: h - .4 }); P(x + a * .2, z, .2, .3, .2, 'metal', 0x9a9f9c, { ...N, y: h }); };
  const drum = (x, z, c = 0x3d6b7a) => { P(x, z, .58, .9, .58, 'metal', c, HD); P(x, z, .62, .05, .62, 'metal', 0x2c3335, { ...N, y: .3 }); P(x, z, .62, .05, .62, 'metal', 0x2c3335, { ...N, y: .6 }); };
  const rug = (x, z, a, b, c) => P(x, z, a, .012, b, 'fabric', c, N);
  // basement
  cl = 0; tank(2.2, 2.2, 1.9, 2.3, 1.9, 0x9a5a35); P(2.2, 3.17, .55, .34, .04, 'glow', 0xff6a20, { ...G, y: .55 }); tank(5.3, 1.5, 1.2, 1.8, 1.2, 0x767c7a); pipe(3.2, 1.6, 11.7, 1.6, 2.6); pipe(5.3, 1.6, 5.3, 7.8, 2.45); crate(8.6, 5.4); crate(8.7, 5.4, .7, 0x7a5c38, 1); drum(11.2, .7); drum(10.5, .7, 0xa8522f); shelf(7.8, .4, 0, 2.2, 0x55524a, 1);
  shelf(3.6, 15.4, 0, 3.2, 0x46504a); shelf(8.6, 15.4, 0, 2.4, 0x46504a); shelf(.42, 17.6, 1, 2.8, 0x46504a); table(8.8, 18.2, 1.7, .8, 0x6b4b34); mon(8.8, 18.1, 0); lamp(11.4, 19.4); crate(5.9, 13.1, .8);
  P(6, 24.2, 3.6, 1.05, 2.2, 'conc', 0x8a908e, HD); P(6, 24.2, 3, .02, 1.6, 'glow', 0x1f4a5c, { ...G, y: 1.05 }); pipe(.4, 21, .4, 27.6, 2.3, 0x3e6a7a, .3); pipe(.4, 21, 11.6, 21, 2.3, 0x3e6a7a, .22); P(10.9, 23, 1, 1.4, 1, 'metal', 0x2f6a7a, HD); P(1.4, 26.6, 1.1, 1.1, 1.1, 'metal', 0x2f6a7a, HD);
  for (const [x, z, s] of [[14.1, 1.4, 1.1], [15.3, 1.5, .9], [19.2, 5.2, 1.15], [22.4, 2.2, 1.2], [23.7, 2, 1], [20.6, 7.2, 1.1]]) crate(x, z, s); crate(14.2, 1.4, .8, 0x7a5c38, 1.1); shelf(18, .42, 0, 3.2, 0x55524a, 1); shelf(26, .42, 0, 2.6, 0x55524a, 1); shelf(17.2, 4.4, 1, 2, 0x55524a, 1); pipe(12.3, 9, 27.7, 9, 2.7, 0x7d8488); pipe(12.3, 9.3, 27.7, 9.3, 2.7, 0x8a4a34, .09);
  tank(17.8, 12.3, 1.5, 1.35, 1.2, 0x2f6a7a); P(13, 15.4, 1.4, 1.1, .8, 'conc', 0x8a908e, HD); pipe(18.6, 12.3, 18.6, 15.8, 1.9, 0x2f6a7a, .2); pipe(13, 15.6, 19.7, 15.6, 2.2, 0x2f6a7a, .24); drum(19.4, 15.3);
  rack(26.9, 11.8, 2, 1, 0x4a4a62, 0x70a0ff); rack(24, 15.5, 2, 4, 0x4a4a62, 0x70a0ff); crate(21, 15.3, .9);
  shelf(33, .45, 0, 4, 0xa8b4b8, 1); shelf(36.6, 4.2, 0, 2.4, 0xa8b4b8, 1); crate(29.2, 1, 1.1, 0x9fb0b4); crate(33.4, 4.4, 1, 0x9fb0b4); P(39.3, 2, .9, 1.95, 2.4, 'metal', 0xb8c4c8, HD);
  rack(33, 16, 0, 4, 0x5a6048, 0xffb040); rack(33, 20.6, 0, 4, 0x5a6048, 0xffb040); tank(29.4, 22.6, 1.6, 1.7, 1.6, 0x6d7256); pipe(28.6, 13, 28.6, 23.6, 2.6, 0x3a3a38, .18); P(39.4, 20.4, .8, 1.9, 2, 'metal', 0x6d7276, HD); crate(38.6, 17.4, .9);
  // ground
  cl = 1; shelf(3, 1.7, 0, 3.4); shelf(3, 4.6, 0, 3.4, 0x5c3d2c); shelf(7.2, 4.6, 0, 2, 0x5c3d2c); shelf(5.8, 1.2, 0, 1.4); shelf(11.6, 3, 1, 2.6); table(9.4, 6.4, 1.3, .8, 0x4f3526); lamp(11.3, .8); rug(6, 6.4, 4, 1.6, 0x6a3328);
  plant(.6, 11.3); P(11.6, 11.3, .3, 1, .5, 'wood', 0x6b4b34); plant(27.4, 10.5); sofa(23.4, 10.5, 2, 0x6a3a30, 1.8); lamp(12.6, 10.6);
  P(6, 14, 3, .82, 1.1, 'wood', 0x3c2c24); for (let i = 0; i < 4; i++) P(4.9 + i * .74, 13.9, .6, .05, .7, 'glow', i % 2 ? 0x2c6a5c : 0x8a5a20, { ...G, y: .82 }); chair(6, 14.95, 2, 0x3a2420); P(.75, 16.4, .75, 1.12, 1.8, 'wood', 0x1d1a18); P(1.2, 16.4, .3, .06, 1.7, 'fabric', 0xe8e2d0, { ...N, y: .74 }); P(9.4, 18.4, .9, .5, .9, 'wood', 0x2a2422); P(9.4, 18.4, .6, .6, .4, 'metal', 0xb08a3c, { ...N, y: .5 }); P(.32, 16.2, .1, 1.3, 2, 'fabric', 0x22403f, { ...N, y: .9 }); P(6, 17.4, .06, 1.5, .06, 'metal', 0x222222, N); P(6, 17.3, .1, .16, .1, 'metal', 0xc0c4c4, { ...N, y: 1.5 }); rug(6, 17.4, 3.4, 2.4, 0x8a3f2a); P(11.6, 13, .55, 1.5, 1.4, 'metal', 0x23272a, HD);
  P(5.8, 24, 3.2, .9, 1.4, 'wood', 0x7a5c38); P(5, 24, .5, .3, .4, 'metal', 0x9a3a28, { ...N, y: .9 }); P(6.7, 23.8, .7, .12, .3, 'metal', 0x6d7276, { ...N, y: .9 }); shelf(.45, 22, 1, 2, 0x55524a, 1); shelf(11.55, 21.6, 1, 1.8, 0x55524a, 1); drum(.8, 26.2, 0xa8522f); crate(11, 27, 1, 0x7a5c38); P(5.6, 27.4, 1.8, 1.9, .5, 'metal', 0x5f7a68, HD);
  P(16, 4.6, 3, 1.08, .8, 'wood', 0x5c4632); P(14.7, 3.7, .6, 1.08, 1, 'wood', 0x5c4632); mon(16.2, 4.7, 2, 1.08); sofa(12.8, 2.4, 1, 0x38605c); P(14, 2.2, .7, .4, 1, 'wood', 0x7a5a3c); plant(19.4, 7.3); plant(12.7, .7); P(19.6, 5, .34, 1, 1, 'wood', 0x5c4632); rug(16.4, 2, 2.2, 3, 0x7a3a2c);
  table(24.2, 3.2, 2.6, 1, 0xc7a874, 3); table(23.4, 6.1, 1.8, .9, 0xc7a874, 2); P(27.5, 1.6, .7, .95, 2.2, 'metal', 0x9aa0a0, HD); P(20.6, 6, .75, 1.95, .95, 'metal', 0xb5473a, HD); P(21, 6, .02, 1.1, .7, 'glow', 0xffd0a0, { ...G, y: .7 });
  desk(14.2, 12, 0, 0x2f343c); desk(16.2, 12, 0, 0x2f343c); rack(12.55, 12.1, 1, 1, 0x23272e, 0x70c0ff); P(13.4, 15.5, 1.6, .85, .6, 'metal', 0x353b40); rack(19.5, 11.7, 3, 1, 0x23272e, 0x70c0ff);
  P(23.9, 15.4, 2.4, .92, .7, 'metal', 0xb8c0be, HD); P(24, 13.2, 2, .92, .9, 'metal', 0xa8b0ae); P(27.5, 12, .8, 2, .8, 'metal', 0xc8d0ce, HD); P(24.4, 15.3, .8, .06, .5, 'metal', 0x222222, { ...N, y: .92 }); P(23.4, 13.2, .3, .25, .3, 'metal', 0xc8a040, { ...N, y: .92 });
  sofa(32.2, 1, 0, 0x4a5a34, 2.4); P(32.2, 2.7, 1.3, .42, .7, 'wood', 0x3f2d22); table(33, 5.8, 1.8, 1, 0x7a4632, 2); P(39.5, 2.2, .5, 1.6, 1.8, 'wood', 0x5c3d2c); P(29, .8, .9, 1.1, .7, 'wood', 0x5c3d2c); mon(29, .8, 0, 1.1); rug(32.2, 2.7, 3.4, 2.4, 0x34506a); lamp(36, .8); P(39.4, 6, .6, 1.95, 1.2, 'metal', 0x4b5e6a, HD);
  tank(33.6, 17.4, 3.2, 1.6, 1.7, 0x4d6b45); P(33.6, 17.4, .5, 1.3, .5, 'metal', 0x333333, { ...N, y: 1.6 }); pipe(33.6, 17.4, 33.6, 23.8, 2.7, 0x333333, .22); P(39.4, 17.4, .8, 1.95, 1.8, 'metal', 0x6d7276, HD); P(38.98, 17.4, .02, .5, 1, 'glow', 0x60d080, { ...G, y: 1.1 }); crate(29.4, 23, 1.1); crate(30.6, 23.1, .9, 0x7a5c38); drum(39.2, 23.2); drum(38.5, 23.3, 0xa8522f); P(33.8, 21.8, 2, 1.1, .9, 'metal', 0xb0452f, HD); P(28.8, 16.6, .8, 1.1, .8, 'metal', 0x767c7a);
  // upper
  cl = 2; desk(6.4, 3, 2, 0x5a3a26); shelf(.45, 1.4, 1, 1.8); shelf(.45, 6.6, 1, 2); sofa(9.8, 6, 3, 0x4a5a34); P(1, 4.4, .02, .02, .02, 'wood', 0, N); P(11.3, .8, .9, 1.3, .9, 'metal', 0x3a4238, HD); rug(6.4, 4, 3.6, 3, 0x7a3a2c); lamp(3.4, .7); plant(7, 7.4);
  plant(11.4, 11.3); sofa(22.6, 8.55, 0, 0x34506a, 1.8); P(16, 10.5, 1.2, .9, .5, 'wood', 0x6b4b34); lamp(27.4, 10.5);
  rack(3.2, 15.4, 0, 3); rack(7, 15.4, 0, 2); rack(6.4, 18.6, 2, 3, 0x30363c, 0xffb040); desk(1, 13.4, 1, 0x3a4248); P(11.55, 18.9, .6, 1.9, 1.2, 'metal', 0x5b6a66, HD);
  table(5.6, 23, 2.2, 1.1, 0x6b4b34); P(5.6, 23, 1.6, .02, .9, 'fabric', 0xc8d8c8, { ...N, y: .76 }); desk(1, 23.4, 1, 0x7a5538); shelf(11.6, 24, 1, 2, 0x7a5a3c); P(9.6, 27.4, .02, .02, .02, 'wood', 0, N); P(8.2, 20.6, 1.4, 1.1, .6, 'metal', 0x767c7a); lamp(11.3, 27.2);
  desk(14.4, 5.6, 0); desk(14.4, 2, 2); desk(17.8, 5.6, 0); desk(17.8, 2, 2); P(19.55, 2.2, .5, 1.4, 1.8, 'metal', 0x767c7a); P(16, .3, 2.6, 1, .06, 'glow', 0x284a5a, { ...G, y: 1.2 });
  sofa(23, 4.6, 0, 0x8a4a34); sofa(26.6, 6, 3, 0x8a4a34); P(23, 6, 1.3, .42, .7, 'wood', 0x3f2d22); P(27.5, 1, .7, 1.1, .8, 'wood', 0x3f2d22); plant(20.7, .7); rug(24, 5.8, 3.6, 2.4, 0xb59a6c);
  P(14.8, 12.6, 2, .82, .9, 'wood', 0x3c2c24); P(14.8, 12.5, 1.8, .05, .6, 'glow', 0x8a3a4a, { ...G, y: .82 }); chair(14.8, 13.4, 2, 0x3a2420); P(12.5, 15.2, .6, 1.5, .9, 'metal', 0x23272a, HD); P(19.6, 15.4, .5, 1.3, .9, 'fabric', 0x4a2a3a, { y: 0 }); rug(16.5, 14.4, 3, 2, 0x4a2a3a);
  sofa(23.6, 14.9, 2, 0x8a3f2a); P(23.6, 13.3, 1.3, .42, .7, 'wood', 0x3f2d22); shelf(27.5, 12.2, 3, 1.6); P(20.5, 15.2, .7, 1.1, 1, 'wood', 0x3f2d22); lamp(26.9, 11.6); P(24.6, 11.4, 1.8, 1.05, .5, 'wood', 0x3f2d22);
  for (const [x, z] of [[33.6, 1.3], [33.6, 4.6], [39.3, 5.4]]) { P(x, z, 1, .5, 2, 'fabric', 0x4b6272); P(x, z, 1, .12, 2, 'fabric', 0x4b6272, { ...N, y: 1.45 }); for (const q of [-.46, .46]) for (const e of [-.96, .96]) P(x + q, z + e, .06, 1.7, .06, 'metal', 0x33383a, N); P(x, z - .7, .6, .1, .35, 'fabric', 0xe0dccc, { ...N, y: .5 }); } P(28.7, .9, .8, 1.95, 1.2, 'metal', 0x5b6a66, HD); P(39.5, 1.4, .6, 1.95, 1.8, 'metal', 0x5b6a66, HD); rug(36.4, 5, 1.6, 2.6, 0x7a3a2c);
  P(33, 14, 3.2, 2.15, 1, 'metal', 0x5f7168, HD); P(33, 14.52, 2.6, .5, .04, 'glow', 0xffa030, { ...G, y: 1.15 }); P(36.8, 18.4, 1.2, 2.15, 3, 'metal', 0x5f7168, HD); P(36.18, 18.4, .04, .5, 2.4, 'glow', 0x50e0a0, { ...G, y: 1.15 }); P(32.4, 19.6, 2, 1.1, 1.1, 'metal', 0x4a5a52); crate(39.2, 22.8, 1); pipe(33, 14, 33, 23.7, 2.6, 0x3a3a38, .16); pipe(28.5, 19, 39.6, 19, 2.7, 0x3a3a38, .16); desk(29, 23.2, 2, 0x4a5058);
  // ---- south wing, link and annex
  const bed = (x, z, r, c = 0xdfe6e4) => { const [a, b] = r4(r, .95, 2); P(x, z, a, .5, b, 'fabric', c); const [dx, dz] = off(r, -.72), [e, f] = r4(r, .62, .36); P(x + dx, z + dz, e, .12, f, 'fabric', 0xf2efe6, { ...N, y: .5 }); const [hx, hz] = off(r, -1), [g, h] = r4(r, .95, .05); P(x + hx, z + hz, g, 1, h, 'metal', 0x9aa4a6, N); };
  const coil = (x, z, s = .9, c = 0xb59a6c, n = 2) => { for (let i = 0; i < n; i++) P(x, z, s - i * .14, .26, s - i * .14, 'fabric', i % 2 ? c - 0x141210 : c, { y: i * .26, ...(i ? N : {}) }); P(x, z, s * .34, .02, s * .34, 'fabric', 0x2a241c, { ...N, y: n * .26 }); };
  const pillar = (x, z, y = .45, c = 0x9a968a) => P(x, z, y, 3, y, 'conc', c, HD);
  // basement: laundry, skittle alley, chain locker, tunnels
  cl = 0; for (const z of [33.3, 34.2, 35.1]) { P(.55, z, .8, .95, .8, 'metal', 0xcdd5d4, HD); P(.97, z, .03, .42, .42, 'metal', 0x26343c, { ...N, y: .3 }); P(.97, z - .2, .03, .06, .2, 'glow', 0x60e0b0, { ...G, y: .82 }); } for (const x of [8.7, 9.65, 10.6]) { P(x, 39.4, .88, 1.9, .85, 'metal', 0xb9c2c0, HD); P(x, 38.96, .5, .5, .03, 'metal', 0x22303a, { ...N, y: .95 }); }
  table(6.4, 34.4, 2.4, 1, 0xc9b58c); P(5.9, 34.4, .5, .26, .42, 'fabric', 0xe8e6de, { ...N, y: .76 }); P(7, 34.5, .5, .18, .42, 'fabric', 0x9fb8c0, { ...N, y: .76 }); P(3.2, 39, 1, .85, .7, 'fabric', 0xd8d2c0); P(9.2, 36.6, 1, .85, .7, 'fabric', 0x7a9aa0); shelf(.42, 38.3, 1, 2.2, 0x6a6f66); pipe(.3, 32.3, .3, 39.7, 2.4, 0x9aa0a0, .16); pipe(.3, 32.35, 11.7, 32.35, 2.5, 0x9aa0a0, .16);
  P(11.5, 31.3, .6, 1.2, .8, 'metal', 0x6d7276, HD); crate(20.4, 28.65, .9); pipe(12.3, 28.4, 27.7, 28.4, 2.7, 0x7d8488); pipe(12.3, 28.7, 27.7, 28.7, 2.7, 0x8a4a34, .09); drum(27.4, 30.5);
  for (const z of [37.4, 38.9]) { P(20.4, z, 11.4, .05, 1.05, 'wood', 0xcfa468, N); for (const q of [-.6, .6]) P(20.4, z + q, 11.4, .08, .1, 'wood', 0x3a2a20, N); for (let i = 0; i < 6; i++) P(25.6 + (i > 2 ? .5 : i ? .25 : 0) * 1, z + [0, -.12, .12, -.25, 0, .25][i], .09, .32, .09, 'tile', 0xf2eee2, { ...N, y: .05 }); } P(27.3, 38.1, .3, 1.25, 3, 'fabric', 0x3a2620); P(12.95, 38.1, .5, .62, .6, 'metal', 0x4a5052); for (const q of [-.12, .12]) P(12.95 + q, 38.1, .2, .2, .2, 'metal', q > 0 ? 0x7a2a2a : 0x2a4a6a, { ...N, y: .62 });
  P(19.6, 33.5, 3.4, 1.08, .7, 'wood', 0x5c3d2c); P(19.6, 33.5, 3.5, .05, .84, 'wood', 0x8a5f3c, { ...N, y: 1.08 }); shelf(19.6, 31.42, 0, 3, 0x5c3d2c); for (const x of [18.6, 19.6, 20.6]) P(x, 34.4, .32, .72, .32, 'wood', 0x7a4632, N); pillar(16, 35.6); pillar(24, 35.6); sofa(23, 32.1, 0, 0x6a3a30, 2); lamp(12.6, 31.7);
  drum(34.7, 27.5); drum(35.4, 27.5, 0xa8522f); crate(39.2, 24.9, 1); pipe(28.3, 24.5, 39.7, 24.5, 2.7, 0x3a3a38, .18); pipe(28.3, 24.9, 39.7, 24.9, 2.7, 0x8a4a34, .1); crate(39.2, 29, 1);
  P(32.8, 36.6, 2, 1.12, 2, 'metal', 0x6a4a34, HD); P(32.8, 36.6, 1.5, .16, 1.5, 'metal', 0x4a3a2c, { ...N, y: 1.12 }); P(34.9, 39.3, .26, 1.8, .26, 'metal', 0x3a3f42, HD); P(34.9, 39.3, 1.4, .22, .26, 'metal', 0x3a3f42, { ...N, y: .15 }); P(34.9, 39.3, .8, .12, .2, 'metal', 0x3a3f42, { ...N, y: 1.5 }); shelf(29.8, 39.55, 0, 2.6, 0x55524a, 1); tank(39.1, 34.3, 1.2, 1.7, 1.2, 0x5d6b62); drum(39.4, 39.4); drum(38.7, 39.45, 0xa8522f); crate(28.75, 37.6, 1.1); crate(33.4, 33, 1);
  // ground: sick bay, chart room, projection room, arch, vehicle bay
  cl = 1; for (const x of [1.1, 6.1, 10.9]) bed(x, 38.85, 2); for (const x of [2.4, 7.3]) P(x, 39, .05, 1.75, 1.8, 'fabric', 0x9fc2b8); P(11.55, 33.5, .7, 1.95, 1.6, 'metal', 0xe2e8e6, HD); P(11.18, 33.5, .02, .3, .3, 'glow', 0xe04a3a, { ...G, y: 1.35 }); desk(5.8, 33, 0, 0xb8c0bc); P(.42, 34.4, .6, .9, 1.4, 'tile', 0xe8ecea); P(5.4, 36.1, .9, .85, .5, 'metal', 0xc8d0ce); P(5.4, 36.1, .5, .06, .3, 'fabric', 0xb8443a, { ...N, y: .85 }); plant(11.5, 31.4);
  sofa(15.2, 30.52, 2, 0x4a5a34, 1.8); P(24.8, 30.68, 1.4, .9, .46, 'wood', 0x6b4b34); lamp(27.4, 30.5);
  P(15.8, 35.3, 2.6, .95, 1.6, 'wood', 0x6b4b34); P(15.3, 35.3, 1.1, .015, 1, 'fabric', 0xd8d2b4, { ...N, y: .95 }); P(16.5, 35.2, .8, .015, .9, 'fabric', 0xb8ccd0, { ...N, y: .95 }); P(15.9, 35.8, .5, .02, .03, 'metal', 0xc8a040, { ...N, y: .97 }); shelf(12.42, 33.3, 1, 2.2); shelf(19.58, 37.8, 3, 2.6, 0x6b4b34); P(12.6, 39.3, .8, 1.05, 1, 'wood', 0x5c4632); lamp(12.6, 31.6);
  P(20.16, 37.6, .06, 1.5, 2.6, 'glow', 0x9fb4b0, { ...G, y: .9 }); for (const x of [23, 24.3]) for (let i = 0; i < 4; i++) chair(x, 36.4 + i * .75, 3, 0x7a2f34); P(26.7, 37.6, .5, 1.1, .5, 'metal', 0x2a2e30); P(26.6, 37.6, .5, .22, .3, 'metal', 0x16191c, { ...N, y: 1.1 }); P(27.5, 32.4, .7, 1.9, 1.4, 'metal', 0x3a4238, HD); table(23.8, 32.9, 1.8, .8, 0x4f3526); rug(23.8, 37.4, 3.6, 3.4, 0x4a2a3a);
  crate(30.6, 24.75, 1.1); crate(31.7, 24.7, .8, 0x7a5c38); drum(38.9, 27.5); drum(38.2, 27.55, 0xa8522f); P(33.7, 24.9, 1.8, .9, 1.1, 'wood', 0x7a5c38); P(33.7, 24.9, 1.5, .4, .8, 'fabric', 0x8f9a7a, { ...N, y: .9 });
  P(34.6, 35.4, 4.4, 1.05, 1.9, 'metal', 0x3f6f73, HD); P(35.2, 35.4, 3, .85, 1.76, 'metal', 0x3f6f73, { ...HD, y: 1.05 }); P(33.66, 35.4, .06, .5, 1.5, 'metal', 0x16202a, { ...N, y: 1.15 }); for (const x of [33.1, 36.1]) for (const q of [-.88, .88]) P(x, 35.4 + q, .66, .62, .2, 'metal', 0x16181a, { ...N, y: 0 }); P(28.55, 38.6, .8, .92, 2.4, 'wood', 0x7a5c38); P(28.55, 38.2, .4, .24, .3, 'metal', 0x9a3a28, { ...N, y: .92 }); drum(30.3, 39.4, 0x1f2223); drum(31, 39.45, 0x1f2223); P(39.45, 33.4, .8, 1.9, 1.2, 'metal', 0x6d7276, HD); shelf(39.55, 39, 1, 1.6, 0x55524a, 1); plant(39.4, 31.4);
  // lifeboat hall, rope store, harbour office
  P(50, 6, 2.3, 1.45, 5.4, 'wood', 0xc8502c, HD); P(50, 2.95, 1.5, 1.3, .7, 'wood', 0xc8502c, HD); P(50, 6, 2.36, .16, 5.46, 'wood', 0xf0ead8, { ...N, y: 1.1 }); P(50, 7.1, 1.6, .95, 2, 'wood', 0xe4ddca, { y: 1.45 }); P(50, 6.08, 1.3, .4, .04, 'metal', 0x16202a, { ...N, y: 1.8 }); for (const z of [4.2, 7.8]) for (const q of [-1.2, 1.2]) P(50 + q, z, .16, .6, .6, 'metal', 0x16181a, N);
  P(40.45, 6.3, .6, 1.95, 2.4, 'wood', 0x7a5a3c); for (let i = 0; i < 5; i++) P(40.78, 5.35 + i * .48, .12, .6, .38, 'fabric', i % 2 ? 0xe07a28 : 0xd8c030, { ...N, y: 1 }); P(43.4, 8.3, 1.2, 1, .9, 'metal', 0x4d6b45, HD); P(43.4, 8.3, .5, .5, 1.1, 'metal', 0x2a2e30, { ...N, y: .9 }); crate(54.9, 1.2, 1.1); crate(54.95, 2.3, .9, 0x7a5c38); drum(55.3, 9.8); drum(54.6, 9.85, 0xa8522f); P(42.6, .75, 2.2, .48, .6, 'wood', 0x7a5c38); pillar(45.4, 6.4, .4, 0xb8bcb8);
  coil(41.1, 15.2, 1, 0xb59a6c, 3); coil(42.2, 15.3, .8, 0xc8b080); coil(41, 12.1, .8, 0x9a8258, 3); shelf(45.7, 14.9, 3, 1.8, 0x6b4b34, 1); crate(45.9, 11.2, .9);
  desk(50.6, 14.3, 2, 0x6b4b34); desk(53.8, 14.3, 2, 0x6b4b34); shelf(49.4, 10.95, 0, 2.8, 0x5c3d2c); P(55.5, 11.5, .7, 1.95, 1.4, 'metal', 0x3f5a64, HD); P(46.85, 14.6, .5, 1.1, 1.2, 'wood', 0x5c3d2c); rug(51.8, 12.6, 4, 1.8, 0x34506a); lamp(47, 11);
  // upper: signal school, dark room, print room, warden's flat, link gallery
  cl = 2; P(11.88, 37.6, .05, 1.2, 2.8, 'wood', 0x1f3a30, { ...N, y: .9 }); P(10.7, 37.6, .8, .78, 1.6, 'wood', 0x6b4b34); for (const x of [2, 3.8, 5.6]) for (const z of [37.2, 38.9]) { P(x, z, .7, .74, 1.1, 'wood', 0x9a7a50); chair(x - .62, z, 1, 0x7a4632); } shelf(6, 32.42, 0, 3); P(.45, 32.6, .6, 1.2, .9, 'wood', 0x5c4632); plant(11.4, 31.4);
  sofa(21.4, 30.52, 2, 0x34506a, 1.8); P(16, 30.68, 1.2, .95, .46, 'wood', 0x6b4b34); plant(12.6, 30.5);
  P(12.55, 37.9, .7, .9, 3, 'metal', 0x8a9090, HD); for (const [z, c] of [[37, 0xa02820], [37.9, 0x30606a], [38.8, 0xa02820]]) P(12.55, z, .5, .05, .6, 'glow', c, { ...G, y: .9 }); P(16.6, 34.2, 2.4, .92, 1, 'wood', 0x3a2c28); P(16.2, 34.2, .8, .05, .6, 'glow', 0x8a2018, { ...G, y: .92 }); P(17.2, 34.2, .4, .6, .4, 'metal', 0x16191c, { ...N, y: .92 }); P(19.5, 33.4, .6, 1.5, 1.2, 'metal', 0x23272a, HD); P(15.4, 39, .06, 2.1, 1.7, 'fabric', 0x2a1c20); shelf(19.58, 39.1, 3, 1.4, 0x3a2c28); pipe(12.6, 36, 19.4, 36, 2.6, 0x2a2224, .04); for (let i = 0; i < 6; i++) P(13.6 + i, 36, .3, .42, .01, 'fabric', 0xcfc8ba, { ...N, y: 2.16 });
  P(24, 35.3, 2.6, 1.3, 1.4, 'metal', 0x3f5a50, HD); P(24, 35.3, 1.8, .3, 1.1, 'metal', 0x23282a, { ...N, y: 1.3 }); P(22.6, 35.3, .5, .9, 1.1, 'fabric', 0xe8e2d0, N); P(20.7, 39, 1.1, 1.15, 1.2, 'metal', 0x767c7a, HD); P(27.4, 32.3, .8, 1.15, 1.1, 'fabric', 0xe8e2d0); P(27.4, 33.3, .8, .7, .8, 'fabric', 0xd0cab8); desk(27.2, 37.4, 3, 0x7a5538); shelf(20.42, 32.6, 1, 2, 0x5c3d2c);
  sofa(29, 38, 1, 0x4a5a34, 2); P(30.7, 38, .7, .42, 1.2, 'wood', 0x3f2d22); P(33.75, 38, .3, .5, 1.6, 'wood', 0x3f2d22); P(33.72, 38, .06, .7, 1.3, 'glow', 0x4a8a9a, { ...G, y: .6 }); P(33.6, 32.5, 3.2, .95, .62, 'wood', 0xb8b0a0); P(33.2, 32.5, .7, .04, .5, 'metal', 0x222222, { ...N, y: .95 }); P(35.8, 32.52, .8, 1.95, .7, 'metal', 0xd0d6d6, HD); P(38.5, 38.7, 1.8, .5, 2.2, 'fabric', 0x8a4a34); P(38.5, 39.5, 1.5, .14, .4, 'fabric', 0xf2efe6, { ...N, y: .5 }); P(34.6, 39.3, .9, 2, 1.1, 'wood', 0x5c3d2c, HD); rug(31, 38, 3, 2.4, 0x7a3a2c); lamp(28.6, 32.6); plant(39.4, 32.6);
  for (const x of [34.4, 37.2]) { P(x, 27.45, 1.7, .95, .7, 'wood', 0x5c4632); P(x, 27.45, 1.5, .3, .5, 'metal', 0x9fc0c0, { ...N, y: .95 }); P(x, 27.45, .5, .14, .3, 'metal', 0xc8a040, { ...N, y: .97 }); } plant(39.4, 31.4); lamp(28.6, 31.4);
  // terrace over the annex
  P(52.4, 4.2, 2.4, 1.15, 1.8, 'metal', 0x8a908e, HD); P(43.6, 8.4, 1.2, 1.1, 1.2, 'conc', 0x8a908e, HD); P(48.6, 11.6, 3, 1.05, .8, 'conc', 0x8a908e, HD); P(54, 12.6, 1.4, 1.1, 1.4, 'metal', 0x767c7a, HD); P(42.2, 13.6, .9, 1.1, 1.4, 'metal', 0x6d7276, HD); P(46.6, 5.8, .16, 2.2, .16, 'metal', 0xc8ccca); P(46.6, 6.1, 1.6, 1.6, .14, 'metal', 0xd8dcd8, { ...N, y: 1.5 });
  // tower: decommissioned lamp
  cl = 3; P(6, 23.6, 1.3, .7, 1.3, 'metal', 0x4a4f52, HD); P(6, 23.6, .8, 1.2, .8, 'glow', 0xffd070, { ...G, y: .7 }); P(6, 23.6, 1, .1, 1, 'metal', 0x3a3f42, { ...N, y: 1.9 }); crate(10.8, 26.9, .9); shelf(11.55, 21.6, 1, 1.6, 0x7a5a3c, 1); chair(9.6, 25.4, 0);
  // roofs
  cl = 3; P(6, 6, 2.4, 1.3, 1.8, 'metal', 0x8a908e, HD); P(20, 5, 3, 1.1, 1.8, 'metal', 0x8a908e, HD); P(34, 19, 2, 1.3, 2, 'metal', 0x8a908e, HD); P(34, 8, 1.4, 1, 1.4, 'metal', 0x767c7a, HD); P(8, 34, 2.4, 1.3, 1.8, 'metal', 0x8a908e, HD); P(20, 35.4, 3, 1.1, 1.8, 'metal', 0x8a908e, HD); P(32, 34, 1.8, 1.3, 2.2, 'metal', 0x8a908e, HD); P(27, 37.6, 1, 2, 1, 'brick', 0xb0a08c, HD); P(2.4, 15.6, 1, 2, 1, 'brick', 0xb0a08c, HD);
  for (const [x, z] of [[16, 10], [36, 9.5], [14.4, 31.6]]) { P(x, z, .16, 2.4, .16, 'metal', 0xc8ccca); P(x, z + .3, 1.8, 1.8, .14, 'metal', 0xd8dcd8, { ...N, y: 1.7 }); P(x, z + .55, .08, .08, .5, 'metal', 0x333638, { ...N, y: 2.55 }); }
  // grounds: cover on every approach, none of it closer than a sprint to a spawn
  cl = 1; const box20 = (x, z, r, c) => { const [a, b] = r4(r, 2.4, 6); P(x, z, a, 2.5, b, 'metal', c, HD); for (let i = 0; i < 6; i++) { const [dx, dz] = off(r, -2.5 + i), [e, f] = r4(r, 2.46, .12); P(x + dx, z + dz, e, 2.36, f, 'metal', c - 0x101010, { ...N, y: .07 }); } };
  const block = (x, z, r, l = 3, h = 1.15) => { const [a, b] = r4(r, l, .7); P(x, z, a, h, b, 'conc', 0x8a908e, HD); };
  box20(-9, 3, 0, 0x3f6f73); block(-5, 10, 1); P(-6, 25.4, 2, 1.3, 1.4, 'wood', 0x7a5c38); block(-6.4, 32.4, 1, 3.2); P(-13.4, 30, 2.4, 1.5, 2.4, 'wood', 0x6b4e30); P(-4.6, 38.6, 1.4, 1.3, 1.4, 'wood', 0x7a5c38); P(-12, 21.6, 1.6, 1.3, 1.6, 'metal', 0x6d7276, HD);
  P(24, -7, 3, 1.2, 1.2, 'wood', 0x7a5c38); P(8, -8, 1.6, 1.4, 1.6, 'wood', 0x7a5c38); box20(35, -8.6, 0, 0x5b6a66); block(30, -4.6, 0); block(2, -5.4, 0); block(42.6, -5.6, 1); P(53, -3.6, 1.6, .9, 3.4, 'wood', 0x2f5a72, HD); P(53, -3.6, 1.64, .1, 3.44, 'wood', 0xe4ddca, { ...N, y: .72 }); P(56, -9, 2.4, 1.4, 1.4, 'wood', 0x7a5c38);
  P(63, 5, 2.2, 1.2, 4.8, 'metal', 0xc4b58c, HD); P(63, 4.2, 2, .8, 2.4, 'metal', 0x2a2f33, { ...HD, y: 1.2 }); block(60.4, 12.4, 1); box20(69, 10, 1, 0xb0572f);
  box20(51, 34, 0, 0x3a6a5c); box20(59.5, 20.6, 1, 0xb0572f); P(49.6, 25, 2.3, 1.1, 5.4, 'metal', 0x6b5a40, HD); P(49.6, 23.2, 2.1, 1.1, 1.7, 'metal', 0x6b5a40, { ...HD, y: 1.1 }); P(49.6, 22.4, 1.9, .5, .05, 'metal', 0x16202a, { ...N, y: 1.4 }); for (const z of [23.2, 27]) for (const q of [-1.12, 1.12]) P(49.6 + q, z, .16, .8, .8, 'metal', 0x16181a, N); block(44.6, 22.4, 1, 3.4); crate(43.2, 32.6, 1.2); crate(43.3, 33.9, 1, 0x7a5c38); P(44.4, 37, 2, 1.7, 2, 'metal', 0x6d7276, HD); block(57, 29.6, 1); P(65, 33.6, 1.6, 1.4, 1.6, 'wood', 0x7a5c38); block(63, 38.6, 0, 4);
  P(6, 48.4, 2.4, 1.2, 1.2, 'wood', 0x7a5c38); block(31, 46.4, 0, 4); P(18, 47, 1.8, 1.2, 1.8, 'conc', 0x8a908e, HD); P(38, 47, 1.4, 1.3, 1.4, 'wood', 0x7a5c38); box20(-3, 50, 1, 0x5f6a4a); P(12.6, 53, 2, 1.3, 1.2, 'wood', 0x6b4e30); block(26.4, 51, 1); P(47, 46, 3.2, 1.2, 1.4, 'wood', 0x7a5c38);
  P(21.6, 23.6, 3.2, .75, 2.4, 'conc', 0x9a968a, HD); for (let i = 0; i < 9; i++) P(20.4 + (i % 5) * .6, 23 + (i % 3) * .55, .16, .5 + (i % 4) * .22, .16, 'fabric', i % 2 ? 0x4b7040 : 0x6b8a4c, { ...N, y: .75 }); P(15.2, 25.4, 2, .45, .6, 'wood', 0x7a5c38); P(13.1, 21, 1.2, 1.1, 1.2, 'wood', 0x7a5c38); P(24.4, 25.6, 1.2, 1.1, 1, 'wood', 0x7a5c38); block(17, 23.4, 1, 2.2, 1.05);
  for (const [x, z] of [[-10.4, 15.6], [-6.4, 15.6], [-10.4, 19.6], [-6.4, 19.6]]) P(x, z, .5, 9, .5, 'metal', 0xc8452f, HD);
  for (const r of ROOMS) { const nx = Math.max(1, Math.round((r.x1 - r.x0) / 7)), nz = r.z1 - r.z0 > 8.5 ? 2 : 1; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) lights.push({ lv: r.lv, x: r.x0 + (r.x1 - r.x0) * (i + .5) / nx, z: r.hall && !r.open ? r.z0 + 1.2 : r.z0 + (r.z1 - r.z0) * (j + .5) / nz, c: r.light, i: r.li, d: r.deep }); }
  for (const [n, x, y, z, yaw] of [['Reception', 12.4, 2.6, .5, -2.4], ['Main Corridor', 27.6, 2.6, 8.5, 1.8], ['Upper Corridor', 12.5, 5.8, 8.5, -1.8], ['Lower Corridor', 27.6, -.6, 8.5, 1.8], ['Lifeboat Hall', 40.4, 2.6, .5, -2.4], ['South Corridor', 12.5, 2.6, 28.5, -1.8], ['South Gallery', 27.6, 5.8, 28.5, 1.8], ['Skittle Alley', 27.6, -.6, 31.5, 2.4], ['Courtyard', 12.5, 5.6, 27.5, -.7], ['Loading Yard', 40.5, 5, 30.6, -1.7]]) cams.push({ n, x, y, z, yaw });
  // things a stray round can set off: extinguishers throw a thick cloud, gas bottles hiss and then go
  const prop = (k, lv, x, z, dx, dz) => props.push({ k, x, y: LV[lv] + (k === 'gas' ? 0 : .95), z, n: [dx, 0, dz] });
  for (const q of [[1, 6.4, 8.12, 0, 1], [1, 27.86, 12.6, -1, 0], [1, 39.86, 8.3, -1, 0], [1, 12.14, 31.7, 1, 0], [1, 30.6, 31.86, 0, -1], [0, 12.14, 8.3, 1, 0], [0, 17.4, 30.86, 0, -1], [2, 11.86, 8.4, -1, 0], [2, 27.86, 10.7, -1, 0], [2, 12.14, 28.4, 1, 0], [2, 28.14, 31.7, 1, 0], [1, 55.8, 7.4, -1, 0]]) prop('ext', ...q);
  for (const q of [[1, 11.4, 25.4, -1, 0], [1, 28.6, 14.8, 1, 0], [1, 28.5, 33, 1, 0], [1, 27.5, 14.6, -1, 0], [0, 11.5, 6.4, -1, 0], [0, 39.4, 13, -1, 0], [0, 28.6, 33, 1, 0], [1, 41, 1.6, 1, 0]]) prop('gas', ...q);
  return { boxes: boxes.filter(b => b.x1 - b.x0 > .001 && b.y1 - b.y0 > .001 && b.z1 - b.z0 > .001), panels, openings, lights, cams, signs, props };
}
