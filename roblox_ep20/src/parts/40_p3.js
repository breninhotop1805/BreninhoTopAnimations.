  // ======================= PART 3 (56.3 – 86.3 s) =======================
  // both in bed, her arm over him (the state of the whole night)
  const hugBed = (x, o = {}) => { const s = QTO; room({ clock: o.clock || '00:00', lamp: o.lamp ?? 3 }); nightLook(o.night ?? 1); lieBack(x, N); lieHer(x); hugL(x, o.hug ?? 1); bedQuilt('lie', 1); fakeFace(o.smile ?? 0.2, o.fo || {}); return s; };
  const herFace = (x, d = 0, fov = 40) => { camPath(x, V(-0.9, 9.4 - d, -4.0 - 0.3 * d), V(-1.0, 8.8 - d, -4.8 - 0.3 * d), V(-2.4, 2.8, -7.9), V(-2.4, 2.8, -8.0), fov); N.noFrame = true; };
  const hisFace = (x, d = 0, fov = 40) => (FAKE.noFrame = true, camPath(x, V(0.6, 9.6 - d, -3.8 - 0.3 * d), V(0.5, 9.0 - d, -4.6 - 0.3 * d), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), fov));
  const kitchen = (x, o = {}) => { const s = COZ; nightLook(0.9); camPath(x, o.p0 || V(3.4, 5.6, 11.5), o.p1 || V(2.6, 5.2, 9.6), V(0, 3.2, 0), V(0, 3.2, -0.2), o.fov ?? 46); x.noBg = true; return s; };
  const KV = V(0, 4.0, -0.4);
  // 56.29 "E, à meia-noite em ponto," — the alarm clock flips 23:59 -> 00:00 and blinks
  at(56.29, 'meianoite2', x => clockShot(x, x.L < 0.55 ? '23:59' : '00:00', { blink: 1, punch: 0.55, d0: 4.6, d1: 3.0 }));
  // 57.97 "na cozinha," — the dark kitchen, empty chair at the table; slow push
  at(57.97, 'cozinha2', x => kitchen(x));
  // 58.97 "a voz começou." — a violet ring blooms over the empty chair
  at(58.97, 'comecou', x => { const s = kitchen(x, { p0: V(2.6, 5.2, 9.6), p1: V(1.8, 4.8, 7.4) }); voice(x, s, KV, V(0.2, 0, 1), sm(seg(x.L, 0.0, 0.5)), { r: 0.4 + 1.4 * eo(seg(x.L, 0, 0.8)) }); flash(x, 0.02, 0.04, 0.3); needV(x, KV, 'voz'); return s; });
  // 60.12 "Filho," — his door from inside: the ring pulses through the gap under it
  at(60.12, 'filho', x => { const s = QTO; room({ clock: '00:01', lamp: 2 }); nightLook(); glowAt(x, s, V(12.75, 0.15, 4.0), 0.6, 3.2, '#c8a0ff'); voice(x, s, V(12.2, 2.6, 4.0), V(-1, 0, 0), 1, { r: 1.4, speed: 1.1 });
    camPath(x, V(6.8, 3.6, 6.8), V(7.8, 3.6, 6.2), V(12.8, 2.8, 4.0), V(12.8, 2.9, 4.0), 46); needV(x, V(12.8, 2.0, 4.0), 'porta'); return s; });
  // 60.93 "filho," — the corridor: the ring rolls from the kitchen toward his door, bigger
  at(60.93, 'filho2', x => { const s = COR; nightLook(0.7); const k = eo(seg(x.L, 0, 0.65)); const vp = V(0, 4.4, -12 + 18 * k); voice(x, s, vp, V(0.3, 0, 1), 1, { r: 2.2, speed: 1.2 }); camPath(x, V(-3.4, 4.2, 18.5), V(-3.0, 4.3, 17.6), vp.clone(), vp.clone(), 46); x.noBg = true; needV(x, vp, 'voz'); return s; });
  // 61.60 "vem cá." — HIM in bed, frozen, a tear of sweat, eyes darting to the door
  at(61.60, 'vemca', x => { const s = hugBed(x, { clock: '00:01' }); N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 1, look: [0.7, 0.2] }); N.head.rotation.y += 0.2 * sm(seg(x.L, 0.1, 0.4)); hisFace(x, 0.4, 38); needH(x, N); return s; });
  // 62.13 "Eu preciso de você." — the thing in his bed: eyes open, a soft smile, never blinking
  at(62.13, 'preciso', x => { const s = hugBed(x, { clock: '00:02', smile: 0.3 }); N.setFace({ eyes: 'wide', mouth: 'flat' }); herFace(x, 0, 38); needH(x, FAKE); return s; });
  // 63.49 "A noite inteira," — time-lapse on the alarm clock: 00:30 → 03:00, the moonlight sliding
  at(63.49, 'noiteinteira', x => { const m = Math.floor(30 + 150 * x.u); const hh = String(Math.floor(m / 60)).padStart(2, '0'), mm = String(m % 60).padStart(2, '0'); return clockShot(x, hh + ':' + mm, { blink: 1, d0: 4.0, d1: 3.4 }); });
  // 65.04 "cada vez mais" — the corridor: the ring swelling, shaking
  at(65.04, 'cadavez', x => { const s = COR; nightLook(0.8); const vp = V(1.6, 4.4, 8); voice(x, s, vp, V(0.2, 0, 1), 1, { r: 1.6 + 1.6 * x.u, speed: 1.8 }); shake(x, 0.02); camPath(x, V(-2.6, 4.2, 18.5), V(-2.2, 4.3, 17), vp, vp, 46); x.noBg = true; needV(x, vp, 'voz'); return s; });
  // 65.95 "desesperada." — in the kitchen the ring thrashes, huge, the lamp flickering
  at(65.95, 'desesperada', x => { const s = kitchen(x, { p0: V(2.0, 4.6, 8.0), p1: V(1.6, 4.5, 7.2) }); voice(x, s, KV, V(0.2, 0, 1), 1, { r: 2.6 + 0.4 * Math.sin(x.t * 23), speed: 2.4 }); shake(x, 0.03); flash(x, 0.3, 0.04, 0.1); flash(x, 0.62, 0.04, 0.1); needV(x, KV, 'voz'); return s; });
  // 66.87 "E eu não respondi." — his face: eyes squeezed, lips zipped
  at(66.87, 'naorespondi2', x => { const s = hugBed(x, { clock: '03:10' }); N.setFace({ eyes: 'squeeze', mouth: 'zip', sweat: 1 }); N.head.rotation.z += 0.025 * Math.sin(x.t * 36); hisFace(x, 0.8, 36); needH(x, N); return s; });
  // 68.25 "Só fiquei ali," — wide from above: the two of them in the big bed, still; slow push down
  at(68.25, 'fiquei', x => { const s = hugBed(x, { clock: '03:40' }); N.setFace({ eyes: 'wide', mouth: 'flat' }); camPath(x, V(-0.6, 12.6, -1.2), V(-0.6, 11.4, -2.6), V(-0.8, 2.6, -6.6), V(-0.8, 2.6, -7.4), 46); needH(x, N); needH(x, FAKE); return s; });
  // 69.38 "abraçado com a minha mãe," — 3/4 of the hug, her arm across him
  at(69.38, 'abracado', x => { const s = hugBed(x, { clock: '03:41' }); N.setFace({ eyes: 'tired', mouth: 'flat' }); camPath(x, V(-1.1, 9.8, -3.2), V(-1.2, 9.4, -4.0), V(-1.1, 2.8, -8.1), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
  // 70.87 "contando os minutos." — the clock ticks minute by minute
  at(70.87, 'contando', x => { const m = 4 * 60 + 12 + Math.floor(x.L / 0.4); return clockShot(x, String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), { blink: 1, d0: 3.8, d1: 3.4 }); });
  // 72.07 "Mas umas coisas me incomodaram." — his eyes narrow, a "?" pops above him
  at(72.07, 'mas', x => { const s = hugBed(x, { clock: '04:15' }); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.4, look: [-0.5, 0] }); N.head.rotation.y -= 0.2 * sm(seg(x.L, 0.3, 0.8)); qq(x, s, N, 0.35, 1.2); hisFace(x, 0.2, 40); needH(x, N); return s; });
  // 73.95 "A mão dela" — close on her hand on his chest
  const handClose = (x, d) => { const p = palm(FAKE, 'L'); camPath(x, p.clone().add(V(2.4 - d, 2.8 - d, 2.6 - d)), p.clone().add(V(1.9 - d, 2.3 - d, 2.1 - d)), p, p, 40); x.focus = 3.2; needV(x, p, 'mao'); return p; };
  at(73.95, 'mao', x => { const s = hugBed(x, { clock: '04:30' }); N.setFace({ eyes: 'wide', mouth: 'flat' }); N.noFrame = true; handClose(x, 0); x.lensOk = new Set(['quarto']); return s; });
  // 74.72 "estava gelada." — frost crystals grow from her fingers over his pajama; cold tint
  at(74.72, 'gelada', x => { const s = hugBed(x, { clock: '04:30' }); N.setFace({ eyes: 'wide', mouth: 'o' }); N.noFrame = true; const p = handClose(x, 0.4); x.lensOk = new Set(['quarto']); const f = P.frost; s.add(f); f.position.copy(p).add(V(0, 0.15, 0)); f.set(x.t, eo(seg(x.L, 0.05, 0.6))); f.scale.setScalar(1.4); cool(1.3); return s; });
  // 75.69 "Quando nosso cachorro latiu," — the dog on his cushion barks at the bed
  const DOGP = () => QR.dog.clone().setY(0.42); const DOGRY = Math.atan2(-1.3 - QR.dog.x, -5.4 - QR.dog.z);
  at(75.69, 'cachorro', x => { const s = QTO; room({ clock: '04:41', lamp: 3, moon: 3.0 }); nightLook(0.6); const b = Math.max(0, Math.sin(x.L * 2 * Math.PI * 2.2)) ** 2; const D = dogAt(x, s, DOGP(), DOGRY, { pitch: -0.25 * b, jaw: b, ear: 0.6 + 0.4 * b, tail: 0.6 * Math.sin(x.t * 9), breathe: Math.sin(x.t * 3) });
    const hp = D.headW(); const f = V(Math.sin(DOGRY), 0, Math.cos(DOGRY)), sd = V(f.z, 0, -f.x); camPath(x, hp.clone().add(f.clone().multiplyScalar(3.6)).add(sd.clone().multiplyScalar(2.0)).setY(2.6), hp.clone().add(f.clone().multiplyScalar(3.0)).add(sd.clone().multiplyScalar(1.6)).setY(2.4), hp, hp, 42); needV(x, hp, 'cachorro'); return s; });
  // 77.21 "ela não lembrou" — her blank smiling face, a "..." bubble above her
  at(77.21, 'naolembrou', x => { const s = hugBed(x, { clock: '04:42', smile: 0.1 }); dots(x, s, FAKE, 0.2, 1.2); herFace(x, 0.6, 40); needH(x, FAKE); return s; });
  // 78.20 "o nome dele." — extreme close on the dog's gold tag: PIPOCA
  at(78.20, 'nome', x => { const s = QTO; room({ clock: '04:42', lamp: 3 }); nightLook(0.6); const D = dogAt(x, s, DOGP(), DOGRY, { pitch: 0.1, ear: 0.4, breathe: Math.sin(x.t * 3) }); D.root.updateMatrixWorld(true); const tp = D.tag.getWorldPosition(V(0, 0, 0)); const f = V(Math.sin(DOGRY), 0.25, Math.cos(DOGRY)).normalize();
    camPath(x, tp.clone().add(f.clone().multiplyScalar(1.5)).add(V(0, 0.15, 0)), tp.clone().add(f.clone().multiplyScalar(1.0)).add(V(0, 0.08, 0)), tp, tp, 34); x.focus = camera.position.distanceTo(tp); x.lensOk = new Set(['bicho-dog', 'cachorro', 'quarto']); x.noBg = true; const L_ = P.lamp; s.add(L_); L_.position.copy(tp).add(f.clone().multiplyScalar(1.4)).add(V(0.4, 0.6, 0)); L_.intensity = 5; L_.distance = 4; needV(x, tp, 'plaquinha'); return s; });
  // 78.83 "E toda vez que eu olhava para ela," — he slowly turns his head toward her, twice
  at(78.83, 'tododia', x => { const s = hugBed(x, { clock: '05:02' }); const k = Math.max(sm(seg(x.L, 0.1, 0.5)) * (1 - sm(seg(x.L, 0.8, 1.1))), sm(seg(x.L, 1.4, 1.8))); N.head.rotation.y -= 0.45 * k; N.setFace({ eyes: 'wide', mouth: 'flat', look: [-0.8 * k, 0] }); camPath(x, V(-1.3, 10.0, -3.0), V(-1.2, 9.5, -3.8), V(-1.1, 2.8, -8.1), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
  // 81.07 "ela estava de olhos abertos." — push-in on her open, unblinking eyes
  at(81.07, 'olhosabertos', x => { const s = hugBed(x, { clock: '05:20', smile: 0.2, fo: { eyes: 'wide' } }); N.head.rotation.y -= 0.45; herFace(x, 1.2 * x.u, 36); needH(x, FAKE); return s; });
  // 82.87 "Olhando para mim," — his point of view: her face right in front of him
  at(82.87, 'olhando', x => { const s = hugBed(x, { clock: '05:21', smile: 0.35 }); N.head.rotation.y -= 0.45; N.root.updateMatrixWorld(true); const ey = N.head.localToWorld(V(0, 0.75, 0.75)); FAKE.root.updateMatrixWorld(true); const fp = headP(FAKE, -0.3);
    camPath(x, ey.clone().add(V(0.3, 1.4, 0.4)), ey.clone().lerp(fp, 0.08).add(V(0.3, 1.2, 0.3)), fp, fp, 44); x.focus = 2; N.noFrame = true; needH(x, FAKE); x.lensOk = new Set(['narrador', 'quarto']); return s; });
  // 84.11 "sorrindo." — the smile grows wide; quick punch-in
  at(84.11, 'sorrindo', x => { const s = hugBed(x, { clock: '05:22', smile: 0.4 + 0.6 * sm(seg(x.L, 0, 0.3)) }); N.head.rotation.y -= 0.45; herFace(x, 1.5, 34); camera.fov *= 1 - 0.18 * eo(seg(x.L, 0, 0.25)); needH(x, FAKE); return s; });
  // 84.64 "Eu achei que era medo." — his face, sweating, trying to convince himself
  at(84.64, 'achei', x => { const s = hugBed(x, { clock: '05:23' }); N.setFace({ eyes: 'sad', mouth: 'wavy', sweat: 1, look: [-0.4, 0] }); N.head.rotation.y -= 0.25; nod(N, x.t, sm(seg(x.L, 0.6, 1.0)) * 0.6, 1.2); hisFace(x, 0.6, 38); needH(x, N); return s; });
