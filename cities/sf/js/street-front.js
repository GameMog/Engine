(function () {
// cities/sf/js/street-front.js (Goonstown, 16 Dec 2026): what stands at the foot of San Francisco's walls. A shop front was
// a row of house windows, each a flat card of one bulb colour; a wall close to was one flat paint. Here, in the painted
// facades' own material (tsl-materials.js createPreWarBuildingMaterial), with no more geometry and no more draws:
//   - a shop wall is laid out as shops, about UNIT m each: a door, a low bulkhead, one wide window in its frame, a transom,
//     a dark board with a name over it. Behind the glass is a room with depth: the ray from the eye meets its back wall, a
//     side wall, its floor or its ceiling's lamps, and on the way the goods in the window, whoever stands there, the counter.
//     A lit sign hangs in the glass, a bill or two is stuck to it. Some shops are shut: the shutter down, and painted on;
//   - the rest of the street's foot has bills, tags, now and then a mural, a lamp over a door, bars on a window;
//   - every wall has a surface: brick, stucco, boards or stone with a slope of its own for a street lamp to rake across
//     (street-light.js), dirtier toward the pavement, wet under the sills. Its slope is in mipmaps, so it goes before it
//     can shimmer.
// What is painted comes from wagmi/storyrun/street-art.js, once, as the story starts; what hangs on the walls, and the light
// a shop throws on the pavement, from wagmi/storyrun/street-dress.js. Those and the shader choose alike (which shop is shut,
// which has an awning) because every choice is read from one small table, code(): the shader's hashes and JavaScript's differ.
//
// Built only where a world asks (below, and window.NYC.streetMirrorWanted, as street-mirror.js), on WebGPU on a computer.
// ?fronts=0: without it; ?fronts=both: with the old walls beside it in one shader, U.k the switch, to measure the one against
// the other. API, window.NYC.StreetFront:
//   wanted()            the facades put these nodes in (decided once)
//   room(fn, seen)      the upstairs room, worked out only where a window shows it
//   dress(mat, c)       the material's four outputs
//   outline(g, pts, o)  an odd-shaped building's walls, each with the frame a box's has (buildings.js)
//   doors(mat)          the garage doors' paint (sf-buildings.js)
//   set({ k, shut, glow, lamp, relief, grime, act })   live knobs; shut 0..1 the share of shops closed
//   paint(art, walls)   the pictures, from street-art.js
//   code(seed, id, face, set) -> [4 numbers 0..1], unitsOf(wall)   the same choices in JavaScript
//   stats()
const { THREE } = window.NYC;
const T = window.NYC.TSL;
const { Fn, If, uniform, attribute, texture, property, positionWorld, normalGeometry, cameraPosition, cameraViewMatrix, vec2, vec3, vec4, ivec2, float, int, mix, max, min, clamp, smoothstep, step, abs, floor, fract, mod, length, dot, normalize, select, sin, time, dFdx, dFdy } = T;

// Does the world ask for its streets (cine.streets in its pack, streets.js)? The city's materials are made before the story's
// own runner has read that pack, so it is looked at here too, while the city's data is still coming in: a world that asks gets
// these nodes alone, one that does not gets none of them. Not known in time (null): both ways go into the material, with the
// branch between them; such a shader takes the driver about twice as long to build, which is why it is worth asking
let asks = null;
(() => {
  if (window.NYC.streetsAsk || !window.NYC.streetMirrorWanted) return; // (index.html is asking: its answer is in before a material is made)
  try {
    const Q = new URLSearchParams(location.search), s = Q.get('streets'); if (Q.get('fronts') === 'both') return; if (s != null) { asks = s !== '0'; return; }
    const u = new URL(Q.get('pack'), location.href), pre = window.__mcPackPre; if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.origin !== location.origin && u.origin !== 'https://gamemog.com')) return;
    Promise.resolve(pre && pre.href === u.href ? pre.bytes : fetch(u.href, { credentials: 'omit', redirect: 'error' }).then((r) => (r.ok ? r.arrayBuffer() : null))).then((b) => { if (b) asks = !!JSON.parse(new TextDecoder().decode(b))?.cine?.streets; }).catch(() => {});
  } catch (e) { /* no page, no pack */ }
})();
let _wanted = null, alone = false;
function wanted() {
  if (_wanted === null) {
    const Q = window.NYC.quality; if (!Q || !Q.tier) return false;
    let off = false, both = false; try { const f = new URLSearchParams(location.search).get('fronts'); off = f === '0'; both = f === 'both'; } catch (e) { /* no URL */ }
    if (asks === null && !both && window.NYC.streetsAsked != null) asks = !!window.NYC.streetsAsked;
    _wanted = !off && asks !== false && !!window.NYC.StreetMirror?.wanted(); alone = asks === true;
  }
  return _wanted;
}

// which picture is where (street-art.js paints them in this order); sides go two to a picture, sills, names and glass four,
// people four across, signs and tags 2 x 2, bills 4 x 2
const L = { back: 0, side: 8, mid: 12, sill: 20, folk: 22, sign: 24, paper: 27, tag: 29, piece: 33, mural: 37, name: 41, glass: 49, n: 51 };
const UNIT = 5.6, SMALL = 3.0, LIFT = 2.6; // m: a shop's width; the least that has a door and a window; the most its floor may stand over the pavement

const U = {
  k: uniform(0),
  shut: uniform(0.36),   // the share of shops closed for the night
  glow: uniform(1),      // a room's light, over the city's own interior glow
  lamp: uniform(1),      // the tubes and lamps
  flick: uniform(1),     // a tired sign's flicker
  relief: uniform(1),    // the walls' slope
  grime: uniform(1),
  act: uniform(0),       // 1 from Day Three: the Mayor's bills are up
  hot: uniform(4),       // how far a room's own lamps go over the rest of it
  back: uniform(0),      // how much of the street a pane gives back (0 until there is a picture of its light)
  org: uniform(new THREE.Vector2()), span: uniform(1), mean: uniform(new THREE.Vector4(0.5, 0.55, 0.5, 0.55)), // the surfaces' mean shade
};

// ---------------------------------------------------------------- the choices
const CODE = (() => { const d = new Uint8Array(64 * 64 * 4); let a = 0x51f0; for (let i = 0; i < d.length; i++) { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; d[i] = ((t ^ (t >>> 14)) >>> 0) >>> 24; } return d; })();
const code = (seed, id, face, set = 0) => { const x = (((seed + id * 7 + set * 19) % 64) + 64) % 64, y = (Math.floor(seed / 64) * 4 + face + set * 11) % 64, i = (y * 64 + x) * 4; return [CODE[i] / 255, CODE[i + 1] / 255, CODE[i + 2] / 255, CODE[i + 3] / 255]; };
// a shop wall's shops: { seed, face, w (m), h (its ground storey, m), pier (the material's corner pier, m) } -> what the shader
// draws there, x from the wall's left end as the street reads it
function unitsOf({ seed, face, w, h, pier: p0 }) {
  const pier = Math.min(p0, w * 0.2), inner = w - 2 * pier, n = Math.max(Math.floor(inner / UNIT + 0.5), 1), W = inner / n;
  const first = code(seed, 0, face, 6); // (no two shops of one trade side by side: the wall's first picks, the rest go round from it)
  return Array.from({ length: n }, (_, id) => { const a = code(seed, id, face, 0), b = code(seed, id, face, 1), c = code(seed, id, face, 2), bays = Math.max(2, Math.floor((W - 0.4) / 1.5 + 0.5)), bw = (W - 0.4) / bays, bay = a[0] < 0.42 ? 0 : a[0] < 0.84 ? bays - 1 : Math.floor(bays / 2);
    return { id, x0: pier + id * W, W, small: W < SMALL, trade: (Math.floor(first[1] * 7.999) + id * (first[2] < 0.5 ? 3 : 5)) % 8, tint: a[2], rank: a[3], door: 0.2 + (bay + 0.5) * bw, bw, awning: W >= SMALL && c[3] > 0.6, name: Math.floor(b[1] * 3.999), lit: b[0] > 0.45, hue: b[3], ...levels(h), a, b, c }; });
}
// heights over the shop's floor: the sill, the transom bar, the board's foot and its head
const levels = (h) => { const top = h - 0.2, board = Math.min(0.7, Math.max(0.42, h * 0.15)); return { head: top, foot: top - board, bar: top - board - Math.min(0.6, Math.max(0.4, h * 0.13)) }; };
/** 0 open .. 1 its shutter right down; it comes down as the night goes on, its lights out first */
const shutOf = (u, shut = U.shut.value) => Math.max(0, Math.min(1, (shut + (u.small ? 0.5 : 0) - u.rank) * 14));

// ---------------------------------------------------------------- the pictures (a stand-in of the same kind until they are painted)
const codes = new THREE.DataTexture(CODE, 64, 64, THREE.RGBAFormat); codes.needsUpdate = true;
function stack(data, w, h, n, srgb, wrap) {
  const t = new THREE.DataArrayTexture(data, w, h, n); t.isArrayTexture = true; t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = wrap; t.generateMipmaps = true; t.anisotropy = srgb ? 4 : 8; t.needsUpdate = true; return t;
}
const tArt = texture(stack(new Uint8Array(4 * 4 * 2 * 4), 4, 4, 2, true, THREE.ClampToEdgeWrapping)), tWall = texture(stack(new Uint8Array(4 * 4 * 2 * 4).fill(128), 4, 4, 2, false, THREE.RepeatWrapping)), codeTexel = (at) => T.textureLoad(codes, at);
// the street's light from above (street-light.js), for the panes; its picture takes this one's place when there is one
const tGlow = texture((() => { const t = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })());
const S = { painted: false };
function paint(art, walls) {
  for (const [node, a] of [[tArt, stack(art.data, art.w, art.h, art.n, true, THREE.ClampToEdgeWrapping)], [tWall, stack(walls.data, walls.size, walls.size, walls.n, false, THREE.RepeatWrapping)]]) { const was = node.value; a.onUpdate = () => { a.image.data = null; }; node.value = a; was.dispose(); } // (30 MB of pixels, let go once the card has them)
  if (walls.mean) U.mean.value.fromArray(walls.mean); S.painted = true;
}

// ---------------------------------------------------------------- the materials' side
const WARM = vec3(1, 0.78, 0.5);
const LUM = vec3(0.3, 0.55, 0.15);
// how much of a pixel (p m wide) a band of half width hw covers, d m from its middle; and a stretch from a to b
const cov = (d, hw, p) => clamp(float(hw).sub(abs(d)).div(p).add(0.5), 0, 1).mul(min(float(hw).mul(2).div(p), 1));
const within = (x, a, b, p) => clamp(min(x.sub(a), float(b).sub(x)).div(p).add(0.5), 0, 1);
const pickOf = (r, n) => floor(r.mul(n - 0.001));
// the 64 x 64 table, as code() reads it
const codeAt = (seed, id, face, set) => codeTexel(ivec2(int(mod(seed.add(id.mul(7)).add(set * 19 + 448), 64)), int(mod(floor(seed.div(64)).mul(4).add(face).add(set * 11), 64))));

// the light on a wall's parts comes from over the street, so an edge that stands out shows as its upper lip lit and its lower
// one dark: a slope laid along the edge itself, never less than a pixel and a half wide (worked out from a height, two pixels
// at a time, the same edge crawls). a..b the part, r how round; and the same for its sides
const lip = (x, a, b, p, r = 0.02) => { const w = max(float(r), p.mul(1.5)).toVar(); return within(x, float(b).sub(w), b, p).sub(within(x, a, float(a).add(w), p)).mul(min(float(r * 1.3).div(w), 1)); };

// everything the material shows, worked out once into A (its colour), E (its light) and B (its slope along the wall and up it,
// its roughness in w)
function street(c, A, E, B) {
  const f = c.facade, s = f.wallS.toVar(), v = f.vCoord.toVar();
  const dS = vec2(dFdx(s), dFdy(s)).toVar(), dV = vec2(dFdx(v), dFdy(v)).toVar(), p = max(vec2(abs(dS.x).add(abs(dS.y)), abs(dV.x).add(abs(dV.y))), 0.0001).toVar(), pp = max(p.x, p.y).toVar();
  const fw = f.fw.toVar(), cu = f.cellUV.toVar(), bayW = f.bayWidth.toVar(), H = f.floorH.toVar();
  const N = c.normal.toVar(), right = vec3(N.z, 0, N.x.negate()).toVar(), eye = positionWorld.sub(cameraPosition).toVar(), far = length(eye).toVar(), look = eye.div(far).toVar();
  // (the ray from the eye, as someone facing the wall has it: to the right, up, in)
  const ray = vec3(dot(look, right), look.y, max(abs(dot(look, N)), 0.05)).toVar(), off = far.mul(ray.z).toVar(), F0 = clamp(float(1).sub(ray.z), 0, 1).toVar();
  const ground = c.ground(positionWorld.xz).toVar(), up = positionWorld.y.sub(ground).toVar();
  const seed = f.boxSeed.toVar(), face = f.face.toVar();
  const glow = c.glow, wet = smoothstep(0.2, 0.8, c.wet).toVar(), room = c.room;
  const gradOf = (kx, ky) => [vec2(dS.x.mul(kx), dV.x.mul(ky)), vec2(dS.y.mul(kx), dV.y.mul(ky))];
  // a picture, w x h m across its whole layer; k: how much coarser it is seen than the wall (it hangs behind it)
  const art = (layer, uvn, w, h, k = 1) => tArt.sample(uvn).depth(int(float(layer).add(0.5))).grad(...gradOf(float(k).div(w), float(k).div(h)));
  // what a pane gives back of the street: the light that lies on it some way out along the reflected ray (street-light.js)
  const mirrored = () => { const out = look.xz.sub(N.xz.mul(dot(look, N).mul(2))), q = positionWorld.xz.add(out.mul(float(7).add(up.mul(1.5)))).sub(U.org).div(U.span); const c0 = tGlow.sample(q).level(0).rgb.mul(step(0, min(min(q.x, q.y), min(q.x.oneMinus(), q.y.oneMinus())))).mul(U.back).toVar(); return c0.div(dot(c0, LUM).mul(1.6).add(1)); };

  // ---- the wall's own surface: its stone's slope and shade, a slow blotch, the runs down it
  const kind = c.surface, across = select(kind.lessThan(0.5), float(2.4), select(kind.lessThan(1.5), float(3), select(kind.lessThan(2.5), float(2.4), float(3))));
  const w1 = tWall.sample(vec2(s.add(seed.mul(0.37)), v).div(across)).depth(int(kind.add(0.5))).grad(...gradOf(float(1).div(across), float(1).div(across))).toVar();
  const blot = tWall.sample(vec2(s.mul(0.06).add(seed.mul(0.137)), v.mul(0.05))).depth(int(1)).grad(...gradOf(0.06, 0.05)).a.toVar();
  const runs = tWall.sample(vec2(s.mul(0.4).add(seed.mul(0.311)), v.mul(0.02))).depth(int(1)).grad(...gradOf(0.4, 0.02)).a.toVar();
  // (far off a tile's own blotches would show as a pattern: its mean from there, and the slow blotch alone)
  const near = smoothstep(0.07, 0.015, pp).toVar(); w1.z.assign(mix(dot(U.mean, vec4(step(kind, 0.5), step(0.5, kind).mul(step(kind, 1.5)), step(1.5, kind).mul(step(kind, 2.5)), step(2.5, kind))), w1.z, smoothstep(0.09, 0.025, pp)));
  const body = c.stone.mul(w1.z.mul(1.594)).mul(blot.mul(0.5).add(0.72)).toVar();
  const slope = w1.xy.mul(2).sub(1).mul(1.25).mul(near).mul(U.relief).toVar();
  const rough = select(kind.lessThan(0.5), float(0.9), select(kind.lessThan(1.5), float(0.84), select(kind.lessThan(2.5), float(0.6), float(0.78)))).toVar();
  const albedo = body.toVar(), light = vec3(0).toVar(), dirt = float(1).toVar();
  const foot = smoothstep(2.1, 0.0, up.add(blot.sub(0.5).mul(1.6))).toVar(), trim = c.trim.mul(w1.z.mul(0.6).add(0.62)).mul(0.72).toVar();
  const edgeX = (v1, k = 1) => slope.x.addAssign(v1.mul(k)), edgeY = (v1, k = 1) => slope.y.addAssign(v1.mul(k));

  // (which shop of the wall this is: its width, its number, m from its left end. Where a hill has left its floor over people's heads
  // it is no shop, but a wall with windows and, under them, a street of its own: LIFT m, street-dress.js asks the same)
  const atFoot = float(1).sub(step(0.5, f.kind)).mul(float(1).sub(f.isRoof)).mul(step(v, H)).toVar(), lifted = float(0).toVar(), W = float(1).toVar(), id = float(0).toVar(), xu = float(0).toVar();
  If(atFoot.greaterThan(0.5), () => {
    const pier = min(float(c.pier), f.wallW.mul(0.2)), inner = f.wallW.sub(pier.mul(2)), n = max(floor(inner.div(UNIT).add(0.5)), 1).toVar(); W.assign(inner.div(n)); const g = clamp(s.sub(pier).div(W), 0, n.sub(0.001)).toVar(); id.assign(floor(g)); xu.assign(g.sub(id).mul(W));
    lifted.assign(step(LIFT, positionWorld.y.sub(v).sub(c.ground(positionWorld.xz.add(right.xz.mul(W.mul(0.5).sub(xu))))).sub(0.15)));
  });
  If(f.isRoof.greaterThan(0.5), () => {
    albedo.assign(mix(vec3(0.115, 0.107, 0.098), vec3(0.205, 0.19, 0.17), blot)); slope.assign(vec2(0)); rough.assign(0.86); dirt.assign(0);
  }).ElseIf(atFoot.mul(float(1).sub(lifted)).greaterThan(0.5), () => { shop(); }).Else(() => { wall(); });

  // ---- a wall with windows in it, or none: the houses, the floors over a shop
  function wall() {
    const hx = c.halfX, hy = c.halfY, sgn = f.flip.mul(-2).add(1);
    const w0 = codeAt(seed, float(0), face, 3).toVar(), front = f.entry.toVar();
    // (a front door far over its pavement, on a hill, with no room for steps: the street has a door of its own there, and this is a window)
    const toDoor = cu.x.sub(0.5).mul(bayW).mul(sgn), doorOn = f.door.mul(step(positionWorld.y.sub(v).sub(select(f.door.greaterThan(0.5), c.ground(positionWorld.xz.sub(right.xz.mul(toDoor))), ground)), 2)).toVar();
    // (a mural: on about one long front in nine, its street-floor windows bricked up for it)
    const mural = step(0.89, w0.x).mul(step(8, f.wallW)).mul(front).mul(step(v, H)).toVar(), open = float(1).sub(f.solid).mul(float(1).sub(doorOn)).mul(float(1).sub(mural)).toVar();
    const belt = c.pulse(fract(f.gridV.div(6)), 0.86, 1, fw.y.div(6)).mul(c.belt).toVar();
    const win = c.pulse(cu.x, hx, float(1).sub(hx), fw.x).mul(c.pulse(cu.y, hy, float(1).sub(hy), fw.y)).mul(open).mul(float(1).sub(belt)).toVar();
    // (the window in metres: x from its middle, as read, y from its sill; half its width, its height)
    const x = cu.x.sub(0.5).mul(bayW).mul(sgn).toVar(), hw = float(0.5).sub(hx).mul(bayW).toVar(), y = cu.y.sub(hy).mul(H).toVar(), hh = float(1).sub(hy.mul(2)).mul(H).toVar(), ax = abs(x).toVar();
    const fine = smoothstep(0.075, 0.02, pp).mul(open).mul(float(1).sub(belt)).toVar();
    const cased = step(0.5, kind).mul(fine).toVar(), casing = within(ax, -1, hw.add(0.11), p.x).mul(within(y, -0.02, hh.add(0.13), p.y)).mul(cased).toVar(), sill = within(y, -0.1, 0, p.y).mul(within(ax, -1, hw.add(0.12), p.x)).mul(fine).toVar();
    albedo.assign(mix(albedo, trim, max(casing.mul(0.6), max(sill.mul(0.85), max(belt.mul(0.6), f.coping.mul(0.8))))));
    edgeY(lip(y, -1, hh.add(0.13), p.y).mul(casing), 0.45); edgeY(lip(y, -0.1, 0, p.y, 0.03).mul(sill), 0.8); edgeX(lip(x, hw.add(0.11).negate(), hw.add(0.11), p.x).mul(casing), 0.35);
    // (the dark under a sill, and what the rain brings off it)
    const under = y.negate().toVar(), drip = step(0.1, under).mul(fine).mul(step(0, hw)).toVar();
    const streak = smoothstep(0.4, 0.72, runs).mul(smoothstep(1.5, 0.1, under)).mul(drip).mul(within(ax, -1, hw.add(0.1), 0.12)).toVar();
    albedo.mulAssign(float(1).sub(smoothstep(0.42, 0.1, under).mul(drip).mul(within(ax, -1, hw.add(0.1), 0.05)).mul(0.5)).mul(float(1).sub(streak.mul(0.5)))); rough.assign(mix(rough, float(0.3), streak.mul(wet).mul(0.85)));
    If(win.greaterThan(0.002), () => {
      const bar = max(cov(y.sub(hh.mul(0.52)), 0.026, p.y), cov(x, 0.018, p.x).mul(0.6)).toVar(), edge = max(within(ax, hw.sub(0.05), 99, p.x), max(within(y, -1, 0.055, p.y), within(y, hh.sub(0.05), 99, p.y)));
      if (c.muntins) bar.assign(max(bar, max(cov(fract(x.div(hw).add(1).mul(2).add(0.5)).sub(0.5).mul(hw).mul(0.5), 0.018, p.x), cov(fract(y.div(hh).mul(3).add(0.5)).sub(0.5).mul(hh).div(3), 0.018, p.y))));
      const sash = max(bar, edge).mul(smoothstep(0.2, 0.06, pp)).toVar();
      const deep = float(1).sub(max(smoothstep(0.34, 0, hh.sub(y)).mul(0.6), smoothstep(0.14, 0, hw.sub(ax)).mul(0.4))).toVar();
      const F = F0.mul(F0).toVar(), clear = float(1).sub(F.mul(0.8));
      // (a pane's dust, thickest over the sill)
      const dust = float(0.5).add(smoothstep(0.35, 0, c.winUV.y).mul(0.36)).add(runs.mul(0.12)).clamp(0, 0.92);
      const pane = mix(mix(room.xyz.mul(vec3(0.71, 0.78, 0.75)), c.glass, dust), c.sky, F.mul(0.5).add(0.07)).mul(deep);
      // (over a lifted shop's floor the room upstairs was never worked out: a lamp behind a blind in one window in three)
      const blind = WARM.mul(lifted).mul(step(0.68, fract(sin(f.cellId.x.mul(12.9).add(seed)).mul(437.5)))).mul(smoothstep(0, 1.6, y).mul(0.2).add(0.14)).mul(deep);
      const lit = room.xyz.mul(room.w).mul(0.78).add(blind).mul(clear).mul(float(1).sub(sash)).mul(win).mul(glow).toVar();
      albedo.assign(mix(albedo, mix(pane, trim.mul(0.55).mul(deep), sash), win)); rough.assign(mix(rough, mix(float(0.1).add(dust.mul(0.2)), 0.5, sash), win)); slope.mulAssign(float(1).sub(win));
      // (bars on the street floor's windows, on two fronts in five)
      If(step(0.6, w0.y).mul(f.floor0).mul(front).greaterThan(0.5), () => {
        const g = max(cov(fract(s.div(0.125)).sub(0.5).mul(0.125), 0.009, p.x), max(cov(y.sub(0.3), 0.011, p.y), cov(y.sub(hh.sub(0.3)), 0.011, p.y))).mul(win).toVar();
        albedo.assign(mix(albedo, vec3(0.012), g)); rough.assign(mix(rough, 0.45, g)); lit.mulAssign(float(1).sub(g));
      });
      light.addAssign(lit);
    });
    edgeY(lip(f.fromTop.negate(), -0.32, 0, p.y, 0.05).mul(f.coping), 0.8);
    // ---- the street floor: the plinth, the door, what has been stuck and sprayed on it
    If(up.lessThan(5).and(v.lessThan(H)), () => {
      const plain = front.mul(float(1).sub(doorOn)).mul(float(1).sub(mural)).toVar(), base = step(v, 0.5).mul(plain).toVar();
      albedo.assign(mix(albedo, mix(c.trim, c.stone, step(0.5, w0.z)).mul(w1.z.mul(0.9)).mul(0.46), base.mul(0.85))); edgeY(lip(v, 0.42, 0.53, p.y, 0.035).mul(plain), 1);
      If(doorOn.greaterThan(0.5), () => {
        // (m from the door's middle; the leaf a hand's depth back in its frame)
        const half = min(bayW.mul(0.34), 0.52).toVar(), xi = x.add(ray.x.div(ray.z).mul(0.22)).toVar(), vi = v.add(ray.y.div(ray.z).mul(0.22)).toVar();
        const hole = cov(x, half.add(0.06), p.x).mul(within(v, -0.02, 2.62, p.y)).toVar(), arch = cov(x, half.add(0.2), p.x).mul(within(v, -0.02, 2.78, p.y)).toVar();
        const leaf = cov(xi, half, p.x).mul(within(vi, 0.02, 2.1, p.y)).toVar(), over = cov(xi, half, p.x).mul(within(vi, 2.17, 2.54, p.y)).toVar();
        const paintD = mix(mix(vec3(0.012), vec3(0.07, 0.014, 0.01), step(0.35, w0.z)), mix(vec3(0.012, 0.035, 0.02), vec3(0.14, 0.062, 0.02), step(0.8, w0.z)), step(0.6, w0.z)).toVar();
        const ix = abs(xi), panel = within(ix, half.mul(0.16), half.mul(0.76), p.x).mul(max(within(vi, 0.22, 0.92, p.y), within(vi, 1.02, 1.12, p.y))), pane = cov(xi, half.mul(0.74), p.x).mul(within(vi, 1.24, 1.94, p.y)).toVar();
        const seam = max(pane, over).mul(float(1).sub(cov(xi, 0.012, p.x).mul(step(0.4, w0.y)))).toVar();
        const hall = step(0.22, w0.w).mul(mix(0.45, 1.1, w0.y)).toVar();
        slope.mulAssign(float(1).sub(arch)); edgeY(lip(v, -9, 2.78, p.y, 0.04).mul(arch), 1); edgeX(lip(x, half.add(0.2).negate(), half.add(0.2), p.x, 0.03).mul(arch), 0.8); edgeY(lip(vi, 0.22, 0.92, p.y).mul(panel).mul(hole), -0.7);
        albedo.assign(mix(albedo, trim.mul(0.9), arch.mul(float(1).sub(hole))));
        albedo.assign(mix(albedo, mix(vec3(0.02), paintD.mul(panel.mul(-0.45).add(1.1)), max(leaf, over)), hole)); albedo.assign(mix(albedo, vec3(0.02), seam.mul(hole))); rough.assign(mix(rough, mix(0.42, 0.12, seam), arch));
        light.assign(mix(light, WARM.mul(mix(0.16, 0.5, smoothstep(1.2, 2.5, vi))).mul(hall).mul(seam).mul(glow).mul(U.glow), hole));
        // (the lamp over it: its glass, and its light down the wall)
        // (it is gone by the bay's own edges: the next bay does not know of it)
        const on = step(w0.w, 0.82), ly = v.sub(2.94), d2 = x.mul(x).add(ly.mul(ly)), bulb = cov(length(vec2(x, ly.mul(1.5))), 0.085, pp).mul(on), cone = float(0.1).div(d2.add(0.1)).mul(smoothstep(0.25, -0.2, ly).mul(0.85).add(0.15)).mul(smoothstep(0.5, 0.2, ax.div(bayW))).mul(smoothstep(0, 0.2, H.sub(v))).mul(on);
        light.addAssign(WARM.mul(bulb.mul(3.2).mul(U.lamp).add(dot(albedo, LUM).mul(0.4).add(albedo).mul(cone).mul(1.5))).mul(glow.mul(0.62)));
      });
      // One picture at most on any spot: the mural; on a blank wall or a yard's a big piece; on the pier between two windows a bill,
      // or two one over the other, or a name sprayed across whatever is there. Where it is in its layer (uv), which layer, how
      // much of it is there; how many metres the whole layer would cover; its paint, and whether it lies over a lit window too
      const at = vec4(0).toVar(), span = vec2(1).toVar(), ink = vec3(0.62, 0.5, 0).toVar(), worn = float(1).toVar();
      const bay = floor(f.gridU.add(0.5)).toVar(), bx = fract(f.gridU.add(0.5)).sub(0.5).mul(bayW).mul(sgn).toVar(), q0 = codeAt(seed, mod(bay, 64), face, 4).toVar(), r5 = codeAt(seed, floor(s.div(5)), face, 5).toVar(), clearOf = float(1).sub(win).mul(float(1).sub(doorOn)).toVar();
      If(mural.greaterThan(0.5), () => {
        const w = min(f.wallW.sub(1), 9.5), h = H.sub(0.25), q = vec2(s.sub(f.wallW.mul(0.5)).div(w).add(0.5), float(1).sub(v.sub(0.08).div(h))).toVar();
        at.assign(vec4(clamp(q, 0.005, 0.995), pickOf(w0.w, 4).add(L.mural), within(q.x, 0, 1, p.x.div(w)).mul(within(q.y, 0, 1, p.y.div(h))))); span.assign(vec2(w, h)); worn.assign(smoothstep(0.1, 0.42, blot.add(w1.a.mul(0.3))).mul(0.65).add(0.35)); ink.assign(vec3(0.95, 0.55, 0));
      }).ElseIf(max(max(f.back, f.blank), lifted.mul(step(v, 0))).mul(step(0.62, r5.x)).mul(step(pp, 0.08)).greaterThan(0.5), () => {
        const xp = fract(s.div(5)).mul(5).sub(0.6).div(3.8), yp = up.sub(0.4).div(1.9);
        at.assign(vec4(clamp(xp, 0.004, 0.996), float(1).sub(clamp(yp, 0.004, 0.996)), pickOf(r5.y, 4).add(L.piece), within(xp, 0, 1, 0.01).mul(within(yp, 0, 1, 0.01)).mul(clearOf))); span.assign(vec2(3.8, 1.9));
      }).ElseIf(step(q0.x, 0.3).mul(step(pp, 0.09)).greaterThan(0.5), () => {
        const yb = up.sub(0.72), j = step(0.94, yb), lean = q0.z.sub(0.5).mul(0.07), xb = bx.add(yb.sub(0.45).mul(lean)).add(q0.w.sub(0.5).mul(0.12)), y1 = yb.sub(j.mul(0.94)).sub(xb.mul(lean)), k0 = fract(q0.y.mul(37).add(j.mul(0.37))), n = mix(pickOf(k0, 12), pickOf(k0, 4).add(12), U.act.mul(step(0.55, fract(k0.mul(7)))));
        at.assign(vec4(clamp(xb.div(0.6).add(0.5), 0.01, 0.99).add(mod(n, 4)).div(4), float(1).sub(clamp(y1.div(0.9), 0.01, 0.99)).add(floor(mod(n, 8).div(4))).div(2), floor(n.div(8)).add(L.paper), within(xb, -0.3, 0.3, p.x).mul(within(y1, 0, 0.9, p.y)).mul(float(1).sub(j.mul(step(0.5, q0.w)))).mul(step(yb, 1.84)).mul(clearOf))); span.assign(vec2(2.4, 1.8));
        worn.assign(smoothstep(0.12, 0.2, w1.a.add(blot.mul(0.3)).sub(q0.z.mul(0.25)))); ink.assign(vec3(runs.mul(0.3).add(0.4), mix(0.7, 0.3, wet.mul(runs)), 0));
      }).ElseIf(step(0.7, q0.w).mul(step(pp, 0.06)).greaterThan(0.5), () => {
        const n = pickOf(q0.z, 16), xt = bx.div(1.5).add(0.5), yt = up.sub(q0.x.mul(0.5).add(0.55)).div(0.75);
        at.assign(vec4(clamp(xt, 0.01, 0.99).add(mod(n, 2)).div(2), float(1).sub(clamp(yt, 0.01, 0.99)).add(floor(mod(n, 4).div(2))).div(2), floor(n.div(4)).add(L.tag), within(xt, 0.01, 0.99, p.x).mul(within(yt, 0.01, 0.99, p.y)).mul(0.9))); span.assign(vec2(3, 1.5)); ink.assign(vec3(0.7, 0.5, 1));
      });
      If(at.w.greaterThan(0.003), () => {
        const m = art(at.z, at.xy, span.x, span.y).mul(at.w).mul(worn).toVar();
        albedo.assign(albedo.mul(float(1).sub(m.a)).add(m.rgb.mul(ink.x).mul(w1.z.mul(0.5).add(0.72)))); light.mulAssign(float(1).sub(m.a.mul(ink.z))); rough.assign(mix(rough, ink.y, m.a)); slope.mulAssign(float(1).sub(m.a.mul(0.6)));
      });
    });
  }

  // ---- a shop
  function shop() {
    const x = xu;
    const a = codeAt(seed, id, face, 0).toVar(), b = codeAt(seed, id, face, 1).toVar(), r = codeAt(seed, id, face, 2).toVar();
    const small = step(W, SMALL).toVar(), w6 = codeAt(seed, float(0), face, 6).toVar(), trade = mod(pickOf(w6.y, 8).add(id.mul(select(w6.z.lessThan(0.5), float(3), float(5)))), 8).toVar(), shut = clamp(U.shut.add(small.mul(0.5)).sub(a.w).mul(14), 0, 1).toVar();
    const head = H.sub(0.2), board = clamp(H.mul(0.15), 0.42, 0.7), yF = head.sub(board).toVar(), yT = yF.sub(clamp(H.mul(0.13), 0.4, 0.6)).toVar();
    const SIDE = 0.2, span = W.sub(SIDE * 2).toVar(), bays = max(floor(span.div(1.5).add(0.5)), 2).toVar(), bw = span.div(bays).toVar();
    const doorBay = select(a.x.lessThan(0.42), float(0), select(a.x.lessThan(0.84), bays.sub(1), floor(bays.mul(0.5)))).toVar(), xd = float(SIDE).add(doorBay.add(0.5).mul(bw)).toVar();
    // (the pavement at this shop's own door: on a hill each shop has its own step, the window line runs level over them)
    const y0 = clamp(c.ground(positionWorld.xz.add(right.xz.mul(xd.sub(x)))).add(0.15).sub(positionWorld.y.sub(v)), -2.5, 0.9).toVar(), yB = max(y0.add(0.34), b.w.mul(0.22).add(0.4)).toVar();
    const hue = b.w, dark = mix(mix(vec3(0.016, 0.015, 0.017), vec3(0.06, 0.012, 0.012), step(0.3, hue)), mix(vec3(0.01, 0.035, 0.026), vec3(0.012, 0.022, 0.05), step(0.76, hue)), step(0.54, hue)).toVar();
    const post = mix(c.trim, c.stone, 0.4).mul(w1.z.mul(0.7).add(0.42)).mul(0.6).toVar();
    // (its lamps' colour, amber to a pale warm, and how many of them are lit)
    const tint = mix(vec3(1, 0.74, 0.44), vec3(1, 0.88, 0.66), a.z).mul(mix(0.5, 1.12, fract(a.z.mul(7)))).toVar();
    const metal = mix(vec3(0.03, 0.029, 0.03), vec3(0.16, 0.155, 0.15), step(0.62, fract(hue.mul(5)))).toVar();

    // the frame: the opening between the posts, its bays, the door's
    const hole = within(x, SIDE, W.sub(SIDE), p.x).mul(within(v, y0, yF, p.y)).toVar();
    const bx = x.sub(SIDE).div(bw).toVar(), ib = floor(bx).toVar(), inDoor = float(1).sub(step(0.5, abs(clamp(ib, 0, bays.sub(1)).sub(doorBay)))).toVar();
    const line = floor(bx.add(0.5)).toVar(), dl = bx.sub(line).mul(bw).toVar(), atDoor = step(abs(line.sub(doorBay.add(0.5))), 0.6), fx = cov(dl, 0.032, p.x).mul(max(atDoor, step(fract(r.w.mul(5)), 0.5))).toVar();
    const solidUnder = mix(yB, y0.add(0.02), inDoor).toVar();
    const frame = max(max(fx, cov(v.sub(yT), 0.03, p.y)), max(within(v, solidUnder.sub(0.005), solidUnder.add(0.05), p.y), max(within(x, SIDE, SIDE + 0.05, p.x), within(x, W.sub(SIDE + 0.05), W.sub(SIDE), p.x)))).mul(hole).toVar();

    // what is not glass: the posts, the bulkhead, the board with the name, the ledge
    const tiled = step(fract(hue.mul(3)), 0.55).toVar(), gx = fract(x.div(0.15)).sub(0.5).mul(0.15), gy = fract(v.div(0.075)).sub(0.5).mul(0.075), tx = max(within(abs(gx), 0.0715, 9, p.x), within(abs(gy), 0.034, 9, p.y)).mul(smoothstep(0.022, 0.006, pp)).toVar();
    const glaze = mix(mix(vec3(0.012, 0.012, 0.014), vec3(0.11, 0.018, 0.016), step(0.22, fract(hue.mul(13)))), mix(vec3(0.016, 0.07, 0.055), vec3(0.3, 0.27, 0.21), step(0.72, fract(hue.mul(13)))), step(0.48, fract(hue.mul(13)))).toVar();
    const plainP = blot.mul(0.5).add(0.72).sub(runs.mul(0.12)).toVar(), bulk = mix(dark.mul(3).add(0.022).mul(plainP), glaze.mul(fract(sin(floor(x.div(0.15)).mul(12.9).add(floor(v.div(0.075)).mul(78.2))).mul(437.5)).mul(0.3).add(0.8)).mul(float(1).sub(tx.mul(0.6))), tiled).toVar();
    const low = step(v, yB).mul(step(SIDE, x)).mul(step(x, W.sub(SIDE))).mul(inDoor.mul(step(y0, v)).oneMinus()).toVar(), boardOn = within(v, yF, head, p.y).toVar(), ledge = step(head, v).toVar();
    const pn = within(abs(fract(bx).sub(0.5).mul(bw)), -1, bw.mul(0.5).sub(0.13), p.x).mul(within(v, y0.add(0.16), yB.sub(0.1), p.y)).mul(float(1).sub(tiled)).mul(low).toVar();
    albedo.assign(mix(post, bulk.mul(float(1).sub(pn.mul(0.25))), low)); slope.assign(mix(slope.mul(0.5), vec2(0), low)); rough.assign(mix(float(0.62), mix(0.5, 0.22, tiled), low));
    edgeY(lip(v, y0.add(0.16), yB.sub(0.1), p.y).mul(pn), -0.8); edgeX(lip(x, -9, SIDE, p.x, 0.03).sub(lip(x, W.sub(SIDE), 99, p.x, 0.03).negate()).mul(step(v, yF)).mul(low.oneMinus()), 0.6);
    const planks = dark.mul(plainP).toVar();
    albedo.assign(mix(albedo, planks, boardOn)); rough.assign(mix(rough, 0.4, boardOn)); slope.mulAssign(float(1).sub(boardOn.mul(0.6))); edgeY(lip(v, yF, head, p.y, 0.03).mul(boardOn), 1);
    albedo.assign(mix(albedo, trim.mul(0.8), ledge)); slope.mulAssign(float(1).sub(ledge.mul(0.6))); edgeY(lip(v, head, H, p.y, 0.05).mul(ledge), 0.8);

    const awake = float(1).sub(smoothstep(0, 0.5, shut)).toVar(), fall = yF.sub(y0).toVar(), down = yF.sub(fall.mul(shut)).toVar(), shutter = hole.mul(step(down, v)).mul(step(0.001, shut)).toVar();
    const glass = hole.mul(float(1).sub(frame)).mul(step(solidUnder, v)).mul(float(1).sub(shutter)).toVar(), way = ray.xy.div(ray.z).toVar(), shown = step(pp, 0.11).mul(small.oneMinus()).toVar(), doorLeft = doorBay.lessThan(bays.mul(0.5));

    // One picture at most on any spot of its face: the name on the board; on the shutter a piece, or a tag; on the glass a lit
    // sign, a bill or two by the door, the shop's few words. Where it is in its layer, which layer, how much of it is there;
    // how many metres the whole layer would cover; on the glass, which of the three it is
    const at = vec4(0).toVar(), span2 = vec2(1).toVar(), on = float(0).toVar(), qs = vec2(0).toVar(), si = float(0).toVar();
    If(boardOn.mul(small.oneMinus()).mul(step(pp, 0.16)).mul(step(r.w, 0.6)).greaterThan(0.002), () => { // (an awning carries the name itself, street-dress.js)
      const i = trade.mul(4).add(pickOf(b.y, 4)), w = min(W.mul(0.86), board.mul(8)), q = vec2(x.sub(W.mul(0.5)).div(w).add(0.5), v.sub(yF).div(board));
      at.assign(vec4(clamp(q.x, 0.004, 0.996), float(1).sub(clamp(q.y, 0.03, 0.97)).add(mod(i, 4)).div(4), floor(i.div(4)).add(L.name), within(q.x, 0, 1, 0.01))); span2.assign(vec2(w, board.mul(4)));
    }).ElseIf(shutter.greaterThan(0.002), () => {
      const big = step(0.4, r.y).mul(step(SMALL, W)).toVar(), ph = min(fall, span.mul(0.5)), y1 = v.sub(y0.add(0.15)), i = pickOf(fract(r.z.mul(9)), 16), tw = min(span.mul(0.6), 1.9), q2 = vec2(x.sub(W.mul(mix(0.3, 0.7, r.x))).div(tw).add(0.5), v.sub(y0.add(0.5)).div(tw.mul(0.5))).toVar();
      If(big.greaterThan(0.5), () => { at.assign(vec4(clamp(x.sub(SIDE).div(span), 0.004, 0.996), float(1).sub(clamp(y1.div(ph), 0.004, 0.996)), pickOf(r.z, 4).add(L.piece), within(y1, 0.02, ph.sub(0.02), 0.01))); span2.assign(vec2(span, ph)); })
        .Else(() => { at.assign(vec4(clamp(q2.x, 0.01, 0.99).add(mod(i, 2)).div(2), float(1).sub(clamp(q2.y, 0.01, 0.99)).add(floor(mod(i, 4).div(2))).div(2), floor(i.div(4)).add(L.tag), within(q2.x, 0, 1, 0.01).mul(within(q2.y, 0, 1, 0.01)).mul(step(0.12, r.y)).mul(0.9))); span2.assign(vec2(tw.mul(2), tw)); });
    }).ElseIf(glass.mul(shown).mul(inDoor.oneMinus()).greaterThan(0.002), () => {
      const main = select(doorLeft, doorBay.add(1), doorBay.sub(1)), xs = float(SIDE).add(main.add(0.5).mul(bw)), sw = min(bw.mul(0.82), 1.15).toVar();
      qs.assign(vec2(x.add(way.x.mul(0.1)).sub(xs).div(sw).add(0.5), v.add(way.y.mul(0.1)).sub(yT.sub(sw.mul(0.5)).sub(0.12)).div(sw.mul(0.5))));
      // (the trade's own sign, or plain OPEN: street-art.js SIGNS; over 50, none)
      const own = select(trade.lessThan(0.5), float(2), select(trade.lessThan(1.5), float(10), select(trade.lessThan(2.5), float(3), select(trade.lessThan(3.5), float(8), select(trade.lessThan(4.5), float(5), select(trade.lessThan(5.5), float(4), select(trade.lessThan(6.5), float(6), float(7))))))));
      si.assign(select(r.x.lessThan(0.38), float(0), select(r.x.lessThan(0.56), float(1), select(r.x.lessThan(0.88), own, float(99)))));
      const xb = x.sub(select(doorLeft, doorBay.add(1).mul(bw).add(SIDE), doorBay.mul(bw).add(SIDE - 0.96))), cell = floor(xb.div(0.48)), nb = fract(r.z.mul(17).add(cell.mul(0.29))), bi = pickOf(nb, 12), by = v.sub(yB.add(0.06).add(fract(nb.mul(5)).mul(0.12))).div(0.66), bq = fract(xb.div(0.48)).mul(0.48).div(0.44);
      const bOn = step(0.45, r.z).mul(within(xb, 0, 0.96, 0.002)).mul(within(bq, 0, 1, p.x.div(0.44))).mul(within(by, 0, 1, p.y.div(0.66))).mul(step(fract(nb.mul(3)), 0.8)).toVar();
      If(within(qs.x, 0, 1, 0.001).mul(within(qs.y, 0, 1, 0.001)).mul(step(si, 50)).greaterThan(0.5), () => { on.assign(1); at.assign(vec4(clamp(qs.x, 0.01, 0.99).add(mod(si, 2)).div(2), float(1).sub(clamp(qs.y, 0.01, 0.99)).add(floor(mod(si, 4).div(2))).div(2), floor(si.div(4)).add(L.sign), 1)); span2.assign(vec2(sw.mul(2), sw)); })
        .ElseIf(bOn.greaterThan(0.01), () => { on.assign(2); at.assign(vec4(clamp(bq, 0.01, 0.99).add(mod(bi, 4)).div(4), float(1).sub(clamp(by, 0.01, 0.99)).add(floor(mod(bi, 8).div(4))).div(2), floor(bi.div(8)).add(L.paper), bOn)); span2.assign(vec2(1.76, 1.32)); })
        .Else(() => { const gw = min(span.sub(bw).mul(0.8), 2.6), qg = vec2(x.sub(select(doorLeft, W.sub(SIDE + 0.1), float(SIDE + 0.1)).add(select(doorLeft, float(-0.5), float(0.5)).mul(gw.add(0.5)))).div(gw).add(0.5), v.sub(yB.add(0.72)).div(gw.div(8))); on.assign(3); at.assign(vec4(clamp(qg.x, 0.004, 0.996), float(1).sub(clamp(qg.y, 0.02, 0.98)).add(mod(trade, 4)).div(4), floor(trade.div(4)).add(L.glass), within(qg.x, 0, 1, 0.01).mul(within(qg.y, 0, 1, 0.01)).mul(step(0.35, r.y)).mul(0.82))); span2.assign(vec2(gw, gw.div(2))); });
    });
    const m = vec4(0).toVar(); If(at.w.greaterThan(0.003), () => { m.assign(art(at.z, at.xy, span2.x, span2.y).mul(at.w)); });

    // the name: painted, a lamp or two over it, or lit a little from behind; and dark when the shop is
    If(boardOn.greaterThan(0.002), () => {
      albedo.assign(mix(albedo, albedo.mul(float(1).sub(m.a)).add(m.rgb.mul(0.8)), boardOn));
      const back = step(0.45, b.x).mul(step(b.x, 0.75)), over = step(0.75, b.x).mul(step(r.w, 0.6)).mul(small.oneMinus()), lx = fract(x.sub(W.mul(0.5)).div(1.5)).sub(0.5).mul(1.5), ly = head.add(0.04).sub(v), pool = exp2(lx.mul(lx).mul(5).add(ly.mul(ly).mul(6)).negate());
      light.addAssign(m.rgb.mul(back.mul(0.42)).add(albedo.mul(over).mul(pool).mul(1.1)).mul(WARM.mul(0.5).add(0.5)).mul(awake).mul(boardOn).mul(glow).mul(U.glow));
    });

    // the shutter: down from its box to the pavement, slatted, somebody's name across it
    albedo.assign(mix(albedo, metal, frame)); rough.assign(mix(rough, 0.36, frame)); slope.mulAssign(float(1).sub(frame)); edgeX(lip(dl, -0.032, 0.032, p.x, 0.015).mul(fx).mul(hole), 0.8); edgeY(lip(v, yT.sub(0.03), yT.add(0.03), p.y, 0.015).mul(hole), 0.8);
    If(shutter.greaterThan(0.002), () => {
      const t = fract(v.div(0.078)).toVar(), sl = smoothstep(0.034, 0.01, p.y).toVar(), paintS = mix(mix(vec3(0.17, 0.175, 0.18), vec3(0.1, 0.095, 0.088), step(0.35, r.x)), mix(vec3(0.04, 0.066, 0.06), vec3(0.11, 0.042, 0.03), step(0.85, r.x)), step(0.68, r.x));
      // (a slat: round to its lower lip, the dark of the joint under it)
      const round = mix(float(0.8), smoothstep(0, 0.16, t).mul(t.mul(0.28).add(0.72)), sl).toVar();
      const coat = paintS.mul(blot.mul(0.5).add(0.7)).mul(float(1).sub(smoothstep(0.45, 0.8, runs).mul(0.35))).toVar();
      coat.assign(coat.mul(float(1).sub(m.a)).add(m.rgb.mul(0.5)).mul(round));
      const rail = within(v, down, down.add(0.07), p.y);
      albedo.assign(mix(albedo, mix(coat, metal, rail), shutter)); rough.assign(mix(rough, 0.5, shutter)); slope.assign(mix(slope, vec2(0, t.sub(0.45).mul(0.5).mul(sl)), shutter)); light.mulAssign(float(1).sub(shutter));
    });

    // the glass, and the room behind it
    If(glass.greaterThan(0.002), () => {
      const xo = x.toVar(), yo = v.toVar(), setIn = float(0).toVar(), jamb = float(0).toVar(), leaf = float(0).toVar(), jambIn = float(0).toVar(), step1 = float(0).toVar();
      // (the door stands back from the window: its own plane, its jambs and its step seen aslant)
      If(inDoor.mul(step(v, yT)).greaterThan(0.5), () => {
        const BACK = 0.55, q = x.sub(xd).add(way.x.mul(BACK)).toVar(), hw = bw.mul(0.5).sub(0.03).toVar(), side = step(hw, abs(q)), low1 = step(v.add(way.y.mul(BACK)), y0);
        xo.addAssign(way.x.mul(BACK)); yo.addAssign(way.y.mul(BACK)); jamb.assign(max(side, low1)); setIn.assign(BACK); step1.assign(low1);
        jambIn.assign(select(low1.greaterThan(0.5), v.sub(y0).div(max(abs(way.y), 0.001)), hw.sub(abs(x.sub(xd))).div(max(abs(way.x), 0.001))).div(BACK).clamp(0, 1));
        const yl = yo.sub(y0); leaf.assign(max(max(within(abs(q), hw.sub(0.09), 9, p.x), within(yl, -1, 0.26, p.y)), max(max(cov(yl.sub(1.02), 0.035, p.y), cov(yl.sub(2.2), 0.045, p.y).mul(step(2.7, yT.sub(y0)))), within(yl, yT.sub(y0).sub(0.1), 9, p.y))).mul(jamb.oneMinus()));
      });
      const D = mix(4.2, 6.4, fract(b.z.mul(5))).toVar(), top = yF.add(0.12), tall = top.sub(y0).toVar();
      const inX = select(ray.x.greaterThan(0), W.sub(0.06).sub(xo), xo.sub(0.06)).div(max(abs(ray.x), 0.0001)), inY = select(ray.y.greaterThan(0), top.sub(yo), yo.sub(y0)).div(max(abs(ray.y), 0.0001)), inZ = D.div(ray.z), t = max(min(min(inX, inY), inZ), 0).toVar();
      const hit = vec3(xo.add(ray.x.mul(t)), yo.add(ray.y.mul(t)), ray.z.mul(t)).toVar(), k = float(1).add(hit.z.add(setIn).div(off)).toVar();
      const onSide = step(inX, min(inY, inZ)).toVar(), onFlat = step(inY, min(inX, inZ)).mul(float(1).sub(onSide)).toVar();
      const hy = hit.y.sub(y0).div(tall).toVar(), hz = hit.z.div(D).toVar();
      // (the walls: the back one whole, a side one out of half a picture, each with the footprint it is seen at)
      const ratio = ray.z.div(max(abs(ray.x), 0.02)), su = float(0.5).div(D).mul(ratio).mul(k), bu = k.div(W), du = mix(bu, su, onSide), dv = k.div(tall), tilt = way.y.mul(ratio).mul(k).div(tall).mul(onSide).mul(ray.x.sign().negate());
      const uvR = mix(vec2(clamp(hit.x.div(W), 0.004, 0.996), float(1).sub(clamp(hy, 0.004, 0.996))), vec2(clamp(hz, 0.015, 0.985).add(mod(trade, 2)).mul(0.5), float(1).sub(clamp(hy, 0.004, 0.996))), onSide).toVar();
      const layer = mix(trade.add(L.back), floor(trade.mul(0.5)).add(L.side), onSide);
      const wallIn = tArt.sample(uvR).depth(int(layer.add(0.5))).grad(vec2(dS.x.mul(du), dV.x.mul(dv).add(dS.x.mul(tilt))), vec2(dS.y.mul(du), dV.y.mul(dv).add(dS.y.mul(tilt)))).toVar();
      const inside = wallIn.rgb.mul(wallIn.a.mul(U.hot).add(1)).mul(mix(float(1), float(0.6), hz.mul(onSide))).toVar();
      If(onFlat.greaterThan(0.5), () => {
        const fine = smoothstep(0.16, 0.04, pp.mul(k)).toVar(), bar = step(6.5, trade);
        // (the ceiling: two rows of lamps going back; the floor: its tiles, and the lamps' light lying on it)
        const q = vec2(fract(hit.x.div(W).mul(2)).sub(0.5).mul(W).mul(0.5), fract(hit.z.div(1.9)).sub(0.5).mul(1.9)), tube = cov(q.x, 0.06, pp.mul(k)).mul(cov(q.y, 0.6, pp.mul(k).mul(1.5)));
        const ceil = vec3(0.12, 0.104, 0.084).mul(exp2(abs(q.x).mul(-1.8)).mul(1.1).add(0.2)).add(WARM.mul(mix(float(0.1), tube, fine)).mul(4)).mul(mix(1, 0.25, bar));
        const ck = mod(floor(hit.x.div(0.42)).add(floor(hit.z.div(0.42))), 2), tone = mix(float(0.5), ck, fine), fl = mix(vec3(0.03, 0.025, 0.022), mix(vec3(0.13, 0.115, 0.095), vec3(0.08, 0.042, 0.022), step(0.5, fract(a.z.mul(5)))), tone).mul(exp2(abs(q.x).mul(-1.3)).mul(1.1).add(0.2)).mul(mix(1, 0.4, bar));
        inside.assign(mix(fl, ceil, step(0, ray.y)));
      });
      // (nearer than the walls: the counter and who is at it, somebody standing about, the goods in the window)
      const layerOver = (m, gain) => inside.assign(inside.mul(float(1).sub(m.a)).add(m.rgb.mul(gain)));
      If(step(pp, 0.11).greaterThan(0.5), () => {
        const zc = min(D.sub(0.6), mix(1.7, 2.5, b.z)).toVar();
        If(t.mul(ray.z).greaterThan(zc), () => { const k1 = float(1).add(zc.add(setIn).div(off)), q = vec2(xo.add(way.x.mul(zc)).div(W), yo.add(way.y.mul(zc)).sub(y0).div(2.85)); const c1 = art(trade.add(L.mid), vec2(clamp(q.x, 0.004, 0.996), float(1).sub(clamp(q.y, 0.004, 0.996))), W, 2.85, k1).mul(within(q.x, 0, 1, 0.01)).mul(step(q.y, 0.99)).toVar(); layerOver(c1, 0.85); });
        const zp = mix(0.75, 1.35, fract(b.z.mul(9))).toVar();
        If(step(b.z, 0.72).mul(step(zp, t.mul(ray.z))).greaterThan(0.5), () => { const k1 = float(1).add(zp.add(setIn).div(off)), xp = W.mul(mix(0.22, 0.78, fract(b.z.mul(3.7)))), q = vec2(xo.add(way.x.mul(zp)).sub(xp).div(0.93).add(0.5), yo.add(way.y.mul(zp)).sub(y0).div(1.86)).toVar(), i = pickOf(fract(b.z.mul(13)), 8);
          const c2 = art(floor(i.div(4)).add(L.folk), vec2(clamp(q.x, 0.02, 0.98).add(mod(i, 4)).div(4), float(1).sub(clamp(q.y, 0.004, 0.996))), 3.72, 1.86, k1).mul(step(abs(q.x.sub(0.5)), 0.48)).mul(step(q.y, 0.995)).mul(step(0, q.y)).toVar(); layerOver(c2, 0.5); });
        const zs = float(0.34); If(inDoor.lessThan(0.5).and(t.mul(ray.z).greaterThan(zs)), () => { const q = vec2(x.add(way.x.mul(zs)).div(W), v.add(way.y.mul(zs)).sub(yB).div(0.68)); const c3 = art(floor(trade.div(4)).add(L.sill), vec2(clamp(q.x, 0.004, 0.996), float(1).sub(clamp(q.y, 0.02, 0.98)).add(mod(trade, 4)).div(4)), W, 2.72, float(1).add(zs.div(off))).mul(within(q.y, 0.0, 0.97, 0.01)).mul(within(q.x, 0, 1, 0.01)).toVar(); layerOver(c3, 0.62); });
      });
      const dim = awake.mul(0.97).add(0.03).toVar();
      inside.mulAssign(tint.mul(dim)); inside.assign(mix(inside, metal.mul(0.06), leaf));
      // (on the glass itself)
      const lit = vec3(0).toVar();
      If(on.greaterThan(2.5), () => { inside.assign(mix(inside, inside.mul(0.1).add(vec3(0.1, 0.09, 0.07).mul(dim)), m.a)); })
        // (bills: seen from behind their light, a sheet lets a third of it through)
        .ElseIf(on.greaterThan(1.5), () => { inside.assign(inside.mul(float(1).sub(m.a)).add(m.rgb.mul(mix(vec3(0.12), inside, 0.4).mul(dim).mul(0.8)))); })
        .ElseIf(on.greaterThan(0.5), () => {
          // (tubes hang on a smoked sheet, so they keep their colour against a lit shop; one in nine is on its way out)
          const lamps = step(si, 7.5), tired = step(0.89, fract(r.x.mul(31))), hum = float(1).sub(tired.mul(step(0.35, fract(sin(floor(time.mul(5)).add(a.x.mul(90))).mul(43.7)))).mul(U.flick).mul(0.85)); // (under three dips a second; none for who asks for less motion)
          inside.mulAssign(mix(1, smoothstep(1.02, 0.86, length(qs.sub(0.5).mul(2).mul(vec2(0.96, 1)))).mul(0.6).oneMinus(), lamps).mul(float(1).sub(m.a.mul(mix(1, 0.85, lamps))))); lit.assign(m.rgb.mul(mix(float(0.34), float(2.6), lamps)).mul(hum).mul(awake).mul(U.lamp));
        });
      const F = F0.mul(F0).mul(F0).toVar(), clear = float(1).sub(F.mul(0.75)), film = float(0.94).sub(smoothstep(0.5, 0, v.sub(yB)).mul(0.14)).sub(runs.mul(0.1)), jambC = mix(bulk.mul(1.2).add(0.01), vec3(0.1, 0.09, 0.08), step1).toVar();
      albedo.assign(mix(albedo, mix(vec3(0.012, 0.013, 0.016), jambC, jamb), glass)); rough.assign(mix(rough, mix(0.07, 0.5, jamb), glass)); slope.mulAssign(float(1).sub(glass));
      light.addAssign(mix(inside.mul(1.35).mul(film).mul(U.glow).add(lit).mul(clear).add(mirrored().mul(F.mul(0.16).add(0.02))), min(jambC.add(0.015), 0.13).mul(tint).mul(dim).mul(jambIn.mul(jambIn).mul(1.1)), jamb).mul(glass).mul(glow));
    });
    dirt.assign(float(1).sub(hole.mul(float(1).sub(shutter)).mul(step(yB, v))));
    // (the dark under the board and in the corner of every post)
    albedo.mulAssign(float(1).sub(smoothstep(0.22, 0, yF.sub(v)).mul(hole).mul(0.4)));
  }

  // ---- what the street has done to all of it: dark at the foot, soot down the runs, wet where it runs
  const soot = clamp(foot.mul(0.78).add(smoothstep(0.5, 0.9, runs).mul(0.34)).add(smoothstep(0.55, 0.95, blot).mul(0.12)), 0, 0.9).mul(dirt).mul(U.grime).toVar();
  albedo.assign(mix(albedo, albedo.mul(vec3(0.3, 0.265, 0.235)).add(vec3(0.0035, 0.003, 0.0026)), soot));
  const soak = smoothstep(0.9, 0, up.add(runs.sub(0.5).mul(0.8))).mul(wet).mul(dirt); albedo.mulAssign(float(1).sub(soak.mul(0.3))); rough.assign(mix(rough, min(rough, 0.36), soak));
  A.assign(max(albedo, 0)); E.assign(light); B.assign(vec4(clamp(slope, -1.3, 1.3), 0, rough));
}
const exp2 = (x) => T.exp(x);

/** the upstairs room (`fn`: the node that works it out) only where `seen` is over 0: the rest of a wall is spared it */
const room = (fn, seen) => Fn(() => { const r = vec4(0).toVar(); If(seen.greaterThan(0), () => { r.assign(fn()); }); return r; })();

/** the material's four outputs: these; or, where nobody could say in time, its own while U.k is 0 and these when it is 1 */
function dress(mat, c) {
  const nG = normalGeometry, f0 = c.facade;
  if (c.outline) { const run = attribute('run', 'vec4'), w = float(1).sub(f0.isRoof); Object.assign(f0, { wallS: run.x, wallW: run.y, boxSeed: floor(run.z), tone: fract(run.z).sub(0.1).div(0.8), kind: run.w, face: float(0), entry: step(0.5, run.w).mul(w), flip: mix(step(c.normal.z, 0), step(0, c.normal.x), f0.alongZ) }); }
  else f0.face = mix(step(0, nG.z).add(2), step(0, nG.x), f0.alongZ);
  const was = { color: mat.colorNode, rough: mat.roughnessNode, normal: mat.normalNode, light: mat.emissiveNode }, f = c.facade;
  const A = property('vec3', 'sfColour'), E = property('vec3', 'sfLight'), B = property('vec4', 'sfSurface'), on = () => U.k.greaterThan(0.5);
  // (the room first, over the branch: both sides of it look in through the same windows)
  if (alone) {
    mat.colorNode = Fn(() => { c.room = c.room.toVar(); street(c, A, E, B); return A; })(); mat.roughnessNode = B.w; mat.emissiveNode = E;
    mat.normalNode = Fn(() => normalize(cameraViewMatrix.mul(vec4(c.normal.add(vec3(c.normal.z, 0, c.normal.x.negate()).mul(B.x)).add(vec3(0, B.y, 0)), 0)).xyz))(); return;
  }
  mat.colorNode = Fn(() => { const o = vec3(0).toVar(); c.room = c.room.toVar(); If(on(), () => { street(c, A, E, B); o.assign(A); }).Else(() => { o.assign(was.color); }); return o; })();
  mat.roughnessNode = Fn(() => { const o = float(0).toVar(); If(on(), () => { o.assign(B.w); }).Else(() => { o.assign(was.rough); }); return o; })();
  mat.emissiveNode = Fn(() => { const o = vec3(0).toVar(); If(on(), () => { o.assign(E); }).Else(() => { o.assign(was.light); }); return o; })();
  mat.normalNode = Fn(() => { const o = vec3(0, 0, 1).toVar(), N = c.normal; If(on(), () => { o.assign(normalize(cameraViewMatrix.mul(vec4(N.add(vec3(N.z, 0, N.x.negate()).mul(B.x)).add(vec3(0, B.y, 0)), 0)).xyz)); }).Else(() => { o.assign(was.normal); }); return o; })();
}

/** the houses' garage doors and the warehouses' (sf-buildings.js, plain boxes of their own): their paint dirtied at the foot, and
 * on three in ten a name across it, or something bigger */
function doors(mat) {
  const was = mat.colorNode, g = T.positionGeometry, nz = normalGeometry.z, id = T.varying(float(T.instanceIndex)), tint = T.instanceColor;
  mat.colorNode = Fn(() => {
    const o = vec3(was).toVar(), q = vec2(select(nz.greaterThan(0), g.x.add(0.5), float(0.5).sub(g.x)), g.y.add(0.5)).toVar(), gx = dFdx(q).toVar(), gy = dFdy(q).toVar();
    If(U.k.greaterThan(0.5).and(abs(nz).greaterThan(0.5)), () => {
      const r = codeAt(mod(floor(id.add(0.5)), 1000), float(0), float(2), 5).toVar(), n = tWall.sample(q.mul(vec2(0.31, 0.11)).add(r.xy)).depth(int(1)).grad(gx.mul(0.31), gy.mul(0.31)).a;
      o.mulAssign(n.mul(0.5).add(0.6).mul(float(1).sub(smoothstep(0.4, 0, q.y).mul(0.5)))); 
      If(r.x.lessThan(0.3).and(max(length(gx), length(gy)).lessThan(0.03)), () => {
        const big = step(0.5, r.y), k = pickOf(r.z, 16), u0 = q.sub(vec2(0.06, 0.16)).div(vec2(0.88, 0.6)).toVar(), on = step(0.01, u0.x).mul(step(u0.x, 0.99)).mul(step(0.01, u0.y)).mul(step(u0.y, 0.99));
        const uvn = mix(vec2(clamp(u0.x, 0.01, 0.99).add(mod(k, 2)).div(2), float(1).sub(clamp(u0.y, 0.01, 0.99)).add(floor(mod(k, 4).div(2))).div(2)), vec2(clamp(u0.x, 0.01, 0.99), float(1).sub(clamp(u0.y, 0.01, 0.99))), big), s = mix(vec2(0.57, 0.83), vec2(1.14, 1.67), big);
        const m = tArt.sample(uvn).depth(int(mix(floor(k.div(4)).add(L.tag), pickOf(r.w, 4).add(L.piece), big).add(0.5))).grad(gx.mul(s), gy.mul(s)).mul(on).toVar(); o.assign(o.mul(float(1).sub(m.a)).add(m.rgb.mul(0.7).div(max(tint, 0.06))));
      });
    });
    return o;
  })();
}

function set(o = {}) { U.flick.value = window.NYC.StreetLight?.calm ? 0 : 1; if (o.k != null) U.k.value = S.painted ? Math.max(0, Math.min(1, +o.k || 0)) : 0; for (const k of ['shut', 'glow', 'lamp', 'relief', 'grime', 'act', 'hot', 'back']) if (Number.isFinite(o[k])) U[k].value = o[k]; return stats(); }
// an odd-shaped building is its whole outline, not boxes (buildings.js): each of its walls (a round front one wall, its small
// turns taken together) gets the frame a box has, at every vertex: how far along it, as the street reads it, how long it is,
// its seed and tone, and what it is (a shop wall, or a house's)
const TURN = 0.5, outlines = [];
function outline(g, pts, { seed = 0, tone = 0.5, shops = true } = {}) {
  const n = pts.length, E = []; let area = 0; for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n], dx = q.x - p.x, dz = q.z - p.z, len = Math.hypot(dx, dz); area += p.x * q.z - q.x * p.z; if (len > 0.01) E.push({ x: p.x, z: p.z, ux: dx / len, uz: dz / len, len }); }
  const turn = (a, b) => Math.abs(Math.atan2(a.ux * b.uz - a.uz * b.ux, a.ux * b.ux + a.uz * b.uz)), m = E.length, from = Math.max(0, E.findIndex((e, i) => turn(E[(i + m - 1) % m], e) > TURN)), runs = [];
  for (let i = 0; i < m; i++) { const e = E[(from + i) % m]; if (!i || turn(E[(from + i + m - 1) % m], e) > TURN) runs.push({ len: 0, id: runs.length }); e.run = runs[runs.length - 1]; e.at = e.run.len; e.run.len += e.len; }
  const P = g.attributes.position.array, M = g.attributes.normal.array, out = new Float32Array((P.length / 3) * 4), fwd = area < 0; // (which way round the outline runs against the reading)
  for (let v = 0; v < P.length / 3; v++) { if (Math.abs(M[v * 3 + 1]) > 0.5) continue; const x = P[v * 3], z = P[v * 3 + 2], nx = M[v * 3], nz = M[v * 3 + 2]; let best = null, bd = 1e9;
    for (const e of E) { const ax = x - e.x, az = z - e.z, t = ax * e.ux + az * e.uz, d = Math.abs(ax * e.uz - az * e.ux) + Math.max(0, -t, t - e.len) + (1 - Math.abs(nx * e.uz - nz * e.ux)) * 4; if (d < bd) { bd = d; best = [e, Math.max(0, Math.min(e.len, t))]; } }
    const [e, t] = best, R = e.run; out[v * 4] = fwd ? e.at + t : R.len - e.at - t; out[v * 4 + 1] = R.len; out[v * 4 + 2] = ((seed * 7 + R.id * 131) % 1000) + 0.1 + 0.8 * tone; out[v * 4 + 3] = shops && R.len >= SMALL ? 0 : 1; }
  g.setAttribute('run', new THREE.BufferAttribute(out, 4));
  // (and kept for what hangs on them, street-dress.js: each wall as its straight lengths, in reading order)
  for (const R of runs) R.parts = []; for (const e of E) { const R = e.run, s = fwd ? 1 : -1, x = fwd ? e.x : e.x + e.ux * e.len, z = fwd ? e.z : e.z + e.uz * e.len, rx = e.ux * s, rz = e.uz * s; R.parts.push({ at: fwd ? e.at : R.len - e.at - e.len, len: e.len, x, z, rx, rz, nx: -rz, nz: rx }); }
  let top = -1e9; for (let v = 1; v < P.length; v += 3) top = Math.max(top, P[v]);
  // (its floors counted from the highest pavement round it, as a box's are, a plinth making up the rest: counted from the lowest,
  // its shops stood to their knees in the hill)
  const bb = g.attributes.boxBase?.array, base = bb ? bb[0] : 0, G = window.NYC.Terrain; let high = base; if (G?.groundAt) for (const e of E) for (const k of [0, 0.5]) high = Math.max(high, G.groundAt(e.x + e.ux * e.len * k, e.z + e.uz * e.len * k)); const plinth = bb && high - base > 0.6 ? Math.max(0, Math.min(high - base, top - base - 3.8)) : 0; if (plinth) for (let v = 1; v < bb.length; v += 4) bb[v] = plinth;
  outlines.push({ base: base + plinth, top, tone, runs: runs.map((R) => ({ len: R.len, seed: (seed * 7 + R.id * 131) % 1000, kind: shops && R.len >= SMALL ? 0 : 1, parts: R.parts.sort((a, b) => a.at - b.at) })) });
  return runs;
}

/** each frame: where the picture of the street's light is now */
function track() { const G = window.NYC.StreetLight, rt = G?.rt; if (!rt || !(G.U.k.value > 0.001)) { U.back.value = 0; return; } if (tGlow.value !== rt.texture) tGlow.value = rt.texture; U.org.value.copy(G.U.org.value); U.span.value = Math.max(1, G.win.x1 - G.win.x0); U.back.value = G.U.k.value * G.U.gain.value; }
const stats = () => ({ k: U.k.value, alone, shut: U.shut.value, painted: S.painted });
window.NYC.StreetFront = { wanted, room, dress, outline, doors, set, paint, track, stats, atlas: () => tArt, code, unitsOf, shutOf, levels, U, L, UNIT, SMALL, LIFT, outlines };
})();
