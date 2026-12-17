// Goonstown, the Mayor cut: the cars on a wet neon street (wagmi/storyrun/carfinish.js, carstreet.js, carmove.js). What is pure is
// run; what needs a page is read: it must stay off where nobody asked for it, and never change a shader in the middle of a drive.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { moveOf, streets, FLASH, STANDS } from '../wagmi/storyrun/carmove.js';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const FIN = read('wagmi/storyrun/carfinish.js'), STREET = read('wagmi/storyrun/carstreet.js'), STREETS = read('wagmi/storyrun/streets.js'), HC = read('wagmi/storyrun/vehicles/hotel-cars.js'), FC = read('wagmi/fleet-car.js'), FM = read('cities/sf/js/fleet-models.js'), HERO = read('wagmi/crash/herolight.js'), PROBE = read('cities/sf/js/street-probe.js');
// a car driven along +z from v0, its speed changed by a(t) m/s², turned by w(t) rad/s
const drive = (secs, v0, a = () => 0, w = () => 0, braking = null) => { const r = { x: NaN }, dt = 1 / 60, seen = []; let x = 0, z = 0, h = 0, v = v0; for (let t = 0; t < secs; t += dt) { v = Math.max(0, v + a(t) * dt); h += w(t) * dt; x += Math.sin(h) * v * dt; z += Math.cos(h) * v * dt; moveOf(r, x, z, h, dt, braking ? braking(t) : null); seen.push({ t, v, ...r }); } return seen; };
const at = (s, t) => s.reduce((p, q) => (Math.abs(q.t - t) < Math.abs(p.t - t) ? q : p));

test('a hunted car\'s brake lamps: dark at a steady speed and on the gas, lit as it slows, out again as it goes on', () => {
  const steady = drive(3, 20); assert.ok(steady.every((r) => r.brake < 0.02)); assert.ok(Math.abs(at(steady, 2.5).v - 20) < 0.2);
  assert.ok(drive(3, 8, () => 5).every((r) => r.brake < 0.02), 'on the gas');
  assert.ok(at(drive(3, 24, (t) => (t > 1 ? -1.4 : 0)), 2.5).brake < 0.05, 'coasting');
  const s = drive(5, 24, (t) => (t > 1 && t < 2.5 ? -7 : 0)); assert.ok(at(s, 0.95).brake < 0.02); assert.ok(at(s, 1.35).brake > 0.85, 'a third of a second into it'); assert.ok(at(s, 2.4).brake > 0.95); assert.ok(at(s, 3.3).brake < 0.05, 'off the brake');
});

test('it stands with its foot down a while after it stops; a parked car and one just put there are dark', () => {
  const s = drive(STANDS + 6, 12, (t) => (t > 1 ? -8 : 0)); assert.ok(at(s, 5).brake > 0.95); assert.ok(at(s, STANDS + 5).brake < 0.05);
  assert.ok(drive(2, 0).every((r) => r.brake === 0));
  const r = { x: NaN }; moveOf(r, 0, 0, 0, 1 / 60); moveOf(r, 0, 300, 0, 1 / 60); assert.equal(r.v, 0); assert.equal(r.brake, 0);
});

test('the player\'s own pedal is believed over how his car moves', () => {
  assert.ok(at(drive(2, 20, () => 0, () => 0, (t) => t > 1), 1.5).brake > 0.95); assert.ok(drive(2, 20, () => -9, () => 0, () => false).every((r) => r.brake < 0.02));
});

test('the turn signal: the side it turns to at a corner\'s pace, off on a bend at speed, flashing', () => {
  const left = drive(3, 8, () => 0, (t) => (t > 0.5 && t < 2 ? 0.8 : 0)), right = drive(3, 8, () => 0, (t) => (t > 0.5 && t < 2 ? -0.8 : 0));
  assert.equal(at(left, 1.5).side, 1); assert.equal(at(right, 1.5).side, -1); assert.equal(at(left, 0.4).side, 0); assert.equal(drive(5, 8, () => 0, (t) => (t < 1 ? 0.8 : 0)).at(-1).side, 0);
  assert.ok(drive(3, 26, () => 0, () => 0.5).every((r) => r.side === 0)); const on = left.filter((r) => r.side && r.phase < FLASH).length, off = left.filter((r) => r.side && r.phase >= FLASH).length; assert.ok(on > 10 && off > 10);
});

test('his street: the one he is on and heads along, kept to across a corner; the streets crossing at its ends', () => {
  // (two streets 14 m and 10 m wide crossing at 0, 0)
  const G = { nodes: [0, -100, 0, 0, 0, 100, -100, 0, 100, 0], links: [[0, 1, 0, 14, 2, 0, [], 0], [1, 2, 0, 14, 2, 0, [], 0], [3, 1, 1, 10, 2, 0, [], 0], [1, 4, 1, 10, 2, 0, [], 0]] }, S = streets(G);
  const a = S.near(3, 40, 0); assert.equal(a.name, 0); assert.equal(S.near(40, 2, Math.PI / 2).name, 1); assert.equal(S.near(1, 1, Math.PI / 2).name, 1); assert.equal(S.near(1, 1, 0).name, 0);
  assert.equal(S.near(3, 3, Math.PI / 4, 0).name, 0); assert.equal(S.near(3, 3, Math.PI / 4, 1).name, 1); assert.equal(S.near(900, 900, 0), null);
  const E = S.ends(a); assert.equal(E.filter(Boolean).length, 1); assert.deepEqual(E.find(Boolean).map((v) => +v.toFixed(2)), [0, 0, 8.4]);
});

test('off unless the world asks, on a machine for it: no phone, no WebGL 2, no other world', () => {
  assert.match(FIN, /StreetMirror\?\.wanted\?\.\(\) && streetsWanted\(def\)/); assert.match(FIN, /if \(!car \|\| !finishWanted\(\)\) return null;/); assert.match(FIN, /export function startCars\(W\) \{\n  if \(!finishWanted\(\)\) return null;/);
  assert.match(FC, /const ownFace = finishWanted\(\) && model\.id === 'muscle69';/); assert.match(FM, /const shape|shape = o\.hero && o\.ownFace \? fine : plain/); assert.match(HERO, /const finished = finishWanted\(\)/); assert.match(HERO, /if \(hero && !finished && U\.night/);
  assert.match(FM, /head: o\.hero && o\.ownFace \? HEAD_LENS/); assert.match(HC, /if \(car\) finishCar\(THREE, car, \{ id: T \? id0 : car\.id, meta: car\.meta \}\);/);
});

test('no shader is changed once a car is built: nothing here marks a material to be made again', () => {
  for (const [n, s] of [['carfinish', FIN], ['carstreet', STREET]]) for (const l of s.split('\n')) if (/needsUpdate/.test(l)) assert.match(l, /instanceMatrix\.needsUpdate|z\.needsUpdate|bodies\.needsUpdate/, n + ': ' + l.slice(0, 120));
  assert.doesNotMatch(FIN + STREET, /castShadow = !|new THREE\.(Point|Spot|Directional|Hemisphere|RectArea|Ambient)Light/);
});

test('the live cube stands down, kept for a look beside it; the cars left out of the road\'s picture are put back after it', () => {
  assert.match(STREETS, /P\.set\(\{ k: cube \|\| !cars \? S\.k : 0/); assert.match(STREETS, /\[\?&\]carcube=1/); assert.match(PROBE, /if \(window\.NYC\.afterMirror\) window\.NYC\.afterMirror\(\);/); assert.match(FIN, /n\.afterMirror = back;/);
});
