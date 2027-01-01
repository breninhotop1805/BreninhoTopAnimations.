  // ======================= EP20 helpers =======================
  const { DOG } = ctx; const N = C.N, MAE = C.MAE, FAKE = C.FAKE, PAD = C.PAD, VIZ = C.VIZ, VO = C.VO, A1 = C.A1, A2 = C.A2;
  const WLD = S.world, QTO = S.quarto, COR = S.corr, COZ = S.coz, JAN = S.jantar, VOR = S.vo;
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const dots = (x, s, c, a, sz = 1.5) => bubble(x, s, FX.dots, headP(c, 1.25), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, o.dy ?? -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  const needV = (x, v, name, o = {}) => need(x, () => v.clone(), name, { noOcc: true, ...o });
  // humans blink quickly now and then (never the thing that imitates the mother)
  const blinkK = (c, t, seed = 0) => { if (c.fake) return 0; const p = (t * 0.31 + seed * 0.37) % 1; return p < 0.035 ? Math.sin(p / 0.035 * Math.PI) : 0; };
  const face = (c, f, t, seed = 0) => c.setFace({ ...f, blink: Math.max(f.blink || 0, blinkK(c, t, seed)) });
  // the FAKE mother's face: eyes always open, fixed on him, soft smile that can grow (k 0..1)
  const fakeFace = (k = 0, o = {}) => FAKE.setFace({ eyes: o.eyes || 'wide', mouth: k > 0.55 ? 'grin' : 'smile', look: o.look || [0, 0], ...(o.extra || {}) });
  // ---- in bed. HIM lies on his back (head on the right pillow), the thing lies on her side facing him (left half). Both under the quilt.
  const qX = (a) => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a), qZ = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a);
  const HEADZ = BED.headZ - 0.25;
  const lieBack = (x, c, o = {}) => { const s = QTO; put(x, s, c, o.x ?? BED.r, HEADZ + 0.5 + 4.55 * (c.baseScale || 1), 0, 0); c.root.quaternion.copy(qX(-Math.PI / 2 + 0.07)); c.root.position.y = BED.top + 0.34; c.allowObst = new Set(['cama', 'cabeceira']);
    c.armR.piv.rotation.z += 0.08; c.armL.piv.rotation.z -= 0.08; c.noFrame = !!o.noFrame; c.head.rotation.x += 0.28; if (c.hatG) { c.hatG.position.set(0, 0.98, -0.1); c.hatG.rotation.x = -0.35; } return c; };
  const lieSide = (x, c, o = {}) => { const s = QTO; const sc = c.baseScale || 1; put(x, s, c, o.x ?? BED.l, HEADZ + 4.55 * sc + (o.dz || 0), 0, 0); c.root.quaternion.copy(qZ(-Math.PI / 2).multiply(qX(-Math.PI / 2 + 0.05))); c.root.position.y = BED.top + 1.05 * sc + (o.dy || 0); c.allowObst = new Set(['cama', 'cabeceira']);
    return c; };
  // sitting up in bed, legs straight under the quilt, back near the headboard
  const sitBed = (x, c, w = 1, o = {}) => { const s = QTO; put(x, s, c, o.x ?? BED.r, o.z ?? BED.headZ + 0.95, o.ry ?? 0, 0); c.hip.position.y = mix(c.hip.position.y, BED.top + 0.12, w); for (const L of [c.legR, c.legL]) L.piv.rotation.x -= 1.5 * w; c.torso.rotation.x -= 0.06 * w; c.allowObst = new Set(['cama', 'cabeceira']); return c; };
  // her RIGHT arm over him (on top of the quilt): the hug. k 0..1 brings the hand from her own side to his chest
  const hugArm = (x, k = 1, o = {}) => { N.root.updateMatrixWorld(true); FAKE.root.updateMatrixWorld(true); const tgt = V(BED.r - 0.2 + (o.dx || 0), BED.top + 1.4 + (o.dy || 0), HEADZ + 2.55 + (o.dz || 0)); const rest = FAKE.torso.localToWorld(V(-1.0, 1.0, 0.9));
    handTo(FAKE, 'R', rest.lerp(tgt, sm(k)), 1, { out: 0.6, back: 0.2 }); FAKE.link = { narrador: [3, 5, 7] }; N.link = { falsa: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10] }; return tgt; };
  // SHE lies on her back too (left half), head turned toward him; her LEFT arm (his side) comes over his chest. k 0..1
  const lieHer = (x, o = {}) => { lieBack(x, FAKE, { x: BED.l - 0.55 }); FAKE.link = { narrador: [4, 6, 8] }; N.link = { falsa: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10] }; if (!FAKE.hatG) {} FAKE.head.rotation.y += (o.turn ?? 0.85); FAKE.head.rotation.x -= 0.1; return FAKE; };
  const hugL = (x, k = 1, o = {}) => { N.root.updateMatrixWorld(true); FAKE.root.updateMatrixWorld(true); const tgt = V(BED.r - 0.35 + (o.dx || 0), BED.top + 1.45 + (o.dy || 0), HEADZ + 2.75 + (o.dz || 0)); const rest = FAKE.torso.localToWorld(V(1.0, 1.0, 0.9));
    handTo(FAKE, 'L', rest.lerp(tgt, sm(k)), 1, { out: 0.7, back: 0.2 }); FAKE.link = { narrador: [4, 6, 8] }; N.link = { falsa: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10] }; return tgt; };
  const bedQuilt = (a, b) => QTO.userData.quilt.set({ a, b });
  // the room state: clock text, lamp on/off, moon light, door angle
  const room = (o = {}) => { const U = QTO.userData; U.clock.set(o.clock || '00:00', o.blink ?? 1); U.lampL.intensity = o.lamp ?? 9; U.door.set(o.door ?? 0); U.moonL.intensity = o.moon ?? 1.1; U.top.intensity = o.top ?? 14; U.ceil.intensity = o.ceil ?? 0; };
  // the VOICE: violet rings at p, facing dir (toward the listener). amt fades it in/out (never pops).
  const voice = (x, s, p, dir, amt = 1, o = {}) => { const g = o.second ? P.voice2 : P.voice; s.add(g); g.position.copy(p); g.lookAt(p.clone().add(dir)); g.set(x.t, amt, o); g.scale.setScalar(o.sc || 1); return g; };
  // weekday insert on HIS bedroom wall calendar (scale 0.62): flip front->back at a
  const calDay = (x, fr, bk, a = 0.1) => { const s = QTO; room({ clock: '00:00' }); bedQuilt(0, 0); const cal = s.userData.cal; const k = eio(seg(x.L, a, a + 0.35)); cal.set(fr, bk, k); cal.updateMatrixWorld(true); const c = cal.localToWorld(V(0, -0.3, 0.3)); const f = V(0, 0, 1);
    camPath(x, c.clone().add(f.clone().multiplyScalar(10.4)).add(V(-0.5, -0.3, 0)), c.clone().add(f.clone().multiplyScalar(7.9)).add(V(0.3, -0.1, 0)), c.clone().add(V(0, -0.15, 0)), c.clone(), 40, { punch: a + 0.3, pk: 0.1 }); x.noBg = true; needV(x, c, 'calendario'); cool(0.6); return s; };
  const DAY = (d, col) => ({ top: 'SEMANA', big: d, size: 110, band: col || '#6a3ad8' });
  // alarm clock insert (on the nightstand): text by time, camera pushes in from the front
  const clockShot = (x, txt, o = {}) => { const s = QTO; room({ clock: txt, blink: o.blink ?? 1, lamp: o.lamp ?? 9 }); bedQuilt(0, 0); const ck = s.userData.clock; ck.updateMatrixWorld(true); const c = ck.localToWorld(V(0, 0.8, 0.6)); const f = V(Math.sin(ck.rotation.y), 0, Math.cos(ck.rotation.y));
    camPath(x, c.clone().add(f.clone().multiplyScalar(o.d0 ?? 4.2)).add(V(0, 0.5, 0)), c.clone().add(f.clone().multiplyScalar(o.d1 ?? 2.9)).add(V(0, 0.25, 0)), c.clone(), c.clone(), o.fov ?? 40, { punch: o.punch, pk: 0.14 }); x.focus = 3.4; x.noBg = true; x.lensOk = new Set(['despertador', 'quarto']); needV(x, c, 'despertador'); return s; };
  // music notes coming out of a radio / a window (dir = outward)
  const notes = (x, s, p, dir, amt = 1, k = 0, col = '#ffd040') => { const g = P.notes[k]; s.add(g); g.position.copy(p); g.children.forEach(n => { const ph = (n.userData.ph + x.t * 0.38) % 1; const r = n.userData.r; n.position.set(dir.x * ph * 3 + Math.cos(n.userData.a + x.t) * r * 0.5, ph * 2.6 + Math.sin(n.userData.a * 2 + x.t * 2) * 0.25, dir.z * ph * 3 + Math.sin(n.userData.a + x.t) * r * 0.5);
      n.scale.setScalar(0.42 * (0.6 + 0.4 * Math.sin(ph * Math.PI))); n.rotation.z = 0.3 * Math.sin(x.t * 3 + n.userData.a); n.material.opacity = amt * Math.sin(ph * Math.PI); n.setCol(col); }); return g; };
  // the dog: placed on its cushion (or anywhere), pose per frame
  const dogAt = (x, s, p, ry, pose = {}) => { s.add(DOG.root); DOG.root.position.copy(p); DOG.root.rotation.set(0, ry, 0); DOG.pose(pose); x.beasts.push({ A: DOG, gy: p.y, tolUp: 0.35, tolDown: 0.2 }); return DOG; };
  // night look for every interior: cool tint + a bit more vignette
  const nightLook = (k = 1) => { cool(0.9 * k); grade.vig.value = 0.42; grade.sat.value = 1.42; };
  const town = (o = {}) => { const U = WLD.userData; if (o.dawn != null) U.dawn(o.dawn); else U.night(o.night ?? 1); if (o.led) U.led(o.led[0], o.led[1]); if (o.clk) U.setClock(o.clk[0], o.clk[1]); return WLD; };
  const hideTree = (px, pz, r = 3) => { const W_ = WLD, WU = W_.userData; const v = V(0, 0, 0); W_.traverse(o => { if (!o.isMesh || o.geometry?.type !== 'IcosahedronGeometry' || !o.visible) return; const c = o.material.color; if (!(c.g > c.r && c.g > c.b)) return; o.getWorldPosition(v); if (Math.hypot(v.x - px, v.z - pz) > r || v.y > 14) return; const g = o.parent && o.parent !== W_ ? o.parent : o; if (g.visible) { g.visible = false; WU.hidden.push(g); } g.traverse(m => { if (m.isMesh && m.visible) { m.visible = false; WU.hidden.push(m); } }); }); };
  // the street lamp nearest to p lights the faces under it (a real source in the scene: the bulb at y 10.8 on the posts at x ±21.5, every 20 in z)
  const lampKey = (p, amt = 1) => { const sx = p.x < 0 ? -1 : 1; const lz = Math.round((p.z + 240) / 20) * 20 - 240; const k = WLD.userData.key; k.position.set(sx * 21.5 - sx * 0.6, 10.2, lz); k.intensity = 90 * amt; };
