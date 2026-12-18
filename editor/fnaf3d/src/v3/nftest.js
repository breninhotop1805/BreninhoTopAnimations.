import * as THREE from 'three';
import { V } from '../v2/common.js';
export async function build(ctx) {
  const { L } = ctx; const SH = [];
  const views = [[V(0.2, 1.4, -2.0), V(0.25, 1.2, -6.1)], [V(0.25, 1.6, -8.5), V(0.25, 1.0, -5)], [V(-2.5, 2.6, 1.6), V(0.3, 0.8, -4)], [V(-5, 1.6, 1.0), V(-5, 1.3, -10)], [V(0, 1.6, -9), V(0, 1.2, -12.5)], [V(5, 1.5, 1.2), V(5, 1.5, -12)]];
  views.forEach(([p, l], i) => SH.push({ name: 'v' + i, a: i, b: i + 1, vis: [], noMove: 1, fn: t => ({ pos: p, tgt: l, fov: 60, ap: 0,
    light: () => { L.hemi.intensity = 1.2; L.hemi.color.set(0xffffff); L.pt(0, V(0, 2.6, -2), 6, 0xffffff, 12); L.pt(1, V(0, 2.6, -9), 6, 0xffffff, 12); L.pt(2, V(-5, 2.6, -6), 6, 0xffffff, 14); L.pt(3, V(5, 2.6, -6), 6, 0xffffff, 14); } }) }));
  return SH;
}
