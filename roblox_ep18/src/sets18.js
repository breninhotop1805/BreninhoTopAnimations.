// EP18 "O galo" — sets. Reuses the EP16 town (360° world: avenue, plaza with fountain + clock tower, school, hill to the east, sea to the north).
// New: the egg pedestal + birthday balloons in the plaza, the mayor's podium, searchlights, the school PÁTIO (picnic tables, low wall, hoop, the owl's big desk),
// the hero's backyard (coop + fence, looking EAST at the hill = the horizon where the sun rises), the sun disk, night/cold mood, a small bedroom (alarm + calendar).
import * as THREE from 'three';
import { bx, mat, TEX, canvasTex, obst, SC, room, FURN, interiorLight, textTex, WORLD_FONT } from './kit.js';
import { buildSets16, WD, signBoard, makeCrowd, PZ } from './sets16.js';
import { pedestal, coop, fence, bigDesk, searchlight, sunDisk } from './props18.js';
import { calendar } from './props15.js';
import { podium, } from './props3.js';
import { micStand } from './props7.js';
export { WD };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const add = (s, o, x, y, z, ry = 0, sc = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.multiplyScalar(sc); s.add(o); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
// fixed spots
export const PL = { egg: V(9, 0, -2), podium: V(-10, 0, -1), sl: [V(-13.5, 0, 1.5), V(7, 0, 9), V(15, 0, -14)] };
export const PT = { c: V(64, 0, 26), t1: V(56, 0, 22), t2: V(73, 0, 17), desk: V(64, 0, 37.5), hoop: V(80, 0, 30) };       // school pátio (north side of the school, school wall at z 46)
export const YD = { coop: V(50, 0, -32), fx: 60, fz: -22, post: V(60, 2.6, -21.9) };                                       // backyard: fence along x 60 (posts every 2.2), hen looks +x (east)
export const SUN = { rise: x => V(1150, x, 70) };
export const QT = { clock: V(-3.6, 2.2, -8.4), cal: V(-7.4, 6.6, -9.8) };                                                  // bedroom spots
function balloons(p, x, z, h = 6) { const cols = ['#e8283a', '#f4c03a', '#2a8ad8', '#3ab04a', '#ff5ab0']; for (let i = 0; i < 5; i++) { const a = i * 1.26; const bx_ = x + Math.cos(a) * 0.8, bz = z + Math.sin(a) * 0.8, by = h + (i % 3) * 0.7;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), new THREE.MeshPhysicalMaterial({ color: cols[i], roughness: 0.2, clearcoat: 1 })); b.scale.y = 1.15; b.position.set(bx_, by, bz); b.castShadow = true; p.add(b);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, by - 0.9, 4), mat('#f4ecd8')); s.position.set((bx_ + x) / 2, (by - 0.9) / 2 + 0.45, (bz + z) / 2); s.lookAt(V(bx_, by, bz)); s.rotateX(Math.PI / 2); p.add(s); } }
function night(s, k, U) { const L = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t); const top = U.sky.material.uniforms.top.value, bot = U.sky.material.uniforms.bot.value;
  top.lerp(new THREE.Color('#0c1236'), k); bot.lerp(new THREE.Color('#2a2a6a'), k); U.sun.color.lerp(new THREE.Color('#8aa8ff'), k); U.sun.intensity = U.sun.intensity * (1 - k) + 1.6 * k; U.hemi.color.lerp(new THREE.Color('#5a6ab8'), k); U.hemi.groundColor.lerp(new THREE.Color('#2a2a48'), k); U.hemi.intensity = U.hemi.intensity * (1 - k) + 1.5 * k;
  if (s.fog) s.fog.color.lerp(new THREE.Color('#1a1e48'), k); for (const m of U.lampMats) m.emissiveIntensity = 0.3 + 2.6 * k; for (const m of U.winMats) m.emissiveIntensity = m.userData.ei0 + 1.4 * k; for (const m of U.cloudMats || []) { m.color.set('#ffffff').lerp(new THREE.Color('#4a5296'), k); if (m.emissive) { m.emissive.copy(m.userData.em0).lerp(new THREE.Color('#2a3060'), k); m.emissiveIntensity = m.userData.ei0 * (1 - 0.6 * k); } } U.nightK = k; }
function world18(w) { const U = w.userData; U.island.visible = false;
  // ---- plaza: egg pedestal + balloons, mayor's podium + mic, searchlights (off by default)
  const pd = add(w, pedestal(), PL.egg.x, 0, PL.egg.z); obst(w, pd.children[1], 'pedestal'); obst(w, pd.children[0], 'pedestal'); U.pedestal = pd; { const bg = new THREE.Group(); w.add(bg); balloons(bg, PL.egg.x + 3.2, PL.egg.z + 3.6, 6.2); U.balloons = bg; }
  const po = podium(w, w, PL.podium.x, PL.podium.z, Math.PI / 2); obst(w, po.children[0], 'podio'); U.podium = po; const mic = micStand(po, 0, 3.6, 0.55, 1); U.mic = mic;
  U.sls = PL.sl.map((p, i) => { const sl = add(w, searchlight(110), p.x, 0, p.z); sl.on(0); obst(w, sl.children[0], 'holofote'); return sl; });
  // ---- school PÁTIO (north of the school body: wall at z 46). Low coloured wall around it, 2 picnic tables, a hoop, the owl's desk against the school wall
  { const g = new THREE.Group(); w.add(g); const fl = new THREE.Mesh(new THREE.BoxGeometry(34, 0.12, 30), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (q, W_, H_) => { q.fillStyle = '#e8743a'; q.fillRect(0, 0, W_, H_); q.strokeStyle = '#ffffff'; q.lineWidth = 6; q.strokeRect(20, 20, W_ - 40, H_ - 40); q.beginPath(); q.arc(W_ / 2, H_ / 2, 40, 0, 7); q.stroke(); q.beginPath(); q.moveTo(W_ / 2, 20); q.lineTo(W_ / 2, H_ - 20); q.stroke(); }), roughness: 0.9 }));
    fl.position.set(PT.c.x, 0.02, 31); fl.receiveShadow = true; fl.userData.ground = true; g.add(fl);
    const wc = ['#2a8ad8', '#f4c03a', '#3ab04a', '#e8283a', '#8a3ad8']; for (let i = 0; i < 12; i++) { const z = 17 + i * 2.5; const b = bx(g, 0.8, 2.2, 2.4, wc[i % 5], 47.4, 1.1, z, { r: 0.08 }); } for (let i = 0; i < 14; i++) { const x = 48 + i * 2.5; bx(g, 2.4, 2.2, 0.8, wc[(i + 2) % 5], x, 1.1, 15.6, { r: 0.08 }); }
    for (let i = 0; i < 12; i++) { const z = 17 + i * 2.5; bx(g, 0.8, 2.2, 2.4, wc[(i + 3) % 5], 82.6, 1.1, z, { r: 0.08 }); }
    obst(w, g.children[1], 'muro'); for (const [tx, tz, ry] of [[PT.t1.x, PT.t1.z, 0], [PT.t2.x, PT.t2.z, 0]]) { const t = new THREE.Group(); g.add(t); t.position.set(tx, 0, tz); t.rotation.y = ry; bx(t, 7, 0.3, 3, '#2a8a5a', 0, 2.35, 0, { r: 0.06 }); for (const sx of [-1, 1]) bx(t, 0.3, 2.2, 2.2, '#1f6a44', sx * 2.8, 1.1, 0, { r: 0.04 });
      for (const sz of [-1, 1]) { const b = bx(t, 7, 0.25, 1.0, '#f4c03a', 0, SC.seat - 0.12, sz * 2.3, { r: 0.05 }); for (const sx of [-1, 1]) bx(t, 0.25, SC.seat - 0.25, 0.8, '#c89020', sx * 2.8, (SC.seat - 0.25) / 2, sz * 2.3, { r: 0.03 }); obst(w, b, 'banco'); } obst(w, t.children[0], 'mesa'); t.userData.top = 2.5; (U.tables ||= []).push(t); }
    { const h = new THREE.Group(); g.add(h); h.position.copy(PT.hoop); bx(h, 0.4, 9, 0.4, '#3a3a48', 0, 4.5, 0, { r: 0.05 }); bx(h, 0.2, 2.6, 3.6, '#ffffff', -0.6, 9.4, 0, { r: 0.05 }); const r = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.07, 8, 20), mat('#e8743a')); r.rotation.x = Math.PI / 2; r.position.set(-1.4, 8.6, 0); h.add(r); obst(w, h.children[0], 'tabela'); }
    const dk = add(w, bigDesk(), PT.desk.x, 0, PT.desk.z, Math.PI); for (const k of [0, 1]) obst(w, dk.children[k], 'mesa-coruja'); obst(w, dk.children[2], 'mesa-coruja'); U.desk = dk;
    const bb = signBoard(w, 'PÁTIO', 6, 1.6, { bg: '#2a62d8', color: '#ffffff', frame: '#1a2a5a' }); bb.position.set(PT.c.x - 10, 8.5, 45.6); bb.rotation.y = Math.PI; }
  // ---- backyard (behind the right row of houses): fence along x 60, the coop, a little lawn + flowers
  { const c = add(w, coop(), YD.coop.x, 0, YD.coop.z, Math.PI / 2); obst(w, c.children[0], 'galinheiro'); const f = add(w, fence(8), YD.fx, 0, YD.fz, Math.PI / 2); obst(w, f, 'cerca', true);
    const fl = ['#ff5ab0', '#f4c03a', '#ffffff', '#e8283a']; for (let i = 0; i < 26; i++) { const x = 46 + (i * 7.3) % 12, z = -34 + (i * 5.1) % 20; const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mat(fl[i % 4])); s.position.set(x, 0.5, z); w.add(s); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 4), mat('#3a9a3a')); st.position.set(x, 0.25, z); w.add(st); } }
  // ---- plaza crowd for the egg ceremony / the dark night (instanced figures in rings around the pedestal, facing it)
  U.crowdPlaza = makeCrowd(110, (i, r) => { const a = -0.2 + (i / 110) * Math.PI * 1.45 + r() * 0.04; const rr = 9 + (i % 4) * 2.6 + r() * 0.8; const x = PL.egg.x + Math.cos(a) * rr, z = PL.egg.z + Math.sin(a) * rr; const bad = Math.hypot(x - WD.fountain.x, z - WD.fountain.z) < 6.5 || Math.hypot(x - WD.tower.x, z - WD.tower.z) < 4.5 || Math.hypot(x - PL.podium.x, z - PL.podium.z) < 3 || PL.sl.some(p => Math.hypot(x - p.x, z - p.z) < 2.5) || PZ.benches.some(b => Math.hypot(x - b.x, z - b.z) < 3.2); return { x, y: bad ? -60 : 0, z, ry: Math.atan2(PL.egg.x - x, PL.egg.z - z) }; }, 31); U.crowdPlaza.visible = true;
  // ---- the sun (positioned by the shots)
  const sun = sunDisk(46); w.add(sun); sun.position.copy(SUN.rise(-120)); sun.lookAt(V(64, 20, 66)); U.sunDisk = sun; sun.set(0);
  // ---- night: lamp bulbs + lit windows get brighter
  U.lampMats = []; U.winMats = []; const seen = new Set(); w.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const m = o.material; if (seen.has(m)) return; seen.add(m); if (!m.emissive) return; const e = m.emissive.getHex(); if (e === 0) return;
    const hsl = {}; m.emissive.getHSL(hsl); if (hsl.h > 0.08 && hsl.h < 0.18 && hsl.l > 0.45) { m.userData.ei0 = m.emissiveIntensity; U.winMats.push(m); } });
  w.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.geometry?.type === 'SphereGeometry' && o.material.emissive && o.parent?.parent === w && o.position.y > 10 && o.position.y < 13) if (!U.lampMats.includes(o.material)) U.lampMats.push(o.material); });
  U.cloudMats = []; w.traverse(o => { if (!o.isMesh || o.geometry?.type !== 'IcosahedronGeometry' || Array.isArray(o.material) || o.material.color.getHex() !== 0xffffff) return; const wp = o.getWorldPosition(new THREE.Vector3()); if (!o.isInstancedMesh && wp.y < 40) return; const m = o.material; if (U.cloudMats.includes(m)) return; m.userData.ei0 = m.emissiveIntensity ?? 0; m.userData.em0 = m.emissive ? m.emissive.clone() : null; U.cloudMats.push(m); });
  U.night = k => night(w, k, U);
  U.hidden = []; const r0 = U.reset; U.reset = () => { r0(); for (const o of U.hidden) o.visible = true; U.hidden.length = 0; U.sunDisk.set(0); for (const sl of U.sls) { sl.on(0); sl.aim(0.9, 0); } for (const m of U.lampMats) m.emissiveIntensity = 0.3; for (const m of U.winMats) m.emissiveIntensity = m.userData.ei0; for (const m of U.cloudMats) { m.color.set('#ffffff'); if (m.emissive) { m.emissive.copy(m.userData.em0); m.emissiveIntensity = m.userData.ei0; } } U.nightK = 0; U.led('PRAÇA DA CIDADE', '11:50'); U.crowdPlaza.removeFromParent(); }; }
// ---------------- the hero's bedroom (alarm clock on the nightstand, wall calendar, window to the yard)
function quarto() { const s = new THREE.Scene(); s.name = 'quarto'; s.background = new THREE.Color('#8fcaf4'); const U = s.userData; U.bgThr = 0.97;
  const wall = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3a8ad8'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a9ae8'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, h); g.fillStyle = 'rgba(255,230,120,0.7)'; for (let y = 16; y < h; y += 64) for (let x = 23; x < w; x += 64) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }, [4, 2]);
  const r = room(s, { w: 22, d: 20, h: 12, wallTex: wall, floor: '#c0844a', trim: '#ffffff', front: true, windows: [{ wall: 'back', x: -3.6, y: 3.6 }] }); U.room = r;
  interiorLight(s, { pos: [0, 10.6, -1], i: 110 }); s.add(new THREE.HemisphereLight('#fff0dc', '#7a5a4a', 0.65)); const warm = new THREE.PointLight('#ffc070', 30, 14, 1.6); warm.position.set(-3.6, 5.4, -6); s.add(warm); U.warm = warm;
  FURN.rug(s, 0, -2, 10, 7, '#e8503a', '#f4c03a'); FURN.bed(s, s, 4.4, -6.2, 0, { quilt: '#e8283a', w: 4.2 }); FURN.nightstand(s, s, QT.clock.x, -8.4, 0, { wood: '#a86a3a', lamp: false }); FURN.shelf(s, s, -9.6, -4, Math.PI / 2, { w: 5, h: 7, seed: 8 });
  const cal = calendar(); add(s, cal, QT.cal.x, QT.cal.y, QT.cal.z + 0.35); cal.scale.setScalar(0.6); U.cal = cal; return s; }
export function buildSets18() { const S16 = buildSets16(); world18(S16.world); return { world: S16.world, quarto: quarto() }; }
