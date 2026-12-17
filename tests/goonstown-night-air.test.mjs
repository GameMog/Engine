// The neon nights' air and light (wagmi/storyrun/clock.js STREETS, DUSK and AIR; neon.js): the evening goes down without a step
// in it, the night is one night, a storm and an overcast have their own lid, and the signs along a street are not all pink.
//   node --test tests/goonstown-night-air.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lookAt, gradeAt, airAt, duskAt, neonHour, goonHour, EVENINGS } from '../wagmi/storyrun/clock.js';

const E = EVENINGS['hotel-week'];
// (the hour as the clock lights it in a neon world whose streets are on: clock.js apply)
const lit = (h, day = 3, sky = null) => { const at = { neon: true, streets: 1, day, sky, evenings: E, evenHour: h }, hour = neonHour(h) ?? goonHour(h); return { p: lookAt(hour, at), g: gradeAt(hour, at), a: airAt(h, at) }; };
const hex = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

test('from the sunset to midnight nothing in the light jumps: minute to minute, the key, the fill, the sky and the grade', () => {
  let prev = lit(16.75);
  for (let m = 16 * 60 + 46; m <= 24 * 60 - 1; m++) {
    const q = lit(m / 60), t = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    assert.ok(Math.abs(q.p.sunIntensity - prev.p.sunIntensity) < 0.2, `${t} key ${prev.p.sunIntensity} ${q.p.sunIntensity}`);
    assert.ok(Math.abs(q.p.hemiIntensity - prev.p.hemiIntensity) < 0.12, `${t} fill`); assert.ok(Math.abs(q.p.interiorGlow - prev.p.interiorGlow) < 0.05, `${t} lamps`);
    assert.ok(Math.abs(q.g.exposure - prev.g.exposure) < 0.03 && Math.abs(q.g.bloom - prev.g.bloom) < 0.03, `${t} grade`);
    assert.ok(Math.abs(q.a.dusk - prev.a.dusk) < 0.02, `${t} last light`);
    hex(q.p.hemiSky).forEach((v, i) => assert.ok(Math.abs(v - hex(prev.p.hemiSky)[i]) < 14, `${t} sky`));
    for (const k of ['ember', 'amber', 'cloudB']) q.a[k].forEach((v, i) => assert.ok(Math.abs(v - prev.a[k][i]) < 0.03, `${t} ${k}`));
    prev = q;
  }
});

test("Day Seven's own dusk comes over the neon night and goes again without a step", () => {
  let prev = lit(19.2, 7);
  for (let m = 19 * 60 + 13; m <= 21 * 60 + 30; m++) { const q = lit(m / 60, 7), t = `${Math.floor(m / 60)}:${m % 60}`; assert.ok(Math.abs(q.p.sunIntensity - prev.p.sunIntensity) < 0.75, `${t} key ${prev.p.sunIntensity} ${q.p.sunIntensity}`); assert.ok(Math.abs(q.p.roadWetness - prev.p.roadWetness) < 0.16 && Math.abs(q.p.interiorGlow - prev.p.interiorGlow) < 0.09, `${t} road ${prev.p.roadWetness} ${q.p.roadWetness}`); assert.ok(Math.abs(q.g.exposure - prev.g.exposure) < 0.04, `${t} grade`); prev = q; }
  assert.equal(lit(19.95, 7).p.roadWetness, 0);
});

test('the last light: whole at seven, well up at 19:40, an ember at half past eight, out by 21:30; none by day', () => {
  assert.equal(duskAt(19), 1); assert.ok(duskAt(19.67) > 0.8); assert.ok(duskAt(20.5) > 0.2 && duskAt(20.5) < 0.5); assert.ok(duskAt(21.08) > 0 && duskAt(21.08) < 0.1);
  for (const h of [21.5, 23, 2, 12, 15]) assert.equal(duskAt(h), 0);
  // (the lamps are on and the fill bluer and higher than the night's, never the day's)
  const d = lit(19.67), n = lit(22.67); assert.ok(d.p.interiorGlow >= 1.25 && d.p.hemiIntensity > n.p.hemiIntensity && d.p.sunIntensity < 1); assert.ok(d.a.ember[0] > n.a.ember[0] && d.a.moonK < n.a.moonK);
});

test('with the streets off a neon night is as it was, and a world that is not neon has nothing of it', () => {
  const at = { neon: true, day: 2 }; const p = lookAt(22.67, at), g = gradeAt(22.67, at);
  assert.equal(p.sunColor, 0xcfa6ee); assert.equal(p.hemiIntensity, 1.45); assert.equal(p.fogDensity, 0.0009); assert.equal(p.openSky, undefined); assert.equal(g.bloom > 0.38, true);
  assert.equal(lookAt(22.67).sunColor !== 0xcfa6ee, true); assert.deepEqual(lookAt(19.9, { day: 7, evenings: E, neon: true }), lookAt(19.9, { day: 7, evenings: E }));
});

test('a storm and an overcast night close the cloud, hide the moon and keep only a slit of the day', () => {
  const c = airAt(20), o = airAt(20, { sky: 'overcast' }), s = airAt(20, { sky: 'storm' });
  assert.ok(o.cover > c.cover && s.cover > o.cover && s.moonK === 0 && o.moonK === 0 && s.dusk < o.dusk && o.dusk < c.dusk && s.bank >= o.bank);
});

test('the signs: every name kept, the pink one place in three, no two neighbours alike, every colour with a sign to wear it', () => {
  const src = readFileSync(new URL('../wagmi/storyrun/neon.js', import.meta.url), 'utf8'), from = src.indexOf("const PINK = '#FF2BD6'"), to = src.indexOf('const MAIN = /');
  const { SIGNS, BLADES, TURN, signAt, PINK } = new Function(src.slice(from, to).replace(/export /g, '') + '; return { SIGNS, BLADES, TURN, signAt, PINK };')();
  assert.equal(SIGNS.length, 16); assert.equal(BLADES.length, 8); for (const n of ['Nine Ramen', 'Polk Records', 'Goon Pawn', 'Madam Vera', 'Night Owl']) assert.ok(SIGNS.some((s) => s[0] === n), n);
  assert.equal(TURN.filter((c) => c === PINK).length * 3, TURN.length); TURN.forEach((c, i) => assert.notEqual(c, TURN[(i + 1) % TURN.length]));
  for (const c of new Set(TURN)) assert.ok(SIGNS.some((s) => s[2] === c) && BLADES.some((b) => b[1] === c), c);
  for (let t = -40; t < 40; t++) for (const h of [3, 77, 1234]) { const i = signAt(SIGNS, t, h), j = signAt(BLADES, t, h); assert.ok(SIGNS[i] && BLADES[j]); assert.equal(SIGNS[i][2], BLADES[j][1]); assert.notEqual(SIGNS[i][2], SIGNS[signAt(SIGNS, t + 1, h)][2]); }
});

test('the sky, the lit air and the rain are there only where the wet road is, and are put in before whatever reads them', () => {
  const src = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), page = src('index.html');
  for (const f of ['street-sky.js', 'street-mist.js', 'street-rain.js']) {
    assert.match(src('cities/sf/js/' + f), /const wanted = \(\) => !!window\.NYC\.StreetMirror\?\.wanted\(\);/, f);
    assert.ok(page.indexOf(`sf('${f}')`) > page.indexOf("sf('street-mirror.js')") && page.indexOf(`sf('${f}')`) < page.indexOf("sf('lighting.js')"), f);
  }
  // (a world that does not ask: the sky's own colour, the aerial fog and the weather's own drops, as ever)
  const l = src('cities/sf/js/lighting.js'); assert.match(l, /this\.nightAir = window\.NYC\.StreetSky\?\.wanted\(\) \? window\.NYC\.StreetSky : null;/); assert.match(l, /: clearSky\(\), float\(1\.0\)\)\)\(\);/); assert.match(l, /return \{ color: skyColor, amount \};/);
  assert.match(src('js/weather.js'), /own = R && R\.wanted\(\) \? R\.update\(dt, camera, state\) : false;/); assert.match(src('cities/sf/js/post-processing.js'), /if \(lighting\.nightAir\) lighting\.nightAir\.over\(/);
});
