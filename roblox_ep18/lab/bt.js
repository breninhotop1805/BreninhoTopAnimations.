// beast test sheet: ?b=hen&poses=<json array of pose objs>&views=<json [[yaw,pitch,dist,lookY]]>
import * as THREE from 'three'; import * as BE from '/src/beasts.js';
const q = new URLSearchParams(location.search); const W = +q.get('w'), H = +q.get('h');
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(W, H); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.9; r.shadowMap.enabled = true; document.body.appendChild(r.domElement); r.setScissorTest(true);
const s = new THREE.Scene(); s.background = new THREE.Color('#8ec4f0'); s.add(new THREE.HemisphereLight('#dff0ff', '#7a6a50', 1.4)); const d = new THREE.DirectionalLight('#fff0d8', 2.6); d.position.set(6, 12, 8); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.bias = -0.0004; d.shadow.normalBias = 0.02; const sc = d.shadow.camera; sc.left = sc.bottom = -20; sc.right = sc.top = 20; s.add(d);
const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#7aa860' })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; s.add(gr);
const A = await BE['build' + q.get('b')](...(q.get('args') ? JSON.parse(q.get('args')) : []));
s.add(A.root); window.A = A; window.THREE = THREE; window.APP = { ready: true };
window.VIEW = () => { const poses = JSON.parse(q.get('poses') || '[{}]'), views = JSON.parse(q.get('views') || '[[0,0.1,1,0.5]]'); const nc = views.length, nr = poses.length; const cw = W / nc, ch = H / nr;
  poses.forEach((p, i) => { A.pose(p); A.root.updateMatrixWorld(true); views.forEach(([yaw, pit, dist, ly, lz = 0, lx = 0], j) => { const cam = new THREE.PerspectiveCamera(35, cw / ch, 0.05, 500); const L = new THREE.Vector3(lx * A.H, ly * A.H, lz * A.H); const D = dist * A.H * 2.4;
      cam.position.set(L.x + Math.sin(yaw) * Math.cos(pit) * D, L.y + Math.sin(pit) * D, L.z + Math.cos(yaw) * Math.cos(pit) * D); cam.lookAt(L); const x = j * cw, y = H - (i + 1) * ch; r.setViewport(x, y, cw, ch); r.setScissor(x, y, cw, ch); r.render(s, cam); }); }); };
