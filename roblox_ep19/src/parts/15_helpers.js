  // ======================= EP19 helpers =======================
  const N = C.N, BIA = C.BIA, PEF = C.PEF, MER = C.MER, DIR = C.DIR, PROF = C.PROF, BOM = C.BOM, BOM2 = C.BOM2, NA = C.NA, NB = C.NB; const [BL1, BL2, BL3] = C.BL; const [K1, K2, K3, K4, K5, K6] = C.kids; const GLV = C.GL;
  const YRD = S.yard, CLS = S.cls, HAL = S.hall, CAF = S.caf, BAL = S.bal, ROOM = S.room;
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.material.opacity = amt; l.visible = amt > 0.02; }); };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, o.dy ?? -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  const needV = (x, v, name, o = {}) => need(x, () => v.clone(), name, { noOcc: true, ...o });
  // ---- THE STUCK PAIR: HIS LEFT hand <-> HER RIGHT hand. Her right side (world) = where HE stands.
  const rightV = ry => V(-Math.cos(ry), 0, Math.sin(ry));
  const pair = (x, s, cx, cz, ry, gap = 3.2, ryN = ry, ryB = ry) => { const r = rightV(ry); put(x, s, BIA, cx - r.x * gap / 2, cz - r.z * gap / 2, ryB); put(x, s, N, cx + r.x * gap / 2, cz + r.z * gap / 2, ryN); };
  const linkP = (fw = 0.5, y = 2.45) => { const a = N.root.position, b = BIA.root.position; const m = a.clone().lerp(b, 0.5); const ry = (N.root.rotation.y + BIA.root.rotation.y) / 2; return m.add(V(Math.sin(ry), 0, Math.cos(ry)).multiplyScalar(fw)).setY(y); };
  const linkReg = () => { N.link = { bia: [4, 6, 8] }; BIA.link = { narrador: [3, 5, 7] }; };
  // hands meet at p: both forearms reach (elbows out), pink glow pulses on the joined hands
  const LINK = (x, s, p, o = {}) => { handTo(N, 'L', p.clone().add(V(0, 0, 0)), 1, { out: o.outN ?? 1.0, back: o.back ?? -0.2 }); handTo(BIA, 'R', p, 1, { out: o.outB ?? 1.0, back: o.back ?? -0.2 }); linkReg(); if ((o.glow ?? 0.45) > 0) glowAt(x, s, p, (o.glow ?? 0.45) * (0.8 + 0.2 * Math.sin(x.t * 6)), o.gs ?? 1.5, '#ff6aa8'); return p; };
  // the "stick" moment at time a: pink ring + sparks + small flash + hearts burst
  const stickFx = (x, s, p, a, face = V(0, 0, 1), big = 1) => { const k = seg(x.L, a, a + 0.6); if (x.L >= a && k < 1) { ringAt(x, s, P.ring, p, k, 2.6 * big, face, 0.9); P.ring.material.color.set('#ff7ab8'); sparks(x, s, p.clone().add(V(0, -0.6, 0)), { r: 1.0 * big, size: 0.22, col: '#ff9ad0', amt: Math.sin(Math.PI * k), up: 2.0, speed: 0.9 }); } flash(x, a, 0.05 * big, 0.2); };
  const ringAt = (x, s, r, p, k, rmax, face = V(0, 0, 1), op = 1) => { s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.3 + rmax * eo(k))); r.material.opacity = op * (1 - k) * (k > 0 ? 1 : 0); r.visible = k > 0 && k < 1; };
  // weekday insert: the big classroom-style calendar flipping to the day (front -> back), push-in
  const dayCard = (x, s, pos, ry, fr, bk, a = 0.1) => { const cal = P.bigCal; s.add(cal); cal.position.copy(pos); cal.rotation.y = ry; const k = eio(seg(x.L, a, a + 0.35)); cal.set(fr, bk, k); const f = V(Math.sin(ry), 0, Math.cos(ry));
    camPath(x, pos.clone().add(f.clone().multiplyScalar(13.5)).add(V(0.6, -0.4, 0)), pos.clone().add(f.clone().multiplyScalar(10.2)).add(V(-0.3, -0.2, 0)), pos.clone().add(V(0, -0.3, 0)), pos.clone(), 40, { punch: a + 0.3, pk: 0.1 }); x.noBg = true; needV(x, pos.clone(), 'calendario'); return cal; };
  const DAY = (d, col) => ({ top: 'SEMANA', big: d, size: 110, band: col || '#e8283a' });
  // seated at the classroom pair desk (CL.pair): Bia left seat (x-1.65), HIM right seat (x+1.65), facing -z. Hands meet over the desk middle
  const atDesk = (x, w = 1) => { const s = CLS; const d = CL.pair; put(x, s, BIA, d.x - 1.65, d.z + 1.85, Math.PI); put(x, s, N, d.x + 1.65, d.z + 1.85, Math.PI); for (const c of [BIA, N]) { sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'carteira']); } return s; };
  const lapOne = (c, side, w = 1, f = 0.62) => { c.root.updateMatrixWorld(true); const Lg = side === 'R' ? c.legR : c.legL; const a = Lg.piv.getWorldPosition(V(0, 0, 0)), k = Lg.knee.getWorldPosition(V(0, 0, 0)); handTo(c, side, a.lerp(k, f).add(V(0, 0.42 * c.root.scale.y, 0)), w); };
  // generic classmates seated (row/seat index from CLS.userData.seats); the pair's desk is seats 2,3
  const seated = (x, c, i, w = 1) => { const st = CLS.userData.seats[i]; put(x, CLS, c, st.x, st.z, Math.PI); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'carteira']); lap(c, w); return c; };
  const roomLights = s => { };
  // any other stuck couple: a's hand sideA <-> b's hand sideB at p (parts allowed: forearm + hand of those sides)
  const IDX = { R: [3, 5, 7], L: [4, 6, 8] };
  const LINK2 = (x, s, a, sa, b, sb, p, o = {}) => { handTo(a, sa, p, 1, { out: o.out ?? 1.0, back: -0.2 }); handTo(b, sb, p, 1, { out: o.out ?? 1.0, back: -0.2 }); a.link = { [b.name]: IDX[sa] }; b.link = { [a.name]: IDX[sb] }; if ((o.glow ?? 0.4) > 0) { const g = FX.glow2; s.add(g); g.position.copy(p); g.scale.setScalar(o.gs ?? 1.4); g.material.opacity = (o.glow ?? 0.4) * (0.8 + 0.2 * Math.sin(x.t * 6)); } return p; };
  // camera on the pair: target = midpoint of the two heads, dir = Bia's facing rotated by ang
  const pairShot = (x, dist, ang = 0, up = 0.06, fov = 46, o = {}) => { const m = headP(N, o.dy ?? -0.4).lerp(headP(BIA, o.dy ?? -0.4), o.w ?? 0.5); shot(x, m, front(BIA, ang, up), dist, fov, o); };
  // hands rest on the classroom desk, joined in the middle (between the two seats)
  const deskLink = (x, s, o = {}) => LINK(x, s, V(CL.pair.x + (o.dx || 0), SC.table + 0.32 + (o.dy || 0), CL.pair.z + 0.75 + (o.dz || 0)), { outN: 1.4, outB: 1.4, back: 0.1, glow: o.glow, gs: o.gs });
  const board = (lines, k = 1) => CLS.userData.board.set(lines, k);
  // day insert on the classroom wall calendar (scale 0.62): flip front->back at a
  const calDay = (x, fr, bk, a = 0.1) => { const s = CLS; const cal = s.userData.cal; const k = eio(seg(x.L, a, a + 0.35)); cal.set(fr, bk, k); cal.updateMatrixWorld(true); const c = cal.localToWorld(V(0, -0.3, 0.3)); const f = V(-1, 0, 0);
    camPath(x, c.clone().add(f.clone().multiplyScalar(10.2)).add(V(0, -0.3, 0.5)), c.clone().add(f.clone().multiplyScalar(7.8)).add(V(0, -0.1, -0.2)), c.clone().add(V(0, -0.15, 0)), c.clone(), 40, { punch: a + 0.3, pk: 0.1 }); x.noBg = true; needV(x, c, 'calendario'); return s; };
