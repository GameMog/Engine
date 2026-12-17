// Mog City story runner: CAR STREET (Goonstown, the Mayor cut, 16 Dec): the street a car's paint, chrome and glass have to
// mirror. Until now every car mirrored the baked sky, one even navy, so a black one drove through a neon street as a flat
// grey shape. A live cube round the player's car (street-probe.js) showed the real street, two more views of it drawn a
// frame, for one car. Here nothing is drawn: the street is worked out where the paint is. At each point the mirrored ray
// is met with the two building fronts of the street he is on, and reads there
//   a painted strip of fronts   shops lit and shut, dark wall, lit windows, rooflines, gaps where a street crosses
//   the real signs near him     the nearest of neon.js's, where they hang, in their own colours, the wall lit round them
//   the real lamps, headlamps   the nearest of the street's lamps and of the traffic's beams
//   the road                    for a ray going down: off its water, the same street upside down, and the light lying on it
//   the sky                     night violet at the rooftops, near black over it, the glow at each end of the street
// each as sharp or as soft as the finish is (a coat of varnish, a matte black). It slides over the body as the car goes, at
// any speed, for every car alike, with no pass of its own and nothing that could be drawn into itself.
//
//   streetEnv()            the one node, for a material's envNode (carfinish.js): the baked sky by day and in a set room, the
//                          street as the night's street lights come up (StreetLight's own k)
//   createCarStreet(W)     -> { U, tick(), set({ level }), stats() }: finds his street each frame and the lights near him (called from
//                          carfinish.js, just before the frame is drawn)
import * as THREE from 'three/webgpu';
import { Fn, If, Loop, uniform, uniformArray, texture, vec2, vec3, vec4, float, int, mix, max, min, clamp, smoothstep, step, abs, length, dot, pow, exp, log2, fwidth, varying, positionWorld, pmremTexture, reflectVector, materialEnvIntensity, clearcoatRoughness } from 'three/tsl';

import { streets } from './carmove.js';

const RUN = 96, TALL = 40;       // the painted fronts: metres along the street before they come round again, metres high
const NS = 14, NL = 18;          // signs and lamps at once
const v4s = (n) => Array.from({ length: n }, () => new THREE.Vector4(0, -1e4, 0, 0));
const N = () => globalThis.window?.NYC;

export const U = {
  k: uniform(0),                                 // 0 the baked sky .. 1 the street
  at: uniform(new THREE.Vector3()),              // the middle of his street, beside him
  dir: uniform(new THREE.Vector2(0, 1)),         // the way it runs
  half: uniform(new THREE.Vector4(11, 11, 1, 1)), // out to the fronts, left and right; and is there a front (0 open ground .. 1)
  run: uniform(0),                               // metres gone along it: where the painted fronts stand
  grade: uniform(0),                             // how it climbs
  gaps: uniform(new THREE.Vector4(1e5, 1e5, 1e5, 1e5)), // the streets that cross it ahead and behind: middle, half width, twice
  front: uniform(1), sign: uniform(1), lamp: uniform(1), road: uniform(1), // each part's share, for tuning
  zenith: uniform(new THREE.Color().setRGB(0.006, 0.0052, 0.0135)), horizon: uniform(new THREE.Color().setRGB(0.072, 0.043, 0.104)), end: uniform(new THREE.Color().setRGB(0.3, 0.17, 0.2)),
  glowL: uniform(new THREE.Color(0, 0, 0)), glowR: uniform(new THREE.Color(0, 0, 0)), // the neon's colour on either side of him, all of it together
  even: uniform(new THREE.Color().setRGB(0.016, 0.012, 0.026)), // what reaches a rough face from all round
};
const sP = uniformArray(v4s(NS), 'vec4'), sA = uniformArray(v4s(NS), 'vec4'), sC = uniformArray(v4s(NS), 'vec4'); // a sign: its middle and half width; the way it lies, half height, its halo; its colour
const lP = uniformArray(v4s(NL), 'vec4'), lC = uniformArray(v4s(NL), 'vec4');                                     // a lamp: where, how big; its colour
const nS = uniform(0, 'int'), nL = uniform(0, 'int');

// ---------------------------------------------------------------- the painted fronts
// (drawn as light, not as paint: a colour here is how bright it stands, up to TOP; nothing over the roofs)
const TOP = 6;
function paintFronts() {
  const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), k = W / RUN, kh = H / TALL, Y = (m) => H - m * kh;
  let sd = 4127; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), pick = (a) => a[Math.floor(rnd() * a.length)];
  const enc = (v) => { const l = Math.max(0, Math.min(1, v / TOP)); return Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055)); }, rgb = (a, m = 1, o = 1) => `rgba(${enc(a[0] * m)},${enc(a[1] * m)},${enc(a[2] * m)},${o})`;
  const box = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a * k, Y(b + h), w * k, h * kh); };
  const WARM = [1.5, 0.98, 0.42], COOL = [0.86, 1.06, 1.42], AMBER = [1.5, 0.72, 0.16], PINK = [1.5, 0.12, 1.0], TEAL = [0.1, 1.3, 1.2];
  const widths = [13, 9, 11, 14, 8, 12, 10, 19]; let s = 0; // (96 m of lots)
  for (const w of widths) {
    const floors = pick([3, 4, 5, 6, 8, 10]), top = 4.3 + floors * 3.15, wall = pick([[0.034, 0.021, 0.044], [0.046, 0.026, 0.036], [0.026, 0.02, 0.05], [0.05, 0.034, 0.03]]);
    const g = x.createLinearGradient(0, Y(top), 0, Y(0)); g.addColorStop(0, rgb(wall, 0.45)); g.addColorStop(0.6, rgb(wall, 1)); g.addColorStop(1, rgb(wall, 1.9)); x.fillStyle = g; x.fillRect(s * k, Y(top), w * k, top * kh);
    box(s, top - 0.35, w, 0.35, rgb(wall, 1.5)); box(s, 4.15, w, 0.22, rgb(wall, 1.6)); box(s + w - 0.16, 0, 0.16, top, rgb(wall, 0.2)); // (cornice, the band over the shops, the party wall's shadow)
    // the shops: a wide lit pane, its ceiling's tubes the brightest thing in it, what stands in it dark against it; or shut
    let a = s + 0.35; while (a < s + w - 2.2) {
      const u = Math.min(s + w - 0.35 - a, 3.6 + rnd() * 2.6), r = rnd(), lit = r < 0.36 ? WARM : r < 0.6 ? COOL : null;
      if (lit) {
        const y = 0.55, h = 2.75, p = x.createLinearGradient(0, Y(y + h), 0, Y(y)); p.addColorStop(0, rgb(lit, 1.5)); p.addColorStop(0.35, rgb(lit, 0.95)); p.addColorStop(1, rgb(lit, 0.42)); x.fillStyle = p; x.fillRect(a * k, Y(y + h), (u - 1.25) * k, h * kh);
        for (let q = 0; q < 3; q++) box(a + 0.25 + q * (u - 1.6) / 3, y + h - 0.42, (u - 1.9) / 3.6, 0.13, rgb(lit, 3.6));
        for (let q = 0; q < 5; q++) box(a + rnd() * (u - 1.7), y, 0.18 + rnd() * 0.5, 0.35 + rnd() * 1.15, rgb(lit, 0.07));
        for (let q = 1; q < 3; q++) box(a + q * (u - 1.25) / 3, y, 0.07, h, rgb([0, 0, 0]));
        box(a + u - 1.12, 0.1, 0.92, 2.5, rgb(lit, 0.55)); // (its door)
      } else if (r < 0.8) { box(a, 0.4, u - 0.3, 2.9, rgb(wall, 0.25)); for (let q = 0; q < 12; q++) box(a, 0.45 + q * 0.24, u - 0.3, 0.05, rgb(wall, 0.9)); } // (a shutter)
      else { box(a, 0.4, u - 0.3, 2.9, rgb([0.006, 0.006, 0.012])); box(a + 0.5 + rnd(), 1.9, 0.9, 0.34, rgb(pick([PINK, TEAL, AMBER]), 1.7)); } // (dark, a small sign left on in the window)
      if (rnd() < 0.5) box(a + 0.2, 3.5, u - 0.8, 0.5, rgb(pick([PINK, TEAL, AMBER, WARM]), rnd() < 0.4 ? 0.9 : 0.16)); // (the sign band)
      a += u;
    }
    // the windows over them: black glass, one in five with someone in
    for (let f = 0; f < floors; f++) { const n = Math.max(2, Math.round(w / 2.6)), b = w / n; for (let q = 0; q < n; q++) { const r = rnd(), wx = s + q * b + b * 0.26, wy = 5.1 + f * 3.15; box(wx, wy, b * 0.48, 1.75, r < 0.17 ? rgb(WARM, 0.55 + rnd() * 0.75) : r < 0.21 ? rgb(COOL, 0.5) : rgb([0.007, 0.007, 0.016])); if (r < 0.21) box(wx, wy + 0.85, b * 0.48, 0.06, rgb([0, 0, 0])); } }
    s += w;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.name = 'car-street-fronts'; return t;
}

// ---------------------------------------------------------------- the street, along a ray
// P: where on the car; R: the mirrored ray (unit); cone: how far it spreads a metre (the finish, or a pixel's own share); up: P over the road
let street = null, broad = null, tGround = null;
function build() {
  if (street) return street;
  const tFront = texture(paintFronts()), tFar = texture(tFront.value), z = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); z.minFilter = z.magFilter = THREE.LinearFilter; z.generateMipmaps = false; z.needsUpdate = true;
  tGround = texture(z); // (the light lying on the road, street-light.js: its own stand-in until there is one, filtered as it is)
  street = Fn(([P, R, cone0, up]) => {
    const D = U.dir, L = vec2(D.y, D.x.negate()), rel = P.xz.sub(U.at.xz);
    const rs = dot(R.xz, D).toVar(), rt = dot(R.xz, L).toVar(), ry0 = R.y.sub(U.grade.mul(rs)).toVar();
    // the front the ray comes to: how far (m), where along the street, how high on it
    const t = clamp(dot(rel, L), U.half.y.negate().add(0.8), U.half.x.sub(0.8)), left = step(0, rt), side = max(abs(rt), 0.004).toVar();
    const k = mix(U.half.y.add(t), U.half.x.sub(t), left).div(side).toVar(), y0 = up.add(k.mul(ry0)).toVar();
    // (under the road: it met the road first. Off the water and on, the same street upside down, softer and weaker)
    const down = step(y0, 0).toVar(), ry = mix(ry0, ry0.negate(), down).toVar(), y = abs(y0), cone = cone0.add(down.mul(0.09)).toVar();
    const wet = mix(float(1), pow(float(1).sub(clamp(abs(ry0), 0, 1)), 4).mul(0.62).add(0.05).mul(U.road), down);
    const Pe = vec3(P.x, P.y.sub(down.mul(up).mul(2)), P.z).toVar(), Re = vec3(R.x, ry.add(U.grade.mul(rs)), R.z).toVar();
    // the sky, and the light at the street's two ends
    const high = clamp(ry, 0, 1), out = mix(U.zenith, U.horizon, exp(high.mul(-3.4))).toVar();
    const low = exp(high.mul(-11).div(cone.mul(4).add(1))).toVar(); out.addAssign(U.end.mul(pow(abs(rs), float(30).div(cone.mul(10).add(1)))).mul(low));
    // the fronts: read with the ray's own spread there (long along the street where it skims it), gone into the haze far off
    const w = cone.mul(k).add(0.03), along = dot(rel, D).add(U.run).add(k.mul(rs)).toVar(), far = exp(k.mul(-1 / 115));
    const f = tFront.sample(vec2(along.div(RUN).add(mix(float(0.37), float(0), left)), y.div(TALL))).grad(vec2(min(w.div(max(side, 0.06)), RUN).div(RUN), 0), vec2(0, min(w, TALL).div(TALL))).toVar();
    const cut = (g, hw) => smoothstep(hw.add(w), hw.sub(w), abs(along.sub(g))), gap = max(cut(U.gaps.x, U.gaps.y), cut(U.gaps.z, U.gaps.w));
    const there = mix(U.half.w, U.half.z, left).mul(float(1).sub(gap)).mul(smoothstep(float(TALL).add(w), float(TALL).sub(w), y));
    const wall = f.rgb.mul(TOP).mul(U.front).add(U.horizon.mul(0.35).mul(f.a));
    out.addAssign(U.end.mul(gap).mul(low).mul(0.45)); // (down the side street: its own far lights)
    out.assign(mix(out, mix(U.horizon.mul(1.3).add(U.end.mul(0.12)), out.mul(float(1).sub(f.a)).add(wall), far), there));
    // the signs: the ray met with each one's own face; a lit frame, its letters as blocks of light, and the wall it lights
    Loop({ start: int(0), end: nS, type: 'int', condition: '<' }, ({ i }) => {
      const a = sP.element(i), b = sA.element(i), c = sC.element(i), q0 = a.xyz.sub(Pe).toVar(), n = vec2(b.y.negate(), b.x), den = dot(Re.xz, n).toVar();
      const tc = max(dot(q0, Re), 0).toVar(), o = q0.sub(Re.mul(tc)), hr = cone.mul(tc).mul(1.2).add(b.w).toVar();
      out.addAssign(c.rgb.mul(0.085).mul(exp(dot(o, o).negate().div(hr.mul(hr)))).mul(b.w.mul(b.w).div(hr.mul(hr))));
      If(abs(den).greaterThan(0.012), () => {
        const h = dot(q0.xz, n).div(den).toVar();
        If(h.greaterThan(0.3), () => {
          const q = Re.mul(h).sub(q0), u = abs(dot(q.xz, b.xy)), v = abs(q.y), m = cone.mul(h).add(0.025).toVar(), e = max(u.sub(a.w), v.sub(b.z)).toVar();
          const face = smoothstep(m, m.negate(), e).mul(a.w.div(a.w.add(m))).mul(b.z.div(b.z.add(m))), g = e.add(0.17).div(m.add(0.055));
          out.addAssign(c.rgb.mul(exp(g.mul(g).negate()).mul(float(0.055).div(m.add(0.055))).mul(1.5).add(face.mul(0.42))).mul(U.sign));
        });
      });
    });
    // the lamps: each a small hard light with a little air lit round it
    Loop({ start: int(0), end: nL, type: 'int', condition: '<' }, ({ i }) => {
      const a = lP.element(i), q0 = a.xyz.sub(Pe).toVar(), tc = dot(q0, Re).toVar();
      If(tc.greaterThan(0.2), () => {
        const d2 = max(dot(q0, q0).sub(tc.mul(tc)), 0).toVar(), r = cone.mul(tc).add(a.w).toVar(), e = a.w.mul(a.w).div(r.mul(r)), r2 = r.mul(r);
        out.addAssign(lC.element(i).rgb.mul(exp(d2.negate().div(r2)).mul(e).add(exp(d2.negate().div(r2.mul(16).add(0.5))).mul(e).mul(0.012))).mul(U.lamp));
      });
    });
    out.mulAssign(wet);
    // (a ray to the road: the light lying there, on wet asphalt)
    If(down.greaterThan(0.5), () => { const g = U.ground.mul(vec4(P.add(R.mul(up.div(max(ry0.negate(), 0.02)))), 1)).xy; out.addAssign(tGround.sample(clamp(g, 0, 1)).level(0).rgb.mul(0.02).mul(U.road)); });
    return out;
  });
  // (written out where it is used, not as a function of its own: three keeps such a function's code with the first material's
  // uniform names in it)
  // the same street seen by a rough face: its fronts run together, the neon either side of him a wash of its colour. For what lies
  // under a coat that mirrors the rest, and for the parts nobody looks into (a seal, a tyre, an underside)
  broad = Fn(([R, cone, up]) => {
    const D = U.dir, L = vec2(D.y, D.x.negate()), rs = dot(R.xz, D), rt = dot(R.xz, L).toVar(), ry = R.y.sub(U.grade.mul(rs)).toVar(), left = step(0, rt), k = mix(U.half.y, U.half.x, left).div(max(abs(rt), 0.05)).toVar(), y0 = up.add(k.mul(ry)).toVar(), y = abs(y0), w = cone.mul(k).add(0.5);
    const sky = mix(U.zenith, U.horizon, exp(max(ry, 0).mul(-3.4))), f = tFar.sample(vec2(U.run.add(k.mul(rs)).div(RUN).add(mix(float(0.37), float(0), left)), y.div(TALL))).level(clamp(log2(w.mul(2048 / RUN)), 0, 9)).toVar(), there = mix(U.half.w, U.half.z, left).mul(smoothstep(float(TALL).add(w), float(TALL).sub(w), y)), h = y.sub(4.4).div(w.add(3.4));
    const glow = mix(U.glowR, U.glowL, left).mul(exp(h.mul(h).negate())).mul(abs(rt)).mul(0.35); return mix(sky, sky.mul(float(1).sub(f.a)).add(f.rgb.mul(TOP).mul(U.front)).add(glow), there).mul(mix(float(1), float(0.22), step(y0, 0)));
  });
  return street;
}
U.ground = uniform(new THREE.Matrix4()); // (world xz to the light picture's own 0..1)

const ENVS = {};
/** what a car's material mirrors (its envNode): through three's own three questions to an environment, the base's mirror, the coat's,
 * and the light from all round (sky-occlusion.js H.env). how: 'coat' the whole street in its coat, a broad one in what is under it (or
 * the whole, where it has no coat); 'deep' the whole in both; 'plain' the broad one alone */
export function streetEnv(how = 'coat') {
  if (ENVS[how]) return ENVS[how];
  build();
  const g = N()?.groundHeightNode, up = (ENVS.up ||= varying(g ? positionWorld.y.sub(g(positionWorld.xz)) : float(0.6)));
  ENVS[how] = Fn((_, builder) => {
    const c = builder.context, m = builder.material, sky = globalThis.window?.__NYC_APP?.lightingSystem?.envRenderTarget?.texture || null;
    const dir = c.getUV ? c.getUV(null, builder) : reflectVector, lv = c.getTextureLevel ? c.getTextureLevel(null, builder) : float(0), day = sky ? pmremTexture(sky, dir, lv) : vec3(0), part = max(materialEnvIntensity, 0.02);
    if (lv.isConstNode && lv.value === 1) return mix(day, U.even.div(part), U.k);
    const whole = how === 'deep' || (how === 'coat' && (lv === clearcoatRoughness || !(m?.clearcoat > 0 || m?.clearcoatNode))), R = dir.toVar(), r = float(lv), cone = max(r.mul(r).mul(1.5).add(0.006), length(fwidth(R)).mul(0.6)).toVar(), out = vec3(0).toVar();
    If(U.k.lessThan(0.999), () => { out.assign(day.mul(float(1).sub(U.k))); });
    If(U.k.greaterThan(0.001), () => { const h = clamp(up, 0.06, 4); out.addAssign((whole ? street(positionWorld, R, cone, h) : broad(R, cone, h)).mul(U.k).div(part)); });
    return out;
  })();
  return ENVS[how];
}

// ---------------------------------------------------------------- where he is
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function createCarStreet(W) {
  const n = N(), app = W.app, cm = app?.controllerManager, RG = n?.GEO?.roadGraph; if (!RG?.nodes || !RG?.links || !cm) return null;
  const roads = streets(RG);
  const S = { level: 1, seg: null, ends: [null, null], ang: 0, frames: 0, ms: 0, want: [11, 11, 1, 1], probe: [[], []], side: 0 };
  // (is it a wall there? what a body 4 m up is pushed out of, as neon.js finds its fronts)
  const _p = new THREE.Vector3(), solid = (x, z, y) => { _p.set(x, 0, z); cm.resolveHorizontalCollision(_p, 0.3, y + 4.2); return Math.hypot(_p.x - x, _p.z - z) > 0.04; };
  function probe(seg) { // (one look a few times a second, left and right by turns, a little ahead of him and behind: how far the front stands)
    const i = S.side++ % 8, sd = i % 2 ? -1 : 1, al = [11, -10, 26, -24][i >> 1], G = U.gaps.value, run = U.run.value; for (const [g, hw] of [[G.x, G.y], [G.z, G.w]]) if (Math.abs(al + run - g) < hw + 2) return; // (the mouth of a side street)
    const f = Math.cos(Math.atan2(seg.dx, seg.dz) - S.ang) < 0 ? -1 : 1, dx = seg.dx * f, dz = seg.dz * f, lx = dz * sd, lz = -dx * sd, x = U.at.value.x + dx * al, z = U.at.value.z + dz * al, y = n.Terrain.groundAt(x, z); let hit = null;
    for (let r = seg.w / 2 + 1; r < 27; r += 1) if (solid(x + lx * r, z + lz * r, y)) { hit = r - 0.4; break; }
    const A = S.probe[i % 2]; A.push(hit); if (A.length > 4) A.shift(); const got = A.filter((v) => v != null).sort((a, b) => a - b); S.want[i % 2] = got.length ? got[got.length >> 1] : seg.w / 2 + 6; S.want[2 + (i % 2)] = got.length ? 1 : A.length > 1 ? 0.15 : 0.6;
  }
  // the lights near him: the nearest chosen a few times a second, each keeping its place in the list while it is near and coming and
  // going by degrees; only the traffic's beams move, and are followed every frame
  const signs = new Map(), lamps = new Map(); let spots = null, lastMs = 0;
  const choose = (M, cap, cand) => { cand.sort((a, b) => a[1] - b[1]); const want = new Set(); for (const c of cand) { if (want.size >= cap) break; want.add(c[0]); } for (const [id, s] of M) s.on = want.has(id); for (const c of cand) if (want.has(c[0]) && !M.has(c[0]) && M.size < cap) M.set(c[0], { k: S.frames < 3 ? 1 : 0, on: true, o: c[0], what: c[2] }); };
  const ease1 = (M, dt) => { for (const [id, s] of M) { s.k = s.on ? Math.min(1, s.k + dt * 4) : s.k - dt * 4; if (s.k <= 0 && !s.on) M.delete(id); } };
  const faceOf = (s, x, z) => { const dx = s.position.x - x, dz = s.position.z - z, d = Math.hypot(dx, dz) || 1, tx = s.target.position.x - s.position.x, tz = s.target.position.z - s.position.z; return -(tx * dx + tz * dz) / (Math.hypot(tx, tz) * d || 1); };
  function pick(x, z, hx, hz) {
    const cS = [], cL = []; if ((W.neon?.uK?.value ?? 0) > 0.02) for (const s of W.neon.signs()) { const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz); if (d < 120) cS.push([s, d - 0.25 * (dx * hx + dz * hz), 0]); }
    n.StreetLight.eachLamp(x - 75, z - 75, x + 75, z + 75, (l) => { const dx = l.x - x, dz = l.z - z, d = Math.hypot(dx, dz); if (d < 75) cL.push([l, d - 0.3 * (dx * hx + dz * hz), 1]); });
    if (!spots) { const g = app.scene.getObjectByName('TrafficClusteredLights'); if (g) spots = g.children.filter((c) => c.isSpotLight); } // (the traffic's beams: its own spots, those lit and looking his way)
    if (spots) for (const s of spots) { if (!(s.intensity > 1)) break; const d = Math.hypot(s.position.x - x, s.position.z - z); if (d < 48 && d > 2 && faceOf(s, x, z) > 0.2) cL.push([s, d * 0.8, 2]); }
    choose(signs, NS, cS); choose(lamps, NL, cL);
  }
  function lights(x, z, dt) {
    ease1(signs, dt); ease1(lamps, dt); const on = W.neon?.uK?.value ?? 0, D = U.dir.value, gl = [0, 0, 0], gr = [0, 0, 0]; let i = 0;
    for (const e of signs.values()) { const s = e.o, tall = (s.h >> 5) % 3, wd = 4.6 + tall * 0.7, off = s.post ? -0.62 : s.blade ? 0.85 : 0.34, q = 3.4 * on * e.k; sP.array[i].set(s.x - s.nx * off, s.y, s.z - s.nz * off, s.blade ? 0.6 : wd / 2 - 0.15); if (s.blade) sA.array[i].set(s.nx, s.nz, s.post ? 1.25 : 1.5, 2.6); else sA.array[i].set(-s.nz, s.nx, wd * 0.156 - 0.12, 3.3); sC.array[i].set((s.r + 0.12) * q, (s.g + 0.04) * q, (s.bl + 0.12) * q, 1); { const dx = s.x - x, dz = s.z - z, G = dx * D.y - dz * D.x > 0 ? gl : gr, w = 0.16 * q / (1 + (dx * dx + dz * dz) / 190); G[0] += s.r * w; G[1] += s.g * w; G[2] += s.bl * w; } i++; } nS.value = i; i = 0;
    const e = 1 - Math.exp(-dt * 6); for (const [u, G] of [[U.glowL.value, gl], [U.glowR.value, gr]]) { u.r += (G[0] - u.r) * e; u.g += (G[1] - u.g) * e; u.b += (G[2] - u.b) * e; }
    for (const e of lamps.values()) { const l = e.o; let q = e.k; if (e.what === 1) { lP.array[i].set(l.x, l.y, l.z, 0.34); lC.array[i].set(34 * q, 22 * q, 11.5 * q, 1); } else { q *= l.intensity > 1 ? Math.max(0, Math.min(1, (faceOf(l, x, z) - 0.2) * 2)) : 0; lP.array[i].set(l.position.x, l.position.y, l.position.z, 0.11); lC.array[i].set(60 * q, 57 * q, 50 * q, 1); } i++; } nL.value = i;
  }
  function tick() {
    const t0 = performance.now(), dt = lastMs ? Math.min(0.1, (t0 - lastMs) / 1000) : 0.016; lastMs = t0; U.k.value = (n.StreetLight?.U?.k.value ?? 0) * S.level; if (!(U.k.value > 0.001)) return;
    const car = W.car, inCar = cm.activeMode === 'car' && car?.position, cam = app.cameraSystem.camera, x = inCar ? car.position.x : cam.position.x, z = inCar ? car.position.z : cam.position.z; let h = inCar ? car.heading : 0; if (!inCar) { const e = cam.matrixWorld.elements; h = Math.atan2(-e[8], -e[10]); }
    if (!Number.isFinite(x + z + h)) return;
    const first = !S.frames || Math.hypot(x - S.x, z - S.z) > 40; if (first) { S.seg = null; signs.clear(); lamps.clear(); S.frames = 0; S.probe = [[], []]; }
    if (first || S.frames % 8 === 0) { const s = roads.near(x, z, h, S.seg?.name); if (s && s !== S.seg) { S.seg = s; S.ends = roads.ends(s); } }
    const seg = S.seg, D = U.dir.value, ease = (r) => (first ? 1 : 1 - Math.exp(-dt * r));
    // (which way the street runs, the end nearer his nose; turned, not jumped, when he takes another)
    let a = seg ? Math.atan2(seg.dx, seg.dz) : h; if (Math.cos(a - (first ? h : S.ang)) < 0) a += Math.PI; S.ang += wrapPi(a - S.ang) * ease(5); D.set(Math.sin(S.ang), Math.cos(S.ang));
    if (!first) U.run.value += (x - S.x) * D.x + (z - S.z) * D.y; S.x = x; S.z = z;
    let off = 0; if (seg) off = (x - seg.x0) * seg.dz - (z - seg.z0) * seg.dx; if (seg && Math.cos(Math.atan2(seg.dx, seg.dz) - S.ang) < 0) off = -off; // (how far left of the middle he is)
    S.off = (S.off ?? 0) + (Math.max(-12, Math.min(12, off)) - (S.off ?? 0)) * ease(4); const y = n.Terrain.groundAt(x, z); U.at.value.set(x - D.y * S.off, y, z + D.x * S.off);
    const g1 = n.Terrain.groundAt(x + D.x * 16, z + D.y * 16), g0 = n.Terrain.groundAt(x - D.x * 16, z - D.y * 16); U.grade.value += (Math.max(-0.35, Math.min(0.35, (g1 - g0) / 32)) - U.grade.value) * ease(5);
    if (seg) { if (first) for (let i = 0; i < 8; i++) probe(seg); else if (S.frames % 7 === 3) probe(seg); const H = U.half.value, w = S.want, e = ease(1.8); H.set(H.x + (w[0] - H.x) * e, H.y + (w[1] - H.y) * e, H.z + (w[2] - H.z) * e, H.w + (w[3] - H.w) * e);
      // (the streets that cross at this block's two ends)
      const G = U.gaps.value, at = (q) => (q ? (q[0] - U.at.value.x) * D.x + (q[1] - U.at.value.z) * D.y + U.run.value : 1e5), [A, B] = S.ends; G.set(at(A), A?.[2] ?? 1, at(B), B?.[2] ?? 1); }
    if (first || S.frames % 6 === 1) pick(x, z, Math.sin(h), Math.cos(h)); lights(x, z, dt);
    const L = n.StreetLight; if (L?.rt && L.win) { if (tGround && tGround.value !== L.rt.texture) tGround.value = L.rt.texture; const o = L.U.org.value, s = 1 / 320; U.ground.value.set(s, 0, 0, -o.x * s, 0, 0, s, -o.y * s, 0, 0, 1, 0, 0, 0, 0, 1); }
    S.frames++; S.ms = S.ms * 0.95 + (performance.now() - t0) * 0.05;
  }
  return { U, tick, set: (o = {}) => { if (Number.isFinite(o.level)) S.level = o.level; }, stats: () => ({ k: U.k.value, street: S.seg ? RG.names[S.seg.name] : null, half: U.half.value.toArray().map((v) => +v.toFixed(1)), off: +(S.off ?? 0).toFixed(1), grade: +U.grade.value.toFixed(3), signs: nS.value, lamps: nL.value, gaps: U.gaps.value.toArray().map((v) => +v.toFixed(0)), ms: +S.ms.toFixed(3) }) };
}
