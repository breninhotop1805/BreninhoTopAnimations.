// teste de clipes oficiais: ?who=nbonnie&clip=Walk_Fast&mode=inPlace&dur=4&cam=dist,ang,h,fov
import { V } from '../v2/common.js';
import { clipper } from './nfkit.js';
export async function build(ctx) {
  const { L, C } = ctx; const q = new URLSearchParams(location.search); const who = q.get('who') || 'nbonnie', c = C[who];
  const clip = q.get('clip') || 'Idle', mode = q.get('mode') || 'inPlace', D = +(q.get('dur') || 4), sp = +(q.get('speed') || 1), t0 = +(q.get('t0') || 0);
  const [dist, ang, hh, fov] = (q.get('cam') || '4.2,0.6,1.3,45').split(',').map(Number);
  for (const n of Object.keys(C)) C[n].root.visible = n === who;
  const K = clipper(c); const P = V(5.0, 0, -9.0);
  return [{ name: 'c', a: 0, b: D, vis: [who], noMove: 1, fn: t => {
    K.pose(clip, t0 + t * sp, { pos: P, yaw: 0, mode, ground: q.has('ground') });
    const tg = P.clone().add(V(0, hh, 0));
    return { pos: tg.clone().add(V(Math.sin(ang) * dist, 0.2, Math.cos(ang) * dist)), tgt: tg, fov, ap: 0,
      light: () => { L.hemi.intensity = 1.1; L.hemi.color.set(0xffffff); L.pt(0, V(5, 2.7, -7), 8, 0xffffff, 14); L.pt(1, V(5, 2.7, -11), 6, 0xffffff, 14); } }; } }];
}
