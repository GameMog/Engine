// Mog City story runner: NEON (Goonstown, the Mayor cut, the owner 16 Dec, of a Polk St night frame: "this is the vibe of
// Goonstown moving forward and everything should be measured against this cinematic look & feel"). That frame's shops were
// built by hand for one cut-in; every other street at night was grey walls and a dry road. Here the same idea goes up round
// him wherever he drives: signs in magenta and teal tube on the building fronts, their light on the wall behind and
// thrown across the wet road in front. No real lights: four instanced draws in all, filled in as he goes (a few fronts a
// frame), up with the night and gone by day, hidden in a set room. cine.neon in the pack asks for it; ?neon=0 is without.
import * as THREE from 'three/webgpu';
import { texture, uv, attribute, uniform, vec2, float, frontFacing } from 'three/tsl';
import { world } from '../world/index.js';
import { textureLoad } from '../net.js';

const PINK = '#FF2BD6', TEAL = '#21E6E0', VIOLET = '#9A4DFF', AMBER = '#FFB02E', RED = '#FF3A24', WHITE = '#FFE6CC', GREEN = '#35F07C';
// (invented names only; the Mayor's own are his: a town that collects rent. The pink is the town's own, one sign in three;
// the rest share the street, so a wall is never all one colour)
export const SIGNS = [['Nine Ramen', 'Open late', RED], ['Polk Records', 'Vinyl · Tapes', PINK], ['Lark Nails', 'Walk-ins', PINK], ['The Alibi', 'Cocktails', TEAL], ['Lucky Goose', 'Dim sum', AMBER], ['No Vacancy', 'Weekly rates', RED],
  ['Duke’s', 'Sunflower seeds', AMBER], ['Hotel Rosa', 'Rooms', PINK], ['Goon Pawn', 'No questions', GREEN], ['Loud Moth', 'Till four', PINK], ['Tip Top', 'Donuts', WHITE], ['Madam Vera', 'Psychic', VIOLET],
  ['Karaoke', 'Private rooms', TEAL], ['Bail Bonds', 'Chat decides', WHITE], ['Night Owl', 'Pharmacy', GREEN], ['Sal’s Keys', 'Cut while you run', AMBER]];
export const BLADES = [['BAR', PINK], ['HOTEL', TEAL], ['NOODLES', RED], ['LIQUOR', GREEN], ['TATTOO', PINK], ['CLUB', VIOLET], ['PAWN', AMBER], ['DINER', WHITE]];
// (the colours in their turn along a street, whichever way it is driven: a pink every third, no neighbours alike)
export const TURN = [PINK, TEAL, AMBER, PINK, RED, WHITE, PINK, GREEN, AMBER, PINK, TEAL, RED, PINK, VIOLET, WHITE];
const OF = (list, c) => list.map((s, i) => (s[s.length - 1] === c ? i : -1)).filter((i) => i >= 0);
/** which sign of a list hangs at the t-th place along a street: its colour's turn, then one of that colour by the place's own number */
export const signAt = (list, t, h) => { const k = OF(list, TURN[((t % TURN.length) + TURN.length) % TURN.length]); return k.length ? k[h % k.length] : h % list.length; };
const MAIN = /^(POLK|MARKET|GEARY|MISSION|LARKIN|HYDE|LEAVENWORTH|ELLIS|EDDY|TURK|JONES|TAYLOR|MASON|POWELL|POST|SUTTER|BUSH|VALENCIA|FOLSOM|HOWARD|COLUMBUS|GRANT|STOCKTON|BROADWAY|VAN NESS|GOLDEN GATE|16TH|24TH|FILLMORE|CASTRO|HAIGHT|KEARNY|HARRISON|BRYANT|TERRY|ILLINOIS|EMBARCADERO|THE EMBARCADERO|LINCOLN|GREAT|MARINA|BAY|JEFFERSON|BEACH|LOMBARD|DIVISADERO|GUERRERO|DOLORES|CHURCH|0?3RD|0?4TH|0?5TH|0?6TH|0?7TH|0?8TH)\b/;
const R_IN = 185, R_OUT = 225, STEP = 13, CELL = 120, PER_TICK = 5;
/** the same front the same sign every night: a whole number from a place */
export const hashOf = (x, z, k = 0) => { let h = (Math.round(x * 2) * 73856093) ^ (Math.round(z * 2) * 19349663) ^ (k * 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };

function atlas() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1280; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 1280);
  const tube = (col, blur, w) => { x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = blur; x.lineWidth = w; };
  SIGNS.forEach(([name, sub, col], i) => { const cx = (i % 4) * 512, cy = Math.floor(i / 4) * 160, W = 512, H = 160;
    x.save(); x.beginPath(); x.rect(cx, cy, W, H); x.clip(); x.fillStyle = '#0B070E'; x.fillRect(cx + 6, cy + 6, W - 12, H - 12);
    for (const [b, w] of [[26, 7], [10, 5]]) { tube(col, b, w); x.strokeRect(cx + 20, cy + 20, W - 40, H - 40); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = col; x.fillStyle = col;
    let px = 62; x.font = `700 ${px}px Georgia, serif`; while (x.measureText(name.toUpperCase()).width > W - 90 && px > 28) { px -= 3; x.font = `700 ${px}px Georgia, serif`; }
    for (const b of [22, 8]) { x.shadowBlur = b; x.fillText(name.toUpperCase(), cx + W / 2, cy + 70); }
    x.shadowBlur = 5; x.fillStyle = '#FFF2FB'; x.globalAlpha = 0.5; x.fillText(name.toUpperCase(), cx + W / 2, cy + 70); x.globalAlpha = 0.85; x.fillStyle = col; x.font = '600 23px Georgia, serif'; x.fillText(sub.toUpperCase(), cx + W / 2, cy + 119); x.restore(); });
  BLADES.forEach(([name, col], i) => { const cx = i * 256, cy = 640, W = 256, H = 640;
    x.save(); x.beginPath(); x.rect(cx, cy, W, H); x.clip(); x.fillStyle = '#0B070E'; x.fillRect(cx + 8, cy + 8, W - 16, H - 16);
    for (const [b, w] of [[30, 9], [12, 6]]) { tube(col, b, w); x.strokeRect(cx + 26, cy + 26, W - 52, H - 52); }
    const n = name.length, px = Math.min(128, Math.floor((H - 110) / n)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${px}px Georgia, serif`; x.shadowColor = col;
    for (let k = 0; k < n; k++) { const y = cy + H / 2 + (k - (n - 1) / 2) * px * 1.0; x.fillStyle = col; for (const b of [24, 8]) { x.shadowBlur = b; x.fillText(name[k], cx + W / 2, y); } x.globalAlpha = 0.5; x.fillStyle = '#FFF'; x.fillText(name[k], cx + W / 2, y); x.globalAlpha = 1; } x.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const radial = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, 'rgba(255,255,255,.42)'); g.addColorStop(0.7, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
// (a sign's light on a wet road: brightest at the kerb, drawn out toward him in broken streaks)
const spillTex = () => { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
  let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), line = (n) => { const a = Array.from({ length: n + 1 }, rnd); return (t) => { const k = Math.min(n - 1e-6, Math.max(0, t) * n), i = Math.floor(k), f = k - i, e = f * f * (3 - 2 * f); return a[i] + (a[i + 1] - a[i]) * e; }; };
  const st = line(34), st2 = line(11), br = Array.from({ length: 12 }, () => line(9));
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = (i - S / 2) / (S / 2), v = j / (S - 1), wide = 0.62 + 0.38 * (1 - v), side = Math.max(0, 1 - Math.pow(Math.abs(u) / wide, 2)), far = Math.pow(1 - v, 1.35) * Math.min(1, v * 9), b = br[Math.floor((i / S) * 12)](v), a = 255 * side * side * far * (0.35 + 0.45 * st(i / S) + 0.35 * st2(i / S)) * (0.82 + 0.18 * b), k = (j * S + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = Math.min(255, a); im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = false; return t; };

// (the Mayor on the buildings: none in Act I (nobody knows him yet), his face from Day Three, the vote from Day Six)
export const boardFor = (day, h) => (day >= 6 ? [2, 2, 0, 2, 1, 2][h % 6] : day >= 3 ? [0, 1, 3][h % 3] : -1);

export function createNeon(W, { phone = false, day = () => 1 } = {}) {
  const app = W.app, cm = app.controllerManager, scene = app.scene, G = window.NYC?.GEO?.roadGraph; if (!G?.nodes || !G?.links) return null;
  const CAP = phone ? 110 : 260, uK = uniform(0), uCard = uniform(1), uWall = uniform(0.62);
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: true };
  const pool = (geo, mat, cap, name) => { const m = new THREE.InstancedMesh(geo, mat, cap); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.name = name; m.visible = false; scene.add(m); return m; };
  const tAt = atlas(), tR = radial(), tS = spillTex();
  const signGeo = new THREE.PlaneGeometry(1, 1), uvA = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); uvA.setUsage(THREE.DynamicDrawUsage); signGeo.setAttribute('aUv', uvA);
  const signMat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, fog: false }); { const a = attribute('aUv', 'vec4'), u = frontFacing.select(uv().x, float(1).sub(uv().x)), q = vec2(a.x.add(u.mul(a.z)), a.y.add(uv().y.mul(a.w))); signMat.colorNode = texture(tAt, q).rgb.mul(uK.mul(2.6).add(0.12)); }
  const glowMat = new THREE.MeshBasicNodeMaterial({ ...add, side: THREE.DoubleSide }); glowMat.colorNode = texture(tR, uv()).rgb.mul(uK).mul(uWall);
  const spillMat = new THREE.MeshBasicNodeMaterial({ ...add, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }); spillMat.colorNode = texture(tS, uv()).rgb.mul(uK).mul(float(0.6)).mul(uCard);
  const signs = pool(signGeo, signMat, CAP, 'neon-signs'), glows = pool(new THREE.PlaneGeometry(1, 1), glowMat, CAP, 'neon-glow'), spills = pool(new THREE.PlaneGeometry(1, 1, 1, 4), spillMat, CAP, 'neon-spill'), posts = pool(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardNodeMaterial({ color: '#15121A', roughness: 0.5, metalness: 0.5, side: THREE.DoubleSide }), CAP, 'neon-posts');
  const BCAP = phone ? 14 : 34, boardGeo = new THREE.PlaneGeometry(1, 1), uvB = new THREE.InstancedBufferAttribute(new Float32Array(BCAP * 4), 4); boardGeo.setAttribute('aUv', uvB);
  const tB = textureLoad(new THREE.TextureLoader(), new URL('../../assets/storyrun/mayor-boards.jpg', import.meta.url).href); tB.colorSpace = THREE.SRGBColorSpace; tB.anisotropy = 8;
  const boardMat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, fog: false }); { const a = attribute('aUv', 'vec4'), u = frontFacing.select(uv().x, float(1).sub(uv().x)); boardMat.colorNode = texture(tB, vec2(a.x.add(u.mul(a.z)), a.y.add(uv().y.mul(a.w)))).rgb.mul(uK.mul(0.95).add(0.1)); }
  const boards = pool(boardGeo, boardMat, BCAP, 'neon-boards'), freeB = Array.from({ length: BCAP }, (_, i) => BCAP - 1 - i);
  let act = -1; const actOf = () => { const d = day() || 1; return d >= 6 ? 2 : d >= 3 ? 1 : 0; };
  glows.renderOrder = 2; spills.renderOrder = 3;
  // the streets round him, by cells
  const cells = new Map(), key = (a, b) => `${a},${b}`, N = (i) => [G.nodes[2 * i], G.nodes[2 * i + 1]];
  G.links.forEach(([a, b, n], i) => { const A = N(a), B = N(b), seen = new Set(); for (let k = 0; k <= 4; k++) { const c = key(Math.floor((A[0] + (B[0] - A[0]) * k / 4) / CELL), Math.floor((A[1] + (B[1] - A[1]) * k / 4) / CELL)); if (!seen.has(c)) { seen.add(c); (cells.get(c) || cells.set(c, []).get(c)).push(i); } } });
  const made = new Map(), todo = [], done = new Set(), free = Array.from({ length: CAP }, (_, i) => CAP - 1 - i);
  const ground = (x, z) => { const y = cm.getGroundHeight(x, z, 'person'); return Number.isFinite(y) ? y : 0; }, walk = (x, z) => { try { return !!cm.isPointOnSidewalk(x, z); } catch { return false; } }, road = (x, z) => { try { return world.onRoadway ? !!world.onRoadway(x, z) : false; } catch { return false; } };
  const _p = new THREE.Vector3(), M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0), col = new THREE.Color();
  // a building's wall out from the middle of the road, or null: an open lot, a park, a plaza gets no sign
  // (a block's inside counts as pavement: the wall is the first place past the kerb a body 4 m up is pushed out of)
  const solid = (x, z, y) => { _p.set(x, 0, z); cm.resolveHorizontalCollision(_p, 0.3, y + 4.2); return Math.hypot(_p.x - x, _p.z - z) > 0.04; };
  const wallAt = (x, z, nx, nz, half = 5) => { let kerb = null; for (let r = 2; r < 24; r += 0.5) { const px = x + nx * r, pz = z + nz * r; if (kerb == null) { if (walk(px, pz)) kerb = r; else continue; } if (solid(px, pz, ground(px, pz))) { let q = r; for (let k = 0; k < 4; k++) { const t = q - 0.125; if (solid(x + nx * t, z + nz * t, ground(px, pz))) q = t; else break; } return q - kerb > 1.2 ? { r: q + 0.3, kerb } : null; } } const e = kerb ?? Math.max(4, half + 1); return { r: e + 0.9, kerb: e, post: true }; }; // (open ground, the water's side, a yard: a post at the road's edge)
  const basis = (mesh, i, cx, cy, cz, sx, sy) => { M.makeBasis(X.clone().multiplyScalar(sx), Y.clone().multiplyScalar(sy), Z); M.setPosition(cx, cy, cz); mesh.setMatrixAt(i, M); };
  function build(s) {
    const w = wallAt(s.x, s.z, s.nx, s.nz, s.half); if (!w) return; if (!free.length) { done.delete(s.id); return; } const h = s.h, wx = s.x + s.nx * w.r, wz = s.z + s.nz * w.r; for (const o of made.values()) if (Math.hypot(o.x - wx, o.z - wz) < (w.post ? 24 : 9)) return; // (a corner's two streets: one sign)
    const i = free.pop(), y = ground(wx - s.nx, wz - s.nz), blade = !!w.post || h % 10 < 3, tall = (h >> 5) % 3;
    const b = signAt(blade ? BLADES : SIGNS, s.t, h >> 8), c = blade ? BLADES[b][1] : SIGNS[b][2], up = w.post ? 4.3 + tall * 0.3 : blade ? 5.6 + tall * 0.5 : 4.1 + tall * 0.25;
    if (blade) { uvA.setXYZW(i, b / 8, 0, 1 / 8, 0.5); X.set(s.nx, 0, s.nz); Y.set(0, 1, 0); Z.crossVectors(X, Y); basis(signs, i, wx - s.nx * (w.post ? -0.62 : 0.85), y + up, wz - s.nz * (w.post ? -0.62 : 0.85), 1.25, w.post ? 2.6 : 3.1); }
    else { const wd = 4.6 + tall * 0.7; uvA.setXYZW(i, (b % 4) / 4, 1 - (Math.floor(b / 4) + 1) / 8, 1 / 4, 1 / 8); Z.set(-s.nx, 0, -s.nz); Y.set(0, 1, 0); X.crossVectors(Y, Z); basis(signs, i, wx - s.nx * 0.34, y + up, wz - s.nz * 0.34, wd, wd * 0.3125); }
    if (w.post) { X.set(s.nx, 0, s.nz); Y.set(0, 1, 0); Z.crossVectors(X, Y); basis(posts, i, wx - s.nx * 0.12, y + 2.3, wz - s.nz * 0.12, 0.13, 4.6); glows.setMatrixAt(i, zero); }
    else Z.set(-s.nx, 0, -s.nz), Y.set(0, 1, 0), X.crossVectors(Y, Z), basis(glows, i, wx - s.nx * 0.12, y + up - 0.3, wz - s.nz * 0.12, 12, 9.5); glows.setColorAt(i, col.set(c).multiplyScalar(0.8));
    // (on the road: along the street's own slope and across it, from the shop's foot to past the middle)
    const a0 = w.r - 0.5, a1 = Math.max(-1.5, w.kerb - 11), ax = -s.nz, az = s.nx, pt = (r, t) => { const px = s.x + s.nx * r + ax * t, pz = s.z + s.nz * r + az * t; return [px, ground(px, pz), pz]; };
    const N0 = pt(a0, 0), N1 = pt(a1, 0), L = pt((a0 + a1) / 2, -5), Q = pt((a0 + a1) / 2, 5), C = pt((a0 + a1) / 2, 0);
    X.set(Q[0] - L[0], Q[1] - L[1], Q[2] - L[2]).normalize(); Y.set(N1[0] - N0[0], N1[1] - N0[1], N1[2] - N0[2]); const len = Y.length(); Y.normalize(); Z.crossVectors(X, Y); if (Z.y < 0) { X.negate(); Z.negate(); }
    basis(spills, i, (N0[0] + N1[0]) / 2, Math.max((N0[1] + N1[1]) / 2, C[1]) + 0.06, (N0[2] + N1[2]) / 2, w.post ? 19 : 15, len); spills.setColorAt(i, col.set(c));
    // (its light on the street itself, street-light.js: from the wall out toward the road, its colour as the tube's)
    col.set(c); made.set(s.id, { i, x: wx, z: wz, b: s.h % 3 === 0 ? board(s, w, wx, wz, y) : null, nx: s.nx, nz: s.nz, y: y + up, r: col.r, g: col.g, bl: col.b, h: s.h, blade, post: !!w.post }); dirty = true;
  }
  // (a board: high on a front tall enough for it, or on two posts over open ground; never two within 46 m. Square to the road, over the
  // pavement, so whoever drives at it reads it: flat on the wall nobody saw one)
  function board(s, w, wx, wz, y) {
    const k = boardFor(day() || 1, s.h >> 3); if (k < 0 || !freeB.length) return null;
    for (const o of made.values()) if (o.b != null && Math.hypot(o.x - wx, o.z - wz) < 46) return null;
    const up = w.post ? 5.6 : 7.8; if (!w.post) { _p.set(wx + s.nx * 0.9, 0, wz + s.nz * 0.9); const bx = _p.x, bz = _p.z; cm.resolveHorizontalCollision(_p, 0.3, y + up + 1.6); if (Math.hypot(_p.x - bx, _p.z - bz) < 0.05) return null; }
    const b = freeB.pop(), wd = w.post ? 7.6 : 6.4; uvB.setXYZW(b, (k % 2) / 2, k < 2 ? 0.5 : 0, 0.5, 0.5); Y.set(0, 1, 0);
    X.set(s.nx, 0, s.nz); Z.crossVectors(X, Y); const off = w.post ? -(wd / 2 - 0.4) : wd / 2 + 0.1;
    basis(boards, b, wx - s.nx * off, y + up, wz - s.nz * off, wd, wd * 0.5625); return b;
  }
  let dirty = false, stopped = false, tickAt = performance.now(), lastScan = 0, sx = 1e9, sz = 1e9, frames = 0;
  function scan(x, z) {
    const a1 = actOf(), all = a1 !== act; act = a1; // (a new act: every front hung again)
    for (const [id, o] of made) if (all || Math.hypot(o.x - x, o.z - z) > R_OUT) { for (const m of [signs, glows, spills, posts]) m.setMatrixAt(o.i, zero); if (o.b != null) { boards.setMatrixAt(o.b, zero); freeB.push(o.b); } free.push(o.i); made.delete(id); done.delete(id); dirty = true; }
    for (let i = todo.length - 1; i >= 0; i--) if (Math.hypot(todo[i].x - x, todo[i].z - z) > R_OUT) { done.delete(todo[i].id); todo.splice(i, 1); }
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), links = new Set(); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const l of cells.get(key(cx + a, cz + b)) || []) links.add(l);
    for (const l of links) { const [a, b, n] = G.links[l], A = N(a), B = N(b), dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz); if (len < 22) continue; const ux = dx / len, uz = dz / len, main = MAIN.test(String(G.names?.[n] || ''));
      for (let d = 11; d < len - 9; d += STEP) for (const sd of [1, -1]) { const px = A[0] + ux * d, pz = A[1] + uz * d; if (Math.hypot(px - x, pz - z) > R_IN) continue; const id = `${l}:${Math.round(d)}:${sd}`; if (done.has(id)) continue; done.add(id); const h = hashOf(px, pz, sd); if (h % 100 >= (main ? 78 : 34)) continue; const w = ux + uz * 0.01 >= 0 ? 1 : -1; todo.push({ id, x: px, z: pz, nx: -uz * sd, nz: ux * sd, half: (+G.links[l][3] || 10) / 2, h: h >>> 7, t: Math.round(((px * ux + pz * uz) * w) / STEP) + (sd * w > 0 ? 0 : 7) + (n | 0) * 4 }); } }
    todo.sort((p, q) => Math.hypot(q.x - x, q.z - z) - Math.hypot(p.x - x, p.z - z)); // (nearest last: popped first)
  }
  function tick() {
    if (stopped) return; requestAnimationFrame(tick); if (W.paused) return;
    const night = Math.max(0, Math.min(1, ((window.NYC?.cityUniforms?.uInteriorGlow?.value ?? 0) - 0.85) / 0.35)), inSet = !!W.hwInSet?.(), on = night > 0.02 && !inSet;
    const now = performance.now(), dt = Math.min(0.1, (now - tickAt) / 1000); tickAt = now; uK.value += (night - uK.value) * (1 - Math.exp(-dt * 3)); uCard.value += ((soft() ? 0.12 : 1) - uCard.value) * 0.1; uWall.value += ((soft() ? 0.12 : 0.62) - uWall.value) * 0.1; for (const m of [signs, glows, spills, posts, boards]) m.visible = on && m.count > 0; if (!on) return;
    const p = app.cameraSystem.camera.position; if (Math.hypot(p.x - sx, p.z - sz) > 25 && now - lastScan > 250) { sx = p.x; sz = p.z; lastScan = now; scan(p.x, p.z); }
    const fast = made.size < 12 ? 14 : PER_TICK; if (++frames % 2 === 0) for (let k = 0; k < fast && todo.length && free.length; k++) { try { build(todo.pop()); } catch (e) { console.warn('[neon]', e); } }
    if (dirty) { dirty = false; for (const m of [signs, glows, spills, posts, boards]) { m.count = m === boards ? BCAP : CAP; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } uvA.needsUpdate = true; uvB.needsUpdate = true; }
  }
  for (const m of [signs, glows, spills, posts, boards]) for (let i = 0; i < (m === boards ? BCAP : CAP); i++) m.setMatrixAt(i, zero); for (const m of [glows, spills]) for (let i = 0; i < CAP; i++) m.setColorAt(i, col.set('#000'));
  // (the signs as lights: each throws its colour on the pavement, the road, and whoever passes; the flat spill cards and the
  // glow on the wall, made when nothing else lit the street, step back to a share of what they were)
  const SL = window.NYC?.StreetLight;
  // (every colour the same strength of light, so a white or a green one is no brighter than the pink; and from a stride out of
  // the wall, so it is the pavement and the road that take it and the wall behind the sign is not one flat sheet of it)
  const even = (o) => 0.5 / (0.1 + 0.3 * o.r + 0.55 * o.g + 0.15 * o.bl);
  const dropLight = SL?.wanted?.() ? SL.add('neon', (put) => { const k = uK.value; if (!(k > 0.02) || !signs.visible) return; for (const o of made.values()) { const hz = o.post ? 9 : 10, out = o.post ? 0 : hz + 1, q = (o.blade ? 1.15 : 1.35) * k * even(o); put({ x: o.x - o.nx * out, z: o.z - o.nz * out, kind: o.post ? 0 : 1, hx: o.post ? 11 : 10, hz: o.post ? 11 : hz, a: Math.atan2(-o.nx, -o.nz), h: 4.4, r: (o.r * 0.85 + 0.15) * q, g: (o.g * 0.85 + 0.09) * q, b: (o.bl * 0.85 + 0.13) * q }); } }) : null;
  // (and in the damp air round each, street-mist.js)
  const SM = window.NYC?.StreetMist, dropMist = SM?.wanted?.() ? SM.add('neon', (put) => { if (!(uK.value > 0.02) || !signs.visible) return; for (const o of made.values()) { const k = uK.value * 36 * even(o), d = o.post ? -0.62 : 0.8; put({ x: o.x - o.nx * d, y: o.y, z: o.z - o.nz * d, R: 7.5, e: 1.1, r: (o.r * 0.88 + 0.12) * k, g: (o.g * 0.88 + 0.07) * k, b: (o.bl * 0.88 + 0.1) * k }); } }) : null;
  const soft = () => (SL?.U?.k.value > 0.5 ? 1 : 0);
  requestAnimationFrame(tick);
  return { made, uK, signs: () => made.values(), stats: () => ({ signs: made.size, boards: BCAP - freeB.length, todo: todo.length, k: +uK.value.toFixed(2) }), stop() { stopped = true; dropLight?.(); dropMist?.(); for (const m of [signs, glows, spills, posts, boards]) { m.removeFromParent(); m.dispose?.(); } } };
}
