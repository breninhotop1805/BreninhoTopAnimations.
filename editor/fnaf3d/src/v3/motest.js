// teste de mocap: cada clipe nos dois humanos, lado a lado (quarto de dia)
import * as THREE from 'three';
import { V } from '../v2/common.js';
import { loadMocap, mocap } from '../mocap.js';
export const CLIPS = (new URLSearchParams(location.search).get('clips') || '79_72,79_73,77_29,82_11,79_70,111_16,113_08,82_05,120_15,91_39').split(',');
export async function build(ctx) {
  const { L, C } = ctx; const SH = []; const MO = await loadMocap(CLIPS); window.MO = MO;
  CLIPS.forEach((k, i) => SH.push({ name: k, a: i * 4, b: i * 4 + 4, vis: [], noMove: 1, fn: t => {
    const tc = (t - i * 4) * (MO[k].dur / 4);
    const who = (new URLSearchParams(location.search).get('who') || 'mafton,cchild').split(',');
    for (const n of Object.keys(C)) C[n].root.visible = who.includes(n);
    who.forEach((n, j) => mocap(C[n], MO[k], Math.min(tc, MO[k].dur), { pos: V(-1.5 + 3 * j / Math.max(1, who.length - 1), 0, -4.2), yaw: 0, inPlace: true }));
    return { pos: V(0, 1.2, 0.2), tgt: V(0, 0.9, -3.6), fov: 70, ap: 0,
      light: () => { L.hemi.intensity = 1.2; L.hemi.color.set(0xffffff); L.pt(0, V(0, 2.6, -1), 8, 0xffffff, 12); } }; } }));
  return SH;
}
