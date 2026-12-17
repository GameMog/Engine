// Mog City: a line's own face (17 Dec, the owner: "voice to face"). What the lips, the jaw, the cheeks, the brows and the lids do
// through each recorded line, worked out ahead of time from the recording itself and put on the face shapes the head of whoever says
// it carries (docs/FACE-CONTRACT.md), 30 times a second. face.js plays it at the recording's own time; a line that has none keeps its
// letters and its loudness, as before.
// One file beside a world holds all of them (world.faces). It is a .glb, so it travels as the world's bodies do: a glTF with no scene
// whose one buffer is, gzipped: u32 the head's length; the head, JSON { fps, step, zero, names, lines: { <key>: [at, frames, [names' numbers]] } };
// then the weights, a byte each (steps of `step` over the byte that is 0, `zero`: a brow may be drawn under its rest), shape by shape, each less
// the one before it.
//   loadFaceClips(url) -> Promise<{ size, get(id) }>    id: the line's in the voices (radio/voices.js: 'pack:' + speaker|words)
//   get(id) -> { secs, names, at(t, out) } | null       at: the weights t seconds into the recording, by name, written over out
// No three.js, no page (readFaceClips(bytes), the buffer unzipped, is the tests' door).
import { fetchRetry } from './net.js';

export const lineKey = (id) => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(String(id).replace(/^pack:/, ''))) h = Math.imul(h ^ b, 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };

export function readFaceClips(u8) {
  const n = new DataView(u8.buffer, u8.byteOffset, u8.byteLength).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + n))), data = u8.subarray(4 + n), made = new Map();
  const open = ([from, frames, ch]) => {
    const w = new Uint8Array(frames * ch.length), names = ch.map((i) => H.names[i]);
    for (let k = 0, p = 0; k < ch.length; k++) for (let i = 0, v = 0; i < frames; i++, p++) w[p] = v = (v + data[from + p]) & 255;
    return { secs: (frames - 1) / H.fps, names, at(t, out = {}) {
      const x = Math.min(frames - 1, Math.max(0, t * H.fps)), i = Math.floor(x), j = Math.min(frames - 1, i + 1), f = x - i;
      for (const k in out) out[k] = 0;
      for (let k = 0, p = 0; k < names.length; k++, p += frames) out[names[k]] = (w[p + i] + (w[p + j] - w[p + i]) * f - H.zero) * H.step;
      return out; } };
  };
  return { size: Object.keys(H.lines).length, get(id) { let c = made.get(id); if (c === undefined) { const l = H.lines[lineKey(id)]; if (made.size > 200) made.clear(); made.set(id, (c = l ? open(l) : null)); } return c; } };
}
export async function loadFaceClips(url) {
  const r = await fetchRetry(url, { priority: 'low' }); if (!r.ok) throw new Error(`${r.status} ${url}`);
  const b = await r.arrayBuffer(), n = new DataView(b).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n)));
  const z = new Blob([new Uint8Array(b, 28 + n, J.buffers[0].byteLength)]).stream().pipeThrough(new DecompressionStream('gzip'));
  return readFaceClips(new Uint8Array(await new Response(z).arrayBuffer()));
}
