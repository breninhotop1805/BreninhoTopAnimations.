// EP20 props: the VOICE (violet sound rings travelling through the house), the pillow, frost on a cold hand, the big alarm clock insert.
import * as THREE from 'three';
import { mat, canvasTex } from './kit.js';
import { alarmClock } from './props18.js';
const tag = g => g.traverse(o => { o.userData.dyn = true; o.userData.noOcc = true; o.userData.lensOk = true; });
// the voice: 4 rings expanding from the centre (phase by time) + a soft core glow + wisps. set(t, amt, o) — rings face +z of the group (lookAt the listener)
export function voiceRings(sparkTex) { const g = new THREE.Group(); g.name = 'voz'; const rings = [];
  for (let i = 0; i < 4; i++) { const m = new THREE.MeshBasicMaterial({ color: '#b060ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }); const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 72), m); r.userData.ph = i / 4; g.add(r); rings.push(r); }
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: '#c080ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.add(core);
  const wisps = []; for (let i = 0; i < 18; i++) { const w = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: i % 3 ? '#a070ff' : '#ff80e0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); w.userData.ph = (i * 0.618) % 1; w.userData.a = i * 2.4; g.add(w); wisps.push(w); }
  g.set = (t, amt = 1, o = {}) => { const R = o.r || 2.2, sp = o.speed || 0.7; for (const r of rings) { const ph = (r.userData.ph + t * sp) % 1; r.scale.setScalar(0.25 + R * ph); r.position.z = (o.travel || 0.6) * ph; r.material.opacity = amt * 0.85 * Math.sin(ph * Math.PI) * (1 - 0.4 * ph); r.material.color.set(o.col || '#b060ff'); }
    core.scale.setScalar((o.core ?? 1.2) * (0.9 + 0.1 * Math.sin(t * 11))); core.material.opacity = amt * 0.55; core.material.color.set(o.col || '#c080ff');
    for (const w of wisps) { const ph = (w.userData.ph + t * 0.45) % 1; const rr = R * 0.6 * ph; w.position.set(Math.cos(w.userData.a + t) * rr, Math.sin(w.userData.a * 1.3 + t) * rr * 0.7, 0.8 * ph); w.scale.setScalar(0.18 * (1 - ph * 0.5)); w.material.opacity = amt * 0.7 * Math.sin(ph * Math.PI); } };
  g.set(0, 0); tag(g); return g; }
// pillow (held over the head): soft, white with blue stripes
export function pillow() { const g = new THREE.Group(); g.name = 'travesseiro'; const t = canvasTex(256, 128, (q, w, h) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, w, h); q.fillStyle = '#7ab8f0'; for (let x = 8; x < w; x += 40) q.fillRect(x, 0, 12, h); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.scale.set(1.7, 0.45, 1.05); m.castShadow = m.receiveShadow = true; g.add(m); tag(g); return g; }
// frost: ice crystals + cold sparkles around a point; set(t, amt)
export function frost(sparkTex) { const g = new THREE.Group(); g.name = 'gelo'; const cm = new THREE.MeshStandardMaterial({ color: '#d8f4ff', emissive: '#6ad0ff', emissiveIntensity: 0.6, roughness: 0.15, transparent: true, opacity: 0.9 }); const cr = [];
  for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 + (i % 3) * 0.03, 0), cm); c.userData.a = i * 2.39; c.userData.r = 0.25 + ((i * 0.37) % 1) * 0.35; c.userData.y = ((i * 0.61) % 1) * 0.4 - 0.2; g.add(c); cr.push(c); }
  const sp = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: '#bfeaff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.userData.ph = (i * 0.618) % 1; s.userData.a = i * 2.4; g.add(s); sp.push(s); }
  g.set = (t, amt = 1) => { cm.opacity = 0.9 * amt; for (const c of cr) { const a = c.userData.a; c.position.set(Math.cos(a) * c.userData.r, c.userData.y, Math.sin(a) * c.userData.r); c.rotation.set(a, a * 2, 0); c.scale.setScalar(Math.max(0.01, amt)); }
    for (const s of sp) { const ph = (s.userData.ph + t * 0.5) % 1; s.position.set(Math.cos(s.userData.a) * 0.5 * ph, 0.6 * ph, Math.sin(s.userData.a) * 0.5 * ph); s.scale.setScalar(0.2); s.material.opacity = amt * Math.sin(ph * Math.PI); } };
  g.set(0, 0); tag(g); return g; }
// the alarm clock alone (insert copy, same model as the one on the nightstand)
export function bigClock() { const c = alarmClock(); tag(c); return c; }
