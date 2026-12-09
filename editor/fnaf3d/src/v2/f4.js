// V2 — FNaF 4 (escala 1.0), 41,7–49,62: quarto. Nightmare Fredbear (2,55 m) pode vir por QUALQUER porta, pelo
// armario ou de cima da cama. Quarto: x -3,43..3,43, z -6..2, teto 3; portas laterais (x ±3,48, z -1,94..-3,32,
// vao 2,39 m) para os corredores; armario a frente (z < -6,1, roupas penduradas na entrada); cama atras
// (x -1,57..1,57, z -1,78..2, colchao a 0,75).
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, noise1 } from '../core.js';
import { qAxis } from '../rig.js';
import { pose } from '../anim.js';
import { V, head, chest } from './common.js';
import { seq, whip, impact } from './cam2.js';

function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const S = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; });
  return { set(c, camP, I, size = 0.08) { ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = S[i]; s.visible = I > 0.01; if (!s.visible) return; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), 0.05)); s.scale.setScalar(size); s.material.opacity = I; }); },
    off() { S.forEach(s => (s.visible = false)); } };
}

export async function build(ctx) {
  const { C, L, map, scene } = ctx; const NF = C.nfredbear;
  let door = null, handle = null, doorR = null, handleR = null;
  map.traverse(o => { if (!o.isMesh) return; if (o.name === 'BDoor_Left_Doorframe_0') door = o; if (o.name === 'BDoor_Left_DoorHandle_0') handle = o;
    if (o.name === 'BDoor_Right_Doorframe_0') doorR = o; if (o.name === 'BDoor_Right_DoorHandle_0') handleR = o;
    if (/Bed|Dresser|Table|Lamp|Doorframe/.test(o.name)) o.castShadow = true;
    if (/^Clothes/.test(o.name)) o.visible = false; });   // fiel ao jogo: armario sem roupas nem barra de cabide
  const hinge = new THREE.Group(); hinge.position.set(-3.48, 0, -1.94); scene.add(hinge); hinge.updateMatrixWorld(true); if (door) hinge.attach(door); if (handle) hinge.attach(handle);
  const hingeR = new THREE.Group(); hingeR.position.set(3.48, 0, -1.94); scene.add(hingeR); hingeR.updateMatrixWorld(true); if (doorR) hingeR.attach(doorR); if (handleR) hingeR.attach(handleR);
  const doors = (l, r) => { hinge.rotation.y = -1.75 * l; hingeR.rotation.y = 1.75 * r; hinge.updateMatrixWorld(true); hingeR.updateMatrixWorld(true); };
  const gE = glints(scene, 0xffe3b0);
  const night = (I = 0.05) => { L.hemi.intensity = I; L.hemi.color.set(0x3a4a90); L.hemi.groundColor.set(0x08060a); };
  const moon = (I = 1) => { L.ac(0, V(-2.6, 3.0, 1.6), V(0.5, 0.0, -3.5), 16 * I, 0x5a7cff, 0.55); L.ac(1, V(2.8, 0.3, -1.0), V(0.5, 2.0, -4.5), 9 * I, 0xff3a8a, 0.6); };
  const torch = (p, tg, I, ang = 0.32) => { L.spot(L.key, p, tg, I, 0xeef2ff, ang); L.key.penumbra = 0.5; L.key.distance = 20; };
  const ROOM = V(0, 1.55, -2.7);
  const flash = (t, t0) => (t < t0 ? 0 : (t - t0 < 0.05 ? 0.6 : (t - t0 < 0.09 ? 0 : 1)));        // clique da lanterna com tremida
  const nfPose = (t, pos, yaw, look, o = {}) => (headOnly(false), pose(NF, t, Object.assign({ pos, yaw, look, lookW: 1, brow: -0.9, lid: 0.15, ears: 1, expr: 1, breathe: 1.1 }, o)));
  // so a cabeca (cama): esconde tudo que nao pende do osso da cabeca
  const headSet = new Set(); NF.bones['bip_head'].traverse(o => { if (o.isMesh) headSet.add(o); });
  const bodyMeshes = []; NF.root.traverse(o => { if (o.isMesh && !headSet.has(o) && !o.userData.guardProxy) bodyMeshes.push(o); });
  const headOnly = on => { for (const m of bodyMeshes) m.visible = !on; NF.headOnly = on; };
  const headBox = () => { const b = new THREE.Box3(); for (const m of headSet) if (m.visible) b.expandByObject(m); return b; };
  map.traverse(o => { if (o.isMesh && /^(Table|Lamp)_(Left|Right)/.test(o.name)) o.visible = false; });   // REGRA: sem a gaveta/mesa do corredor (NF atravessava)
  const SH = [];
  ctx.checkAllow = (n, o, p) => n === null && ((/f4_porta|f4_rosto|intro_nf/.test(window.APP._shot.name) && /Door/.test(o.name)) || (window.APP._shot.name === 'f4_armario' && /Clothes/.test(o.name)));

  // ======================= INTRO 4/5 (3,70 – 4,93): lanterna acende e o Nightmare Fredbear esta na porta =======================
  const hL = V(-5.05, 0, -2.62), hR = V(5.05, 0, -2.62);
  SH.push({ a: 3.7, b: 4.93, name: 'intro_nfredbear', vis: ['nfredbear'], fn: (t, lt, u) => {
    doors(1, 0);
    const P = V(-4.45, 0, -2.62);
    const r = seq(t, [
      { t: 3.7, p: V(-0.8, 1.2, -3.15), l: () => head(NF).add(V(0, -0.25, 0)), f: 44, dr: V(-0.45, 0.12, 0.05) },
    ], { seed: 46, hand: 1.1 });
    const tn = e_io((t - 3.95) / 0.45);
    nfPose(t, P, Math.PI / 2, r.pos, { crouch: 0.3, lean: 0.1 + 0.12 * tn, lookW: mix(0.4, 1, tn), jaw: 0.3 * Math.sin(Math.PI * clamp((t - 4.35) / 0.55)), headTilt: 0.16 * tn });
    const fl = flash(t, 3.78);
    r.ap = 0.0012;
    r.light = () => { night(); moon(0.8); const hp = head(NF);
      torch(r.pos.clone().add(V(0.15, -0.25, 0.1)), chest(NF).lerp(hp, 0.5), 36 * fl, 0.3);
      L.spot(L.rim, V(-6.0, 2.8, -5.5), hp, 36, 0x6a5cff, 0.55); L.pt(0, V(-5.0, 2.6, -1.0), 0.8, 0xffa860, 4); L.pt(1, V(0, 2.7, -2.0), 0.6, 0x8aa0ff, 6); };
    gE.set(NF, r.pos, (1 - fl) * 0.7, 0.07);
    return r;
  } });

  // ======================= "No FNAF 4 e o Nightmare Fredbear": porta esquerda (41,7 – 42,7) + rosto (42,7 – 43,74) =======================
  SH.push({ a: 41.7, b: 42.7, name: 'f4_porta', vis: ['nfredbear'], seen: { nfredbear: [42.3, 42.7] }, fn: (t, lt, u) => {
    doors(e_io((t - 41.95) / 0.55), 0);
    const r = seq(t, [
      { t: 41.7, p: ROOM.clone().add(V(0.6, 0.05, 0.3)), l: V(-3.4, 1.3, -2.6), f: 50, dr: V(-0.45, 0, -0.05) },
    ], { seed: 41, hand: 1.2 });
    nfPose(t, hL, Math.PI / 2, r.pos, { crouch: 0.32, lean: 0.12, lookW: 0.8 });
    r.whip = whip(t, 41.7, 42.7, 1, 0); r.ap = 0.0012;
    r.light = () => { night(); moon(0.8); const hp = head(NF);
      L.spot(L.rim, V(-6.0, 2.8, -5.5), hp, 36, 0x6a5cff, 0.55); L.pt(0, V(-5.0, 2.6, -1.0), 0.8, 0xffa860, 4); L.pt(1, V(0, 2.7, -2.0), 0.6, 0x8aa0ff, 6); };
    gE.set(NF, r.pos, 0.7 * clamp((t - 42.2) / 0.3), 0.07);
    return r;
  } });
  SH.push({ a: 42.7, b: 43.74, name: 'f4_rosto', vis: ['nfredbear'], fn: (t, lt, u) => {
    doors(1, 0);
    // contra-plano baixo, de dentro do quarto colado no batente: lanterna acende no rosto dele
    const r = seq(t, [
      { t: 42.7, p: V(-2.2, 1.0, -3.05), l: () => head(NF).add(V(0, -0.2, 0)), f: 42, dr: V(-0.15, 0.12, 0.02) },
      { t: 42.98, d: 0.5, e: 'settle', p: V(-2.85, 1.5, -2.7), l: () => head(NF).add(V(0, -0.08, 0)), f: 36, dr: V(-0.03, 0, 0) },
    ], { seed: 47, hand: 1.2 });
    nfPose(t, hL, Math.PI / 2, r.pos, { crouch: 0.32, lean: 0.12 + 0.1 * e_io((t - 43.05) / 0.3), jaw: 0.2 * e_io((t - 43.1) / 0.2), headTilt: 0.12 * e_io((t - 43.15) / 0.3) });
    const fl = flash(t, 42.72);
    r.whip = whip(t, 42.7, 43.74, 0, 1); r.ap = 0.0012;
    r.light = () => { night(); moon(0.8); const hp = head(NF);
      torch(r.pos.clone().add(V(0.15, -0.25, 0.1)), chest(NF).lerp(hp, 0.5), 38 * fl, 0.3);
      L.spot(L.rim, V(-6.0, 2.8, -5.5), hp, 36, 0x6a5cff, 0.55); L.pt(0, V(-5.0, 2.6, -1.0), 0.8, 0xffa860, 4); L.pt(1, V(0, 2.7, -2.0), 0.6, 0x8aa0ff, 6); };
    gE.set(NF, r.pos, (1 - fl) * 0.7, 0.07);
    return r;
  } });

  // ======================= "os outros escolhem apenas um caminho": corredor esquerdo, corredor direito (43,74 – 45,62) =======================
  const hallShot = (a, b, side, name, seed) => SH.push({ a, b, name, vis: ['nfredbear'], fn: (t, lt, u) => {
    doors(1, 1);
    const x = side;
    const P = (x < 0 ? hL : hR).clone().add(V(1.1 * x, 0, 0)), yaw = x < 0 ? Math.PI / 2 : -Math.PI / 2;   // REGRA: o personagem sempre aparece (no fundo do corredor)
    const r = seq(t, [
      { t: a, p: V(1.0 * x, 1.55, -3.2), l: V(5.5 * x, 1.2, -2.6), f: 50, dr: V(0.6 * x, 0.0, 0.05) },
    ], { seed, hand: 1.0 });
    nfPose(t, P, yaw, r.pos, { crouch: 0.2, lean: 0.1, jaw: 0.08, headTilt: 0.1 * x });
    r.whip = whip(t, a, b, side, side); r.ap = 0.001;
    r.light = () => { night(0.06); moon(); L.pt(0, V(5.0 * x, 2.6, -2.6), 1.2, 0xffa860, 4); L.pt(2, V(0, 2.7, -2.0), 0.7, 0x8aa0ff, 6);
      torch(r.pos.clone().add(V(0.15, -0.3, 0)), r.tgt, 24, 0.34); L.spot(L.rim, P.clone().add(V(1.2 * x, 2.8, -1.5)), head(NF), 40, 0x6a5cff, 0.55); };
    gE.set(NF, r.pos, 0.5, 0.07);
    return r;
  } });
  hallShot(43.74, 44.68, -1, 'f4_caminhoE', 42);
  hallShot(44.68, 45.62, 1, 'f4_caminhoD', 48);

  // ======================= "ele pode vir por qualquer porta": direita (45,62 – 46,2), esquerda (46,2 – 46,78) =======================
  const anyDoor = (a, b, right, name, seed) => SH.push({ a, b, name, vis: ['nfredbear'], fn: (t, lt, u) => {
    doors(1, 1);
    const P = right ? hR : hL, yaw = right ? -Math.PI / 2 : Math.PI / 2, x = right ? 1 : -1;
    const r = seq(t, [
      { t: a, p: V(2.4 * x, 1.5, -2.62), l: () => head(NF).add(V(0, -0.15, 0)), f: 42, dr: V(0.22 * x, 0.02, 0) },
    ], { seed, hand: 1.3 });
    nfPose(t, P, yaw, r.pos, { crouch: 0.32, lean: 0.18, jaw: right ? 0.1 : 0.22 * e_io((t - 46.3) / 0.2), headTilt: right ? -0.12 : 0.15 });
    const fl = flash(t, a + 0.02);
    r.whip = whip(t, a, b, x, x); r.ap = 0.0012;
    r.light = () => { night(0.07); moon(1.2); const hp = head(NF); torch(r.pos.clone().add(V(0.15, -0.25, 0.05)), chest(NF).lerp(hp, 0.5), 40 * Math.max(fl, 0.25), 0.3);
      L.spot(L.rim, P.clone().add(V(right ? 1.2 : -1.2, 2.8, -2.8)), hp, 55, 0x6a5cff, 0.55); L.pt(0, P.clone().add(V(0, 2.6, 1.5)), 0.8, 0xffa860, 4); };
    gE.set(NF, r.pos, (1 - fl) * 0.6, 0.07);
    return r;
  } });
  anyDoor(45.62, 46.2, true, 'f4_qualquerD', 43);
  anyDoor(46.2, 46.78, false, 'f4_qualquerE', 49);

  // ======================= "pelo armario": ele se ergue por tras das roupas (46,78 – 48,06) =======================
  const cP = V(0.25, 0, -7.3);
  SH.push({ a: 46.78, b: 48.06, name: 'f4_armario', vis: ['nfredbear'], fn: (t, lt, u) => {
    doors(1, 1);
    const rise = e_io((t - 47.05) / 0.7);
    const r = seq(t, [
      { t: 46.78, p: V(0.3, 1.5, -2.9), l: V(0.3, 1.4, -7.0), f: 48, dr: V(0, 0.03, -0.5) },
      { t: 47.3, d: 0.55, e: 'settle', p: V(0.3, 1.85, -4.5), l: () => head(NF).add(V(0, -0.1, 0)), f: 40, dr: V(0, 0, -0.06) },
    ], { seed: 44, hand: 1.1 });
    nfPose(t, cP, 0, r.pos, { crouch: 0.14, lean: mix(0.0, 0.2, rise), lookW: mix(0.3, 1, rise), headTilt: 0.18 * e_io((t - 47.6) / 0.4), jaw: 0.14 * e_out((t - 47.75) / 0.15) });
    r.whip = whip(t, 46.78, 48.06, 1, 1); r.ap = 0.0012;
    r.light = () => { night(); moon(0.6); const hp = head(NF); torch(V(0.5, 1.45, -3.2), V(0.3, 1.7, -7.2), 30 * flash(t, 47.32), 0.3);
      L.spot(L.rim, V(0.3, 2.9, -10.5), hp, 30, 0x6a5cff, 0.55); L.pt(0, V(0.3, 2.6, -8.5), 0.7, 0xffa860, 3.5); };
    gE.set(NF, r.pos, 0.55 * rise, 0.07);
    return r;
  } });

  // ======================= "ou ate mesmo de cima da sua cama" (48,06 – 49,62) =======================
  const bP = V(0.1, 0.755, -0.4);
  SH.push({ a: 48.06, b: 49.62, name: 'f4_cama', vis: ['nfredbear'], fn: (t, lt, u) => {
    doors(1, 1);
    const lunge = e_io((t - 49.12) / 0.24);
    const r = seq(t, [
      // vira de costas pro armario: chicote 180 pra cama
      { t: 48.06, p: V(0.45, 1.5, -3.1), l: bP.clone().add(V(0, 0.32, 0)), f: 40, dr: V(-0.04, -0.03, 0.14) },
      // "cama": ele avanca da cama na lente
      { t: 48.85, d: 0.6, e: 'settle', p: V(0.28, 1.36, -2.15), l: bP.clone().add(V(0, 0.5, -0.25)), f: 34 },
    ], { seed: 45, hand: t > 49.18 ? 2.2 : 1.1 });
    // so a cabeca do Nightmare Fredbear em cima da cama, encarando; no "cama" ela se ergue e abre a boca
    nfPose(t, V(0, 0, 0), Math.PI, r.pos, { breathe: 0, expr: 0.5, jaw: 0.06 + 0.42 * lunge, brow: -1, lid: lunge > 0 ? -0.2 : 0.15, headTilt: 0.28 * (1 - lunge) + 0.04 * Math.sin(t * 2), twitch: false });
    headOnly(true); NF.root.updateMatrixWorld(true);
    { const hb = headBox(), c = hb.getCenter(V()); NF.root.position.add(V(bP.x - c.x, bP.y + 0.012 - hb.min.y + 0.22 * lunge, bP.z - c.z - 0.25 * lunge)); NF.root.updateMatrixWorld(true); }
    r.shake = impact(t, 49.22, 0.04, 6);
    r.whip = whip(t, 48.06, 49.62, -1, 1); r.ap = 0.0012;
    r.light = () => { night(); moon(0.8); const hp = head(NF); torch(r.pos.clone().add(V(0.15, -0.25, 0.05)), chest(NF).lerp(hp, 0.5), 30, 0.34);
      L.spot(L.rim, V(1.9, 2.9, 1.9), hp, 34, 0x6a5cff, 0.55); L.pt(0, V(2.06, 1.15, 1.8), 1.0, 0xffa860, 3); L.ac(1, V(-1.5, 0.3, -1.0), hp, 6, 0xff3a8a, 0.35); };
    gE.set(NF, r.pos, 0.35, 0.06);
    return r;
  } });
  return SH;
}
