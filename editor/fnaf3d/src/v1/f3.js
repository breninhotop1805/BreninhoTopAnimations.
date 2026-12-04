// FNaF 3 (escala 0.38): escritorio verde do Fazbear's Fright, Phantom Foxy surgindo do nada
import * as THREE from 'three';
import { clamp, mix, smooth, e_io, e_out, rampLin } from '../core.js';
import { qAxis } from '../rig.js';
import { pose } from '../anim.js';
import { V, head, chest, eyes, hand, shake } from './common.js';
import { ease, dolly, orbit, follow, impact, breathe } from './cam.js';

export async function build(ctx) {
  const { C, L, map } = ctx; const PF = C.pfoxy;
  // paredes VERDES (o modelo veio cinza/branco), luz da lampada
  const green = new THREE.Color(0.62, 0.8, 0.6);
  map.traverse(o => { if (!o.isMesh) return; const m = o.material;
    if (/^(office_walls|walls|white|material_26|green|tile_floor|office_floor)$/.test(m.name) && !m.userData.g) { m.color.multiply(m.name.includes('floor') ? new THREE.Color(0.7, 0.85, 0.7) : green); m.userData.g = 1; }
    if (/desk|metal|black|Freddy|wires|trashcan/.test(m.name)) o.castShadow = true; });
  const greenAmb = (I = 0.07) => { L.hemi.intensity = I; L.hemi.color.set(0x5f9a62); L.hemi.groundColor.set(0x0a140a); };
  const bulb0 = V(3.55, 2.32, 0.45);                     // lampada pendurada sobre a mesa (balanca devagar)
  const bulb = t => bulb0.clone().add(V(0.06 * Math.sin(t * 1.3), 0, 0.04 * Math.sin(t * 1.1 + 1)));
  const flick = t => (Math.sin(t * 37) > 0.93 ? 0.55 : 1) * (0.92 + 0.08 * Math.sin(t * 9));
  // luz FNaF 3: lampada quente-esverdeada balancando, brilho ciano dos monitores, lavagem verde no fundo, vermelho baixo de perigo
  const office = (t, I = 1) => { greenAmb(0.06); L.pt(0, bulb(t), 2.6 * I * flick(t), 0xffe9a8, 6); L.pt(1, V(2.6, 1.3, -0.2), 0.7 * I, 0x7fffd0, 3);
    L.pt(2, V(1.2, 1.1, -1.4), 0.9 * I, 0x58e0ff, 2.5); L.ac(0, V(5.6, 0.4, -2.6), V(3.8, 2.0, -0.5), 18 * I, 0xff3020, 0.6); L.ac(1, V(1.0, 2.8, 2.2), V(3.0, 1.2, -3.2), 22 * I, 0x3dff7a, 0.7); };
  const corner = V(4.35, 0, 0.1);                      // canto direito da mesa
  const pfT = (p, dy = 1.75) => p.clone().add(V(0, dy, 0));   // alvo estavel (sem tremer com os ossos)
  let cabos = null; map.traverse(o => { if (o.isMesh && o.name === 'Object_546') cabos = o; });   // cabos pendurados (malha unica)
  ctx.extraReset = () => { if (cabos) cabos.visible = true; };
  const SH = [];
  // "No FNaF 3 e o" (cartela): escritorio VAZIO, lampada balancando; orbita lenta revelando a sala
  SH.push({ a: 26.94, b: 27.92, name: 'f3_escritorio', vis: [], fn: (t, lt, u) => {
    const m = orbit(u, V(2.7, 1.0, -0.6), 2.9, 2.5, 0.65, 0.55, 0.35, -0.05, { ease: ease.cruise, tgt: V(2.7, 1.25, -0.9) });
    return { pos: m.pos.add(breathe(t, 1, 30)), tgt: m.tgt, fov: 48, ap: 0.0012, light: () => { office(t); L.spot(L.key, V(2.5, 2.6, 1.6), V(2.6, 0.9, -0.8), 10, 0xd8ffc8, 0.7); } };
  } });
  // "Phantom Foxy.": ele aparece ATRAS DO VIDRO em "Phantom" (glitch), queimado, na luz verde; push-in lento
  const pfWin = V(2.65, 0, -2.9);
  SH.push({ a: 27.92, b: 28.88, name: 'f3_phantom', vis: ['pfoxy'], fn: (t, lt, u) => {
    pose(PF, t, { pos: pfWin, yaw: 0, look: V(2.55, 1.6, 0.4), lookW: mix(0.3, 1, e_io((t - 28.0) / 0.45)), headTilt: 0.15 * e_io((t - 28.2) / 0.4), jaw: 0.12 * e_out((t - 28.3) / 0.2), lid: 0.2, ears: 0.6 });
    const m = dolly(u, V(2.55, 1.62, 0.65), V(2.6, 1.68, 0.2), pfT(pfWin, 1.55), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 31)), tgt: m.tgt, fov: 36, ap: 0.0013,
      fx: g => { g.uStatic.value = lt < 0.1 ? 0.7 * (1 - lt / 0.1) : 0; },
      light: () => { office(t, 0.7); L.spot(L.key, V(2.2, 2.6, -2.0), chest(PF), 12, 0xc8ffb0, 0.5); L.spot(L.rim, V(3.6, 2.6, -4.4), head(PF), 30, 0x76ff7a, 0.6); } };
  } });
  // "Ele simplesmente": o canto vazio — push lento e tenso
  SH.push({ a: 28.88, b: 29.50, name: 'f3_canto_vazio', vis: [], fn: (t, lt, u) => {
    const m = dolly(u, V(1.7, 1.4, 1.5), V(1.95, 1.38, 1.3), V(4.35, 1.0, 0.1), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 32)), tgt: m.tgt, fov: 44, ap: 0.0012, light: () => { office(t); L.spot(L.key, V(3.2, 2.6, 1.2), V(4.35, 0.6, 0.1), 9, 0xd8ffc8, 0.6); } };
  } });
  // "surge do nada": ele APARECE no canto (glitch) — camera recua num susto (pull rapido que assenta) + tremor
  SH.push({ a: 29.50, b: 30.16, name: 'f3_surge', vis: ['pfoxy'], fn: (t, lt, u) => {
    const camF = V(2.0, 1.4, 1.3);
    pose(PF, t, { pos: corner, yaw: -0.95, crouch: 0.32, lean: 0.35, look: camF, lookW: 1, jaw: 0.2 * e_out(lt / 0.12) * (1 - smooth((lt - 0.25) / 0.25)), lid: -0.2, ears: 1, blinks: false });
    const m = dolly(u, V(2.05, 1.4, 1.25), V(1.75, 1.45, 1.55), pfT(corner, 1.05), { ease: ease.out });
    return { pos: m.pos, tgt: m.tgt, fov: 52, ap: 0.0014, shake: impact(t, 29.5, 0.02, 8),
      fx: g => { g.uStatic.value = lt < 0.1 ? 0.8 : (lt < 0.16 ? 0.3 : 0); g.uFlash.value = lt < 0.05 ? 0.15 : 0; },
      light: () => { office(t); L.spot(L.key, V(3.4, 2.6, 1.0), chest(PF), 14, 0xd8ffc8, 0.55); L.spot(L.rim, V(5.8, 2.5, -1.8), head(PF), 30, 0x76ff7a, 0.6); } };
  } });
  // "no seu escritorio": orbita lenta (~40 graus) em volta dele
  SH.push({ a: 30.16, b: 31.12, name: 'f3_orbita', vis: ['pfoxy'], fn: (t, lt, u) => {
    const m = orbit(u, V(4.35, 1.05, 0.1), 1.95, 1.85, 0.32, 0.38, -1.5, -0.8, { ease: ease.sine, tgt: pfT(corner, 1.05) });
    pose(PF, t, { pos: corner, yaw: -0.95, crouch: 0.28, lean: 0.3, look: m.pos, lookW: 1, headTilt: 0.25 * Math.sin(Math.PI * clamp((t - 30.3) / 0.7)), lid: 0.25, brow: -1, ears: 1, jaw: 0.08 });
    return { pos: m.pos.add(breathe(t, 1, 34)), tgt: m.tgt, fov: 50, ap: 0.0016,
      light: () => { office(t); L.spot(L.key, V(3.3, 2.6, 0.8), chest(PF), 14, 0xd8ffc8, 0.55); L.spot(L.rim, V(5.9, 2.5, -1.9), head(PF), 30, 0x76ff7a, 0.6); } };
  } });
  // monitor de cameras (verde, estatica) — o jogador olhando o painel (camera fixa)
  SH.push({ a: 31.12, b: 32.28, name: 'f3_monitor', vis: [], fn: (t, lt, u) => {
    return { pos: V(-3.0, 2.4, -3.1), tgt: V(7.0 + 0.2 * ease.sine(u), 0.8, -3.2), fov: 60, ap: 0, fx: g => { g.uCCTV.value = 1; g.uStatic.value = 0.22 + 0.4 * (Math.sin(t * 13) > 0.85 ? 1 : 0); g.uTint.value.set(0.8, 1.15, 0.8); g.uVig.value = 0.7; },
      light: () => { greenAmb(0.12); L.pt(0, V(1.0, 2.5, -3.2), 3, 0xc8ffc8, 9); L.pt(1, V(5.0, 2.5, -3.2), 2, 0xc8ffc8, 7); } };
  } });
  // "virar a camera.": POV — vira e ele avanca NA LENTE: rosto enche a tela, tremor forte, estatica
  SH.push({ a: 32.28, b: 33.08, name: 'f3_susto', vis: ['pfoxy'], fn: (t, lt, u) => {
    const turn = ease.sine(lt / 0.22); const lunge = e_io((lt - 0.18) / 0.26);
    const camP = V(2.3, 1.5, 1.35);
    const pf = V(mix(3.4, 2.5, lunge), 0, mix(0.35, 0.62, lunge)); const yawF = Math.atan2(camP.x - pf.x, camP.z - pf.z);
    pose(PF, t, { pos: pf, yaw: mix(-2.2, yawF, turn), lean: 0.35 * lunge, crouch: 0.05, look: camP, lookW: 1, jaw: 0.45 * e_out((lt - 0.2) / 0.1), lid: -0.3, ears: 1, blinks: false, armsOut: mix(0.3, 0.6, lunge),
      arms: c => { if (lunge > 0) for (const s of ['L', 'R']) c.add('bip_upperarm_' + s, qAxis(V(1, 0, 0), -0.6 * lunge)); } });
    const tg = V().lerpVectors(V(2.4, 1.3, -1.6), pfT(pf, 1.5 + 0.05 * lunge), turn);
    return { pos: camP, tgt: tg, fov: mix(46, 52, lunge), ap: 0.0016, shake: impact(t, 32.48, 0.05, 5),
      fx: g => { g.uStatic.value = lt > 0.6 ? clamp((lt - 0.6) / 0.06) : 0; g.uFade.value = lt > 0.72 ? clamp((lt - 0.72) / 0.06) : 0; g.uCA.value = 0.0012 + 0.006 * lunge; },
      light: () => { office(t); L.spot(L.key, V(2.0, 2.6, 2.0), head(PF), 18, 0xd8ffc8, 0.55); L.spot(L.rim, V(4.6, 2.5, -1.0), head(PF), 30, 0x76ff7a, 0.6); } };
  } });
  // abertura (2,24-2,74): "cada" — Phantom Foxy vira a cabeca pra lente; push-in
  SH.push({ a: 2.24, b: 2.74, name: 'f3_intro', vis: ['pfoxy'], fn: (t, lt, u) => {
    if (cabos) cabos.visible = false;
    const m = dolly(u, V(2.35, 1.2, 1.45), V(2.55, 1.25, 1.3), pfT(corner, 1.05), { ease: ease.cruise });
    pose(PF, t, { pos: corner, yaw: -0.95, look: V().lerpVectors(V(0.5, 1.6, -2.5), m.pos, e_io(lt / 0.35)), lookW: 1, jaw: 0.25 * e_out((lt - 0.25) / 0.12), lid: -0.15, ears: 1 });
    return { pos: m.pos, tgt: m.tgt, fov: 50, ap: 0.0013,
      light: () => { office(t); L.spot(L.key, V(3.4, 2.6, 1.0), chest(PF), 14, 0xd8ffc8, 0.55); L.spot(L.rim, V(5.8, 2.5, -1.8), head(PF), 30, 0x76ff7a, 0.6); } };
  } });
  SH.sort((a, b) => a.a - b.a);
  return SH;
}
