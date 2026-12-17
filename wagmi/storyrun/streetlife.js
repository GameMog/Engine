// Mog City story runner: STREET LIFE (Goonstown, the Mayor cut, 16 Dec): two things a night street does that this one did
// not. Steam: from the covers in the middle of the main streets, a low drifting plume lit by whatever light it stands in,
// driven through at speed. And the law: a police car with its lights on throws red and blue on the road, the walls and the
// air round it, so he sees them coming on the buildings before he sees the car.
// The steam is two instanced draws (covers, puffs), placed as he goes and put away in a set room and by day; the law's
// lights are two more entries in the street's own light (cities/sf/js/street-light.js) and the mist (street-mist.js). The
// swing from red to blue is slow and soft (under one and a half a second, never a hard flash), and still for a player
// whose system asks for less motion.
//   createStreetLife(W, { k: () => 0..1 }) -> { stats(), stop() } | null
import * as THREE from 'three/webgpu';
import { attribute, uniform, uv, vec2, vec3, vec4, float, fract, sin, cos, pow, mix, smoothstep, clamp, texture, time, positionWorld, cameraPosition, length, abs } from 'three/tsl';
import { world } from '../world/index.js';
import { hashOf } from './neon.js';

const VENTS = 14, PUFFS = 15, R_IN = 170, R_OUT = 210, EVERY = 92, CELL = 130;
const MAIN = /^(POLK|MARKET|GEARY|MISSION|LARKIN|HYDE|LEAVENWORTH|ELLIS|EDDY|TURK|JONES|TAYLOR|POWELL|POST|SUTTER|BUSH|HOWARD|COLUMBUS|GRANT|STOCKTON|VAN NESS|GOLDEN GATE|KEARNY|3RD|4TH|5TH|6TH)\b/;
// a puff's picture: a soft lump of cloud, its edge broken (a canvas, once)
function puffTex() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 26; k++) { const a = rnd() * 6.283, d = rnd() * rnd() * 34, r = 12 + rnd() * 24, px = 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
}
export function createStreetLife(W, { k = () => 1 } = {}) {
  const N = window.NYC, SL = N?.StreetLight, SM = N?.StreetMist, app = W.app, cm = app?.controllerManager, G = N?.GEO?.roadGraph; if (!SL?.wanted?.() || !cm || !G?.links) return null;
  let calm = false; try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* old */ }
  const clock = calm ? float(0) : time; // (for who asks for less motion the plumes stand as they are)
  const uK = uniform(0), n = VENTS * PUFFS;
  // ------------------------------------------------------------------ the steam
  const g = new THREE.PlaneGeometry(1, 1), at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), pr = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAt', at); g.setAttribute('aP', pr);
  for (let i = 0; i < n; i++) pr.setXYZW(i, (i % PUFFS) / PUFFS + (i * 0.137) % 0.06, ((i * 0.618) % 1) * 2 - 1, ((i * 0.377) % 1) * 6.283, 0.8 + ((i * 0.733) % 1) * 0.5);
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, fog: true }), A = attribute('aAt', 'vec4'), P = attribute('aP', 'vec4'), life = fract(P.x.add(clock.mul(0.115))), wind = vec2(0.82, 0.57);
  const drift = pow(life, 1.5).mul(3.4), wob = sin(life.mul(6.2).add(P.z)).mul(life).mul(0.7);
  m.positionNode = vec3(A.x.add(wind.x.mul(drift)).add(wob), A.y.add(pow(life, 0.85).mul(3.3)).add(0.05), A.z.add(wind.y.mul(drift)).add(cos(life.mul(5.1).add(P.z)).mul(life).mul(0.7)));
  m.scaleNode = vec2(mix(float(0.8), float(3.4), pow(life, 0.8)).mul(P.w).mul(A.w)); m.rotationNode = P.z.add(clock.mul(P.y).mul(0.24));
  const lit = SL.sample(vec2(A.x, A.z)), tx = texture(puffTex(), uv()).a;
  m.colorNode = vec3(0.085, 0.066, 0.12).add(lit.mul(0.11)).min(vec3(0.5)).mul(uK);
  const near = length(cameraPosition.sub(positionWorld));
  m.opacityNode = clamp(tx.mul(smoothstep(0, 0.035, life)).mul(pow(float(1).sub(life), 1.3)).mul(smoothstep(4.5, 17, near)).mul(smoothstep(-0.2, 0.3, positionWorld.y.sub(A.y))).mul(1.3).mul(uK), 0, 0.66);
  const puffs = new THREE.InstancedMesh(g, m, n); puffs.frustumCulled = false; puffs.castShadow = puffs.receiveShadow = false; puffs.name = 'street-steam'; puffs.renderOrder = 5; puffs.visible = false; app.scene.add(puffs);
  // its cover: cast iron, ringed and studded, a finger over the road
  const cg = new THREE.CircleGeometry(0.46, 28).rotateX(-Math.PI / 2), cmat = new THREE.MeshStandardNodeMaterial({ metalness: 0.5, roughness: 0.42, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  { const q = uv().sub(0.5).mul(2), r = length(q), ring = smoothstep(0.03, 0.0, abs(r.sub(0.86))).add(smoothstep(0.03, 0.0, abs(r.sub(0.55)))), stud = smoothstep(0.2, 0.5, abs(fract(q.x.mul(5)).sub(0.5))).mul(smoothstep(0.2, 0.5, abs(fract(q.y.mul(5)).sub(0.5)))); cmat.colorNode = vec3(0.07, 0.066, 0.064).mul(stud.mul(0.8).add(0.55)).mul(float(1).sub(ring.clamp(0, 1).mul(0.75))); }
  const covers = new THREE.InstancedMesh(cg, cmat, VENTS); covers.frustumCulled = false; covers.receiveShadow = true; covers.name = 'street-covers'; covers.visible = false; app.scene.add(covers);
  // where: one in so many metres of a main street, near its middle, the same place every night
  const Nd = (i) => [G.nodes[2 * i], G.nodes[2 * i + 1]], cells = new Map(), key = (a, b) => `${a},${b}`;
  for (const [a, b, nm] of G.links) { if (!MAIN.test(String(G.names?.[nm] || ''))) continue; const p = Nd(a), q = Nd(b), dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < 40) continue; for (let d = 24; d < len - 20; d += EVERY) { const x = p[0] + (dx / len) * d, z = p[1] + (dz / len) * d, h = hashOf(x, z, 7); if (h % 100 >= 62) continue; const off = ((h >> 4) % 100 / 100 - 0.5) * 5.2, vx = x - (dz / len) * off, vz = z + (dx / len) * off, c = key(Math.floor(vx / CELL), Math.floor(vz / CELL)); if ((cells.get(c) || []).some((v) => Math.hypot(v.x - vx, v.z - vz) < 45)) continue; /* (a two-way street is two links) */ (cells.get(c) || cells.set(c, []).get(c)).push({ x: vx, z: vz, h }); } }
  const slots = Array(VENTS).fill(null), M4 = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0), T = N.Terrain; for (let i = 0; i < VENTS; i++) covers.setMatrixAt(i, zero);
  const road = (x, z) => { try { return world.onRoadway ? !!world.onRoadway(x, z) : true; } catch { return true; } };
  function write(i, v) { const y = v ? (T?.groundAt?.(v.x, v.z) ?? 0) : -999; for (let j = 0; j < PUFFS; j++) at.setXYZW(i * PUFFS + j, v ? v.x : 0, y, v ? v.z : 0, v ? 0.75 + (v.h % 37) / 60 : 0); at.needsUpdate = true; if (v) { const nn = T?.normalAt ? T.normalAt(v.x, v.z, new THREE.Vector3()) || new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 1, 0); M4.makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), nn.y ? nn.clone().normalize() : new THREE.Vector3(0, 1, 0))); M4.setPosition(v.x, y + 0.015, v.z); covers.setMatrixAt(i, M4); } else covers.setMatrixAt(i, zero); covers.instanceMatrix.needsUpdate = true; }
  let sx = 1e9, sz = 1e9, stopped = false;
  function place(x, z) {
    for (let i = 0; i < VENTS; i++) { const v = slots[i]; if (v && Math.hypot(v.x - x, v.z - z) > R_OUT) { slots[i] = null; write(i, null); } }
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), c = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const v of cells.get(key(cx + a, cz + b)) || []) if (!slots.includes(v) && Math.hypot(v.x - x, v.z - z) < R_IN) c.push(v);
    c.sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z)); for (const v of c) { const i = slots.indexOf(null); if (i < 0) break; if (v.ok === undefined) v.ok = road(v.x, v.z); if (v.ok) { slots[i] = v; write(i, v); } }
  }
  // ------------------------------------------------------------------ the law's lights
  const law = []; const gather = () => { law.length = 0; const S = N.sirens, now = performance.now(); if (S && now - S.t < 600) for (const c of S.list) law.push(c); const c = W.car; if (c?.siren && c.position) law.push({ x: c.position.x, z: c.position.z, h: c.heading }); };
  const swing = (c, t) => (calm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 8.4 + (c.x + c.z) * 0.01)); // (0 all red .. 1 all blue: 1.3 a second)
  const each = (fn) => { const t = performance.now() / 1000; for (const c of law.slice(0, 5)) { const b = swing(c, t), r = 1 - b, y = (T?.groundAt?.(c.x, c.z) ?? 0); fn(c, r * r * (3 - 2 * r), b * b * (3 - 2 * b), y); } };
  const drop1 = SL.add('law', (put) => { if (!(uK.value > 0.02)) return; each((c, r, b) => { const rx = Math.cos(c.h || 0), rz = -Math.sin(c.h || 0); put({ x: c.x + rx * 2, z: c.z + rz * 2, hx: 30, h: 4.6, r: 11 * r, g: 0.2 * r, b: 0.18 * r }); put({ x: c.x - rx * 2, z: c.z - rz * 2, hx: 30, h: 4.6, r: 0.25 * b, g: 1.3 * b, b: 14 * b }); }); });
  const drop2 = SM?.wanted?.() ? SM.add('law', (put) => { if (!(uK.value > 0.02)) return; each((c, r, b, y) => { put({ x: c.x, y: y + 1.6, z: c.z, R: 15, e: 0.8, r: 230 * r, g: 6 * r, b: 6 * r }); put({ x: c.x, y: y + 1.6, z: c.z, R: 15, e: 0.8, r: 10 * b, g: 40 * b, b: 260 * b }); }); }, true) : null;
  const tick = () => {
    if (stopped) return; requestAnimationFrame(tick); if (W.paused) return; const want = k(); uK.value += (want - uK.value) * 0.06; gather();
    const on = uK.value > 0.02; puffs.visible = covers.visible = on; if (!on) return; const p = app.cameraSystem.camera.position; if (Math.hypot(p.x - sx, p.z - sz) > 22) { sx = p.x; sz = p.z; place(p.x, p.z); }
  };
  requestAnimationFrame(tick);
  return { stats: () => ({ k: +uK.value.toFixed(2), vents: slots.filter(Boolean).length, law: law.length }), slots, stop() { stopped = true; drop1(); drop2?.(); for (const o of [puffs, covers]) { o.removeFromParent(); o.dispose?.(); } } };
}
