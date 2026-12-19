// teste de mocap: cada clipe nos dois humanos, lado a lado (quarto de dia)
import * as THREE from 'three';
import { V } from '../v2/common.js';
import { loadMocap, mocap } from '../mocap.js';
import { life } from '../anim.js';
export const CLIPS = (new URLSearchParams(location.search).get('clips') || '79_72,79_73,77_29,82_11,79_70,111_16,113_08,82_05,120_15,91_39').split(',');
export async function build(ctx) {
  const { L, C } = ctx; const SH = []; const MO = await loadMocap(CLIPS); window.MO = MO;
  CLIPS.forEach((k, i) => SH.push({ name: k, a: i * 4, b: i * 4 + 4, vis: [], noMove: 1, fn: t => {
    const tc = (t - i * 4) * (MO[k].dur / 4);
    const who = (new URLSearchParams(location.search).get('who') || 'mafton,cchild').split(',');
    for (const n of Object.keys(C)) C[n].root.visible = who.includes(n);
    const sq = new URLSearchParams(location.search).get('st'); const st = {}; if (sq) sq.split(';').forEach(kv => { const [a, b] = kv.split(':'); st[a] = +b; });
    if (st.curl !== undefined) st.hands = { L: { curl: st.curl }, R: { curl: st.curl } };
    who.forEach((n, j) => { mocap(C[n], MO[k], Math.min(tc, MO[k].dur), { pos: V(-1.5 + 3 * j / Math.max(1, who.length - 1), 0, -4.2), yaw: 0, inPlace: true }); if (sq !== null) life(C[n], t, st); });
    const cq = (new URLSearchParams(location.search).get('cam') || '').split(',').map(Number);
    const fq = new URLSearchParams(location.search).get('face');   // face=dist,ang,dy,fov : camera segue a cabeca do 1o personagem
    if (fq) { const [d, an, dy, fv] = fq.split(',').map(Number); const c0 = C[who[0]]; const h = c0.wp('bip_head').add(V(0, dy, 0));
      const fw = V(0, 0, 1).applyQuaternion(c0.root.quaternion).applyAxisAngle(V(0, 1, 0), an);
      return { pos: h.clone().addScaledVector(fw, d), tgt: h, fov: fv, ap: 0, light: () => { L.hemi.intensity = 1.0; L.hemi.color.set(0xffffff); L.pt(0, h.clone().add(V(0.6, 0.6, 1.2)), 6, 0xffffff, 6); } }; }
    if (cq.length === 7) return { pos: V(cq[0], cq[1], cq[2]), tgt: V(cq[3], cq[4], cq[5]), fov: cq[6], ap: 0, light: () => { L.hemi.intensity = 1.2; L.hemi.color.set(0xffffff); L.pt(0, V(0, 2.6, -1), 8, 0xffffff, 12); } };
    return { pos: V(0, 1.2, 0.2), tgt: V(0, 0.9, -3.6), fov: 70, ap: 0,
      light: () => { L.hemi.intensity = 1.2; L.hemi.color.set(0xffffff); L.pt(0, V(0, 2.6, -1), 8, 0xffffff, 12); } }; } }));
  return SH;
}
