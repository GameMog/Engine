(function () {
// cities/sf/js/street-rain.js (Goonstown, 16 Dec 2026): rain on a lit street. The weather's own rain (js/weather.js, every
// city's) is nine hundred drops in a box of a few metres, lit by eight lamps: on these streets it read as a few pale
// scratches on the lens. Rain at night is not seen but for what is behind it: it is a fine grain that comes up gold under a
// lamp and pink under a sign and is gone in the dark between. So here:
//   the rain      some thousands of fine short streaks to 30 m out, each lit by the street where it falls (street-light.js's
//                 picture of it) and, most of all, by the lit air it crosses (street-mist.js: a lamp behind it)
//   the splashes  small crowns on the road and the pavement near the lens, each sat on what the city's own depth has there
//   the car       the same on his roof, his boot and his bonnet, where its own shape says they are
//   the spray     what the wheels of a car at speed throw up off a wet road and drag behind it, lit the same, red in his
//                 tail lamps; thinner on a night that is only wet
// All of it on the graphics card from fixed seeds, four draws, into a picture of its own after the city (so the fog that goes
// over the far street does not go over the rain in front of it), and laid over the frame with the air in the post pass.
//
// Built only for a world that asks (as street-mirror.js), on WebGPU on a computer. API, window.NYC.StreetRain:
//   wanted()                 a world asked for it, on a machine for it
//   at() -> vec3             the rain over this pixel, for the post pass (street-sky.js over)
//   set({ k, ... })          how much of it the world wants (streets.js); gain, spray: its light
//   update(dt, camera, weather)   every frame, from the weather (js/weather.js): true when this draws the rain, not that
//   warm(app)                its shaders made behind the cover
//   stats()
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, If, uniform, texture, attribute, vec2, vec3, vec4, float, mix, max, min, clamp, smoothstep, abs, length, dot, exp, sqrt, sin, floor, fract, pow, screenUV, positionGeometry, varying, select } = T;
const wanted = () => !!window.NYC.StreetMirror?.wanted();
const DROPS = 8200, CROWNS = 1700, ONCAR = 150, PUFFS = 480, SPAN = 320, FAR = 2600;
const U = {
  k: uniform(0), show: uniform(0), time: uniform(0), gain: uniform(1), spray: uniform(1), amb: uniform(new THREE.Vector3(0.02, 0.018, 0.032)),
  vp: uniform(new THREE.Matrix4()), eye: uniform(new THREE.Vector3()), right: uniform(new THREE.Vector3(1, 0, 0)), up: uniform(new THREE.Vector3(0, 1, 0)), z: uniform(new THREE.Vector2(0, 1)), px: uniform(new THREE.Vector3(1, 1, 1)), // px: the picture's half pixel (clip), its aspect, the lens's spread
  mid: uniform(new THREE.Vector3()), low: uniform(0), drift: uniform(new THREE.Vector2()), wind: uniform(new THREE.Vector2(1.6, 0.5)), go: uniform(new THREE.Vector3()), // the box's middle, its floor; the wind; the lens's own way
  org: uniform(new THREE.Vector2()), lit: uniform(0), road: uniform(0), // street-light.js's window and its strength; the street under the lens
  car: uniform(new THREE.Matrix4()), roof: uniform(0), size: uniform(new THREE.Vector4(1, 1, 0, 0)), tail: uniform(new THREE.Vector4()), // his car: where, its shape read or not, its plan (half width, half length), its tail lamps
};
const S = { k: 0, on: false, spray: 0, rain: 0, w: 0, h: 0, n: 0, ms: 0, puffs: 0, lastPuff: -9, t: 0, shape: '' };
// (filtered stand-ins until there are pictures, one each: three writes the sampling into the shader by what is there when it is built)
const standIn = () => { const t = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
const tR = texture(standIn());
const at = () => { const c = vec3(0).toVar(); If(U.show.greaterThan(0.5), () => { c.assign(tR.sample(screenUV).level(0).rgb); }); return c; };

// ---------------------------------------------------------------- his car's shape from above: the height of its top every 8 cm
const MIDDLE = [[0.34, 0.33]], OVER = [[0, 0], [1, 0], [0, 1], [0.34, 0.33], [0.5, 0.5], [0.5, 0], [0, 0.5], [0.2, 0.6], [0.6, 0.2], [0.2, 0.2]], GX = 28, GZ = 72, shape = new Float32Array(GX * GZ * 4); let shapeTex = null;
function readShape(mesh, box) {
  const inv = new THREE.Matrix4(), m = new THREE.Matrix4(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); shape.fill(0); let n = 0;
  mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert();
  mesh.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || !o.visible || !o.geometry?.attributes?.position || o.material?.transparent || /light|beam|shadow|glow/i.test(o.name + (o.parent?.name || ''))) return; for (let q = o.parent; q && q !== mesh; q = q.parent) if (!q.visible) return;
    const P = o.geometry.attributes.position, I = o.geometry.index, N = I ? I.count : P.count; if (N > 600000) return; m.multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i + 2 < N; i += 3) { a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(m); c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(m);
      const ny = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z), len = Math.hypot((b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y), ny, (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)); if (!(Math.abs(ny) > 0.55 * len)) continue;
      // (a wide panel covers many squares: its corners, its middle and its sides'; a small one is in one, its middle enough)
      for (const [u, v] of Math.max(Math.abs(b.x - a.x), Math.abs(c.x - a.x), Math.abs(b.z - a.z), Math.abs(c.z - a.z)) < 0.07 ? MIDDLE : OVER) { const x = a.x + (b.x - a.x) * u + (c.x - a.x) * v, y = a.y + (b.y - a.y) * u + (c.y - a.y) * v, z = a.z + (b.z - a.z) * u + (c.z - a.z) * v, gx = Math.floor((x / box.x * 0.5 + 0.5) * GX), gz = Math.floor((z / box.y * 0.5 + 0.5) * GZ); if (gx < 0 || gz < 0 || gx >= GX || gz >= GZ || y < 0.35 || y > 2.6) continue; const k = (gz * GX + gx) * 4; if (y > shape[k]) { if (!shape[k]) n++; shape[k] = y; } } } });
  shapeTex.needsUpdate = true; return n;
}

// ---------------------------------------------------------------- the picture
let rt = null, scene = null, cam = null, tE = null, tM = null, mats = [], aB = null, aV = null;
const hash = (p) => fract(sin(p).mul(43758.5453));
function build(app) {
  const N = window.NYC, depthTex = app.postFX.scenePass.renderTarget.depthTexture;
  rt = new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false, samples: 0, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); rt.texture.name = 'StreetRain';
  tE = texture(standIn()); tM = texture(standIn());
  shapeTex = new THREE.DataTexture(shape, GX, GZ, THREE.RGBAFormat, THREE.FloatType); shapeTex.minFilter = shapeTex.magFilter = THREE.NearestFilter; shapeTex.generateMipmaps = false;
  // (as far as the city goes that way, straight in, m)
  const deep = (st) => { const z = texture(depthTex, st).r; return select(z.lessThanEqual(0), float(FAR), U.z.y.div(z.add(U.z.x))); };
  const uvOf = (n) => vec2(n.x.mul(0.5).add(0.5), float(0.5).sub(n.y.mul(0.5)));
  // the street's light at a place: the lamps' and signs' pool there, brighter nearer their height, none over them; and the lit
  // air this way
  const street = (P) => { const q = P.xz.sub(U.org).div(SPAN), e = min(min(q.x, q.y), min(float(1).sub(q.x), float(1).sub(q.y))), h = P.y.sub(U.road); return tE.sample(clamp(q, 0.001, 0.999)).level(0).rgb.mul(smoothstep(0.0, 0.05, e)).mul(U.lit).mul(smoothstep(10.5, 5.5, h)).mul(max(h, 0).mul(0.09).add(1)); };
  const air = (n) => min(tM.sample(clamp(uvOf(n), 0.002, 0.998)).level(0).rgb, vec3(1.6));
  const quad = (n, at4) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, a] of Object.entries(at4)) g.setAttribute(k, a); g.instanceCount = n; return g; };
  let sd = 4711; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), seeds = (n) => new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, rnd), 4);
  const make = (name, geo, vert, frag) => { const m = new THREE.NodeMaterial(); m.name = name; m.transparent = true; m.depthTest = m.depthWrite = false; m.side = THREE.DoubleSide; m.blending = THREE.CustomBlending; m.blendEquation = m.blendEquationAlpha = THREE.AddEquation; m.blendSrc = m.blendDst = m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor; m.vertexNode = vert; m.fragmentNode = frag; const o = new THREE.Mesh(geo, m); o.name = name; o.frustumCulled = false; scene.add(o); mats.push(o); return o; };
  scene = new THREE.Scene(); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const A = attribute('aS', 'vec4'), Q = positionGeometry.xy, NONE = vec4(2, 2, 2, 1), wrap = (x, mid, b) => { const r = x.sub(mid).add(b * 0.5); return r.sub(floor(r.div(b)).mul(b)).sub(b * 0.5).add(mid); };
  { // the rain: each streak from where a drop was to where it is, as this lens sees it go
    const BX = 34, BY = 15, spd = A.w.mul(2.6).add(8.2), fell = U.time.mul(spd).add(A.z.mul(BY)), turn = floor(fell.div(BY)).toVar(), y = float(BY).sub(fell.sub(turn.mul(BY)));
    const X = wrap(fract(A.x.add(hash(turn.mul(1.73).add(A.z.mul(17))))).mul(BX).add(U.drift.x), U.mid.x, BX), Z = wrap(fract(A.y.add(hash(turn.mul(2.91).add(A.w.mul(13))))).mul(BX).add(U.drift.y), U.mid.z, BX);
    const sway = sin(U.time.mul(A.x.add(0.6)).add(A.y.mul(6.28))).mul(0.5), P = vec3(X, U.low.add(y), Z).toVar();
    const V = vec3(U.wind.x.add(sway), spd.negate(), U.wind.y.add(sway.mul(0.6))).sub(U.go.mul(0.3)), c1 = U.vp.mul(vec4(P, 1)).toVar(), c0 = U.vp.mul(vec4(P.sub(V.mul(0.021)), 1)).toVar();
    const n1 = c1.xy.div(max(c1.w, 0.05)).toVar(), n0 = c0.xy.div(max(c0.w, 0.05)), asp = vec2(U.px.y, 1), d = n1.sub(n0).mul(asp).toVar(), L = length(d).toVar(), dir = d.div(max(L, 0.00001)).toVar();
    const far = c1.w, wide = float(0.0013).mul(U.px.z).div(far).toVar(), half = max(wide, U.px.x.mul(1.15)).toVar(), len = clamp(L, U.px.x.mul(5), 0.11);
    const at2 = n1.mul(asp).sub(dir.mul(len).mul(float(1).sub(Q.y))).add(vec2(dir.y.negate(), dir.x).mul(Q.x).mul(half)).div(asp);
    const rel = P.sub(vec3(U.mid.x, 0, U.mid.z)), edge = smoothstep(BX * 0.5, BX * 0.38, abs(rel.x)).mul(smoothstep(BX * 0.5, BX * 0.38, abs(rel.z))).mul(smoothstep(0.0, 1.2, y)).mul(smoothstep(BY, BY - 2.0, y)).mul(smoothstep(1.3, 3.6, far));
    const vis = varying(edge.mul(clamp(wide.div(U.px.x.mul(1.15)), 0.30, 1).mul(0.9)).mul(float(0.11).div(max(L, 0.11)))), vQ = varying(Q), vW = varying(far), vN = varying(at2);
    const vC = varying(U.amb.mul(1.5).add(street(P).mul(0.24)).add(air(n1).mul(2.3)));
    make('street-rain', quad(DROPS, { aS: seeds(DROPS) }), select(c1.w.lessThan(0.6), NONE, vec4(at2, 0.5, 1)), Fn(() => {
      const a = float(1).sub(abs(vQ.x)).mul(smoothstep(0.0, 0.45, vQ.y)).mul(smoothstep(1.0, 0.86, vQ.y).mul(0.6).add(0.4)), seen = smoothstep(-0.05, 0.1, deep(uvOf(vN)).sub(vW));
      return vec4(vC.mul(a).mul(vis).mul(seen).mul(U.k).mul(U.gain), 0);
    })());
  }
  // a crown: the low ring it leaves and a few beads thrown up out of it, no two alike (age 0..1; Q.x -1..1, Q.y 0..1; r: its own four numbers)
  const crown = (q, age, r) => { const up = age.mul(float(1).sub(age)).mul(4), out = age.mul(0.8).add(0.1); let s = exp(pow(q.x.mul(1.1).div(out.add(0.12)), 4).add(pow(q.y.sub(0.04).mul(13), 2)).negate()).mul(0.55); for (const [x, h] of [[r.x.sub(1), r.y], [r.y.mul(0.8).sub(0.4), r.z.mul(0.5).add(0.5)], [r.z, r.w]]) { const y = up.mul(h.mul(0.6).add(0.4)).mul(0.9); s = s.add(exp(pow(q.x.sub(out.mul(x)).mul(11), 2).add(pow(q.y.sub(y).mul(5.5), 2)).negate()).mul(0.95)); } return s.mul(float(1).sub(age)); };
  const sprite = (P, w, h) => U.vp.mul(vec4(P.add(U.right.mul(Q.x.mul(w))).add(U.up.mul(Q.y.mul(h))), 1));
  { // on the ground: each in a square of its own for a moment, then another; set down on whatever the depth has there, the road's own crown or the pavement
    const B = 30, per = 0.46, f = U.time.div(per).add(A.z.mul(7)), turn = floor(f).toVar(), age = fract(f).mul(per / 0.19).toVar();
    const X = wrap(fract(A.x.add(hash(turn.mul(1.31).add(A.w.mul(23))))).mul(B), U.mid.x, B), Z = wrap(fract(A.y.add(hash(turn.mul(2.17).add(A.z.mul(19))))).mul(B), U.mid.z, B), gy = N.groundHeightNode ? N.groundHeightNode(vec2(X, Z)) : U.road;
    const P0 = vec3(X, gy.add(0.02), Z).toVar(), c = U.vp.mul(vec4(P0, 1)).toVar(), w0 = max(c.w, 0.05).toVar(), got = deep(uvOf(c.xy.div(w0))).toVar(), lift = w0.sub(got).div(w0).mul(U.eye.y.sub(P0.y)).toVar();
    const P = U.eye.add(P0.sub(U.eye).mul(min(got.div(w0), 1.0))).toVar(), ok = age.lessThan(1).and(c.w.greaterThan(2.0)).and(lift.lessThan(0.34)).and(lift.greaterThan(-0.4)), big = A.w.mul(0.5).add(0.75);
    const dist = length(P.sub(U.eye)), vA = varying(min(age, 1)), vQ = varying(Q), vS = varying(smoothstep(21, 11, dist).mul(smoothstep(B * 0.5, B * 0.4, abs(X.sub(U.mid.x)))).mul(smoothstep(B * 0.5, B * 0.4, abs(Z.sub(U.mid.z)))));
    const vR = varying(fract(A.add(turn.mul(0.377)))), n = c.xy.div(w0), vC = varying(U.amb.mul(1.1).add(street(P).mul(0.30)).add(air(n).mul(0.7))), grow = max(dist.div(7), 1);
    make('street-rain-road', quad(CROWNS, { aS: seeds(CROWNS) }), select(ok, sprite(P, big.mul(0.042).mul(grow), big.mul(0.062).mul(grow)), NONE), Fn(() => vec4(vC.mul(crown(vQ, vA, vR)).mul(vS).mul(U.k).mul(U.gain).mul(0.95), 0))());
  }
  { // on his car
    const per = 0.34, f = U.time.div(per).add(A.z.mul(5)), turn = floor(f).toVar(), age = fract(f).mul(per / 0.14).toVar(), u = fract(A.x.add(hash(turn.mul(1.97).add(A.w.mul(29))))), v = fract(A.y.add(hash(turn.mul(2.63).add(A.z.mul(31)))));
    const y = texture(shapeTex, vec2(u, v)).level(0).r.toVar(), L0 = vec3(u.sub(0.5).mul(2).mul(U.size.x), y.add(0.012), v.sub(0.5).mul(2).mul(U.size.y)), P = U.car.mul(vec4(L0, 1)).xyz.toVar(), c = U.vp.mul(vec4(P, 1)).toVar(), w0 = max(c.w, 0.05);
    const ok = age.lessThan(1).and(y.greaterThan(0.1)).and(U.roof.greaterThan(0.5)).and(c.w.greaterThan(1.2)), vA = varying(min(age, 1)), vQ = varying(Q), vW = varying(c.w), cc = sprite(P, float(0.027), float(0.042)).toVar(), vR = varying(fract(A.add(turn.mul(0.377)))), vN = varying(cc.xy.div(max(cc.w, 0.05)));
    const vC = varying(U.amb.mul(1.3).add(street(P).mul(0.24)).add(air(c.xy.div(w0)).mul(0.8)));
    make('street-rain-car', quad(ONCAR, { aS: seeds(ONCAR) }), select(ok, cc, NONE), Fn(() => vec4(vC.mul(crown(vQ, vA, vR)).mul(smoothstep(-0.14, -0.02, deep(uvOf(vN)).sub(vW))).mul(U.k).mul(U.gain).mul(0.7), 0))());
  }
  { // what the wheels throw up: aB where it left the road and when; aV its way then, and how big
    const dyn = () => { const a = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 4).fill(-1e4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; }; aB = dyn(); aV = dyn(); const B = attribute('aB', 'vec4'), V = attribute('aV', 'vec4');
    const life = V.w.mul(0.5).add(0.7), age = U.time.sub(B.w).div(life).toVar(), t = U.time.sub(B.w), slow = float(1).sub(exp(t.mul(-2.2))).div(2.2), P = B.xyz.add(V.xyz.mul(slow)).add(vec3(U.wind.x.mul(0.25), 0, U.wind.y.mul(0.25)).mul(t)).toVar(), R = mix(float(0.13), V.w.mul(0.7).add(0.7), sqrt(clamp(age, 0, 1)));
    const c = U.vp.mul(vec4(P, 1)).toVar(), C = U.vp.mul(vec4(P.add(U.right.mul(Q.x.mul(R))).add(U.up.mul(Q.y.mul(2).sub(1).mul(R).mul(0.8))), 1)).toVar(), ok = age.greaterThanEqual(0).and(age.lessThan(1)).and(c.w.greaterThan(0.8));
    const red = P.sub(U.tail.xyz), lamps = street(P).mul(0.2).add(air(c.xy.div(max(c.w, 0.05))).mul(0.4)).toVar(), vC = varying(U.amb.mul(1.6).add(mix(lamps, vec3(dot(lamps, vec3(0.3, 0.55, 0.15))), 0.6)).add(vec3(1.0, 0.07, 0.025).mul(U.tail.w).mul(exp(dot(red, red).mul(-0.42)))));
    const vF = varying(smoothstep(0.0, 0.07, age).mul(pow(max(float(1).sub(age), 0), 1.5)).mul(smoothstep(0.9, 3.0, c.w))), vQ = varying(vec2(Q.x, Q.y.mul(2).sub(1))), vW = varying(c.w), vN = varying(C.xy.div(max(C.w, 0.05))), vS = varying(vec2(B.w.mul(3.7), V.w.mul(9.1)));
    make('street-rain-spray', quad(PUFFS, { aB, aV }), select(ok, C, NONE), Fn(() => {
      const r2 = dot(vQ, vQ), soft = max(float(1).sub(r2), 0), g = sin(vQ.x.mul(5.1).add(vS.x)).mul(sin(vQ.y.mul(4.3).add(vS.y))).mul(0.45).add(0.6), near = smoothstep(0.0, 0.7, deep(uvOf(vN)).sub(vW));
      return vec4(vC.mul(soft.mul(soft)).mul(g).mul(vF).mul(near).mul(U.spray).mul(0.42), 0);
    })());
  }
}

// ---------------------------------------------------------------- every frame
const _d = new THREE.Vector3(), _v = new THREE.Vector3(), _last = new THREE.Vector3(1e9, 0, 0), _s = new THREE.Vector2(), _cc = new THREE.Color(); let putAt = 0, dirty = false, shapeAt = 0;
function puff(x, y, z, vx, vy, vz, size) { const i = putAt * 4; putAt = (putAt + 1) % PUFFS; aB.array.set([x, y, z, U.time.value], i); aV.array.set([vx, vy, vz, size], i); dirty = true; S.puffs++; S.lastPuff = U.time.value; }
const owed = new WeakMap();
// a car's two back wheels: so many puffs a second by its speed
function throwUp(o, x, y, z, yaw, vx, vz, halfL, halfW, share, dt) {
  const v = Math.hypot(vx, vz); if (v < 7) return; const rate = Math.min(1, (v - 7) / 17) * 64 * share; let q = (owed.get(o) || 0) + rate * dt; const fx = Math.sin(yaw), fz = Math.cos(yaw), back = halfL * 0.72;
  while (q >= 1) { q -= 1; const s = Math.random() < 0.5 ? 1 : -1, r = () => Math.random() - 0.5, px = x - fx * back + fz * halfW * 0.8 * s, pz = z - fz * back - fx * halfW * 0.8 * s; puff(px + r() * 0.3, y + 0.12 + Math.random() * 0.1, pz + r() * 0.3, vx * 0.84 + r() * 1.6 + fz * s * 0.8, 0.8 + Math.random() * 1.2 + v * 0.035, vz * 0.84 + r() * 1.6 - fx * s * 0.8, 0.4 + Math.random() * 0.6); }
  owed.set(o, q);
}
function update(dt, camera, weather) {
  const app = window.__NYC_APP, w = weather, rain = w && (w.mode === 'rain' || w.mode === 'drizzle') ? w.intensity * (1 - (w.shelter || 0)) * (w.mode === 'rain' ? 1 : 0.55) * Math.min(1, S.k * 2) : 0, wet = window.NYC.cityUniforms?.uRoadWetness?.value ?? 0;
  S.rain = rain; U.k.value = rain; S.on = S.k > 0.02; if (!S.on || !camera || !app) { U.show.value = 0; return false; }
  if (!rt) { if (!app.postFX?.scenePass) return false; build(app); hook(app); }
  U.time.value += dt; S.t += dt; const p = camera.position; camera.getWorldDirection(_d); const n = Math.hypot(_d.x, _d.z) || 1, G = window.NYC.Terrain, g = (x, z) => (G?.loaded ? G.groundAt(x, z) : 0);
  U.mid.value.set(p.x + (_d.x / n) * 12, 0, p.z + (_d.z / n) * 12); const g0 = g(p.x, p.z); U.road.value = g0; U.low.value = Math.max(Math.min(g0, g(U.mid.value.x, U.mid.value.z)) - 0.5, p.y - 11);
  U.drift.value.set((U.drift.value.x + U.wind.value.x * dt) % 3400, (U.drift.value.y + U.wind.value.y * dt) % 3400);
  _v.copy(p).sub(_last); const jump = _v.length(); _last.copy(p); if (dt > 0 && jump < 5) U.go.value.lerp(_v.multiplyScalar(1 / Math.max(dt, 0.004)), 0.35); else U.go.value.set(0, 0, 0);
  // (on a street that is only wet, and in the rain: what every car near throws up)
  U.spray.value = S.gainSpray * Math.min(1, Math.max(0, (wet - 0.4) / 0.4)) * (0.5 + 0.5 * rain) * S.k; const cm = app.controllerManager, me = cm?.entities?.car;
  if (U.spray.value > 0.02 && dt > 0) {
    const TS = app.trafficSystem, near = (x, z) => (x - p.x) ** 2 + (z - p.z) ** 2 < 3600;
    if (me?.mesh?.visible) throwUp(me, me.position.x, me.position.y, me.position.z, me.heading, Math.sin(me.heading) * me.speed, Math.cos(me.heading) * me.speed, me.body?.halfLength || 2.3, me.body?.halfWidth || 0.95, 1, dt);
    // (edge: one taken off the street as the night thins it keeps its place and its speed, and threw up spray with no car there)
    for (const v of TS?.cars || []) if (v.edge && near(v.x, v.z) && v.speed > 7) throwUp(v, v.x, v.y, v.z, v.yaw, Math.sin(v.yaw) * v.speed, Math.cos(v.yaw) * v.speed, v.half || 2.3, v.halfWidth || 0.95, 0.5, dt);
    for (const v of TS?.blockers || []) if (Number.isFinite(v?.vx) && near(v.x, v.z)) throwUp(v, v.x, g(v.x, v.z), v.z, v.yaw || 0, v.vx, v.vz, v.halfL || 2.4, v.halfW || 1, 0.9, dt);
  }
  // his car: where it stands, its shape from above (read once for each body he drives), its tail lamps in the spray
  const L = cm?.activeMode === 'car' && me?.mesh?.visible ? me : null; U.roof.value = 0;
  if (L) { const hw = (L.body?.halfWidth || 1) + 0.04, hl = (L.body?.halfLength || 2.4) + 0.05; U.car.value.copy(L.mesh.matrixWorld); U.size.value.set(hw, hl, 0, 0); const back = -hl * 0.98; _v.set(0, 0.75, back).applyMatrix4(L.mesh.matrixWorld); U.tail.value.set(_v.x, _v.y, _v.z, 0.16 + (L.brakeLight || L.braking ? 0.22 : 0));
    if (rain > 0.01) { const id = `${hw.toFixed(2)}:${hl.toFixed(2)}:${L.mesh.children.filter((c) => c.visible).length}`; if (id !== S.shape && S.t - shapeAt > 0.8) { shapeAt = S.t; try { const t0 = performance.now(); S.cells = readShape(L.mesh, { x: hw, y: hl }); S.readMs = Math.round(performance.now() - t0); S.shape = id; } catch (e) { S.shape = id; S.cells = 0; } } U.roof.value = S.cells > 60 ? 1 : 0; } }
  U.show.value = rain > 0.001 || (U.spray.value > 0.02 && U.time.value - S.lastPuff < 1.4) ? 1 : 0; // (nothing in the air: no picture of it)
  return w?.mode === 'rain' || w?.mode === 'drizzle';
}
function render(renderer, app, lens, all = false) {
  if (!all && (!S.on || !rt || !(U.show.value > 0.5))) return false; const t0 = performance.now();
  renderer.getDrawingBufferSize(_s); const h = Math.min(1080, Math.round(_s.y)), w = Math.max(2, Math.round(h * _s.x / Math.max(1, _s.y))); if (w !== S.w || h !== S.h) { S.w = w; S.h = h; rt.setSize(w, h); }
  const e = lens.matrixWorld.elements, p = lens.projectionMatrix.elements; U.vp.value.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse); U.eye.value.set(e[12], e[13], e[14]); U.right.value.set(e[0], e[1], e[2]); U.up.value.set(0, 1, 0); U.z.value.set(p[10], p[14]); U.px.value.set(1 / h, w / h, p[5]);
  const SL = window.NYC.StreetLight, SM = window.NYC.StreetMist; if (SL?.rt) { tE.value = SL.rt.texture; U.org.value.copy(SL.U.org.value); U.lit.value = SL.U.k.value * SL.U.gain.value; } if (SM?.rt) tM.value = SM.rt.texture;
  const falls = U.k.value > 0.001; mats[0].visible = mats[1].visible = falls; mats[2].visible = falls && U.roof.value > 0.5; mats[3].visible = U.spray.value > 0.02; if (all) for (const m of mats) m.visible = true;
  if (dirty) { dirty = false; aB.needsUpdate = true; aV.needsUpdate = true; }
  const R0 = { t: renderer.getRenderTarget(), m: renderer.getMRT(), a: renderer.autoClear, c: renderer.getClearAlpha() }; renderer.getClearColor(_cc);
  try { renderer.autoClear = true; renderer.setClearColor(0x000000, 0); renderer.setMRT(null); renderer.setRenderTarget(rt); renderer.render(scene, cam); tR.value = rt.texture; }
  finally { renderer.setRenderTarget(R0.t); renderer.setMRT(R0.m); renderer.autoClear = R0.a; renderer.setClearColor(_cc, R0.c); }
  S.n++; S.ms = S.ms * 0.9 + (performance.now() - t0) * 0.1; return true;
}
let hooked = null;
function hook(app) {
  const sp = app.postFX.scenePass; if (hooked === sp) return; hooked = sp; const draw = sp.updateBefore.bind(sp);
  sp.updateBefore = (frame) => { const r = draw(frame); if (S.on && sp.scene === app.scene) { try { render(frame.renderer, app, sp.camera); } catch (e) { console.warn('[streets] rain', e); S.k = 0; S.on = false; U.k.value = U.show.value = 0; } } return r; };
}
S.gainSpray = 1;
// (its shaders made ahead of the first rain, streets.js: one frame of it, empty)
function warm(app) { if (!wanted() || rt || !app?.postFX?.scenePass?.renderTarget?.depthTexture) return; try { build(app); hook(app); render(app.renderer, app, app.cameraSystem.camera, true); } catch (e) { console.warn('[streets] rain', e); } }
function set(o = {}) { if (o.k != null) { S.k = Math.max(0, Math.min(1, +o.k || 0)); if (!(S.k > 0)) { S.on = false; U.k.value = U.show.value = 0; } } if (Number.isFinite(o.gain)) U.gain.value = o.gain; if (Number.isFinite(o.spray)) S.gainSpray = o.spray; return stats(); }
const stats = () => ({ k: S.k, on: S.on, rain: +S.rain.toFixed(2), spray: +U.spray.value.toFixed(2), size: [S.w, S.h], cells: S.cells, readMs: S.readMs, puffs: S.puffs, ms: +S.ms.toFixed(2), frames: S.n });
window.NYC.StreetRain = { wanted, at, set, warm, update, stats, U, get rt() { return rt; } };
})();
