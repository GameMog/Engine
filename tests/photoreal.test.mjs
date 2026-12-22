// A person finished further (21 Dec, Goonstown's Jenna): only a cast entry with `photoreal` is touched, and ?photoreal=0 turns it off.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('photoreal: only a person whose cast entry asks for it is finished further', () => {
  const cast = read('wagmi/storyrun/cast.js'), pack = read('wagmi/storyrun/pack.js'), polish = read('wagmi/storyrun/polish.js');
  assert.match(cast, /polishBody\(inner, c\.photoreal \? \{ pr: c\.photoreal \} : undefined\)/);
  assert.match(pack, /polishBody\(g\.scene, hero\.photoreal \? \{ pr: hero\.photoreal \} : undefined\)/);
  // (polishBody's default is no photoreal at all, and its upgrade runs only under it, never on the r8 path, and not with ?photoreal=0)
  assert.match(polish, /cloth = true, pr = null \} = \{\}\) \{/);
  assert.match(polish, /if \(pr && !r8 && PR_ON\) \{ const u = prUpgrade\(m, n, o, msaa\);/);
  assert.match(polish, /const PR_ON = !\(typeof location !== 'undefined' && \/\[\?&\]photoreal=0\\b\/\.test\(location\.search\)\);/);
  // (its materials keep programs of their own: the rig's photoreal share is keyed apart from everybody else's)
  assert.match(polish, /'\|charrig' \+ \(pr \? '\|pr' : ''\) \+ \(fur \? '\|fur' : ''\)/);
});

test('photoreal: the rig changes nothing for a material without it', () => {
  const light = read('wagmi/storyrun/charlight.js');
  assert.match(light, /export function rigDirect\(model, builder, \{ hair = false, pr = false, fur = false \} = \{\}\) \{/);
  // (without pr every light is the rig's own colour, as before; the photoreal share and tint only multiply under pr)
  assert.match(light, /s = \(c, u\) => \(pr \? w0\(c\)\.mul\(u\) : w0\(c\)\)/);
  assert.match(light, /lightColor: pr \? s\(RIG\.keyCol, P\.key\)\.mul\(P\.tint\) : s\(RIG\.keyCol, P\.key\)/);
  assert.match(light, /PR_LEVELS: \{ play: \[1, 0\.8, 1, 1\]/);
});
