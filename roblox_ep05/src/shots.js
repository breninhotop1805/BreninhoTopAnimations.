// EP05 "Nesta cidade" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (word onset − 0.04).
// HIS model never changes. Tomás is never a body: his presence = a soft golden light (FX.glow + sparks), warm, never creepy.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
POSE15.wave = { arms: c => [[c.armL, c.torso, V(1.25, 2.9, 0.4)]], head: [0, 0, -0.1], face: { eyes: 'happy', mouth: 'grin' } };
POSE15.waveR = { arms: c => [[c.armR, c.torso, V(-1.25, 2.9, 0.4)]], head: [0, 0, 0.1], face: { eyes: 'happy', mouth: 'grin' } };
POSE15.pointAt = { arms: c => [[c.armR, c.torso, V(-0.6, 1.6, 2.0)]], head: [0, 0, 0] };
POSE15.pointUp = { arms: c => [[c.armR, c.torso, V(-1.45, 3.6, 0.35)]], head: [-0.35, 0, 0], face: { eyes: 'shock', mouth: 'o' } };
POSE15.self = { arms: c => [[c.armR, c.torso, V(-0.1, 1.4, 0.65)]], head: [0.05, 0, 0.1], face: { eyes: 'happy', mouth: 'smile' } };
POSE15.five = { arms: c => [[c.armR, c.torso, V(-0.7, 3.1, 0.6)]], head: [-0.1, 0, 0.12], face: { eyes: 'happy', mouth: 'laugh' } };
POSE15.dismiss = { arms: c => [[c.armR, c.torso, V(-1.0, 1.9, 1.1)]], head: [0, 0, -0.15], face: { eyes: 'closed', mouth: 'smile' } };
POSE15.stir = { arms: c => [[c.armR, c.torso, V(-0.45, 1.1, 1.3)]], head: [0.3, 0, 0] };
POSE15.holdUp = { arms: c => [[c.armR, c.torso, V(-0.75, 2.3, 1.15)], [c.armL, c.torso, V(0.75, 2.3, 1.15)]], head: [-0.05, 0, 0] };
POSE15.holdDraw = { arms: c => [[c.armR, c.torso, V(-0.5, 0.25, 1.15)], [c.armL, c.torso, V(0.5, 0.25, 1.15)]], head: [0.05, 0, 0] };
POSE15.carryPlate = { arms: c => [[c.armR, c.torso, V(-0.45, 1.25, 1.25)], [c.armL, c.torso, V(0.45, 1.25, 1.25)]], torso: [0.05, 0, 0] };
POSE15.touchDown = { arms: c => [[c.armR, c.torso, V(-0.3, 0.0, 1.9)]], torso: [0.35, 0, 0], head: [0.3, 0, 0] };
POSE15.blockDoor = { arms: c => [[c.armR, c.torso, V(-0.6, 2.2, 1.5)]], head: [0, 0, 0], face: { eyes: 'angry', mouth: 'frown', brow: 0.8 } };
POSE15.breath = { arms: c => [[c.armR, c.torso, V(-0.15, 1.45, 0.62)]], head: [-0.12, 0, 0], torso: [-0.06, 0, 0], face: { eyes: 'closed', mouth: 'smallo' } };
export function makeShots(ctx) { const { C, S, P, FX, camera, grade, bloom } = ctx; const SH = []; const at = (t, name, fn, o = {}) => SH.push({ t, name, fn, ...o });
  const N = C.N, MAE = C.MAE, PAI = C.PAI, LIA = C.LIA, K = C.kids;
  // ---------- helpers ----------
  const put = (x, s, c, px, pz, ry = 0, y = 0) => { x.scene = s; s.add(c.root); c.root.position.set(px, y, pz); c.root.rotation.y = ry; x.live.push(c); return c; };
  const headP = (c, dy = 0) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, 0.66 + dy, 0.3)); };
  function shot(x, target, dir, dist, fov = 40, o = {}) { const k = eio(x.u); const d = dist * (1 - (o.push ?? 0.05) * x.d * k); const P_ = target.clone().add(dir.clone().normalize().multiplyScalar(d)); if (o.drift) P_.add(V(o.drift * (k - 0.5), 0, 0).applyAxisAngle(V(0, 1, 0), Math.atan2(dir.x, dir.z)));
    if (o.rise) P_.y += o.rise * (k - 0.5); camera.position.copy(P_); camera.lookAt(target); camera.fov = fov; if (o.punch != null) camera.fov *= 1 - (o.pk ?? 0.12) * eo(seg(x.L, o.punch, o.punch + 0.25)); x.focus = d; }
  const frame = (x, pts, dir, o = {}) => { const c = pts.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / pts.length).add(o.off || V(0, 0, 0)); const dn = dir.clone().normalize(); camera.fov = o.fov || 42; camera.updateProjectionMatrix(); const m = o.m ?? 0.66;
    const rm = x.scene?.userData.room, inside = p => !rm || (Math.abs(p.x) < rm.W / 2 - 0.9 && Math.abs(p.z - (rm.CZ || 0)) < rm.D / 2 - 0.9 && p.y < rm.H - 0.9);
    const fits = () => { camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); return pts.every(p => { const q = p.clone().project(camera); return Math.abs(q.x) < m && Math.abs(q.y) < m && q.z < 1; }); };
    let d = o.min ?? 3, entered = false; for (; d < 90; d += 0.2) { camera.position.copy(c).addScaledVector(dn, d); const ins = inside(camera.position); if (ins) entered = true; if (!ins && !entered) continue; if (!ins) { d -= 0.2; camera.position.copy(c).addScaledVector(dn, d); camera.lookAt(c); while (!fits() && camera.fov < 78) camera.fov += 1; break; } camera.lookAt(c); if (fits()) break; }
    d *= 1 - (o.push ?? 0.05) * x.d * eio(x.u); camera.position.copy(c).addScaledVector(dn, d); if (o.rise) camera.position.y += o.rise * (eio(x.u) - 0.5); camera.lookAt(c); if (o.punch != null) camera.fov *= 1 - (o.pk ?? 0.1) * eo(seg(x.L, o.punch, o.punch + 0.25)); x.focus = d; };
  const camAt = (x, pos, look, fov = 42) => { camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; x.focus = pos.distanceTo(look); };
  const lap = (c, w = 1) => { c.root.updateMatrixWorld(true); for (const [A, Lg] of [[c.armR, c.legR], [c.armL, c.legL]]) { const a = Lg.piv.getWorldPosition(V(0, 0, 0)), k = Lg.knee.getWorldPosition(V(0, 0, 0)); reach(c, A, a.lerp(k, 0.62).add(V(0, 0.42 * c.root.scale.y, 0)), w); } };
  const palm = (c, side = 'R') => { c.root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(c['arm' + side].handMesh).getCenter(V(0, 0, 0)); };
  const lookTo = (c, p, w = 1) => { c.root.updateMatrixWorld(true); const hp = c.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.66 * c.root.scale.y, 0)); const d = p.clone().sub(hp); let yaw = Math.atan2(d.x, d.z) - c.root.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    c.head.rotation.y += cl(yaw, -1.0, 1.0) * w; c.torso.rotation.y += (cl(yaw - 1.0, 0, 0.4) + cl(yaw + 1.0, -0.4, 0)) * w; c.head.rotation.x += cl(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.45, 0.45) * w; };
  const sparks = (x, s, p, o = {}) => { const g = FX.sparks; s.add(g); g.position.copy(p); for (const h of g.children) { const ph = (h.userData.ph + x.t * (o.speed || 0.35)) % 1; const r = (o.r || 1.6) * h.userData.r * (0.4 + ph * 0.6); h.position.set(Math.cos(h.userData.a + ph * 2) * r, (o.up ?? 2.2) * ph - 0.6, Math.sin(h.userData.a + ph * 2) * r);
      h.scale.setScalar((o.size || 0.3) * (1 - ph * 0.6)); h.material.opacity = (o.amt ?? 1) * Math.sin(ph * Math.PI); h.material.color.set(o.col || '#ffe08a'); } };
  // Tomás' presence: a soft warm golden light (bobbing) + slow golden sparks
  const presence = (x, s, p, amt = 1, size = 1.6) => { const g = FX.glow; s.add(g); g.position.copy(p).add(V(0, 0.12 * Math.sin(x.t * 2.2), 0)); g.scale.setScalar(size * (0.92 + 0.08 * Math.sin(x.t * 3.1))); g.material.color.set('#ffd070'); g.material.opacity = 0.85 * amt; sparks(x, s, p, { r: 0.9, up: 1.6, amt: 0.8 * amt, size: 0.22, speed: 0.25 }); };
  const bubble = (x, s, spr, p, a, sz = 1.3) => { if (x.L < a) return; s.add(spr); spr.position.copy(p); const k = springE(seg(x.L, a, a + 0.35)); spr.scale.setScalar(sz * k); spr.position.y += 0.15 * Math.sin(x.t * 3); };
  const tint = (r, g, b) => grade.tint.value.set(r, g, b);
  const sitAt = (x, s, c, st, w = 1) => { put(x, s, c, st.x, st.z, st.ry, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'mesa']); lap(c, w); return c; };
  // street geometry
  const OURS = s => s.userData.ours, DOOR = V(2.88, 0, 0.3), NUM = s => { const n = OURS(s).num; n.updateMatrixWorld(true); return n.getWorldPosition(V(0, 0, 0)); };
  const FAM = [[-0.6, 3.4], [4.0, 3.4], [1.6, 6.6], [5.6, 6.9]]; const family = (x, s, dz = 0) => { const L = [PAI, MAE, N, LIA]; L.forEach((c, i) => { put(x, s, c, FAM[i][0], FAM[i][1] + dz, 0, 0); alive(c, x.t, 1, i); }); return L; };
  // kitchen
  const K5 = s => s.userData.seats; const dinner = (x, s, o = {}) => { const st = K5(s); const L = [[PAI, 0], [MAE, 1], [N, 2], [LIA, 3]]; L.forEach(([c, i]) => { if (o.skip?.includes(c)) return; sitAt(x, s, c, st[i]); alive(c, x.t, 0.8, i); }); return st; };
  const calShot = (x, oldD, oldN, newD, newN, col) => { const s = S.kitchen; const c = s.userData.cal; c.set(oldD, oldN, newD, newN, eio(seg(x.L, 0.08, 0.45)), col); c.updateMatrixWorld(true); const p = c.getWorldPosition(V(0, 0, 0)); shot(x, p, V(1, -0.04, 0.12), 7.8, 40, { push: 0.06 }); return s; };
  // ======================= SHOTS =======================
  // 1 "Nesta cidade," — crane down over the colourful street: every door has a glowing golden number; HE walks toward camera
  at(0.0, 'abertura', x => { const s = S.street; const h = put(x, s, N, -2.0, 5, Math.PI, 0); walkPath(h, x.L + 0.3, 0, 3, [-2.0, 8.0], [-2.0, 2.5], { stride: 2.3 }); h.root.rotation.y = 0; walkPath(h, x.L + 0.3, 0, 3, [-2.0, 2.5], [-2.0, 7.0], { stride: 2.3 }); h.setFace({ eyes: 'happy', mouth: 'grin' });
    const k = eio(x.u); camAt(x, V(-1.5, 15 - 8 * k, 22 - 4 * k), V(-1.5, 6.5 - 1.5 * k, 3), 46); return s; });
  // 2 "toda casa conta" — close on a neighbour's door: its golden number pops 2 -> 3
  at(1.03, 'casa', x => { const s = S.street; const h = s.userData.H.A[3]; const n = h.num; n.flip('2', '3', seg(x.L, 0.45, 0.95)); n.updateMatrixWorld(true); const p = n.getWorldPosition(V(0, 0, 0)); sparks(x, s, p, { r: 1.2, up: 1.5, amt: sm(seg(x.L, 0.45, 0.6)) * (1 - sm(seg(x.L, 1.0, 1.3))) });
    shot(x, p.clone().add(V(0, -2.2, 0)), V(0.15, 0.05, 1), 9.5, 40, { push: 0.07 }); return s; }, { noQA: true });
  // 3 "quantas pessoas moram nela" — a family of 3 waves under their number 3
  at(2.33, 'pessoas', x => { const s = S.street; const hx = -17 - 2.7; s.userData.H.A[3].num.set('3'); const L = [[C.VIZ, hx - 2.8, 3.2], [K[1], hx + 0.6, 5.6], [K[3], hx + 4.6, 4.8]]; L.forEach(([c, px, pz], i) => { put(x, s, c, px, pz, 0, 0); alive(c, x.t, 1, i); if (i === 1) pose15(c, 'waveR', gestW(x.L, 0.2, 99), x.t); else c.setFace({ eyes: 'happy', mouth: 'smile' }); });
    frame(x, L.map(([c]) => headP(c, 0.6)).concat([V(hx, 10.6, 0.6)]), V(0.1, 0.12, 1), { fov: 52, m: 0.68 }); return s; });
  // 4 "Hoje de manhã," — OUR house in the morning sun: HE steps out of the door
  at(3.74, 'manha', x => { const s = S.street; OURS(s).num.set('4'); const h = put(x, s, N, 2.88, 1.2, 0, 0); walkPath(h, x.L, 0, 0.9, [2.88, 1.2], [2.88, 4.4], { stride: 2.2 }); h.setFace({ eyes: 'happy', mouth: 'smile' }); s.userData.ours.door.set(1);
    frame(x, [headP(h, 0.8), headP(h, -3.6), V(2.88, 10.8, 0.6)], V(0.1, 0.1, 1), { fov: 42, m: 0.66 }); return s; });
  // 5 "a nossa contou cinco," — HE looks up: the 4 flips to a golden 5 (sparks), he points up, O.O
  at(4.65, 'contou', x => { const s = S.street; const n = OURS(s).num; n.flip('4', '5', seg(x.L, 0.55, 1.0)); const h = put(x, s, N, 2.88, 4.6, 0.15, 0); alive(h, x.t, 1, 1); pose15(h, 'pointUp', gestW(x.L, 0.7, 99), x.t); if (x.L < 0.7) h.setFace({ eyes: 'normal', mouth: 'smile' }); h.head.rotation.x -= 0.3 * sm(seg(x.L, 0.3, 0.8));
    sparks(x, s, NUM(s), { r: 1.4, up: 1.6, amt: sm(seg(x.L, 0.5, 0.65)) }); frame(x, [NUM(s).add(V(0, 0.8, 0)), headP(h, 0.4), headP(h, -2.6)], V(0.05, -0.22, 1), { fov: 42, m: 0.64, punch: 0.6, pk: 0.1 }); return s; });
  // 6 "e a gente é em quatro." — the four of us under the golden 5
  at(5.80, 'quatro', x => { const s = S.street; const L = family(x, s); L.forEach((c, i) => c.setFace(i === 2 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'normal', mouth: 'smile' })); pose15(N, 'five', 0, x.t);
    frame(x, L.map(c => headP(c, 0.7)).concat([NUM(s).add(V(0, 1, 0))]), V(0, 0.1, 1), { fov: 44, m: 0.68 }); return s; });
  // 7 "O número fica brilhando em cima da porta," — the golden 5 glowing: slow tilt up from the door to the number
  at(7.51, 'brilhando', x => { const s = S.street; const p = NUM(s); OURS(s).num.glow(1 + 0.25 * Math.sin(x.t * 4)); shot(x, p.clone().add(V(0, -1.6 + 1.6 * eio(x.u), 0)), V(0.12, -0.1, 1), 9.0, 40, { push: 0.06 }); return s; }, { noQA: true });
  // 8 "em letras douradas, e nunca erra." — extreme close: light sweeping over the golden digit
  at(9.79, 'douradas', x => { const s = S.street; const p = NUM(s); OURS(s).num.glow(1.2); sparks(x, s, p, { r: 1.2, up: 1.4, amt: 0.7, size: 0.2 }); shot(x, p, V(-0.35 + 0.5 * eio(x.u), 0.05, 1), 4.6, 36, { push: 0.04 }); return s; }, { noQA: true });
  // 9 "A casa do vizinho conta o gato como gente," — the neighbour's house (number 2): him + his cat on the doorstep
  const nbX = 17 - 2.7; const catAt = (x, s, px, pz, ry = 0) => { const c = s.userData.cat ||= (() => { const g = ctx.cat(); return g; })(); s.add(c); c.position.set(px, 0, pz); c.rotation.y = ry; c.scale.set(1, 1, 1); return c; };
  at(12.11, 'vizinho', x => { const s = S.street; const v = put(x, s, C.VIZ, nbX - 2.0, 3.0, 0.2, 0); alive(v, x.t, 1, 2); v.setFace({ eyes: 'happy', mouth: 'smile' }); const c = catAt(x, s, nbX + 1.6, 3.2, -0.2); c.setFace('normal');
    const np = s.userData.nb.num; np.updateMatrixWorld(true); frame(x, [headP(v, 0.6), np.getWorldPosition(V(0, 0, 0)).add(V(0, 1, 0)), V(nbX + 1.6, 0, 3.2)], V(0.1, 0.1, 1), { fov: 42, m: 0.66 }); x.blobs.push({ obj: c, r: 0.8, center: () => c.position.clone().add(V(0, 0.9, 0)) }); return s; });
  // 10 "e ele fica orgulhoso o dia inteiro." — the cat sits PROUD (chest out, chin up, happy eyes), sparkles
  at(14.38, 'orgulhoso', x => { const s = S.street; const c = catAt(x, s, nbX + 1.6, 3.2, 0.2); const k = springE(seg(x.L, 0.1, 0.5)); c.proud(k); c.setFace(x.L > 0.3 ? 'happy' : 'normal'); sparks(x, s, V(nbX + 1.6, 2.2, 3.4), { r: 1.0, up: 1.2, amt: k * 0.8, size: 0.22 });
    shot(x, V(nbX + 1.6, 1.3, 3.4), V(0.25, 0.04, 1), 5.0, 40, { push: 0.07 }); x.blobs.push({ obj: c, r: 0.8, center: () => c.position.clone().add(V(0, 0.9, 0)) }); return s; });
  // 11 "A escola nunca acerta," — the school's golden counter spinning
  const counter = (x, s, base, rate) => { const n = Math.floor(base + rate * x.L); s.userData.counter.set(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')); };
  at(16.57, 'escola', x => { const s = S.school; counter(x, s, 1284, 11); s.userData.school.door.set(1); shot(x, V(0, 9.6, -1.2), V(0.05, -0.05, 1), 16, 42, { push: 0.07 }); return s; }, { noQA: true });
  // 12 "porque conta todo mundo que passa pela porta." — kids streaming through the door, the counter ticking up on every one
  at(17.86, 'passa', x => { const s = S.school; s.userData.school.door.set(1); counter(x, s, 1298, 4); const L = K.slice(0, 5); L.forEach((c, i) => { const ph = ((x.L * 0.5 + i * 0.21) % 1); put(x, s, c, 0, 0, Math.PI, 0); walkPath(c, ph * 3, 0, 3, [(i % 2 ? -1 : 1) * 0.9, 13], [(i % 2 ? -1 : 1) * 0.9, -4.5], { stride: 2.3, linear: true }); c.noFrame = true; c.allowObst = new Set(['escola', 'porta-escola', 'corredor']); c.noQA = true; });
    camAt(x, V(7.5, 7.0, 17 - 1.5 * eio(x.u)), V(0, 6.0, 0), 44); return s; });
  // 13 "E o prédio do prefeito" — the city hall, its sign flickering random numbers
  const jumble = (x, s, a = 0) => { const k = Math.floor(x.t * 12); s.userData.sign.set(String(1000 + ((k * 7919) % 9000))); s.userData.sign.glow(0.6 + 0.4 * ((k % 3) / 2)); };
  at(20.41, 'predio', x => { const s = S.hall; jumble(x, s); shot(x, V(0, 13, 0), V(0.1, -0.05, 1), 34, 44, { push: 0.06 }); return s; });
  // 14 "perdeu a conta em 2019." — the mayor scratching his head, the sign going crazy
  at(21.55, 'perdeu', x => { const s = S.hall; jumble(x, s); const p = put(x, s, C.PREF, 0, 8.5, Math.PI, 0); alive(p, x.t, 1, 2); reach(p, p.armR, p.head.localToWorld(V(-0.55, 1.0, 0.1)), gestW(x.L, 0.1, 99)); p.setFace({ eyes: 'squeeze', mouth: 'wavy', sweat: 1 });
    bubble(x, s, FX.q, headP(p, 1.8), 0.3, 1.3); frame(x, [headP(p, 1.6), headP(p, -1.6)], V(0.15, 0.1, -1), { fov: 40, m: 0.6 }); return s; });
  // 15 "Desde então, só escreve: muitos." — the sign settles on MUITOS (punch)
  at(23.79, 'muitos', x => { const s = S.hall; if (x.L < 0.6) jumble(x, s); else { s.userData.sign.set('MUITOS'); s.userData.sign.glow(1 + 0.6 * eo(seg(x.L, 1.38, 1.6))); } shot(x, V(0, 16.2, 1.6), V(0.05, -0.12, 1), 27, 40, { push: 0.06, punch: 1.38, pk: 0.14 }); return s; }, { noQA: true });
  // 16 "A nossa sempre foi simples." — our house with its 4 (back then), calm morning, flowers
  at(26.13, 'simples', x => { const s = S.street; OURS(s).num.set('4'); frame(x, [V(2.88, 11.0, 0.6), V(2.88, 0.2, 2)], V(0.12, 0.1, 1), { fov: 44, m: 0.62, push: 0.05 }); return s; }, { noQA: true });
  // 17-20 "Meu pai, minha mãe, eu e a Lia, a minha irmã de cinco anos." — one shot per person (each acting)
  const intro = (x, s) => { OURS(s).num.set('4'); return family(x, s); };
  at(27.56, 'pai', x => { const s = S.street; intro(x, s); pose15(PAI, 'waveR', gestW(x.L, 0.15, 99), x.t); frame(x, [headP(PAI, 0.8), headP(PAI, -1.8)], V(0.1, 0.06, 1), { fov: 38, m: 0.55 }); for (const c of [MAE, N, LIA]) c.noFrame = true; return s; });
  at(28.65, 'mae', x => { const s = S.street; intro(x, s); MAE.setFace({ eyes: 'happy', mouth: 'grin', blush: 0.5 }); MAE.head.rotation.z += 0.12 * sm(seg(x.L, 0.1, 0.4)); frame(x, [headP(MAE, 0.8), headP(MAE, -1.8)], V(0.0, 0.06, 1), { fov: 38, m: 0.55 }); for (const c of [PAI, N, LIA]) c.noFrame = true; return s; });
  at(29.37, 'eu', x => { const s = S.street; intro(x, s); pose15(N, 'self', gestW(x.L, 0.05, 99), x.t); frame(x, [headP(N, 0.9), headP(N, -1.8)], V(0.0, 0.06, 1), { fov: 38, m: 0.55 }); for (const c of [PAI, MAE, LIA]) c.noFrame = true; return s; });
  at(29.84, 'lia', x => { const s = S.street; intro(x, s); pose15(LIA, 'five', gestW(x.L, 0.9, 99), x.t); LIA.hip.position.y += 0.25 * Math.max(0, Math.sin(x.L * 7)) * (x.L < 1.2 ? 1 : 0); LIA.setFace({ eyes: 'happy', mouth: 'laugh' }); frame(x, [headP(LIA, 1.0), headP(LIA, -1.6)], V(-0.05, 0.08, 1), { fov: 38, m: 0.55 }); for (const c of [PAI, MAE, N]) c.noFrame = true; return s; });
  // 21 "Quatro." — the golden 4 over the four of us (punch)
  at(31.96, 'quatro2', x => { const s = S.street; intro(x, s); [PAI, MAE, N, LIA].forEach(c => c.noFrame = true); shot(x, NUM(s), V(0.0, -0.05, 1), 6.0, 40, { push: 0.1 }); return s; });
  // 22 "Todo dia, o mesmo número," — time-lapse: the sun crossing the sky over our house, always 4
  at(32.47, 'todo_dia', x => { const s = S.street; OURS(s).num.set('4'); const sky = s.userData.sky; const k = (x.L * 1.2) % 1; sky.material.uniforms.top.value.set(k < 0.5 ? '#2f86e8' : '#e87a4a'); sky.material.uniforms.bot.value.set(k < 0.5 ? '#8fcaf4' : '#f4c07a');
    shot(x, V(2.88, 8.0, 0.6), V(-0.2, 0.12, 1), 19, 44, { push: 0.05 }); return s; }, { noQA: true });
  // 23 "até hoje." — the 4 trembles and flips to 5
  at(34.38, 'hoje', x => { const s = S.street; const n = OURS(s).num; n.flip('4', '5', seg(x.L, 0.15, 0.6)); n.rotation.z = 0.08 * Math.sin(x.L * 40) * (x.L < 0.2 ? 1 : 0); sparks(x, s, NUM(s), { r: 1.4, up: 1.6, amt: sm(seg(x.L, 0.15, 0.3)) }); shot(x, NUM(s), V(-0.15, -0.05, 1), 5.0, 38, { push: 0.1 }); return s; }, { noQA: true });
  // 24 "Corri pra contar pra minha mãe." — HE runs into the kitchen toward mum (cooking)
  at(35.13, 'corri', x => { const s = S.kitchen; const m = put(x, s, MAE, -1.0, -7.4, Math.PI, 0); alive(m, x.t, 1, 1); pose15(m, 'stir', 1, x.t); m.allowObst = new Set(['balcão']); const h = put(x, s, N, 0, 0, 0, 0); walkPath(h, x.L, 0, 1.4, [11.5, -3.2], [2.8, -4.4], { stride: 3.0, run: 1 }); h.setFace({ eyes: 'shock', mouth: 'open' });
    frame(x, [headP(h, 0.8), headP(m, 0.8), headP(h, -3)], V(0.3, 0.15, 1), { fov: 42, m: 0.68 }); return s; });
  // 25 "Ela olhou pra porta, ficou pálida" — mum turns, looks toward the door, goes pale (O.O + sweat)
  at(36.58, 'olhou', x => { const s = S.kitchen; const m = put(x, s, MAE, -1.0, -7.4, Math.PI * (1 - eio(seg(x.L, 0, 0.5))), 0); alive(m, x.t, 1, 1); m.allowObst = new Set(['balcão']); m.setFace(x.L > 0.6 ? { eyes: 'shock', mouth: 'smallo', sweat: 1, brow: 0.4 } : { eyes: 'normal', mouth: 'smile' }); lookTo(m, V(14, 4, -1), sm(seg(x.L, 0.5, 0.9)));
    const h = put(x, s, N, 2.4, -3.0, -0.6, 0); alive(h, x.t, 1, 2); h.noFrame = true; frame(x, [headP(m, 0.8), headP(m, -1.4)], V(0.4, 0.05, 1), { fov: 38, m: 0.55, push: 0.08 }); return s; });
  // 26 "e disse: deve ser defeito," — she waves it off with a forced smile
  at(38.63, 'defeito', x => { const s = S.kitchen; const m = put(x, s, MAE, -1.0, -7.4, 0, 0); alive(m, x.t, 1, 1); m.allowObst = new Set(['balcão']); pose15(m, 'dismiss', gestW(x.L, 0.15, 99), x.t); talk(m, x.t, x.L < 1.2 ? 1 : 0); m.setFace({ eyes: 'happy', mouth: 'grimace', sweat: 0.6 });
    const h = put(x, s, N, 2.4, -3.0, -0.6, 0); alive(h, x.t, 1, 2); h.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.4 }); frame(x, [headP(m, 0.8), headP(h, 0.8), headP(m, -2)], V(0.2, 0.1, 1), { fov: 42, m: 0.66 }); return s; });
  // 27 "e mudou de assunto." — she turns back to the stove, stirring fast
  at(40.24, 'assunto', x => { const s = S.kitchen; const m = put(x, s, MAE, -1.0, -7.4, Math.PI * eio(seg(x.L, 0, 0.4)), 0); alive(m, x.t, 1, 1); m.allowObst = new Set(['balcão']); pose15(m, 'stir', sm(seg(x.L, 0.3, 0.6)), x.t); m.torso.rotation.y += 0.08 * Math.sin(x.t * 14) * sm(seg(x.L, 0.5, 0.7));
    const h = put(x, s, N, 2.4, -3.0, -0.6, 0); alive(h, x.t, 1, 2); h.setFace({ eyes: 'normal', mouth: 'flat' }); bubble(x, s, FX.q, headP(h, 1.7), 0.5, 1.1); frame(x, [headP(m, 0.8), headP(h, 0.8), headP(h, -2.5)], V(-0.7, 0.12, 1), { fov: 42, m: 0.68 }); return s; });
  // 28 "Na segunda," — calendar flips to SEGUNDA
  at(41.37, 'segunda', x => calShot(x, 'DOMINGO', 8, 'SEGUNDA', 9), { noQA: true });
  // 29 "apareceu uma escova de dente a mais no banheiro." — the cup: 4 brushes… and a 5th pops in
  at(42.17, 'escova', x => { const s = S.bath; grade.sat.value = 1.6; tint(0.9, 0.9, 0.9); const cup = s.userData.cup; const k = springE(seg(x.L, 0.6, 1.0)); cup.extra.visible = x.L > 0.6; cup.extra.scale.setScalar(Math.max(0.001, k)); cup.drip(x.t); const h = put(x, s, N, -1.6, -4.6, 1.2, 0); alive(h, x.t, 1, 2); h.setFace(x.L > 0.8 ? { eyes: 'shock', mouth: 'o', look: [0.5, 0.2] } : { eyes: 'tired', mouth: 'smallo', look: [0.5, 0.2] }); h.head.rotation.y -= 0.45 * sm(seg(x.L, 0.5, 0.8));
    sparks(x, s, V(1.4, 6.4, -8.0), { r: 0.6, up: 0.8, amt: sm(seg(x.L, 0.6, 0.7)) * (1 - sm(seg(x.L, 1.2, 1.6))), size: 0.15 }); frame(x, [V(1.4, 6.6, -8.1), headP(h, 0.6), headP(h, -1.2)], V(1, 0.1, 0.55), { fov: 40, m: 0.6 }); return s; });
  // 30 "Azul, pequena, já molhada." — extreme close on the small blue brush: drops dripping
  at(44.66, 'azul', x => { const s = S.bath; const cup = s.userData.cup; cup.drip(x.t); cup.extra.updateMatrixWorld(true); const p = cup.extra.localToWorld(V(0, 0.9, 0)); shot(x, p, V(-0.3, 0.05, 1), 2.6, 36, { push: 0.07 }); return s; }, { noQA: true });
  // 31 "Na terça," — calendar TERÇA
  at(46.70, 'terca', x => calShot(x, 'SEGUNDA', 9, 'TERÇA', 10), { noQA: true });
  // 32 "a Lia levou pra escola um desenho da família." — Lia walks in to her kindergarten class holding the drawing up
  const liaDraw = (x, s, px, pz, ry, up = 1) => { const l = put(x, s, LIA, px, pz, ry, 0); pose15(l, 'holdDraw', up, x.t, { face: false }); placeDraw(l); return l; };
  const placeDraw = l => { const a = palm(l, 'R'), b = palm(l, 'L'); const f = V(Math.sin(l.root.rotation.y), 0, Math.cos(l.root.rotation.y)); s_add(l, P.drawing); P.drawing.position.copy(a).lerp(b, 0.5).add(V(0, 0.2, 0)).addScaledVector(f, 0.14); P.drawing.rotation.set(0, l.root.rotation.y, 0); P.drawing.scale.setScalar(0.55); };
  const s_add = (l, o) => l.root.parent.add(o);
  at(47.47, 'desenho', x => { const s = S.kinder; const l = liaDraw(x, s, 0, 0, Math.PI, 1); walkPath(l, x.L, 0, 2.2, [0, 9.5], [0, 7.2], { stride: 1.7 }); l.root.rotation.y = Math.PI; LIA.setFace({ eyes: 'happy', mouth: 'grin' }); placeDraw(l);
    [[C.little[0], -5, -1.0], [C.little[1], 5, -1.0]].forEach(([c, px, pz], i) => { put(x, s, c, px, pz, 0, 0); alive(c, x.t, 1, i); c.noFrame = true; lookTo(c, headP(l), 1); }); frame(x, [headP(l, 0.8), headP(l, -2.0), P.drawing.position.clone()], V(0.1, 0.12, -1), { fov: 40, m: 0.6 }); return s; });
  // 33 "Cinco bonecos." — close on the drawing: five stick figures (the 5th glowing)
  at(49.92, 'cinco', x => { const s = S.kinder; liaDraw(x, s, 0, 7.2, Math.PI, 1); LIA.setFace({ eyes: 'happy', mouth: 'smile' }); const p = P.drawing.position.clone(); shot(x, p, V(0.05, 0.02, -1), 3.4, 38, { push: 0.07, drift: 0.4 }); LIA.noFrame = true; return s; });
  // 34 "A professora perguntou quem era o quinto," — the teacher bends down, pointing at the 5th figure, curious
  at(51.04, 'professora', x => { const s = S.kinder; const l = liaDraw(x, s, -1.0, 7.0, Math.PI - 0.5, 1); l.setFace({ eyes: 'happy', mouth: 'smile' }); const p = put(x, s, C.PROF, 2.0, 4.6, -0.6, 0); alive(p, x.t, 1, 1); p.torso.rotation.x += 0.3; reach(p, p.armR, P.drawing.localToWorld(V(0.9, -0.1, 0.3)), gestW(x.L, 0.3, 99) * 0.9); talk(p, x.t, x.L > 0.3 && x.L < 1.6 ? 1 : 0); p.setFace({ eyes: 'normal', mouth: 'o', browUp: 1 });
    bubble(x, s, FX.q, headP(p, 1.7), 0.8, 1.1); frame(x, [headP(p, 0.8), headP(l, 0.8), P.drawing.position.clone()], V(-0.2, 0.1, -1), { fov: 42, m: 0.66 }); return s; });
  // 35 "e a Lia respondeu: o Tomás." — Lia answers proudly, a warm golden glow appears next to her
  at(53.10, 'tomas', x => { const s = S.kinder; const l = liaDraw(x, s, -1.0, 7.0, Math.PI - 0.5, 0.7); talk(l, x.t, x.L > 1.1 && x.L < 1.7 ? 1 : 0); l.setFace({ eyes: 'happy', mouth: 'grin', blush: 0.6 }); const p = put(x, s, C.PROF, 2.0, 4.6, -0.6, 0); alive(p, x.t, 1, 1); p.setFace({ eyes: 'wide', mouth: 'smallo' }); p.noFrame = true;
    presence(x, s, V(-3.0, 3.2, 6.4), sm(seg(x.L, 1.1, 1.6)), 1.3); frame(x, [headP(l, 0.8), headP(l, -1.2)], V(0.1, 0.08, -1), { fov: 38, m: 0.55, push: 0.08 }); return s; });
  // 36 "Ele me contou o nome." — Lia, hand cupped to her ear, listening to the little golden light (smiling)
  at(54.95, 'contou_nome', x => { const s = S.kinder; const l = put(x, s, LIA, -1.0, 7.0, Math.PI - 0.5, 0); alive(l, x.t, 1, 1); reach(l, l.armL, l.head.localToWorld(V(0.62, 0.7, 0.1)), gestW(x.L, 0.1, 99)); l.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.7 }); presence(x, s, V(-2.4, 3.0, 6.4), 1, 1.2);
    frame(x, [headP(l, 0.7), V(-2.4, 3.0, 6.4)], V(0.1, 0.05, -1), { fov: 36, m: 0.5 }); return s; });
  // 37 "Na quarta," — calendar QUARTA
  at(55.86, 'quarta', x => calShot(x, 'TERÇA', 10, 'QUARTA', 11), { noQA: true });
  // 38 "a cama do quarto de hóspedes amanheceu arrumada," — HE opens the guest-room door: the bed is made, morning light
  at(56.82, 'cama', x => { const s = S.guest; const h = put(x, s, N, 0, 0, 0, 0); walkPath(h, x.L, 0, 1.5, [8.6, 4.0], [3.4, 0.4], { stride: 2.2 }); h.setFace(x.L > 1.3 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'normal', mouth: 'smallo' }); lookTo(h, V(0, 2, -4), sm(seg(x.L, 1.2, 1.7))); frame(x, [headP(h, 0.8), headP(h, -3), V(0, 2.0, -5.2), V(0, 4, -8.6)], V(-0.6, 0.35, 1), { fov: 44, m: 0.7 }); return s; });
  // 39 "com a marca de alguém deitado," — top-down: the body-shaped imprint on the duvet
  at(59.46, 'marca', x => { const s = S.guest; const k = eio(x.u); camAt(x, V(2.2 - 1.2 * k, 5.6 - 0.4 * k, 1.6 - 0.6 * k), V(0, 1.9, -4.6), 40); return s; }, { noQA: true });
  // 40 "e o travesseiro ainda estava quente." — his hand on the pillow; warm shimmer rising from it, he pulls back
  at(60.98, 'quente', x => { const s = S.guest; const h = put(x, s, N, -2.9, -6.8, Math.PI / 2, 0); h.allowObst = new Set(['cama']); const tgt = V(-1.0, 2.4, -7.3); const w = x.L < 1.4 ? gestW(x.L, 0.15, 1.4) : 0; reach(h, h.armR, tgt, w); h.setFace(x.L > 0.9 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'normal', mouth: 'smallo' }); if (x.L > 1.0) startle(h, x.L, 1.0, 0.6);
    sparks(x, s, V(0, 2.6, -7.7), { r: 0.9, up: 1.8, amt: 0.6, col: '#ffb070', size: 0.25, speed: 0.5 }); presence(x, s, V(0, 2.7, -7.7), 0.35, 1.4); frame(x, [tgt.clone().add(V(0, 0.5, 0)), headP(h, 0.6)], V(0.2, 0.35, 1), { fov: 40, m: 0.6 }); return s; });
  // 41 "Na sexta," — calendar SEXTA
  at(63.36, 'sexta', x => calShot(x, 'QUINTA', 12, 'SEXTA', 13), { noQA: true });
  // 42 "a mesa do jantar tinha cinco pratos." — evening, top-down on the table: 5 plates
  at(64.13, 'pratos', x => { const s = S.kitchen; grade.sat.value = 1.6; tint(0.9, 0.9, 0.9); s.userData.mood(0.8); camera.up.set(-1, 0, 0); camAt(x, V(0.4, 7.5 - 0.4 * eio(x.u), 3.0), V(0.4, SC.table, 3.0), 62); camera.rotation.z += 0.15 * (eio(x.u) - 0.5); return s; }, { noQA: true });
  // 43 "Ninguém tinha posto o quinto." — the family seated, everyone staring at the 5th plate, "?"
  at(66.49, 'ninguem', x => { const s = S.kitchen; s.userData.mood(0.8); dinner(x, s); for (const c of [PAI, MAE, N, LIA]) { lookTo(c, V(2.7, SC.table, 3.0), 1); c.setFace({ eyes: 'shock', mouth: 'smallo' }); } bubble(x, s, FX.q, headP(N, 1.6), 0.4, 1.0);
    frame(x, [headP(PAI, 0.6), headP(LIA, 0.6), headP(MAE, 0.6), headP(N, 0.6), V(2.7, SC.table, 3.0)], V(1, 0.6, 0.15), { fov: 44, m: 0.7 }); return s; });
  // 44 "Minha mãe guardou ele rápido." — mum grabs the 5th plate fast and hides it behind her
  at(68.14, 'guardou', x => { const s = S.kitchen; s.userData.mood(0.8); dinner(x, s); const m = MAE; s.userData.plates[4].visible = false; for (const c of [PAI, N, LIA]) c.noFrame = true; const k = sm(seg(x.L, 0.15, 0.75)); const from = V(2.7, SC.table + 0.05, 3.0); m.torso.rotation.x += 0.3 * sm(seg(x.L, 0, 0.25)) * (1 - sm(seg(x.L, 0.45, 0.8))); m.torso.rotation.y += 0.25 * sm(seg(x.L, 0, 0.3)); const to = m.torso.localToWorld(V(1.05, 0.35, 0.45));
    reach(m, m.armL, from.clone().lerp(to, k).add(V(0, 0.2, 0)), gestW(x.L, 0.0, 99)); s.add(P.plate); P.plate.position.copy(from); if (k > 0.02) P.plate.position.copy(palm(m, 'L')).add(V(0, -0.2, 0)); m.setFace({ eyes: 'squeeze', mouth: 'wavy', sweat: 1 }); frame(x, [headP(m, 0.8), from, headP(m, -1.8)], V(0.6, 0.35, 1), { fov: 42, m: 0.66 }); return s; });
  // 45 "Meu pai ficou olhando pro chão." — close on dad, head down, sad
  at(69.63, 'chao', x => { const s = S.kitchen; s.userData.mood(0.8); dinner(x, s); s.userData.plates[4].visible = false; PAI.head.rotation.x += 0.45 * sm(seg(x.L, 0.05, 0.5)); PAI.setFace({ eyes: 'sad', mouth: 'frown', brow: -0.8 }); for (const c of [MAE, N, LIA]) c.noFrame = true;
    frame(x, [headP(PAI, 0.6), headP(PAI, -1.2)], V(-1, -0.05, 0.6), { fov: 38, m: 0.55, push: 0.08 }); return s; });
  // 46 "Então comecei a reparar nas coisas." — HE thinking (hand on chin), eyes narrowing, "?"
  at(71.19, 'reparar', x => { const s = S.corridor; const h = put(x, s, N, 1.0, 6.0, Math.PI, 0); alive(h, x.t, 1, 1); reach(h, h.armR, h.head.localToWorld(V(-0.75, 0.85, 0.25)), gestW(x.L, 0.15, 99)); h.head.rotation.z += 0.1 * sm(seg(x.L, 0.15, 0.6)); h.setFace({ eyes: 'smug', mouth: 'flat', brow: 0.4 }); bubble(x, s, FX.q, headP(h, 1.8), 0.7, 1.1);
    frame(x, [headP(h, 1.0), headP(h, -1.8)], V(0.45, 0.12, -1), { fov: 38, m: 0.55 }); return s; });
  // 47 "Minha mãe nunca deixa ninguém abrir o armário do corredor." — he reaches for the closet; mum steps in and stops him
  at(73.45, 'armario', x => { const s = S.corridor; s.userData.closet.open(0.12 * sm(seg(x.L, 0.3, 0.8)) * (1 - sm(seg(x.L, 1.6, 2.1)))); const h = put(x, s, N, -2.6, 2.6, -Math.PI / 2, 0); alive(h, x.t, 1, 1); reach(h, h.armR, V(-4.5, 4.4, 2.0), gestW(x.L, 0.2, 1.3)); h.allowObst = new Set(['armario']);
    const m = put(x, s, MAE, 0, 0, 0, 0); walkPath(m, x.L, 0.3, 1.5, [1.8, -5.5], [-1.4, -0.9], { stride: 2.4 }); m.setFace({ eyes: 'angry', mouth: 'frown', brow: 0.8 }); if (x.L > 1.5) { pose15(m, 'blockDoor', gestW(x.L, 1.5, 99), x.t); lookTo(m, headP(h), 1); } h.setFace(x.L > 1.4 ? { eyes: 'squeeze', mouth: 'wavy', sweat: 1 } : { eyes: 'normal', mouth: 'smallo' });
    frame(x, [headP(h, 0.8), headP(m, 0.8), V(-5.6, 6.5, 2)], V(0.2, 0.15, 1), { fov: 44, m: 0.7 }); return s; });
  // 48 "Meu pai sempre corta a foto da família na hora de revelar," — dad at the table cutting the family photo
  const cutPhoto = (x, s, k) => { s.userData.mood(0.3); const p = sitAt(x, s, PAI, K5(s)[0]); const ph = P.photoFull; s.add(ph); ph.position.set(-1.9, SC.table + 0.55, 1.85); ph.rotation.set(-1.25, 0, 0); ph.scale.setScalar(0.9); reach(p, p.armL, ph.localToWorld(V(-0.9, 0, 0.05)), 1);
    const sc = P.scissors; s.add(sc); const tip = ph.localToWorld(V(0.62 - 0.05 * Math.sin(x.t * 18), -0.6 + 1.2 * k, 0.1)); sc.position.copy(tip); sc.rotation.set(-1.25, 0, 0.3); reach(p, p.armR, tip.clone().add(V(0.3, -0.35, 0.2)), 1); p.setFace({ eyes: 'sad', mouth: 'flat', brow: -0.5 }); p.head.rotation.x += 0.35; return p; };
  at(76.64, 'corta', x => { const s = S.kitchen; const p = cutPhoto(x, s, eio(x.u)); frame(x, [headP(p, 0.8), P.photoFull.position.clone(), headP(p, -1.4)], V(-0.8, 0.6, 0.7), { fov: 42, m: 0.62 }); return s; });
  // 49 "como se faltasse um pedaço." — close on the cut photo: the four of us… and a missing piece on the side
  at(79.82, 'pedaco', x => { const s = S.kitchen; grade.sat.value = 1.6; tint(0.9, 0.9, 0.9); s.userData.mood(0.3); const ph = P.photo; s.add(ph); ph.position.set(0, SC.table + 0.06, 3.0); ph.rotation.set(-Math.PI / 2, 0, 0.12); shot(x, V(0.2, SC.table, 3.0), V(0.1, 1, 0.35), 3.6, 40, { push: 0.07 }); return s; }, { noQA: true });
  // 50 "E todo ano, no dia 14 de março," — calendar MARÇO 14 (red)
  at(81.30, 'marco', x => calShot(x, 'MARÇO', 13, 'MARÇO', 14, '#e8285a'), { noQA: true });
  // 51 "no meu aniversário, depois do bolo," — birthday at the table: cake with a lit candle, everyone smiling
  const bday = (x, s) => { s.userData.mood(0.9); dinner(x, s); s.userData.plates.forEach(p => p.visible = false); s.add(P.cake); P.cake.position.set(0, SC.table + 0.02, 3.0); P.cake.tick(x.t); return s; };
  at(83.91, 'aniversario', x => { const s = S.kitchen; bday(x, s); for (const c of [PAI, MAE, LIA]) { c.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(c, headP(N), 0.8); } MAE.noFrame = LIA.noFrame = true; N.setFace({ eyes: 'happy', mouth: 'laugh' }); pose15(N, 'cheer', gestW(x.L, 0.3, 1.6), x.t, { face: false });
    frame(x, [headP(N, 1.4), V(0, SC.table + 2, 3), headP(PAI, 0.5)], V(0.2, 0.35, 1), { fov: 44, m: 0.7 }); return s; });
  // 52 "os dois ficam um minuto em silêncio olhando pra vela." — the parents, silent, staring at the candle flame (push-in to the flame)
  at(86.03, 'silencio', x => { const s = S.kitchen; bday(x, s); for (const c of [PAI, MAE]) { lookTo(c, V(0, SC.table + 1.9, 3), 1); c.setFace({ eyes: 'sad', mouth: 'flat', brow: -0.6 }); } for (const c of [N, LIA]) c.noFrame = true; N.setFace({ eyes: 'normal', mouth: 'smallo' });
    const k = eio(x.u); if (x.L >= 1.6) PAI.noFrame = MAE.noFrame = true; if (x.L < 1.6) frame(x, [headP(PAI, 0.7), headP(MAE, 0.7), V(0, SC.table + 1.9, 3)], V(0, 0.15, -1), { fov: 42, m: 0.66 }); else shot(x, V(0, SC.table + 1.9, 3), V(0, 0.1, -1), mix(5, 2.4, eio(seg(x.L, 1.6, 3.1))), 38, { push: 0 }); return s; });
  // 53 "Eu sempre achei que era porque eu estava crescendo." — HE shrugs, measuring himself against the door frame mark
  at(89.16, 'crescendo', x => { const s = S.kitchen; s.userData.mood(0.4); const h = put(x, s, N, 9.0, -1.0, -Math.PI / 2 + 0.6, 0); alive(h, x.t, 1, 1); pose15(h, 'shrug', gestW(x.L, 0.25, 99), x.t); h.setFace({ eyes: 'happy', mouth: 'smile' }); h.hip.position.y += 0.15 * sm(seg(x.L, 1.0, 1.4));
    frame(x, [headP(h, 1.0), headP(h, -2.6)], V(-0.6, 0.1, 1), { fov: 40, m: 0.6 }); return s; });
  // 54 "Naquela noite, esperei todo mundo dormir" — the dark corridor at night: HE peeks out of his room
  at(91.47, 'noite', x => { const s = S.corridor; s.userData.light(0.5); const h = put(x, s, N, 0, 0, 0, 0); walkPath(h, x.L, 0.6, 2.6, [5.6, 3.0], [1.6, 3.0], { stride: 1.6 }); if (x.L < 0.6) { h.root.position.set(5.6, 0, 3.0); h.root.rotation.y = -Math.PI / 2; } h.setFace({ eyes: 'normal', mouth: 'smallo', look: [-0.6, 0] }); h.allowObst = new Set(['parede', 'quarto']);
    tint(0.85, 0.92, 1.15); frame(x, [headP(h, 0.8), headP(h, -2.5)], V(-0.4, 0.12, 1), { fov: 42, m: 0.6 }); return s; });
  // 55 "e abri o armário do corredor." — the closet doors swing open on their hinges
  at(94.11, 'abri', x => { const s = S.corridor; s.userData.light(0.5); tint(0.85, 0.92, 1.15); s.userData.closet.open(eio(seg(x.L, 0.15, 1.0)) * 0.92); const h = put(x, s, N, -1.4, 4.0, -Math.PI / 2, 0); alive(h, x.t, 1, 1); h.setFace({ eyes: 'wide', mouth: 'smallo' });
    frame(x, [V(-5.6, 7.5, 2), V(-5.6, 1, 2), headP(h, 0.6)], V(1, 0.12, -0.25), { fov: 44, m: 0.7 }); return s; });
  // 56 "Dentro tinha uma caixinha azul," — the blue box on the shelf (push-in)
  at(95.62, 'caixinha', x => { const s = S.corridor; s.userData.light(0.5); tint(0.85, 0.92, 1.15); s.userData.closet.open(0.92); const b = s.userData.closet.box; b.updateMatrixWorld(true); const p = b.getWorldPosition(V(0, 0, 0)).add(V(0, 0.4, 0)); presence(x, s, p.clone().add(V(0.4, 0.3, 0)), 0.25, 1.0); shot(x, p, V(1, 0.15, 0.2), 4.0, 38, { push: 0.08 }); return s; }, { noQA: true });
  // 57-59 the contents, laid on the shelf one by one: bracelet, tiny blanket, the note
  const shelfShot = (x, obj, rot, dist = 2.4) => { const s = S.corridor; s.userData.light(0.5); tint(0.85, 0.92, 1.15); s.userData.closet.open(0.92); const p = V(-4.9, 5.3, 2.0); s.add(obj); obj.position.copy(p); obj.rotation.set(...rot); shot(x, p, V(1, 0.35, 0.15), dist, 38, { push: 0.08 }); return s; };
  at(97.36, 'pulseira', x => shelfShot(x, P.bracelet, [-Math.PI / 2 + 0.2, 0, 0]), { noQA: true });
  at(98.75, 'manta', x => shelfShot(x, P.blanket, [0, 0.4, 0], 2.8), { noQA: true });
  at(99.92, 'papel', x => { const s = shelfShot(x, P.note, [0, Math.PI / 2, 0], 3.0); const h = put(x, s, N, -2.4, 2.0, -Math.PI / 2, 0); reach(h, h.armR, V(-4.6, 5.2, 2.55), gestW(x.L, 0.2, 99)); h.noFrame = true; return s; });
  // 60 "Tomás." — the handwritten name (push-in, warm glow)
  at(102.01, 'nome', x => { const s = shelfShot(x, P.note, [0, Math.PI / 2, 0], 2.2); presence(x, s, V(-4.7, 5.9, 2.0), 0.3, 1.0); return s; }, { noQA: true });
  // 61 "E embaixo, a data: 14 de março." — tilt down to the date
  at(102.69, 'data', x => { const s = shelfShot(x, P.note, [0, Math.PI / 2, 0], 2.0); camera.position.y -= 0.35 * eio(x.u); camera.lookAt(-4.9, 5.1, 2.0); return s; }, { noQA: true });
  // 62 "A minha." — punch on HIS face: shock
  at(105.35, 'minha', x => { const s = S.corridor; s.userData.light(0.5); tint(0.85, 0.92, 1.15); s.userData.closet.open(0.92); s.userData.light(0.85); const h = put(x, s, N, -1.6, 2.0, -0.6, 0); h.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); frame(x, [headP(h, 0.6), headP(h, -0.8)], V(0.3, 0.05, 1), { fov: 34, m: 0.5, punch: 0.0, pk: 0.12 }); return s; });
  // 63 "Atrás de mim, a luz acendeu." — the corridor light switches ON (warm), he turns
  at(105.68, 'luz', x => { const s = S.corridor; const on = x.L > 1.15 ? 1 : 0.5; s.userData.light(on, on === 1 ? 2.2 : 1); if (on < 1) tint(0.85, 0.92, 1.15); s.userData.closet.open(0.92); const h = put(x, s, N, -1.6, 2.0, -0.6 - 2.5 * eio(seg(x.L, 1.2, 1.8)), 0); h.setFace(on ? { eyes: 'shock', mouth: 'o' } : { eyes: 'normal', mouth: 'smallo' }); if (on) startle(h, x.L, 1.15, 0.6);
    frame(x, [headP(h, 0.8), headP(h, -2.6)], V(0.4, 0.15, -1), { fov: 42, m: 0.6 }); return s; });
  // 64 "Minha mãe estava na porta, chorando." — mum at the far door, crying
  at(107.78, 'chorando', x => { const s = S.corridor; s.userData.closet.open(0.92); const m = put(x, s, MAE, 0, -16.6, 0, 0); pose15(m, 'coverFace', 0.45, x.t, { face: false }); m.setFace({ eyes: 'squeeze', mouth: 'wail', drops: x.t, brow: 0.6 }); m.torso.rotation.z += 0.02 * Math.sin(x.t * 30);
    frame(x, [headP(m, 0.8), headP(m, -1.8)], V(0.1, 0.06, 1), { fov: 38, m: 0.55, push: 0.08 }); return s; });
  // 65 "E me contou tudo." — mum and HIM facing each other in the corridor, she talks through tears, hand on his shoulder
  at(109.86, 'contou_tudo', x => { const s = S.corridor; s.userData.closet.open(0.92); const m = put(x, s, MAE, 0.4, -4.0, 0, 0); talk(m, x.t, 1); m.setFace({ eyes: 'sad', mouth: 'frown', tears: 1, brow: 0.6 }); const h = put(x, s, N, 0.4, -0.8, Math.PI, 0); alive(h, x.t, 1, 1); h.setFace({ eyes: 'sad', mouth: 'smallo', brow: 0.5 });
    frame(x, [headP(m, 0.8), headP(h, 0.6), headP(m, -2.2)], V(1, 0.1, 0.15), { fov: 42, m: 0.66 }); return s; });
  // 66 "Que nós nascemos em dois." — FLASHBACK (warm): the hospital, two bassinets, two babies
  const flash = () => { tint(1.0, 0.94, 0.84); grade.vig.value = 0.55; grade.sat.value = 1.45; };
  at(111.02, 'dois', x => { const s = S.hospital; flash(); const m = put(x, s, MAE, -0.6, -4.6, Math.PI / 2 - 0.35, 0); alive(m, x.t, 1, 1); m.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.6 }); lookTo(m, V(2.2, 3, -5.4), 1); const p = put(x, s, PAI, 9.4, -4.6, -Math.PI / 2 + 0.35, 0); alive(p, x.t, 1, 2); p.setFace({ eyes: 'happy', mouth: 'grin' });
    p.noFrame = true; m.torso.rotation.x += 0.2; frame(x, [V(2.2, 3.2, -5.4), V(6.6, 3.2, -5.4), headP(m, 0.6)], V(0.45, 0.7, 1), { fov: 42, m: 0.7 }); return s; });
  // 67 "Que o Tomás viveu só um dia." — one bassinet: a soft golden light rises from it, slowly
  at(112.42, 'um_dia', x => { const s = S.hospital; flash(); const p = V(6.6, 3.6 + 1.6 * eio(x.u), -5.4); presence(x, s, p, sm(seg(x.L, 0.1, 0.6)), 1.3); shot(x, V(6.6, 3.6, -5.4), V(0.2, 0.35, 1), 6.5, 40, { push: 0.06 }); return s; }, { noQA: true });
  // 68 "Que os médicos disseram que seria mais fácil nunca mais falar dele." — the doctor talks; the parents look down
  at(114.31, 'medicos', x => { const s = S.hospital; flash(); const d = put(x, s, C.MED, 0.6, 3.6, 0.9, 0); talk(d, x.t, 1); alive(d, x.t, 1, 1); d.setFace({ eyes: 'sad', mouth: 'flat' }); reach(d, d.armR, d.torso.localToWorld(V(-0.4, 1.5, 1.2)), gestW(x.L, 0.4, 99) * 0.7);
    const m = put(x, s, MAE, 3.8, 0.6, -0.5, 0); const p = put(x, s, PAI, 7.6, -0.8, -0.6, 0); for (const c of [m, p]) { alive(c, x.t, 1, 2); c.head.rotation.x += 0.35; c.setFace({ eyes: 'sad', mouth: 'frown', brow: -0.8 }); }
    frame(x, [headP(d, 0.8), headP(m, 0.8), headP(p, 0.8)], V(-0.4, 0.14, 1), { fov: 42, m: 0.64 }); return s; });
  // 69 "E que eles obedeceram, durante dez anos." — the calendar years flipping 2016 -> 2026
  at(117.97, 'dez_anos', x => { const s = S.kitchen; const y = 2016 + Math.min(10, Math.floor(eo(seg(x.L, 0.1, 2.2)) * 10)); const k = (eo(seg(x.L, 0.1, 2.2)) * 10) % 1; s.userData.cal.set('ANO', y, 'ANO', Math.min(2026, y + 1), y >= 2026 ? 1 : k, '#2a62d8'); const c = s.userData.cal; c.updateMatrixWorld(true); shot(x, c.getWorldPosition(V(0, 0, 0)), V(1, -0.04, 0.12), 8.2, 40, { push: 0.05 }); return s; }, { noQA: true });
  // 70 "A casa contava quem mora nela." — our house at NIGHT, the number glowing
  at(120.40, 'morar', x => { const s = S.streetN; tint(0.86, 0.9, 1.12); const k = eio(x.u); camAt(x, V(11 - 1.2 * k, 3.2, 6.8 - 0.8 * k), V(1.5, 9.5, 0.6), 50); return s; }, { noQA: true });
  // 71 "E morar nunca foi só ter corpo." — the family at the table at night… and a soft golden light at the 5th chair
  at(122.49, 'corpo', x => { const s = S.kitchen; s.userData.mood(1); dinner(x, s); s.userData.plates[4].food.visible = false; presence(x, s, V(4.9, 4.2, 3.0), sm(seg(x.L, 0.3, 1.0)), 1.8); for (const c of [PAI, MAE, N, LIA]) c.setFace({ eyes: 'normal', mouth: 'flat' });
    frame(x, [headP(PAI, 0.6), headP(N, 0.6), headP(LIA, 0.6), V(4.9, 4.4, 3.0)], V(1, 0.8, 0.4), { fov: 44, m: 0.7 }); return s; });
  // 72 "Ela contou quatro porque a gente tinha parado de lembrar." — day: the 5 fading back to a 4 (memory), dimmer
  at(124.84, 'quatro3', x => { const s = S.street; const n = OURS(s).num; const k = seg(x.L, 0.6, 1.6); n.flip('5', '4', k); n.glow(1 - 0.5 * k); tint(0.95, 0.95, 1.0); grade.sat.value = 1.28 - 0.3 * k; shot(x, NUM(s), V(0.2, -0.05, 1), 7.0, 40, { push: 0.07 }); return s; }, { noQA: true });
  // 73 "E voltou a contar cinco" — the 4 flips back to a bright 5 (sparks)
  at(127.83, 'cinco2', x => { const s = S.street; const n = OURS(s).num; n.flip('4', '5', seg(x.L, 0.55, 1.0)); n.glow(0.5 + 0.8 * sm(seg(x.L, 0.55, 1.0))); sparks(x, s, NUM(s), { r: 1.4, up: 1.6, amt: sm(seg(x.L, 0.55, 0.7)) }); shot(x, NUM(s), V(-0.2, -0.05, 1), 6.0, 40, { push: 0.1 }); return s; }, { noQA: true });
  // 74 "no dia em que a Lia disse o nome dele em voz alta." — Lia in class saying it out loud, arms open, the golden light beside her
  at(129.13, 'voz_alta', x => { const s = S.kinder; const l = put(x, s, LIA, -1.0, 7.0, Math.PI - 0.4, 0); pose15(l, 'cheer', gestW(x.L, 0.8, 99) * 0.8, x.t, { face: false }); talk(l, x.t, x.L > 1.0 && x.L < 2.5 ? 1 : 0); l.setFace({ eyes: 'happy', mouth: 'grin', blush: 0.6 }); presence(x, s, V(-3.0, 3.2, 6.4), sm(seg(x.L, 1.0, 1.6)), 1.3);
    [[C.little[0], -5.5, 1.0], [C.little[2], 4.5, 1.0]].forEach(([c, px, pz], i) => { put(x, s, c, px, pz, 0, 0); alive(c, x.t, 1, i); lookTo(c, headP(l), 1); c.setFace({ eyes: 'happy', mouth: 'smile' }); c.noFrame = true; }); frame(x, [headP(l, 1.4), headP(l, -1.4)], V(0.15, 0.08, -1), { fov: 40, m: 0.6 }); return s; });
  // 75 "Minha mãe foi até a cozinha." — night: mum walks into the kitchen
  at(131.82, 'cozinha', x => { const s = S.kitchen; s.userData.mood(1); const m = put(x, s, MAE, 0, 0, 0, 0); walkPath(m, x.L, 0, 1.4, [11.0, -1.0], [6.0, -5.2], { stride: 2.3 }); m.setFace({ eyes: 'sad', mouth: 'flat' }); frame(x, [headP(m, 0.8), headP(m, -3.0)], V(-1, 0.12, 0.3), { fov: 42, m: 0.62 }); return s; });
  // 76 "Pegou o quinto prato," — she takes a plate from the cabinet
  at(133.22, 'prato', x => { const s = S.kitchen; s.userData.mood(1); const m = put(x, s, MAE, 3.2, -6.4, Math.PI - 0.6, 0); m.allowObst = new Set(['balcão']); const k = sm(seg(x.L, 0.2, 0.9)); const from = V(3.0, 3.0, -8.6), to = m.torso.localToWorld(V(-0.4, 1.3, 1.2)); reach(m, m.armR, from.clone().lerp(to, k).add(V(0, 0.15, 0)), 1); s.add(P.plate); P.plate.food.visible = false; P.plate.position.copy(from).lerp(to, k);
    m.setFace({ eyes: 'sad', mouth: 'flat', brow: 0.3 }); frame(x, [headP(m, 0.8), from, headP(m, -1.6)], V(1, 0.15, 0.05), { fov: 40, m: 0.62 }); return s; });
  // 77 "encheu de comida e colocou na mesa." — she fills it and sets it at the 5th place
  at(134.74, 'encheu', x => { const s = S.kitchen; s.userData.mood(1); s.userData.plates[4].visible = false; const m = put(x, s, MAE, 0, 0, 0, 0); walkPath(m, x.L, 0, 1.0, [3.2, -2.4], [3.9, 1.0], { stride: 2.1 }); m.allowObst = new Set(['mesa', 'cadeira']); const k = sm(seg(x.L, 1.0, 1.9)); s.add(P.plate); P.plate.food.visible = x.L > 0.5;
    const hold = m.torso.localToWorld(V(0, 1.3, 1.2)), place = V(2.7, SC.table + 0.02, 3.0); P.plate.position.copy(hold).lerp(place, k); pose15(m, 'carryPlate', 1 - k * 0.3, x.t, { face: false }); reach(m, m.armR, P.plate.position.clone().add(V(0, 0.2, 0)), 1); m.setFace({ eyes: 'normal', mouth: 'smile', brow: 0.3 });
    frame(x, [headP(m, 0.8), place, headP(m, -2.2)], V(-0.3, 0.3, 1), { fov: 42, m: 0.64 }); return s; });
  // 78 "Meu pai chegou, sentou" — dad walks in and sits at his place
  at(137.00, 'pai_sentou', x => { const s = S.kitchen; s.userData.mood(1); const st = K5(s)[0]; const p = put(x, s, PAI, 0, 0, 0, 0); if (x.L < 0.9) walkPath(p, x.L, 0, 0.9, [-6, -2.5], [st.x, st.z], { stride: 2.2 }); else { p.root.position.set(st.x, 0, st.z); p.root.rotation.y = st.ry; sit15(p, SC.seat, sm(seg(x.L, 0.9, 1.4))); lap(p, sm(seg(x.L, 0.9, 1.4))); } p.allowObst = new Set(['cadeira', 'mesa']); p.setFace({ eyes: 'tired', mouth: 'flat' });
    frame(x, [headP(p, 0.8), headP(p, -2.6)], V(-0.6, 0.15, 1), { fov: 42, m: 0.62 }); return s; });
  // 79 "e ficou olhando pra cadeira vazia." — the empty 5th chair with the full plate (slow push-in)
  at(138.61, 'vazia', x => { const s = S.kitchen; s.userData.mood(1); const p = sitAt(x, s, PAI, K5(s)[0]); lookTo(p, V(4.9, 3, 3.0), 1); p.setFace({ eyes: 'sad', mouth: 'flat', brow: -0.5 }); p.noFrame = true; shot(x, V(4.9, 2.8, 3.0), V(-1, 0.4, 0.35), 7.0, 40, { push: 0.08 }); return s; });
  // 80 "Minha mãe respirou fundo e disse," — mum, hand on chest, a deep breath (eyes closed)
  at(140.45, 'respirou', x => { const s = S.kitchen; s.userData.mood(1); const m = put(x, s, MAE, 3.4, 6.6, Math.PI + 0.6, 0); m.allowObst = new Set(['cadeira']); pose15(m, 'breath', gestW(x.L, 0.15, 99), x.t); m.torso.scale.y = 1 + 0.03 * Math.sin(seg(x.L, 0.3, 1.5) * Math.PI); frame(x, [headP(m, 0.8), headP(m, -1.6)], V(-0.6, 0.06, -1), { fov: 38, m: 0.55, push: 0.07 }); return s; });
  // 81 "pela primeira vez em dez anos:" — close on her face, eyes opening, a small brave smile
  at(142.44, 'primeira', x => { const s = S.kitchen; s.userData.mood(1); const m = put(x, s, MAE, 3.4, 6.6, Math.PI + 0.6, 0); m.allowObst = new Set(['cadeira']); alive(m, x.t, 1, 1); m.setFace(x.L < 0.7 ? { eyes: 'closed', mouth: 'flat' } : { eyes: 'sad', mouth: 'smile', tears: 0.7 }); frame(x, [headP(m, 0.7), headP(m, -0.9)], V(-0.6, 0.02, -1), { fov: 34, m: 0.5, push: 0.08 }); return s; });
  // 82 "Tomás, o jantar tá pronto." — she says it to the empty chair: the golden light blooms there
  at(144.55, 'jantar', x => { const s = S.kitchen; s.userData.mood(1); const m = put(x, s, MAE, 3.4, 6.6, Math.PI + 0.6, 0); m.allowObst = new Set(['cadeira']); alive(m, x.t, 1, 1); talk(m, x.t, x.L < 1.2 ? 1 : 0); m.setFace({ eyes: 'happy', mouth: 'smile', tears: 0.7, blush: 0.5 }); lookTo(m, V(4.9, 3.5, 3.0), 1);
    const p = sitAt(x, s, PAI, K5(s)[0]); lookTo(p, V(4.9, 3, 3.0), 1); p.setFace({ eyes: 'wide', mouth: 'smallo' }); p.noFrame = true; presence(x, s, V(4.9, 4.0, 3.0), sm(seg(x.L, 0.6, 1.4)), 2.0); frame(x, [headP(m, 0.8), V(4.9, 4.2, 3.0), headP(m, -1.6)], V(0.35, 0.3, -1), { fov: 42, m: 0.64 }); return s; });
  // 83 "Lá fora, o número em cima da porta brilhou mais forte." — night exterior: the golden 5 flares up (bloom)
  at(146.24, 'fora', x => { const s = S.streetN; tint(0.86, 0.9, 1.12); const k = sm(seg(x.L, 0.8, 2.0)); OURS(s).num.glow(1 + 1.8 * k); bloom.strength = 0.2 + 0.35 * k; sparks(x, s, NUM(s), { r: 1.6, up: 2.0, amt: k, size: 0.3 }); frame(x, [NUM(s).add(V(0, 1, 0)), V(2.88, 2, 1)], V(-0.1, 0.0, 1), { fov: 42, m: 0.6, push: 0.08 }); return s; }, { noQA: true });
  // 84 "Nesta cidade, toda casa conta quantas pessoas moram nela." — crane up over the night street: every golden number glowing
  at(149.66, 'cidade2', x => { const s = S.streetN; tint(0.86, 0.9, 1.12); OURS(s).num.glow(2.2); const k = eio(x.u); camAt(x, V(-12 + 4 * k, 9 + 22 * k, 26), V(-2, 6 - 3 * k, 2 + 4 * k), 52); return s; }, { noQA: true });
  // 85 "A nossa nunca errou." — the four of us at our door at night, looking up at the 5 (the golden light beside Lia)
  at(153.42, 'errou', x => { const s = S.streetN; tint(0.86, 0.9, 1.12); OURS(s).num.glow(2.0); const L = family(x, s, 0.4); L.forEach(c => { c.root.rotation.y = Math.PI; lookTo(c, NUM(s), 0.7); c.setFace({ eyes: 'happy', mouth: 'smile' }); }); presence(x, s, V(8.9, 2.4, 4.6), 1, 1.3);
    frame(x, [NUM(s).add(V(0, 1, 0)), headP(L[0], 0.6), headP(L[3], 0.6)], V(0.1, -0.05, 1), { fov: 44, m: 0.66 }); return s; });
  // 86 "Fomos nós que esquecemos de contar." — the dinner: 5 plates, everyone smiling, the golden light at the 5th chair; slow pull-back
  at(154.94, 'final', x => { const s = S.kitchen; s.userData.mood(1); dinner(x, s); for (const c of [PAI, MAE, N, LIA]) { c.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(c, V(4.9, 3.5, 3.0), 0.6); } presence(x, s, V(4.9, 3.5, 3.0), 1.15, 2.6);
    const k = eio(x.u); camAt(x, V(9.4 - 0.8 * k, 10.4 - 0.4 * k, 3.0), V(0.8, 2.6, 3.0), 58); return s; });
  return { SHOTS: SH, DUR: 157.0 }; }
