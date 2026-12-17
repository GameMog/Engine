(function () {
// cities/sf/js/street-rail.js (Goonstown, 16 Dec 2026): the streetcars, the trains and the cable cars of a story world's lit
// nights. They were boxes with one flat cream band for a window; on a wet street a lit car full of people is half the
// picture. Same runs, same places (sf-transit.js drives them), drawn again:
//   the body    one skin drawn round a plan with round corners, ring over ring (hull), a raked nose, a crowned roof
//   the paint   where the colours meet, the doors, the panes and their posts, the seams, the dirt, in the material, from
//               where a point is on the car; its edges a pixel soft at any distance
//   the inside  behind every pane a room with depth: the ray from the eye goes on to the ceiling and its tubes, the far
//               wall and its windows, the floor, and on its way the seats, the poles and whoever rides at that hour
//   its light   the tubes' on the street either side, the headlamp's ahead, the dark under it (street-light.js)
// Built only where a world asks (as street-mirror.js), on WebGPU on a computer; everywhere else sf-transit.js's own stay.
// ?rail=0: those here too. API, window.NYC.StreetRail:
//   wanted(), geometry(kind), material(kind), dress(mesh, list, kind) -> { keep(v), write(i, v), done(n) }, light(vehicles), stats()
const { THREE } = window.NYC;
const { mergeGeometries } = window.NYC.Addons;
const T = window.NYC.TSL;
const { Fn, If, attribute, texture, positionGeometry, positionWorld, cameraPosition, vec2, vec3, float, mix, max, min, clamp, smoothstep, step, abs, floor, fract, length, dot, sign, select, sin, fwidth, varying } = T;

let _wanted = null;
function wanted() {
  if (_wanted === null) { let off = false; try { off = new URLSearchParams(location.search).get('rail') === '0'; } catch (e) { /* no page */ } _wanted = !off && !!window.NYC.StreetMirror?.wanted?.(); }
  return _wanted;
}

// ---------------------------------------------------------------- the shapes (m; x across, y up from the rail, z ahead)
// W, L its size; R the plan's corner radius; rake(y) how far the nose and the tail lean back at a height; room: the cabin
// behind the glass [half width, floor, ceiling, half length]; sign: where its name stands on the nose [half width, middle, half height]
const CAR = {
  streetcar: { W: 2.6, L: 14.2, R: 1.0, rake: (y) => Math.max(0, y - 1.5) * 0.26 + Math.max(0, 0.7 - y) * 0.25, room: [1.22, 0.82, 2.9, 6.7], sign: [0.74, 2.73, 0.1] },
  lightrail: { W: 2.7, L: 23.0, R: 0.72, rake: (y) => Math.max(0, y - 1.2) * 0.36 + Math.max(0, 0.9 - y) * 0.3, room: [1.27, 0.9, 2.92, 10.9], sign: [0.86, 2.6, 0.1] },
  cablecar: { W: 2.45, L: 8.4, R: 0.3, rake: () => 0, room: [1.16, 0.9, 2.86, 1.74], sign: [0.62, 2.9, 0.085] },
};
const ROLE = { body: 0, trim: 1, glass: 2, dark: 3, roof: 4, wood: 5, bulb: 6 };

function part(w, h, d, x, y, z, role, rx = 0) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); if (rx) g.rotateX(rx); g.translate(x, y, z); g.deleteAttribute('uv');
  return skinned(g, role);
}
// (what a point is, and how far round the car's wall it stands; -1: not on the wall. In one attribute: WebGPU has eight slots)
function skinned(g, role) { const n = g.attributes.position.count, q = new Float32Array(n * 2); for (let i = 0; i < n; i++) { q[i * 2] = role; q[i * 2 + 1] = -1; } g.setAttribute('skin', new THREE.Float32BufferAttribute(q, 2)); return g; }
const NF = 3, NC = 8, NS = 3;
// one half of the plan at an inset d: [x, z] from the middle of the nose round to the middle of the tail
function plan(W, L, R, d, rake) {
  const a = W / 2, l = L / 2, r = Math.max(R - d, 0.015), cx = Math.max(0, Math.min(a - R, a - d - r)), cf = Math.max(0.02, Math.min(l - R, l - d - r) - rake), out = [];
  for (let i = 0; i < NF; i++) out.push([cx * i / NF, cf + r]);
  for (let i = 0; i <= NC; i++) { const t = i / NC * Math.PI / 2; out.push([cx + r * Math.sin(t), cf + r * Math.cos(t)]); }
  for (let i = 1; i < NS; i++) out.push([cx + r, cf * (1 - 2 * i / NS)]);
  for (let i = 0; i <= NC; i++) { const t = i / NC * Math.PI / 2; out.push([cx + r * Math.cos(t), -cf - r * Math.sin(t)]); }
  for (let i = NF - 1; i >= 0; i--) out.push([cx * i / NF, -cf - r]);
  return out;
}
// `bands`: [role, [height, inset], ...] each a smooth strip of rings, an edge between one band and the next; `round` is how far
// along the wall a point is from the middle of the nose (the shader's way round a corner)
function hull({ W, L, R, rake = () => 0, z0 = 0, y0 = 0 }, bands) {
  const ref = plan(W, L, R, 0, 0), along = [0]; for (let j = 1; j < ref.length; j++) along.push(along[j - 1] + Math.hypot(ref[j][0] - ref[j - 1][0], ref[j][1] - ref[j - 1][1]));
  const ys = bands.flatMap((b) => b.slice(1).map((q) => q[0])), mid = (Math.min(...ys) + Math.max(...ys)) / 2 + y0;
  const P = [], N = [], Sk = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [role, ...rings] of bands) {
    const pts = rings.map(([y, d]) => plan(W, L, R, d, rake(y)).map(([x, z]) => [x, y + y0, z + z0])), M = ref.length, nor = pts.map((r) => r.map(() => new THREE.Vector3())), tris = [];
    for (let k = 0; k + 1 < pts.length; k++) for (let j = 0; j + 1 < M; j++) {
      const q = [[k, j], [k, j + 1], [k + 1, j + 1], [k + 1, j]];
      for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
        a.fromArray(pts[t[0][0]][t[0][1]]); b.fromArray(pts[t[1][0]][t[1][1]]); c.fromArray(pts[t[2][0]][t[2][1]]); n.crossVectors(e.subVectors(b, a), f.subVectors(c, a)); if (n.lengthSq() < 1e-12) continue;
        // (its outside: away from the car's own middle line)
        const mx = (a.x + b.x + c.x) / 3, my = (a.y + b.y + c.y) / 3 - mid, mz = (a.z + b.z + c.z) / 3 - z0, out = n.x * mx + n.y * my * 1.4 + n.z * (mz - Math.max(-(L / 2 - R), Math.min(L / 2 - R, mz)));
        if (out < 0) { t.reverse(); n.negate(); } tris.push(t); for (const [k1, j1] of t) nor[k1][j1].add(n);
      }
    }
    for (const r of nor) r.forEach((v, j) => { if (j === 0 || j === M - 1) v.x = 0; v.normalize(); });
    for (const sx of [1, -1]) for (const t of tris) for (const [k, j] of sx > 0 ? t : [...t].reverse()) { const p = pts[k][j], v = nor[k][j]; P.push(p[0] * sx, p[1], p[2]); N.push(v.x * sx, v.y, v.z); Sk.push(role, along[j]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('skin', new THREE.Float32BufferAttribute(Sk, 2));
  return g;
}
// its trucks: two sideframes, four wheels, the dark between
const truck = (z, w = 1.02) => [part(w * 2, 0.42, 1.5, 0, 0.46, z, ROLE.dark), ...[-0.62, 0.62].flatMap((dz) => [-1, 1].map((s) => { const g = new THREE.CylinderGeometry(0.33, 0.33, 0.12, 14).toNonIndexed(); g.rotateZ(Math.PI / 2); g.translate(s * w, 0.33, z + dz); g.deleteAttribute('uv'); return skinned(g, ROLE.dark); }))];
const BUILD = {
  streetcar() {
    const K = CAR.streetcar, l = K.L / 2;
    return [
      hull(K, [[ROLE.dark, [0.32, 1.28], [0.28, 0.1]], [ROLE.body, [0.28, 0.1], [0.38, 0.03], [0.56, 0], [1.1, 0], [1.64, 0], [2.0, 0.008], [2.45, 0.035], [2.88, 0.08]], [ROLE.roof, [2.88, 0.06], [2.97, 0.1], [3.09, 0.21], [3.18, 0.4], [3.24, 0.7], [3.27, 1.28]]]),
      hull({ W: 0.96, L: 5.4, R: 0.36, y0: 3.2, z0: -1.2 }, [[ROLE.roof, [0, 0], [0.12, 0.02], [0.2, 0.1], [0.24, 0.47]]]), // the pole's shroud
      part(0.07, 0.07, 6.2, 0, 4.35, -3.5, ROLE.dark, 0.3), part(0.5, 0.1, 0.3, 0, 0.5, l - 0.02, ROLE.dark), part(0.5, 0.1, 0.3, 0, 0.5, -l + 0.02, ROLE.dark), // pole, couplers
      ...truck(l * 0.6), ...truck(-l * 0.6),
    ];
  },
  lightrail() {
    const K = CAR.lightrail, l = K.L / 2;
    return [
      hull(K, [[ROLE.dark, [0.28, 1.33], [0.24, 0.1]], [ROLE.body, [0.24, 0.1], [0.36, 0.02], [0.54, 0], [1.3, 0], [2.0, 0.012], [2.5, 0.04], [2.86, 0.09]], [ROLE.roof, [2.86, 0.08], [3.05, 0.11], [3.2, 0.24], [3.27, 0.55], [3.29, 1.33]]]),
      ...[-7.4, -3.6, 3.2, 7.6].map((z, i) => hull({ W: 1.7, L: i % 2 ? 2.2 : 2.9, R: 0.12, y0: 3.26, z0: z }, [[ROLE.roof, [0, 0], [0.22, 0.02], [0.27, 0.08], [0.28, 0.84]]])),
      part(0.07, 0.07, 1.5, -0.4, 3.75, 0.2, ROLE.dark, 0.75), part(0.07, 0.07, 1.5, 0.4, 3.75, 0.2, ROLE.dark, 0.75), part(0.06, 0.06, 1.4, 0, 4.3, -0.1, ROLE.dark, -0.85), part(1.7, 0.06, 0.3, 0, 4.78, 0.3, ROLE.dark), // pantograph
      ...truck(l * 0.72), ...truck(0), ...truck(-l * 0.72),
    ];
  },
  cablecar() {
    const K = CAR.cablecar, L = K.L, W = K.W, P = [
      part(W, 0.26, L, 0, 0.76, 0, ROLE.body), part(W + 0.46, 0.05, L - 1.2, 0, 0.5, 0, ROLE.wood), // sills, running boards
      part(W, 0.98, 3.56, 0, 1.36, 0, ROLE.trim), part(W + 0.02, 1.02, 3.48, 0, 2.34, 0, ROLE.glass), // the cabin, its windows
      hull({ W: W + 0.26, L: L + 0.3, R: 0.42 }, [[ROLE.body, [2.82, 0.1], [2.84, 0.04], [2.97, 0.03]], [ROLE.roof, [2.97, 0], [3.03, 0], [3.09, 0.05], [3.15, 0.3], [3.17, 1.34]]]), // the letterboard and the roof over it
      part(1.36, 0.2, L - 2.2, 0, 3.24, 0, ROLE.glass), hull({ W: 1.56, L: L - 1.9, R: 0.3 }, [[ROLE.roof, [3.33, 0.02], [3.35, 0], [3.4, 0.05], [3.44, 0.3], [3.45, 0.77]]]), // the clerestory
      part(W + 0.04, 0.035, L - 0.1, 0, 2.805, 0, ROLE.bulb), // the lamps along the eaves
    ];
    for (const s of [-1, 1]) {
      const zE = s * (L / 2 - 0.1), zM = s * 2.95;
      for (const x of [-1, 1]) { for (const z of [zE, s * 1.86, s * 2.95]) P.push(part(0.075, 2.05, 0.075, x * (W / 2 - 0.06), 1.86, z, z === zM ? ROLE.wood : ROLE.body)); P.push(part(0.46, 0.07, 2.0, x * (W / 2 - 0.34), 1.3, zM, ROLE.wood), part(0.06, 0.5, 2.0, x * (W / 2 - 0.58), 1.62, zM, ROLE.wood), part(0.4, 0.4, 2.0, x * (W / 2 - 0.36), 1.05, zM, ROLE.body)); }
      P.push(part(W - 0.12, 0.8, 0.09, 0, 1.26, zE, ROLE.body), part(0.05, 1.15, 0.05, 0.28, 1.5, s * 2.1, ROLE.dark), ...truck(s * L * 0.3, 0.72));
    }
    return P;
  },
};
const geometry = (kind) => { const g = mergeGeometries(BUILD[kind]()); g.name = `Rail_${kind}`; return g; };

// ---------------------------------------------------------------- the names on their noses, one strip a row
const NAMES = ['F  MARKET & WHARVES', 'F  CASTRO', 'N  OCEAN BEACH', 'N  KING & 4TH', 'T  SUNNYDALE', 'T  CHINATOWN', 'J  BALBOA PARK', 'J  EMBARCADERO', 'S  WEST PORTAL', 'POWELL & HYDE STS', 'POWELL & MASON STS', 'CALIFORNIA STREET'];
function nameOf(run) {
  const n = run.name || '', has = (s) => n.includes(s), to = n.split('=>')[1] || '';
  if (run.kind === 'cablecar') return has('California') ? 11 : has('Mason') ? 10 : 9; if (run.kind === 'streetcar') return to.includes('Castro') ? 1 : 0;
  if (has('Metro T')) return to.includes('Chinatown') ? 5 : 4; if (has('Metro J')) return to.includes('Balboa') ? 6 : 7; if (has('Metro S')) return to.includes('West Portal') ? 8 : 3; return to.includes('Ocean') ? 2 : 3;
}
let names = null;
function namesTexture() {
  if (names) return names; const c = document.createElement('canvas'), H = 48; c.width = 512; c.height = H * NAMES.length; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  NAMES.forEach((t, i) => { let s = 38; do g.font = `700 ${s}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; while (g.measureText(t).width > 486 && --s > 18); g.fillText(t, 256, H * (i + 0.53)); });
  names = new THREE.CanvasTexture(c); names.colorSpace = THREE.NoColorSpace; names.generateMipmaps = true; names.minFilter = THREE.LinearMipmapLinearFilter; names.magFilter = THREE.LinearFilter; names.anisotropy = 4; names.flipY = false; return names;
}

// ---------------------------------------------------------------- the skin
const h1 = (n) => fract(sin(n.mul(127.1).add(11.7)).mul(43758.5453));
const rect = (q, cx, cy, hx, hy, r) => { const d = abs(q.sub(vec2(cx, cy))).sub(vec2(hx - r, hy - r)); return length(max(d, 0)).add(min(max(d.x, d.y), 0)).sub(r); };
const cloth = (n) => { const a = h1(n.add(3.1)), b = h1(n.add(8.7)); return mix(mix(vec3(0.035, 0.042, 0.07), vec3(0.13, 0.035, 0.035), step(0.5, a)), mix(vec3(0.15, 0.115, 0.06), vec3(0.085, 0.085, 0.09), step(0.4, b)), step(0.7, a)).mul(b.mul(0.5).add(0.6)); };
const skin = (n) => mix(vec3(0.30, 0.175, 0.115), vec3(0.095, 0.05, 0.03), h1(n.add(5.5)));
const mats = {};
function material(kind) {
  if (mats[kind]) return mats[kind];
  const K = CAR[kind], [X, Y0, Y1, Z] = K.room, l = K.L / 2, a = K.W / 2, tram = kind === 'streetcar', train = kind === 'lightrail', corner = (a - K.R) + K.R * Math.PI / 2, half = corner * 2 + (K.L - 2 * K.R);
  const mat = new THREE.MeshStandardNodeMaterial({ roughness: 0.4, metalness: 0 }); mat.name = `StreetRail_${kind}`;
  const p = varying(positionGeometry), what = varying(attribute('skin', 'vec2')), role = what.x, u = what.y, own = varying(attribute('liveryA', 'vec4')), A = own.xyz, name = own.w, B = varying(attribute('liveryB', 'vec3')), pose = varying(attribute('pose', 'vec4'));
  const is = (r) => step(r - 0.5, role).mul(step(role, r + 0.5)), x = p.x, y = p.y, z = p.z, v = float(half).sub(u);
  const aa = length(fwidth(p)).mul(0.55).add(0.003), fill = (sd) => float(1).sub(smoothstep(aa.negate(), aa, sd)), line = (d, w) => float(1).sub(smoothstep(float(w), aa.mul(1.4).add(w), abs(d))).mul(clamp(float(w * 2.4).div(aa), 0.25, 1));
  const body = is(ROLE.body), nose = body.mul(step(0, u)).mul(step(u, corner + 0.04)), tail = body.mul(step(0, u)).mul(step(v, corner + 0.04)), wall = body.mul(float(1).sub(nose)).mul(float(1).sub(tail)), right = step(x, 0);
  const pitchAt = (P, o = 0) => fract(z.sub(o).div(P).add(0.5)).sub(0.5).mul(P);
  // where the glass is, where the doors are, the line the colours meet on
  let glass, doors = float(0), base, rough = float(0.36), metal = float(0), plate = float(0), hot = vec3(0);
  const within = (hl) => step(abs(z), hl), lampAt = (cx, cy, r) => fill(length(vec2(abs(x).sub(cx), y.sub(cy))).sub(r));
  if (tram) {
    const c = pitchAt(0.92), door = (o) => { const d = abs(z.sub(o)); return { on: right.mul(step(d, 0.86)), pane: fill(rect(vec2(d, y), 0.385, 1.7, 0.29, 0.9, 0.09)), gap: line(d, 0.012).add(line(d.sub(0.8), 0.02)) }; }, d1 = door(l - 2.05), d2 = door(0.2), at = max(d1.on, d2.on).mul(wall);
    const panes = fill(rect(vec2(c, y), 0, 2.06, 0.385, 0.35, 0.08)).add(fill(rect(vec2(c, y), 0, 2.585, 0.385, 0.085, 0.05))).mul(within(l - K.R - 0.1)).mul(wall).mul(float(1).sub(at));
    const front = fill(rect(vec2(u, y), 0.53, 2.08, 0.48, 0.42, 0.12)).add(fill(rect(vec2(u, y), 1.5, 2.08, 0.36, 0.38, 0.08))).mul(nose), back = fill(rect(vec2(v, y), 0.44, 2.1, 0.39, 0.36, 0.1)).add(fill(rect(vec2(v, y), 1.48, 2.1, 0.36, 0.36, 0.08))).mul(tail);
    glass = clamp(panes.add(front).add(back).add(d1.pane.mul(d1.on).add(d2.pane.mul(d2.on)).mul(wall)), 0, 1); doors = at;
    // (the upper colour comes down the nose in a wing to the headlamp; a bright strip between the two)
    const meet = float(1.64).sub(nose.mul(max(float(1).sub(u.div(1.55)), 0)).mul(0.42)), over = smoothstep(aa.negate(), aa, y.sub(meet)), strip = line(y.sub(meet), 0.022).mul(body);
    base = mix(A, B, over); const seams = line(pitchAt(2.3, 0.3), 0.006).mul(step(y, 1.6)).mul(wall).add(d1.gap.mul(d1.on).add(d2.gap.mul(d2.on)).mul(wall)); base = base.mul(float(1).sub(clamp(seams, 0, 1).mul(0.6))); base = mix(base, vec3(0.62), strip); metal = strip.mul(0.8); rough = mix(float(0.3), float(0.22), strip);
  } else if (train) {
    const c = pitchAt(1.88, 0.94), zA = abs(z), door = (o) => { const d = abs(zA.sub(o)); return { on: step(d, 0.76), pane: fill(rect(vec2(d, y), 0.34, 1.74, 0.29, 0.92, 0.05)), gap: line(d, 0.014).add(line(d.sub(0.72), 0.022)) }; }, d1 = door(3.0), d2 = door(8.1), at = max(d1.on, d2.on).mul(wall), joint = within(0.52).mul(wall);
    const band = smoothstep(aa.negate(), aa, y.sub(1.68)).mul(smoothstep(aa.negate(), aa, float(2.78).sub(y))).mul(wall).mul(float(1).sub(joint)), panes = fill(rect(vec2(c, y), 0, 2.23, 0.9, 0.5, 0.05)).mul(wall).mul(float(1).sub(at)).mul(float(1).sub(joint)).mul(within(l - K.R + 0.05));
    const front = fill(rect(vec2(u, y), 0, 2.16, 1.24, 0.62, 0.16)).mul(nose), back = fill(rect(vec2(v, y), 0, 2.2, 1.12, 0.52, 0.16)).mul(tail);
    glass = clamp(panes.add(front).add(back).add(d1.pane.mul(d1.on).add(d2.pane.mul(d2.on)).mul(wall)), 0, 1); doors = at;
    const red = smoothstep(aa.negate(), aa, y.sub(1.36)).mul(smoothstep(aa.negate(), aa, float(1.58).sub(y))).mul(body), low = float(1).sub(smoothstep(0.6, 0.64, y)).mul(body), mask = nose.add(tail).mul(smoothstep(aa.negate(), aa, y.sub(1.5)));
    base = mix(A, B, red); base = mix(base, vec3(0.018, 0.02, 0.024), max(band, mask)); base = mix(base, vec3(0.05), low); base = mix(base, A.mul(0.55), at.mul(float(1).sub(band)));
    base = base.mul(float(1).sub(clamp(line(pitchAt(3.76), 0.007).mul(wall).mul(step(y, 1.66)).add(d1.gap.mul(d1.on).add(d2.gap.mul(d2.on)).mul(wall)), 0, 1).mul(0.6)));
    const rib = sin(z.mul(52)).mul(0.5).add(0.5); base = mix(base, vec3(0.016).mul(rib.mul(0.8).add(0.5)), joint); metal = float(0.35).mul(body).mul(float(1).sub(max(max(band, red), joint))); rough = mix(float(0.34), float(0.8), joint);
  } else {
    const c = pitchAt(0.595), panes = fill(rect(vec2(c, y), 0, 2.36, 0.245, 0.4, 0.04)), ends = fill(rect(vec2(abs(x), y), 0.56, 2.36, 0.42, 0.4, 0.04)), top = step(3.1, y), small = fill(rect(vec2(pitchAt(0.5), y), 0, 3.24, 0.2, 0.065, 0.02));
    glass = is(ROLE.glass).mul(mix(select(abs(z).greaterThan(1.735), ends, panes), small, top)); const gold = line(y.sub(1.02), 0.012).add(line(y.sub(1.72), 0.012)).add(line(abs(abs(z).sub(0.88)).sub(0.7), 0.008).mul(step(1.02, y)).mul(step(y, 1.72))).mul(is(ROLE.trim));
    base = mix(A, B, is(ROLE.trim)); base = mix(base, A.mul(0.8), is(ROLE.glass)); base = mix(base, vec3(0.62, 0.43, 0.14), clamp(gold, 0, 1)); metal = clamp(gold, 0, 1).mul(0.6); rough = float(0.42);
  }
  base = mix(base, vec3(0.014, 0.015, 0.017), is(ROLE.dark)); base = mix(base, tram ? B.mul(0.55) : kind === 'cablecar' ? B.mul(0.8) : vec3(0.2, 0.21, 0.22), is(ROLE.roof)); base = mix(base, vec3(0.2, 0.1, 0.045), is(ROLE.wood));
  // (the road's dirt, thrown up the skirt)
  base = base.mul(mix(float(1), mix(float(0.42), float(1), smoothstep(0.35, 1.25, y)), step(0, u)));
  // the name, the lamps
  const face = kind === 'cablecar' ? body.mul(step(0, u)).mul(step(u, corner)) : nose, sg = vec2(x.div(K.sign[0] * 2).add(0.5), float(K.sign[1]).sub(y).div(K.sign[2] * 2).add(0.5)), inS = step(0, sg.x).mul(step(sg.x, 1)).mul(step(0, sg.y)).mul(step(sg.y, 1)).mul(face);
  plate = inS; const word = texture(namesTexture(), vec2(clamp(sg.x, 0.002, 0.998), name.add(clamp(sg.y, 0.03, 0.97)).div(NAMES.length))).r;
  const H = kind === 'cablecar' ? [0, 1.3, 0.1] : tram ? [0, 1.2, 0.13] : [0.93, 1.02, 0.095], ahead = step(l - K.R - 0.5, z), behind = step(z, -(l - K.R - 0.5)), headAt = kind === 'cablecar' ? body : nose, tailAt = kind === 'cablecar' ? body : tail;
  const head = lampAt(...H).mul(headAt).mul(ahead), ring = lampAt(H[0], H[1], H[2] + 0.045).mul(headAt).mul(ahead).mul(float(1).sub(head)), second = train ? lampAt(0.7, 1.02, 0.06).mul(nose) : float(0);
  const rear = (train ? fill(rect(vec2(abs(x), y), 0.94, 1.06, 0.07, 0.13, 0.03)) : lampAt(tram ? 0.84 : 0.8, tram ? 1.14 : 1.3, tram ? 0.075 : 0.06)).mul(tailAt).mul(behind);
  // the room behind the glass: one ray, the box it ends on, what it passes on the way
  const see = (soft0) => {
    const w = positionWorld.sub(cameraPosition), w1 = vec3(w.x.mul(pose.x).sub(w.z.mul(pose.y)), w.y, w.x.mul(pose.y).add(w.z.mul(pose.x))), d = vec3(w1.x, w1.y.add(w1.z.mul(pose.z)), w1.z.sub(w1.y.mul(pose.z))).normalize().toVar();
    const nz = (q) => select(abs(q).lessThan(0.0004), float(0.0004), q); d.assign(vec3(nz(d.x), nz(d.y), nz(d.z)));
    const o = vec3(clamp(p.x, -X, X), clamp(p.y, Y0, Y1), clamp(p.z, -Z, Z)).toVar(), tx = sign(d.x).mul(X).sub(o.x).div(d.x), ty = mix(float(Y0), float(Y1), step(0, d.y)).sub(o.y).div(d.y), tz = sign(d.z).mul(Z).sub(o.z).div(d.z), t = max(min(tx, min(ty, tz)), 0).toVar(), h = o.add(d.mul(t)).toVar();
    const c = vec3(0).toVar(), seed = pose.w, soft = soft0.mul(1.6).add(0.01).toVar();
    If(ty.lessThanEqual(t.add(0.0001)), () => {
      const tube = float(1).sub(smoothstep(0.05, soft.add(0.06), abs(abs(h.x).sub(X * 0.46)))).mul(smoothstep(0.03, 0.06, fract(h.z.div(1.55)))), grain = float(1).sub(smoothstep(0.0, 0.5, abs(h.x)).mul(0.5));
      c.assign(select(d.y.greaterThan(0), vec3(0.42, 0.37, 0.28).add(vec3(2.5, 2.2, 1.65).mul(tube)), vec3(0.055, 0.045, 0.04).mul(grain.add(0.6))));
    }).ElseIf(tx.lessThanEqual(t.add(0.0001)), () => {
      const P = train ? 1.88 : kind === 'cablecar' ? 0.595 : 0.92, q = fract(h.z.div(P).add(train ? 0 : 0.5)).sub(0.5).mul(P), pane = float(1).sub(smoothstep(soft.negate(), soft, rect(vec2(q, h.y), 0, train ? 2.23 : 2.1, P * 0.43, train ? 0.48 : 0.36, 0.06)));
      const card = step(2.52, h.y).mul(step(h.y, 2.8)).mul(step(0.06, fract(h.z.div(0.62)))), n = floor(h.z.div(0.62)).add(seed.mul(40)), ad = mix(vec3(0.34, 0.31, 0.26), vec3(h1(n), h1(n.add(4)), h1(n.add(9))).mul(0.1).add(0.05), step(0.5, h1(n.add(2))));
      c.assign(mix(vec3(0.40, 0.35, 0.27).mul(smoothstep(Y0 - 0.4, Y0 + 1.9, h.y).mul(0.7).add(0.3)), vec3(0.012, 0.014, 0.026), pane)); c.assign(mix(c, ad, card));
    }).Else(() => { c.assign(mix(vec3(0.34, 0.30, 0.24), vec3(0.02, 0.022, 0.03), float(1).sub(smoothstep(soft.negate(), soft, rect(h.xy, 0, 2.1, 0.5, 0.36, 0.08))))); });
    // (three rows on the way, far to near: the seats by either wall and the aisle between, each a card along the car)
    // (a card seen along its edge is none: from the nose or the tail it is the ones across the car that show)
    const dirX = sign(d.x), dirZ = sign(d.z), broad = smoothstep(0.16, 0.42, abs(d.x)).toVar();
    If(broad.lessThan(0.999), () => {
      for (const k of [3, 2, 1]) {
        const zp = dirZ.mul(k * 1.15 - 0.45).add(o.z), tp = zp.sub(o.z).div(d.z), q = o.add(d.mul(tp)), on = step(0.02, tp).mul(step(tp, t)).mul(float(1).sub(broad)), i = floor(q.x.div(0.62).add(0.5)), c0 = q.x.sub(i.mul(0.62)), id = i.mul(4.1).add(k * 7.3).add(seed.mul(71)).add(dirZ.mul(2.7)), up = float(1).sub(min(abs(i), 1)), top = mix(float(Y0 + 1.22), float(Y0 + 1.58), up).add(h1(id.add(1.1)).mul(0.1)), there = step(mix(float(0.35), float(0.55), up), h1(id));
        const torso = float(1).sub(smoothstep(soft.negate(), soft, rect(vec2(c0, q.y.sub(top)), 0, -0.62, 0.215, 0.44, 0.17))), skull = float(1).sub(smoothstep(soft.negate(), soft, length(vec2(c0, q.y.sub(top)).div(vec2(0.86, 1.12))).sub(0.112))), lit = smoothstep(Y0 + 0.3, Y0 + 1.6, q.y).mul(1.0).add(0.25);
        c.assign(mix(c, cloth(id).mul(lit).mul(1.5), torso.mul(there).mul(on))); c.assign(mix(c, mix(skin(id), vec3(0.02, 0.014, 0.012), step(0.03, q.y.sub(top))).mul(1.5), skull.mul(there).mul(on)));
      }
    });
    for (const k of [1, 0, -1]) {
      const xp = dirX.mul(k * X * 0.6), tp = xp.sub(o.x).div(d.x), q = o.add(d.mul(tp)), on = step(0.02, tp).mul(step(tp, t)).mul(step(abs(q.z), Z - 0.5)).mul(broad);
      if (k) {
        const P = 0.84, i = floor(q.z.div(P)), c0 = q.z.sub(i.add(0.5).mul(P)), id = i.mul(3.7).add(seed.mul(91)).add(xp.mul(5)), there = step(0.4, h1(id)), tall = h1(id.add(1.3)).mul(0.1);
        const seat = max(float(1).sub(smoothstep(soft.negate(), soft, rect(vec2(c0, q.y), -0.27, Y0 + 0.72, 0.05, 0.4, 0.04))), float(1).sub(smoothstep(soft.negate(), soft, rect(vec2(c0, q.y), -0.04, Y0 + 0.42, 0.25, 0.07, 0.04))));
        const torso = float(1).sub(smoothstep(soft.negate(), soft, rect(vec2(c0.sub(q.y.sub(Y0 + 0.75).mul(-0.12)), q.y), -0.1, Y0 + 0.78, 0.15, 0.35, 0.13))), skull = float(1).sub(smoothstep(soft.negate(), soft, length(vec2(c0.add(0.1), q.y.sub(tall).sub(Y0 + 1.27)).div(vec2(0.9, 1.1))).sub(0.115)));
        const lit = smoothstep(Y0 + 0.3, Y0 + 1.35, q.y).mul(1.1).add(0.25); c.assign(mix(c, vec3(0.028, 0.05, 0.045).mul(lit).mul(1.2), seat.mul(on))); c.assign(mix(c, cloth(id).mul(lit).mul(1.5), torso.mul(there).mul(on))); c.assign(mix(c, mix(skin(id), vec3(0.02, 0.014, 0.012), step(0.02, q.y.sub(tall).sub(Y0 + 1.29).sub(c0.add(0.1).mul(0.6)))).mul(1.5), skull.mul(there).mul(on)));
      } else {
        const P = 1.06, i = floor(q.z.div(P)), c0 = q.z.sub(i.add(0.5).mul(P)).add(h1(i.add(seed.mul(57))).sub(0.5).mul(0.4)), id = i.mul(5.3).add(seed.mul(37)), there = step(0.62, h1(id.add(2.2))), tall = h1(id.add(6.1)).mul(0.14).sub(0.04);
        const pole = float(1).sub(smoothstep(0.016, soft.add(0.016), abs(fract(q.z.div(2.4)).sub(0.5).mul(2.4)))).mul(clamp(float(0.04).div(soft), 0.2, 1)), torso = float(1).sub(smoothstep(soft.negate(), soft, rect(vec2(c0, q.y), 0, Y0 + 1.0, 0.2, 0.48, 0.16))), skull = float(1).sub(smoothstep(soft.negate(), soft, length(vec2(c0, q.y.sub(tall).sub(Y0 + 1.62)).div(vec2(0.88, 1.1))).sub(0.118))), arm = float(1).sub(smoothstep(soft.negate(), soft, rect(vec2(c0.sub(q.y.sub(Y0 + 1.4).mul(0.22)), q.y), 0.17, Y0 + 1.68, 0.045, 0.32, 0.04)));
        const lit = smoothstep(Y0 + 0.2, Y0 + 1.6, q.y).mul(1.1).add(0.2), man = max(torso, arm); c.assign(mix(c, vec3(0.5, 0.46, 0.4), pole.mul(on))); c.assign(mix(c, cloth(id).mul(lit).mul(1.5), man.mul(there).mul(on))); c.assign(mix(c, mix(skin(id), vec3(0.02, 0.014, 0.012), step(0.03, q.y.sub(tall).sub(Y0 + 1.64))).mul(1.5), skull.mul(there).mul(on)));
      }
    }
    // (far off a pane is a pixel: the room's own mean, so that nothing in it crawls)
    return mix(c, vec3(0.36, 0.31, 0.23), smoothstep(0.07, 0.3, soft0)).mul(vec3(0.94, 1, 0.97));
  };
  const G = window.NYC.cityUniforms.uInteriorGlow, night = smoothstep(0.4, 1.1, G), room = Fn(() => { const r = vec3(0).toVar(), g = glass.toVar(), soft = aa.toVar(); If(g.greaterThan(0.002), () => { r.assign(see(soft)); }); return r; })();
  const board = kind === 'cablecar' ? vec3(0.95, 0.72, 0.32).mul(word).mul(0.55) : tram ? vec3(1.0, 0.93, 0.76).mul(word).mul(1.1) : vec3(1.0, 0.47, 0.06).mul(word).mul(mix(smoothstep(0.1, 0.3, fract(x.mul(64))).mul(smoothstep(0.1, 0.3, fract(y.mul(64)))), float(0.6), smoothstep(0.004, 0.012, aa))).mul(2.6);
  hot = vec3(1.0, 0.93, 0.8).mul(head.mul(mix(float(0.5), float(2.6), night)).add(second.mul(mix(float(0.2), float(1.4), night)))).add(vec3(1.0, 0.05, 0.02).mul(rear).mul(mix(float(0.25), float(2.4), night)));
  const bulbs = is(ROLE.bulb).mul(float(1).sub(smoothstep(0.02, aa.add(0.035), abs(fract(z.div(0.3)).sub(0.5).mul(0.3))))).mul(mix(float(0.1), float(3.4), night)), pane = glass.mul(float(1).sub(plate));
  mat.colorNode = mix(mix(mix(base, vec3(0.6), ring), vec3(0.008, 0.01, 0.012), glass), vec3(0.01), plate).mul(float(1).sub(head));
  mat.roughnessNode = mix(mix(rough, float(0.09), ring), float(0.07), glass); mat.metalnessNode = mix(mix(metal, float(1), ring), float(0), glass);
  mat.emissiveNode = room.mul(pane).mul(mix(float(0.16), float(0.92), night)).add(board.mul(plate)).add(hot).add(vec3(1.0, 0.72, 0.38).mul(bulbs));
  mats[kind] = mat; return mat;
}

// ---------------------------------------------------------------- each car's own: its paint, its way, its name
const FAR = 1500, S = { drawn: 0, of: 0 };
function dress(mesh, list, kind) {
  const geo = mesh.geometry, n = list.length, dyn = (k, size) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); q.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, q); return q; };
  const A0 = geo.attributes.liveryA.array.slice(), B0 = geo.attributes.liveryB.array.slice(), A = dyn('liveryA', 4), B = dyn('liveryB', 3), P = dyn('pose', 4), own = new Map(list.map((v, i) => [v, { i, seed: ((i * 0.754877) % 1), route: nameOf(v.run) }])), all = [A, B, P]; S.of += n; let was = 0;
  return {
    keep(v) { const c = window.__NYC_APP?.cameraSystem?.camera?.position; return !c || (Math.abs(v.x - c.x) < FAR && Math.abs(v.z - c.z) < FAR); },
    write(i, v) { const o = own.get(v), j = o.i * 3, k = i * 3, m = i * 4; for (let q = 0; q < 3; q++) { A.array[m + q] = A0[j + q]; B.array[k + q] = B0[j + q]; } A.array[m + 3] = o.route; P.array[m] = Math.cos(v.yaw); P.array[m + 1] = Math.sin(v.yaw); P.array[m + 2] = Math.max(-0.4, Math.min(0.4, v.pitch)); P.array[m + 3] = o.seed; },
    done(count) { S.drawn += count - was; was = count; for (const q of all) q.needsUpdate = true; },
  };
}
// what they light: the tubes' spill along both sides, the headlamp's throw, and the dark they stand on
function light(vehicles) {
  const D = window.NYC.StreetLight; if (!D?.wanted?.()) return;
  D.add('rail', (put, win) => {
    for (const v of vehicles) {
      const L = v.K.len; if (v.x < win.x0 - 24 || v.x > win.x1 + 24 || v.z < win.z0 - 24 || v.z > win.z1 + 24) continue;
      const s = Math.sin(v.yaw), c = Math.cos(v.yaw), n = Math.max(1, Math.round(L / 3.6)), cable = L < 10; put({ x: v.x, z: v.z, kind: 2, hx: 1.9, hz: L / 2 + 0.7, a: v.yaw, dark: 0.8 });
      for (let i = 0; i < n; i++) { const d = ((i + 0.5) / n - 0.5) * (L - 1.2); put({ x: v.x + s * d, z: v.z + c * d, kind: 0, hx: 6.4, h: 2.3, r: cable ? 2.1 : 1.8, g: cable ? 1.4 : 1.42, b: cable ? 0.7 : 0.92 }); }
      const f = L / 2 + 8.5; put({ x: v.x + s * f, z: v.z + c * f, kind: 3, hx: 3.4, hz: 9, a: v.yaw, r: 1.9, g: 1.75, b: 1.45 });
    }
  });
}
const stats = () => ({ wanted: wanted(), ...S });

window.NYC.StreetRail = { wanted, geometry, material, dress, light, stats, hull, plan, nameOf, CAR };
})();
