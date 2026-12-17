// Video 7 — PRANCHETA AZUL (blueprint): o Glamrock Bonnie como "arte conceitual" — papel azul com grade, malha em linhas
// brancas (wireframe + contorno por casca invertida, tudo com skinning), cotas e carimbo. Sem mapa.
// Plano 'conceito' (11,86–17,60): o desenho gira; em "cortada" (14,66) uma linha vermelha de corte atravessa a cintura,
// carimbo CORTADO, a metade de cima ESCORREGA e some; em "nunca veriamos" (15,85) o desenho se apaga; apagao no fim.
import * as THREE from 'three';
import { clamp, smooth } from '../core.js';
import { pose } from '../anim.js';
import { V } from '../v2/common.js';
import { path, rl } from './cam5.js';
import { armTrack, geo, armsIK } from './sbat.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
function canvasTex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
const PAPER = '#123a86', INK = 'rgba(225,238,255,';

export async function build(ctx) {
  const { C, scene } = ctx;
  const { gbonnie: B } = C;
  ctx.map.visible = false;   // chao padrao do mapa vazio (disco escuro em y 0)
  const renderer = ctx.renderer; renderer.localClippingEnabled = true;
  const CUTY = 1.22;                                   // altura do corte (cintura)
  const keepLow = new THREE.Plane(V(0, -1, 0), CUTY);   // mantem y < CUTY
  const keepHigh = new THREE.Plane(V(0, 1, 0), -CUTY);  // mantem y > CUTY
  const noClip = [];
  // ---- materiais do desenho
  const fillM = new THREE.MeshBasicMaterial({ color: 0x15448f, transparent: true, opacity: 1, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const wireM = new THREE.MeshBasicMaterial({ color: 0xbcd6ff, wireframe: true, transparent: true, opacity: 0.16, depthWrite: false });
  const lineM = new THREE.MeshBasicMaterial({ color: 0xf2f8ff, side: THREE.BackSide, transparent: true, opacity: 1 });
  lineM.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n  transformed += normalize(objectNormal) * 0.011;'); };
  lineM.customProgramCacheKey = () => 'bp_outline';
  const mats = [fillM, wireM, lineM];
  const upMats = mats.map(m => { const c = m.clone(); if (m === lineM) { c.onBeforeCompile = lineM.onBeforeCompile; c.customProgramCacheKey = lineM.customProgramCacheKey; } c.clippingPlanes = [keepHigh]; return c; });
  // troca o material de cada malha pelo preenchimento azul; cria as passadas de arame e contorno (mesmo esqueleto)
  const body = [], upper = [];
  const skinned = []; B.root.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); else if (o.isMesh) o.visible = false; });
  for (const o of skinned) {
    o.material = fillM; body.push(o);
    for (const m of [wireM, lineM]) { const k = new THREE.SkinnedMesh(o.geometry, m); k.bind(o.skeleton, o.bindMatrix); k.frustumCulled = false; k.userData.noCheck = true; o.parent.add(k); k.position.copy(o.position); k.quaternion.copy(o.quaternion); k.scale.copy(o.scale); body.push(k); }
    // metade de cima solta (modo 'detached': a matriz do proprio mesh vira um deslocamento rigido aplicado por cima)
    for (const m of upMats) { const k = new THREE.SkinnedMesh(o.geometry, m); k.bindMode = 'detached'; k.bind(o.skeleton, o.bindMatrix); k.frustumCulled = false; k.matrixAutoUpdate = false; k.userData.noCheck = true; k.visible = false; scene.add(k); upper.push([k, o]); }
  }
  // ---- papel: grade no chao + fundo que encara a camera + cotas/titulo
  const gridTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
    for (let i = 0; i <= 64; i++) { const x = i * w / 64; g.strokeStyle = INK + (i % 8 === 0 ? '0.32)' : '0.12)'); g.lineWidth = i % 8 === 0 ? 2.2 : 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [8, 8]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), new THREE.MeshBasicMaterial({ map: gridTex, fog: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.015; floor.userData.noCheck = true; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: gridTex.clone(), fog: false })); back.material.map.repeat.set(5, 5); back.material.map.needsUpdate = true; back.userData.noCheck = true; scene.add(back);
  const annTex = canvasTex(1024, 1536, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = INK + '0.85)'; g.fillStyle = INK + '0.9)'; g.lineWidth = 3;
    // cota de altura (lado direito)
    const x = 860, y0 = 1420, y1 = 120; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
    for (const y of [y0, y1]) { g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 30, y); g.stroke(); }
    for (const [y, d] of [[y1, 1], [y0, -1]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 12, y + 30 * d); g.lineTo(x + 12, y + 30 * d); g.closePath(); g.fill(); }
    g.save(); g.translate(x + 50, (y0 + y1) / 2); g.rotate(-Math.PI / 2); g.font = 'bold 46px monospace'; g.textAlign = 'center'; g.fillText('2,50 m', 0, 0); g.restore();
    // caixa de titulo (embaixo, esquerda)
    g.lineWidth = 3; g.strokeRect(40, 1270, 560, 220); g.beginPath(); g.moveTo(40, 1350); g.lineTo(600, 1350); g.stroke();
    g.font = 'bold 50px monospace'; g.textAlign = 'left'; g.fillText('GLAMROCK BONNIE', 64, 1330);
    g.font = '34px monospace'; g.fillText('ARTE CONCEITUAL  REV. 0.3', 64, 1400); g.fillText('ESCALA 1:20   FOLHA 07', 64, 1455);
    // chamadas
    g.font = '30px monospace'; for (const [x0, y0_, x1, y1_, s] of [[120, 330, 330, 420, 'ORELHA (ARTIC.)'], [110, 700, 330, 760, 'GUITARRA KEYTAR'], [700, 980, 560, 900, 'PAINEL PEITORAL']]) {
      g.beginPath(); g.moveTo(x0, y0_); g.lineTo(x1, y1_); g.stroke(); g.beginPath(); g.arc(x1, y1_, 7, 0, 6.3); g.fill(); g.fillText(s, x0 - (x0 > 500 ? 220 : 0), y0_ - 14); }
  });
  const ann = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 2.92), new THREE.MeshBasicMaterial({ map: annTex, transparent: true, depthWrite: false, fog: false })); ann.userData.noCheck = true; scene.add(ann);
  // linha de corte (vermelha, tracejada) + carimbo CORTADO
  const cutTex = canvasTex(1024, 32, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,60,50,1)'; for (let x = 0; x < w; x += 48) g.fillRect(x, 10, 30, 12); });
  const cut = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.05), new THREE.MeshBasicMaterial({ map: cutTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); cut.material.color.setScalar(2.2); cut.renderOrder = 9; cut.userData.noCheck = true; scene.add(cut);
  const stampTex = canvasTex(1024, 360, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(235,45,40,0.95)'; g.lineWidth = 18; g.strokeRect(30, 30, w - 60, h - 60); g.lineWidth = 6; g.strokeRect(58, 58, w - 116, h - 116);
    g.fillStyle = 'rgba(235,45,40,0.95)'; g.font = 'bold 190px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CORTADO', w / 2, h / 2 + 8);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.7})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 2 + Math.random() * 4); } });
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.4), new THREE.MeshBasicMaterial({ map: stampTex, transparent: true, depthWrite: false, depthTest: false, fog: false })); stamp.renderOrder = 10; stamp.userData.noCheck = true; scene.add(stamp);
  const extra = [floor, back, ann, cut, stamp];
  ctx.extraReset = () => { extra.forEach(o => (o.visible = false)); upper.forEach(([k]) => (k.visible = false)); body.forEach(o => (o.material.clippingPlanes = noClip)); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);

  const gB = geo(B); const Sy = gB.Sy;
  const L_ = (x, y, z) => V(gB.sxL * x, y, z), R_ = (x, y, z) => V(gB.sxR * x, y, z);
  const AR = armTrack([[11.8, L_(0.62, Sy - 0.7, 0.05), R_(0.62, Sy - 0.7, 0.05)], [13.2, L_(0.66, Sy - 0.62, 0.12), R_(0.66, Sy - 0.62, 0.12)], [14.6, L_(0.62, Sy - 0.7, 0.05), R_(0.62, Sy - 0.7, 0.05)]]);
  const TC = 14.66, KC = [
    { t: 11.86, p: V(1.2, 1.55, 5.2), l: V(0, 1.25, 0), f: 40 },
    { t: 14.5, p: V(0.5, 1.5, 4.7), l: V(0, 1.25, 0), f: 40 },
    { t: 17.6, p: V(-0.4, 1.7, 5.6), l: V(0, 1.2, 0), f: 40 }];
  return [{ name: 'conceito', a: 11.86, b: 17.6, vis: ['gbonnie'], seen: { gbonnie: [11.86, 15.9] },
    fn(t) {
      const cam = path(t, KC);
      [floor, back, ann].forEach(o => (o.visible = true));
      const cutT = sm(t, TC - 0.12, TC + 0.18);          // a linha atravessa
      const slide = sm(t, TC + 0.25, TC + 1.05);          // metade de cima escorrega
      const erase = sm(t, 15.85, 16.6);                    // o desenho se apaga
      const spin = 0.55 * Math.sin((t - 11.86) * 0.9) + (t - 11.86) * 0.32 * (1 - sm(t, TC - 0.2, TC));
      pose(B, t, { pos: V(0, 0, 0), yaw: spin, breathe: 0.6, look: cam.pos, lookW: 0.4 * (1 - cutT), expr: 0, guard: false, twitch: false, arms: armsIK(AR(t)), hands: { L: { curl: 0.3 }, R: { curl: 0.3 } } });
      B.root.updateMatrixWorld(true);
      const op = 1 - erase;
      fillM.opacity = op; wireM.opacity = 0.16 * op; lineM.opacity = op; upMats[0].opacity = op * (1 - slide); upMats[1].opacity = 0.16 * op * (1 - slide); upMats[2].opacity = op * (1 - slide);
      if (t > TC + 0.2) {   // depois do corte: o corpo so de cintura pra baixo + a metade de cima solta
        body.forEach(o => (o.material.clippingPlanes = [keepLow]));
        const off = new THREE.Matrix4().makeTranslation(0.9 * slide, -0.35 * slide * slide, 0.15 * slide).multiply(new THREE.Matrix4().makeRotationZ(-0.35 * slide));
        // pivo na linha de corte
        const piv = new THREE.Matrix4().makeTranslation(0, CUTY, 0), ipiv = new THREE.Matrix4().makeTranslation(0, -CUTY, 0);
        const W = piv.clone().multiply(off).multiply(ipiv);
        for (const [k, o] of upper) { k.visible = slide < 0.999; k.matrix.copy(W).multiply(o.bindMatrix); k.matrixWorld.copy(k.matrix); }
        keepHigh.constant = -CUTY;
      }
      // fundo encara a camera; cotas acompanham o personagem
      const dir = cam.pos.clone().sub(V(0, 1.2, 0)).setY(0).normalize();
      back.position.copy(dir.clone().multiplyScalar(-9).add(V(0, 15.02, 0))); back.lookAt(cam.pos.clone().setY(15.02));
      ann.position.copy(V(0, 1.3, 0).add(dir.clone().multiplyScalar(0.6))); ann.lookAt(cam.pos.clone().setY(1.3));
      ann.material.opacity = (0.35 + 0.65 * sm(t, 12.0, 12.6)) * op;
      cut.visible = t > TC - 0.15 && t < TC + 0.9; if (cut.visible) { const sdx = V().crossVectors(V(0, 1, 0), dir).normalize();
        cut.position.copy(V(0, CUTY, 0).addScaledVector(dir, 0.55).addScaledVector(sdx, -3.2 + 3.2 * cutT)); cut.lookAt(cut.position.clone().add(dir)); cut.material.opacity = 1 - sm(t, TC + 0.5, TC + 0.9); }
      stamp.visible = t > TC + 0.05 && erase < 0.99; if (stamp.visible) { const u = sm(t, TC + 0.05, TC + 0.2); const fw = cam.tgt.clone().sub(cam.pos).normalize();
        stamp.position.copy(cam.pos).addScaledVector(fw, 3.2).add(V(0, 0.35, 0)); stamp.quaternion.copy(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(cam.pos, stamp.position, V(0, 1, 0)))); stamp.rotateZ(0.18);
        stamp.scale.setScalar(2.2 - 1.2 * u); stamp.material.opacity = u * (1 - erase); }
      const shake = t > TC + 0.05 && t < TC + 0.35 ? V(0.02 * Math.sin(t * 90), 0.015 * Math.cos(t * 70), 0).multiplyScalar(1 - sm(t, TC + 0.05, TC + 0.35)) : null;
      return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0, shaft: 0, shake,
        light: () => {},
        fx: g => { g.uVig.value = 0.35 + 0.3 * erase; g.uFade.value = 0.35 * (1 - sm(t, 11.86, 12.1)) + sm(t, 17.15, 17.6); g.uFlash.value = 0.3 * sm(t, TC - 0.05, TC + 0.03) * (1 - sm(t, TC + 0.03, TC + 0.25)); } };
    } }];
}
