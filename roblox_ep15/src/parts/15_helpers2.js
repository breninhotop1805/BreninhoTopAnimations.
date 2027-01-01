  // ======================= EP15 remake helpers =======================
  // obligatory targets (QA: must be inside the frame box and not occluded) — every shot declares what the viewer MUST see
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const rHead = (dy = 3) => bp(R, 'head', V(0, dy, 0));                 // robot head centre (world)
  const needR = (x, o = {}) => need(x, () => rHead(), 'cabeça-robô', { noOcc: true, ...o });
  const needM = (x, o = {}) => need(x, () => eyeP(M), 'olhos-monstro', { noOcc: true, ...o });
  // human dance (party): bouncy hips, arms alternating up, head bob — arms stay outside the body
  const hDance = (c, t, amt = 1, ph = 0) => { const b = t * 6.4 + ph, s = Math.sin(b); c.hip.position.y += 0.14 * Math.abs(Math.sin(b)) * amt; c.torso.rotation.z += 0.09 * s * amt; c.torso.rotation.y += 0.12 * Math.sin(b * 0.5) * amt; c.head.rotation.z += 0.12 * Math.sin(b + 0.7) * amt;
    c.root.updateMatrixWorld(true); reach(c, c.armR, c.torso.localToWorld(V(-1.85, 1.7 + 1.05 * s, 0.6)), amt); reach(c, c.armL, c.torso.localToWorld(V(1.85, 1.7 - 1.05 * s, 0.6)), amt); for (const L of [c.legR, c.legL]) if (L.knee) L.knee.rotation.x += 0.18 * Math.abs(Math.sin(b)) * amt; };
  // popcorn: bucket in the LEFT hand at the belly, RIGHT hand goes bucket -> mouth -> bucket (loop), real hand path (no teleport)
  const eatPop = (x, s, c, pop, t, ph = 0) => { s.add(pop); pop.scale.setScalar(0.7); c.root.updateMatrixWorld(true); reach(c, c.armL, c.torso.localToWorld(V(0.32, 0.95, 1.05)), 1); c.root.updateMatrixWorld(true); pop.position.copy(palm(c, 'L')).add(V(0, -0.15, 0)); pop.rotation.y = c.root.rotation.y;
    const k = 0.5 - 0.5 * Math.cos(t * 3.1 + ph); const top = pop.position.clone().add(V(0, 0.75, 0)); const mo = mouthP(c).add(front(c, 0, 0).multiplyScalar(0.5)).add(V(0, -0.3, 0)); reach(c, c.armR, top.lerp(mo, 0.9 * eio(k)), 1); c.setFace({ eyes: 'happy', mouth: k > 0.8 ? 'o' : 'smile' }); return k; };
  // golden ticket held by its lower edge in the right hand (front of the ticket = where the holder faces, or toward `faceTo`)
  const holdTicket = (x, s, c, side = 'R', off = V(-0.3, 1.45, 1.35), faceTo = null) => { const tk = P.ticket; s.add(tk); c.root.updateMatrixWorld(true); reach(c, c['arm' + side], c.torso.localToWorld(off.clone()), 1); c.root.updateMatrixWorld(true); tk.position.copy(palm(c, side)).add(V(0, 0.42, 0));
    tk.rotation.set(0, faceTo ? Math.atan2(faceTo.x - tk.position.x, faceTo.z - tk.position.z) : c.root.rotation.y, 0); return tk; };
  // wall calendar in the living room (back wall, right of the TV) — front page flips on its rings
  const CAL = V(7.0, 6.2, -11.55); const calAt = (x, s, front_, back_, k) => { const g = P.cal; s.add(g); g.position.copy(CAL); g.rotation.set(0, 0, 0); g.set(front_, back_, k); return g; };
  const ROB = V(0, 0, -60);     // robot "home" spot on the avenue
