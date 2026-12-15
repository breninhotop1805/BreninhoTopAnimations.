// Video 5 — oficina do Henry (backstage.glb, escala 1,85 na origem). Sala x -2,0..2,23, z -3,15..3,56, teto 2,89;
// bancada (Wood) x -0,64..0,39, z -0,6..1,59, tampo 1,16; estantes na parede -x (x<-1,27, z -1,24..1,94) e no fundo (z<-2,4);
// porta (folha) x 1,55..2,29, z -1,97..-0,81. Plantas tecnicas desenhadas (canvas) sobre a bancada, luminaria pendurada.
import * as THREE from 'three';
import { clamp, mix, e_io, smooth } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head, chest } from '../v2/common.js';
import { path, whip5, rl } from './cam5.js';
import { glowSprite, makePuppetEyes } from './ext.js';

function blueprint(kind) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 700; const g = cv.getContext('2d');
  g.fillStyle = '#1a4a86'; g.fillRect(0, 0, 1024, 700);
  g.strokeStyle = 'rgba(190,220,255,0.18)'; g.lineWidth = 1; for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 700); g.stroke(); } for (let y = 0; y < 700; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.strokeStyle = '#e8f2ff'; g.fillStyle = '#e8f2ff'; g.lineWidth = 4; g.strokeRect(24, 24, 976, 652); g.lineWidth = 3;
  const dim = (x0, y0, x1, y1, txt) => { g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.font = '18px monospace'; g.fillText(txt, (x0 + x1) / 2 + 6, (y0 + y1) / 2 - 6); g.lineWidth = 3; };
  if (kind === 'fred') {
    // urso: cabeca com orelhas e cartola, corpo, bracos, pernas + vista do mecanismo de travas
    g.beginPath(); g.arc(330, 190, 78, 0, 7); g.stroke(); g.beginPath(); g.arc(268, 118, 26, 0, 7); g.stroke(); g.beginPath(); g.arc(392, 118, 26, 0, 7); g.stroke();
    g.strokeRect(300, 70, 60, 40); g.strokeRect(286, 106, 88, 10); g.beginPath(); g.ellipse(330, 222, 34, 22, 0, 0, 7); g.stroke();
    g.beginPath(); g.arc(305, 178, 9, 0, 7); g.arc(355, 178, 9, 0, 7); g.fill();
    g.strokeRect(258, 275, 144, 180); g.strokeRect(210, 285, 44, 140); g.strokeRect(406, 285, 44, 140); g.strokeRect(272, 460, 52, 150); g.strokeRect(336, 460, 52, 150);
    g.beginPath(); g.moveTo(286, 330); g.lineTo(374, 330); g.moveTo(330, 280); g.lineTo(330, 450); g.stroke();
    dim(470, 70, 470, 610, '2.2 m'); g.beginPath(); g.arc(700, 300, 120, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(700 + Math.cos(a) * 120, 300 + Math.sin(a) * 120); g.lineTo(700 + Math.cos(a) * 140, 300 + Math.sin(a) * 140); g.stroke(); }
    g.beginPath(); g.arc(700, 300, 40, 0, 7); g.stroke(); g.font = 'bold 22px monospace'; g.fillText('SPRING LOCK', 630, 470);
    g.font = 'bold 40px monospace'; g.fillText('FREDBEAR — MODEL 01', 560, 90);
  } else {
    // marionete: figura alta e fina, mascara com bochechas e lagrimas, listras nos bracos
    g.beginPath(); g.ellipse(330, 150, 56, 70, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(305, 140, 9, 0, 7); g.arc(355, 140, 9, 0, 7); g.fill();
    g.beginPath(); g.arc(290, 175, 12, 0, 7); g.stroke(); g.beginPath(); g.arc(370, 175, 12, 0, 7); g.stroke(); g.beginPath(); g.arc(330, 185, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.beginPath(); g.moveTo(305, 150); g.lineTo(305, 185); g.moveTo(355, 150); g.lineTo(355, 185); g.stroke();
    g.strokeRect(312, 222, 36, 34); g.beginPath(); g.moveTo(300, 260); g.lineTo(360, 260); g.lineTo(350, 450); g.lineTo(310, 450); g.closePath(); g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(330 + s * 30, 270); g.lineTo(330 + s * 90, 460); g.stroke(); for (let k = 0; k < 6; k++) { const y = 300 + k * 26; g.beginPath(); g.moveTo(330 + s * (36 + k * 8), y); g.lineTo(330 + s * (48 + k * 8), y); g.stroke(); } g.beginPath(); g.moveTo(330 + s * 14, 450); g.lineTo(330 + s * 22, 640); g.stroke(); }
    for (const y of [290, 330, 370]) { g.beginPath(); g.arc(330, y, 8, 0, 7); g.stroke(); }
    dim(470, 80, 470, 640, '2.35 m');
    g.font = 'bold 40px monospace'; g.fillText('THE PUPPET', 600, 100); g.font = 'bold 28px monospace'; g.fillText('SECURITY UNIT', 600, 150);
    g.font = '24px monospace'; ['- tracks the wristband', '- watches the children', '- PROTECT: CHARLIE'].forEach((s, i) => g.fillText(s, 600, 220 + i * 40));
    g.strokeRect(620, 360, 200, 120); g.fillText('WRIST', 680, 430);
  }
  g.font = 'italic bold 44px cursive, serif'; g.fillStyle = '#ffffff'; g.fillText('H. Emily', 760, 640); g.lineWidth = 2; g.beginPath(); g.moveTo(750, 652); g.lineTo(960, 646); g.stroke();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
function makeHud(cam, scene) {
  scene.add(cam);
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.userData.noCheck = true; m.visible = false; cam.add(m);
  return { draw(fn) { g.clearRect(0, 0, 540, 960); g.globalAlpha = 1; fn(g, 540, 960); tex.needsUpdate = true; m.visible = true; const d = 0.06; m.position.set(0, 0, -d); const h = 2 * d * Math.tan(cam.fov * Math.PI / 360); m.scale.set(h * cam.aspect, h, 1); },
    off() { m.visible = false; } };
}

export async function build(ctx) {
  const { C, L, scene, map, cam } = ctx;
  const FB = C.fredbear, SB = C.sbonnie, CH = C.charlie, PU = C.puppet;
  map.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; o.castShadow = true; const m = o.material;
    if (m.name === 'Wall') { m.color.setScalar(0.42); m.roughness = 0.92; } if (m.name === 'Wood') m.color.multiplyScalar(0.7); });
  // plantas sobre a bancada (tampo 1,16) + papel solto, lapis, regua
  const BP = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.59).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: blueprint('fred'), roughness: 0.9, color: 0x9a9a9a }));
  BP.position.set(-0.13, 1.168, 0.55); BP.rotation.y = 0.06; BP.receiveShadow = true; scene.add(BP);
  const texPup = blueprint('pup'), texFred = BP.material.map;
  const paper2 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9d2c0, roughness: 0.9 }));
  paper2.position.set(0.12, 1.166, 1.22); paper2.rotation.y = -0.4; scene.add(paper2);
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 8).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe0b020, roughness: 0.5 }));
  pencil.position.set(0.2, 1.176, 0.42); pencil.rotation.y = 0.7; scene.add(pencil);
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.004, 0.035), new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 0.7, roughness: 0.3 }));
  ruler.position.set(-0.45, 1.172, 0.9); ruler.rotation.y = 0.3; scene.add(ruler);
  // luminaria pendurada (fio + cupula + lampada)
  const LMP = V(-0.12, 2.18, 0.55);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x2e3b2a, metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide }));
  shade.position.copy(LMP).add(V(0, 0.06, 0)); scene.add(shade);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.6, 6), new THREE.MeshStandardMaterial({ color: 0x111111 })); cord.position.copy(LMP).add(V(0, 0.44, 0)); scene.add(cord);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff2d8 })); bulb.position.copy(LMP); scene.add(bulb);
  const bulbG = glowSprite(0xffe6b8, 0.6); bulbG.position.copy(LMP); scene.add(bulbG);
  const hud = makeHud(cam, scene);
  const PE = makePuppetEyes(PU, scene);
  ctx.extraReset = () => { hud.off(); PE.eyes(0); BP.material.map = texFred; };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);

  const FBP = V(-0.62, 0, -2.05), SBP = V(0.62, 0, -2.0), PUP = V(-1.0, 0, -1.55);
  const statue = (c, t, p, yaw, tilt) => pose(c, t, { pos: p, yaw, breathe: 0, twitch: false, expr: 0, headTilt: tilt, arms: cc => { for (const s of ['L', 'R']) cc.add('bip_lowerarm_' + s, qAxis(V(1, 0, 0), -0.12)); } });
  const warm = (I = 1) => { L.hemi.intensity = 0.05; L.hemi.color.set(0x6a5a48); L.hemi.groundColor.set(0x0a0806);
    L.spot(L.key, LMP.clone().add(V(0, -0.02, 0)), V(-0.13, 1.1, 0.55), 9 * I, 0xffc98a, 0.95); L.key.penumbra = 0.7;
    L.pt(0, LMP.clone().add(V(0, -0.1, 0)), 1.1 * I, 0xffc98a, 5); L.spot(L.rim, V(1.9, 2.6, -2.9), V(-0.2, 1.4, -2.0), 22, 0x6f8bff, 0.75);
    L.pt(1, V(1.6, 2.3, 2.8), 0.9, 0x8aa0ff, 6); L.fill.position.set(0.6, 1.6, 2.6); L.fill.intensity = 0.35; };

  const SH = [];
  // ===== 3) 7,40 – 11,36 "Ela era filha do Henry, o genio que construiu os primeiros animatronicos."
  // do branco: a lampada; TILT DESCENDO ate a planta assinada "H. Emily" (Henry 8,38); TRAVELLING lateral + subida revela
  // Fredbear e Spring Bonnie (animatronicos 10,34) com a Charlie olhando pra eles; chicote sai
  const CHA = V(0.74, 0, 0.05);
  SH.push({ a: 7.40, b: 11.36, name: 'oficina', vis: ['fredbear', 'sbonnie', 'charlie'], seen: { fredbear: [9.9, 11.2], sbonnie: [9.9, 11.2] }, noMove: 1, fn: (t) => {
    BP.material.map = texFred;
    statue(FB, t, FBP, 0.12, 0.05); statue(SB, t, SBP, -0.14, -0.06);
    const K = [
      { t: 7.40, p: V(0.35, 1.45, 1.5), l: LMP, f: 46 },
      { t: 8.25, p: V(0.18, 1.72, 1.3), l: V(-0.1, 1.17, 0.62), f: 44 },
      { t: 9.0, p: V(0.55, 1.66, 1.55), l: V(-0.05, 1.2, 0.55), f: 44 },
      { t: 10.2, p: V(1.35, 1.75, 2.1), l: V(0.0, 1.45, -1.2), f: 46 },
      { t: 11.36, p: V(1.25, 2.05, 2.75), l: V(-0.05, 1.5, -1.9), f: 46 }];
    const r = path(t, K, { v1: true });
    pose(CH, t, { pos: CHA, yaw: Math.PI + 0.25, look: head(FB).lerp(head(SB), 0.5 + 0.4 * Math.sin(t * 0.9)), lookW: 0.9, breathe: 0.7, expr: 0.6 });
    r.whip = whip5(t, 7.40, 11.36, 0, 1, 0.3, 0.24);
    r.ap = 0.0016; r.dust = 0.8; r.shaft = 0.5;
    r.light = () => warm(1);
    r.fx = g => { g.uFlash.value = 0.95 * (1 - smooth((t - 7.40) / 0.35)); };
    return r;
  } });

  // ===== 7) 20,96 – 27,44 "O que poucos lembram e que a marionete original era um robo de seguranca, programado pelo pai dela
  // justamente pra protege-la." do branco do raio: o papel da planta da Puppet; GRUA SUBINDO + tilt revela a Puppet desligada;
  // varredura de HUD no "seguranca" (23,86); olhos ligam no "programado" (24,52); a Charlie entra ao lado ("protege-la" 26,68);
  // ORBITA e push final nos olhos (match-cut com a Puppet saindo na chuva)
  const CW = planWalk(CH, { p0: V(1.05, 0, -1.0), p1: V(-1.05, 0, -0.78), t0: 25.3, t1: 26.85, step: 0.42 });
  SH.push({ a: 20.96, b: 27.44, name: 'robo', vis: ['puppet', 'fredbear', 'sbonnie', 'charlie'], seen: { puppet: [21.8, 27.44], charlie: [26.6, 27.0] }, noMove: 1, fn: (t) => {
    BP.material.map = texPup;
    statue(FB, t, FBP, 0.12, 0.05); statue(SB, t, SBP, -0.14, -0.06);
    const boot = smooth(rl(t, 24.52, 24.85)), wake = smooth(rl(t, 24.6, 25.4));
    pose(PU, t, { pos: PUP, yaw: 0.35, breathe: 0.25 * wake, twitch: false, expr: 0, headTilt: 0.18 * (1 - wake),
      look: t > 26.2 ? head(CH) : undefined, lookW: 0.8 * smooth(rl(t, 26.2, 26.9)),
      arms: c => { for (const s of ['L', 'R']) c.add('bip_upperarm_' + s, qAxis(V(0, 0, 1), (s === 'L' ? -1 : 1) * 0.08)); } });
    pose(CH, t, { walk: CW, look: head(PU), lookW: 0.9 * smooth(rl(t, 26.3, 26.85)), breathe: 0.7, expr: 0.6 });
    const PF = V(Math.sin(0.35), 0, Math.cos(0.35)), pe = () => PU.wp('bip_eye_L').lerp(PU.wp('bip_eye_R'), 0.5).lerp(PU.wp('bip_mask'), 0.3);
    const K = [
      { t: 20.96, p: V(-0.12, 1.6, 0.6), l: V(-0.12, 1.16, 0.5), f: 50 },
      { t: 22.2, p: V(0.6, 1.8, 1.5), l: () => chest(PU).add(V(0, 0.2, 0)), f: 48 },
      { t: 23.9, p: V(0.75, 1.95, 1.0), l: () => chest(PU).add(V(0, 0.35, 0)), f: 44 },
      { t: 25.6, p: V(0.55, 1.6, 0.05), l: () => chest(PU).add(V(0.2, 0.25, 0)), f: 46 },
      { t: 26.8, p: V(-0.98, 1.3, 1.1), l: () => head(PU).lerp(head(CH), 0.5), f: 50 },
      { t: 27.44, p: () => pe().addScaledVector(PF, 0.75).add(V(0, 0.04, 0)), l: pe, f: 34 }];
    const r = path(t, K, { v1: true });
    r.ap = 0.0014; r.dust = 0.8; r.shaft = 0.4;
    r.light = () => warm(1);
    r.fx = g => { g.uFlash.value = 0.95 * (1 - smooth((t - 20.96) / 0.3)); };
    const scan = rl(t, 23.86, 24.5);
    r.pre = () => { PE.eyes(t < 24.52 ? 0 : (t < 24.7 ? (Math.sin(t * 90) > 0 ? 0.9 : 0.1) : 0.8) * boot); PE.place(r.pos);
      if (t > 23.86 && t < 25.2) hud.draw((g, W, H) => {
        g.globalAlpha = 1 - smooth((t - 24.9) / 0.3);
        const p = chest(PU).add(V(0, 0.2, 0)).project(cam); const cx = (p.x + 1) / 2 * W;
        const hp = head(PU).add(V(0, 0.25, 0)).project(cam), fp = PU.wp('bip_foot_L').project(cam); const y0 = (1 - hp.y) / 2 * H, y1 = (1 - fp.y) / 2 * H;
        const yl = mix(y0, y1, e_io(clamp(scan))); g.strokeStyle = '#7dffb0'; g.lineWidth = 3; g.shadowColor = '#7dffb0'; g.shadowBlur = 12;
        g.beginPath(); g.moveTo(cx - 150, yl); g.lineTo(cx + 150, yl); g.stroke();
        g.lineWidth = 2; const bw = 170; g.strokeRect(cx - bw / 2, y0, bw, y1 - y0);
        g.shadowBlur = 0; g.fillStyle = '#7dffb0'; g.font = 'bold 26px monospace'; g.fillText('SECURITY UNIT', cx - bw / 2, y0 - 34);
        g.font = '20px monospace'; g.fillText(t > 24.52 ? 'STATUS: ONLINE' : 'STATUS: OFFLINE', cx - bw / 2, y0 - 10); });
      else hud.off(); };
    return r;
  } });
  return SH;
}
