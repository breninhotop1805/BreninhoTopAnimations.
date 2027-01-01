  // ======================= EP21 helpers =======================
  const N = C.N, IRMA = C.IRMA, PAI = C.PAI, VIZ = C.VIZ, FAZ1 = C.FAZ1, FAZ2 = C.FAZ2, PROF = C.PROF, A1 = C.A1, A2 = C.A2, A3 = C.A3, A4 = C.A4;
  const FARM = S.farm, yardFill = new THREE.PointLight('#ffc890', 0, 16, 1.5); S.farm.add(yardFill); const corrMoon = new THREE.PointLight('#b8c8ff', 10, 10, 1.4); S.corr.add(corrMoon); corrMoon.position.set(-2.6, 7.4, -8.4);
  const FARM_ = 0, QTO = S.quarto, IRM = S.irma, COR = S.corr, SAL = S.sala, AUL = S.aula;
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, o.dy ?? -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  const needV = (x, v, name, o = {}) => need(x, () => v.clone(), name, { noOcc: true, ...o });
  const needE = (x, e, o = {}) => need(x, () => e.faceP(), e.root.name, { own: e.root, ...o });
  // humans blink quickly now and then — EXCEPT when the story says nobody blinks (noBlink)
  const blinkK = (c, t, seed = 0) => { const p = (t * 0.31 + seed * 0.37) % 1; return p < 0.035 ? Math.sin(p / 0.035 * Math.PI) : 0; };
  const face = (c, f, t, seed = 0, noBlink = false) => c.setFace({ ...f, blink: Math.max(f.blink || 0, noBlink ? 0 : blinkK(c, t, seed)) });
  // the EYELID blink over the whole frame (the viewer blinks): closes/opens in d seconds starting at a. returns true once the lid passed "shut"
  const lid = (x, a, d = 0.32) => { const k = seg(x.L, a, a + d); const v = k > 0 && k < 1 ? Math.pow(Math.sin(k * Math.PI), 0.7) : 0; grade.lid.value = Math.max(grade.lid.value, v); return x.L >= a + d * 0.5; };
  const lidHold = (x, a, d = 0.18) => { grade.lid.value = Math.max(grade.lid.value, eio(seg(x.L, a, a + d))); };
  const lidOpen = (x, d = 0.22) => { grade.lid.value = Math.max(grade.lid.value, 1 - eio(seg(x.L, 0, d))); };
  // a scarecrow placed in the scene (pose every frame) + its QA (body spheres vs people/obstacles, face framing)
  const scare = (x, s, e, p, ry, pose = {}, o = {}) => { s.add(e.root); e.root.position.copy(p); e.root.rotation.set(0, ry, 0); e.pose({ t: x.t, ...pose }); x.scare.push({ e, allow: o.allow, allowObst: o.allowObst, noFrame: !!o.noFrame, camMin: o.camMin }); return e; };
  // farm mood + the sun's shadow box centred on the action
  const farm = (x, m = 'day', aim) => { const U = FARM.userData; U.mood(m); U.aim(aim || V(0, 0, 30)); yardFill.position.set(-6, 6, 25); yardFill.intensity = m === 'night' ? 30 : 0; if (m === 'night') { grade.vig.value = 0.42; cool(0.5); } return FARM; };
  const nightLook = (k = 1) => { cool(0.9 * k); grade.vig.value = 0.42; grade.sat.value = 1.42; };
  // lay a character on its back on a bed (head toward the yaw direction), settled on the surface y
  const qY = a => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a), qX = a => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a);
  const settle = (c, y) => { c.root.updateMatrixWorld(true); const b = new THREE.Box3(); for (const m of [c.torsoMesh, c.headMesh, c.lowerTorso, c.legR.mesh, c.legL.mesh]) if (m) b.expandByObject(m, true); c.root.position.y += y - b.min.y; };
  const lieOn = (x, s, c, p, yaw, top, o = {}) => { put(x, s, c, p.x, p.z, 0, 0); c.root.quaternion.copy(qY(yaw)).multiply(qX(-Math.PI / 2 + 0.06)); c.armR.piv.rotation.z += 0.12; c.armL.piv.rotation.z -= 0.12; settle(c, top + (o.lift ?? 0.02)); c.allowObst = new Set(['cama', 'cabeceira']); c.noFrame = !!o.noFrame; return c; };
  // calendar insert (his room, left wall): flip front -> back at a
  const DAY = (d, col) => ({ top: 'DIA DA SEMANA', big: d, size: 104, band: col || '#e8743a' });
  const calDay = (x, fr, bk, a = 0.06, o = {}) => { const s = QTO; s.userData.mood(!!o.night); const cal = s.userData.cal; const k = eio(seg(x.L, a, a + 0.32)); cal.set(fr, bk, k); cal.updateMatrixWorld(true); const c = cal.localToWorld(V(0, -0.3, 0.3)); const f = V(1, 0, 0);
    camPath(x, c.clone().add(f.clone().multiplyScalar(9.6)).add(V(0, -0.6, -0.8)), c.clone().add(f.clone().multiplyScalar(7.0)).add(V(0, -0.2, 0.4)), c.clone().add(V(0, -0.2, 0)), c.clone(), 40, { punch: a + 0.28, pk: 0.12 }); x.noBg = true; needV(x, c, 'calendario'); if (o.night) nightLook(0.8); else warm(0.4); return s; };
  // straw bits falling (burst) — the leaves pool recoloured gold
  const strawBurst = (x, s, p, k, amt = 1) => { const g = FX.leaves; s.add(g); g.position.copy(p); g.children.forEach((l, i) => { const a = l.userData.a, ph = l.userData.ph; const r = 0.4 + 2.2 * eo(k) * (0.5 + ph); l.position.set(Math.cos(a) * r, 1.2 + 2.4 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.6) * (0.4 + ph) - 3.6 * k * k, Math.sin(a) * r);
      l.rotation.set(a + k * 8, ph * 6 + k * 5, 0); l.scale.set(0.35, 1.6, 1); l.material.color.set(i % 3 ? '#e8c060' : '#c8983a'); l.visible = k > 0 && k < 1 && amt > 0; }); };
  const strawAt = (s, p, ry = 0, k = 1) => { const b = P.straw; s.add(b); b.position.copy(p); b.rotation.set(0, ry, 0); b.scale.setScalar(k); return b; };
  // gold aura around something (protection / memory)
  const aura = (x, s, p, amt = 1, r = 2.2) => sparks(x, s, p, { r, size: 0.32, col: '#ffd860', amt, up: 4.5, speed: 0.3 });
