// FNaF 2 (escala 0.2): Puppet saindo da caixa de presente, Withered Foxy no corredor (lanterna), tablet da caixinha de musica
import * as THREE from 'three';
import { clamp, mix, smooth, e_io, e_out, e_back, rampLin, noise1 } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head, chest, eyes, hand, shake } from './common.js';
import { giftBox, tablet, pupils } from './props.js';
import { ease, dolly, orbit, follow, impact, breathe } from './cam.js';

export async function build(ctx) {
  const { C, L, map, scene, renderer, post } = ctx;
  const PP = C.puppet, WF = C.wfoxy;
  // caixa original vira a minha (mesma textura), com tampa solta
  let boxMat = null;
  map.traverse(o => { if (!o.isMesh) return; if (o.material.name === 'puppetman') { boxMat = o.material; o.visible = false; }
    if (/texture_(2[0-8]|3[0-4]|77|82)/.test(o.material.name)) o.castShadow = false; });
  const box = giftBox(boxMat, 1.52, 1.0, 1.28); box.group.position.set(29.96, 0, -12.64); scene.add(box.group);
  const BX = V(29.96, 0, -12.64);
  const pup = pupils(PP); // pupilas brancas (brilho) dentro dos olhos da mascara
  // tablet (camera da Prize Corner renderizada numa textura + interface da caixinha)
  const feedCam = new THREE.PerspectiveCamera(60, 16 / 10, 0.05, 40); feedCam.position.set(27.6, 2.3, -16.2); feedCam.lookAt(29.9, 0.7, -12.6);
  const tab = tablet(renderer, scene, feedCam); scene.add(tab.group);

  const walkF = planWalk(WF, { p0: V(0.25, 0, -9.0), p1: V(0.25, 0, 2.2), t0: 21.2, t1: 23.2, step: 1.0, lift: 0.19, run: true, ramp: 0.35 });
  const at = (W, t) => W.p0.clone().addScaledVector(W.dir, W.sAt(clamp(t, W.t0, W.t1)));
  const cold = (I = 0.04) => { L.hemi.intensity = I; L.hemi.color.set(0x4a5a80); L.hemi.groundColor.set(0x05060a); };
  const flashlight = (p, tg, I, ang = 0.32) => { L.spot(L.key, p, tg, I, 0xe8f0ff, ang); L.key.penumbra = 0.45; L.key.distance = 22; };
  const flick = (t, t0, pat = [0.05, 0.05, 0.08, 0.04]) => { let x = t - t0; if (x < 0) return 0; let on = 1; for (const d of pat) { if (x < d) return on; x -= d; on = 1 - on; } return 1; };
  // QA: Puppet saindo de dentro da caixa (abaixo do chao / dentro da caixa) e intencional
  ctx.checkAllow = (n, o, p) => Math.hypot(p.x - BX.x, p.z - BX.z) < 1.0;
  const SH = [];
  // ---------- Puppet: caixa ----------
  const rise = t => e_io((t - 17.82) / 0.62);
  const puppetPose = (t, camP, o = {}) => {
    const r = o.rise ?? rise(t);
    PP.root.visible = r > 0.001;
    pose(PP, t, { pos: V(BX.x, mix(-2.0, -0.22, r) + 0.025 * Math.sin(t * 2.3) * r, BX.z + 0.02), yaw: o.yaw ?? -2.62, look: o.look || camP, lookW: o.lookW ?? mix(0.2, 1, r), armsOut: 0.08, headTilt: o.tilt || 0, lean: o.lean || 0,
      arms: (c) => { for (const s of ['L', 'R']) c.add('bip_upperarm_' + s, qAxis(V(1, 0, 0), -0.12 * (1 - r) + 0.04 * Math.sin(t * 1.7 + (s === 'L' ? 0 : 1)))); } });
    pup.set(o.glow ?? r);
  };
  const lidAt = t => {                       // tampa: empurrada pra cima pela cabeca, escorrega pro lado e cai no chao (com quique)
    const u1 = clamp((t - 17.66) / 0.3), u2 = clamp((t - 17.96) / 0.36);
    const lift = 0.22 * e_out(u1), x = -1.8 * e_out(u2), y = 1.0 + lift * (1 - u2) - 1.0 * u2 * u2;
    const bounce = t > 18.32 ? 0.035 * Math.exp(-(t - 18.32) * 12) * Math.abs(Math.sin((t - 18.32) * 30)) : 0;
    const rz = 0.12 * e_out(u1) * (1 - u2) + 0.35 * Math.sin(Math.PI * u2);
    box.lid.position.set(x, Math.max(0, y) + bounce, 0); box.lid.rotation.set(0, 0, rz);
  };
  const prizeLight = (t, I = 1) => { cold(0.04); L.spot(L.key, V(28.2, 3.4, -15.2), V(29.9, 0.8, -12.6), 16 * I, 0xd8e4ff, 0.55);
    L.spot(L.rim, V(31.8, 3.3, -12.4), V(29.9, 1.8, -12.6), 30 * I, 0x8a63ff, 0.6); L.pt(0, V(29.9, 2.9, -13.6), 1.4 * I, 0xbfd0ff, 4); L.fill.position.set(27.8, 1.2, -14.4); L.fill.color.set(0x6070a0); L.fill.intensity = 0.8; };
  const ppT = (dy = 0) => V(BX.x, 0, BX.z).add(V(0, dy, 0));
  const prize = (t, I = 1) => { prizeLight(t, I); L.ac(0, V(27.4, 0.3, -12.0), V(29.9, 1.6, -12.6), 22 * I, 0xff3a9a, 0.6); L.ac(1, V(32.2, 0.3, -14.6), V(29.9, 1.8, -12.6), 18 * I, 0x3ab8ff, 0.6); L.pt(4, V(28.6, 2.6, -11.4), 0.8 * I, 0xff7ad0, 3); };
  // "No FNaF 2 e a" (cartela): Prize Corner — caixa FECHADA (vazia de personagem); orbita lenta em volta
  SH.push({ a: 16.72, b: 17.80, name: 'f2_caixa', vis: ['puppet'], fn: (t, lt, u) => {
    lidAt(t); const m = orbit(u, V(29.96, 0.7, -12.64), 3.3, 3.0, 1.1, 0.95, -2.75, -2.35, { ease: ease.cruise, tgt: V(29.96, 0.85, -12.64) });
    puppetPose(t, m.pos, { rise: 0 });
    const jig = t > 17.5 ? 0.012 * Math.sin((t - 17.5) * 60) * clamp((t - 17.5) / 0.1) : 0; box.lid.position.y += jig;
    return { pos: m.pos.add(breathe(t, 1, 20)), tgt: m.tgt, fov: 44, ap: 0.0013, light: () => prize(t) };
  } });
  // "Puppet.": a tampa voa e ela SOBE — grua acompanhando a subida (camera baixa subindo)
  SH.push({ a: 17.80, b: 18.52, name: 'f2_puppet_sobe', vis: ['puppet'], fn: (t, lt, u) => {
    lidAt(t); const m = dolly(u, V(28.45, 0.95, -15.05), V(28.55, 1.45, -15.15), null, { ease: ease.sine });
    puppetPose(t, m.pos);
    return { pos: m.pos.add(breathe(t, 1, 21)), tgt: V().lerpVectors(ppT(1.1), ppT(mix(-2.0, -0.22, rise(t)) + 2.05), clamp(rise(t) * 1.1)), fov: 50, ap: 0.0014, light: () => prize(t) };
  } });
  // ---------- Withered Foxy: corredor principal, lanterna ----------
  const hallFox = V(0.25, 0, -4.6);
  const hallAmb = () => { cold(0.035); L.ac(1, V(-1.2, 2.9, -9.5), V(0.3, 0.6, -3.5), 14, 0x7a4cff, 0.7); L.pt(4, V(1.4, 2.7, -7.5), 0.6, 0xff4a8a, 3); };
  // "Muitos acham que e o": POV no corredor VAZIO, lanterna falhando; push lento (andando)
  SH.push({ a: 18.52, b: 19.42, name: 'f2_corredor', vis: [], fn: (t, lt, u) => {
    const m = dolly(u, V(0.35, 1.42, 5.3), V(0.33, 1.4, 4.7), V(0.3, 1.05, -3.0), { ease: ease.cruise });
    const on = flick(t, 18.6, [0.1, 0.12, 0.06, 0.1, 0.07, 0.05]) * (t > 18.6 ? 1 : 0);
    return { pos: m.pos.add(breathe(t, 1.6, 22)), tgt: m.tgt, fov: 40, ap: 0.0008, focus: 9,
      light: () => { hallAmb(); flashlight(m.pos.clone().add(V(0.25, -0.25, -0.2)), V(0.25, 0.9, -4.6), 45 * on); L.pt(0, V(0.3, 2.8, 4.4), 0.8, 0x90a0c0, 4); } };
  } });
  // "Withered Foxy,": a lanterna REVELA ele (em "Withered"); ele se levanta; push-in
  SH.push({ a: 19.42, b: 20.26, name: 'f2_wfoxy', vis: ['wfoxy'], fn: (t, lt, u) => {
    const m = dolly(u, V(0.8, 1.5, -1.45), V(0.6, 1.55, -1.9), null, { ease: ease.cruise });
    const up = e_io((t - 19.5) / 0.45);
    pose(WF, t, { pos: hallFox, yaw: 0, crouch: mix(0.3, 0.12, up), lean: mix(0.38, 0.12, up), look: m.pos, lookW: 1, jaw: 0.32 * e_out((t - 19.76) / 0.16) * (1 - 0.5 * smooth((t - 20.05) / 0.2)), lid: mix(0.4, -0.2, up), ears: 1, headTilt: 0.12 * up });
    const on = t < 19.5 ? (Math.sin(t * 120) > 0 ? 1 : 0.2) : 1;
    return { pos: m.pos.add(breathe(t, 1, 23)), tgt: hallFox.clone().add(V(0, mix(1.35, 1.6, up), 0)), fov: 50, ap: 0.0018,
      light: () => { hallAmb(); flashlight(V(0.55, 1.35, 1.8), chest(WF).add(V(0, 0.25, 0)), 34 * on, 0.28); L.spot(L.rim, V(-1.2, 2.8, -7.0), head(WF), 30, 0x8a63ff); } };
  } });
  // "mas ela ganha dele": Puppet inclina a cabeca — push-in lento ate a mascara
  SH.push({ a: 20.26, b: 21.14, name: 'f2_puppet_inclina', vis: ['puppet'], fn: (t, lt, u) => {
    lidAt(t); const m = dolly(u, V(28.85, 2.0, -14.45), V(29.25, 2.15, -13.75), ppT(1.4), { ease: ease.sine });
    puppetPose(t, m.pos, { tilt: 0.28 * e_io((t - 20.4) / 0.5), rise: 1 });
    return { pos: m.pos.add(breathe(t, 1, 24)), tgt: m.tgt, fov: 52, ap: 0.0018, light: () => prize(t) };
  } });
  // "porque nao tem animacao de corrida": tele no corredor — ele vem correndo, camera recua devagar
  SH.push({ a: 21.14, b: 22.46, name: 'f2_wfoxy_corre', vis: ['wfoxy'], fn: (t, lt, u) => {
    pose(WF, t, { walk: walkF, jaw: 0.22, brow: -1, lid: 0.15, ears: 1 });
    const m = dolly(u, V(0.5, 1.4, 4.1), V(0.52, 1.37, 4.36), null, { ease: ease.cruise });
    return { pos: m.pos, tgt: at(walkF, t - 0.06).add(V(0, 1.3, 0)), fov: 26, ap: 0.0013,
      light: () => { hallAmb(); flashlight(V(0.6, 1.3, 4.6), chest(WF), 45, 0.3); L.spot(L.rim, V(-1.2, 2.8, at(walkF, t).z - 3), head(WF), 28, 0x8a63ff); } };
  } });
  // "corrida.": ela JA ESTA ali, flutuando — orbita curta e lenta
  SH.push({ a: 22.46, b: 23.06, name: 'f2_puppet_ja_esta', vis: ['puppet'], fn: (t, lt, u) => {
    const pp = V(0.3, 0.06 + 0.02 * Math.sin(t * 2.3), 2.0);
    const m = orbit(u, V(0.3, 1.6, 2.0), 2.3, 2.2, 0.05, 0.02, 0.12, -0.12, { ease: ease.sine, tgt: V(0.3, 1.95, 2.0) });
    PP.root.visible = true;
    pose(PP, t, { pos: pp, yaw: 0, look: m.pos, lookW: 1, armsOut: 0.12, headTilt: -0.1 });
    pup.set(1);
    return { pos: m.pos.add(breathe(t, 1, 26)), tgt: m.tgt, fov: 40, ap: 0.0016,
      light: () => { cold(0.035); flashlight(V(0.6, 1.35, 4.6), chest(PP).add(V(0, 0.3, 0)), 10, 0.32); L.spot(L.rim, V(-1.0, 2.8, -1.0), head(PP), 30, 0x8a63ff); L.ac(0, V(1.8, 0.3, 3.5), V(0.3, 1.8, 2.0), 10, 0xff3a9a, 0.5); } };
  } });
  // ---------- tablet: caixinha de musica ----------
  const musicLeft = t => clamp(1 - (t - 22.9) / 1.15);            // zera em 24,05 ("zerar")
  const tabShot = (name, a, b) => SH.push({ a, b, name, vis: ['puppet'], fn: (t, lt, u) => {
    lidAt(19);   // tampa no chao
    PP.root.visible = true; pose(PP, t, { pos: V(BX.x, -1.2 + 0.03 * Math.sin(t * 2), BX.z), yaw: -2.62, look: feedCam.position, lookW: 0.6 }); pup.set(0);
    PP.root.visible = musicLeft(t) <= 0.0 && t > 24.3;                // so aparece na camera quando a musica acaba
    tab.update(t, musicLeft(t));
    const k = ease.cruise((t - 23.06) / 1.46);
    tab.group.position.set(0.42, 1.22 + 0.006 * Math.sin(t * 1.3), 5.95); tab.group.rotation.set(-0.32, 0, 0); tab.group.updateMatrixWorld(true);
    const foc = tab.group.localToWorld(V(-0.02, -0.03, 0)); const nrm = V(0, 0, 1).applyQuaternion(tab.group.quaternion);
    const p2 = foc.clone().addScaledVector(nrm, mix(0.84, 0.74, k)).add(V(0, 0.02, 0));
    return { pos: p2.add(breathe(t, 0.6, 27)), tgt: foc, fov: 64, ap: 0.0012, focus: p2.distanceTo(foc),
      fx: g => { if (musicLeft(t) <= 0) g.uShake.value.set(0.002 * Math.sin(t * 70), 0); },
      light: () => { cold(0.035); L.pt(0, V(0.42, 1.5, 5.6), 0.5, 0x9fc4ff, 1.5); L.pt(1, V(0.4, 2.8, 4.8), 0.6, 0x8090b0, 5);
        L.pt(2, V(29.0, 2.8, -14.2), 5, 0xd8e4ff, 6); L.pt(3, V(31.5, 2.5, -12.6), 2, 0x8a63ff, 4); },
      pre: () => { tab.group.visible = false; tab.render(); tab.group.visible = true; } };
  } });
  tabShot('f2_tablet', 23.06, 24.02); tabShot('f2_tablet_zero', 24.02, 24.52);
  // ---------- Puppet brota no escritorio e ataca ----------
  const offP = V(0.35, 0.05, 3.25);
  SH.push({ a: 24.52, b: 25.50, name: 'f2_brota', vis: ['puppet'], fn: (t, lt, u) => {
    const on = t > 24.58; const m = dolly(u, V(0.42, 1.5, 6.4), V(0.42, 1.52, 6.05), V(0.35, 1.5, 3.3), { ease: ease.cruise });
    PP.root.visible = on; pose(PP, t, { pos: offP.clone().add(V(0, 0.03 * Math.sin(t * 2.2), 0)), yaw: 0, look: m.pos, lookW: 1, armsOut: 0.2, headTilt: 0.12 * e_io((t - 24.9) / 0.4) });
    pup.set(on ? 1 : 0);
    const fl = on && t < 24.8 ? (Math.sin(t * 90) > 0 ? 1 : 0.25) : 1;
    return { pos: m.pos.add(breathe(t, 1, 28)), tgt: m.tgt, fov: 46, ap: 0.0012, focus: 3.2, shake: impact(t, 24.58, 0.012, 9),
      fx: g => { g.uStatic.value = t < 24.66 && t > 24.56 ? 0.6 : 0; },
      light: () => { cold(0.035); L.pt(0, V(0.4, 2.85, 4.4), 0.5 * fl, 0xc8d6ff, 6); flashlight(V(0.6, 1.3, 6.4), V(0.35, 1.5, 3.3), 10 * fl, 0.4); L.spot(L.rim, V(0.3, 2.9, 0.8), head(PP), 30, 0x8a63ff); L.ac(0, V(-1.2, 0.3, 4.2), V(0.35, 1.8, 3.3), 12 * fl, 0xff3a9a, 0.5); } };
  } });
  // "e te mata na hora": POV atras da mesa — ela avanca por cima da mesa e o rosto ENCHE a tela; tremor forte
  SH.push({ a: 25.50, b: 26.94, name: 'f2_mata', vis: ['puppet'], fn: (t, lt, u) => {
    const lunge = e_io((t - 25.9) / 0.34);
    const camP = V(0.12, 1.62, mix(5.4, 4.95, lunge));
    const pp = offP.clone().add(V(-0.32 * lunge, 0.03 * Math.sin(t * 2.2) + 0.2 * lunge, 0.4 * lunge));
    pose(PP, t, { pos: pp, yaw: 0, look: camP, lookW: 1, armsOut: mix(0.2, 0.28, lunge), lean: 0.62 * lunge, headTilt: 0.12 - 0.12 * lunge + 0.03 * Math.sin(t * 40) * lunge,
      arms: c => { if (lunge > 0) for (const s of ['L', 'R']) c.add('bip_upperarm_' + s, qAxis(V(1, 0, 0), -0.55 * lunge)); } });
    pup.set(1 + 0.6 * lunge);
    const tg = V().lerpVectors(V(0.35, 1.55, 3.3), head(PP).add(V(0, -0.05, 0)), lunge);
    return { pos: camP.clone().add(breathe(t, 1.4, 29)), tgt: tg, fov: mix(46, 50, lunge), ap: 0.0016, shake: impact(t, 26.1, 0.05, 4.5),
      fx: g => { g.uStatic.value = t > 26.55 ? clamp((t - 26.55) / 0.08) : 0; g.uFade.value = t > 26.8 ? clamp((t - 26.8) / 0.1) : 0; g.uCA.value = 0.0012 + 0.006 * lunge; },
      light: () => { cold(0.035); L.pt(0, V(0.4, 2.85, 4.4), 0.5, 0xc8d6ff, 6); flashlight(V(0.6, 1.3, 5.6), head(PP), 10, 0.5); L.spot(L.rim, V(0.3, 2.9, 1.2), head(PP), 30, 0x8a63ff); L.ac(0, V(-1.2, 0.3, 4.2), head(PP), 14, 0xff3a9a, 0.5); } };
  } });
  return SH;
}
function e_in3(x) { x = clamp(x); return x * x * x; }
