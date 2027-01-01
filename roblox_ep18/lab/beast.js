import * as THREE from 'three'; import { bakeStatic } from '/src/beasts.js';
const q = new URLSearchParams(location.search); const W = +q.get('w'), H = +q.get('h');
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(W, H); r.outputColorSpace = THREE.SRGBColorSpace; document.body.appendChild(r.domElement); r.setScissorTest(true);
const s = new THREE.Scene(); s.background = new THREE.Color('#ffffff'); s.add(new THREE.HemisphereLight('#ffffff', '#806040', 2.2)); const d = new THREE.DirectionalLight('#fff3e0', 1.5); d.position.set(3, 6, 5); s.add(d);
const parts = await bakeStatic('/assets/glb/' + q.get('m') + '.glb', { face: q.get('face') || '+z', H: 1 });
for (const p of parts) s.add(new THREE.Mesh(p.geo, p.mat));
const grid = new THREE.Group(); s.add(grid); const lm = new THREE.LineBasicMaterial({ color: '#ff0000' }), lm2 = new THREE.LineBasicMaterial({ color: '#ffaaaa' });
for (let i = -10; i <= 10; i++) { const k = i / 10; for (const [a, b] of [[[k, 0, 0], [k, 1.2, 0]], [[-1, k + 0.0, 0], [1, k, 0]]]) { const gg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]); const L1 = new THREE.Line(gg, i % 5 ? lm2 : lm); grid.add(L1); } }
window.APP = { ready: true };
window.VIEW = () => { const views = [['side', [6, 0.5, 0], [0, Math.PI / 2, 0]], ['front', [0, 0.5, 6], [0, 0, 0]], ['top', [0, 6, 0.001], [-Math.PI / 2, 0, 0]]]; const cw = W, ch = H / 3;
  views.forEach(([n, p, gr], i) => { const z = +q.get('zoom') || 1; const cam = new THREE.OrthographicCamera(-0.75 / z * cw / ch, 0.75 / z * cw / ch, 0.75 / z, -0.75 / z, 0.1, 50); cam.position.set(...p); cam.position.x += +(q.get('ox') || 0) * (n !== 'side'); cam.position.y += +(q.get('oy') || 0) * (n !== 'top'); cam.position.z += +(q.get('oz') || 0) * (n === 'side'); if (n === 'top') cam.position.z += +(q.get('oz') || 0); cam.lookAt(p[0] ? 0 : cam.position.x, n === 'top' ? 0 : cam.position.y, n === 'side' ? cam.position.z : 0); if (n === 'top') { cam.up.set(0, 0, -1); cam.lookAt(cam.position.x, 0, cam.position.z); } grid.rotation.set(...gr);
    const y = H - (i + 1) * ch; r.setViewport(0, y, cw, ch); r.setScissor(0, y, cw, ch); r.render(s, cam); }); };
