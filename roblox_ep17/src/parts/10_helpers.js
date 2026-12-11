  // ======================= EP17 helpers =======================
  const W_ = S.world, WU = W_.userData, SALA = S.sala, CORR = S.corr, ESC = S.escola, VIZ = S.viz, PRAIA = S.praia, STU = S.studio;
  const N = C.N, DAD = C.DAD, MOM = C.MOM, SIS = C.SIS, VO = C.VO, A1 = C.A1, A2 = C.A2, FOT = C.FOT, K1 = C.K1, K2 = C.K2, PH = C.PH;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
  const wput = (x, c, px, pz, ry = 0, y = 0) => put(x, W_, c, px, pz, ry, y);
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.material.opacity = amt; l.visible = amt > 0.02; }); };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const hand = (c, side = 'R') => palm(c, side);
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  // ---- people INSIDE a photo (no QA: checked by eye) — placed in a photo world without joining x.live
  const pput = (s, c, px, pz, ry = 0, y = 0) => { s.add(c.root); c.root.position.set(px, y, pz); c.root.rotation.y = ry; return c; };
  const photoLook = () => { tint(1.06, 1.0, 0.9); grade.vig.value = 0.55; };          // direct shots "inside" a photo: warm print + vignette
  // ---- the family beach photo. st: base | mon | wed | thu | fri | sat ; o: { direct, look (thu head 0..1), h (fri hand 0..1), turn (sat 0..1), lit (sat 0..1), hug (sat 0..1), T }
  function famPhoto(x, st, o = {}) { const s = PRAIA; const T_ = o.T ?? x.t; const F = PH; const pl = o.direct ? ((c, a, b, ry) => put(x, s, c, a, b, ry)) : ((c, a, b, ry) => pput(s, c, a, b, ry));
    const sat = st === 'sat'; const dx = sat ? 0.45 : 0; s.userData.seaMap.offset.x = (x.t * 0.01) % 1;
    pl(F.DAD, -2.5 - dx, -0.4, 0.14); pl(F.MOM, 2.5 + dx, -0.4, -0.14); pl(F.N, -1.75, 2.1, 0.12); pl(F.SIS, 1.75, 2.3, -0.12);
    [F.DAD, F.MOM, F.N, F.SIS].forEach((c, i) => alive(c, T_ + i * 1.7));
    // laughing family (they MOVE: a slow laugh loop)
    const lg = 0.85 + 0.15 * Math.sin(T_ * 2.3);
    if (o.final) { pose15(F.DAD, 'waveR', 1, T_); pose15(F.MOM, 'wave', 1, T_); } else pose15(F.DAD, 'laugh', lg, T_); F.DAD.setFace({ eyes: 'happy', mouth: 'laugh' });
    if (!o.final) pose15(F.MOM, 'clap', 0.9, T_); F.MOM.setFace({ eyes: 'happy', mouth: 'grin', blush: 0.6 }); F.MOM.head.rotation.z += 0.08 * Math.sin(T_ * 2.2);
    pose15(F.N, 'waveR', 1, T_); F.N.armR.lower.rotation.z += 0.0; F.N.head.rotation.z += 0.06 * Math.sin(T_ * 3); F.N.setFace({ eyes: 'happy', mouth: 'grin' });
    pose15(F.SIS, 'wave', 1, T_); F.SIS.head.rotation.z -= 0.06 * Math.sin(T_ * 3 + 1); F.SIS.setFace({ eyes: 'happy', mouth: 'laugh' });
    if (st === 'base') return;
    const G = F.VO; G.dark(sat ? 1 - (o.lit ?? 0) : 1);
    if (st === 'mon') { pl(G, -9.2, -29, Math.PI + 0.15); alive(G, T_); return G; }
    if (st === 'wed') { pl(G, -0.35, -4.2, Math.PI - 0.1); alive(G, T_); return G; }
    if (st === 'thu') { pl(G, -0.35, -4.2, Math.PI - 0.1); alive(G, T_); const k = o.look ?? 1; G.torso.rotation.y += -0.6 * k; G.head.rotation.y += -1.1 * k; G.head.rotation.x += 0.12 * k; return G; }
    if (st === 'fri') { pl(G, 0.85, -2.6, Math.PI / 2 + 0.25); alive(G, T_); const h = o.h ?? 1; G.root.updateMatrixWorld(true); F.MOM.root.updateMatrixWorld(true); const sh = F.MOM.torso.localToWorld(V(-1.12, 2.72, 0.12)); reach(G, G.armR, sh, h); G.head.rotation.x += 0.18 * h; G.noCollide = new Set([F.MOM.name]); F.MOM.noCollide = new Set([G.name]); return G; }
    if (sat) { const tu = o.turn ?? 1; pl(G, 0, -1.6, (Math.PI / 2 + 0.25) * (1 - eio(tu))); alive(G, T_); G.noCollide = new Set([F.DAD.name, F.MOM.name]); F.DAD.noCollide = new Set([G.name]); F.MOM.noCollide = new Set([G.name]); const hg = o.hug ?? 0; if (hg > 0) { G.root.updateMatrixWorld(true); F.DAD.root.updateMatrixWorld(true); F.MOM.root.updateMatrixWorld(true); reach(G, G.armR, F.DAD.torso.localToWorld(V(0.82, 2.5, -0.1)), hg); reach(G, G.armL, F.MOM.torso.localToWorld(V(-0.82, 2.5, -0.1)), hg); }
      G.setFace({ eyes: 'happy', mouth: 'grin' }); return G; } }
  const PHC = k => PHOTO[k];
  const livePhoto = (x, k, s) => { x.photo = { s, cam: PHC(k) }; };
  // ---- graduation photo (studio set x -60): 4 students in gowns + the chemistry teacher asleep, mouth open
  function gradPhoto(x, o = {}) { const s = STU; const T_ = x.t; const pl = o.direct ? ((c, a, b, ry, y) => put(x, s, c, a, b, ry, y)) : ((c, a, b, ry, y) => pput(s, c, a, b, ry, y)); const F = PH; const Y = 0.8;
    const pos = [[-6.6, 0.4], [-3.3, 1.2], [3.3, 1.2], [6.6, 0.4]]; F.STU.forEach((c, i) => { pl(c, -60 + pos[i][0], pos[i][1], -pos[i][0] * 0.03, Y); alive(c, T_ + i); c.setFace({ eyes: 'happy', mouth: i % 2 ? 'grin' : 'smile' }); pose15(c, i === 0 ? 'waveR' : i === 3 ? 'wave' : 'holdFront', i === 0 || i === 3 ? 1 : 0.0, T_); });
    pl(F.TEACH, -60, -0.6, 0, Y); const zz = 0.5 + 0.5 * Math.sin(T_ * 1.6); F.TEACH.head.rotation.x += -0.42 - 0.05 * zz; F.TEACH.head.rotation.z += 0.16; F.TEACH.torso.rotation.x += -0.08; F.TEACH.setFace({ eyes: 'closed', mouth: 'o', brow: null }); pose15(F.TEACH, 'behind', 1, T_);
    F.TEACH.hip.position.y += 0.03 * zz; if (o.zzz !== false) Zzz(x, s, headP(F.TEACH, 0.9).add(V(0.5, 0, 0)), o.zzz ?? 1); return F.TEACH; }
  // ---- wedding photo (studio x 0): bride rolls her eyes at the groom (o.roll 0..1)
  function wedPhoto(x, o = {}) { const s = STU; const T_ = x.t; const pl = o.direct ? ((c, a, b, ry) => put(x, s, c, a, b, ry)) : ((c, a, b, ry) => pput(s, c, a, b, ry)); const F = PH;
    pl(F.GROOM, -2.3, 0, 0.18); pl(F.BRIDE, 2.3, 0, -0.18); alive(F.GROOM, T_); alive(F.BRIDE, T_ + 1);
    const r = o.roll ?? 0; F.GROOM.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(F.GROOM, 'chest', 0.9, T_); F.GROOM.head.rotation.z += 0.1 + 0.04 * Math.sin(T_ * 3); F.GROOM.head.rotation.y += -0.25;
    F.BRIDE.setFace(r > 0.4 ? { eyes: 'roll', mouth: 'flat', eyeColor: '#2a8a5a' } : { eyes: 'happy', mouth: 'smile' }); F.BRIDE.head.rotation.y += -0.5 * r; F.BRIDE.head.rotation.x += -0.22 * eio(seg(r, 0.3, 1)); F.BRIDE.head.rotation.z += 0.12 * r;
    pose15(F.BRIDE, 'holdFront', 1, T_); const bq = PH.bouquet; s.add(bq); F.BRIDE.root.updateMatrixWorld(true); bq.position.copy(palm(F.BRIDE, 'R').lerp(palm(F.BRIDE, 'L'), 0.5)).add(V(0, -0.15, 0.1)); bq.rotation.set(0.25, 0, 0); bq.scale.setScalar(0.6); return F.BRIDE; }
  // ---- the mayor's portrait (studio x +60): bust; winks at o.wink (0..1)
  function prefPhoto(x, o = {}) { const s = STU; const T_ = x.t; const pl = o.direct ? ((c, a, b, ry) => put(x, s, c, a, b, ry)) : ((c, a, b, ry) => pput(s, c, a, b, ry)); const F = PH; pl(F.MAYOR, 60, 0, 0); alive(F.MAYOR, T_);
    const w = o.wink ?? 0; F.MAYOR.setFace(w > 0.5 ? { eyes: 'normal', wink: -1, mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }); F.MAYOR.head.rotation.z += 0.12 * eio(cl(w * 2)); F.MAYOR.head.rotation.y += (o.follow ?? 0); if (o.wave) { pose15(F.MAYOR, 'waveR', o.wave, T_, { face: false }); F.MAYOR.armR.lower.rotation.z += 0.0; F.MAYOR.root.updateMatrixWorld(true); reach(F.MAYOR, F.MAYOR.armR, F.MAYOR.torso.localToWorld(V(-1.55 + 0.3 * Math.sin(T_ * 9), 2.3, 0.8)), o.wave); } return F.MAYOR; }
  // ---- baked family photos (gallery + small frames): grandpa is NEVER in them (he took them all)
  const BAKES = [
    x => { famPhoto(x, 'base'); return { s: PRAIA, cam: { pos: V(2, 4.0, 14), look: V(0, 3.6, 0), fov: 40 } }; },
    x => { const s = SALA; const F = PH; pput(s, F.DAD, -2.8, RM.sofa.z + 0.3, 0); pput(s, F.MOM, 2.8, RM.sofa.z + 0.3, 0); for (const c of [F.DAD, F.MOM]) { sit15(c, 1.3, 1); lap(c, 1); c.setFace({ eyes: 'happy', mouth: 'grin' }); } pput(s, F.N, -0.9, RM.sofa.z + 3.2, 0); pput(s, F.SIS, 1.1, RM.sofa.z + 3.3, -0.1); pose15(F.N, 'cheer', 1, 0); pose15(F.SIS, 'cheer', 1, 0.3); return { s, cam: { pos: V(0, 5.2, RM.sofa.z + 13), look: V(0, 3.6, RM.sofa.z), fov: 42 } }; },
    x => { const s = W_; const F = PH; const z = 6; pput(s, F.DAD, -2.6, z, Math.PI); pput(s, F.MOM, 2.6, z, Math.PI); pput(s, F.N, -0.9, z - 2.2, Math.PI); pput(s, F.SIS, 1.1, z - 2.3, Math.PI); pose15(F.N, 'waveR', 1, 0); pose15(F.MOM, 'chest', 1, 0); pose15(F.DAD, 'hips', 1, 0); F.SIS.setFace({ eyes: 'happy', mouth: 'grin' }); return { s, cam: { pos: V(0, 4.8, z - 15), look: V(0, 4.2, z + 4), fov: 44 } }; },
    x => { gradPhoto(x, { zzz: 0 }); PH.TEACH.setFace({ eyes: 'happy', mouth: 'smile' }); PH.TEACH.reset(); PH.TEACH.root.position.set(-60, 0.8, -0.6); return { s: STU, cam: { pos: V(-60, 4.6, 15), look: V(-60, 4, 0), fov: 38 } }; },
    x => { const s = PRAIA; const F = PH; pput(s, F.N, -1.2, 3, 0.2); pput(s, F.SIS, 1.3, 3, -0.2); pose15(F.N, 'cheer', 1, 0.2); pose15(F.SIS, 'laugh', 1, 0); F.N.setFace({ eyes: 'happy', mouth: 'laugh' }); return { s, cam: { pos: V(0, 3.4, 13), look: V(0, 3.0, 3), fov: 36 } }; },
  ];
