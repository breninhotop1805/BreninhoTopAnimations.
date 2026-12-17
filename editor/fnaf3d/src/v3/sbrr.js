// Video 7 — ROCKSTAR ROW (rockstar.glb, escala 0,5): corredor curvo de neon com os camarins dos Glamrocks.
// Medidas: piso y 0; no trecho reto (x -10..9) o corredor vai de z ~-16,3 (parede dos camarins) a z ~1,4 (parede interna),
// centro z ~-7,5. Porta do camarim do Monty em x -5..0 (parede funda z -25,5); letreiro MONTGOMERY GATOR na parede em x ~4..10.
// Estatua da Chica no meio do corredor em x ~15 (z <= -5,3). Camarim da Roxy em x -15, Freddy x -30, Chica x 26.
// Planos: 'corredor' (4,18–9,04: travelling no corredor vazio, cartela SB, Bonnie surge sob um foco e SOME no pisca-pisca)
// e 'culpa' (32,95–36,87: Monty "culpado" na frente do proprio letreiro; golpe de garra na lente = MATCH CUT).
import { smooth } from '../core.js';
import { pose } from '../anim.js';
import { V, chest } from '../v2/common.js';
import { path, limbIK, rl } from './cam5.js';
import { armTrack, geo, armsIK } from './sbat.js';
import { cone } from './sbkit.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const yawTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);

export async function build(ctx) {
  const { C, L, scene } = ctx; if (C.monty) C.monty.maxDown = 0.05;
  const { gbonnie: B, monty: M } = C;
  const beam = cone(scene, 0xe8e4ff, 6.2, 1.25);
  ctx.extraReset = () => { beam.off(); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);
  const SH = [];
  const corridorAmb = (k = 1) => {
    L.hemi.intensity = 0.3 * k; L.hemi.color.set(0x8a5ad8); L.hemi.groundColor.set(0x14061c);
    L.pt(4, V(14, 3.4, -6), 10 * k, 0xff3fc8, 12);     // neon rosa do teto (inicio)
    L.pt(5, V(4, 3.4, -9), 10 * k, 0x9a5bff, 12);
    L.pt(6, V(-8, 3.4, -9), 10 * k, 0x38d8ff, 12);
    L.pt(7, V(-20, 3.0, -8), 12 * k, 0xff4fc8, 14);
  };

  // ===== 2) 4,18 – 9,04 "Durante o jogo base de Security Breach, a desculpa oficial da empresa é que ele simplesmente sumiu"
  {
    const BP = V(-4.0, 0.04, -9.0);                 // na frente da porta do camarim do Monty
    const DOOR = V(-2.5, 1.8, -16);
    const gB = geo(B); const Sy = gB.Sy;
    const L_ = (x, y, z) => V(gB.sxL * x, y, z), R_ = (x, y, z) => V(gB.sxR * x, y, z);
    const AR = armTrack([
      [6.6, L_(0.45, Sy - 0.88, 0.12), R_(0.45, Sy - 0.88, 0.12)],
      [7.55, L_(0.45, Sy - 0.88, 0.12), R_(0.45, Sy - 0.88, 0.12)],
      [7.9, L_(0.45, Sy - 0.86, 0.14), R_(0.62, Sy + 0.42, 0.34)],              // levanta a mao: "tchau"
      [8.35, L_(0.45, Sy - 0.86, 0.14), R_(0.66, Sy + 0.46, 0.3)]]);
    const KC = [
      { t: 4.18, p: V(19.5, 1.75, -2.4), l: V(2, 1.8, -9.0), f: 54 },
      { t: 6.5, p: V(11.0, 1.7, -4.9), l: V(-4, 1.55, -9.5), f: 48 },
      { t: 8.56, p: V(3.4, 1.62, -7.4), l: V(-4, 1.4, -9.2), f: 40 },
      { t: 9.04, p: V(2.4, 1.6, -7.7), l: V(-4, 1.38, -9.2), f: 39 }];
    // pisca-pisca: apagoes curtos a partir de 8,3; o ultimo cobre 8,56 (some)
    const blk = t => (t > 8.30 && t < 8.36) || (t > 8.44 && t < 8.49) || (t > 8.53 && t < 8.66) ? 1 : 0;
    const spotOn = t => sm(t, 6.55, 6.62) * (t < 8.56 ? 1 : 0);
    SH.push({ name: 'corredor', a: 4.181, b: 9.04, vis: ['gbonnie'], seen: { gbonnie: [6.62, 8.5] },
      fn(t) {
        const cam = path(t, KC);
        const turn = sm(t, 6.9, 7.4);           // olhava a porta do Monty, vira pra camera
        const yaw0 = yawTo(BP, DOOR), yaw1 = yawTo(BP, cam.pos);
        const wave = sm(t, 7.6, 7.9);
        pose(B, t, { pos: BP, yaw: yaw0 + (yaw1 - yaw0) * (0.35 + 0.65 * turn), look: DOOR.clone().lerp(cam.pos, turn), lookW: 0.9,
          headTilt: 0.12 * turn - 0.08 * wave, lean: 0.03, expr: 0.2, breathe: 1.2, arms: armsIK(AR(t)),
          hands: { L: { curl: 0.6 }, R: { curl: 0.6 - 0.6 * wave, spread: 0.8 * wave } } });
        if (t >= 8.56 || t < 6.56) B.root.visible = false;   // corredor vazio durante a cartela; surge no estalo do foco
        const on = spotOn(t);
        beam.set(V(BP.x + 0.4, 4.6, BP.z + 0.2), V(BP.x, 0, BP.z), 0.08 * on * (1 - blk(t)));
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0.35, shaft: 0,
          light: () => { const k = 1 - 0.85 * blk(t); corridorAmb(k);
            L.spot(L.key, V(BP.x + 0.4, 4.6, BP.z + 0.2), V(BP.x, 1.0, BP.z), 60 * on * k, 0xf0eaff, 0.42); L.key.distance = 9; L.key.penumbra = 0.35;
            L.spot(L.rim, V(BP.x - 3, 3.2, BP.z - 3.5), V(BP.x, 1.5, BP.z), 70 * k * (0.25 + 0.75 * on), 0xff3fc8, 0.45); L.rim.distance = 12;
            L.ac(0, V(BP.x + 4, 2.5, BP.z + 4), V(BP.x, 1.6, BP.z), 22 * on * k, 0x38d8ff, 0.4); L.acc[0].distance = 12;
            L.pt(0, V(cam.pos.x - 1.5, 2.6, cam.pos.z), 4 * k, 0xc8b0ff, 7); },
          fx: g => { g.uFlash.value = 0.85 * (1 - sm(t, 4.181, 4.45)); g.uFade.value = 0.8 * blk(t); g.uVig.value = 0.42; } };
      } });
  }

  // ===== 9) 32,95 – 36,87 "E o detalhe mais pesado dessa história é que a carcaça dele está destruída com" — Monty "culpado"
  {
    const MP0 = V(-2.0, 0, -14.7), MP1 = V(-2.0, 0, -13.9);   // no arco aceso do camarim dele (onde o Bonnie sumiu)
    const gM = geo(M); const Sy = gM.Sy;
    const L_ = (x, y, z) => V(gM.sxL * x, y, z), R_ = (x, y, z) => V(gM.sxR * x, y, z);
    const AR = armTrack([
      [32.95, L_(0.12, Sy - 0.55, 0.42), R_(0.12, Sy - 0.5, 0.44)],              // garras juntas no peito (esfrega)
      [34.6, L_(0.12, Sy - 0.55, 0.42), R_(0.12, Sy - 0.5, 0.44)],
      [35.05, L_(0.3, Sy - 0.95, -0.32), R_(0.3, Sy - 0.95, -0.32)],             // esconde as maos nas costas
      [35.95, L_(0.3, Sy - 0.95, -0.3), R_(0.3, Sy - 0.95, -0.3)],
      [36.32, L_(0.5, Sy - 0.6, 0.3), R_(0.75, Sy + 0.62, -0.18)],                // antecipacao: garra atras e no alto
      [36.7, L_(0.5, Sy - 0.7, 0.36), R_(-0.45, Sy - 0.15, 1.3)],               // GOLPE cruzando na lente
      [36.9, L_(0.5, Sy - 0.7, 0.36), R_(-0.6, Sy - 0.35, 1.3)]]);
    const KC = [
      { t: 32.95, p: V(-0.3, 1.95, -8.7), l: V(-2.0, 2.6, -15.3), f: 46 },
      { t: 34.9, p: V(-1.0, 1.95, -10.1), l: V(-2.0, 2.3, -15.3), f: 44 },
      { t: 36.3, p: V(-1.5, 1.9, -11.4), l: V(-2.0, 2.05, -14.7), f: 44 },
      { t: 36.87, p: V(-1.7, 1.85, -12.1), l: V(-2.0, 1.95, -13.9), f: 48 }];
    SH.push({ name: 'culpa', a: 32.95, b: 36.87, vis: ['monty'], seen: { monty: [32.95, 36.87] },
      fn(t) {
        const cam = path(t, KC);
        const rub = 1 - sm(t, 34.6, 34.9), hide = sm(t, 34.8, 35.1) * (1 - sm(t, 36.0, 36.3)), atk = sm(t, 36.2, 36.55);
        const side = Math.sin((t - 33.3) * 3.4) * sm(t, 33.2, 33.6) * (1 - sm(t, 34.4, 34.7));      // olha pros lados
        const p = MP0.clone().lerp(MP1, sm(t, 36.35, 36.7));
        const look = cam.pos.clone().add(V(2.4 * side, -0.3, 0)).lerp(cam.pos, atk);
        pose(M, t, { pos: p, yaw: 0.08 * side + 0.06 * Math.sin(t * 1.7) - 0.25 * sm(t, 36.2, 36.45) + 0.45 * sm(t, 36.5, 36.72), look, lookW: 0.85,
          crouch: 0.07 * hide + 0.1 * Math.sin(Math.PI * rl(t, 36.2, 36.75)), lean: 0.1 * rub - 0.06 * hide + 0.2 * sm(t, 36.45, 36.7), headTilt: -0.14 * rub + 0.1 * hide,
          expr: 1.2 * atk, jaw: 0.35 * atk, breathe: 1.6,
          arms: cc => { const [tL, tR] = AR(t); const g = geo(cc);
            const r = 0.05 * Math.sin(t * 13) * rub;                                   // esfrega as garras
            tL.x += r; tR.x -= r; tL.y += 0.03 * Math.sin(t * 13 + 1) * rub;
            limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', tL, V(g.sxL * 0.5, -0.5, -0.7 + 1.2 * hide).normalize());
            limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', tR, V(g.sxR * 0.5, -0.5 + 0.4 * atk, -0.7 + 1.2 * hide).normalize()); },
          hands: { L: { curl: 0.7 * rub + 0.3, spread: 0.6 * atk }, R: { curl: 0.7 * rub + 0.3 - 0.3 * atk, spread: 1.3 * atk } } });
        const shake = t > 36.6 ? V(0.012 * Math.sin(t * 90), 0.01 * Math.cos(t * 77), 0) : null;
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.3, dust: 0.25, shaft: 0, shake,
          light: () => { L.hemi.intensity = 0.12; L.hemi.color.set(0x8a5ad8); L.hemi.groundColor.set(0x14061c); const c = chest(M);
            L.spot(L.key, V(0.6, 3.4, -9.8), c, 55, 0xffe6c8, 0.22); L.key.distance = 10; L.key.penumbra = 0.5;
            L.spot(L.rim, V(-4.2, 4.2, -17.5), c, 90, 0x7dff5a, 0.5); L.rim.distance = 9;                 // verde do camarim (culpa)
            L.ac(0, V(0.6, 4.2, -17.5), c, 70, 0xc84bff, 0.5); L.acc[0].distance = 9;
            L.pt(0, V(-2, 1.0, -21), 14, 0xb050ff, 9); L.pt(1, V(-1, 0.4, -11.0), 4 * (1 + atk), 0xff5ad0, 4); },
          fx: g => { g.uStatic.value = 0.6 * (1 - sm(t, 32.95, 33.2)); g.uFlash.value = 0.25 * sm(t, 36.72, 36.87); g.uVig.value = 0.45; } };
      } });
  }
  return SH;
}
