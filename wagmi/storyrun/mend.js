// Mog City story runner: a body's own small faults, put right as it is loaded, by the file it came in (its sha256): the file, and the
// world that names it, stay as they are, and nobody else's body is looked at. No three.js here (tests/goonstown-calls.test.mjs).
//   mendBody(root, url, has) -> how many things were put right
//   { mat, off: true, when }  a part of the body put away (by its material's name); `when`: only for somebody who has that of the world's
//   { mat, u, v, to }         a garment's points whose place in its texture is inside u by v, moved to `to` across it
//   { mat, on, by, move }     a thin part laid on another: each of its points `by` ahead of that part's front (own units), and moving with it there;
//                             move: { first of two points across it: [x, y] } shifts them before that, where the part itself has a gap or a kink;
//                             tuck: [first of two points across it, ...] puts them under that part instead (a ribbon's ends, under the lapels)
//   { mat, mesh, mid, under } a part's triangles that lie wholly under a height and further out than a reach from an upright line (mid: its x and z;
//                             under: [[height, reach], ...], all in the file's own units), cut away: skin the clothes cover
// (24 Dec, on GOON ZOOM. Goonstown's Gary: the pale blue of his shirt runs a few texels over the jacket's edge in his
// texture, a white crack down his right shoulder as soon as the arm hangs; and his body brings thin round glasses of its own, seen behind
// the square ones the world gives him; and the ribbon of his badge hung on his head from the collar down, 4 to 8 cm off his chest, so
// that bits of it came and went in his shirt with every nod. Jay: the head he was given brings bare shoulders of its own, and with his arms down two specks of
// them came through the jacket beside its collar)
const GARY = [{ mat: 'glasses', off: true, when: 'glasses' }, { mat: 'clothes', u: [0.418, 0.4449], v: [0.122, 0.2165], to: 0.445 }, { mat: 'lanyard', on: 'clothes', by: 0.007, move: { 6: [0.0035, 0], 8: [0.0165, 0], 10: [0.0165, 0], 44: [-0.007, 0], 46: [-0.0107, 0], 48: [-0.0134, 0], 50: [-0.02, 0.018] }, tuck: [0, 2, 38, 40] }];
const JAY = [{ mat: 'skin', mesh: /^head/, mid: [-0.0462, -0.0292], under: [[0.525, 0.162], [0.51, 0.128], [0.4746, 0.1014]] }];
export const MEND = {
  '551b91e4a52895c33578f06d66acc3ffba9ec9955ccfb031e3ffef9f8190848e': GARY,
  a15304831fcf25966c4fd2f146963faa41550753ccc6342fee660f0640aa68a0: GARY, // (the body phones get)
  '0c11120b99328c586513891273f41f1b2c0c67a22874aaa5f831625d3dd48b02': JAY,
  f581b632aa819a6ac6360b1fe74a122efb8aa843783dc21140bbf3842318d041: JAY,
};
//   bodyOf(url) -> what else is a body's own, for whoever poses and dresses it, or null: { collar, offCall }
//   collar: [lo, hi]  its collarbones kept between these, degrees above level, when its cast entry has no `shoulders` (Gary: they hung 22 degrees
//                     down, a coat hanger with a corner where each sleeve starts, plain to see once his arms hung too)
//   offCall           a garment taken off on a video call, by its material's name (Whiteout: her leather jacket is cut open over the shoulders, and with
//                     her arms down its two sleeves stood up beside her neck; she sits at home, in the knit she wears under it)
const GARYS = { collar: [-8, 0] }, NIA = { offCall: 'leather-jacket' };
export const BODY = {
  '551b91e4a52895c33578f06d66acc3ffba9ec9955ccfb031e3ffef9f8190848e': GARYS, a15304831fcf25966c4fd2f146963faa41550753ccc6342fee660f0640aa68a0: GARYS,
  '7cf89603ceb2b58dffeeb350bcb904a49f1dd1ae6ea540b1270ba28edc08573d': NIA, '3f14107367f676c42ea1fc1a50341ff12941c6035eeac9b9276afd0c795a257f': NIA,
};
const fileOf = (url) => /([0-9a-f]{64})\.glb/.exec(String(url || ''))?.[1];
export const bodyOf = (url) => BODY[fileOf(url)] || null;
export function mendBody(root, url, has = {}) {
  const list = MEND[fileOf(url)]; if (!list || !root) return 0;
  let n = 0;
  root.traverse((o) => { if (!o.isMesh) return; for (const d of list) { if (![].concat(o.material).some((m) => m?.name === d.mat)) continue;
    if (d.when && !has[d.when]) continue;
    if (d.off) { o.visible = false; n++; continue; }
    if (d.on) { let under = null; root.traverse((q) => { if (q.isMesh && q !== o && !under && [].concat(q.material).some((m) => m?.name === d.on)) under = q; }); if (under && !o.geometry.userData.mended) { o.geometry.userData.mended = true; if (lay(o.geometry, under.geometry, d)) n++; } continue; }
    if (d.under) { if (d.mesh.test(o.name) && !o.geometry.userData.mended) { o.geometry.userData.mended = true; if (cut(o.geometry, d)) n++; } continue; }
    // (the geometry is shared by every copy of the body: moved once)
    const g = o.geometry, uv = g?.attributes?.uv; if (!uv || g.userData.mended) continue; g.userData.mended = true; let k = 0;
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); if (u >= d.u[0] && u <= d.u[1] && v >= d.v[0] && v <= d.v[1]) { uv.setX(i, d.to); k++; } }
    if (k) { uv.needsUpdate = true; n++; } } });
  return n;
}
function cut(g, { mid, under }) {
  const P = g.attributes.position, I = g.index; if (!I) return 0; const off = (i) => { const y = P.getY(i), r = Math.hypot(P.getX(i) - mid[0], P.getZ(i) - mid[1]); return under.some(([h, far]) => y < h && r > far); }, keep = [];
  for (let k = 0; k < I.count; k += 3) { const a = I.getX(k), b = I.getX(k + 1), c = I.getX(k + 2); if (!(off(a) && off(b) && off(c))) keep.push(a, b, c); }
  const gone = (I.count - keep.length) / 3; if (gone) g.setIndex(new I.constructor(new I.array.constructor(keep), 1)); return gone;
}
function lay(g, under, { by, move = {}, tuck = [] }) {
  const L = g.attributes, C = under.attributes, P = L.position, Q = C.position, I = under.index; if (!P || !Q || !I) return 0;
  for (const k in move) for (const i of [+k, +k + 1]) if (i < P.count) { P.setX(i, P.getX(i) + move[k][0]); P.setY(i, P.getY(i) + move[k][1]); }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (let i = 0; i < P.count; i++) { x0 = Math.min(x0, P.getX(i)); x1 = Math.max(x1, P.getX(i)); y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); }
  const X = new Float32Array(Q.count * 3); for (let i = 0; i < Q.count; i++) { X[i * 3] = Q.getX(i); X[i * 3 + 1] = Q.getY(i); X[i * 3 + 2] = Q.getZ(i); }
  const T = []; for (let k = 0; k < I.count; k += 3) { const a = I.getX(k), b = I.getX(k + 1), c = I.getX(k + 2), xs = [X[a * 3], X[b * 3], X[c * 3]], ys = [X[a * 3 + 1], X[b * 3 + 1], X[c * 3 + 1]]; if (Math.max(...xs) >= x0 && Math.min(...xs) <= x1 && Math.max(...ys) >= y0 && Math.min(...ys) <= y1) T.push([a, b, c]); }
  let n = 0; const laid = new Set();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i); let z = -Infinity, near = -1;
    for (const [a, b, c] of T) { const ax = X[a * 3], ay = X[a * 3 + 1], bx = X[b * 3], by1 = X[b * 3 + 1], cx = X[c * 3], cy = X[c * 3 + 1], A = (bx - ax) * (cy - ay) - (cx - ax) * (by1 - ay); if (!A) continue;
      const u = ((bx - x) * (cy - y) - (cx - x) * (by1 - y)) / A, t = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / A, w = 1 - u - t; if (u < 0 || t < 0 || w < 0) continue;
      const h = u * X[a * 3 + 2] + t * X[b * 3 + 2] + w * X[c * 3 + 2]; if (h > z) { z = h; near = u >= t && u >= w ? a : t >= w ? b : c; } }
    if (near < 0) continue; P.setZ(i, z + by); n++; laid.add(i);
    for (const k of ['skinIndex', 'skinWeight']) if (L[k] && C[k]) L[k].setXYZW(i, C[k].getX(near), C[k].getY(near), C[k].getZ(near), C[k].getW(near));
  }
  // (its points come two by two along it: drawn tight over a dip, as a ribbon is)
  if (n) for (let r = 0; r < 4; r++) for (let i = 2; i < P.count - 2; i++) if (Math.abs(P.getY(i - 2) - P.getY(i + 2)) < 0.08) P.setZ(i, Math.max(P.getZ(i), (P.getZ(i - 2) + P.getZ(i + 2)) / 2));
  for (const k of tuck) for (const i of [k, k + 1]) if (laid.has(i)) P.setZ(i, P.getZ(i) - by - 0.023);
  if (n) for (const k of ['position', 'skinIndex', 'skinWeight']) if (L[k]) L[k].needsUpdate = true; return n;
}
