// Mog City story runner: a face stored in pieces, put together again so that it can talk. ../face.js makes the mouth, the lids and the looks
// of a body that brings none from the body itself, and needs the skin, the eyes, the lashes and the teeth on ONE list of points, as the
// forge makes them. A body packed smaller afterwards has them apart: every part its own list, in units of its own (Goonstown's Gary, the
// hearing's Chair, some of the diners), or the skin thinned out and the rest left on the old list (nearly every body made for phones).
// face.js then found no eyes, made nothing and said nothing: lips that never moved through a whole line, eyes that never blinked.
// (24 Dec, measured on a live GOON ZOOM: Gary's voice up to 0.8, his mouth 0.00.)
//   lipsOf(url) -> where a body's lips meet, by its file, for the few whose lips face.js's own finder does not see: they meet with no step between
//   them, or were thinned to nothing (the phones'). Without it the jaw is split at a fixed height, on Gary's upper lip, and both lips go down
//   together. In metres under the eyes' middles and ahead of the eyes' fronts, as a cast's face.fix; it goes before that one, which was measured on
//   the person's usual body.
//   A mask painted on the skin is a piece of the skin of its own, skin again once it is taken off (wardrobe.js unmask: Goonstown's Kessler), and
//   the lips are in that piece, where face.js asks only the skin's first: the pieces are made one there.
//   joinFace(inner) -> how many parts were joined (0: nothing to do). Just before the face is made; the pose, the bones, the materials
//   and every other part of the body stay as they are. In metres afterwards, its own units kept in each part's bindMatrix.
import * as THREE from 'three/webgpu';

const FACE = /^(skin|eyes|brows|lashes|teethUp|teethLow|tongue)$/, OWN = /^(jawOpen|eyeBlinkLeft)$/;
const GARY = { parting: 0.0758, lipZ: 0.0088, chin: 0.122 };
export const LIPS = {
  '551b91e4a52895c33578f06d66acc3ffba9ec9955ccfb031e3ffef9f8190848e': GARY,
  'a15304831fcf25966c4fd2f146963faa41550753ccc6342fee660f0640aa68a0': GARY, // (the body phones get)
  '1b80f840e44045991904c3aeee4f9ac8a9e51382c7cd079cc11a6e60a59037ed': { parting: 0.0753, lipZ: 0.0164, chin: 0.1198 }, // (Marcus on phones, as his whole body has them)
  '3533b731563faea191c058e69d81d635c96a4847800e712bf82ad28bcec2949e': { parting: 0.0637, lipZ: 0.0126, chin: 0.1052 }, // (Rosa on phones)
  fecdaac748cdd58421bbf2afb3136727520686479f3b6bd2b69b7165b0006c72: { parting: 0.0751, lipZ: 0.0108, chin: 0.1206 }, // (Ruiz in his other clothes, chapter 10)
  bf8bf66140aa5bf2e5e53e3f2d0f5779860c36b9c8507cfd5c4f5e3df7d1a2fb: { parting: 0.0753, lipZ: 0.0088, chin: 0.1198 }, // (the same on phones)
};
export const lipsOf = (url) => { const k = /([0-9a-f]{64})\.glb/.exec(String(url || ''))?.[1]; return k && LIPS[k] ? { ...LIPS[k] } : null; };
const listOf = (m) => m.geometry.attributes.position;
// (every part of a copied body has a skeleton object of its own, over the same bones)
const sameBones = (a, b) => a.skeleton === b.skeleton || (a.skeleton.bones.length === b.skeleton.bones.length && a.skeleton.bones.every((o, i) => o === b.skeleton.bones[i]) && a.skeleton.boneInverses.every((m, i) => m.equals(b.skeleton.boneInverses[i])));

export function joinFace(inner) {
  let skin = null, eyes = null, own = false; const all = [];
  inner.traverse((o) => {
    if (!o.isSkinnedMesh || !o.geometry?.index || !listOf(o)) return; all.push(o);
    const n = o.material?.name; if (n === 'skin') skin ||= o; else if (n === 'eyes') eyes ||= o;
    if (o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).some((k) => OWN.test(k))) own = true;
  });
  if (own || !skin || !eyes) return 0;
  return (listOf(skin) === listOf(eyes) ? 0 : join(skin, eyes, all)) + oneSkin(skin, eyes, all);
}

// the lips in another piece of the skin than the first: that piece drawn with the first from now on
function oneSkin(skin, eyes, all) {
  const P = listOf(skin), g0 = skin.geometry, more = all.filter((m) => m !== skin && (m.material === skin.material || (m.material?.name === 'skin' && m.material.map === skin.material.map)) && listOf(m) === P && sameBones(m, skin) && m.bindMatrix.equals(skin.bindMatrix) && m.geometry.index.count); if (!more.length || listOf(eyes) !== P) return 0;
  let y0 = Infinity, y1 = -Infinity, z1 = -Infinity; for (const i of eyes.geometry.index.array) { y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); z1 = Math.max(z1, P.getZ(i)); }
  const ey = (y0 + y1) / 2, lips = (m) => m.geometry.index.array.some((i) => Math.abs(P.getX(i)) < 0.012 && ey - P.getY(i) > 0.056 && ey - P.getY(i) < 0.09 && P.getZ(i) > z1 - 0.012);
  if (lips(skin) || !more.some(lips)) return 0;
  const I = [skin, ...more].map((m) => m.geometry.index.array), ix = new (P.count > 65535 ? Uint32Array : Uint16Array)(I.reduce((n, a) => n + a.length, 0)); let k = 0; for (const a of I) { ix.set(a, k); k += a.length; }
  const g = new THREE.BufferGeometry(); g.name = g0.name; g.setIndex(new THREE.BufferAttribute(ix, 1)); g.userData = { ...g0.userData };
  // (what a piece has of its own (polish.js p2skin) goes along, for the points only it draws)
  for (const a of new Set([skin, ...more].flatMap((m) => Object.keys(m.geometry.attributes)))) {
    const own = [skin, ...more].map((m) => m.geometry.attributes[a]); if (own.every((A) => A === own[0])) { g.setAttribute(a, own[0]); continue; }
    const like = own.find((A) => A), c = like.itemSize, arr = new Float32Array(P.count * c), had = new Uint8Array(P.count); I.forEach((ix1, n) => { const A = own[n]; if (A) for (const i of ix1) if (!had[i]) { had[i] = 1; for (let q = 0; q < c; q++) arr[i * c + q] = A.getComponent(i, q); } }); g.setAttribute(a, new THREE.BufferAttribute(arr, c));
  }
  delete g.userData.joinedFace; delete g.userData.face;
  skin.geometry = g; for (const m of more) m.removeFromParent(); return more.length;
}

// the face's parts on one list of points
function join(skin, eyes, all) {
  // (the parts: the face's, and whatever else is drawn from the same lists (a mask over the skin); only what hangs on the skin's own bones)
  const same = (m) => sameBones(m, skin);
  const lists = new Set(all.filter((m) => FACE.test(m.material?.name || '') && same(m)).map(listOf)), parts = all.filter((m) => lists.has(listOf(m)) && same(m) && m.bindMatrix.equals(skin.bindMatrix));
  if (!parts.includes(eyes) || !parts.includes(skin)) return 0;
  // (its units: a bone's bind frame is one metre long in a body made in metres; the middle of the face where the head bone is)
  const hi = skin.skeleton.bones.findIndex((b) => b.name === 'head'); if (hi < 0) return 0;
  const rest = new THREE.Matrix4().multiplyMatrices(skin.skeleton.boneInverses[hi], skin.bindMatrix), s = Math.cbrt(Math.abs(rest.determinant())); if (!(s > 0.05 && s < 20)) return 0;
  const units = Math.abs(s - 1) > 1e-3, mid = new THREE.Vector3().setFromMatrixPosition(rest.invert()), dx = units ? -mid.x * s : 0, k = units ? s : 1;
  // (made once for a body, however many of it stand about)
  const memo = skin.geometry.userData.joinedFace;
  let made = memo && memo.from.length === parts.length && memo.from.every((g, i) => g === parts[i].geometry) ? memo.to : null;
  if (!made) {
    const where = new Map(), src = []; let n = 0;
    // (each point from the first part that draws it: two parts on one list may each have a shading of their own, polish.js p2skin)
    for (const P of lists) { const to = new Int32Array(P.count).fill(-1); for (const m of parts) if (listOf(m) === P) for (const i of m.geometry.index.array) if (to[i] < 0) { to[i] = n++; src.push([m.geometry, i]); } where.set(P, to); }
    const names = new Map(); for (const [g] of new Map(src.map(([g]) => [g, g]))) for (const [a, A] of Object.entries(g.attributes)) if (!names.has(a)) names.set(a, A.itemSize);
    const joined = {};
    for (const [a, size] of names) {
      const arr = a === 'skinIndex' ? new Uint16Array(n * size) : new Float32Array(n * size); if (a === 'color') arr.fill(1); let had = null, A = null;
      for (let v = 0; v < n; v++) { const [g, i] = src[v]; if (g !== had) { had = g; A = g.attributes[a]; if (A && A.itemSize !== size) A = null; } if (!A) continue; for (let c = 0; c < size; c++) arr[v * size + c] = A.getComponent(i, c); }
      if (a === 'position' && units) for (let v = 0; v < n; v++) { arr[v * 3] = arr[v * 3] * k + dx; arr[v * 3 + 1] *= k; arr[v * 3 + 2] *= k; }
      if (a === 'skinWeight') for (let v = 0; v < n; v++) { let w = 0; for (let c = 0; c < size; c++) w += arr[v * size + c]; if (w > 0.2) for (let c = 0; c < size; c++) arr[v * size + c] /= w; }
      joined[a] = new THREE.BufferAttribute(arr, size);
    }
    made = parts.map((m) => { const g0 = m.geometry, g = new THREE.BufferGeometry(), to = where.get(listOf(m)), I = g0.index.array, ix = n > 65535 ? new Uint32Array(I.length) : new Uint16Array(I.length); for (let i = 0; i < I.length; i++) ix[i] = to[I[i]];
      g.name = g0.name; g.setIndex(new THREE.BufferAttribute(ix, 1)); for (const a in joined) g.setAttribute(a, joined[a]); for (const q of g0.groups) g.addGroup(q.start, q.count, q.materialIndex); g.drawRange = { ...g0.drawRange }; const { joinedFace, ...rest } = g0.userData; g.userData = rest; return g; });
    skin.geometry.userData.joinedFace = { from: parts.map((m) => m.geometry), to: made };
  }
  // (their own units again, on the way to the bones: P = k p + dx, so p = (P - dx) / k)
  const back = new THREE.Matrix4().makeScale(1 / k, 1 / k, 1 / k).setPosition(-dx / k, 0, 0);
  parts.forEach((m, i) => { m.geometry = made[i]; if (units) { m.bindMatrix.multiply(back); m.bindMatrixInverse.copy(m.bindMatrix).invert(); } m.boundingSphere = null; m.boundingBox = null; });
  return parts.length;
}
