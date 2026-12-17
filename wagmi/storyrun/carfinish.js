// Mog City story runner: CAR FINISH (Goonstown, the Mayor cut, the owner 16 Dec: "higher quality, spare no expense", and
// before it "no glow on cars, deep contrast"). Every story car as a real one on a wet neon street: what its paint, chrome and
// glass mirror (carstreet.js), a finish of its own by model, lamps that are lenses with a light standing in them, its lights
// on the road and its weight on it.
//
//   finishCar(THREE, car, { id, meta, finish })   once, as a car is built (buildHotelCar, buildFleetCar), before it is first
//        drawn: nothing here is ever changed in the middle of a drive. Old nodes are wrapped, not replaced, so a sheet's paint,
//        coat, brake, livery and the dents go on working
//   startCars(W)     the part that runs each frame (streets.js): the street they mirror, their brake and turn lamps, the pool
//        ahead of them and the red behind them on the road (street-light.js), and the dark under them
//   recordOf(group)  a finished car's record, or null
//
// A shader is written once for all the cars that have one like it, or the first sight of a chase car would be a freeze: the
// nodes are made once a kind (made()), and what is a car's own, its lamps' state, is read off the object as it is drawn (LAMPS).
// A finish is chosen by the model and its sheet's finish, never by a coat's number (Doug's gloss black has less of one by day
// than Jake's matte). Only for a world whose streets light themselves (cine.streets), on WebGPU on a computer
// (StreetMirror.wanted); anywhere else a car is built as it always was. ?carfinish=0 is without.
import * as THREE from 'three/webgpu';
import { uniform, attribute, vec2, vec3, vec4, float, mix, max, min, clamp, smoothstep, step, abs, dot, pow, exp, floor, fract, length, fwidth, normalize, positionLocal, positionWorld, normalWorld, normalView, normalLocal, positionViewDirection, cameraPosition, modelWorldMatrixInverse, output, materialColor, materialEmissive, varying, uv, BRDF_Lambert, diffuseContribution } from 'three/tsl';
import { streetsWanted } from './streets.js';
import { streetEnv, createCarStreet, U as SU } from './carstreet.js';
import { moveOf, FLASH } from './carmove.js';

const NYC = () => globalThis.window?.NYC, query = () => String(globalThis.location?.search || '');
let _on = null;
/** is the new look on for this page (decided once the pack is in; asked as cars are built) */
export function finishWanted() {
  if (_on != null) return _on; const w = globalThis.window, def = w?.WAGMI?.pack?.def; if (!w || (!def && !/[?&]streets=/.test(query()))) return false;
  return (_on = !/[?&]carfinish=0\b/.test(query()) && !!NYC()?.StreetMirror?.wanted?.() && streetsWanted(def));
}

// ---------------------------------------------------------------- shared nodes
const K = SU.k; // 0 by day and in a set room .. 1 with the street's own light
const kinds = new Map(), made = (key, f) => { let n = kinds.get(key); if (!n) kinds.set(key, (n = f())); return n; };
const night = () => made('night', () => smoothstep(0.6, 1.15, NYC()?.cityUniforms?.uInteriorGlow || float(0.3))), power = () => made('power', () => NYC()?.carLampPower || float(1));
const facing = () => made('facing', () => abs(dot(normalView, positionViewDirection)));
// what is a material's own (its numbers, FIN and HUE) and a car's own (its lamps' state, and the way from the part's own frame to the
// car's), read as each is drawn: so every paint is one shader, every glass another, every red or amber lens a third
const NONE = new THREE.Vector4(), ONE = new THREE.Matrix4(), own = (f) => uniform(new THREE.Vector4()).onObjectUpdate(f);
const FIN = own(({ material }) => material.userData.fin || NONE), HUE = own(({ material }) => material.userData.hue || NONE);
const LAMPS = own(({ object }) => object.userData.lamps || NONE), TO_CAR = uniform(new THREE.Matrix4()).onObjectUpdate(({ object }) => object.userData.toCar || ONE); // (x the brake, y the turn signal on its left, z on its right, each as it flashes, w going backward)
// (the dark a car's own lower half stands in: less of the sky and the street the nearer the road and the more it faces it; FIN.z: a
// white car's share of the night's even light)
const low = () => made('low', () => { const g = NYC()?.groundHeightNode, up = varying(g ? positionWorld.y.sub(g(positionWorld.xz)) : float(0.6)); return smoothstep(-0.1, 0.62, up).mul(0.62).add(0.38).mul(smoothstep(-0.95, 0.1, normalWorld.y).mul(0.75).add(0.25)); });
const grounded = () => made('grounded', () => mix(float(1), low().mul(FIN.z), K));

// ---------------------------------------------------------------- finishes
// a classic material (a model file's) as its node twin, so it can carry nodes; all of them of the one class, or each is a shader of its own
const twin = (m) => { if (m.isMeshPhysicalNodeMaterial) return m.clone(); const q = new THREE.MeshPhysicalNodeMaterial(); for (const k in m) if (!/^(uuid|type|version|id|_listeners|is[A-Z])/.test(k) && typeof m[k] !== 'function') { const v = m[k]; q[k] = v && (v.isColor || v.isVector2) ? v.clone() : v; } q.userData = { ...m.userData }; return q; };
const twins = new WeakMap(), once = (x, f) => { let y = twins.get(x); if (!y) twins.set(x, (y = f(twin(x)))); return y; }, phys = (x) => (x.isMeshPhysicalNodeMaterial ? x : twin(x)); // (once: a file's own materials are shared by every copy of it, each finished once)
const keepOff = (m) => { m.userData = { ...m.userData, noLift: true, noSheen: true, finished: true }; return m; };
const fin = (m, x = 0, y = 0, z = 0, w = 0) => { m.userData = { ...m.userData, fin: new THREE.Vector4(x, y, z, w) }; return m; };
// (the street's own light, street-light.js, comes to a point from one way, read off how the light on the road falls away: right for what
// it lights, wrong for a mirror, where it stood as a second lamp as wide as a door on a flat panel. Here it lights and no more: the
// lamps themselves stand in what the paint mirrors. And his own two beams, set for dull walls and asphalt, stood on the car ahead as a
// white blaze and took the black out of it: a glint of them there, and its number plate lit, SPEC and WASH of what they were. (They come
// through the clustered lights, which are no one light's node.))
const SPEC = 0.12, WASH = 0.4;
function litOnly(m) {
  m.setupLightingModel = function (b) {
    const L = THREE.MeshPhysicalNodeMaterial.prototype.setupLightingModel.call(this, b), direct = L.direct;
    L.direct = function (d, bb) {
      const l = d.lightNode?.light, R = d.reflectedLight; if (l?.isStreetGlow) { R.directDiffuse.addAssign(normalView.dot(d.lightDirection).clamp().mul(d.lightColor).mul(BRDF_Lambert({ diffuseColor: diffuseContribution }))); return; }
      if (l) { direct.call(this, d, bb); return; } const all = [[R.directDiffuse, WASH], [R.directSpecular, SPEC], [this.clearcoatSpecularDirect, SPEC]].filter(([v]) => v).map(([v, k]) => [v, k, v.toVar()]);
      direct.call(this, d, bb); for (const [v, k, was] of all) v.assign(mix(was, v, k));
    }; return L;
  };
}
function mirror(m, how = 'coat', ao = true) { m.envMap = null; m.envNode = streetEnv(how); if (how !== 'plain') litOnly(m); if (ao && !m.aoNode && !m.aoMap) { m.aoNode = grounded(); if (!m.userData.fin) fin(m, 1, 1, 1); } return keepOff(m); }
// paint: a varnish over a colour. day: how much of the varnish by day (a full one mirrors a bright dusk sky and turns a black car
// silver); ior: how deep a mirror the colour under it is; shade: how much of the night's even light reaches it; tint: its colour times
// this at night, where the light is violet and takes a purple to blue
function paint(m, { color, rough = 0.42, metal = 0, coat = 1, coatRough = 0.05, day = coat, ior = 1.5, shade = 1, tint = null } = {}) {
  if (color) m.color?.set(color); if (tint) { m.userData = { ...m.userData, hue: new THREE.Vector4(...tint, 0) }; m.colorNode = made('tinted', () => materialColor.mul(mix(vec3(1), HUE.rgb, K))); } m.roughness = rough; m.metalness = metal; m.ior = ior; m.clearcoat = 1; m.clearcoatRoughness = coatRough; fin(m, day, coat, shade); m.clearcoatNode = made('coat', () => mix(FIN.x, FIN.y, K)); return mirror(m);
}
const bare = (m) => { m.clearcoat = 0; m.clearcoatNode = null; return m; };
function chrome(m, rough = 0.08) { m.metalness = 1; m.roughness = Math.min(m.roughness ?? 1, rough); return mirror(bare(m)); }
function trim(m, rough = 0.5) { m.metalness = Math.min(m.metalness ?? 0, 0.2); m.roughness = Math.max(m.roughness ?? 0, rough); return mirror(bare(m), 'plain'); }
// glass: one mirror (its own face's), clear to look into head on (low), darker and all mirror where it turns away (high); what it
// mirrors stands on it whole however clear it is. red: the red glass over a tail lamp, full of its light
function glass(m, { tint = '#05070A', low = 0.6, high = 0.94, rough = 0.03, red = 0 } = {}) {
  bare(m); if (tint) m.color?.set(tint); m.metalness = 0; m.roughness = rough; m.transmission = 0; m.specularIntensity = 1; m.ior = 1.75; m.transparent = true; m.opacity = 1; m.depthWrite = false; fin(m, low, high, red);
  const turned = () => made('turned', () => pow(float(1).sub(facing()), 3.2)), its = m.opacityNode; m.opacityNode = its ? mix(its, FIN.y, turned()) : made('glass', () => mix(FIN.x, FIN.y, turned())); m.emissiveNode = made('red glass', () => asRed(night().mul(0.05).add(LAMPS.x.mul(0.2)).mul(facing().mul(0.7).add(0.3)).mul(power()).mul(FIN.z)));
  m.outputNode = made('on glass', () => vec4(output.rgb.div(max(output.a, 0.05)), output.a)); mirror(m, 'coat', false); if (red) m.userData.lamp = 'drawn'; return m;
}
// (a white car is white: the night's even light is violet and would make it lilac all over. Less of that reaches it (shade), and two
// thirds of the colour of what does is taken back out, so it is its lit sides and its dark ones that show its shape)
// (and where a lamp stands right over it, bright and not burnt out: a knee, so it keeps its shape and does not glow)
const whitened = (m, but = null) => { const f = (b) => { const keep = b || float(0), l = dot(output.rgb, vec3(0.2126, 0.7152, 0.0722)).toVar(), over = max(l.sub(0.6), 0), knee = min(l, 0.6).add(over.div(over.mul(1.4).add(1))).div(max(l, 0.001)); return vec4(mix(output.rgb, mix(vec3(l), output.rgb, max(float(0.36), keep)).mul(mix(knee, float(1), keep)), K), output.a); }; m.outputNode = but ? f(but) : made('white', f); return m; };

// ---------------------------------------------------------------- lamps
// a lamp's own place: each separate lens of a lamp part is given where on it a point is (aLamp: across, up, its half width and
// half height in metres) and which side of the car it is on and which way it looks (aSide), once per model file
const lampGeo = new WeakMap();
function lampParts(mesh, root) {
  const geo = mesh.geometry; if (geo.attributes.aLamp) return geo; if (lampGeo.has(geo)) return lampGeo.get(geo);
  const M = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld), pos = geo.attributes.position, n = pos.count, P = new Float32Array(n * 3), v = new THREE.Vector3(), key = new Map(), weld = new Int32Array(n), up = [];
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(M); P.set([v.x, v.y, v.z], i * 3); const k = `${Math.round(v.x * 1500)},${Math.round(v.y * 1500)},${Math.round(v.z * 1500)}`; let w = key.get(k); if (w == null) { w = up.length; up.push(w); key.set(k, w); } weld[i] = w; }
  const find = (a) => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; }, ix = geo.index ? geo.index.array : null, c = ix ? ix.length : n, at = (t) => (ix ? ix[t] : t);
  for (let t = 0; t + 2 < c; t += 3) { up[find(weld[at(t + 1)])] = find(weld[at(t)]); up[find(weld[at(t + 2)])] = find(weld[at(t)]); }
  const box = new Map(); for (let i = 0; i < n; i++) { const r = find(weld[i]); let b = box.get(r); if (!b) box.set(r, (b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9, 0, 0])); for (let q = 0; q < 3; q++) { b[q] = Math.min(b[q], P[i * 3 + q]); b[q + 3] = Math.max(b[q + 3], P[i * 3 + q]); } }
  // (which way each looks: along the car, or out of its side)
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); for (let t = 0; t + 2 < c; t += 3) { const i = at(t); A.fromArray(P, i * 3); B.fromArray(P, at(t + 1) * 3).sub(A); C.fromArray(P, at(t + 2) * 3).sub(A); B.cross(C); const b = box.get(find(weld[i])); b[6] += Math.abs(B.z); b[7] += Math.abs(B.x); }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere; g.name = geo.name; g.userData = { ...geo.userData };
  const L = new Float32Array(n * 4), S = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const b = box.get(find(weld[i])), side = b[7] > b[6] * 1.4, u = side ? 2 : 0, hw = Math.max(0.002, (b[u + 3] - b[u]) / 2), hh = Math.max(0.002, (b[4] - b[1]) / 2), cx = (b[0] + b[3]) / 2; L.set([(P[i * 3 + u] - (b[u] + b[u + 3]) / 2) / hw, (P[i * 3 + 1] - (b[1] + b[4]) / 2) / hh, hw, hh], i * 4); S.set([Math.abs(cx) < 0.12 ? 0 : Math.sign(cx), side ? 1 : 0], i * 2); }
  g.setAttribute('aLamp', new THREE.BufferAttribute(L, 4)); g.setAttribute('aSide', new THREE.BufferAttribute(S, 2)); lampGeo.set(geo, g); return g;
}
// a part that lights, told which car it is on (places: each of its lenses its own place on it)
function lit(mesh, root, r, places = true) { const M = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld); if (places) mesh.geometry = lampParts(mesh, root); mesh.userData.lamps = r.st; mesh.userData.toCar = M; }
// (the eye's way into the lens, in the car's own frame: what stands behind the glass slides under it as he looks across it)
const inward = () => made('inward', () => normalize(TO_CAR.mul(vec4(modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz.sub(positionLocal), 0)).xyz));
// the light inside a lens at a place on it (u, v: -1..1, hw, hh: metres): rows of bulbs behind fluted glass
function behindGlass({ u, v, hw, hh, side = float(0), pitch = float(0.15), flute = 0.0125 }) {
  const V = inward(), out = max(abs(mix(V.z, V.x, side)), 0.3), over = mix(V.x, V.z, side), d = min(float(0.03), hh.mul(0.75));
  const ui = u.sub(clamp(over.div(out), -2, 2).mul(d).div(hw)).toVar(), vi = v.sub(clamp(V.y.div(out), -2, 2).mul(d).div(hh)).toVar();
  const n = max(floor(hw.mul(2).div(pitch).add(0.5)), 1), cu = fract(ui.mul(0.5).add(0.5).mul(n)).sub(0.5), row = exp(vi.mul(vi).mul(-1.6)), bulb = exp(cu.mul(cu).mul(-11).sub(vi.mul(vi).mul(2.6)));
  const fx = u.mul(hw).div(flute).toVar(), rib = mix(float(0.5), abs(fract(fx).sub(0.5)).mul(2), smoothstep(0.85, 0.3, fwidth(fx)));
  const ex = float(1).sub(abs(u)).mul(hw), ey = float(1).sub(abs(v)).mul(hh), px = fwidth(ex).add(0.0004), py = fwidth(ey).add(0.0004), bez = min(hh.mul(0.2), 0.006), rim = smoothstep(px.negate(), px.add(bez), ex).mul(smoothstep(py.negate(), py.add(bez), ey));
  return { lit: row.mul(0.42).add(bulb.mul(1.05)).mul(rib.mul(0.5).add(0.7)).mul(rim).toVar(), rib };
}
// a head lamp: a dark polished bowl with a projector or more standing in it, a thin ring round each; nothing lights but them
function projector({ u, v, hw, hh, side = float(0), many = float(2) }) {
  const V = inward(), out = max(abs(mix(V.z, V.x, side)), 0.35), over = mix(V.x, V.z, side), d = min(float(0.045), hh.mul(0.8)), ui = u.sub(clamp(over.div(out), -1.6, 1.6).mul(d).div(hw)), vi = v.sub(clamp(V.y.div(out), -1.6, 1.6).mul(d).div(hh));
  const n = clamp(floor(hw.div(hh).mul(0.8).add(0.45)), 1, many), cell = hw.mul(2).div(n), cu = fract(ui.mul(0.5).add(0.5).mul(n)).sub(0.5).mul(cell), r = length(vec2(cu, vi.mul(hh))).div(min(hh, cell.mul(0.5))).toVar(), aa = fwidth(r).add(0.02);
  const core = exp(r.mul(r).mul(-15)).mul(9).add(exp(r.mul(r).mul(-3.4)).mul(0.75)), ring = smoothstep(aa.add(0.05), 0, abs(r.sub(0.74))).mul(0.55), ex = float(1).sub(abs(u)).mul(hw), ey = float(1).sub(abs(v)).mul(hh), rim = smoothstep(0, fwidth(ex).add(0.003), ex).mul(smoothstep(0, fwidth(ey).add(0.003), ey));
  return { lit: core.add(ring).mul(rim), bowl: smoothstep(1.25, 0.35, r) };
}
// (red that stays red: the film's own curve takes a bright one to orange, so only the hearts of the bulbs go that far)
const RED = [1.0, 0.006, 0.006], AMBER = [1.0, 0.36, 0.02], WHITE = [1.0, 0.9, 0.76], COLD = [0.86, 0.94, 1.0], WARM3 = vec3(...WHITE);
const asRed = (e) => vec3(1.0, 0.006, 0.006).add(vec3(0, 0.044, 0.014).mul(clamp(e.mul(0.16), 0, 1))).mul(e), asHue = (e) => HUE.rgb.add(vec3(0, 0.044, 0.014).mul(step(HUE.y, 0.01)).mul(clamp(e.mul(0.16), 0, 1))).mul(e);
const place = () => { const a = attribute('aLamp', 'vec4'), s = attribute('aSide', 'vec2'); return { u: a.x, v: a.y, hw: a.z, hh: a.w, side: s.y, which: s.x }; };
const turning = (which) => max(LAMPS.y.mul(step(0.5, which)), LAMPS.z.mul(step(which, -0.5))); // (1 on the lamps of the side the signal is going, as it flashes)
function lampBase(m, hex, { rough = 0.07, metal = 0, hue = RED, w = 0, glow = 0 } = {}) { m.color?.set(hex); m.metalness = metal; m.roughness = rough; m.clearcoat = 1; m.clearcoatNode = null; m.clearcoatRoughness = 0.03; m.emissive?.set('#000000'); m.emissiveMap = null; m.transparent = false; m.opacity = 1; m.transmission = 0; mirror(m, 'coat', false); Object.assign(m.userData, { lamp: true, glow, hue: new THREE.Vector4(...hue, w) }); return m; }
const wear = (m, n) => { m.colorNode = n.color; m.emissiveNode = n.light; return m; };
// a lens of coloured glass. run: how bright as a running light at night; stop: how much more on the brake; turn: with the turn
// signal; back: going backward; pitch: how far apart its bulbs stand
const lens = (m, hex, { run = 0, stop = 0, turn = 0, back = 0, hue = RED, pitch = 0.15, glow = 0 }) => wear(fin(lampBase(m, hex, { hue, w: pitch, glow }), run, stop, turn, back), made('lens', () => { const p = place(), g = behindGlass({ ...p, pitch: max(HUE.w, 0.01) }), on = night().mul(FIN.x).add(LAMPS.x.mul(FIN.y)).add(turning(p.which).mul(FIN.z)).add(LAMPS.w.mul(FIN.w)); return { color: materialColor.mul(g.rib.mul(0.6).add(0.55)), light: asHue(g.lit.mul(on).mul(power()).toVar()) }; }));
const tailLamp = (m, { run = 0.62, stop = 1.15, turn = 1.5, pitch } = {}) => lens(m, '#210306', { run, stop, turn, pitch, glow: stop > 0 ? 1 : 0 }), amberLamp = (m, { run = 0 } = {}) => lens(m, '#3A1602', { run, turn: 3, hue: AMBER }), reversing = (m) => lens(m, '#3A3D40', { back: 2.4, hue: WHITE });
const headLamp = (m, { hue = WHITE, many = 2 } = {}) => wear(fin(lampBase(m, '#14171B', { rough: 0.16, metal: 0.85, hue, glow: 2 }), many), made('head', () => { const g = projector({ ...place(), many: FIN.x }); return { color: materialColor.mul(g.bowl.mul(2.2).add(0.4)), light: HUE.rgb.mul(g.lit).mul(night().mul(0.94).add(0.05)).mul(power()) }; }));
// a strip of light emitting diodes: a hard bright line in a dark channel (whole: a ring or a plate of them, lit all over)
const strip = (m, { on = 1.5, day = 0.35, red = false, stop = 0, whole = 0 } = {}) => wear(fin(lampBase(m, red ? '#180204' : '#0B0D10', { rough: 0.12, hue: red ? RED : COLD, glow: red ? 1 : 2 }), on, red ? 0 : day, stop, whole), made('strip', () => { const p = place(), x = p.u.mul(p.hw).div(0.026).toVar(), c = fract(x).sub(0.5), led = mix(float(0.75), exp(c.mul(c).mul(-14)).mul(0.6).add(0.45), smoothstep(0.8, 0.25, fwidth(x))), line = exp(p.v.mul(p.v).mul(-2.2)).mul(smoothstep(1, 0.985, abs(p.u))); return { color: materialColor, light: asHue(mix(line.mul(led), float(1), FIN.w).mul(night().mul(FIN.x).add(FIN.y).add(LAMPS.x.mul(FIN.z))).mul(power()).toVar()) }; }));

// ---------------------------------------------------------------- a car's own record
const CARS = new Set(), RECORDS = new WeakMap(); // (held weakly: a car that is gone goes)
export const recordOf = (group) => (group && RECORDS.get(group)) || null;
function record(car, root, o = {}) {
  root.updateMatrixWorld(true);
  const r = { id: o.id || '', ref: new WeakRef(root), car: new WeakRef(car), st: new THREE.Vector4(0, 0, 0, 0), hw: car.hw || 0.95, hl: car.hl || 2.4, key: 0.07, x: NaN, z: 0, y: 0, v: 0, a: 0, h: 0, w: 0, d: 1e9, brake: 0, hold: 0, moved: 0, turn: 0, side: 0, phase: 0, fleet: null, says: null, image: null };
  RECORDS.set(root, r); CARS.add(r); return r;
}

// ---------------------------------------------------------------- by model
// a car whose every part is its own material, named for what it is (the supercar, the Kastell, the model files)
function dressParts(r, root, rule) {
  const done = new Map();
  root.traverse((m) => {
    if (!m.isMesh || m.isSkinnedMesh) return; const name = m.userData.mat || null;
    const one = (x) => { if (!x || x.isMeshBasicMaterial || x.isMeshBasicNodeMaterial || x.userData?.finished) return x; const k = x.uuid + (name || ''); if (done.has(k)) return done.get(k); let y = null; try { y = rule(name || x.name || '', x); } catch (e) { console.warn('[car finish]', r.id, name || x.name, e); } if (!y) keepOff((y = x)); done.set(k, y); return y; };
    m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material); const l = [].concat(m.material).find((x) => x?.userData?.lamp); if (l) lit(m, root, r, l.userData.lamp !== 'drawn');
  });
}
const COATS = {
  'gray-van': { rough: 0.5, coat: 0.5, coatRough: 0.16 }, 'white-van': { rough: 0.5, coat: 0.5, coatRough: 0.16 }, 'goon-car': { color: '#08080A', rough: 0.5, coat: 0.3, coatRough: 0.3 }, 'crew-car': { rough: 0.4, coat: 0.9, coatRough: 0.06 },
  'mercer-sedan': { rough: 0.45, coatRough: 0.07, day: 0.5 }, 'doug-sedan': { rough: 0.45, coatRough: 0.06, day: 0.4 }, 'doug-coupe': { rough: 0.3, coatRough: 0.05, day: 0.4, ior: 1.75 },
};
// (a model file's packed numbers as plain floats, once a file: the same kind of vertex as every other car's, so the same shaders, and
// what a dent would turn them into anyway, crash/damage.js, with a new shader for it in the middle of a crash)
const floats = new WeakMap();
function floated(geo) {
  let g = floats.get(geo); if (g) return g; g = new THREE.BufferGeometry(); for (const k in geo.attributes) { const a = geo.attributes[k], n = { position: 3, normal: 3, uv: 2 }[k]; if (!n) { if (k === 'color') g.setAttribute(k, a); continue; } const f = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) { f[i * n] = a.getX(i); f[i * n + 1] = a.getY(i); if (n > 2) f[i * n + 2] = a.getZ(i); } g.setAttribute(k, new THREE.BufferAttribute(f, n)); } // (colour: a wheel's tyre and its rim are told apart by it)
  g.setIndex(geo.index); g.name = geo.name; g.userData = { ...geo.userData }; g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere; floats.set(geo, g); return g;
}
function fileCar(r, root, id) {
  const C = COATS[id] || {}, dark = /goon|crew/.test(id); root.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh && m.geometry?.attributes?.position) m.geometry = floated(m.geometry); });
  dressParts(r, root, (n, x) => {
    if (/^(Paint|Vinyl|Livery)/i.test(n)) {
      const f = (q) => { paint(q, { rough: 0.42, coatRough: 0.06, metal: Math.min(q.metalness ?? 0, 0.1), ...C, ...(/^Livery/.test(n) ? { color: null } : null) }); const l = /^Livery/.test(n) ? 0 : q.color.getHSL({ h: 0, s: 0, l: 0 }).l; if (l < 0.2) return q; q.color.multiplyScalar(0.74); q.userData.fin.z = 0.55; return whitened(q); }; // (a white van and a grey one, as the white MEGA 7 is)
      return id === 'crew-car' ? f(twin(x)) : once(x, f);
    }
    if (/^Glass/i.test(n)) return once(x, (q) => glass(q, { low: dark ? 0.9 : 0.62 }));
    if (/^(Chrome|brake)$/i.test(n)) return once(x, (q) => chrome(q, 0.1));
    if (/^(Rim|Wheel|Plate)$/i.test(n)) return once(x, (q) => { q.roughness = Math.min(q.roughness, n === 'Plate' ? 0.4 : 0.34); return mirror(bare(q)); });
    if (n === 'Trim' && id === 'doug-interceptor') return once(x, copTrim);
    if (/^(Trim|Black|under|rubber|Tire|Pushbar)$/i.test(n)) return once(x, (q) => trim(q, /Pushbar|Trim/i.test(n) ? 0.42 : 0.7));
    if (/^Headlight/i.test(n)) return once(x, (q) => headLamp(q)); if (/^Tail_light/i.test(n)) return once(x, (q) => tailLamp(q)); if (/^(Indicator|Marker)$/i.test(n)) return once(x, (q) => amberLamp(q, { run: 0.16 }));
    return null;
  });
}
const band = (lo, hi, x, w = 0.004) => smoothstep(lo - w, lo + w, x).mul(smoothstep(hi + w, hi - w, x));
// (the police interceptor: its model keeps its lamps and its windows inside one matte black trim; they are found on it by where
// they are and drawn there: glass that mirrors, two projectors a side in front, a bar and two pods of red behind)
function copTrim(m) {
  const p = TO_CAR.mul(vec4(positionLocal, 1)).xyz.toVar(), ax = abs(p.x), n = TO_CAR.mul(vec4(normalLocal, 0)).xyz.normalize();
  const pane = band(0.985, 1.36, p.y, 0.006).mul(band(-1.62, 1.28, p.z, 0.01)).mul(step(ax, 0.8)).toVar(), nose = step(1.85, p.z).mul(step(p.z, 2.34)), tail = step(p.z, -2.1), left = step(0, p.x), t = max(LAMPS.y.mul(left), LAMPS.z.mul(float(1).sub(left)));
  const pod = projector({ u: ax.sub(0.672).div(0.15), v: p.y.sub(0.658).div(0.052), hw: float(0.15), hh: float(0.052) }), head = pod.lit.mul(band(0.522, 0.822, ax)).mul(band(0.606, 0.71, p.y)).mul(nose).mul(smoothstep(0.1, 0.4, n.z));
  const pods = behindGlass({ u: ax.sub(0.69).div(0.115), v: p.y.sub(0.852).div(0.05), hw: float(0.115), hh: float(0.05) }), inPod = band(0.575, 0.805, ax).mul(band(0.802, 0.902, p.y)), b = p.y.sub(0.928).div(0.0075), bar = exp(b.mul(b).negate()).mul(smoothstep(0.79, 0.77, ax));
  const red = pods.lit.mul(inPod).mul(night().mul(0.62).add(LAMPS.x.mul(1.15)).add(t.mul(1.4))).add(bar.mul(night().mul(0.85).add(LAMPS.x.mul(1.2)))).mul(tail).mul(smoothstep(0.05, 0.35, n.z.negate())).mul(power()).toVar(), glassy = max(inPod.mul(tail), band(0.515, 0.83, ax).mul(band(0.6, 0.716, p.y)).mul(nose)).toVar();
  bare(m); m.roughnessNode = mix(mix(float(0.5), float(0.035), pane), float(0.08), glassy); m.metalness = 0; m.ior = 1.6; m.colorNode = mix(mix(materialColor, vec3(0.004, 0.005, 0.007), pane), vec3(0.02, 0.02, 0.024), glassy); m.emissiveNode = asRed(red).add(WARM3.mul(head).mul(night()).mul(power())); mirror(m); m.userData.lamp = 'drawn'; return m;
}
// a car built from a sheet (roadster.js): each of its materials by the name the builder knows it by
function dressSheet(r, root, M, rules) {
  const to = new Map(); for (const [k, f] of Object.entries(rules)) { const x = M[k]; if (!x?.isMaterial || x.userData.finished) continue; const y = f(phys(x)); if (y !== x) to.set(x, y); }
  for (const k in M) if (M[k]?.isMaterial && !M[k].userData.finished && !to.has(M[k])) keepOff(M[k]);
  root.traverse((m) => { if (!m.isMesh) return; if (to.has(m.material)) m.material = to.get(m.material); if (m.material?.userData?.lamp) lit(m, root, r, m.material.userData.lamp !== 'drawn'); });
}
const bowl = (x) => { x.emissive.set('#000000'); return chrome(x, 0.2); }, kept = (x) => mirror(bare(x)); // (a lamp's bowl; a part that keeps its own numbers)
// the white MEGA 7: no metal in it, so its white is the light's and not the dark street's; its lower body, its spokes and its glass the mirrors
const megaCar = (r, root, M) => dressSheet(r, root, M, {
  paint: (x) => whitened(paint(x, { color: '#D6D8D0', rough: 0.4, coatRough: 0.045, shade: 0.58 })), lower: (x) => paint(x, { color: '#040506', rough: 0.3, coatRough: 0.035, ior: 1.7 }), spoke: (x) => paint(x, { color: '#060709', rough: 0.35, coatRough: 0.06 }),
  trim: (x) => trim(x, 0.45), under: (x) => trim(x, 0.9), diff: (x) => trim(x, 0.42), rubber: (x) => trim(x, 0.9), seam: (x) => trim(x, 0.7), lip: (x) => chrome(x, 0.1), nozzle: (x) => chrome(x, 0.22), fan: (x) => { x.roughness = 0.35; return kept(x); }, disc: (x) => whitened(paint(x, { color: '#8E9092', rough: 0.4, coatRough: 0.12, shade: 0.4 })),
  glass: (x) => glass(x, { tint: '#0C0907', low: 0.7 }), glassBack: (x) => { x.outputNode = null; return paint(x, { color: '#030303', rough: 0.3, coatRough: 0.03, ior: 1.7 }); },
  tail: (x) => tailLamp(x, { run: 0.36, stop: 0.9, pitch: 0.07 }), tailCore: (x) => strip(x, { red: true, on: 1.3, stop: 1.8 }), head: (x) => strip(x, { on: 2.3, day: 0.9 }), amber: (x) => amberLamp(x, { run: 0.3 }), reflector: (x) => tailLamp(x, { run: 0.3, stop: 0, turn: 0 }),
});
// the plain ones (the armoured truck, a white estate): their own colours, an old coat on the truck
const plainCar = (r, root, M) => dressSheet(r, root, M, {
  paint: (x) => { const old = x.roughness > 0.5, white = x.color.getHSL({ h: 0, s: 0, l: 0 }).l > 0.8; paint(x, { rough: Math.max(0.4, x.roughness), coat: old ? 0.45 : 0.9, coatRough: old ? 0.2 : 0.06, shade: white ? 0.58 : 0.8 }); if (white) x.color.multiplyScalar(0.72); return white ? whitened(x) : x; },
  second: (x) => paint(x, { rough: Math.max(0.4, x.roughness), coat: 0.45, coatRough: 0.2 }), clad: (x) => trim(x, 0.75), black: (x) => trim(x, 0.45), trim: (x) => trim(x, 0.7), rubberTrim: (x) => trim(x, 0.85), bumperPl: (x) => trim(x, 0.8), under: (x) => trim(x, 0.9), rubber: (x) => trim(x, 0.9),
  chrome: (x) => chrome(x, 0.1), mirror: (x) => chrome(x, 0.04), reflector: bowl, barrel: kept, disc: kept, caliper: kept, alloy: kept, aero: kept, glassF: (x) => glass(x, { low: 0.5 }), glassR: (x) => glass(x, { low: 0.8 }), lens: (x) => glass(x, { tint: '#0A0D10', low: 0.1, high: 0.7, rough: 0.02 }),
  bulb: (x) => headLamp(x, { many: 1 }), drl: (x) => strip(x, { on: 1.1 }), tail: (x) => tailLamp(x), chmsl: (x) => tailLamp(x, { run: 0.02, stop: 2, turn: 0, pitch: 0.05 }), amber: (x) => amberLamp(x, { run: 0.14 }), reverse: (x) => reversing(x),
});
// the supercar: its own purple with flake in it under a wet coat
function superCar(r, root) {
  dressParts(r, root, (n, x0) => {
    const x = phys(x0);
    switch (n.replace(/\.\d+$/, '')) {
      case 'Body': return paint(x, { color: '#5818B4', rough: 0.3, metal: 0.42, coatRough: 0.03, tint: [2.1, 1.5, 0.85] });
      case 'Carbon': x.color.multiplyScalar(0.7); return paint(x, { rough: 0.4, coatRough: 0.05 });
      case 'Plastic': return trim(x, 0.5); case 'Vents': return trim(x, 0.6); case 'Tire': return trim(x, 0.93);
      case 'Windows': return glass(x, { low: 0.74 }); case 'Exhaust': case 'Metal': return chrome(x, 0.24); case 'mirror': return chrome(x, 0.04);
      case 'material': return paint(x, { rough: 0.28, metal: 0.8, coat: 0.8, coatRough: 0.08 }); case 'Caliper': return paint(x, { rough: 0.35, coatRough: 0.08 });
      case 'Inside_Headlight': case 'Headlight': case 'Turning_light_inside': return chrome(x, 0.2);
      case 'Headlight_glass': return glass(x, { tint: '#0A0C10', low: 0.12, high: 0.75, rough: 0.02 }); case 'Taillight_glass': return glass(x, { tint: '#1A0204', low: 0.35, high: 0.85, red: 1 }); case 'Turning_light_glass': return glass(x, { tint: '#120A04', low: 0.2, high: 0.8 });
      case 'Headlight_light': return headLamp(x, { many: 1, hue: COLD }); case 'Headlight_ligh_second': return strip(x, { on: 1.1 }); case 'Light': return strip(x, { on: 1.4 });
      case 'Tail_light': return tailLamp(x, { run: 1.3, stop: 2, pitch: 0.06 }); case 'Tail_light_brake': return tailLamp(x, { run: 0.2, stop: 2, turn: 0, pitch: 0.05 }); case 'Taillight_rear': return tailLamp(x, { run: 0.3, stop: 0, turn: 0 });
      case 'Turning_light_right': case 'Turning_light_Left': return amberLamp(x, { run: 0.12 }); default: return null;
    }
  });
}
// the Kastell: near black, flake deep in it, and mirrors on every flat side; its lamps by its own names
function kastellFinish(r, root, rs) {
  rs.finished = true;
  dressParts(r, root, (n, x0) => {
    const x = phys(x0);
    switch (n.replace(/\.\d+$/, '')) {
      case 'Paint': case 'Mirror_cap': x.emissiveNode = null; return paint(x, { color: '#040506', rough: 0.36, metal: 0.4, coatRough: 0.035, day: 0.6 });
      case 'Chrome': case 'Handle': return chrome(x, 0.07); case 'Exhaust': case 'Metal': case 'Step': case 'Rim_lip': case 'Disc': return chrome(x, 0.2); case 'Mirror': return chrome(x, 0.04); case 'Rim': return paint(x, { rough: 0.24, metal: 1, coatRough: 0.05 });
      case 'Trim': case 'Mesh': case 'Grille': x.emissiveNode = null; return paint(x, { color: '#0A0B0D', rough: 0.5, metal: 0.2, coat: 0.4, coatRough: 0.16 }); case 'Under': case 'Rubber': case 'Gap': case 'Tire': return trim(x, 0.82);
      case 'Glass': return glass(x, { tint: '#030405', low: 0.8 }); case 'Windscreen': return glass(x, { tint: '#040608', low: 0.46 }); case 'Lens': return glass(x, { tint: '#0A0D10', low: 0.1, high: 0.7, rough: 0.02 }); case 'Tail_lens': return glass(x, { tint: '#160104', low: 0.18, high: 0.8, red: 1 });
      case 'Headlight': x.side = THREE.DoubleSide; return headLamp(x, { many: 1 }); // (its bowls are modelled facing in)
      case 'DRL': return strip(x, { on: 1.25, day: 0.45, whole: 1 }); case 'Tail_light': return tailLamp(x, { run: 0.8, stop: 0.8, pitch: 0.06 }); case 'Brake': return tailLamp(x, { run: 0.04, stop: 2, pitch: 0.06, turn: 0 }); // (the one high up: on the brake alone)
      case 'Reverse': return reversing(x); case 'Indicator': return amberLamp(x, { run: 0.1 }); case 'Plate': x.emissiveIntensity = 0; return mirror(bare(x)); default: return null;
    }
  });
}
// the robotaxi: its body is one lofted shell whose own shader paints its windows and lamps (one for every robotaxi there is: finished
// once, its lamps drawn over as lenses), the rest small parts
function waymoFinish(r, root) {
  const white = (x, but) => { x.metalness = 0; x.clearcoat = 1; x.clearcoatRoughness = 0.06; fin(x, 1, 1, 0.5); x.clearcoatNode = made('coat', () => mix(FIN.x, FIN.y, K)); return whitened(mirror(x), but); }, to = new Map();
  root.traverse((m) => { if (!m.isMesh) return; const n = m.name; let x = m.material; if (!x || x.isMeshBasicMaterial) return; if (n === 'body') { lit(m, root, r, false); r.says = x.userData.carState || null; } if (x.userData?.finished) return;
    if (n === 'body') { const p = positionLocal, ax = abs(p.x), left = step(0, p.x), t = max(LAMPS.y.mul(left), LAMPS.z.mul(float(1).sub(left)));
      // (where the shell's own shader has them: cities/sf/js/actor-models.js, waymo.js createWaymoSpec)
      const lid = (cx, cy, w, h, lean) => { const u = ax.sub(cx), v = p.y.sub(cy).sub(u.mul(lean)), q = h * 0.75, dx = abs(u).sub(w - q), dy = abs(v).sub(h - q), d = length(vec2(max(dx, 0), max(dy, 0))).add(min(max(dx, dy), 0)).sub(q).toVar(); return { u: u.div(w), v: v.div(h), hw: float(w), hh: float(h), in: smoothstep(0.014, 0.006, d) }; };
      const B = lid(0.64, 0.99, 0.205, 0.036, 0), F = lid(0.64, 0.84, 0.195, 0.046, 0.1), back = B.in.mul(step(p.z, -1.7)).mul(smoothstep(0.0, 0.06, normalLocal.z.negate())).toVar(), fore = F.in.mul(step(1.7, p.z)).mul(smoothstep(0.0, 0.06, normalLocal.z)).toVar();
      const tl = behindGlass({ ...B, pitch: float(0.1) }), hl = projector({ ...F, many: float(3) });
      x.emissiveNode = mix(mix(x.emissiveNode, asRed(tl.lit.mul(night().mul(0.62).add(LAMPS.x.mul(1.15)).add(t.mul(1.4))).toVar()).mul(power()), back), WARM3.mul(hl.lit).mul(night().mul(0.9).add(0.05)).mul(power()), fore);
      x.colorNode = mix(mix(x.colorNode.mul(mix(float(1), float(0.74), K)), vec3(0.03, 0.002, 0.003), back), vec3(0.02, 0.022, 0.026), fore); x.metalnessNode = x.metalnessNode.mul(mix(float(1), float(0.2), K)); white(x, max(back, fore)); return; }
    let y = to.get(x); if (!y) { if (/Waymo_paint/.test(n)) { y = phys(x); y.color.multiplyScalar(0.74); white(y); } else if (/Waymo_led/.test(n)) { y = x; x.emissive.set('#BFD8F0'); x.emissiveNode = made('waymo led', () => materialEmissive.mul(night().mul(0.5).add(0.35))); keepOff(x); } else if (/Waymo_|rim|tyre/.test(n) && !x.map) { y = phys(x); y = y.roughness > 0.5 ? trim(y) : mirror(bare(y)); } else y = keepOff(x); to.set(x, y); } m.material = y; });
}
// the coupes (muscle69): one mesh, one material, its paint, glass, chrome and lamps told apart by each point's own code
const plates = new Map();
function numberPlate(text) {
  let m = plates.get(text); if (m) return m; const c = document.createElement('canvas'); c.width = 512; c.height = 226; const x = c.getContext('2d');
  x.fillStyle = '#D9D8D0'; x.fillRect(0, 0, 512, 226); x.strokeStyle = '#23262E'; x.lineWidth = 7; x.strokeRect(9, 9, 494, 208); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1A2348'; x.font = "700 126px 'Arial Narrow', 'Arial', sans-serif"; x.fillText(text, 256, 136); x.fillStyle = '#8E1A20'; x.font = "italic 600 30px 'Georgia', serif"; x.fillText('San Francisco', 256, 42);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m = mirror(new THREE.MeshPhysicalNodeMaterial({ map: t, roughness: 0.45 })); plates.set(text, m); return m;
}
function coupe(r, rs, { gloss, dark = 1, plate = null }) {
  const F = rs.fleetCar, m = F.body.material, P = m.userData.parts, pm = P.paintMask, on = pm.mul(K), old = { rough: m.roughnessNode, metal: m.metalnessNode, coat: m.clearcoatNode, color: m.colorNode }, U = F.uniforms;
  // (gloss: a full coat at night, and the black under it a deep mirror of its own. Matte: hardly a coat, the base alone drawing the
  // street's light out soft and broad over the panel)
  m.clearcoatNode = gloss ? max(old.coat, on) : mix(old.coat, pm.mul(0.16), on); m.clearcoatRoughnessNode = mix(U.coatRough, float(gloss ? 0.05 : 0.46), K); m.roughnessNode = mix(old.rough, float(gloss ? 0.2 : 0.5), on); m.metalnessNode = mix(old.metal, float(0), on); m.iorNode = mix(float(1.5), float(gloss ? 1.62 : 1.7), on);
  // (its brightwork: dark chrome on a car that is all black)
  m.colorNode = mix(old.color, old.color.mul(mix(float(1), FIN.w, P.metal)), float(1).sub(pm));
  fin(m, 1, 1, 1, dark); m.aoNode = m.aoNode.mul(grounded()); m.envMap = null; m.envNode = streetEnv(gloss ? 'coat' : 'deep'); litOnly(m); keepOff(m);
  const g = F.glass.material; if (!g.userData.finished) glass(g, { tint: null }); const w = F.wheels[0]?.spin.children[0]?.material; if (w && !w.userData.finished) mirror(w, 'plain').userData.dark = true;
  r.fleet = { st: U.state.value, says: (rs.lamps = { b: 0, l: 0, q: 0 }) };
  // (its number, on the plate it was modelled with blank)
  const num = plate || rs.sheet?.plate; if (num) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.272, 0.12, 8, 4), numberPlate(num)); q.name = 'number-plate'; q.position.set(0, 0.5625, -2.7255); q.rotation.set(0.174, Math.PI, 0, 'YXZ'); q.castShadow = false; q.receiveShadow = true; rs.body.add(q); }
}

// ---------------------------------------------------------------- its image in the wet road
// (the road mirrors the street by drawing it upside down, street-mirror.js. A car of eighty parts drawn there again was eighty more
// draws and as many shaders more, for a dark shape that the water blurs, with two red lamps under it. One plain mesh stands in for
// each car there: its parts' colours baked in, its lamps lit as it lights them)
const LIGHTS = { // the cars whose lamps are drawn on a larger part: [1 tail, 2 head, x in .. out, y, z]
  coupe: [[1, 0.122, 0.776, 0.712, 0.795, -2.76], [2, 0.48, 0.735, 0.6, 0.715, 2.36]], waymo: [[1, 0.435, 0.845, 0.954, 1.026, -2.3], [2, 0.445, 0.835, 0.794, 0.886, 2.3]],
  'doug-interceptor': [[1, 0.575, 0.805, 0.8, 0.9, -2.42], [1, 0, 0.78, 0.92, 0.937, -2.48], [2, 0.52, 0.82, 0.606, 0.71, 2.25]],
};
const imageGeo = new Map();
function imageOf(r, root, key, paintHex) {
  let g = imageGeo.get(key);
  if (!g) {
    const P = [], C = [], I = [], inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), M = new THREE.Matrix4(), NM = new THREE.Matrix3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Vector3(), N8 = [], sq = (v) => Math.round(255 * Math.sqrt(Math.max(0, Math.min(1, v))));
    root.traverse((m) => {
      if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || !m.geometry?.attributes?.position) return; for (let p = m; p && p !== root; p = p.parent) if (!p.visible) return;
      const x = [].concat(m.material)[0], name = `${m.userData.mat || ''} ${x?.name || ''} ${m.name}`; if (!x || x.isMeshBasicMaterial || x.isMeshBasicNodeMaterial || /seat|cabin|interior|dash|steer|leather|stitch|carpet|headliner|engine|screen|display|button|number-plate|lens/i.test(name)) return;
      const glow = x.userData.glow || 0, body = m.name === 'fleet-body', col = glow ? [1, 1, 1] : body ? new THREE.Color(paintHex || '#101010').toArray() : /Livery_side/.test(name) ? [0.3, 0.3, 0.31] : x.transparent || x.map || x.userData.dark || m.name === 'fleet-glass' ? [0.02, 0.02, 0.022] : x.color ? [x.color.r, x.color.g, x.color.b] : [0.02, 0.02, 0.02], w = glow === 1 ? 128 : glow === 2 ? 255 : 0;
      const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, base = P.length / 3; M.multiplyMatrices(inv, m.matrixWorld); NM.getNormalMatrix(M); const rgb = col.map(sq);
      for (let i = 0; i < pos.count; i++) { a.fromBufferAttribute(pos, i).applyMatrix4(M); P.push(a.x, a.y, a.z); if (nor) a.fromBufferAttribute(nor, i).applyMatrix3(NM).normalize(); else a.set(0, 0.5, 0); N8.push(Math.round(a.x * 127), Math.round(a.y * 127), Math.round(a.z * 127), 0); C.push(rgb[0], rgb[1], rgb[2], w); }
      const ix = m.geometry.index?.array, n = ix ? ix.length : pos.count; for (let t = 0; t + 2 < n; t += 3) { const i = base + (ix ? ix[t] : t), j = base + (ix ? ix[t + 1] : t + 1), k = base + (ix ? ix[t + 2] : t + 2); a.fromArray(P, i * 3); b.fromArray(P, j * 3).sub(a); c.fromArray(P, k * 3).sub(a); if (w || q.crossVectors(b, c).length() > 0.0005) I.push(i, j, k); } // (nothing under 2.5 cm2)
    });
    // (each of those lamps a patch with a soft edge: the road's picture is a small one, and a hard one stood in it in steps)
    for (const [kind, x0, x1, y0, y1, z] of LIGHTS[key] || LIGHTS[/^(own|blackout|doug-black|goon-blue)$/.test(key) ? 'coupe' : ''] || []) for (const sd of [1, -1]) {
      const base = P.length / 3, X = [x0 - 0.06, x0 + 0.01, x1 - 0.01, x1 + 0.06], Y = [y0 - 0.05, y0 + 0.01, y1 - 0.01, y1 + 0.05]; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const b = i % 3 && j % 3 ? 255 : 0; P.push(X[i] * sd, Y[j], z); N8.push(0, 0, z > 0 ? 127 : -127, 0); C.push(b, b, b, kind === 1 ? 128 : 255); }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const q = base + j * 4 + i; I.push(q, q + 1, q + 5, q, q + 5, q + 4); }
    }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Int8BufferAttribute(N8, 4, true)); g.setAttribute('aCol', new THREE.Uint8BufferAttribute(C, 4, true)); g.setIndex(P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); g.computeBoundingSphere(); imageGeo.set(key, g);
  }
  const m = new THREE.Mesh(g, made('image', () => { const x = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, fog: false }), a = attribute('aCol', 'vec4'), up = normalWorld.y.mul(0.5).add(0.5), tail = step(0.25, a.w).mul(step(a.w, 0.75)), head = step(0.75, a.w); x.name = 'CarImage';
    x.colorNode = a.rgb.mul(a.rgb).mul(mix(vec3(0.07, 0.045, 0.085), vec3(0.3, 0.24, 0.38), up)).mul(step(a.w, 0.25)).add(asRed(night().mul(1.3).add(LAMPS.x.mul(3)).mul(a.r)).mul(tail).mul(power())).add(WARM3.mul(night()).mul(head).mul(a.r.mul(5)).mul(power())); return x; }));
  m.name = 'car-image'; m.userData.lamps = r.st; m.matrixAutoUpdate = false; m.visible = false; m.castShadow = m.receiveShadow = false; return m;
}

/** a built story car given its finish (-> its record, or null where the new look is not on) */
export function finishCar(T3, car, { id = car?.id || '', meta = car?.meta || {}, finish = null } = {}) {
  if (!car || !finishWanted()) return null; const root = car.group; if (!root || RECORDS.has(root)) return recordOf(root);
  try {
    const rs = car.rs || car, r = record(car, root, { id });
    if (rs.fleetCar) coupe(r, rs, { gloss: finish ? finish !== 'matte' : id !== 'blackout', dark: id === 'doug-black' ? 0.34 : 1, plate: meta.sheet?.plate || (id === 'own' ? 'BLKOUT' : null) });
    else if (id === 'mc-roadster' && rs.materials) megaCar(r, root, rs.materials);
    else if (id === 'jensen-wedge') superCar(r, root); else if (id === 'kastell') kastellFinish(r, root, rs); else if (id === 'waymo') waymoFinish(r, root); else if (rs.materials?.paint) plainCar(r, root, rs.materials); else fileCar(r, root, id);
    try { r.image = imageOf(r, root, id, rs.fleetCar ? meta.sheet?.paint?.base || rs.sheet?.paint?.base : null); } catch (e) { console.warn('[car finish] image', id, e); }
    return r;
  } catch (e) { console.warn('[car finish]', id, e); return null; }
}

// ---------------------------------------------------------------- each frame
const BEAM = 0.05, beamOf = new WeakMap(), SHADOWS = 18;
const shown = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p.isScene) return true; } return false; };
const under = (o, top) => { for (let p = o; p; p = p.parent) if (p === top) return true; return false; };
export function startCars(W) {
  if (!finishWanted()) return null; const n = NYC(), app = W.app, cm = app.controllerManager, street = createCarStreet(W); let stopped = false, last = 0, dark = null, flat = null;
  const near = [], S = { cars: 0, lit: 0, ms: 0 }, _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  // the dark under each car: whole under its body, soft and gone half a metre out from it, lying on the road's slope (aBody: its half
  // width and half length; the patch is OUT m wider all round)
  const OUT = 0.6, bodies = new THREE.InstancedBufferAttribute(new Float32Array(SHADOWS * 2), 2); bodies.setUsage(THREE.DynamicDrawUsage);
  try {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.setAttribute('aBody', bodies); const m = n.createContactShadowMaterial(), b = attribute('aBody', 'vec2'), p = abs(uv().sub(0.5).mul(2)).mul(b.add(OUT)), q = p.sub(b.mul(vec2(0.95, 0.97)).sub(0.4)), d = length(max(q, 0)).add(min(max(q.x, q.y), 0)).sub(0.4), k = smoothstep(0.55, -0.3, d), w = length(p.sub(b.mul(vec2(0.84, 0.58))).mul(vec2(1, 0.62)));
    m.opacityNode = clamp(k.mul(k).mul(0.9).add(smoothstep(0.3, 0.05, w).mul(0.35)), 0, 0.95).mul(step(0.01, b.x)); dark = new THREE.InstancedMesh(g, m, SHADOWS); dark.name = 'car-contact'; dark.frustumCulled = false; dark.renderOrder = 998; dark.castShadow = dark.receiveShadow = false; dark.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < SHADOWS; i++) dark.setMatrixAt(i, zero); app.scene.add(dark);
  } catch (e) { console.warn('[car finish] shadow', e); dark = null; }
  const ground = (x, z) => { const y = cm.getGroundHeight(x, z, 'car'); return Number.isFinite(y) ? y : n.Terrain.groundAt(x, z); };
  // how a car moves, whoever is driving it, and its lamps by that (carmove.js)
  function read(r, o, dt, car, his) {
    const top = o.parent?.isScene, loose = top && o.matrixAutoUpdate, e = top ? o.matrix.elements : o.matrixWorld.elements, at = his ? car.position : loose ? o.position : null;
    moveOf(r, at ? at.x : e[12], at ? at.z : e[14], his ? car.heading : loose ? o.rotation.y : Math.atan2(e[8], e[10]), dt, his ? (car.carState?.value.x ?? 0) > 0.5 || !!car.hb : null); r.y = at ? at.y : e[13];
    const f = r.side && r.phase < FLASH ? 1 : 0, L = r.side > 0 ? f : 0, R = r.side < 0 ? f : 0; r.st.set(r.brake, L, R, r.v < -0.6 ? 1 : 0);
    if (r.fleet) { const F = r.fleet; F.says.b = r.brake; F.says.l = L; F.says.q = R; F.st.x = r.brake; F.st.y = L; F.st.z = R; } if (r.says && his) { const V = r.says.value; V.x = r.brake; V.y = L; V.z = R; }
  }
  function tick(now) {
    if (stopped) return; requestAnimationFrame(tick); const t0 = performance.now(), dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; if (W.paused || !(dt > 0)) return;
    near.length = 0; const cam = app.cameraSystem.camera.position, car = W.car, st = car?.roadster?.__worn, rig = st?.id ? st.rigs[st.id] : null, worn = rig ? rig.hotel?.group || rig.group : car?.roadster?.group; let k = 0;
    // (the car he wears, and not his own hidden under it, ride.js)
    for (const r of CARS) { const o = r.ref.deref(); if (!o) { r.image?.removeFromParent(); CARS.delete(r); continue; } r.his = under(o, car?.mesh); if ((r.his && o !== worn) || !shown(o)) { r.x = NaN; continue; } read(r, o, dt, car, r.his); r.d = Math.hypot(r.x - cam.x, r.z - cam.z); if (r.d < 190) near.push(r); k++; }
    near.sort((a, b) => a.d - b.d); S.cars = k;
    // (his own two beams are real lights, set for a street with no light of its own: they burnt the road ahead to a blank. Down to
    // what a ride gives them, hw-drive.js, by their colour, so whoever sets their strength need not know)
    if (car?.headLights) { const L = n.StreetLight.U.k.value, HL = n.HEADLIGHTS, full = HL ? HL.intensity / 700 : 1, want = 1 + (Math.min(1, BEAM / Math.max(full, 0.001)) - 1) * L; for (const s of car.headLights) { let c = beamOf.get(s); if (!c) beamOf.set(s, (c = s.color.clone())); s.color.copy(c).multiplyScalar(want); } }
    // (his own had a flat patch of dark under it, made for one car and level: half of it under the road on a hill. This one's takes its place)
    if (dark && !flat && car?.mesh) { flat = car.mesh.children.find((c) => c.isMesh && c.renderOrder === 998 && c.geometry?.parameters?.width === 2.22) || null; if (flat) flat.visible = false; }
    if (dark) { let i = 0; for (const r of near) { if (i >= SHADOWS) break; if (r.d > 110) continue; const s = Math.sin(r.h), c = Math.cos(r.h), q = r.hl * 0.8, w = r.hw * 0.9, ya = ground(r.x + s * q, r.z + c * q), yb = ground(r.x - s * q, r.z - c * q), yc = ground(r.x + c * w, r.z - s * w), yd = ground(r.x - c * w, r.z + s * w), ym = (ya + yb) / 2; if (Math.abs(r.y - ym) > 1.2) continue;
      _z.set(s * 2 * q, ya - yb, c * 2 * q).normalize(); _x.set(c * 2 * w, yc - yd, -s * 2 * w).normalize(); _y.crossVectors(_z, _x).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x.multiplyScalar((r.hw + OUT) * 2), _y, _z.multiplyScalar((r.hl + OUT) * 2)); _m.setPosition(r.x, ym + 0.03, r.z); bodies.setXY(i, r.hw, r.hl); dark.setMatrixAt(i++, _m); }
      if (i || S.lit) { for (let j = i; j < S.lit; j++) dark.setMatrixAt(j, zero); dark.instanceMatrix.needsUpdate = true; bodies.needsUpdate = true; } S.lit = i; }
    S.ms = S.ms * 0.95 + (performance.now() - t0) * 0.05;
  }
  // each near car's image in the road (one mesh, see imageOf), and the car itself left out of that picture where it would be drawn in
  // it: put away just before it is drawn, back just after (StreetProbe.render comes next, main.js)
  const images = new THREE.Group(); images.name = 'car-images'; images.matrixAutoUpdate = false; const away = [], extras = n.mirrorExtras; n.mirrorExtras = () => [...(extras ? extras() : []), images];
  const back = () => { for (const o of away) o.visible = true; away.length = 0; }; n.afterMirror = back;
  function reflect(car) {
    back(); for (const m of images.children) m.visible = false; if (!(n.StreetMirror.U.k.value > 0.001)) return;
    for (const r of near) { const m = r.image, o = r.ref.deref(); if (!m || !o || r.d > 130) continue; if (m.parent !== images) { m.layers.set(n.StreetMirror.LAYER); m.matrixAutoUpdate = false; images.add(m); } o.updateWorldMatrix(true, false); m.matrix.copy(o.matrixWorld); m.matrixWorld.copy(o.matrixWorld); m.visible = true; /* (the scene's own matrices were worked out before this) */ const drawn = r.his ? car.mesh : o; if (drawn?.visible) { drawn.visible = false; away.push(drawn); } }
  }
  // what they throw on the road, with the rest of the street's light; and the street they mirror, found at the last moment before the frame
  const off = n.StreetLight.add('cars', (put) => {
    try { reflect(W.car); } catch (e) { back(); if (!S.bad2) { S.bad2 = 1; console.warn('[car finish] image', e); } }
    try { street?.tick(); } catch (e) { if (!S.bad) { S.bad = 1; console.warn('[car street]', e); } }
    const q = Math.max(0, Math.min(1, ((n.cityUniforms?.uInteriorGlow?.value ?? 0) - 0.6) / 0.55)); if (!(q > 0.02)) return;
    // (from a stride ahead of its nose and behind its tail, so a car is never lit by its own)
    for (const r of near) { if (r.d > 150) break; const s = Math.sin(r.h), c = Math.cos(r.h), b = q * (r.his ? 1.25 : 1), f = r.hl + 15, t = r.hl + 6;
      put({ x: r.x + s * f, z: r.z + c * f, kind: 3, hx: 5.4, hz: 13, a: r.h, h: 1, r: 3.8 * b, g: 3.4 * b, b: 2.8 * b });
      put({ x: r.x - s * t, z: r.z - c * t, kind: 3, hx: 2.7, hz: 3.7, a: r.h + Math.PI, h: 1, r: (1.5 + 6 * r.brake) * q, g: 0.03 * q, b: 0.03 * q });
      // (a police car's bar going round: red on one side of it, blue on the other, each as it flashes)
      const B = r.car.deref()?.beacons, red = B?.red?.visible ? B.red.material?.emissiveIntensity || 0 : 0, blue = B?.blue?.visible ? B.blue.material?.emissiveIntensity || 0 : 0; for (const [e, sd, C] of [[red, 1, [1, 0.02, 0.02]], [blue, -1, [0.03, 0.12, 1]]]) if (e > 0.05) { const w = Math.min(2.6, e * 1.3) * q; put({ x: r.x + c * sd * 5.2, z: r.z - s * sd * 5.2, kind: 0, hx: 11, h: 3.2, r: C[0] * w, g: C[1] * w, b: C[2] * w }); } }
  });
  requestAnimationFrame(tick);
  // the cars a mission will bring, their shaders written before one of them is seen: each model built once out of sight as the mission
  // starts, and handed to the renderer a part at a time, a frame between them (main.js warm())
  const ready = new Set(), frame = () => new Promise((r) => requestAnimationFrame(r)); let mission = null, busy = false;
  async function ahead() {
    const id = W.mission?.id, def = W.pack?.def; if (!id || id === mission || busy || !app.warm || !app.ready) return; mission = id; busy = true;
    try {
      // (in the order the mission speaks of them; its taxi; and where somebody comes after him, the police and the plain van, runner.js setChaseModels)
      const H = await import('./vehicles/hotel-cars.js'), said = JSON.stringify(def?.missions?.find((m) => m.id === id)?.steps || []), at = new Map(), say = (word, k) => { const i = said.indexOf(word); if (i >= 0) at.set(k, Math.min(at.get(k) ?? 1e9, i)); }, named = (v) => String(v).replace(/^hotel\//, '');
      for (const [k, v] of Object.entries(def?.carModels || {})) say(`"${k}"`, named(v)); for (const k of Object.keys(H.HOTEL_CARS)) say(`"${k}"`, k); say('"type":"robotaxi"', 'driftline-robotaxi'); for (const w of ['"chaser"', '"pursuit"', '"heat"']) { say(w, named(def?.policeCar || 'doug-interceptor')); say(w, 'gray-van'); }
      for (const [k] of [...at].sort((p, q) => p[1] - q[1])) {
        if (ready.has(k) || stopped) continue; ready.add(k); try { await H.preloadHotelCars([k]); } catch { continue; } const car = H.buildHotelCar(THREE, k); if (!car) continue;
        const seen = new Set(), parts = []; car.group.traverse((m) => { if (!m.isMesh || !m.geometry?.attributes?.position) return; for (let p = m; p; p = p.parent) if (!p.visible) return; const key = [].concat(m.material).map((x) => x.uuid).join() + Object.keys(m.geometry.attributes).join(); if (!seen.has(key)) { seen.add(key); parts.push(m); } });
        for (const m of parts) { if (stopped) return; m.frustumCulled = false; await app.warm(m, { hold: false }); await frame(); } S.ahead = [...(S.ahead || []), `${k} ${parts.length}`];
        if (k === 'kastell') (await import('./kastell.js')).fillKastell(THREE, 2).catch(() => {}); // (this one came out of the few kept ahead)
      }
    } catch (e) { console.warn('[car finish] ahead', e); } finally { busy = false; }
  }
  const clock = /[?&]carahead=0\b/.test(query()) ? 0 : setInterval(ahead, 1200);
  return { street, cars: CARS, dark, near, stats: () => ({ cars: S.cars, near: near.length, ms: +S.ms.toFixed(3), kinds: kinds.size, ahead: S.ahead, street: street?.stats() }), stop() { stopped = true; clearInterval(clock); off(); back(); images.clear(); dark?.removeFromParent(); if (flat) flat.visible = true; } };
}
