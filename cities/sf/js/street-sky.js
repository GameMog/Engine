(function () {
// cities/sf/js/street-sky.js (Goonstown, 16 Dec 2026): the night air. The neon nights had one flat navy over them, and the
// fog, the cars' paint and the wet road all took their colour from it. A city's own night is never that: low broken cloud
// goes over, lit from below by the streets, violet and rose overhead and amber where the town is thickest, with deep
// blue-black in the gaps; and San Francisco has its fog, a low bank that stands at the end of a street and takes the tops
// off the towers. Here are both, in one palette, so one melts into the other:
//   the dome     in place of the clear night sky (lighting.js, the sky's own material), and so in the environment baked from
//                it, in the road's mirror and in what the cars reflect
//   the air      over the finished frame (post-processing.js, where the aerial fog goes on): a haze that thickens with
//                distance, the bank over it with its floor, its top and its holes, over the buildings and the sky alike
// and the hour's last light: at dusk a band of it on the horizon where the sun went, the clouds caught from under by it.
//
// The clouds are one small tiling picture made once (four kinds of noise in its four channels), read three times a pixel of
// sky: a good deal less than the clear sky's own clouds cost. They hang at a height over the town, so they go by as he drives.
//
// Built only for a world that asks (window.NYC.streetMirrorWanted, as street-mirror.js), on WebGPU on a computer; U.k is 0
// until the game turns it on, and the sky and the fog are then as they were. API, window.NYC.StreetSky:
//   wanted()               a world asked for it, on a machine for it (decided once)
//   dome(old, sky) -> vec3 the sky's colour node: the old one's until k, the clouds' after
//   over(color, world, eye, depth)   the air laid over the frame's colour (a .toVar()), in the post pass
//   reflected(color, world, eye) -> vec3   the same in short, for what stands in the road's mirror
//   set({ k, look })       how much of it, and the look (clock.js AIR): its colours in linear light, its covers and densities
//   update(camera, ls)     every frame, before it is drawn (lighting.js)
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, If, uniform, texture, vec2, vec3, vec4, float, mix, max, min, clamp, smoothstep, abs, length, dot, pow, exp, normalize, positionWorld, cameraPosition, select } = T;

const wanted = () => !!window.NYC.StreetMirror?.wanted();
const V3 = (r = 0, g = 0, b = 0) => uniform(new THREE.Vector3(r, g, b));
const DECK = 430;   // m, the broken cloud's floor over the lens
const FAR = 2600;   // m, as far as the air goes on over the open sky

const U = {
  k: uniform(0),       // the dome: 0 the clear sky as it was .. 1 this one
  off: uniform(0),     // how much of the engine's own aerial fog stands aside for it: the same, none under a story shot's own deck
  air: uniform(0),     // this air over the frame: as much, and thin from high over the town
  eye: uniform(new THREE.Vector2()), // where the clouds are seen from, world m (the same for the bake and the mirror)
  drift: uniform(new THREE.Vector4()), // the clouds' and the bank's way gone, m
  city: uniform(new THREE.Vector2(-60, 40)), // the middle of the town's light
  town: V3(1, 0, 0),   // the way to it from here (x, z), and how much he is in it (0..1)
  reach: uniform(1),   // how much of its glow comes this far: whole in the town, a fifth from out over the bay
  // the dome
  cover: uniform(0.6), gapTop: V3(), gapLow: V3(), cloudA: V3(), cloudB: V3(), violet: V3(), rose: V3(), amber: V3(),
  moon: uniform(new THREE.Vector3(0.46, 0.44, -0.77).normalize()), moonK: uniform(0),
  // the last light: where it is, how much, its colours from the horizon up, and the clouds' undersides
  west: uniform(new THREE.Vector2(-0.82, -0.57)), sun: V3(-0.82, 0.05, -0.57), sunK: uniform(0), dusk: uniform(0), ember: V3(), flush: V3(), duskTop: V3(), duskCloud: V3(),
  // the bank: how thick (1/m), its floor, how soft that is, its top, m over the street; the holes in it; m from the lens: none .. whole
  ground: uniform(0), haze: uniform(0.0009), bank: uniform(0.007), floor: uniform(34), soft: uniform(46), top: uniform(190), holes: uniform(0.42), near: uniform(new THREE.Vector2(95, 360)),
  far: uniform(0.35),  // its foot, down on the street, past the near
};

// ---------------------------------------------------------------- the picture of the clouds
// 256 px that tile: r the clouds, g their finer billows, b where they bank up or part, a the fog's own. Each is put in
// order and given back its place in it, so a share of 0.6 is six tenths of the sky
function picture(S = 256) {
  let sd = 20261; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const add = (out, f, amp, fold) => { // one octave of gradient noise, f cells across, tiling
    const gx = new Float32Array(f * f), gy = new Float32Array(f * f); for (let i = 0; i < f * f; i++) { const a = rnd() * 6.2832; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
    for (let j = 0; j < S; j++) { const y = (j / S) * f, y0 = Math.floor(y), v = y - y0, b0 = y0 * f, b1 = ((y0 + 1) % f) * f, w = v * v * v * (v * (v * 6 - 15) + 10);
      for (let i = 0; i < S; i++) { const x = (i / S) * f, x0 = Math.floor(x), u = x - x0, x1 = (x0 + 1) % f, q = u * u * u * (u * (u * 6 - 15) + 10);
        const a = gx[b0 + x0] * u + gy[b0 + x0] * v, b = gx[b0 + x1] * (u - 1) + gy[b0 + x1] * v, c = gx[b1 + x0] * u + gy[b1 + x0] * (v - 1), d = gx[b1 + x1] * (u - 1) + gy[b1 + x1] * (v - 1);
        const t = a + (b - a) * q, n = t + (c + (d - c) * q - t) * w; out[j * S + i] += (fold ? 0.5 - Math.abs(n) * 1.6 : n) * amp; } } };
  const sum = (list, fold) => { const o = new Float32Array(S * S); for (const [f, a] of list) add(o, f, a, fold); return o; };
  const r0 = sum([[3, 1], [6, 0.62], [12, 0.36], [24, 0.2], [48, 0.11]]), g0 = sum([[7, 1], [14, 0.6], [28, 0.36], [56, 0.2]], true), b = sum([[2, 1], [4, 0.5]]), a0 = sum([[4, 1], [8, 0.55], [16, 0.3], [32, 0.14]]), wx = sum([[4, 1], [9, 0.5]]), wy = sum([[4, 1], [9, 0.5]]);
  // (the clouds and the fog pulled about by a slow field of their own: torn and combed, not blots)
  const at = (f, x, y) => { x = ((x % S) + S) % S; y = ((y % S) + S) % S; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, i1 = (i + 1) % S, j1 = ((j + 1) % S) * S, j0 = j * S; return (f[j0 + i] * (1 - u) + f[j0 + i1] * u) * (1 - v) + (f[j1 + i] * (1 - u) + f[j1 + i1] * u) * v; };
  const pull = (f, k) => { const o = new Float32Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) o[j * S + i] = at(f, i + wx[j * S + i] * k, j + wy[j * S + i] * k * 0.6); return o; };
  const px = new Uint8Array(S * S * 4); [pull(r0, 34), g0, b, pull(a0, 46)].forEach((f, c) => { const o = Uint32Array.from(f, (_, i) => i).sort((p, q) => f[p] - f[q]); for (let n = 0; n < o.length; n++) px[o[n] * 4 + c] = (n / o.length) * 255; });
  const t = new THREE.DataTexture(px, S, S, THREE.RGBAFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
let tex = null; const clouds = () => tex || (tex = picture());

// ---------------------------------------------------------------- the light low in the air
// The glow over the roofs that way (flat, a level way; up, its height): the town's own, amber at its foot, rose, violet over
// it, the more the nearer its middle; and the last of the day where it went. The dome ends in it and the fog is made of it,
// so the far end of a street goes into the sky without a seam
const glow = (flat, up, lit = null) => {
  const way = mix(dot(flat, U.town.xy).mul(0.5).add(0.5), float(1), U.town.z.mul(0.7)), w = way.mul(way);
  const city = (lit ? U.reach.mul(lit) : U.reach).mul(U.violet.mul(exp(up.mul(-3.4))).mul(w.mul(0.6).add(0.4)).add(U.rose.mul(exp(up.mul(-8))).mul(w.mul(0.8).add(0.2))).add(U.amber.mul(exp(up.mul(-19))).mul(w.mul(0.72).add(0.28))));
  const west = max(dot(flat, U.west), 0), west2 = west.mul(west);
  const day = U.ember.mul(exp(up.mul(-13))).mul(west2.mul(west2).mul(0.9).add(0.1)).add(U.flush.mul(exp(up.mul(-4.6))).mul(west2.mul(0.82).add(0.18)));
  return city.add(day.mul(U.dusk));
};

// (and what of it falls on a piece of cloud or fog, by what is under it: the town, or the dark sea)
const under = (at) => { const off = at.sub(U.city).div(2500); return exp(dot(off, off).negate()).mul(0.78).add(0.22); };

// ---------------------------------------------------------------- the dome
const dome = (old, disc) => Fn(() => {
  const out = vec3(0).toVar();
  If(U.k.lessThan(0.999), () => { out.assign(old()); });
  // (where this way meets the clouds' floor, and how fast that goes from pixel to pixel: asked for outside the branch)
  const dir = normalize(positionWorld.sub(cameraPosition)).toVar(), up = max(dir.y, 0).toVar(), P = dir.xz.mul(float(DECK).div(up.add(0.055))).toVar();
  const gx = P.dFdx().toVar(), gy = P.dFdy().toVar();
  If(U.k.greaterThan(0.001), () => {
    const flat = dir.xz.div(max(length(dir.xz), 0.0001)).toVar(), at = P.add(U.eye).toVar(), C = clouds();
    const read = (p, span, d) => texture(C, p.add(d).div(span)).grad(gx.div(span), gy.div(span));
    const a = read(at, 3000, U.drift.xy).toVar(), g = read(at, 940, U.drift.xy.mul(1.35)).g.toVar();
    // (the same a stride toward the light: the side of a cloud that faces the town is the lit one)
    const lean = mix(U.town.xy.mul(150), U.west.mul(170), U.dusk.mul(0.8)), b = read(at.add(lean), 3000, U.drift.xy).toVar();
    const body = (t) => t.r.mul(0.66).add(t.b.mul(0.14)), d = body(a).add(g.mul(0.2)).toVar();
    const edge = float(0.5).add(float(0.5).sub(U.cover).mul(0.74)).toVar();
    const deep = smoothstep(edge.sub(0.02), edge.add(0.36), d).toVar(), veil = smoothstep(edge.sub(0.07), edge.add(0.13), d).toVar(), side = clamp(body(a).sub(body(b)).mul(3.0).add(0.5), 0, 1).toVar();
    // (the town's light on this piece of cloud: by what is under it)
    const lit = under(at).toVar();
    const tint = clamp(lit.mul(0.95).add(a.b.sub(0.5).mul(0.75)), 0, 1);
    const cloud = mix(U.cloudA, U.cloudB, tint).mul(lit).mul(deep.mul(0.62).add(0.38)).mul(side.mul(1.15).add(0.35)).mul(g.mul(0.5).add(0.72)).mul(smoothstep(0.2, 0.95, up).mul(-0.45).add(1)).toVar();
    // the gaps: deep, a little lighter low down; at dusk the day still in them
    const gap = mix(U.gapLow, U.gapTop, smoothstep(0.02, 0.62, up)).toVar(); gap.addAssign(U.duskTop.mul(U.dusk).mul(smoothstep(0.95, 0.0, up).mul(0.75).add(0.25)));
    If(U.dusk.greaterThan(0.001), () => { const w = max(dot(flat, U.west), 0); cloud.addAssign(U.duskCloud.mul(U.dusk).mul(w.mul(w).mul(0.85).add(0.15)).mul(exp(up.mul(-1.9))).mul(side.mul(1.3).add(0.2)).mul(deep.mul(0.5).add(0.5))); });
    // a moon behind it, where it parts
    If(U.moonK.greaterThan(0.001), () => {
      const m = max(dot(dir, U.moon), 0), ring = pow(m, 1400).mul(0.14).add(pow(m, 90).mul(0.022));
      gap.addAssign(vec3(0.62, 0.7, 0.92).mul(U.moonK).mul(ring.add(smoothstep(0.999955, 0.999975, m).mul(disc).mul(float(1).sub(deep)).mul(2.2))));
      cloud.addAssign(vec3(0.55, 0.6, 0.85).mul(U.moonK).mul(ring).mul(float(1).sub(deep)).mul(0.9));
    });
    const sky = mix(gap, cloud, veil.mul(0.98)).toVar();
    // (a story's evening with the sun still on the horizon: red and round through the haze, the cloud across it lit through)
    If(U.sunK.greaterThan(0.001), () => {
      const m = max(dot(dir, U.sun), 0), bare = float(1).sub(deep), thin = bare.mul(0.75).add(0.25);
      sky.addAssign(vec3(1, 0.30, 0.06).mul(pow(m, 900).mul(1.6).add(pow(m, 110).mul(0.45))).mul(thin).add(vec3(5.2, 1.7, 0.42).mul(smoothstep(0.99992, 0.999965, m)).mul(disc).mul(bare.mul(bare).mul(bare))).mul(U.sunK));
    });
    // and down into the lit air over the roofs; under the horizon, the dark street
    const haze = exp(up.mul(-6.2)).mul(0.94);
    sky.assign(sky.mul(float(1).sub(haze)).add(glow(flat, up))); sky.mulAssign(mix(float(1), float(0.22), smoothstep(0.0, -0.16, dir.y)));
    out.assign(mix(out, sky, U.k));
  });
  return out;
})();

// ---------------------------------------------------------------- the air
// How much of it lies between the lens and a point d metres off that way (worked out from their heights, not marched): the bank,
// none of it near the lens, broken by the holes that drift in it, and the haze down in the streets. open: 1 over the sky itself,
// where the bank overhead lets the cloud through it. -> how much, and how thick it stands there (its wisps, for its light)
const TS = 70;
const lies = (eye, dir, d, open) => {
  const y0 = eye.y.sub(U.ground).toVar(), dy = dir.y.mul(d).toVar(), y1 = y0.add(dy).toVar();
  const ramp = (y, at, soft) => { const t = clamp(y.sub(at).div(soft), 0, 1); return t.mul(t).mul(0.5).mul(soft).add(max(y.sub(at).sub(soft), 0)); };
  const sum = (y) => ramp(y, U.floor, U.soft).sub(ramp(y, U.top, float(TS)));
  const thick = select(abs(dy).greaterThan(0.5), sum(y1).sub(sum(y0)).div(dy), clamp(y1.sub(U.floor).div(U.soft), 0, 1)).toVar();
  // (where this way goes into it and comes out, up or down: the holes are read there, and it is as near as that; a long way
  // through it goes by as much hole as fog)
  const tilt = select(dir.y.lessThan(0), min(dir.y, -0.0004), max(dir.y, 0.0004)).toVar(), tA = U.floor.sub(y0).div(tilt).toVar(), tB = U.top.add(TS).sub(y0).div(tilt).toVar();
  const t0 = clamp(min(tA, tB), 0, d).toVar(), t1 = clamp(max(tA, tB), 0, d).toVar(), mid = t0.add(t1).mul(0.5).toVar();
  const wisp = smoothstep(U.holes.sub(0.28), U.holes.add(0.3), texture(clouds(), eye.xz.add(dir.xz.mul(mid)).add(U.drift.zw).div(1700)).level(0).a).toVar(), bank = U.bank.mul(thick).mul(d).mul(mix(wisp, U.holes.oneMinus(), smoothstep(350, 1400, t1.sub(t0)))).mul(smoothstep(U.near.x, U.near.y, mid)).toVar();
  bank.mulAssign(mix(float(1), float(0.42), open.mul(smoothstep(0.12, 0.46, dir.y))));
  // (the haze, by how high over the ground this way runs: whole along a street, thin off a hill or up to a tower's top;
  // heavier where the bank has come down to the road: a level way never leaves it, and its wisps are read at its end)
  const half = eye.add(dir.mul(d.mul(0.5))).toVar(), over = window.NYC.groundHeightNode ? half.y.sub(window.NYC.groundHeightNode(half.xz)) : y0.add(dy.mul(0.5));
  const h = U.haze.mul(d).mul(exp(max(over, 0).div(-72))).mul(wisp.mul(U.far).mul(smoothstep(130, 480, d)).add(1)).toVar();
  return { much: float(1).sub(exp(bank.add(h.mul(h)).negate())), wisp };
};
const level = (dir) => dir.xz.div(max(length(dir.xz), 0.0001));
// its colour that way: the glow low in the air, as far as there is a town under it, the bank overhead lit from under as the
// cloud is, and on the open water a little of the moon
const hue = (eye, dir, d, wisp) => { const l = under(eye.xz.add(dir.xz.mul(min(d, FAR).mul(0.5)))).toVar(), up = max(dir.y, 0).toVar(); return glow(level(dir), up, min(l.mul(0.9).add(0.1), 1)).add(U.cloudA.mul(l).mul(float(1).sub(exp(up.mul(-3.6)))).mul(wisp.mul(1.1).add(0.35))).add(vec3(0.0045, 0.0055, 0.010).mul(U.moonK).mul(float(1).sub(l))); };
// over the finished frame: the bank and the haze on the buildings and the sky alike, what the lamps and the signs light of it
// (street-mist.js), and the rain in front of it all (street-rain.js)
const over = (color, world, eye, depth) => {
  If(U.air.greaterThan(0.001), () => {
    const ray = world.sub(eye).toVar(), len = length(ray).toVar(), dir = ray.div(max(len, 0.001)).toVar(), d = select(depth.lessThanEqual(0), float(FAR), len).toVar();
    const A = lies(eye, dir, d, select(depth.lessThanEqual(0), float(1), float(0)));
    color.assign(mix(color, hue(eye, dir, d, A.wisp), A.much.mul(U.air)));
    const M = window.NYC.StreetMist; if (M?.wanted()) color.addAssign(M.at(min(d, FAR)).mul(U.air));
  });
  const R = window.NYC.StreetRain; if (R?.wanted()) color.addAssign(R.at());
};
// the same, in short, for what stands in the wet road (street-mirror.js lays it over its picture), so the far end of the street is
// as lost in the water as it is over it: the haze, and the bank past its near and over its floor, no holes
const reflected = (color, world, eye) => {
  const ray = world.sub(eye).toVar(), len = length(ray).toVar(), dir = ray.div(max(len, 0.001)).toVar(), y = world.y.sub(U.ground), h = U.haze.mul(len).mul(exp(max(y, 0).div(-144))).mul(1.3).toVar();
  const b = U.bank.mul(0.5).mul(len).mul(smoothstep(U.near.x, U.near.y, len)).mul(smoothstep(U.floor, U.floor.add(U.soft).mul(2), y));
  return mix(color, glow(level(dir), max(dir.y, 0)), float(1).sub(exp(h.mul(h).add(b).negate())).mul(U.air));
};

// ---------------------------------------------------------------- the knobs
const S = { k: 0, thick: 0, karl: 0, cover: 0.6, moonK: 0, ground: null, t: 0 }, L = { bank: 0.012, floor: 34, holes: 0.4, far: 0.5, near: [95, 360], hazeK: 1 };
const VEC = ['gapTop', 'gapLow', 'cloudA', 'cloudB', 'violet', 'rose', 'amber', 'ember', 'flush', 'duskTop', 'duskCloud', 'sun', 'west'], NUM = ['dusk', 'soft', 'top', 'sunK'], OWN = ['bank', 'floor', 'holes', 'far', 'near', 'hazeK'];
function set(o = {}) {
  if (o.k != null) { S.k = Math.max(0, Math.min(1, +o.k || 0)); U.k.value = S.k; }
  const K = o.look; if (K) { S.cover = K.cover; S.moonK = K.moonK; for (const n of VEC) if (K[n]) U[n].value.fromArray(K[n]); for (const n of NUM) if (Number.isFinite(K[n])) U[n].value = K[n]; for (const n of OWN) if (K[n] != null) L[n] = K[n]; }
  return stats();
}
// before each frame: where he is, how far the clouds and the bank have come, how thick tonight's weather has it (thick: 0 a
// clear night .. 1 a mist). The story's 'marine' by night is that bank come right down into the street (karl); a shot with a
// deck of its own (layerTop, runner.js shot fogTop) keeps the marine layer it was framed in
const THICK = { mist: 1, drizzle: 0.8, rain: 0.65 };
function update(camera, ls, elapsed = 0) {
  if (!(S.k > 0) || !camera) { U.air.value = U.off.value = 0; return; }
  const p = camera.position || camera, c = U.city.value, dx = c.x - p.x, dz = c.y - p.z, r = Math.hypot(dx, dz) || 1, dt = Math.min(0.1, Math.max(0, elapsed - S.t)); S.t = elapsed;
  U.eye.value.set(p.x, p.z); U.town.value.set(dx / r, dz / r, Math.exp(-((r / 900) ** 2))); U.reach.value = 0.2 + 0.8 / (1 + (r / 6500) ** 4);
  U.drift.value.set(-elapsed * 7.5, elapsed * 2.6, -elapsed * 5.2, elapsed * 1.4); // (off the ocean, east)
  const T0 = window.NYC.Terrain, g = T0?.loaded ? T0.groundAt(p.x, p.z) : 0; S.ground = S.ground == null || Math.abs(g - S.ground) > 40 ? g : S.ground + (g - S.ground) * Math.min(1, dt * 0.8); U.ground.value = S.ground;
  const marine = ls?.uMarine?.value > 0.5, own = marine && Number.isFinite(ls.layerTop), w = window.NYC.Weather?.state;
  // (the rain closes the cloud over, and there is no moon in it)
  const wet = w && (w.mode === 'rain' || w.mode === 'drizzle') ? w.intensity : 0; U.cover.value = S.cover + Math.max(0, 0.9 - S.cover) * wet; U.moonK.value = S.moonK * (1 - wet);
  S.karl += ((marine && !own ? 1 : 0) - S.karl) * Math.min(1, dt * 2); S.thick = Math.max(w ? (THICK[w.mode] || 0) * w.intensity : 0, S.karl); const k = S.karl, mix1 = (a, b) => a + (b - a) * k;
  U.bank.value = L.bank * (0.18 + 0.82 * S.thick) * mix1(1, 1.6); U.floor.value = mix1(L.floor, 14); U.holes.value = mix1(L.holes + (1 - S.thick) * 0.2, 0.12); U.far.value = mix1(L.far, 1.1); U.near.value.set(mix1(L.near[0], 70), mix1(L.near[1], 250));
  U.haze.value = (ls?.uFogDensity ? ls.uFogDensity.value : 0.002) * (marine ? 1 / 0.35 : 1) * L.hazeK; // (from high over the town or the bay, a story's aerial: a fifth of it, the far view is the picture)
  U.off.value = S.k * (own ? 0 : 1); U.air.value = U.off.value * (1 - 0.8 * Math.min(1, Math.max(0, (p.y - S.ground - 170) / 160, (p.y - 330) / 100)));
}
const stats = () => ({ k: S.k, air: U.air.value, thick: +S.thick.toFixed(2), karl: +S.karl.toFixed(2), ground: S.ground, bank: U.bank.value, haze: U.haze.value, dusk: U.dusk.value, cover: U.cover.value });
window.NYC.StreetSky = { wanted, dome, over, reflected, set, update, stats, U, get thick() { return S.thick; } };
})();
