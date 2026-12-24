// GOON ZOOM, 24 December: Gary's lips never moved. A body packed in pieces has its face joined
// again before it is made to talk (wagmi/storyrun/joinface.js).   node --test tests/goonstown-faces.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = (f) => fs.readFileSync(path.join(ROOT, 'wagmi/storyrun', f), 'utf8');
// (the page has three.js by its import map ('three/webgpu'); here the package's own core, which has the few classes joinface.js uses. Without
// the package only the last test runs)
const at3 = (() => { try { return import.meta.resolve('three'); } catch { return null; } })(), THREE = at3 ? await import(at3).catch(() => null) : null;
const { joinFace } = THREE ? await import('data:text/javascript,' + encodeURIComponent(src('joinface.js').replace("'three/webgpu'", JSON.stringify(at3)))) : {}, opt = { skip: !THREE && 'three is not installed here' };
// a head of bones and parts, in metres; `packed`: its points as a packer leaves them, small whole numbers in units of their own, the way back to
// metres kept with the bones ('bones': what the packers do) or with the parts ('bind')
const K = 1.8923, UP = 0.9317;
const ball = (c, r, seg = 10) => { const g = new THREE.SphereGeometry(r, seg, seg); g.translate(...c); return g; };
function body({ packed = 'bones', shared = false, morphs = false } = {}) {
  const inner = new THREE.Group(), root = new THREE.Bone(), head = new THREE.Bone(), out = {}, D = packed ? new THREE.Matrix4().makeScale(K, K, K).setPosition(0, UP, 0) : new THREE.Matrix4(), back = D.clone().invert(); root.name = 'root'; head.name = 'head'; root.add(head); head.position.set(0, 1.6, 0); inner.add(root); inner.updateMatrixWorld(true);
  const bones = [root, head], inv = bones.map((b) => b.matrixWorld.clone().invert()).map((m) => (packed === 'bones' ? m.multiply(D) : m)), sk = new THREE.Skeleton(bones, inv);
  const parts = { skin: ball([0, 1.62, 0], 0.1, 24), eyes: ball([0.032, 1.66, 0.085], 0.012), lashes: ball([-0.032, 1.66, 0.09], 0.012), clothes: ball([0, 1.2, 0], 0.2) };
  for (const [name, g] of Object.entries(parts)) {
    const n = g.attributes.position.count; g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(n * 4).map((_, i) => (i % 4 ? 0 : name === 'clothes' ? 0 : 1)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(n * 4).map((_, i) => (i % 4 ? 0 : 255)), 4, true));
    if (packed) { g.applyMatrix4(back); const P = g.attributes.position, a = new Int16Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = Math.round(P.array[i] * 32767); g.setAttribute('position', new THREE.BufferAttribute(a, 3, true)); if (name === 'lashes') g.deleteAttribute('uv'); }
    const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ name })); inner.add(m); m.bind(sk, packed === 'bind' ? D : new THREE.Matrix4()); out[name] = m;
  }
  if (shared) for (const k of ['eyes', 'lashes']) out[k].geometry.setAttribute('position', out.skin.geometry.attributes.position);
  if (morphs) out.skin.morphTargetDictionary = { jawOpen: 0 };
  return { inner, root, head, out };
}
const drawn = (m) => { const I = m.geometry.index.array, v = new THREE.Vector3(), r = []; m.updateMatrixWorld(true); m.skeleton.update(); for (const i of I) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); r.push(v.x, v.y, v.z); } return r; };
const most = (a, b) => a.reduce((s, x, i) => Math.max(s, Math.abs(x - b[i])), 0);

test('a face in pieces is put on one list of points, and is drawn exactly where it was, however the head turns', opt, () => {
  for (const packed of ['bones', 'bind']) { const b = body({ packed }), was = {}; b.head.rotation.set(0.2, 0.5, -0.1); b.head.position.x = 0.03; b.inner.position.set(3, 0.4, -7); b.inner.rotation.y = 1.1; b.inner.updateMatrixWorld(true);
  for (const k in b.out) was[k] = drawn(b.out[k]);
  const cloth = b.out.clothes.geometry; assert.equal(joinFace(b.inner), 3);
  for (const k in b.out) assert.ok(most(drawn(b.out[k]), was[k]) < 2e-5, `${k} moved by ${most(drawn(b.out[k]), was[k])} m`);
  const P = b.out.skin.geometry.attributes.position; for (const k of ['eyes', 'lashes']) assert.equal(b.out[k].geometry.attributes.position, P); assert.equal(b.out.clothes.geometry, cloth, 'the clothes are left alone');
  for (const k of ['skin', 'eyes', 'lashes']) for (const a of ['normal', 'uv', 'skinIndex', 'skinWeight']) assert.equal(b.out[k].geometry.attributes[a]?.count, P.count, `${k} ${a}`); }
});

test('its points are in metres afterwards, whatever the file kept them in: the mouth is looked for by millimetres', opt, () => {
  for (const packed of ['bones', 'bind']) { const b = body({ packed }); joinFace(b.inner); const g = b.out.eyes.geometry, P = g.attributes.position, v = new THREE.Vector3(), box = new THREE.Box3(); for (const i of g.index.array) box.expandByPoint(v.fromBufferAttribute(P, i));
  box.getSize(v); assert.ok(Math.abs(v.x - 0.024) < 4e-4 && Math.abs(v.y - 0.024) < 4e-4, `an eye ${(v.x * 1000).toFixed(1)} mm across`); box.getCenter(v); assert.ok(Math.abs(v.x - 0.032) < 3e-4 && Math.abs(v.y - (1.66 - UP)) < 3e-3, `at ${v.x.toFixed(4)}, ${v.y.toFixed(4)}`); }
});

test('nothing is done to a body whose face is whole, or that brings its own movement, and a second time changes nothing', opt, () => {
  const whole = body({ packed: false, shared: true }), g = whole.out.skin.geometry; assert.equal(joinFace(whole.inner), 0); assert.equal(whole.out.skin.geometry, g);
  const own = body({ morphs: true }); assert.equal(joinFace(own.inner), 0);
  const b = body(); assert.equal(joinFace(b.inner), 3); const now = b.out.skin.geometry; assert.equal(joinFace(b.inner), 0); assert.equal(b.out.skin.geometry, now);
});

test('two people in the same body share one joined face, made once', opt, () => {
  const a = body(), b = body(); for (const k in b.out) b.out[k].geometry = a.out[k].geometry; joinFace(a.inner); joinFace(b.inner);
  for (const k of ['skin', 'eyes', 'lashes']) assert.equal(a.out[k].geometry, b.out[k].geometry);
});

test('lips that are in another piece of the skin (a painted mask, taken off) go with the first piece, every triangle still drawn once', opt, () => {
  for (const whole of [false, true]) {
    const b = body(); if (whole) joinFace(b.inner); const S0 = b.out.skin, P = S0.geometry.attributes.position, up = UP, k = whole ? 1 : K, at = (i) => [P.getX(i) * k, P.getY(i) * k + up, P.getZ(i) * k], I = [...S0.geometry.index.array], face = [], rest = [];
    for (let i = 0; i < I.length; i += 3) { const t = I.slice(i, i + 3); (t.some((v) => at(v)[1] < 1.615 && at(v)[2] > 0.05) ? face : rest).push(...t); }
    const piece = (ix) => { const g = new THREE.BufferGeometry(); for (const a in S0.geometry.attributes) g.setAttribute(a, S0.geometry.attributes[a]); g.setIndex(ix); return g; };
    const mask = new THREE.SkinnedMesh(piece(face), S0.material); mask.bind(S0.skeleton, S0.bindMatrix.clone()); S0.geometry = piece(rest); b.inner.add(mask);
    const own = (m, x) => m.geometry.setAttribute('p2skin', new THREE.BufferAttribute(new Float32Array(P.count * 3).fill(x), 3)); own(S0, 1); own(mask, 2);
    const was = [...drawn(S0), ...drawn(mask)].length; assert.ok(face.length > 30 && rest.length > 30); assert.ok(joinFace(b.inner) >= 1); assert.equal(mask.parent, null, 'the piece is drawn with the first now'); assert.equal(drawn(S0).length, was);
    { const A = S0.geometry.attributes.p2skin; let one = 0, two = 0; for (const i of new Set(S0.geometry.index.array)) { const x = A.getX(i); assert.ok(x === 1 || x === 2); x === 1 ? one++ : two++; } const r = new Set(rest), f = new Set(face.filter((i) => !r.has(i))); assert.deepEqual([one, two], [r.size, f.size], 'each piece keeps its own shading'); }
    if (whole) { const A = S0.geometry.attributes.p2skin, r = new Set(rest); assert.ok(face.every((i) => A.getX(i) === (r.has(i) ? 1 : 2)) && rest.every((i) => A.getX(i) === 1), 'each piece keeps its own shading'); }
    assert.equal(S0.geometry.attributes.position, b.out.eyes.geometry.attributes.position, 'still one list for the whole face'); const now = S0.geometry; assert.equal(joinFace(b.inner), 0); assert.equal(S0.geometry, now);
  }
  // (a second piece without the lips, a forged body's neck, stays as it is)
  const n = body({ packed: false, shared: true }), g = new THREE.BufferGeometry(); for (const a in n.out.skin.geometry.attributes) g.setAttribute(a, n.out.skin.geometry.attributes[a]); g.setIndex([0, 1, 2]); const neck = new THREE.SkinnedMesh(g, n.out.skin.material); neck.bind(n.out.skin.skeleton, n.out.skin.bindMatrix.clone()); n.inner.add(neck);
  assert.equal(joinFace(n.inner), 0); assert.equal(neck.parent, n.inner);
});

test('it runs in the graded look only (Goonstown), before the face is made', () => {
  const s = src('cast.js'), at = s.indexOf('joinFace(inner)'), mk = s.indexOf('face = createFace(W, { speaker: name, inner'); assert.ok(at > 0 && mk > at);
  assert.match(s, /if \(!nat && W\.cineGrade\) try \{ joined = joinFace\(inner\); \}/); assert.equal(s.slice(at, mk + 1800).split('if (joined) await breath();').length, 3, 'a frame let by before its face is built, and after');
  // (and so do the small repairs of a body's own file: Mandi's Revenge has Jay's body too, and keeps it as it is)
  assert.match(s, /if \(!nat && W\.cineGrade\) try \{ mendBody\(inner, url,/); assert.equal(s.split('mendBody(').length, 2);
});
