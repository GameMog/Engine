// Mog City: people on one sidewalk see each other (17 Dec). Everybody kept to their own line before, and went straight through whoever was on it.
// Two who come towards each other on one line each take half a step to their own right; one who catches up with somebody slower goes round them, or falls in
// behind where there is no room. Only where a story's people walk the new way (NYC.gaitNew: storyrun/pack.js); wagmi/street/crowd.js asks every frame.
// A person p here: a (m along the side), o (m in from the curb line), dir (+1/-1 along it), v (m/s), state ('walk', 'idle', 'flee').
export const APART = 0.68, AHEAD = 2.6; // (m: shoulder to shoulder, and how far ahead they look)

// who walks or stands along which side of which block, this frame: Map(block -> [side -> people])
export function sortSides(people, by = new Map()) {
  by.clear();
  for (const p of people) {
    if (!p.placed || p.body || !p.b || (p.state !== 'walk' && p.state !== 'idle' && p.state !== 'flee')) continue;
    let m = by.get(p.b); if (!m) by.set(p.b, (m = [])); (m[p.k] ||= []).push(p);
  }
  return by;
}

// the pace p can keep (m/s); sets where across the walk they go (p.oT) and for how long they hold to it (p.clearT). others: everybody on the same side of the block,
// lo..hi: the walk's width there (m in), sp: the pace they would like, curb: which way across is their own right (+1: up in o, -1: down)
export function giveWay(p, others, lo, hi, sp, curb) {
  if (!others || others.length < 2) return sp;
  let near = AHEAD, who = null, beside = null, bd = 9;
  for (const q of others) {
    if (q === p) continue; const da = (q.a - p.a) * p.dir, go = Math.abs(q.o - p.o); if (da > AHEAD || da < -0.65 || go > APART + 0.5) continue;
    // (next to each other to the centimetre: the one of the two with the higher number is the one behind)
    if ((da > 0.02 || (da > -0.02 && (p.i || 0) > (q.i || 0))) && da < near && go < APART) { near = Math.max(0, da); who = q; } else if (da <= 0.65 && go < bd) { bd = go; beside = q; }
  }
  // (somebody right beside them: not back over into them until they are past)
  if (beside && beside !== who) { const s = Math.sign(p.o - beside.o) || curb, edge = beside.o + s * APART; if ((p.oT - edge) * s < 0) { p.oT = s > 0 ? Math.max(p.o, Math.min(edge, hi + 0.3)) : Math.min(p.o, Math.max(edge, lo - 0.3)); p.clearT = Math.max(p.clearT || 0, 0.25); } }
  if (!who) return sp;
  const gap = p.o - who.o, idle = who.state === 'idle', oncoming = !idle && who.dir !== p.dir, away = Math.abs(gap) < 0.12 ? curb : Math.sign(gap), room = (side) => { const o = who.o + side * APART; return o >= lo - 0.3 && o <= hi + 0.3; };
  if (oncoming) { p.oT = Math.min(hi + 0.3, Math.max(lo - 0.3, p.o + away * (APART - Math.abs(gap)) * 0.75)); p.clearT = 0.6; return near < 0.7 ? sp * 0.7 : sp; }
  const side = room(away) ? away : room(-away) ? -away : 0;
  if (side && (near < 0.7 || sp > (idle ? 0 : who.v) + 0.04)) { p.oT = who.o + side * APART; p.clearT = 0.7; }
  // (behind them: at their pace, and dropping back where they are on their heels)
  return near < 0.95 ? Math.min(sp, idle ? (side ? sp * 0.6 : 0.15) : Math.max(0.2, who.v * (near < 0.6 ? 0.7 : 0.96))) : sp;
}
