import * as THREE from 'three'; import { loadGLB } from '/src/glb18.js';
const q = new URLSearchParams(location.search); const W = +q.get('w'), H = +q.get('h');
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(W, H); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; document.body.appendChild(r.domElement); r.setScissorTest(true);
const s = new THREE.Scene(); s.background = new THREE.Color('#5a8fd0'); s.add(new THREE.HemisphereLight('#ffffff', '#806040', 1.6)); const d = new THREE.DirectionalLight('#fff3e0', 2.2); d.position.set(3, 6, 5); s.add(d);
const g = await loadGLB('/assets/glb/' + q.get('m') + '.glb'); const o = g.scene; s.add(o);
let mix = null; if (g.animations.length && !q.get('rest')) { mix = new THREE.AnimationMixer(o); const a = g.animations.find(a => a.name.includes(q.get('a') || '@@')) || g.animations[0]; mix.clipAction(a).play(); window.CLIPS = g.animations.map(a => a.name); }
const fit = () => { o.updateMatrixWorld(true); const b = new THREE.Box3(); if (q.get('bones')) { o.traverse(x => { if (x.isBone) b.expandByPoint(x.getWorldPosition(new THREE.Vector3())); }); } else b.setFromObject(o, true); return b; };
window.APP = { ready: true };
window.VIEW = (t) => { if (mix) mix.setTime(t); const b = fit(); const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); const R = Math.max(z.x, z.y, z.z);
  console.log('LOG box', JSON.stringify([b.min.toArray().map(v => +v.toFixed(2)), b.max.toArray().map(v => +v.toFixed(2))]));
  const views = [[0, 0.15], [Math.PI / 4, 0.2], [Math.PI / 2, 0.1], [Math.PI, 0.15], [-Math.PI / 2, 0.1], [0.3, 1.2]]; const cw = W / 2, ch = H / 3;
  views.forEach(([yaw, el], i) => { const cam = new THREE.PerspectiveCamera(35, cw / ch, R / 100, R * 20); const dist = R * 1.7; cam.position.set(c.x + Math.sin(yaw) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(yaw) * Math.cos(el) * dist); cam.lookAt(c);
    const x = (i % 2) * cw, y = H - (Math.floor(i / 2) + 1) * ch; r.setViewport(x, y, cw, ch); r.setScissor(x, y, cw, ch); r.render(s, cam); }); };
let FB = null; window.VIEW1 = (t, yaw = +(q.get('yaw') || 0.8)) => { if (q.get('fix') && !FB) { if (mix) mix.setTime(+q.get('fix')); FB = fit(); } if (mix) mix.setTime(t); const b = FB || fit(); const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); const R = Math.max(z.x, z.y, z.z);
  const cam = new THREE.PerspectiveCamera(35, W / H, R / 100, R * 20); const dist = R * 2.0; cam.position.set(c.x + Math.sin(yaw) * dist, c.y + 0.25 * dist, c.z + Math.cos(yaw) * dist); cam.lookAt(c); r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H); r.render(s, cam); };
window.POSE = (t0, t1, st, names) => { const B = []; o.traverse(x => { if (x.isBone && names.some(n => x.name.includes(n))) B.push(x); }); const out = [];
  for (let t = t0; t <= t1; t += st) { mix.setTime(t); o.updateMatrixWorld(true); out.push([+t.toFixed(2), ...B.map(b => b.getWorldPosition(new THREE.Vector3()).toArray().map(v => Math.round(v)))]); } return { names: B.map(b => b.name), out }; };
window.INFO = () => { o.updateMatrixWorld(true); const res = []; o.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; const v = new THREE.Vector3(); let top = null, b = new THREE.Box3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); b.expandByPoint(v); if (!top || v.y > top.y) top = v.clone(); }
  res.push({ name: m.name, box: [b.min.toArray().map(x => +x.toFixed(3)), b.max.toArray().map(x => +x.toFixed(3))], top: top.toArray().map(x => +x.toFixed(3)) }); }); return res; };
