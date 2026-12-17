// Mog City: a line's own face (wagmi/face-clip.js): one file of every line's lips, jaw, brows and lids, read by the line's id and the
// recording's own time; a line it does not hold has none (the letters and the loudness, as before).
//
//   node --test tests/face-clip.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readFaceClips, lineKey } from '../wagmi/face-clip.js';

const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
// one line, two shapes, four frames: the jaw 0, 0.2, 0.4, 0; a brow under its rest
function file(id, shapes, fps = 30, step = 0.01, zero = 40) {
  const names = Object.keys(shapes), n = shapes[names[0]].length, data = [];
  for (const k of names) { let was = 0; for (const x of shapes[k]) { const b = Math.round(x / step) + zero; data.push((b - was + 256) & 255); was = b; } }
  const head = new TextEncoder().encode(JSON.stringify({ fps, step, zero, names, lines: { [lineKey(id)]: [0, n, names.map((_, i) => i)] } })), u8 = new Uint8Array(4 + head.length + data.length);
  new DataView(u8.buffer).setUint32(0, head.length, true); u8.set(head, 4); u8.set(data, 4 + head.length); return u8;
}

test('a line reads back by its id, between two frames too, and never past its ends', () => {
  const F = readFaceClips(file('pack:dana|fourteen weeks', { jawOpen: [0, 0.2, 0.4, 0], browInnerUp: [-0.3, -0.3, 0, 0.1] })), c = F.get('pack:dana|fourteen weeks');
  assert.equal(F.size, 1); assert.deepEqual(c.names, ['jawOpen', 'browInnerUp']); assert.ok(Math.abs(c.secs - 0.1) < 1e-9);
  const at = (t) => Object.fromEntries(Object.entries(c.at(t)).map(([k, v]) => [k, +v.toFixed(3)]));
  assert.deepEqual(at(0), { jawOpen: 0, browInnerUp: -0.3 }); assert.deepEqual(at(1 / 30), { jawOpen: 0.2, browInnerUp: -0.3 }); assert.deepEqual(at(1.5 / 30), { jawOpen: 0.3, browInnerUp: -0.15 }); assert.deepEqual(at(9), { jawOpen: 0, browInnerUp: 0.1 }); assert.deepEqual(at(-1), at(0));
});
test('a line it does not hold has no face, and what an earlier line moved is let go of', () => {
  const F = readFaceClips(file('pack:jake|yes', { jawOpen: [0.2, 0.2] })); assert.equal(F.get('pack:jake|no'), null);
  const out = { mouthPucker: 0.7 }; F.get('pack:jake|yes').at(0, out); assert.equal(out.mouthPucker, 0); assert.ok(Math.abs(out.jawOpen - 0.2) < 1e-9);
});
test("a release met half way: no name a browser's ten-minute-old copy lacks is needed to start a story or to speak a line", () => {
  assert.match(src('wagmi/storyrun/polish.js'), /import \* as light from '\.\/charlight\.js';/); assert.doesNotMatch(src('wagmi/storyrun/polish.js'), /import \{[^}]*\bPLUS\b[^}]*\} from/);
  assert.match(src('wagmi/face.js'), /clip && VO\.clock \? VO\.clock\(e\) : null/); assert.match(src('wagmi/storyrun/cast.js'), /importRetry\(\(\) => import\('\.\.\/face-clip\.js'\)\)/);
});
test("the people drawn the new way only in a world that asks: one that carries its lines' faces", () => {
  const P = src('wagmi/storyrun/polish.js'), K = src('wagmi/storyrun/pack.js'), C = src('wagmi/storyrun/cast.js');
  assert.match(K, /window\.NYC\.peopleNew = typeof def\.faces === 'string';/); assert.match(P, /const plus = \(\) => PLUS && globalThis\.window\?\.NYC\?\.peopleNew === true;/);
  assert.equal((P.match(/\bPLUS\b/g) || []).length, 3, 'PLUS itself is asked by plus() alone (its line, and light.PLUS twice on them)');
  assert.match(C, /if \(globalThis\.window\?\.NYC\?\.peopleNew\) \{ f\.seat\?\.restore\(\);/);
});
