// Video 8 — FLASHBACK DE DIA (a mesma casa do FNaF 4, sol quente da tarde). Planos 25–33: o CRT liga no minijogo 8-bit
// proprio (o irmao de mascara assusta o menino), os pixels estouram e revelam o quarto de dia, o Michael com a mascara na
// mao no corredor ensolarado, o menino chorando, a sombra do irmao cobrindo o menino, ele PUXA a mascara pro rosto, se
// esconde no armario (olhos pela fresta), SALTA (mesma lente do match-cut com o Nightmare Foxy) e o menino cai pra tras.
import * as THREE from 'three';
import { smooth, clamp, hash, e_out, e_io } from '../core.js';
import { pose, planWalk, life } from '../anim.js';
import { V, head } from '../v2/common.js';
import { path, whip5, rl } from './cam5.js';
import { puffs, armTo } from './sbkit.js';
import { loadMocap, mocap, flatFeet, groundLift } from '../mocap.js';
import { mini8b } from './mini8b.js';
import { closet, CL, tears, makeHud, mini8, M8, JC } from './nfkit.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const shk = (a, t) => (a > 0.005 ? V(0.03 * a * Math.sin(t * 83), 0.024 * a * Math.cos(t * 71), 0) : undefined);
const qx = a => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a);
const FXD = g => { g.uVig.value = 0.42; g.uSat.value = 1.0; g.uTint.value.set(1.06, 0.98, 0.86); };

export async function build(ctx) {
  const { C, L, scene, map, cam } = ctx;
  const { mafton: M, cchild: K } = C;
  const D = closet(scene, map, { day: true });
  const TR = tears(scene);
  const dust = puffs(scene, 30, 0xd8b890);
  const hud = makeHud(cam, scene);
  const MG = document.createElement('canvas'); MG.width = 540; MG.height = 960; const mg = MG.getContext('2d');
  const drawMini = t => { mg.clearRect(0, 0, 540, 960); mini8b(mg, 540, 960, t); };
  M.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  K.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  ctx.extraReset = () => { hud.off(); TR.off(); dust.off(); D.set(0); M.root.userData.hang = false; };
  ctx.checkAllow = (n, o, p) => { if (o && o.userData && o.userData.noCheck) return true; const sh = window.APP._shot; if (!sh || !o) return false;
    if (n === null && /portaArmario|batente/.test(o.name) && (sh.name === 'esconde' || (sh.name === 'pulo' && (window.APP._t ?? 0) < 45.42))) return true;   // ele se fecha DENTRO do armario
    return false; };

  // ---- luz de dia: sol baixo e quente entrando pela porta lateral, ceu azulado de preenchimento ----
  const dayRoom = (I = 1) => {
    L.hemi.intensity = 0.26 * I; L.hemi.color.set(0xffe2c0); L.hemi.groundColor.set(0x6a4a3a);
    L.spot(L.key, V(3.3, 2.85, -1.2), V(-0.6, 0.2, -3.6), 34 * I, 0xffc890, 0.75); L.key.penumbra = 0.6; L.key.distance = 14; L.key.decay = 1.4;
    L.pt(0, V(0, 2.7, -2.0), 0.7 * I, 0xfff0dc, 8); L.pt(1, V(-2.6, 1.6, 1.2), 0.5 * I, 0x9ab8ff, 6);
  };
  // ---- o Michael: mascara na MAO (k=0) ate no ROSTO (k=1); a mao esquerda carrega a mascara ----
  const mq = () => M.root.getWorldQuaternion(new THREE.Quaternion());
  const mfw = () => V(0, 0, 1).applyQuaternion(mq());
  const handFace = () => M.wp('bip_head').addScaledVector(mfw(), 0.2).add(V(0, -0.06, 0));
  let maskK = 1;
  const michael = (t, o = {}, k = 1, handT) => {
    maskK = k;
    pose(M, t, Object.assign({ expr: 0.6, breathe: 1.2, twitch: false, arms: cc => {
      const fw = mfw(), sx = V(1, 0, 0).applyQuaternion(mq());
      const hip = cc.wp('bip_upperarm_L').addScaledVector(sx, 0.08).addScaledVector(fw, 0.12).add(V(0, -0.55, 0));
      const tg = handT || hip.clone().lerp(handFace().addScaledVector(sx, 0.02), k);
      armTo(cc, 'L', tg, V(0.6, -0.5, -0.5).normalize());
      if (!o.armsR) { const sh = cc.wp('bip_upperarm_R'); armTo(cc, 'R', sh.clone().addScaledVector(sx, -0.1).addScaledVector(fw, 0.08).add(V(0, -0.55, 0)), V(-0.6, -0.5, -0.5).normalize()); }
      else o.armsR(cc); } }, o));
    // mascara acompanha a mao: no rosto (offset 0) quando k=1
    if (k < 0.999) { M.offset('bip_mask', V()); M.root.updateMatrixWorld(true); const P0 = M.wp('bip_mask');
      const hf = handFace(), hp = M.wp('bip_hand_L'); const want = P0.clone().add(hp.sub(hf)).addScaledVector(mfw(), 0.1 * (1 - k));
      const d = want.sub(P0).applyQuaternion(mq().invert()); M.offset('bip_mask', d); M.root.updateMatrixWorld(true); }
  };
  // ---- o menino em pe chorando, maos no rosto; 'fall' 0..1 = cai sentado pra tras ----
  const kq = () => K.root.getWorldQuaternion(new THREE.Quaternion());
  const MO = await loadMocap(['82_11', '79_72', '80_45', '77_29', '111_16', '77_34', '91_39', '113_08', '79_70', '79_73']);
  const Q = new URLSearchParams(location.search), qn = (k, d) => (Q.has(k) ? parseFloat(Q.get(k)) : d);
  const MKT0 = qn('mkt0', 3.55), MKS = qn('mks', 0.75), MKA = qn('mka', 2.95), MKB = qn('mkb', 2.55);   // mascara: tempo do clipe "esconde o rosto"
  const JT0 = qn('jt0', 0.75), JTS = qn('jts', 1.1), FT0 = qn('ft0', 1.0), FTS = qn('fts', 2.2), FY = qn('fy', Math.PI - 0.35);
  const maskTo = k => { M.offset('bip_mask', V()); M.root.updateMatrixWorld(true); if (k >= 0.999) return; const P0 = M.wp('bip_mask'), hf = handFace(), hp = M.wp('bip_hand_L');
    const want = hp.clone().add(P0.clone().sub(hf)).addScaledVector(mfw(), 0.14).lerp(P0, k);
    M.offset('bip_mask', want.sub(P0).applyQuaternion(mq().invert())); M.root.updateMatrixWorld(true); };
  const mich = (clip, tc, o, k) => { mocap(M, MO[clip], tc, o); maskTo(k); };
  const boy = (clip, tc, o) => mocap(K, MO[clip], tc, o);
  const kfw = () => V(0, 0, 1).applyQuaternion(kq());
  const kid = (t, P, yaw, { fall = 0, cover = 1, look, lookW = 0.6 } = {}) => {
    pose(K, t, { pos: P, yaw, expr: 1.0, breathe: 2.2, twitch: false, look, lookW, lean: 0.12 * cover,
      arms: cc => { const fw = kfw(); for (const [sd, sg] of [['L', 1], ['R', -1]]) { const e = cc.wp(sd === 'L' ? 'bip_eye_L' : 'bip_eye_R');
        const down = cc.wp('bip_upperarm_' + sd).add(V(0, -0.42, 0)).addScaledVector(fw, 0.05);
        const up = sd === 'R' ? e.clone().addScaledVector(fw, 0.06).add(V(0, -0.04, 0)) : cc.wp('bip_spine').addScaledVector(fw, 0.16).add(V(-0.02, 0.02, 0)), fl = cc.wp('bip_upperarm_' + sd).addScaledVector(fw, 0.25).add(V(sg * 0.12, 0.3, 0));
        armTo(cc, sd, down.lerp(up, cover).lerp(fl, Math.sin(Math.PI * clamp(fall * 1.6)) * 0.5), V(sg * 0.4, -0.8, -0.2).normalize()); } } });
    if (fall > 0) {   // cai sentado: quadril desce ate o chao e vai pra tras, pernas pra frente
      const f = e_out(clamp(fall));
      for (const s of ['L', 'R']) { K.set('bip_hip_' + s, qx(-1.62 * f)); K.set('bip_knee_' + s, qx(0.35 * f)); }
      K.root.updateMatrixWorld(true); const hp = K.wp('bip_hip_L').lerp(K.wp('bip_hip_R'), 0.5);
      const hy0 = K.cp('bip_hip_L').y; const wantY = hy0 + (0.21 - hy0) * f;
      K.root.position.add(V(0, wantY - hp.y, 0)).addScaledVector(kfw(), -0.3 * f); K.root.updateMatrixWorld(true);
      const fy = Math.min(K.wp('bip_foot_L').y, K.wp('bip_foot_R').y, K.wp('bip_knee_L').y - 0.05, K.wp('bip_knee_R').y - 0.05); if (fy < 0.11) { K.root.position.y += 0.11 - fy; K.root.updateMatrixWorld(true); }
    }
  };
  // ponto mais baixo da malha inteira (amostrado) -> nada abaixo do chao (menino caido sentado no carpete)
  const lowY = (c, step = 7) => { let m = Infinity; const v = V(); c.root.updateMatrixWorld(true);
    c.root.traverse(o => { if (!o.isMesh || !o.visible) return; const n = o.geometry.attributes.position.count;
      for (let i = 0; i < n; i += step) { (o.isSkinnedMesh ? o.getVertexPosition(i, v) : v.fromBufferAttribute(o.geometry.attributes.position, i)).applyMatrix4(o.matrixWorld); if (v.y < m) m = v.y; } });
    return m; };
  const keepUp = (c, floor = 0.012) => { const m = lowY(c); if (m >= floor) return;
    const b = c.bones['bip_pelvis']; b.parent.updateWorldMatrix(true, false); const inv = new THREE.Matrix4().copy(b.parent.matrixWorld).invert();
    b.position.add(V(0, floor - m, 0).applyMatrix4(inv).sub(V().applyMatrix4(inv))); c.root.updateMatrixWorld(true); };
  const SH = [];

  // ===== 25) 32,89 – 35,37 "A resposta esta escondida nos minigames do proprio jogo." — o CRT LIGA no minijogo 8-bit
  SH.push({ name: 'crt', a: 32.89, b: 35.37, vis: [], seen: {}, noMove: 1, fn(t) {
    const r = { pos: V(0.2, 1.4, -2.0), tgt: V(0.2, 1.3, -5.0), fov: 40, ap: 0, dust: 0, shaft: 0 };
    r.light = () => dayRoom(0.6);
    r.fx = g => { g.uVig.value = 0.7; g.uCA.value = 0.004; g.uStatic.value = 0.12 + 0.3 * (1 - sm(t, 32.89, 33.15)); };
    r.pre = () => { drawMini(t); const k = sm(t, 32.89, 33.2); hud.draw((g, W, H) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      const w = W * e_io(clamp(k / 0.5)), h = Math.max(4, H * e_io(clamp((k - 0.35) / 0.65)));
      const zz = 1 + 0.06 * sm(t, 33.2, 35.37);   // push lento na tela
      g.save(); g.translate(W / 2, H / 2); g.scale(zz, zz); g.drawImage(MG, -w / 2, -h / 2, w, h); g.restore();
      if (k < 1) { g.globalAlpha = (1 - k) * 0.9; g.fillStyle = '#eef4ff'; g.fillRect(W / 2 - w / 2, H / 2 - 3, w, 6); g.globalAlpha = 1; }
      const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }); };
    return r; } });

  // ===== 26) 35,37 – 37,01 "Se voce lembrar bem," — os PIXELS ESTOURAM e revelam o mesmo quarto, DE DIA (sol, poeira)
  SH.push({ name: 'explode', a: 35.37, b: 37.01, vis: [], seen: {}, fn(t) {
    D.set(0, 0);
    const K2 = [{ t: 35.37, p: V(-0.4, 1.95, 0.9), l: V(0.3, 1.0, -5.2), f: 46 }, { t: 37.01, p: V(0.6, 1.65, -1.95), l: V(CL.cx, 1.2, -6.0), f: 42 }];
    const r = path(t, K2, { v1: true }); r.dust = 1.6; r.shaft = 1.5; r.ap = 0.0012;
    r.whip = whip5(t, 35.37, 37.01, 0, 1, 0.26, 0.22, 0.5);
    r.light = () => dayRoom(1.0);
    r.fx = g => { FXD(g); g.uFlash.value = 0.45 * Math.exp(-Math.max(0, t - 35.37) * 7); };
    const k = clamp((t - 35.37) / 0.75);
    r.pre = () => { if (k >= 1) { hud.off(); return; } drawMini(35.37); hud.draw((g, W, H) => { const bs = 30;
      for (let by = 0, i = 0; by < H; by += bs) for (let bx = 0; bx < W; bx += bs, i++) {
        const cx = bx + bs / 2 - W / 2, cy = by + bs / 2 - H / 2, dl = Math.hypot(cx, cy) + 1;
        const del = 0.25 * Math.max(0, 1 - dl / 560) * hash(i + 7); const kk = clamp((k - del) / (1 - del)); if (kk <= 0) { g.drawImage(MG, bx, by, bs, bs, bx, by, bs, bs); continue; }
        const ek = e_out(kk), sp = (380 + 520 * hash(i)) * ek, ang = Math.atan2(cy, cx) + (hash(i + 3) - 0.5) * 0.8;
        const x = bx + Math.cos(ang) * sp, y = by + Math.sin(ang) * sp + 160 * kk * kk, s = 1 + 0.9 * ek;
        g.save(); g.globalAlpha = Math.max(0, 1 - Math.pow(kk, 1.4)); g.translate(x + bs / 2, y + bs / 2); g.rotate((hash(i + 5) - 0.5) * 5 * ek); g.drawImage(MG, bx, by, bs, bs, -bs * s / 2, -bs * s / 2, bs * s, bs * s); g.restore(); } }); };
    return r; } });

  // ===== 27) 37,01 – 38,45 "o irmao mais velho atormentava" — corredor ENSOLARADO: o Michael vem andando (mocap real)
  // com a mascara de Foxy balancando na mao; a camera recua na frente dele, baixa
  SH.push({ name: 'irmao', a: 37.01, b: 38.45, vis: ['mafton'], seen: { mafton: [37.01, 38.45] }, fn(t) {
    mich('82_11', 1.6 + (t - 37.01) * 1.05, { pos: V(5.0, 0, -10.9), yaw: 0, ref: 1.6, dir: [1.6, 4.4] }, 0);
    const h = head(M); const mp = M.root.position, u = sm(t, 37.01, 38.45);
    const r = { pos: V(4.45 + 0.25 * u, 0.95 + 0.15 * u, mp.z + 1.75 - 0.25 * u), tgt: h.clone().add(V(0, -0.3, 0)), fov: 46 - 5 * u, roll: -0.06 + 0.08 * u };
    r.dust = 1.8; r.shaft = 1.6; r.ap = 0.0016; r.whip = whip5(t, 37.01, 38.45, 1, 0, 0.26, 0.22, 0.5);
    r.light = () => { L.hemi.intensity = 0.2; L.hemi.color.set(0xffe2c0); L.hemi.groundColor.set(0x5a3a2a);
      L.spot(L.key, V(9.0, 3.6, -7.4), V(4.6, 0.4, -8.6), 75, 0xffc078, 0.5); L.key.penumbra = 0.5; L.key.distance = 16; L.key.decay = 1.3;
      L.pt(0, V(5.8, 1.6, -5.6), 1.2, 0xffd8a0, 5); L.pt(1, V(4.0, 2.4, -12.0), 0.8, 0xa0b8ff, 6); };
    r.fx = FXD; return r; } });

  // ===== 28) 38,45 – 39,95 "a crianca chorona o dia inteiro" — o menino CHORANDO de verdade (mocap): curvado, maos no rosto
  const KP = V(0.95, 0, -3.95), KY = Math.PI - 0.15;
  SH.push({ name: 'chorona', a: 38.45, b: 39.95, vis: ['cchild'], seen: { cchild: [38.45, 39.95] }, fn(t) {
    D.set(0, 0); kid(t, KP, KY, { cover: 0.85 + 0.15 * Math.sin(t * 2.3), lookW: 0 }); flatFeet(K, 0); groundLift(K, 0);
    life(K, t, { lid: 0.55, brow: -0.9, frown: 1, sob: 1, jaw: 0.05, hands: { L: { curl: 0.55 }, R: { curl: 0.3 } } });
    const h = head(K); const u = e_io(clamp((t - 38.45) / 1.5)), a = KY + 0.55 - 0.8 * u, R = 1.25 - 0.2 * u;
    const r = { pos: V(KP.x + Math.sin(a) * R, 1.0 + 0.06 * u, KP.z + Math.cos(a) * R), tgt: h.clone().add(V(0, -0.14, 0)), fov: 40 };
    r.dust = 1.4; r.shaft = 1.2; r.ap = 0.0024; r.whip = whip5(t, 38.45, 39.95, -1, 0, 0.26, 0.22, 0.5);
    r.light = () => { dayRoom(1.0); L.spot(L.rim, V(-1.2, 2.4, -5.6), h, 12, 0xffd8b0, 0.5); L.rim.distance = 6; };
    r.fx = FXD; r.pre = () => TR.set(t, K, 1); return r; } });

  // ===== 29) 39,95 – 42,09 "fazendo exatamente a mesma coisa:" — camera baixa na frente do menino que chora; atras dele o
  // irmao vem ESPREITANDO (mocap de andar furtivo) e a sombra dele cobre o menino
  SH.push({ name: 'sombra', a: 39.95, b: 42.09, vis: ['cchild', 'mafton'], seen: { mafton: [39.95, 42.09] }, fn(t) {
    D.set(0, 0); boy('80_45', 3.0 + (t - 39.95), { pos: KP, yaw: KY, inPlace: true });
    mich('77_29', 3.5 + (t - 39.95) * 1.25, { pos: V(2.35, 0, -1.45), yaw: -2.45, ref: 3.5, dir: [3.5, 6.5] }, 0);
    const h = head(K);
    const hm = head(M), mid = h.clone().lerp(hm, 0.45);
    const H0 = V(0.56, 1.0, -4.04), km = V(1.9, 0, -2.4).sub(H0).setY(0).normalize(), pp = V(km.z, 0, -km.x);
    const cp = (bk, sd, y) => H0.clone().addScaledVector(km, -bk).addScaledVector(pp, sd).setY(y);
    const K2 = [{ t: 39.95, p: cp(0.9, -0.22, 1.2), l: hm.clone().lerp(h, 0.42).add(V(0, -0.2, 0)), f: 50 }, { t: 42.09, p: cp(0.78, -0.3, 1.15), l: hm.clone().lerp(h, 0.45).add(V(0, -0.15, 0)), f: 46 }];
    const r = path(t, K2); r.dust = 1.3; r.shaft = 1.2; r.ap = 0.0016;
    r.light = () => { L.hemi.intensity = 0.1; L.hemi.color.set(0xffe2c0); L.hemi.groundColor.set(0x5a3a2a);
      L.spot(L.key, V(2.6, 2.3, 0.6), V(0.9, 0.9, -4.0), 55, 0xffc890, 0.55); L.key.penumbra = 0.45; L.key.distance = 12; L.key.decay = 1.3;
      L.pt(1, V(-0.6, 1.2, -5.0), 0.35, 0x9ab8ff, 4); };
    r.fx = FXD; r.pre = () => TR.set(t, K, 1); return r; } });

  // ===== 30) 42,09 – 43,87 "ele colocava uma mascara do Foxy," — close: as duas maos levam a mascara ao rosto (mocap)
  const MP = V(1.35, 0, -2.75), MY = Math.PI + 0.75;
  SH.push({ name: 'mascara', a: 42.09, b: 43.87, vis: ['mafton'], seen: { mafton: [42.09, 43.87] }, fn(t) {
    D.set(0, 0); const tc = MKT0 - (t - 42.09) * MKS, k = clamp((MKA - tc) / (MKA - MKB));
    mich('111_16', tc, { pos: MP, yaw: MY, inPlace: true }, e_io(k));
    const h = head(M); const fw = mfw(), sx = V(1, 0, 0).applyQuaternion(mq());
    const K2 = [{ t: 42.09, p: h.clone().addScaledVector(fw, 1.3).addScaledVector(sx, -0.6).add(V(0, -0.35, 0)), l: h.clone().add(V(0, -0.4, 0)), f: 46 },
      { t: 43.87, p: h.clone().addScaledVector(fw, 0.95).addScaledVector(sx, -0.35).add(V(0, -0.08, 0)), l: h.clone().add(V(0, -0.1, 0)), f: 40 }];
    const r = path(t, K2); r.dust = 1.0; r.shaft = 1.0; r.ap = 0.002;
    r.light = () => { dayRoom(0.8); L.spot(L.rim, h.clone().add(V(-0.9, 0.6, -0.9)), h, 14, 0xffc890, 0.5); L.rim.distance = 5; };
    r.fx = g => { FXD(g); g.uSat.value = 1.0 - 0.15 * k; }; return r; } });

  // ===== 31) 43,87 – 45,15 "se escondia no escuro do quarto" — agachado dentro do armario (mocap furtivo), as folhas fecham
  SH.push({ name: 'esconde', a: 43.87, b: 45.15, vis: ['mafton'], seen: { mafton: [43.87, 44.4] }, fn(t) {
    const op = 1.2 - 1.0 * sm(t, 44.05, 44.75); D.set(op, op * 0.95);
    mich('77_34', 2.0 + (t - 43.87), { pos: V(CL.cx - 0.05, 0, -6.8), yaw: 0, inPlace: true }, 1);
    const K2 = [{ t: 43.87, p: V(-0.2, 1.3, -3.25), l: V(0.35, 0.95, -6.7), f: 46 }, { t: 45.15, p: V(0.05, 1.38, -3.95), l: V(0.3, 1.15, -6.3), f: 42 }];
    const r = path(t, K2); r.dust = 1.2; r.shaft = 1.0; r.ap = 0.0018;
    r.light = () => { dayRoom(0.9); L.pt(3, V(CL.cx, 2.2, -8.5), 0.3, 0xffd8a0, 3); };
    r.fx = FXD; return r; } });

  // ===== 32) 45,15 – 46,25 "e pulava gritando" — SALTO real (mocap) pra fora do armario, bracos erguidos; mesma lente do match-cut
  {
    const T0 = 45.3;
    SH.push({ name: 'pulo', a: 45.15, b: 46.25, vis: ['mafton', 'cchild'], seen: { mafton: [45.35, 46.25] }, fn(t) {
      D.set(1.35 * sm(t, T0 - 0.05, T0 + 0.12), 1.35 * sm(t, T0 - 0.04, T0 + 0.13));
      mich('91_39', JT0 + (t - 45.15) * JTS, { pos: V(CL.cx + 0.1, 0, -7.15), yaw: 0.2, ref: JT0, dir: [JT0, JT0 + 1.6], ground: false }, 1);
      const up = sm(t, T0 - 0.05, T0 + 0.22), fw = mfw(), sx = V(1, 0, 0).applyQuaternion(mq());
      for (const [sd, sg] of [['L', 1], ['R', -1]]) { const sh = M.wp('bip_upperarm_' + sd); const tg = sh.clone().addScaledVector(fw, 0.3).addScaledVector(sx, sg * 0.28).add(V(0, 0.42, 0));
        armTo(M, sd, M.wp('bip_hand_' + sd).lerp(tg, up), V(sg * 0.6, -0.4, -0.5).normalize()); }
      M.root.updateMatrixWorld(true); maskTo(1); M.root.userData.hang = true;
      boy('79_73', 1.0 + (t - 45.15), { pos: V(1.05, 0, -3.75), yaw: Math.PI - 0.35, inPlace: true });
      const r = { pos: JC.p0.clone().lerp(JC.p1, sm(t, 45.15, 46.25)), tgt: JC.l0.clone().lerp(JC.l1, sm(t, T0, T0 + 0.8)), fov: JC.f };
      r.shake = shk(1.0 * Math.exp(-Math.max(0, t - T0 - 0.3) * 4) * (t > T0 + 0.3 ? 1 : 0), t); r.dust = 1.4; r.shaft = 1.2; r.ap = 0.0012; r.mbk = 1.3;
      r.light = () => { dayRoom(1.0); L.spot(L.rim, V(-1.5, 2.6, -4.0), head(M), 16, 0xffd8b0, 0.5); L.rim.distance = 7; };
      r.fx = FXD; return r; } });
  }
  // ===== 33) 46,25 – 47,75 "so para assustar a crianca." — o menino CAI no chao (mocap) e atras o irmao de mascara RI dele
  SH.push({ name: 'cai', a: 46.25, b: 47.75, vis: ['cchild', 'mafton'], seen: { cchild: [46.25, 47.75] }, fn(t) {
    D.set(1.35, 1.35);
    boy('113_08', FT0 + clamp((t - 46.3) * FTS, 0, 1.45), { pos: V(1.05, 0, -3.75), yaw: FY, ref: FT0, ground: false }); keepUp(K);
    mich('79_70', 1.0 + (t - 46.25), { pos: V(0.5, 0, -5.75), yaw: 0.35, inPlace: true }, 1);
    const h = head(K), hm = head(M);
    const K2 = [{ t: 46.25, p: V(2.45, 1.05, -2.55), l: h.clone().lerp(hm, 0.4).add(V(0, -0.25, 0)), f: 50 }, { t: 47.75, p: V(2.3, 0.9, -2.95), l: h.clone().lerp(hm, 0.5).add(V(0, -0.15, 0)), f: 44 }];
    const r = path(t, K2); r.dust = 1.4; r.shaft = 1.1; r.ap = 0.0018;
    r.shake = shk(0.6 * Math.exp(-Math.max(0, t - 46.72) * 6) * (t > 46.72 ? 1 : 0), t);
    r.light = () => { dayRoom(0.95); L.spot(L.rim, V(2.2, 2.4, -1.5), h, 12, 0xffd8b0, 0.5); L.rim.distance = 6; };
    r.fx = FXD; r.pre = () => { TR.set(t, K, sm(t, 46.6, 47.0)); dust.set(t, 46.72, K.wp('bip_pelvis').setY(0.05), { r: 0.35, rise: 0.25, size: 0.4, op: 0.35, life: 0.9, mode: 'burst' }); }; return r; } });
  return SH;
}
