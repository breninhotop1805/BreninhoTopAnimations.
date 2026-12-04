// FNaF 4 Halloween (escala 1.0): quarto escuro azulado, aboboras acesas, Nightmarionne no armario / na cama / no corredor
import * as THREE from 'three';
import { clamp, mix, smooth, e_io, e_out, rampLin, noise1 } from '../core.js';
import { qAxis } from '../rig.js';
import { pose } from '../anim.js';
import { V, head, chest, hand, shake } from './common.js';
import { pumpkin, pupilsAt } from './props.js';
import { ease, dolly, orbit, follow, impact, breathe } from './cam.js';

export async function build(ctx) {
  const { C, L, map, scene } = ctx; const NM = C.nmarionne;
  const eyesNM = pupilsAt(NM, 'bip_head', [[5, 247, 20.6], [-5, 247, 20.6]], 0.011);
  const eyeP = () => NM.bones['bip_head'].localToWorld(V()).add(V(0, 0, 0));
  const face = () => { const h = NM.bones['bip_head']; return h.localToWorld(V()).lerp(head(NM), 0).add(V(0, 0.1, 0)); };
  // porta esquerda: dobradica na borda z=-1.94 (abre pro corredor)
  let door = null, handle = null, doorR = null, handleR = null;
  map.traverse(o => { if (!o.isMesh) return; if (o.name === 'BDoor_Left_Doorframe_0') door = o; if (o.name === 'BDoor_Left_DoorHandle_0') handle = o;
    if (o.name === 'BDoor_Right_Doorframe_0') doorR = o; if (o.name === 'BDoor_Right_DoorHandle_0') handleR = o;
    if (/Bed|Dresser|Table|Lamp|Clothes|Robotoy|Doorframe/.test(o.name)) o.castShadow = true; });
  const hinge = new THREE.Group(); hinge.position.set(-3.48, 0, -1.94); scene.add(hinge); hinge.updateMatrixWorld(true);
  if (door) hinge.attach(door); if (handle) hinge.attach(handle);
  const hingeR = new THREE.Group(); hingeR.position.set(3.48, 0, -1.94); scene.add(hingeR); hingeR.updateMatrixWorld(true);
  if (doorR) hingeR.attach(doorR); if (handleR) hingeR.attach(handleR); hingeR.rotation.y = 1.75; hingeR.updateMatrixWorld(true);   // direita sempre aberta
  const doorAng = a => { hinge.rotation.y = a; hinge.updateMatrixWorld(true); };     // 0 = fechada; -1.75 = aberta pro corredor
  // aboboras
  const PK = [[V(-1.05, 0, -2.25), 0.4, 0.5], [V(1.25, 0, -2.45), 0.34, 0.54], [V(-2.2, 2.05, -5.62), 0.3, 0.3], [V(2.25, 0.78, 1.72), 0.3, 2.6], [V(0.55, 0.62, 0.55), 0.32, 2.9], [V(-4.95, 0, -4.3), 0.36, 1.2], [V(3.0, 1.3, -5.0), 0.26, 0.2]];
  const pks = PK.map(([p, s, ry]) => { const k = pumpkin(s); k.group.position.copy(p); k.group.rotation.y = ry; scene.add(k.group); return k; });
  const flick = (t, i) => 0.82 + 0.12 * noise1(t * 7 + i * 3, i) + 0.06 * noise1(t * 19, i + 7);
  const pkLights = (t, ids, I = 1) => ids.forEach((id, j) => { const p = PK[id][0].clone().add(V(0, PK[id][1] * 0.45, 0)); L.pt(j, p, 0.9 * I * flick(t, id), 0xff8a24, 3.2); });
  const night = (I = 0.05) => { L.hemi.intensity = I; L.hemi.color.set(0x3a4a90); L.hemi.groundColor.set(0x08060a); };
  const torch = (p, tg, I, ang = 0.34) => { L.spot(L.key, p, tg, I, 0xeef2ff, ang); L.key.penumbra = 0.5; L.key.distance = 20; };
  // QA: oclusoes intencionais (porta batendo na cara dela; ela surgindo por tras das roupas)
  ctx.checkAllow = (n, o, p) => n === null && ((window.APP._shot.name === 'f4_porta' && /Door/.test(o.name)) || (window.APP._shot.name === 'f4_armario' && /Clothes/.test(o.name)));
  const SH = [];
  const nmPose = (t, pos, yaw, camP, o = {}) => pose(NM, t, { pos, yaw, look: o.look || camP, lookW: o.lookW ?? 1, headTilt: o.tilt || 0, lean: o.lean || 0, crouch: o.crouch || 0, armsOut: o.armsOut ?? 0.18, breathe: 1,
    arms: o.arms });
  // intro 2,74-3,24 ("FNaF"): Nightmarionne gigante no quarto, contra-plongee, aboboras aos pes
  // altura do rosto em pe (alvo estavel, sem tremer com os ossos)
  pose(NM, 0, { pos: V(0, 0, 0), yaw: 0 }); NM.root.updateMatrixWorld(true); const FY = face().y;
  const nmT = (p, dy = 0) => p.clone().add(V(0, FY + dy, 0));
  // luz FNaF 4: luar azul pela janela, aboboras laranja tremulando, contraluz roxo, magenta baixo
  const moon = (I = 1) => { L.ac(0, V(-2.6, 3.0, 1.6), V(0.5, 0.0, -3.5), 18 * I, 0x5a7cff, 0.55); L.ac(1, V(2.8, 0.3, -1.0), V(0.5, 2.0, -4.5), 10 * I, 0xff3a8a, 0.6); };
  SH.push({ a: 2.74, b: 3.24, name: 'f4_intro', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const P = V(-0.2, 0, -4.4); const m = dolly(u, V(0.85, 0.5, -2.15), V(0.75, 0.75, -2.4), nmT(P, -0.5), { ease: ease.cruise });
    nmPose(t, P, 0.1, m.pos, { tilt: 0.15 * e_io(lt / 0.4) }); eyesNM.set(1);
    return { pos: m.pos, tgt: m.tgt, fov: 52, ap: 0.0012,
      light: () => { night(); moon(); pkLights(t, [0, 1, 2]); torch(V(1.0, 1.4, -0.6), chest(NM).add(V(0, 0.4, 0)), 16); L.spot(L.rim, V(-1.5, 2.8, -5.6), face(), 24, 0x6a5cff); } };
  } });
  // "Ja no FNaF 4 e a" (cartela): quarto de Halloween VAZIO — orbita lenta mostrando cama, aboboras e armario
  SH.push({ a: 33.08, b: 34.30, name: 'f4_quarto', vis: [], fn: (t, lt, u) => {
    doorAng(-1.75); const m = orbit(u, V(0.2, 1.0, -3.4), 3.6, 3.3, 0.7, 0.55, 0.65, 0.2, { ease: ease.cruise, tgt: V(0.0, 0.95, -4.0) });
    return { pos: m.pos.add(breathe(t, 1, 41)), tgt: m.tgt, fov: 52, ap: 0.0008, focus: 3.4,
      light: () => { night(0.06); moon(1.1); pkLights(t, [0, 1, 2, 6]); L.spot(L.rim, V(0.2, 2.9, -2.0), V(0, 0, -4), 4, 0x5a6aff, 0.9); } };
  } });
  // "Nightmarionne.": a lanterna acende no corredor esquerdo e REVELA ela (em "Nightmarionne"); push-in de baixo
  SH.push({ a: 34.30, b: 35.24, name: 'f4_nm_corredor', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const P = V(-5.0, 0, -2.75); const m = dolly(u, V(-1.55, 1.2, -2.35), V(-1.95, 1.3, -2.4), nmT(P, -0.4), { ease: ease.cruise });
    nmPose(t, P, Math.PI / 2, m.pos, { tilt: 0.2 * e_io((t - 34.45) / 0.5), lookW: mix(0.4, 1, e_io((t - 34.35) / 0.4)) }); eyesNM.set(1);
    const on = t < 34.4 ? (Math.sin(t * 110) > 0 ? 1 : 0.15) : 1;
    return { pos: m.pos.add(breathe(t, 1, 42)), tgt: m.tgt, fov: 46, ap: 0.0014,
      fx: g => { g.uStatic.value = lt < 0.08 ? 0.5 : 0; },
      light: () => { night(); moon(0.6); pkLights(t, [5, 0]); torch(V(-1.5, 1.4, -2.2), chest(NM).add(V(0, 0.5, 0)), 30 * on, 0.3); L.spot(L.rim, V(-5.5, 2.9, -5.5), face(), 26, 0x6a5cff); } };
  } });
  // "Ela aparece na versao de": orbita lenta e baixa em volta dela
  SH.push({ a: 35.24, b: 36.28, name: 'f4_rack', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const P = V(0.9, 0, -4.4);
    const m = orbit(u, V(0.9, 0.6, -4.4), 3.3, 3.0, 0.0, 0.2, -0.95, -0.55, { ease: ease.sine, tgt: nmT(P, -0.65) });
    nmPose(t, P, -0.25, m.pos, { tilt: -0.1 }); eyesNM.set(1);
    return { pos: m.pos.add(breathe(t, 1, 43)), tgt: m.tgt, fov: 50, ap: 0.0016,
      light: () => { night(); moon(); pkLights(t, [0, 1, 2, 6]); torch(V(-1.2, 1.5, -0.6), chest(NM).add(V(0, 0.4, 0)), 10, 0.35); L.spot(L.rim, V(1.6, 2.9, -6.0), face(), 22, 0x6a5cff); } };
  } });
  // "Halloween": camera baixa atras da abobora acesa (primeiro plano) e ela ao fundo inclinando a cabeca
  SH.push({ a: 36.28, b: 36.90, name: 'f4_abobora', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const k = ease.sine(lt / 0.62); const P = V(0.9, 0, -4.4);
    const camP = V(mix(1.72, 1.62, k), mix(0.34, 0.38, k), mix(-1.55, -1.7, k));
    nmPose(t, P, -0.35, camP, { tilt: 0.3 * e_io((t - 36.35) / 0.4), lean: 0.08 }); eyesNM.set(1);
    const dP = PK[1][0].clone().add(V(0, 0.2, 0)).sub(camP).normalize(), dF = nmT(P).sub(camP).normalize();
    const tg = camP.clone().add(dP.multiplyScalar(0.56).add(dF.multiplyScalar(0.44)).normalize().multiplyScalar(2));
    return { pos: camP.add(breathe(t, 1, 44)), tgt: tg, fov: 70, ap: 0.0012, focus: 2.2,
      light: () => { night(); moon(0.8); pkLights(t, [1, 0, 2, 6]); torch(V(1.9, 1.2, -1.4), chest(NM).add(V(0, 0.45, 0)), 8, 0.3); L.spot(L.rim, V(1.6, 2.9, -6.0), face(), 22, 0x6a5cff); } };
  } });
  // "e surge direto no armario": push-in no armario enquanto ela se ergue por tras das roupas
  SH.push({ a: 36.90, b: 38.10, name: 'f4_armario', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const rise = e_io((t - 37.0) / 0.7); const P = V(0.25, 0, -7.6);
    const m = dolly(u, V(0.3, 1.55, -2.6), V(0.3, 1.65, -3.4), null, { ease: ease.cruise });
    nmPose(t, P, 0, m.pos, { crouch: mix(0.7, 0.05, rise), lean: mix(0.1, 0.28, rise), tilt: 0.2 * e_io((t - 37.6) / 0.4), lookW: mix(0.2, 1, rise) }); eyesNM.set(rise);
    return { pos: m.pos.add(breathe(t, 1, 45)), tgt: V(0.3, mix(1.6, 2.0, rise), -6.4), fov: 48, ap: 0.0012,
      light: () => { night(); moon(0.7); pkLights(t, [2, 6, 1]); torch(V(0.5, 1.5, -2.4), V(0.3, 1.9, -7.2), 24, 0.32); L.spot(L.rim, V(0.3, 2.9, -9.5), face(), 24, 0x6a5cff); } };
  } });
  // "ou na cama": debrucada sobre a cama — orbita lenta pelo lado
  SH.push({ a: 38.10, b: 39.00, name: 'f4_cama', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const lean = e_io((t - 38.15) / 0.6); const P = V(2.35, 0, -0.35);
    const m = orbit(u, V(2.35, 1.35, -0.35), 3.7, 3.5, 0.0, 0.05, -1.95, -1.65, { ease: ease.sine, tgt: nmT(P, -0.75) });
    nmPose(t, P, -2.2, m.pos, { lean: 0.45 * lean, tilt: 0.18 * lean, armsOut: 0.35 }); eyesNM.set(1);
    return { pos: m.pos.add(breathe(t, 1, 46)), tgt: m.tgt, fov: 46, ap: 0.0014,
      light: () => { night(); moon(); pkLights(t, [3, 4, 1]); torch(V(-1.0, 1.45, -2.4), chest(NM).add(V(0, 0.3, 0)), 14, 0.35); L.spot(L.rim, V(3.2, 2.9, 1.6), face(), 22, 0x6a5cff); } };
  } });
  // "E se voce demorar meio segundo": POV no corredor esquerdo, lanterna falhando, ela vindo
  SH.push({ a: 39.00, b: 40.34, name: 'f4_corredor_longe', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const m = dolly(u, V(-4.0, 1.5, -2.45), V(-4.25, 1.5, -2.5), V(-5.0, 1.5, -9.0), { ease: ease.cruise });
    const z = mix(-12.0, -8.2, ease.sine(lt / 1.34));
    nmPose(t, V(-5.0, 0.05 + 0.03 * Math.sin(t * 2), z), 0, m.pos, { lean: 0.12, tilt: 0.1 }); eyesNM.set(1);
    const on = (Math.sin(t * 31) > -0.55 && !(t > 39.5 && t < 39.62) && !(t > 39.9 && t < 39.96)) ? 1 : 0.1;
    return { pos: m.pos.add(breathe(t, 1.5, 47)), tgt: m.tgt, fov: 40, ap: 0.0009, focus: m.pos.distanceTo(V(-5, 1.5, z)),
      light: () => { night(0.04); pkLights(t, [5]); torch(V(-4.2, 1.4, -2.5), V(-5.0, 1.0, z), 70 * on, 0.26); L.pt(1, V(-5.0, 2.7, z + 1.2), 1.2 * on, 0x9a8cff, 4); L.spot(L.rim, V(-5.0, 2.9, -14), face(), 20, 0x6a5cff); } };
  } });
  // "pra fechar a porta ou": POV — a porta bate na cara dela (tremor no impacto)
  SH.push({ a: 40.34, b: 41.46, name: 'f4_porta', vis: ['nmarionne'], fn: (t, lt, u) => {
    const sw = e_in2((t - 40.55) / 0.3); const reb = t > 40.85 ? 0.05 * Math.exp(-(t - 40.85) * 10) * Math.sin((t - 40.85) * 38) : 0;
    doorAng(mix(-1.75, 0, sw) + reb);
    const m = dolly(u, V(-1.2, 1.45, -1.25), V(-1.32, 1.45, -1.3), V(-3.4, 1.35, -2.6), { ease: ease.cruise });
    nmPose(t, V(-4.75, 0, -2.75), Math.PI / 2, m.pos, { lean: 0.2, tilt: 0.15 }); eyesNM.set(1);
    return { pos: m.pos, tgt: m.tgt, fov: 50, ap: 0.0011, shake: impact(t, 40.85, 0.025, 8),
      light: () => { night(); pkLights(t, [0, 5]); torch(V(-1.0, 1.4, -1.2), V(-4.4, 1.5, -2.7), 6, 0.32); L.ac(0, V(-1.5, 0.3, -0.8), V(-2.4, 1.6, -2.6), 6, 0xff7a20, 0.6); L.spot(L.rim, V(-5.5, 2.9, -5.0), face(), 20, 0x6a5cff); } };
  } });
  // "apagar lanterna": POV — lanterna nela no corredor direito, clique, escuro, so os olhos
  SH.push({ a: 41.46, b: 42.30, name: 'f4_lanterna', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const P = V(4.95, 0, -2.95); const m = dolly(u, V(2.2, 1.5, -2.65), V(2.35, 1.5, -2.65), nmT(P, -0.3), { ease: ease.cruise });
    nmPose(t, P, -1.45, m.pos, { tilt: 0.12, lean: 0.15 }); eyesNM.set(1);
    const on = t < 41.74 ? 1 : 0;
    return { pos: m.pos.add(breathe(t, 1.3, 49)), tgt: m.tgt, fov: 40, ap: 0.0012,
      light: () => { night(on ? 0.04 : 0.012); if (on) { torch(V(2.3, 1.4, -2.55), chest(NM).add(V(0, 0.45, 0)), 28, 0.28); L.spot(L.rim, V(5.5, 2.9, -8.0), face(), 18, 0x6a5cff); } else pkLights(t, [0], 0.25); } };
  } });
  // "e game over": no escuro ela avanca e o rosto ENCHE a tela — tremor forte, estatica
  SH.push({ a: 42.30, b: 43.38, name: 'f4_gameover', vis: ['nmarionne'], fn: (t, lt, u) => {
    doorAng(-1.75); const lunge = e_in2((t - 42.45) / 0.35);
    const camP = V(2.85, 1.65, -2.42);
    const P = V(mix(4.95, 3.75, lunge), 0, mix(-2.75, -2.45, lunge));
    nmPose(t, P, -1.5, camP, { lean: 0.45 * lunge, crouch: 0.22 * lunge, armsOut: mix(0.2, 0.22, lunge), tilt: 0.12 + 0.04 * Math.sin(t * 40) * lunge,
      arms: c => { if (lunge > 0) for (const s of ['L', 'R']) c.add('bip_upperarm_' + s, qAxis(V(1, 0, 0), -0.75 * lunge)); } }); eyesNM.set(1.4);
    const fl = Math.sin(t * 47) > 0.2 ? 1 : 0.15;
    return { pos: camP.clone().add(breathe(t, 1.5, 50)), tgt: V().lerpVectors(nmT(V(4.95, 0, -2.75), -0.3), nmT(P, -0.15).add(V(-0.35, 0, 0)), lunge), fov: mix(42, 56, lunge), ap: 0.0015, shake: impact(t, 42.7, 0.05, 4.5),
      fx: g => { g.uStatic.value = lt > 0.85 ? clamp((lt - 0.85) / 0.06) : 0; g.uFade.value = lt > 1.0 ? clamp((lt - 1.0) / 0.06) : 0; g.uCA.value = 0.0012 + 0.006 * lunge; },
      light: () => { night(0.012); torch(V(2.7, 1.3, -2.3), face(), 3.5 * fl * lunge, 0.45); L.ac(0, V(2.9, 0.4, -2.0), face(), 5 * lunge, 0xff3a8a, 0.6); L.spot(L.rim, V(5.5, 2.9, -7.0), face(), 18, 0x6a5cff); } };
  } });
  SH.sort((a, b) => a.a - b.a);
  return SH;
}
function e_in2(x) { x = clamp(x); return x * x; }
