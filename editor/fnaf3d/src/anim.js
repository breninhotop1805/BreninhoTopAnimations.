// Atuacao procedural: pose base (braços abaixados), respiracao, olhar, mandibula, caminhada por pegadas com IK.
import * as THREE from 'three';
import { clamp, mix, smooth, rampLin, noise1, e_io } from './core.js';
import { qAxis, qFrame } from './rig.js';
import { guardJaw } from './selfhit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const smoother = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const nm = (c, base) => c.has(base) ? base : base.replace('upperarm', 'upperArm').replace('lowerarm', 'lowerArm');

// ---------- caminhada planejada por pegadas ----------
// path: {p0: Vector3, p1: Vector3} (linha reta no chao), t0/t1: inicio/fim do deslocamento, step: tamanho do passo
export function planWalk(c, { p0, p1, t0, t1, step = 0.6, ramp = 0.3, lift = 0.11, run = false }) {
  const D = p0.distanceTo(p1); const N = Math.max(2, Math.round(D / step)); const d = D / N;
  const dir = p1.clone().sub(p0).normalize(); const side = V().crossVectors(Y, dir).normalize();   // +side = esquerda do personagem
  const T = t1 - t0; const sAt = t => D * rampLin(t - t0, T, ramp);
  const tAt = s => { if (s <= 0) return t0; if (s >= D) return t1; let a = t0, b = t1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (sAt(m) < s) a = m; else b = m; } return (a + b) / 2; };
  const wL = Math.abs(c.cp('bip_foot_L').x), wR = Math.abs(c.cp('bip_foot_R').x);
  const sgnL = Math.sign(c.cp('bip_foot_L').x) || 1;
  const steps = []; const pos = { L: 0, R: 0 };
  const first = 'L';
  for (let k = 1; k <= N + 1; k++) {
    const f = (k % 2 === 1) ? first : (first === 'L' ? 'R' : 'L');
    const sTo = Math.min(k, N) * d; const sFrom = pos[f];
    let tl = tAt(Math.max(0, (k - (run ? 1.55 : 1.25)) * d)), tg = tAt(Math.min(D, (k - (run ? 0.25 : 0.45)) * d));
    if (k === 1) tl = t0 + 0.02;
    if (k === N + 1) { tl = tAt((N - 0.3) * d); tg = Math.max(t1 - 0.02, tl + 0.35); }
    if (tg - tl < (run ? 0.2 : 0.3)) tl = tg - (run ? 0.2 : 0.3);
    steps.push({ f, sFrom, sTo, tl, tg }); pos[f] = sTo;
  }
  return { c, p0, p1, D, d, dir, side, wL, wR, sgnL, sAt, steps, t0, t1, lift, run, yaw: Math.atan2(dir.x, dir.z) };
}
function footS(W, f, t) {        // posicao ao longo do caminho + altura + fase do pe f no tempo t
  let s = 0, h = 0, pitch = 0, air = false;
  for (const st of W.steps) {
    if (st.f !== f) continue;
    if (t < st.tl) { s = st.sFrom; break; }
    if (t <= st.tg) { const u = (t - st.tl) / (st.tg - st.tl); s = mix(st.sFrom, st.sTo, smoother(u)); h = W.lift * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 2 * Math.min(1, (st.sTo - st.sFrom) / W.d + 0.25);
      pitch = 0.2 * Math.sin(Math.PI * clamp(u / 0.5)) ** 2 * (u < 0.5 ? 1 : 0) - 0.14 * Math.sin(Math.PI * clamp((u - 0.5) / 0.5)) ** 2 * (u > 0.5 ? 1 : 0); air = true; break; }   // sin^2: comeca/termina com velocidade zero
    s = st.sTo;
  }
  return { s, h, pitch, air };
}

// altura que a pelvis precisa abaixar no tempo tt (analitico, pelas pegadas) e versao filtrada no tempo (sem trancos)
function needAt(c, W, tt) {
  const base = W.p0.clone().addScaledVector(W.dir, W.sAt(clamp(tt, W.t0, W.t1)));
  const needs = [0.012 * c.height];
  for (const f of ['L', 'R']) {
    const fs = footS(W, f, tt); const lat = (f === 'L' ? W.wL : W.wR) * (f === 'L' ? W.sgnL : -W.sgnL);
    const g = W.p0.clone().addScaledVector(W.dir, fs.s).addScaledVector(W.side, lat).sub(base);
    const fwd = g.dot(W.dir), sd = g.dot(W.side);
    const hip = c.cp('bip_hip_' + f); const ty = c.cp('bip_foot_' + f).y + fs.h + 0.05 * c.height * Math.abs(Math.sin(fs.pitch)) + FOOT_CLEAR;
    const tx = -sd * Math.sign(W.sgnL) * 0 + (c.cp('bip_foot_' + f).x), tz = fwd;     // lateral fixa (pegada), frente = avanço
    const dx = Math.hypot(tx - hip.x, tz - hip.z); const L = 0.985 * c.legLen;
    needs.push(hip.y - ty - Math.sqrt(Math.max(0, L * L - dx * dx)));
  }
  return Math.max(...needs);
}
const FOOT_CLEAR = 0.009;      // sola um pouco acima do chao (evita afundar)
function dropAt(c, W, t) {
  let acc = 0, wsum = 0;
  for (let i = -6; i <= 6; i++) { const w = Math.exp(-0.5 * (i / 3) ** 2); acc += w * needAt(c, W, t + i * 0.02); wsum += w; }
  return acc / wsum;
}

// ---------- pose completa de um quadro ----------
// st: { walk, pos, yaw, look (Vector3 mundo), lookW, jaw, breathe, armsOut, lean, extra(c) }
export function pose(c, t, st = {}) {
  c.reset();
  holdInit(c);
  const W = st.walk; let walking = false, sw = 0, swingL = 0, swingR = 0, pelvisYaw = 0, sway = 0;
  // posicao/rumo da raiz
  let base, yaw;
  if (W) {
    const s = W.sAt(clamp(t, W.t0, W.t1)); base = W.p0.clone().addScaledVector(W.dir, s); yaw = W.yaw;
    walking = t > W.t0 && t < W.t1 + 0.4;
  } else { base = st.pos.clone(); yaw = st.yaw || 0; }
  if (st.yaw !== undefined && W) yaw = st.yaw;
  c.root.position.copy(base); c.root.rotation.set(0, yaw, 0);
  // pes (mundo -> espaco do personagem)
  const feet = {};
  for (const f of ['L', 'R']) {
    if (W) {
      const fs = footS(W, f, t); const lat = (f === 'L' ? W.wL : W.wR) * (f === 'L' ? W.sgnL : -W.sgnL);
      const g = W.p0.clone().addScaledVector(W.dir, fs.s).addScaledVector(W.side, lat * Math.sign(1));
      const hc = fs.h + 0.05 * c.height * Math.abs(Math.sin(fs.pitch));   // gira no calcanhar/ponta, nao no tornozelo
      feet[f] = { g, h: hc, pitch: fs.pitch, air: fs.air, s: fs.s };
    }
  }
  if (W) {
    const sp = W.sAt(clamp(t, W.t0, W.t1));
    swingL = (feet.L.s - sp) / W.d; swingR = (feet.R.s - sp) / W.d;          // ~[-1,1]: pe a frente (+) / atras (-)
    const amp = smoother((t - W.t0) / 0.5) * smoother((W.t1 + 0.25 - t) / 0.5);   // entra/sai sem tranco
    sw = amp; pelvisYaw = 0.07 * (swingR - swingL) / 2 * amp;
    { let acc = 0, ws = 0; for (let i = -6; i <= 6; i++) { const w = Math.exp(-0.5 * (i / 3) ** 2), tt = t + i * 0.025; acc += w * clamp((footS(W, 'R', tt).h - footS(W, 'L', tt).h) / W.lift, -1, 1); ws += w; } sway = acc / ws; }   // peso vai pro pe apoiado (filtrado)
  }
  // respiracao / vida
  const br = Math.sin(t * 2 * Math.PI / 3.4) * (st.breathe ?? 1);
  const n1 = noise1(t * 0.7, c.name.length), n2 = noise1(t * 0.5, c.name.length + 3);
  // pelvis e coluna
  c.add('bip_pelvis', qAxis(Y, pelvisYaw).multiply(qAxis(Z, 0.015 * n2)));
  const lean = (st.lean ?? 0) + (W && W.run ? 0.26 : 0.06) * sw;
  c.add('bip_spine', qAxis(X, lean + 0.012 * br).multiply(qAxis(Y, -pelvisYaw * 1.6 + 0.02 * n1)));
  // bracos: pose A + balanço oposto as pernas + cotovelo
  for (const s of ['L', 'R']) {
    const ua = nm(c, 'bip_upperarm_' + s), la = nm(c, 'bip_lowerarm_' + s), ha = 'bip_hand_' + s;
    if (!c.has(ua)) continue;
    if (FIXED_ARM[c.name] === s) continue;                                                    // fiel ao jogo: braco do balao do BB parado pro lado
    if (!c.has(la)) { c.add(ua, qAxis(X, -((s === 'L' ? swingR : swingL) * 0.3 * sw))); continue; }   // braco inteirico (ex.: gancho do Phantom Foxy)
    const d0 = c.dirBind(ua, la); const sideX = Math.sign(d0.x);
    const out = st.armsOut ?? (c.name === 'charlie' ? 0.1 : 0.3);
    const swing = (s === 'L' ? swingR : swingL) * (W && W.run ? 0.75 : 0.34) * sw + 0.03 * br;      // braço oposto a perna
    let dir = V(sideX * out, -1, 0.05).normalize().applyQuaternion(qAxis(X, -swing));
    c.aim(ua, d0, Z, dir, Z.clone().applyQuaternion(qAxis(X, -swing)));
    if (c.has(la) && c.has(ha)) {
      straightenElbow(c, ua, la, ha);
      const e0 = c.dirBind(ua, la); const bend = (W && W.run ? 0.22 + 1.05 * sw : 0.22) + Math.max(0, swing) * 0.9 + 0.05 * br;
      const ax = V().crossVectors(e0, Z).normalize();
      c.add(la, qAxis(ax, bend));
    }
  }
  // ---- vida expressiva (st.expr: 0 desliga, 1 padrao, >1 mais intenso) ----
  const ex = st.expr ?? 1;
  if (ex > 0) {
    const sd = c.name.length * 1.7, n3 = noise1(t * 0.9, sd + 11), n4 = noise1(t * 1.3, sd + 17), n5 = noise1(t * 0.6, sd + 23);
    c.add('bip_spine', qAxis(Y, 0.07 * ex * n3).multiply(qAxis(Z, 0.035 * ex * n5)));          // tronco gira/inclina
    if (c.has('bip_spine_mid')) c.add('bip_spine_mid', qAxis(X, 0.03 * ex * n4));
    const idle = ex * (W ? 1 - sw : 1);                                                          // entra/sai suave com o andar (sem estalo)
    if (idle > 0.001) for (const s2 of ['L', 'R']) {                                             // bracos vivos parados
      const ua = nm(c, 'bip_upperarm_' + s2), la = nm(c, 'bip_lowerarm_' + s2); if (!c.has(ua) || FIXED_ARM[c.name] === s2) continue;
      const nn = noise1(t * 0.8, sd + (s2 === 'L' ? 31 : 37)), mm = noise1(t * 1.1, sd + (s2 === 'L' ? 41 : 43));
      c.add(ua, qAxis(X, -0.16 * idle * nn).multiply(qAxis(Z, (s2 === 'L' ? 1 : -1) * 0.05 * idle * (0.5 + 0.5 * br))));
      if (c.has(la) && c.has('bip_hand_' + s2)) { const e0 = c.dirBind(ua, la); const ax = V().crossVectors(e0, Z).normalize(); if (ax.lengthSq() > 0.1) c.add(la, qAxis(ax, 0.22 * idle * (0.5 + 0.5 * mm))); }
    }
  }
  if (st.arms) st.arms(c, t);
  hands(c, t, st);
  // pernas (IK)
  c.root.updateMatrixWorld(true);
  const hasLegs = c.has('bip_foot_L') && c.has('bip_foot_R');
  if (W && hasLegs) {
    // altura da pelvis: abaixa o necessario para os pes alcançarem o chao (+ flexao base)
    const needs = [0.012 * c.height];
    const tmp = {};
    for (const f of ['L', 'R']) {
      const hip = c.cur('bip_hip_' + f); const ankH = c.cp('bip_foot_' + f).y;
      const tg = c.root.worldToLocal(feet[f].g.clone()).add(V(0, ankH + feet[f].h, 0));
      tmp[f] = tg; const dx = Math.hypot(tg.x - hip.x, tg.z - hip.z); const L = 0.985 * c.legLen;
      const need = hip.y - tg.y - Math.sqrt(Math.max(0, L * L - dx * dx));
      needs.push(need);                                                         // need ja inclui a altura do pe (continuo)
    }
    const drop = dropAt(c, W, t);   // filtrado no tempo: quadril sobe/desce liso
    c.root.position.y = base.y - drop; c.root.position.addScaledVector(W.side, 0.025 * sway * sw);
    c.root.updateMatrixWorld(true);
    for (const f of ['L', 'R']) {
      const ankH = c.cp('bip_foot_' + f).y;
      const tg = c.root.worldToLocal(feet[f].g.clone()).add(V(0, ankH + feet[f].h + FOOT_CLEAR, 0));
      legIK(c, f, tg, feet[f].pitch);
    }
  } else if (hasLegs) {
    const drop = 0.012 * c.height + 0.004 * c.height * (0.5 + 0.5 * br) + (st.crouch ?? 0);
    c.root.position.y = base.y - drop; c.root.updateMatrixWorld(true);
    for (const f of ['L', 'R']) { const g = c.cp('bip_foot_' + f); g.y += drop; legIK(c, f, g, 0); }
  }
  else { c.root.position.y = base.y; c.root.updateMatrixWorld(true); }
  // cabeça: olhar + vida
  if (st.look) lookAt(c, st.look, st.lookW ?? 1, t);
  else { c.add('bip_neck', qAxis(Y, 0.04 * n1)); c.add('bip_head', qAxis(X, 0.02 * n2)); }
  if (st.headTilt) c.add('bip_head', qAxis(Z, st.headTilt));
  if (ex > 0 && st.twitch !== false) { const tw = twitchAt(c.name, t); c.add('bip_head', qAxis(Z, 0.14 * ex * tw.r).multiply(qAxis(Y, 0.12 * ex * tw.y)).multiply(qAxis(X, 0.05 * ex * tw.p))); }
  if (ex > 0) c.add('bip_head', qAxis(Z, 0.05 * ex * noise1(t * 0.7, c.name.length + 51)));
  // mandibula
  const jaw = st.jaw ?? 0;
  const JB = ['bip_jaw', 'bip_endojaw', 'bip_jawendo', 'bip_lowerEndoJaw'].filter(k => c.has(k)); const R0 = Object.fromEntries(JB.map(k => [k, c.R[k] ? c.R[k].clone() : null]));
  const applyJaw = j => { for (const k of JB) { const q = qAxis(X, k === 'bip_jaw' ? j : j * 0.8); c.R[k] = R0[k] ? q.multiply(R0[k]) : q; c.apply(k); } c.root.updateMatrixWorld(true); };
  if (jaw) applyJaw(jaw);
  // REGRA RIGIDA: a boca nunca atravessa o corpo (fecha a boca / levanta a cabeca o quanto precisar)
  face(c, t, st);
  if (st.extra) st.extra(c, t);
  c.root.updateMatrixWorld(true);
  // REGRA RIGIDA (por ultimo, depois de tudo que mexe na cabeca): a boca nunca atravessa o corpo
  if (st.guard !== false && c.has('bip_jaw')) c.jawUsed = guardJaw(c, jaw, applyJaw, a => { const q0 = c.R['bip_head'] ? c.R['bip_head'].clone() : new THREE.Quaternion(); c.R['bip_head'] = q0.multiply(qAxis(X, -a)); c.apply('bip_head'); c.root.updateMatrixWorld(true); });
  holdApply(c);
}

export function legIK(c, f, T, pitch = 0) {
  const h = 'bip_hip_' + f, k = 'bip_knee_' + f, a = 'bip_foot_' + f;
  const Hb = c.cp(h), Kb = c.cp(k), Ab = c.cp(a); const l1 = Hb.distanceTo(Kb), l2 = Kb.distanceTo(Ab);
  const H = c.cur(h); const D = T.clone().sub(H); let dist = D.length(); dist = clamp(dist, Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.999);
  const Dn = D.normalize(); const ca = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1); const ang = Math.acos(ca);
  const pole = V(0, 0, 1).addScaledVector(V(Math.sign(Hb.x), 0, 0), 0.08).normalize();
  const pp = pole.clone().addScaledVector(Dn, -pole.dot(Dn)).normalize();
  const K = H.clone().addScaledVector(Dn, l1 * Math.cos(ang)).addScaledVector(pp, l1 * Math.sin(ang));
  const Tn = H.clone().addScaledVector(Dn, dist);
  const td0 = Kb.clone().sub(Hb).normalize(), sd0 = Ab.clone().sub(Kb).normalize();
  const td = K.clone().sub(H).normalize(), sd = Tn.clone().sub(K).normalize();
  c.orient(h, qFrame(td0, Z, td, pp));
  c.orient(k, qFrame(sd0, Z, sd, pp));
  c.orient(a, qAxis(X, -pitch));
}

export function lookAt(c, target, w = 1, t = 0) {
  c.root.updateMatrixWorld(true);
  const hp = c.cur('bip_head'); const tl = c.root.worldToLocal(target.clone()); const d = tl.sub(hp);
  const yaw = clamp(Math.atan2(d.x, d.z), -1.2, 1.2) * w, pitch = clamp(Math.atan2(-d.y, Math.hypot(d.x, d.z)), -0.6, c.maxDown ?? 0.6) * w;   // maxDown: focinho/queixo longo nao afunda no peito
  c.add('bip_neck', qAxis(Y, yaw * 0.4).multiply(qAxis(X, pitch * 0.35)));
  // cabeca: compensa o que o pescoco ja girou (rotacoes no referencial do pai)
  c.add('bip_head', qAxis(Y, yaw * 0.6).multiply(qAxis(X, pitch * 0.65)));
}
export { smoother };

// ---------- rosto vivo: piscar, palpebra por emocao, sobrancelhas, olhos (microssacadas), orelhas ----------
// st.lid (0 aberto normal .. 1 fechado; negativo = arregalado), st.brow (-1 franze/raiva .. +1 sobe/susto), st.blinks (false desliga),
// st.eyeLook (Vector3 mundo pra onde os olhos olham), st.ears (0..1 orelhas pra tras = ameaca)
export function blinkAt(name, t) {
  const seed = name.length * 7.31; let k = 0, tb = 0.6 + (hash01(seed) * 1.5);
  while (tb < t - 0.3 && k < 200) { k++; tb += 2.3 + hash01(seed + k * 3.7) * 2.6; }
  const u = t - tb; if (u < 0 || u > 0.22) return 0;
  return u < 0.07 ? smoother(u / 0.07) : 1 - smoother((u - 0.07) / 0.15);
}
export function twitchAt(name, t) {
  const seed = name.length * 3.17 + 5; let k = 0, tb = 0.4 + hash01(seed) * 1.2;
  while (tb + 1.0 < t && k < 300) { k++; tb += 1.4 + hash01(seed + k * 2.3) * 1.2; }
  const u = t - tb; if (u < 0 || u > 1.0) return { r: 0, y: 0, p: 0 };
  const a = u < 0.3 ? smoother(u / 0.3) : 1 - smoother((u - 0.55) / 0.45);   // olhada suave (sem estalo)
  const h = k * 1.91 + seed; return { r: a * (hash01(h) * 2 - 1), y: a * (hash01(h + 1) * 2 - 1), p: a * (hash01(h + 2) * 2 - 1) };
}
function hash01(x) { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function face(c, t, st = {}) {
  const F = c.face || { lids: [], brows: [], eyes: [] };
  const bl = st.blinks === false ? 0 : blinkAt(c.name, t);
  const lid = clamp((st.lid ?? 0) + (1 - (st.lid ?? 0)) * bl, -0.35, 1);
  for (const [n, sgn] of F.lids) if (c.has(n)) c.add(n, qAxis(X, lid * (F.lidAng || 0.9) * sgn));
  // palpebras por deslocamento (rig Rigify do Crying Child: ossos ao longo da borda da palpebra)
  if (F.lidOff) for (const [n, d] of F.lidOff) if (c.has(n)) c.offset(n, V(0, (d < 0 ? Math.max(lid, 0) : lid) * d, 0));
  // sobrancelhas: sobe/desce e inclina (raiva = pontas internas pra baixo)
  const brow = st.brow ?? 0; const h = c.height;
  F.brows.forEach((n, i) => { if (!c.has(n)) return; const side = c.cp(n).x >= (F.cx || 0) ? 1 : -1;
    const inner = Math.abs(c.cp(n).x - (F.cx || 0)) < 0.03 ? 1 : 0.4;   // sem rotacao (Rigify): ponta interna desce mais na raiva/tristeza
    c.offset(n, V(0, (F.browAmp || 1) * (0.012 * h * brow * (brow < 0 && F.browNoRot ? inner : 1) + 0.002 * h * noise1(t * 0.6, i + 5)), 0));
    if (brow < 0 && !F.browNoRot) c.add(n, qAxis(Z, -0.28 * brow * side)); });
  if (F.caps) for (const p of F.caps) p.userData.set(lid);
  // boca (Crying Child): abre (st.jaw) + cantos caidos no choro (st.frown 0..1) + tremidinha de soluco (st.sob 0..1)
  if (F.mouth && c.has(F.mouth)) { const sob = (st.sob ?? 0) * (0.5 + 0.5 * Math.sin(t * 9.0)) * (0.6 + 0.4 * noise1(t * 2.1, 77));
    c.add(F.mouth, qAxis(X, (F.mouthAng || 1) * ((st.jaw ?? 0) + 0.08 * sob))); }
  if (F.corners) { const fr = st.frown ?? 0; F.corners.forEach(n => c.has(n) && c.offset(n, V(0, -0.006 * fr, 0.001 * fr))); }
  // olhos: microssacadas + direcao
  const sac = V(0.06 * stepNoise(t, c.name.length), 0.04 * stepNoise(t + 9.1, c.name.length + 1), 0);
  for (const n of F.eyes) if (c.has(n)) c.add(n, qAxis(Y, sac.x).multiply(qAxis(X, sac.y)));
  // orelhas (Foxys, Freddy, Bonnie, Yenndo): tremidinha viva + pra tras na ameaca
  for (const s of ['L', 'R']) { const n = c.has('bip_ear_' + s) ? 'bip_ear_' + s : (c.has('bip_ear_0_' + s) ? 'bip_ear_0_' + s : null); if (!n) continue;
    const tw = 0.05 * noise1(t * 1.3, s === 'L' ? 3 : 4) + 0.25 * (st.ears ?? 0); c.add(n, qAxis(X, -tw)); }
}
function stepNoise(t, seed) {      // olhar que "pula" (sacada) e fica: degraus suaves de 0,05 s a cada ~0,6-1,4 s
  const k = Math.floor(t / 0.9), u = t / 0.9 - k; const a = hash01(seed + k) * 2 - 1, b = hash01(seed + k + 1) * 2 - 1;
  return mix(a, b, smoother(clamp((u - 0.94) / 0.06)));
}

// ---- maos vivas (todos os personagens): punho com movimento + dedos curvados com vida ----
// st.hands = { L: { curl, point, spread }, R: {...} }  curl: 0 relaxado .. 1 punho fechado; point: indicador esticado (0..1)
function fingerRig(c) {
  if (c._fing !== undefined) return c._fing;
  const out = {};
  for (const s of ['L', 'R']) {
    const hn = 'bip_hand_' + s; if (!c.has(hn)) continue;
    const hb = c.bones[hn]; const keyOf = b => Object.keys(c.bones).find(k => c.bones[k] === b);
    const fingers = [];
    for (const ch of hb.children) { if (!ch.isBone) continue; const chain = []; let b = ch;
      while (b && b.isBone && chain.length < 4) { const k = keyOf(b); if (!k || /end|WireBase|palm/i.test(k)) break; chain.push(k); b = b.children.find(x => x.isBone); }
      if (chain.length) fingers.push({ chain, thumb: /thumb|Finger0$/i.test(chain[0]) }); }
    if (!fingers.length) { out[s] = { fingers: [], hn }; continue; }
    const hp = c.cp(hn), bases = fingers.map(f => c.cp(f.chain[0]));
    // polegar sem nome: base mais afastada das outras
    if (!fingers.some(f => f.thumb) && fingers.length >= 4) { let bi = 0, bd = -1; bases.forEach((b, i) => { let d = 0; bases.forEach((o, j) => { if (j !== i) d += b.distanceTo(o); }); if (d > bd) { bd = d; bi = i; } }); fingers[bi].thumb = true; }
    const nt = fingers.map((f, i) => [f, bases[i]]).filter(([f]) => !f.thumb);
    const cen = V(); nt.forEach(([, b]) => cen.add(b)); cen.multiplyScalar(1 / Math.max(1, nt.length));
    const hdir = cen.clone().sub(hp).normalize();
    let lat = V(1, 0, 0); if (nt.length >= 2) { let a = nt[0][1], bb = nt[1][1], bd = 0; for (const [, p] of nt) for (const [, q] of nt) { const d = p.distanceTo(q); if (d > bd) { bd = d; a = p; bb = q; } } lat = bb.clone().sub(a).normalize(); }
    let n = V().crossVectors(hdir, lat).normalize();
    // lado da palma: curvatura de bind dos dedos -> polegar -> palma pra dentro/baixo
    let sc = 0; for (const f of fingers) if (!f.thumb && f.chain.length >= 2) { const k = f.chain; const d0 = c.dirBind(hn === k[0] ? k[0] : k[0], k[1]); const tipK = k[k.length - 1]; const d1 = c.cp(tipK).sub(c.cp(k[0])).normalize(); sc += d1.sub(hdir).dot(n) - 0 * d0.x; }
    if (Math.abs(sc) < 0.02) { const th = fingers.find(f => f.thumb); if (th) sc = c.cp(th.chain[0]).sub(cen).dot(n); }
    if (Math.abs(sc) < 0.005) { const sx = Math.sign(hp.x) || 1; sc = n.dot(V(-sx, -1, 0)); }
    if (sc < 0) n.negate();
    if (c.palmFlip) n.negate();   // rigs em que a heuristica erra o lado da palma (dedos dobrando pra tras)
    out[s] = { fingers, hn, n, hdir };
  }
  c._fing = out; return out;
}
export function hands(c, t, st) {
  if (typeof window !== "undefined" && window.__noHands) return;
  const R = fingerRig(c); const sd = c.name.length * 2.3, ex = st.expr ?? 1;
  for (const s of ['L', 'R']) {
    const H = R[s]; if (!H) continue; const o = (typeof window !== 'undefined' && window.__handsOv) || (st.hands && st.hands[s]) || {};
    const k = s === 'L' ? 0 : 7;
    // punho: nunca travado no bind
    const la = nm(c, 'bip_lowerarm_' + s);
    if (c.has(la) && H.hdir) { const e0 = c.dirBind(la, H.hn); const ax = V().crossVectors(e0, H.n).normalize(); if (ax.lengthSq() > 0.1) c.add(H.hn, qAxis(ax, (0.12 + 0.1 * noise1(t * 0.7, sd + k)) * ex).multiply(qAxis(e0, 0.12 * noise1(t * 0.5, sd + k + 3) * ex))); }
    else if (c.has(la)) { const e0 = c.dirBind(la, H.hn); c.add(H.hn, qAxis(X, 0.14 * noise1(t * 0.7, sd + k) * ex).multiply(qAxis(e0, 0.1 * noise1(t * 0.5, sd + k + 3) * ex))); }
    if (!H.fingers.length) continue;
    const curl = clamp(o.curl ?? 0.32), point = clamp(o.point ?? 0), spread = o.spread ?? 0;
    H.fingers.forEach((f, i) => {
      const wav = 0.08 * noise1(t * 0.9 + i * 0.37, sd + k + i * 5) * ex;            // cada dedo com vida propria
      const isIdx = !f.thumb && i === H.fingers.findIndex(g => !g.thumb && /index|Finger1$/i.test(g.chain[0]));
      let a = mix(0.28, 1.35, curl) + wav; if (isIdx) a = mix(a, 0.03, point);
      if (f.thumb) a = mix(0.18, 0.55, curl) + 0.5 * wav;
      f.chain.forEach((b, j) => {
        const nb = f.chain[j + 1]; const dir = nb ? c.dirBind(b, nb) : c.dirBind(f.chain[Math.max(0, j - 1)], b);
        if (!nb && j === 0) return;
        const ax = V().crossVectors(dir, H.n); if (ax.lengthSq() < 1e-4) return; ax.normalize();
        let q = qAxis(ax, a * (j === 0 ? 0.85 : 1.0));
        if (j === 0 && spread && !f.thumb) q = qAxis(H.n, spread * (i - (H.fingers.length - 1) / 2) * 0.08).multiply(q);
        c.add(b, q);
      });
    });
  }
}

// rigs com cotovelo dobrado no bind (Springtrap, Nightmare Fredbear): endireita o antebraco no eixo do braco antes
// de dobrar, senao a dobra do bind vira um braco cruzando a barriga quando o braco desce
function straightenElbow(c, ua, la, ha) {
  const d0 = c.dirBind(ua, la), e0 = c.dirBind(la, ha);
  if (d0.angleTo(e0) < 0.2) return;
  c.add(la, new THREE.Quaternion().setFromUnitVectors(e0, d0));
}
export { straightenElbow };

// ---- FISICA: objetos seguros na mao (balao e placa do BB) ----
// O pulso segura o cabo EM PE (orientacao do objeto segue o corpo, nao o giro da mao) e o objeto NUNCA atravessa
// o corpo: esferas do objeto x esferas da cabeca/tronco/pelvis -> inclina pra fora ate ficar livre (minimo continuo).
const HOLDS = { bb: ['Balloon_Bn', 'Sign_Bn'] };
const FIXED_ARM = { bb: 'R' };   // BB: a mao do balao fica PARADA, esticada pro lado (como no jogo)
function vertsByBone(c) {            // vertices (mundo, na pose de repouso) agrupados pelo osso dominante
  const out = {}; const v = V();
  c.root.traverse(o => { if (!o.isSkinnedMesh || !o.visible) return; const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
    for (let i = 0; i < si.count; i += 2) { let bw = 0, bi = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } }
      const bn = o.skeleton.bones[bi]; if (!bn) continue; o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); (out[bn.name] = out[bn.name] || []).push(v.clone()); } });
  return out;
}
const sphereLocal = (pts, bone, top, root) => {   // caixa no espaco da RAIZ (y = pra cima) -> esfera -> guarda no espaco do osso
  const toR = new THREE.Matrix4().copy(root.matrixWorld).invert(); const b = new THREE.Box3(); for (const p of pts) b.expandByPoint(p.clone().applyMatrix4(toR));
  const sz = b.getSize(V()), ctr = b.getCenter(V()); let r = top ? 0.5 * Math.max(sz.x, sz.z) : 0.5 * Math.max(sz.x, sz.y, sz.z) * 0.85; if (top) ctr.y = b.max.y - r;
  const rs = root.getWorldScale(V()).x, bs = bone.getWorldScale(V()).x; const cw = ctr.applyMatrix4(root.matrixWorld);
  return { ctr: bone.worldToLocal(cw), r: r * rs / bs }; };
function holdInit(c) {
  if (c._hold !== undefined) return; c._hold = [];
  const list = HOLDS[c.name]; if (!list) return;
  c.root.updateMatrixWorld(true);
  const vb = vertsByBone(c); const byName = n => Object.keys(vb).find(k => k === n || k.startsWith(n + '_') || k.startsWith(n));
  const body = [];
  for (const bn of ['bip_head', 'bip_spine', 'bip_pelvis']) { const b = c.bones[bn]; const k = byName(b ? b.name : bn); if (!b || !k) continue; const s = sphereLocal(vb[k], b, false, c.root); body.push({ b, ...s }); }
  const rq = c.root.getWorldQuaternion(new THREE.Quaternion());
  for (const pn of list) { const pb = c.bones[pn]; if (!pb) continue;
    const pp = pb.getWorldPosition(V()); let best = null, bd = 1e9;
    for (const h of ['bip_hand_L', 'bip_hand_R']) if (c.has(h)) { const d = c.wp(h).distanceTo(pp); if (d < bd) { bd = d; best = h; } }
    if (!best) continue; const hb = c.bones[best];
    const grip = hb.worldToLocal(pp.clone());
    const qRel = rq.clone().invert().multiply(pb.getWorldQuaternion(new THREE.Quaternion()));
    const k = Object.keys(vb).find(n => n === pb.name); const sph = k ? sphereLocal(vb[k], pb, /Balloon/.test(pn), c.root) : { ctr: V(0, 0.3, 0), r: 0.15 };
    if (!/Balloon/.test(pn)) sph.r *= 0.5;   // placa e chata: esfera menor (a caixa inteira exagera)
    const ps = pb.getWorldScale(V()).x;
    const qH = hb.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(pb.getWorldQuaternion(new THREE.Quaternion()));
    // placa: orientacao "em pe" = a que ela teria com o braco em repouso (gira o repouso T -> braco abaixado)
    const sd = best.slice(-1), ua = 'bip_upperarm_' + sd, la = 'bip_lowerarm_' + sd; let qUp = qRel;
    if (!/Balloon/.test(pn) && c.has(ua) && c.has(la)) {   // simula o braco em repouso de verdade (mesmo aim do pose) e le a orientacao
      const d0 = c.dirBind(ua, la), sx = Math.sign(d0.x) || 1; c.aim(ua, d0, Z, V(sx * 0.3, -1, 0.05).normalize(), Z);
      const e0 = c.dirBind(ua, la); c.add(la, qAxis(V().crossVectors(e0, Z).normalize(), 0.22)); c.root.updateMatrixWorld(true);
      qUp = new THREE.Quaternion().setFromAxisAngle(Z, (window.__signRot ?? 1) * Math.PI / 2).multiply(rq.clone().invert().multiply(hb.getWorldQuaternion(new THREE.Quaternion()).multiply(qH))); c.reset(); c.root.updateMatrixWorld(true); }
    c._hold.push({ pb, hb, grip, qRel: qUp, qH, upright: true, sph, ps }); }   // os dois ficam EM PE na mao (o pulso compensa)   // balao: cabo em pe; placa: presa na mao
  c._body = body;
}
function holdApply(c) {
  if (!c._hold || !c._hold.length) return;
  c.root.updateMatrixWorld(true);
  const rq = c.root.getWorldQuaternion(new THREE.Quaternion()), up = V(0, 1, 0);
  const bodyW = (c._body || []).map(({ b, ctr, r }) => ({ p: b.localToWorld(ctr.clone()), r: r * b.getWorldScale(V()).x }));
  const sp = c.wp('bip_spine'); c._holdBad = '';
  for (const h of c._hold) {
    const { pb, hb, grip, qRel, qH, upright, sph, ps } = h;
    const g = hb.localToWorld(grip.clone());
    const q0 = upright ? rq.clone().multiply(qRel) : hb.getWorldQuaternion(new THREE.Quaternion()).multiply(qH);
    const outw = g.clone().sub(sp); outw.y = 0; if (outw.lengthSq() < 1e-6) outw.set(1, 0, 0); outw.normalize();
    const ax = V().crossVectors(up, outw).normalize();          // gira o topo pra fora do corpo
    const cOf = th => { const q = new THREE.Quaternion().setFromAxisAngle(ax, th).multiply(q0); return { q, p: g.clone().add(sph.ctr.clone().multiplyScalar(ps).applyQuaternion(q)) }; };
    const free = th => { const { p } = cOf(th); for (const B of bodyW) if (p.distanceTo(B.p) < B.r + sph.r * ps + 0.015) return false; return true; };
    let th = upright ? 0.12 : 0; while (th < 1.5 && !free(th)) th += 0.01;
    if (th >= 1.5) c._holdBad += pb.name + ' ';
    const { q } = cOf(th);   // deterministico: o minimo livre muda continuo com a pose
    const w = new THREE.Matrix4().compose(g, q, pb.getWorldScale(V()));
    const loc = new THREE.Matrix4().copy(pb.parent.matrixWorld).invert().multiply(w);
    loc.decompose(pb.position, pb.quaternion, pb.scale); pb.updateMatrixWorld(true); }
}

// vida por cima do mocap (o mocap so gira o corpo): rosto + maos/dedos
export function life(c, t, st = {}) { c.root.updateMatrixWorld(true); face(c, t, st); hands(c, t, st); c.root.updateMatrixWorld(true); }
