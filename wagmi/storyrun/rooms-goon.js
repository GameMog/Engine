// Mog City story runner: THE GOON ALLEY (Goonstown, the Mayor cut, the owner 16 Dec: "let's get him early meeting Det. Doug &
// City offiical in a back alley meeting planning setup for Hotel Guy"). rooms.js's alley, shut up and lit by what hangs on
// its walls: magenta tube on one side, teal on the other, both on the wet ground; the stair door behind a steel shutter; the
// black Kastell across it, nose to the right, its hood the Mayor's seat (marks.hood), steam out of the grate.
import * as THREE from 'three/webgpu';

const tube = (K, col, k = 6) => K.std({ color: col, emissive: col, emissiveIntensity: k, roughness: 0.4 });
function neonWord(words, col, { w = 1024, h = 320, sub = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#07040A'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle';
  let px = h * (sub ? 0.46 : 0.6); x.font = `italic 800 ${px}px Georgia, serif`; while (x.measureText(words).width > w * 0.86) { px -= 4; x.font = `italic 800 ${px}px Georgia, serif`; }
  x.strokeStyle = x.fillStyle = x.shadowColor = col; x.lineWidth = 7; for (const b of [40, 18]) { x.shadowBlur = b; x.strokeRect(20, 20, w - 40, h - 40); x.fillText(words, w / 2, h * (sub ? 0.42 : 0.52)); }
  x.shadowBlur = 4; x.fillStyle = 'rgba(255,245,252,.75)'; x.fillText(words, w / 2, h * (sub ? 0.42 : 0.52)); if (sub) { x.fillStyle = x.shadowColor = col; x.shadowBlur = 14; x.font = `700 ${h * 0.13}px Georgia, serif`; x.fillText(sub, w / 2, h * 0.78); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function goonAlley(K, def, alley) {
  const base = alley(K, def), PINK = '#FF2BD6', TEAL = '#21E6E0';
  const sign = (map, w, h, x, y, z, ry = 0, k = 2.6) => K.plane(w, h, K.std({ map, emissiveMap: map, emissive: '#FFFFFF', emissiveIntensity: k, roughness: 0.6 }), x, y, z, { ry });
  // the stair door shut behind its shutter, a bulb gone out over it
  { const sh = K.std({ color: '#1B1B20', roughness: 0.42, metalness: 0.75 }); K.box(1.36, 2.34, 0.05, sh, 0.6, 0, -2.98); for (let i = 0; i < 15; i++) K.box(1.34, 0.02, 0.03, sh, 0.6, 0.1 + i * 0.15, -2.94, { shadow: false }); }
  // magenta: over the shutter, and down the corner
  sign(neonWord('Goonstown', PINK, { sub: 'NO EXIT' }), 3.5, 1.1, 0.75, 3.55, -3.1);
  for (const [w, h, x, y] of [[3.7, 0.045, 0.75, 4.18], [3.7, 0.045, 0.75, 2.92]]) K.box(w, h, 0.05, tube(K, PINK), x, y, -3.06, { shadow: false });
  K.box(0.05, 4.6, 0.05, tube(K, PINK, 5), -3.9, 0.4, -3.06, { shadow: false });
  // teal: on the left wall, facing across, and a bar of it low behind the bins
  sign(neonWord('Nine Ramen', TEAL, { sub: 'KITCHEN DOOR' }), 2.9, 0.95, -4.12, 3.0, 1.9, Math.PI / 2);
  K.box(0.05, 0.05, 3.2, tube(K, TEAL, 5), -4.1, 2.4, 1.9, { shadow: false }); K.box(0.05, 3.2, 0.05, tube(K, TEAL, 5), 3.55, 0.3, -3.06, { shadow: false });
  // (their light on the wet ground: long soft pools)
  const pool = (col, x, z, w, d, k) => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), g = q.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = '#000'; q.fillRect(0, 0, 128, 128); q.fillStyle = g; q.fillRect(0, 0, 128, 128);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(col).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.012, z); p.renderOrder = 2; K.group.add(p); };
  pool(PINK, 0.9, -1.2, 5.4, 3.4, 0.3); pool(TEAL, -2.6, 2.2, 4.2, 4.6, 0.22); pool(PINK, 2.6, 1.2, 3.0, 4.2, 0.12);
  // (the street end shut off too: brick and one more sign, so nobody's close is in front of a lit shop window)
  { const b2 = K.scan('brick', { tint: '#8C7A74', rough: 0.9, nscale: 1.3 }); K.box(18, 9, 0.2, b2, 1.5, 0, 5.4); K.box(0.2, 9, 14, b2, 5.6, 0, 1.5);
    sign(neonWord('Bail Bonds', PINK, { sub: 'CHAT DECIDES' }), 2.8, 0.92, 3.5, 3.0, 5.27, Math.PI); K.box(0.05, 3.4, 0.05, tube(K, TEAL, 5), 5.45, 0.5, 3.4, { shadow: false }); }
  // the Kastell, its paint taking both colours
  K.pending.push((async () => {
    try { const H = await import('./vehicles/hotel-cars.js'); await H.preloadHotelCars(['kastell']); const hc = H.buildHotelCar(THREE, 'kastell'); if (!hc) return; const g = new THREE.Group(); g.add(hc.group); g.position.set(-2.0, 0, -1.35); g.rotation.y = Math.PI / 2; g.name = 'goon-kastell';
      g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; for (const m of [].concat(o.material)) if (m && m.envMapIntensity != null) m.envMapIntensity = 1.6; } }); K.group.add(g); } catch (e) { console.warn('[goon-alley] kastell', e); }
  })());
  K.blob(-2.0, -1.35, 5.2, 2.4, 0.75);
  return { ...base, sky: '#0B0718',
    light: { sun: { from: [6, 10, 8], to: [0, 0, -1], ext: 8, k: 0.28, color: '#9A7BFF' }, hemi: 0.34, hemiK: 0.8, sky: '#4A2F86', ground: '#3A1430', rects: 0,
      points: [{ at: [0.8, 3.1, -2.4], k: 15, color: PINK, dist: 9 }, { at: [-3.5, 2.7, 1.9], k: 13, color: TEAL, dist: 9 }, { at: [3.3, 1.7, -2.5], k: 6, color: TEAL, dist: 6 }, { at: [3.6, 2.7, 4.3], k: 9, color: PINK, dist: 6 }],
      spots: [{ at: [4.3, 3.9, 3.6], to: [0.6, 0.6, -1.0], k: 46, color: '#E9D8FF', angle: 0.75, pen: 0.8, dist: 22, shadow: true }] },
    key: 2.0, rim: 2.0, env: 0.2, marks: { ...base.marks, hood: [0.12, 1.12, -1.35] } };
}
