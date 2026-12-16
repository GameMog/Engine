import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// (quarry.js imports the seat helper, a browser module: its plain functions are read out of its source)
const src = readFileSync(new URL('../wagmi/storyrun/quarry.js', import.meta.url), 'utf8').replace(/^import .*$/m, '').replace(/export /g, '');
const { quarrySpeed, along, QUARRY } = new Function(src + '; return { quarrySpeed, along, QUARRY };')();
test('the quarry: away when he is on it, back to him when he is not, never over its top', () => {
  assert.ok(quarrySpeed(4, 25) > 25); assert.ok(quarrySpeed(45, 25) < 25); assert.equal(quarrySpeed(95, 25), 5); assert.ok(quarrySpeed(0, 60) <= QUARRY.vmax); assert.ok(quarrySpeed(5, 0) >= 10);
});
test('along a route: on from the nearest point, past a corner, its end said', () => {
  const r = [[0, 0], [0, 10], [10, 10]];
  const a = along(r, 1, 2, 4); assert.ok(a.x === 0 && Math.abs(a.z - 6) < 1e-9 && !a.end); const b = along(r, 0, 8, 6); assert.ok(Math.abs(b.x - 4) < 1e-9 && b.z === 10); assert.equal(along(r, 0, 0, 99).end, true);
});
test('no fire, no person hit: the quarry asks for neither', () => { assert.ok(!/explo|ignite|\.fire\(/.test(src)); });
