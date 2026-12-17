// Video 7 — FLASHBACK no Bonnie Bowl ACESO (bowling.glb, escala 0,5; preset 'sbbo'): cor quente, um pouco lavada, grao.
// Plano 'costas' (39,73–43,23 "Ou seja, o Monty realmente destruiu ele pelas costas"): o Bonnie de costas, olhando as pistas;
// o Monty surge atras dele ("Monty" 40,45), ergue a garra e GOLPEIA ("destruiu" 41,33) — faiscas, flash, tremor; o Bonnie
// dobra os joelhos e tomba de cara na pista; o Monty fica de pe sobre ele.
import * as THREE from 'three';
import { clamp, smooth } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { V, chest } from '../v2/common.js';
import { path, limbIK, rl, toLocal } from './cam5.js';
import { armTrack, geo } from './sbat.js';
import { sparks, puffs, floorAt } from './sbkit.js';

const sm = (t, a, b) => smooth(rl(t, a, b));

export async function build(ctx) {
  const { C, L, scene, map } = ctx; C.monty.maxDown = 0.05;
  const { gbonnie: B, monty: M } = C;
  const LY = floorAt(map, -18, -3.1, 3);
  const spk = sparks(scene, 110, 0xffd890), spk2 = sparks(scene, 60, 0x9affc0);
  const smoke = puffs(scene, 24, 0x9a8a80);
  ctx.extraReset = () => { spk.off(); spk2.off(); smoke.off(); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);
  const BP = V(-18.2, LY, -3.1);                       // Bonnie de costas pra camera/Monty, olhando os pinos (-x)
  const WM = planWalk(M, { p0: V(-14.6, LY, 0.4), p1: V(-16.85, LY, -2.15), t0: 39.45, t1: 40.75, step: 0.62, ramp: 0.35 });
  const gM = geo(M); const Sy = gM.Sy;
  const L_ = (x, y, z) => V(gM.sxL * x, y, z), R_ = (x, y, z) => V(gM.sxR * x, y, z);
  const AR = armTrack([
    [40.7, L_(0.5, Sy - 0.8, 0.25), R_(0.5, Sy - 0.8, 0.25)],
    [41.1, L_(0.55, Sy - 0.55, 0.3), R_(0.62, Sy + 0.72, -0.18)],            // ergue a garra
    [41.4, L_(0.55, Sy - 0.62, 0.35), R_(0.05, Sy - 0.15, 0.95)],              // GOLPE (atravessa as costas dele)
    [41.75, L_(0.5, Sy - 0.7, 0.3), R_(-0.15, Sy - 0.55, 0.75)],
    [42.6, L_(0.5, Sy - 0.78, 0.25), R_(0.45, Sy - 0.7, 0.4)]]);
  const KC = [   // por tras e pela esquerda: as costas do Bonnie, o Monty chegando pela direita, pinos/cartazes acesos no fundo
    { t: 39.73, p: V(-13.2, LY + 1.55, -6.6), l: V(-18.3, LY + 1.35, -2.7), f: 46 },
    { t: 41.0, p: V(-13.6, LY + 1.5, -6.5), l: V(-17.6, LY + 1.45, -2.5), f: 48 },
    { t: 41.4, p: V(-13.8, LY + 1.5, -6.4), l: V(-17.6, LY + 1.4, -2.5), f: 46 },
    { t: 42.4, p: V(-13.9, LY + 1.85, -6.6), l: V(-17.9, LY + 0.95, -2.45), f: 50 },
    { t: 43.23, p: V(-13.5, LY + 2.05, -7.3), l: V(-17.6, LY + 1.05, -2.3), f: 52 }];
  return [{ name: 'costas', a: 39.73, b: 43.23, vis: ['gbonnie', 'monty'], seen: { gbonnie: [39.73, 43.23], monty: [40.66, 43.23] },
    fn(t) {
      const cam = path(t, KC);
      const hit = sm(t, 41.3, 41.42), buckle = sm(t, 41.45, 41.85), fall = sm(t, 41.8, 42.45) ** 1.6;
      // Bonnie: parado de costas (olha os pinos), toma o golpe (arqueia pra tras), dobra os joelhos e tomba pra frente (-x)
      pose(B, t, { pos: BP, yaw: -Math.PI / 2 + 0.08 * Math.sin(t * 0.7), look: V(-30, LY + 0.8 + 0.6 * hit, -3.1 + 0.3 * Math.sin(t * 0.6)), lookW: 0.7 * (1 - buckle),
        crouch: 0.55 * buckle, lean: -0.32 * hit * (1 - buckle) + 0.4 * buckle, headTilt: 0.25 * buckle, expr: 0, breathe: 1.2 * (1 - hit) });
      if (fall > 0) {   // tomba em torno da ponta dos pes
        const piv = BP.clone().add(V(-0.35, 0, 0)); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 1.32 * fall);
        const off = B.root.position.clone().sub(piv).applyQuaternion(q); B.root.position.copy(piv.add(off)); B.root.quaternion.premultiply(q); B.root.position.y += 0.2 * fall; B.root.updateMatrixWorld(true);
      }
      B.root.userData.hang = fall > 0.05; const step = sm(t, 42.55, 43.0);
      pose(M, t, { walk: WM, look: chest(B).add(V(0, 0.6, 0)).lerp(B.wp('bip_head').add(V(0, 1.2, 0)), sm(t, 41.6, 42.3)), lookW: 0.85, expr: 0.6 + 0.8 * hit, jaw: 0.3 * sm(t, 41.05, 41.3) * (1 - sm(t, 41.8, 42.2)),
        lean: 0.18 * sm(t, 41.2, 41.42) * (1 - sm(t, 41.8, 42.3)) + 0.1 * step, crouch: 0.08 * sm(t, 41.1, 41.3) * (1 - sm(t, 41.5, 41.9)),
        arms: cc => { const k = sm(t, 40.3, 40.7); const [tL, tR] = AR(t).map((v, i) => toLocal(cc, cc.wp(i ? 'bip_hand_R' : 'bip_hand_L')).lerp(v, k)); const g = geo(cc);
          limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', tL, V(g.sxL * 0.5, -0.5, -0.7).normalize());
          limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', tR, V(g.sxR * 0.6, -0.2, -0.7).normalize()); },
        hands: { L: { curl: 0.4 }, R: { curl: 0.2, spread: 1.4 * sm(t, 41.0, 41.2) } } });
      const back = B.wp('bip_spine').add(V(0.32, 0.15, 0.05));
      spk.set(t, 41.36, back, V(1, 0.4, 0.6), 1.5, 5.5); spk2.set(t, 41.38, back, V(0.6, 0.8, -0.4), 1.2, 3.5);
      smoke.set(t, 42.25, V(-19.6, LY + 0.1, -3.1), { r: 1.4, rise: 0.7, size: 1.2, op: 0.18, life: 1.6, mode: 'burst', dir: V(0, 0.2, 0) });
      const sh = Math.max(t > 41.36 ? Math.exp(-(t - 41.36) * 6) : 0, t > 42.3 ? 0.6 * Math.exp(-(t - 42.3) * 7) : 0);
      return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.3, dust: 0.4, shaft: 0, shake: sh > 0.02 ? V(0.03 * sh * Math.sin(t * 87), 0.024 * sh * Math.cos(t * 73), 0) : null,
        light: () => { L.hemi.intensity = 0.4; L.hemi.color.set(0xffd2a8); L.hemi.groundColor.set(0x2a1410);
          const c = BP.clone().add(V(0.8, 1.4, 0));
          L.spot(L.key, V(-14.5, LY + 5.2, 1.5), c, 40, 0xffe2bc, 0.5); L.key.distance = 16; L.key.penumbra = 0.6;
          L.spot(L.rim, V(-22, LY + 4.5, -5), c, 90, 0xff5ac8, 0.5); L.rim.distance = 16;
          L.ac(0, V(-13, LY + 3.5, -7), c, 35, 0x4ad8ff, 0.5); L.acc[0].distance = 16;
          L.pt(1, V(-12, LY + 4, 4), 20, 0xff9ad8, 20); L.pt(2, back, 12 * Math.max(0, 1 - (t - 41.36) * 4) * (t > 41.36 ? 1 : 0), 0xffd080, 4); },
        fx: g => { g.uFlash.value = 0.9 * (1 - sm(t, 39.73, 39.95)) + 0.42 * (t > 41.34 ? Math.exp(-(t - 41.34) * 10) : 0); g.uSat.value = 0.78; g.uTint.value.set(1.05, 0.98, 0.9); g.uVig.value = 0.62; g.uStatic.value = 0.06; } };
    } }];
}
