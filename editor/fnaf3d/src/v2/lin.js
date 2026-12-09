// V2 — palco escuro (intro 0–6,16 e final 60,98–64,32): os 5 "mais inteligentes" em arco, cada um surge no seu
// holofote no ritmo da fala; "O ultimo te enganou o jogo inteiro..." = so a Baby no foco, olhos acesos.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, noise1 } from '../core.js';
import { pose } from '../anim.js';
import { V, head, chest } from './common.js';
import { seq, whip, impact } from './cam2.js';

function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const S = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; });
  return { set(c, camP, I, size = 0.08) { ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = S[i]; s.visible = I > 0.01; if (!s.visible) return; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), 0.06)); s.scale.setScalar(size); s.material.opacity = I; }); },
    off() { S.forEach(s => (s.visible = false)); } };
}
// cone de luz visivel (feixe do holofote na nevoa)
function beam(scene, p, r) {
  const h = p.y; const geo = new THREE.CylinderGeometry(0.05, r, h, 48, 1, true).translate(0, -h / 2, 0);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uI: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) }, uH: { value: h } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; uniform float uH; void main(){ vY = -position.y / uH; vec4 mv = modelViewMatrix * vec4(position,1.); vV = normalize(-mv.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uI; uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(abs(dot(vN, vV)), 1.6); float a = uI * f * (1. - vY * 0.75) * 0.16; gl_FragColor = vec4(uC * a, 1.); }' });
  const m = new THREE.Mesh(geo, mat); m.position.copy(p); m.userData.noCheck = true; m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  disc.position.set(p.x, 0.004, p.z); disc.userData.noCheck = true; scene.add(disc);
  return { set(I, col) { mat.uniforms.uI.value = I; disc.material.opacity = 0.05 * I; if (col !== undefined) { mat.uniforms.uC.value.set(col); disc.material.color.set(col); } m.visible = disc.visible = I > 0.005; } };
}

export async function build(ctx) {
  const { C, L, scene } = ctx;
  const FR = C.freddy, BB = C.bb, ST = C.springtrap, NF = C.nfredbear, BA = C.baby;
  // arco: Freddy, BB | Baby (centro, mais ao fundo) | Springtrap, Nightmare Fredbear
  const P = { freddy: V(-2.75, 0, -0.35), bb: V(-1.35, 0, 0.25), baby: V(0, 0, -0.85), springtrap: V(1.4, 0, 0.2), nfredbear: V(2.95, 0, -0.4) };
  const ORDER = [['freddy', FR, 0.0, 0xffd6a0], ['bb', BB, 0.48, 0xbfe0ff], ['springtrap', ST, 0.76, 0xb6ff9a], ['nfredbear', NF, 1.38, 0xc8b0ff], ['baby', BA, 2.22, 0xff8cb4]];
  const BM = {}; for (const [n] of ORDER) BM[n] = beam(scene, P[n].clone().setY(4.6), n === 'bb' ? 0.75 : 1.0);
  const GL = { freddy: glints(scene, 0xfff0d0), bb: glints(scene, 0xd8ecff), springtrap: glints(scene, 0xfff2c0), nfredbear: glints(scene, 0xffe0a0), baby: glints(scene, 0x9dffb0) };
  const yawTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
  // flicker de acender (lampada de palco): 2 piscadas rapidas e fica
  const ignite = (t, t0) => { if (t < t0) return 0; const u = t - t0; if (u < 0.04) return 0.8; if (u < 0.08) return 0.1; if (u < 0.12) return 1; return 1 + 0.03 * Math.sin(t * 23 + t0); };
  const allPose = (t, camP, o = {}) => {
    const ex = o.ex || {};
    const base = (c, n, extra) => pose(c, t, Object.assign({ pos: P[n], yaw: yawTo(P[n], camP) * 0.75, look: camP, lookW: 0.9, breathe: 1, expr: 1 }, extra, ex[n] || {}));
    base(FR, 'freddy', { brow: -0.4, headTilt: 0.06 * Math.sin(t * 0.9) });
    base(BB, 'bb', { headTilt: 0.18 * Math.sin(t * 1.3 + 1), expr: 1 });
    base(ST, 'springtrap', { lean: 0.06, brow: -0.6, headTilt: -0.08 });
    base(NF, 'nfredbear', { brow: -0.9, lid: 0.15, crouch: 0.05, lean: 0.05 });
    base(BA, 'baby', { headTilt: 0.12 * Math.sin(t * 0.8) });
  };
  const spots = (t, I, base = 1) => { // I: {name: 0..1}
    let k = 0;
    for (const [n, c, , col] of ORDER) { const v = I[n] ?? 0; BM[n].set(v * base, col);
      if (k < 6) L.pt(k++, P[n].clone().add(V(0, 3.4, 0.9)), 2.6 * v * base, col, 5.5); }
  };
  const SH = [];

  // ======================= INTRO 1: "Esses sao os animatronicos mais inteligentes de cada FNAF" (0 – 3,38) =======================
  SH.push({ a: 0, b: 3.38, name: 'lin_intro', vis: ['freddy', 'bb', 'springtrap', 'nfredbear', 'baby'], fn: (t, lt, u) => {
    const camW = V(0, 1.75, 6.4);
    // travelling lateral rapido acompanhando os holofotes que acendem
    const lx = t < 2.22 ? mix(-2.75, 2.95, e_io(t / 1.75)) : mix(2.95, 0, e_io((t - 2.22) / 0.35));
    const r = seq(t, [
      { t: 0, p: V(-3.6, 1.25, 3.1), l: V(-2.75, 1.6, -0.35), f: 44 },
      { t: 0.15, d: 1.55, e: 'settle', p: () => V(lx + 0.6, 1.35, 3.3), l: () => V(lx, 1.45, -0.1), f: 42 },
      // "de cada FNAF": recua revelando os 5 em arco
      { t: 2.22, d: 0.5, p: camW, l: V(0, 1.35, -0.3), f: 46, dr: V(0, 0, -0.35) },
    ], { seed: 3, hand: 1.0 });
    allPose(t, r.pos, { ex: { baby: { headTilt: 0.15 * e_io((t - 2.4) / 0.4) } } });
    const I = {}; for (const [n, , t0] of ORDER) I[n] = ignite(t, t0);
    r.whip = whip(t, 0, 3.38, 1, 1, { amt: 1.1 }); r.ap = 0.0012;
    r.shake = impact(t, 2.68, 0.012, 6);
    r.light = () => { L.hemi.intensity = 0.03; L.hemi.color.set(0x405080); spots(t, I);
      L.spot(L.rim, V(0, 3.0, -4.5), V(0, 1.4, -0.2), 26 * clamp(t / 0.3), 0x6a50ff, 0.9); };
    for (const [n, c, t0] of ORDER) GL[n].set(c, r.pos, clamp((t - t0) / 0.15) * 0.45, n === 'bb' ? 0.05 : 0.07);
    return r;
  } });

  // ======================= INTRO 2: "O ultimo te enganou o jogo inteiro e voce ainda agradeceu" (3,38 – 6,16) =======================
  SH.push({ a: 3.38, b: 6.16, name: 'lin_baby', vis: ['freddy', 'bb', 'springtrap', 'nfredbear', 'baby'], fn: (t, lt, u) => {
    const fh = () => head(BA).add(V(0, 0.08, 0));
    const r = seq(t, [
      { t: 3.38, p: V(0.15, 1.5, 2.4), l: () => chest(BA).lerp(fh(), 0.55), f: 42 },
      // empurrao lento e constante ate o rosto
      { t: 3.5, d: 2.5, e: e => e_io(e), p: () => fh().add(V(0.12, -0.02, 1.15)), l: fh, f: 34 },
      // "agradeceu": ultimo aperto
      { t: 5.44, d: 0.6, e: 'settle', p: () => fh().add(V(0.08, -0.03, 0.82)), l: () => fh().add(V(0, -0.02, 0)), f: 32 },
    ], { seed: 4, hand: 0.7 });
    const smile = e_io((t - 5.44) / 0.4);
    allPose(t, r.pos, { ex: { baby: { lookW: 1, headTilt: mix(0.04, 0.22, e_io((t - 4.5) / 1.2)), jaw: 0.1 * smile, lid: 0.12 * smile, brow: 0.3 * smile, lean: 0.03 } } });
    const off = 1 - e_io((t - 3.38) / 0.25);
    const I = { freddy: 0.12 + 0.88 * off, bb: 0.12 + 0.88 * off, springtrap: 0.12 + 0.88 * off, nfredbear: 0.12 + 0.88 * off, baby: 1 };
    r.whip = whip(t, 3.38, 6.16, -1, 0); r.ap = 0.0013;
    r.light = () => { L.hemi.intensity = 0.02; L.hemi.color.set(0x402040); spots(t, I); const hp = fh();
      L.spot(L.key, V(0.9, 4.0, 1.2), hp, 34, 0xffd8c0, 0.3); L.key.penumbra = 0.6;
      L.spot(L.rim, V(-1.2, 3.2, -3.2), hp, 26, 0xff3f8a, 0.5); L.ac(0, V(1.5, 0.4, 0.4), hp, 5, 0x2ad1c8, 0.5); };
    GL.baby.set(BA, r.pos, 0.45 + 0.45 * e_io((t - 4.9) / 0.5), 0.05);
    for (const n of ['freddy', 'bb', 'springtrap', 'nfredbear']) GL[n].set(C[n], r.pos, 0.3 * (1 - off) + 0.45 * off, n === 'bb' ? 0.05 : 0.07);
    return r;
  } });

  // ======================= FINAL: "Mas e ai, faltou algum? Comenta ai e me segue pra mais misterios" (60,98 – 64,32) =======================
  SH.push({ a: 60.98, b: 64.32, name: 'lin_final', vis: ['freddy', 'bb', 'springtrap', 'nfredbear', 'baby'], fn: (t, lt, u) => {
    const r = seq(t, [
      { t: 60.98, p: V(0.2, 1.55, 2.0), l: V(0, 1.6, -0.6), f: 40 },
      // recua devagar revelando todos
      { t: 61.1, d: 2.2, e: 'settle', p: V(0, 1.85, 6.6), l: V(0, 1.3, -0.3), f: 46, dr: V(0, 0.04, 0.25) },
    ], { seed: 6, hand: 0.8 });
    // "faltou algum?": todos inclinam a cabeca juntos pra camera
    const ask = e_io((t - 61.72) / 0.45);
    allPose(t, r.pos, { ex: {
      freddy: { headTilt: 0.2 * ask }, bb: { headTilt: 0.32 * ask, jaw: 0.1 * ask },
      springtrap: { headTilt: -0.18 * ask, jaw: 0.08 * ask }, nfredbear: { headTilt: 0.15 * ask }, baby: { headTilt: 0.25 * ask } } });
    const I = {}; for (const [n, , t0] of ORDER) I[n] = ignite(t, 60.98 + t0 * 0.18);
    r.whip = whip(t, 60.98, 64.32, 1, 0); r.ap = 0.0012;
    r.fx = g => { g.uFade.value = clamp((t - 63.85) / 0.45); };
    r.light = () => { L.hemi.intensity = 0.03; L.hemi.color.set(0x405080); spots(t, I);
      L.spot(L.rim, V(0, 3.0, -4.5), V(0, 1.4, -0.2), 30, 0x6a50ff, 0.9); L.spot(L.key, V(0, 4.2, 4.0), V(0, 1.2, -0.3), 18, 0xffe0c8, 0.6); };
    for (const [n, c] of ORDER) GL[n].set(c, r.pos, 0.4, n === 'bb' ? 0.05 : 0.07);
    return r;
  } });
  ctx.checkAllow = (n, o, p) => !!(o && o.userData && o.userData.noCheck);
  return SH;
}
