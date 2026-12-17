// Mog City story runner: STREET DRESS (Goonstown, the Mayor cut, 16 Dec 2026): what hangs on the walls cities/sf/js/street-front.js
// paints, and the light its shops throw. A street drawn on flat walls has a flat edge: here, round the player, go the things that
// break it. Awnings over the shops (their own names on them), the boxes the shutters roll into, lamps over the boards, air
// conditioners in the windows, drainpipes, fire escapes on the taller fronts, cables from one side of the street to the other,
// a few with bulbs on them. Nothing on the pavement: all of it is over a head's height or hard against the wall.
//   Every piece is put from the exact wall it hangs on (wallIndex: the same boxes, bays and shops the shader draws), by the
// same table of choices (StreetFront.code), so an awning is never over a shut shop's shutter box or a lamp beside its board.
// One material for all of it and a handful of instanced pools, filled again as he goes; compiled behind the cover.
//   An open shop's light, a string of bulbs' and a lamp's over a door go into the street's own light (street-light.js add).
//   createDress(W) -> { set({ on }), walls(x, z, r), stats(), stop() } | null
//     on false: the pieces and their light put away, live, for a machine that can't keep up (the painted walls stay: they cost
//     no more than the old ones; under ?fronts=both the old ones come back, to measure the two)
import * as THREE from 'three/webgpu';
import { paintSteps, wallSteps } from './street-art.js';

// ---------------------------------------------------------------- the city's own walls, as the facades' shader has them
// Every building is a set of boxes in instanced batches (buildings.js, tsl-materials.js createFacadeBoxes), each box with its
// size and seed, the kind of each of its four walls and the ground it stands on: so the exact wall, its left end as the street
// reads it, its storeys and its window bays are known here without asking the collision for them.
const CELL = 60;
const SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
/** near(x, z, r, kinds) -> walls: { kind (0 shop, 1 house front, 2 yard), face, seed, tone, w, h, top, datum, pier, style, x, z (its
 *  middle), at(s, out) -> { x, z, nx, nz, rx, rz } the point s m from its left end and out m off it } */
export function wallIndex(scene, F) {
  const cells = new Map(), put = (x, z, B) => { const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; (cells.get(k) || cells.set(k, []).get(k)).push(B); }; let n = 0, outline = null;
  const root = scene.getObjectByName('ManhattanCityBlocks'); if (!root) return null;
  for (const o of root.children) { const style = o.material?.userData?.front; if (!style) continue; if (!o.isInstancedMesh) { outline = style; continue; } const A = o.geometry.attributes; if (!A.faces) continue; const e = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { put(e[i * 16 + 12], e[i * 16 + 14], { o, i, A, style }); n++; } }
  // a box's walls that stand on the street, worked out the first time they are asked for
  const wallsOf = (B) => {
    if (B.walls) return B.walls; const { o, i, A, style } = B, e = o.instanceMatrix.array, m = i * 16, w = A.box.array[i * 4], h = A.box.array[i * 4 + 1], d = A.box.array[i * 4 + 2], q = A.box.array[i * 4 + 3], cs = e[m] / w, sn = -e[m + 2] / w, x = e[m + 12], y = e[m + 13], z = e[m + 14], datum = A.boxBase.array[i * 4] + A.boxBase.array[i * 4 + 1], H = A.boxBase.array[i * 4 + 2] || style.floorH, out = [];
    // (a box the story has folded away for a set of its own, runner.js, has no walls while it is; asked again later)
    const there = () => Math.abs(e[m + 5]) > 0.01; if (!there()) return out;
    if (y - h / 2 < datum + 1) SIDES.forEach(([lx, lz], face) => { const kind = A.faces.array[i * 4 + face]; if (kind > 2) return; const L = lx ? d : w, half = (lx ? w : d) / 2, nx = lx * cs + lz * sn, nz = -lx * sn + lz * cs, rx = nz, rz = -nx, cx = x + nx * half, cz = z + nz * half;
      out.push({ kind, face, seed: Math.floor(q), tone: (q - Math.floor(q) - 0.1) / 0.8, w: L, h: H, top: y + h / 2, datum, pier: style.pier, style, x: cx, z: cz, there, at: (s, off = 0) => ({ x: cx + rx * (s - L / 2) + nx * off, z: cz + rz * (s - L / 2) + nz * off, nx, nz, rx, rz }) }); });
    return (B.walls = out);
  };
  for (const O of F?.outlines || []) for (const R of O.runs) { const at = (s, off = 0) => { let p = R.parts[0]; for (const q of R.parts) if (s >= q.at) p = q; const t = s - p.at; return { x: p.x + p.rx * t + p.nx * off, z: p.z + p.rz * t + p.nz * off, nx: p.nx, nz: p.nz, rx: p.rx, rz: p.rz }; }, c = at(R.len / 2); put(c.x, c.z, { walls: [{ kind: R.kind, face: 0, seed: R.seed, tone: O.tone, w: R.len, h: outline?.floorH || 3.7, top: O.top, datum: O.base, pier: outline?.pier ?? 1.2, style: outline, x: c.x, z: c.z, bent: R.parts.length > 1, odd: true, at }] }); }
  const near = (x, z, r, kinds = [0]) => { const out = [], c = Math.ceil((r + 40) / CELL), a0 = Math.floor(x / CELL), b0 = Math.floor(z / CELL); for (let a = -c; a <= c; a++) for (let b = -c; b <= c; b++) for (const B of cells.get(`${a0 + a},${b0 + b}`) || []) for (const w of wallsOf(B)) if (kinds.includes(w.kind) && Math.hypot(w.x - x, w.z - z) < r) out.push(w); return out; };
  // the boxes round a cell, flat: their middle, half sizes, turn, foot and head (two cells out: a downtown block's box is that big)
  const flats = new Map(), around = (x, z) => { const a0 = Math.floor(x / CELL), b0 = Math.floor(z / CELL), k = `${a0},${b0}`; let l = flats.get(k); if (l) return l; l = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const B of cells.get(`${a0 + a},${b0 + b}`) || []) { if (!B.o) continue; const e = B.o.instanceMatrix.array, m = B.i * 16, w = B.A.box.array[B.i * 4], h = e[m + 5], d = B.A.box.array[B.i * 4 + 2]; if (h > 0.01) l.push([e[m + 12], e[m + 14], w / 2, d / 2, e[m] / w, -e[m + 2] / w, e[m + 13] - h / 2, e[m + 13] + h / 2]); } flats.set(k, l); if (flats.size > 80) flats.delete(flats.keys().next().value); return l; };
  const inside = (b, x, z, r, rd = r) => { const dx = x - b[0], dz = z - b[1]; return Math.abs(dx * b[4] - dz * b[5]) < b[2] + r && Math.abs(dx * b[5] + dz * b[4]) < b[3] + rd; };
  // does anything stand out of the wall at (x, z) between these heights (a bay window); how far is the wall over the street, m, or 0
  const blocked = (x, z, y0, y1, r) => around(x, z).some((b) => b[7] > y0 + 0.3 && b[6] < y1 && inside(b, x, z, r, 0.02));
  const across = (p, y) => { const l = around(p.x + p.nx * 15, p.z + p.nz * 15).filter((b) => b[7] > y + 0.3 && b[6] < y - 0.3 && Math.hypot(b[0] - p.x, b[1] - p.z) < 34 + Math.hypot(b[2], b[3])); const at = (d) => l.some((b) => inside(b, p.x + p.nx * d, p.z + p.nz * d, 0)); for (let d = 2; d < 34; d += 0.5) if (at(d)) { for (let k = 0; k < 5 && at(d - 0.1); k++) d -= 0.1; return d > 9 ? d : 0; } return 0; };
  return { near, blocked, across, boxes: n };
}

// ---------------------------------------------------------------- the pieces, in metres. A vertex's part: across, down, what it is, its shade
const IRON = 0, CLOTH = 1, VALANCE = 2, UNDER = 3, LAMP = 4, GRILLE = 5, BOX = 6, WIRE = 7;
class Piece {
  constructor() { this.p = []; this.n = []; this.t = []; this.i = []; }
  quad(a, b, c, d, code, uv = [0, 0, 1, 0, 1, 1, 0, 1], shade = 1) { const k = this.p.length / 3, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; [a, b, c, d].forEach((q, j) => { this.p.push(...q); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.t.push(uv[j * 2], uv[j * 2 + 1], code, shade); }); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this; }
  // (a face seen from both sides)
  leaf(a, b, c, d, code, back = code, uv) { this.quad(a, b, c, d, code, uv); const q = uv || [0, 0, 1, 0, 1, 1, 0, 1]; return this.quad(b, a, d, c, back, [q[2], q[3], q[0], q[1], q[6], q[7], q[4], q[5]]); }
  box(x0, y0, z0, x1, y1, z1, code, front = code, shade = 1) { const U = [0, 1, 1, 1, 1, 0, 0, 0]; this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], front, U, shade); this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], code, U, shade); this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], code, U, shade); this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], code, U, shade); return this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], code, U, shade * 0.5); }
  // (a bar from p to q, its four long faces)
  bar(p, q, r, code = IRON, shade = 1) { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = Math.abs(d[1]) / l > 0.9 ? [1, 0, 0] : [0, 1, 0], x = cross(d, w), a = unit(x, r), b = unit(cross(d, x), r), at = (o, s, t) => [o[0] + a[0] * s + b[0] * t, o[1] + a[1] * s + b[1] * t, o[2] + a[2] * s + b[2] * t]; for (const [s, t, s1, t1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) this.quad(at(p, s, t), at(p, s1, t1), at(q, s1, t1), at(q, s, t), code, [0, 0, 1, 0, 1, 1, 0, 1], shade); return this; }
}
// several pieces as one geometry, one draw for all of them: each vertex carries its piece's number (twice it, over its shade), each
// instance says which it is, and the others' corners fall together out of sight
function kit(pieces) {
  const p = [], n = [], t = [], ix = []; pieces.forEach((q, k) => { const at = p.length / 3; for (const v of q.p) p.push(v); for (const v of q.n) n.push(v); q.t.forEach((v, i) => t.push(i % 4 === 3 ? v + k * 2 : v)); for (const v of q.i) ix.push(v + at); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(t, 4)); g.setIndex(ix); return g;
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v, r = 1) => { const l = Math.hypot(...v) || 1; return v.map((x) => (x / l) * r); };

const DROP = 0.86; // an awning's whole fall, its top to the points of its valance
function awningPiece(round) {
  const P = new Piece(), prof = round ? Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI / 2; return [-0.6 * (1 - Math.cos(a)), 0.03 + 0.92 * Math.sin(a)]; }) : [[0, 0.03], [-0.56, 1.06]], n = prof.length - 1, [fy, fz] = prof[n], N = 12;
  for (let i = 0; i < n; i++) { const [y0, z0] = prof[i], [y1, z1] = prof[i + 1], v0 = i / n, v1 = (i + 1) / n; P.leaf([-0.5, y1, z1], [0.5, y1, z1], [0.5, y0, z0], [-0.5, y0, z0], CLOTH, UNDER, [0, v1, 1, v1, 1, v0, 0, v0]); for (const x of [-0.5, 0.5]) P.leaf([x, y1, z1], [x, y1, 0.03], [x, y0, 0.03], [x, y0, z0], CLOTH, CLOTH, [v1, 0.9, 0, 0.9, 0, 0.2, v0, 0.2]); }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = (i + k / 4) / N, b = (i + (k + 1) / 4) / N, d = (t) => (round ? 0 : Math.sqrt(Math.max(0, 1 - (2 * ((t * N) % 1.00001) - 1) ** 2)) * 0.08), ya = fy - 0.2 - d(k / 4 / N), yb = fy - 0.2 - (k === 3 ? 0 : d((k + 1) / 4 / N)); P.leaf([a - 0.5, ya, fz + 0.004], [b - 0.5, yb, fz + 0.004], [b - 0.5, fy, fz], [a - 0.5, fy, fz], VALANCE, UNDER, [a, (fy - ya) / 0.28, b, (fy - yb) / 0.28, b, 0, a, 0]); }
  return P;
}
function escapePiece() {
  // (one storey of a fire escape, 3.2 m long: its grating, its rail and bars, the brackets under it, the stair to the next, 3.4 m up)
  const P = new Piece(), X = 1.6, D = 0.92, R = 0.92;
  P.bar([-X, 0, D], [X, 0, D], 0.03).bar([-X, 0, 0.04], [X, 0, 0.04], 0.03); for (const x of [-X, X]) P.bar([x, 0, 0], [x, 0, D], 0.03).bar([x, R, 0], [x, R, D], 0.018).bar([x, R * 0.5, 0], [x, R * 0.5, D], 0.01).bar([x, 0, D], [x, R, D], 0.02);
  for (let i = 0; i < 8; i++) { const z = 0.08 + i * 0.108; P.leaf([-X, 0.01, z], [X, 0.01, z], [X, 0.01, z + 0.05], [-X, 0.01, z + 0.05], IRON); }
  P.bar([-X, R, D], [X, R, D], 0.02).bar([-X, R * 0.5, D], [X, R * 0.5, D], 0.01); for (let i = 1; i < 16; i++) { const x = -X + (i * 2 * X) / 16; P.bar([x, 0, D], [x, R, D], 0.008); } for (let i = 1; i < 4; i++) for (const x of [-X, X]) P.bar([x, 0, (i * D) / 4], [x, R, (i * D) / 4], 0.008);
  for (const x of [-X * 0.8, X * 0.8]) P.bar([x, -0.62, 0.02], [x, -0.02, D * 0.9], 0.02);
  for (const z of [0.3, 0.72]) P.bar([-1.2, 0, z], [0.95, 3.4, z], 0.022); for (let i = 1; i < 12; i++) { const t = i / 12, x = -1.2 + 2.15 * t, y = 3.4 * t; P.leaf([x - 0.07, y, 0.3], [x + 0.07, y, 0.3], [x + 0.07, y, 0.72], [x - 0.07, y, 0.72], IRON); }
  return P;
}
function lampPiece() { const P = new Piece(); P.bar([0, 0, 0], [0, 0.2, 0.1], 0.014).bar([0, 0.2, 0.1], [0, 0.22, 0.4], 0.014).bar([0, 0.22, 0.4], [0, 0.12, 0.48], 0.014); const n = 8, at = (i, r, y) => [Math.cos((i / n) * 2 * Math.PI) * r, y, 0.48 + Math.sin((i / n) * 2 * Math.PI) * r]; for (let i = 0; i < n; i++) { P.leaf(at(i + 1, 0.15, 0), at(i, 0.15, 0), at(i, 0.04, 0.13), at(i + 1, 0.04, 0.13), BOX, UNDER); P.quad(at(i, 0.06, 0.02), at(i + 1, 0.06, 0.02), at(i + 1, 0.001, -0.02), at(i, 0.001, -0.02), LAMP); } return P; }
function acPiece() { const P = new Piece(); P.box(-0.33, 0, -0.1, 0.33, 0.42, 0.36, BOX, GRILLE); for (const x of [-0.24, 0.24]) P.bar([x, -0.26, 0], [x, -0.02, 0.28], 0.014); return P; }
function shutterBoxPiece() { const P = new Piece(), z = 0.3; P.quad([-0.5, -0.34, z], [0.5, -0.34, z], [0.5, -0.08, z], [-0.5, -0.08, z], BOX, [0, 1, 1, 1, 1, 0.2, 0, 0.2]); P.quad([-0.5, -0.08, z], [0.5, -0.08, z], [0.5, 0, z - 0.1], [-0.5, 0, z - 0.1], BOX, [0, 0.2, 1, 0.2, 1, 0, 0, 0]); P.quad([-0.5, 0, z - 0.1], [0.5, 0, z - 0.1], [0.5, 0, 0], [-0.5, 0, 0], BOX); P.quad([-0.5, -0.34, 0], [0.5, -0.34, 0], [0.5, -0.34, z], [-0.5, -0.34, z], UNDER); for (const s of [-1, 1]) { const x = s * 0.5, q = [[x, -0.34, s > 0 ? z : 0], [x, -0.34, s > 0 ? 0 : z], [x, 0, s > 0 ? 0 : z - 0.1], [x, 0, s > 0 ? z - 0.1 : 0]]; P.quad(...q, BOX); } return P; }
function tubePiece(n, r, code) { const P = new Piece(), at = (i, y) => [Math.cos((i / n) * 2 * Math.PI) * r, y, Math.sin((i / n) * 2 * Math.PI) * r]; for (let i = 0; i < n; i++) P.quad(at(i + 1, 0), at(i, 0), at(i, 1), at(i + 1, 1), code, [0, 1, 1, 1, 1, 0, 0, 0]); return P; }
function cablePiece() { const P = new Piece(), n = 14, y = (t) => -(1 - (2 * t - 1) ** 2); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, p = [a - 0.5, y(a)], q = [b - 0.5, y(b)]; for (let k = 0; k < 3; k++) { const c = (j, r = 0.011) => [Math.cos((j / 3) * 2 * Math.PI) * r, Math.sin((j / 3) * 2 * Math.PI) * r], [y0, z0] = c(k), [y1, z1] = c(k + 1); P.quad([p[0], p[1] + y0, z0], [q[0], q[1] + y0, z0], [q[0], q[1] + y1, z1], [p[0], p[1] + y1, z1], WIRE); } } return P; }
function bulbPiece() { const P = new Piece(), n = 7, ring = [[0.016, 0.02], [0.03, -0.005], [0.05, -0.05], [0.044, -0.085], [0.001, -0.11]], at = (i, [r, y]) => [Math.cos((i / n) * 2 * Math.PI) * r, y, Math.sin((i / n) * 2 * Math.PI) * r]; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) P.quad(at(i + 1, ring[k + 1]), at(i, ring[k + 1]), at(i, ring[k]), at(i + 1, ring[k]), k ? LAMP : IRON); return P; }

// one material for all of it. Per piece: aDress = its width (m), the name on it (or -1), twice which piece of its kit it is and one more
// for stripes, its luck; aTint = its colour, how lit it is
function dressMaterial(N) {
  const { Fn, If, attribute, varying, vec2, vec3, vec4, float, mix, max, min, clamp, smoothstep, step, abs, floor, fract, mod, select, length, positionLocal, normalLocal, cameraPosition, positionWorld, fwidth, sin } = N.TSL, F = N.StreetFront;
  const m = new THREE.MeshStandardNodeMaterial({ roughness: 0.7, metalness: 0 }); m.name = 'StreetDress';
  const part = attribute('aPart', 'vec4'), own = attribute('aDress', 'vec4'), P = varying(vec4(part.xyz, mod(part.w, 2))), D = varying(vec4(own.xy, mod(own.z, 2), own.w)), C = varying(attribute('aTint', 'vec4')), glow = N.cityUniforms.uInteriorGlow, is = (k) => step(abs(P.z.sub(k)), 0.5);
  // (a cable is never thinner than most of a pixel, or it breaks into dots far off)
  m.positionNode = select(abs(floor(part.w.mul(0.5)).sub(floor(own.z.mul(0.5)))).lessThan(0.5), positionLocal.add(normalLocal.mul(max(length(positionLocal.sub(cameraPosition)).mul(0.00055).sub(0.011), 0)).mul(step(abs(part.z.sub(WIRE)), 0.5))), vec3(0, -9999, 0));
  const look = Fn(() => {
    const u = P.x, v = P.y, out = C.rgb.toVar(), x = u.sub(0.5).mul(D.x).toVar(), px = fwidth(x).toVar(), py = fwidth(v).toVar();
    const dirt = sin(x.mul(3.1).add(D.w.mul(50))).mul(sin(v.mul(5.3).add(x.mul(1.3)).add(D.w.mul(17)))).mul(0.5).add(0.5);
    If(is(CLOTH).add(is(VALANCE)).add(is(UNDER)).greaterThan(0.5), () => {
      // (stripes 0.28 m wide on some, folds between its ribs, what the street has left on it)
      const st = smoothstep(px.negate(), px, abs(fract(x.div(0.56)).sub(0.5)).mul(0.56).sub(0.14)), rib = float(1).sub(smoothstep(0.02, 0.07, abs(fract(x.div(1.4)).sub(0.5)).mul(1.4)).oneMinus().mul(0.25));
      out.assign(mix(out, vec3(0.5, 0.46, 0.38), st.mul(D.z).mul(float(1).sub(is(VALANCE).mul(step(0, D.y)))))); out.mulAssign(rib.mul(dirt.mul(0.3).add(0.72)).mul(mix(1, v.mul(0.35).add(0.75), is(CLOTH))));
      If(is(VALANCE).mul(step(0, D.y)).greaterThan(0.5), () => { const w = min(D.x.mul(0.9), 2.1), q = vec2(x.div(w).add(0.5), clamp(v.mul(1.12).sub(0.02), 0, 1)), n = D.y, a = F.atlas().sample(vec2(clamp(q.x, 0.004, 0.996), q.y.mul(0.94).add(0.03).add(mod(n, 4)).div(4))).depth(floor(n.div(4)).add(F.L.name + 0.5).toInt()).a.mul(step(abs(x), w.mul(0.5))); out.assign(mix(out, vec3(0.62, 0.56, 0.44), a.mul(0.9))); });
      out.mulAssign(mix(1, 0.6, is(UNDER)));
    }).ElseIf(is(GRILLE).greaterThan(0.5), () => {
      const in1 = step(0.07, u).mul(step(u, 0.7)).mul(step(0.12, v)).mul(step(v, 0.88)), sl = mix(float(0.45), smoothstep(0.2, 0.5, abs(fract(v.mul(13)).sub(0.5))), smoothstep(0.06, 0.02, py)); out.mulAssign(mix(dirt.mul(0.3).add(0.7), sl.mul(0.5).add(0.12), in1)); out.mulAssign(float(1).sub(step(0.76, u).mul(step(u, 0.93)).mul(step(0.18, v)).mul(step(v, 0.5)).mul(0.7)));
    }).ElseIf(is(BOX).greaterThan(0.5), () => { out.mulAssign(dirt.mul(0.35).add(0.62).mul(float(1).sub(smoothstep(0.55, 1, v).mul(0.4)))); });
    return out.mul(mix(1, P.w, is(IRON).add(is(BOX)).add(is(GRILLE))));
  })().toVar('dressColour');
  m.colorNode = look; m.roughnessNode = mix(mix(float(0.48), float(0.82), clamp(is(CLOTH).add(is(VALANCE)).add(is(UNDER)), 0, 1)), float(0.3), is(LAMP));
  // (a lamp; the shop's own light on the underside of its awning, and a little of it through the cloth)
  const warm = vec3(1, 0.78, 0.5), lit = C.w;
  m.emissiveNode = warm.mul(is(LAMP).mul(lit).mul(3.2)).add(look.mul(warm).mul(lit).mul(is(UNDER).mul(0.75).add(is(VALANCE).mul(0.16)).add(is(CLOTH).mul(P.y.mul(0.14).add(0.02))))).mul(clamp(glow.sub(0.7).mul(1.25), 0, 1.3));
  return m;
}

// ---------------------------------------------------------------- what goes on one wall: worked out once, the first time he comes near it
const CLOTHS = ['#14402f', '#5a1418', '#101c3a', '#16161a', '#6a4a12', '#3a2c4a', '#7a2a12', '#0f3c44'], IRONS = ['#15161a', '#1a1a18', '#10201c', '#231a16'], SHELLS = ['#8a8678', '#b0aa98', '#6a6a66', '#9a8a70'];
const lin = (() => { const c = new THREE.Color(); return (h, k = 1) => { c.set(h); return [c.r * k, c.g * k, c.b * k]; }; })();
function dressWall(w, F, ground, blocked, across) {
  const out = { awning: [], round: [], box: [], lamp: [], ac: [], escape: [], pipe: [], cable: [], bulb: [], pool: [], door: [] }, a0 = F.code(w.seed, 0, w.face, 6), a1 = F.code(w.seed, 1, w.face, 6), place = (s, y, o, e = {}) => { const p = w.at(s, e.off || 0); return { x: p.x, y, z: p.z, nx: p.nx, nz: p.nz, sx: 1, sy: 1, sz: 1, width: 1, name: -1, stripe: 0, luck: a0[1], tint: [0.03, 0.03, 0.03], lit: 0, ...e, ...o }; };
  const gAt = (s, o = 0) => { const p = w.at(s, o); return ground(p.x, p.z) + 0.15; };
  if (w.kind === 0) for (const u of F.unitsOf(w)) {
    if (u.small) continue; const mid = u.x0 + u.W / 2, g = [0.4, u.W / 2, u.W - 0.4].map((s) => gAt(u.x0 + s)), hi = Math.max(...g), lo = Math.min(...g); if (w.datum - g[1] > F.LIFT) continue; out.pool.push({ u, ...w.at(mid) }); if (w.bent) continue; // (a floor over people's heads is no shop)
    if (u.awning && hi - lo < 0.5 && w.datum - lo < 2) {
      // (its top under the neon signs, 3.2 m; its points over a tall man's head)
      const top = Math.min(w.datum + u.head, hi + 3.12); if (top - DROP < hi + 2.12) continue; const round = (u.c[3] * 9) % 1 < 0.34, stripe = !round && (u.c[3] * 23) % 1 < 0.4 ? 1 : 0;
      (round ? out.round : out.awning).push(place(mid, top, { sx: u.W - 0.34, width: u.W - 0.34, name: u.trade * 4 + u.name, stripe, luck: u.a[2], tint: lin(CLOTHS[Math.floor(u.b[3] * 7.99)], 0.8), u }));
    } else if (!u.awning) {
      if (u.rank > 0.34) out.box.push(place(mid, w.datum + u.foot + 0.02, { sx: u.W - 0.4, width: u.W - 0.4, luck: u.a[2], tint: lin(SHELLS[Math.floor(u.b[2] * 3.99)], 0.4) }));
      if (u.b[0] > 0.75) for (let i = -2; i < 2; i++) { const s = mid + 1.5 * (i + 0.5); if (Math.abs(s - mid) > u.W / 2 - 0.3) continue; out.lamp.push(place(s, w.datum + u.head + 0.03, { luck: u.a[2], tint: lin('#1c2420'), lit: 1, u })); }
    }
  }
  const st = w.style; if (!st || w.bent) return out;
  // the window bays, as facadeCell lays them out, from the wall's left end as it is read
  const pier = Math.min(st.pier, w.w * 0.2), inner = w.w - 2 * pier, bays = Math.max(Math.floor(inner / st.windowW + 0.5), 1), bw = inner / bays, flip = w.face === 1 || w.face === 2, bayS = (i) => { const s = pier + (i + 0.5) * bw; return flip ? w.w - s : s; }, floors = Math.floor((w.top - w.datum) / w.h + 0.02), sill = (f) => w.datum + f * w.h + (1 - st.ratioY) * 0.5 * w.h, main = w.kind === 0;
  if (w.kind === 1 && w.w > 2.5 && !w.odd) { const c = F.code(w.seed, 0, w.face, 3); if (c[3] <= 0.82 && c[0] <= 0.89) { const s = bayS(Math.min(Math.floor(w.tone * bays), bays - 1)), p = w.at(s); if (w.datum - gAt(s) < 1.85) out.door.push(p); } }
  // (a fire escape: on a front of three storeys and more, over the signs, its platforms at the sills, clear of the bay windows)
  let esc = null; if (floors >= 3 && w.w > 7 && w.h < 5 && a0[0] < (main ? 0.42 : 0.16)) { const i0 = Math.max(0, Math.min(bays - 2, Math.floor(a0[2] * (bays - 1)))), s = (bayS(i0) + bayS(Math.min(i0 + 1, bays - 1))) / 2, top = Math.min(floors, 8); if (s > 1.9 && s < w.w - 1.9) { const p = w.at(s, 0.55); if (!blocked(p.x, p.z, w.datum + w.h * 2, w.datum + w.h * top, 1.4)) { esc = s; for (let f = 2; f < top; f++) out.escape.push(place(s, w.datum + f * w.h + 0.25, { sy: w.h / 3.4, luck: a0[1], tint: lin(IRONS[Math.floor(a0[3] * 3.99)], 1) })); } } }
  // (air conditioners, in one upstairs window of sixteen)
  // (not on an odd outline: its windows are laid by the map, not from its corners)
  if (!w.odd) for (let f = 1; f < Math.min(floors, 6); f++) for (let i = 0; i < bays; i++) { const c = F.code(w.seed, i + f * 13, w.face, 7); if (c[0] > 0.062) continue; const s = bayS(i); if (esc != null && Math.abs(s - esc) < 2.2) continue; const p = w.at(s, 0.3); if (blocked(p.x, p.z, sill(f), sill(f) + 0.4, 0.3)) continue; out.ac.push(place(s, sill(f) + 0.02, { luck: c[1], tint: lin(SHELLS[Math.floor(c[2] * 3.99)], 0.62) })); }
  // (a drainpipe by one end)
  if (a1[0] < 0.6 && w.w > 5) { const s = a1[1] < 0.5 ? 0.16 : w.w - 0.16, y0 = gAt(s) - 0.1, y1 = Math.min(w.top - 0.35, w.datum + 18); if (y1 - y0 > 3) out.pipe.push(place(s, y0, { off: 0.07, sy: y1 - y0, luck: a1[2], tint: lin(a1[3] < 0.5 ? '#3a3a38' : '#5a4a3c', 0.8) })); }
  // (a cable over to the other side, where there is one; on a street of shops two in five carry bulbs)
  if (floors >= 2 && w.w > 6 && a1[2] < (main ? 0.5 : 0.22)) { const s = w.w * (0.25 + a1[3] * 0.5), y = w.datum + Math.min(w.h * 2 + 0.6, w.top - w.datum - 0.6), far = across(w.at(s, 0.4), y); if (far) { const p = w.at(s, 0.02), q = { x: p.x + p.nx * (far + 0.38), z: p.z + p.nz * (far + 0.38) }, L = Math.hypot(q.x - p.x, q.z - p.z), lit = main && a0[3] < 0.45, sag = L * (lit ? 0.055 : 0.035); out.cable.push({ x: (p.x + q.x) / 2, y, z: (p.z + q.z) / 2, nx: -p.rx, nz: -p.rz, along: [p.nx, p.nz], sx: L, sy: sag, sz: 1, width: L, name: -1, stripe: 0, luck: a1[0], tint: [0.012, 0.012, 0.014], lit: 0 });
    if (lit) { const n = Math.floor(L / 0.95); for (let i = 1; i < n; i++) { const t = i / n; out.bulb.push({ x: p.x + (q.x - p.x) * t, y: y - sag * (1 - (2 * t - 1) ** 2) - 0.02, z: p.z + (q.z - p.z) * t, nx: 0, nz: 1, sx: 1, sy: 1, sz: 1, width: 1, name: -1, stripe: 0, luck: (i * 0.37) % 1, tint: [0.6, 0.5, 0.3], lit: 0.75 }); } } } }
  return out;
}

// ---------------------------------------------------------------- round him
const KINDS = { awning: [72, 170], round: [40, 170], box: [90, 120], lamp: [110, 95], ac: [110, 85], pipe: [110, 110], cable: [30, 150], escape: [90, 150], bulb: [240, 150] }; // how many of each, how far off they go up
const POOLS = { awning: ['awning', 'round'], small: ['box', 'lamp', 'ac', 'pipe', 'cable'], escape: ['escape'], bulb: ['bulb'] }, MIRRORED = /^(awning|bulb)$/; // one draw each; the first and the last stand in the wet road too
const R_SCAN = 175, STEP = 22, CAP_LIGHT = 90;
export function createDress(W) {
  const N = window.NYC, F = N?.StreetFront, app = W.app; if (!F?.wanted?.()) return null;
  const S = { painted: false, stopped: false, on: true, spill: 1, out: -1.2, ms: 0, lit: 0, scan: 0, count: {} }, group = [], pools = {};
  // the pictures, a few milliseconds of them a frame behind the story's cover; then the pieces, compiled before any is seen
  const art = paintSteps(F.L), tiles = wallSteps(); let a = null, t = null, index = null;
  const paint = () => {
    if (S.stopped || S.painted) return; const t0 = performance.now();
    while (performance.now() - t0 < 14) { if (!t?.done) t = tiles.next(); else if (!a?.done) a = art.next(); else { F.paint({ data: a.value, w: 512, h: 256, n: F.L.n }, t.value); S.painted = true; if (S.on) F.set({ k: 1 }); break; } }
    S.ms += performance.now() - t0; if (!S.painted) requestAnimationFrame(paint);
  };
  function hang() {
    const mat = dressMaterial(N), make = { awning: () => awningPiece(false), round: () => awningPiece(true), box: shutterBoxPiece, lamp: lampPiece, ac: acPiece, escape: escapePiece, pipe: () => tubePiece(7, 0.05, BOX), cable: cablePiece, bulb: bulbPiece };
    for (const [k, of] of Object.entries(POOLS)) { const cap = of.reduce((n, q) => n + KINDS[q][0], 0), g = kit(of.map((q) => make[q]())), d = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), c = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); d.setUsage(THREE.DynamicDrawUsage); c.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aDress', d); g.setAttribute('aTint', c);
      const m = new THREE.InstancedMesh(g, mat, cap); m.name = `street-${k}`; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.count = 1; m.setMatrixAt(0, ZERO); m.userData.mirror = MIRRORED.test(k); app.scene.add(m); pools[k] = { m, d, c, of }; group.push(m); }
    app.warm?.(group, { hold: false })?.catch?.((e) => console.warn('[street dress] warm', e));
  }
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  const groundY = (x, z) => N.Terrain?.groundAt?.(x, z) ?? 0;

  // what has been worked out for the walls near him, sorted into the pools: one pool a frame, so no frame carries it all
  let sx = 1e9, sz = 1e9, walls = [], todo = [], pool = [], doors = [], strings = [];
  // (where the story has built a street of its own over the city's, block-hw.js, lots-hw.js: nothing of this hangs there)
  const SETS = /^(hw-(lot|block|rowhouse|front-door)(?!-undo)|storyrun-fronts)/, spans = new WeakMap(); let sets = [];
  const inSet = (i) => sets.some((b) => i.x > b.min.x - 1 && i.x < b.max.x + 1 && i.z > b.min.z - 1 && i.z < b.max.z + 1);
  const storySets = () => app.scene.children.filter((o) => SETS.test(o.name) && !/undo/.test(o.name) && o.visible), mark = () => storySets().map((o) => o.id).join() + '|' + walls.reduce((n, w) => n + (w.there && !w.there() ? 1 : 0), 0);
  let marked = '|0', markAt = 0;
  function scan(x, z) { sx = x; sz = z; walls = index.near(x, z, R_SCAN, [0, 1]).filter((w) => !w.there || w.there()); sets = storySets().map((o) => { let b = spans.get(o); if (!b) { o.updateWorldMatrix(true, true); b = new THREE.Box3().setFromObject(o); if (!b.isEmpty()) spans.set(o, b); } return b; }).filter((b) => !b.isEmpty()); marked = mark(); todo = ['walls', ...Object.keys(POOLS)]; }
  const DUE = 2.2; let next = 0;
  const place = (i) => { if (i.along) { X.set(i.along[0] * i.sx, 0, i.along[1] * i.sx); Z.set(i.nx, 0, i.nz); } else { Z.set(i.nx * i.sz, 0, i.nz * i.sz); X.set(i.nz * i.sx, 0, -i.nx * i.sx); } Y.set(0, i.sy, 0); return M.makeBasis(X, Y, Z).setPosition(i.x, i.y, i.z); };
  function work(x, z) {
    const t0 = performance.now(); if (!todo.length) return;
    if (todo[0] === 'walls') { for (; next < walls.length; next++) { const w = walls[next]; if (!w.dress) w.dress = dressWall(w, F, groundY, index.blocked, index.across); if (performance.now() - t0 > DUE) { next++; return; } } next = 0; todo.shift(); pool = []; doors = []; strings = []; for (const w of walls) { for (const s of w.dress.pool) pool.push(s); for (const d of w.dress.door) doors.push(d); for (const c of w.dress.cable) if (w.dress.bulb.length) strings.push(c); } if (sets.length) { pool = pool.filter((s) => !inSet(s)); doors = doors.filter((s) => !inSet(s)); strings = strings.filter((s) => !inSet(s)); } for (const l of [pool, doors, strings]) for (const s of l) s.d = Math.hypot(s.x - x, s.z - z); pool.sort((p, q) => p.d - q.d); doors.sort((p, q) => p.d - q.d); pool.length = Math.min(pool.length, CAP_LIGHT * 2); doors.length = Math.min(doors.length, 40); return; }
    const k = todo.shift(), P = pools[k]; P.list = []; P.of.forEach((q, n) => { const [cap, R] = KINDS[q], near = []; for (const w of walls) for (const i of w.dress[q]) { const d = Math.hypot(i.x - x, i.z - z); if (d < R && !(sets.length && inSet(i))) near.push([d, i]); } if (near.length > cap) { near.sort((p, r) => p[0] - r[0]); near.length = cap; } for (const [, i] of near) { i.piece = n; P.list.push(i); } S.count[q] = near.length; });
    P.list.forEach((i, n) => { i.away = false; P.m.setMatrixAt(n, place(i)); P.d.setXYZW(n, i.width, i.name, i.piece * 2 + i.stripe, i.luck); P.c.setXYZW(n, i.tint[0], i.tint[1], i.tint[2], i.u ? Math.max(0, 1 - F.shutOf(i.u) * 2) : i.lit); });
    if (!P.list.length) P.m.setMatrixAt(0, ZERO); P.m.count = Math.max(1, P.list.length); P.m.instanceMatrix.needsUpdate = P.d.needsUpdate = P.c.needsUpdate = true; S.scan = S.scan * 0.9 + (performance.now() - t0) * 0.1;
  }
  // how much of the street is shut, by the story's clock: most of it open till eight, a third shut by eleven, most by four; and
  // from Day Three the Mayor is on the walls
  const HOURS = [[0, 0.36], [2, 0.54], [5, 0.72], [7, 0.6], [9, 0.2], [10.5, 0.05], [18, 0.05], [20, 0.12], [22, 0.22], [24, 0.36]];
  function hour() { const D = W.hwClock?.dayHour?.(); if (!D) return; const h = ((D.hour % 24) + 24) % 24; let i = 1; while (HOURS[i][0] < h) i++; const [a0, v0] = HOURS[i - 1], [a1, v1] = HOURS[i]; F.set({ shut: v0 + (v1 - v0) * ((h - a0) / (a1 - a0)), act: D.day >= 3 ? 1 : 0 }); }
  let shutWas = -1;
  // (the lens under an awning, when he drives along a wall: that one is out of the way while it is there)
  const clear = (c) => { const P = pools.awning; if (!P.list) return; let moved = false; P.list.forEach((i, n) => { const dx = c.x - i.x, dz = c.z - i.z, out = dx * i.nx + dz * i.nz, away = out > -0.6 && out < 2.3 && Math.abs(dx * i.nz - dz * i.nx) < i.sx / 2 + 1.2 && Math.abs(c.y - i.y + 0.45) < 1.25; if (away === !!i.away) return; i.away = away; P.m.setMatrixAt(n, away ? ZERO : place(i)); moved = true; }); if (moved) P.m.instanceMatrix.needsUpdate = true; };
  // (a neon sign has the wall it hangs on: no lamp, air conditioner or fire escape comes through it. They go up as he drives, after
  // these, so it is asked again now and then: neon.js, signs 4.6 to 6 m wide, blades 3.1 m tall and 1.5 m off the wall)
  const LAMP_AT = POOLS.small.indexOf('lamp'), AC_AT = POOLS.small.indexOf('ac'); let asked = 0;
  const giveWay = (now) => { if (now - asked < 600) return; asked = now; const all = [...(W.neon?.signs?.() || [])].filter((s) => !s.post); for (const k of ['small', 'escape']) { const P = pools[k], esc = k === 'escape'; if (!P.list) continue; let moved = false;
    P.list.forEach((i, n) => { if (!esc && i.piece !== LAMP_AT && i.piece !== AC_AT) return; const away = all.some((s) => { const dx = i.x - s.x, dz = i.z - s.z, u = Math.abs(dx * s.nz - dz * s.nx), dy = i.y - s.y; return Math.abs(dx * s.nx + dz * s.nz) < 1.6 && (s.blade ? u < (esc ? 2 : 0.5) && dy > -2 && dy < 1.9 : !esc && u < 2.5 + ((s.h >> 5) % 3) * 0.35 && dy > -1.4 && dy < 1.1); }); if (away === !!i.away) return; i.away = away; P.m.setMatrixAt(n, away ? ZERO : place(i)); moved = true; });
    if (moved) P.m.instanceMatrix.needsUpdate = true; } };
  function tick() {
    if (S.stopped) return; requestAnimationFrame(tick); if (!S.painted || !index || W.paused) return; hour(); const c = app.cameraSystem.camera.position, hide = !S.on || !!W.hwInSet?.(); for (const m of group) m.visible = !hide; if (hide) return;
    const now = performance.now(); if (!todo.length && (Math.hypot(c.x - sx, c.z - sz) > STEP || (now - markAt > 1300 && (markAt = now, mark() !== marked)))) scan(c.x, c.z); if (todo.length) { work(sx, sz); asked = 0; } clear(c); if (!todo.length) giveWay(now);
    // (a shop that shuts takes its awning's light with it)
    const shut = Math.round(F.U.shut.value * 200); if (shut !== shutWas && !todo.length) { shutWas = shut; for (const k of ['awning', 'small']) { const P = pools[k]; P.list?.forEach((i, n) => P.c.setW(n, i.u ? Math.max(0, 1 - F.shutOf(i.u) * 2) : i.lit)); P.c.needsUpdate = true; } }
  }
  // (the pieces first: their material built while the pictures are still being painted)
  try { index = wallIndex(app.scene, F); hang(); } catch (e) { console.warn('[street dress]', e); index = null; }
  requestAnimationFrame(paint); requestAnimationFrame(tick);

  // what all of it throws on the street: an open shop's window, the lamp over a door, a string of bulbs
  const drop = N.StreetLight?.add?.('shops', (put) => {
    F.track(); if (!S.painted || S.stopped || !S.on) return; const g = N.cityUniforms?.uInteriorGlow?.value ?? 0, k = Math.max(0, Math.min(1, (g - 0.8) / 0.4)); if (!(k > 0.02)) return; let n = 0;
    for (const s of pool) { const open = 1 - F.shutOf(s.u) * 2; if (!(open > 0.02)) continue; if (++n > CAP_LIGHT) break; const q = (s.u.trade === 7 ? 1.6 : 3) * (0.5 + 0.62 * ((s.u.tint * 7) % 1)) * Math.min(1, open) * k * S.spill; put({ x: s.x + s.nx * (4.6 + S.out), z: s.z + s.nz * (4.6 + S.out), kind: 1, hx: s.u.W * 0.5 + 2.6, hz: 4.6, a: Math.atan2(s.nx, s.nz), h: 3.6, r: 1.25 * q, g: (0.9 + 0.16 * s.u.tint) * q, b: (0.5 + 0.26 * s.u.tint) * q }); } S.lit = n;
    for (const d of doors) put({ x: d.x + d.nx * 2.6, z: d.z + d.nz * 2.6, kind: 1, hx: 3.4, hz: 2.8, a: Math.atan2(d.nx, d.nz), h: 2.6, r: 0.8 * k, g: 0.54 * k, b: 0.27 * k });
    for (const c of strings) put({ x: c.x, z: c.z, kind: 0, hx: 10, hz: 10, h: 6.4, r: 1.6 * k, g: 1.08 * k, b: 0.56 * k });
  });
  return { set: (o = {}) => { if (Number.isFinite(o.spill)) S.spill = o.spill; if (Number.isFinite(o.out)) S.out = o.out; if (o.on != null) { S.on = !!o.on; if (S.painted) F.set({ k: S.on ? 1 : 0 }); } }, walls: (...q) => index?.near(...q), stats: () => ({ ...S, todo: todo.length, front: F.stats() }), stop() { S.stopped = true; drop?.(); F.set({ k: 0 }); for (const m of group) { m.removeFromParent(); m.dispose?.(); } } };
}
