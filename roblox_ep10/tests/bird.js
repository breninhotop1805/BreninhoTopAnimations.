const base = `const s = new THREE.Scene(); s.background = new THREE.Color('#7ec0f0'); s.add(new THREE.HemisphereLight('#ffffff','#8a7a6a',1.2)); const k = new THREE.DirectionalLight('#fff1dc', 2.6); k.position.set(3,6,4); k.castShadow=true; s.add(k);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(20,20), new THREE.MeshStandardMaterial({color:'#c89a6a'})); fl.rotation.x=-Math.PI/2; fl.position.y=-0.6; fl.receiveShadow=true; s.add(fl);`;
const one = (k, a, cp, look = [0, 0.1, 0]) => base + `const tex = ORI.paperTex({margin:true, seed:5}); const b = ORI.foldBird(tex); b.set(${k}, ${a}); s.add(b); cam.position.set(${cp}); cam.lookAt(${look}); return s;`;
export default [
  ['3/4 asas', one(1, 0.2, [2.0, 1.2, 2.6])],
  ['perfil', one(1, 0.2, [3.2, 0.4, 0])],
  ['frente', one(1, 0.2, [0, 0.4, 2.4])],
  ['asas em cima', one(1, 0.9, [1.6, 0.7, 1.6])],
  ['asas embaixo', one(1, -0.45, [1.6, 0.7, 1.6])],
  ['de cima', one(1, 0.2, [0.2, 2.6, 0.6])],
  ['folha k=0', one(0, 0.2, [0.4, 1.6, 1.2], [0, -0.1, 0])],
  ['dobrando 0.35', one(0.35, 0.2, [0.9, 1.4, 1.5])],
  ['dobrando 0.7', one(0.7, 0.2, [0.9, 1.2, 1.5])],
  ['rosa', base + `const b = ORI.foldBird(ORI.paperTex({paper:'#ffb0d0', lineCol:'rgba(255,255,255,0.6)', ink:'rgba(200,40,110,0.7)', heart:'#ff4a8a'})); b.set(1,0.3); s.add(b); cam.position.set(1.4,0.9,1.8); cam.lookAt(0,0.1,0); return s;`],
  ['bando 60', base + `const f = new ORI.Flock(80, ORI.paperTex({margin:true}), {scale:0.5}); s.add(f.g); f.begin(); for (let i=0;i<60;i++){ const L=i%3, n=20, a=(i/20)*Math.PI*2 + L*0.3; const R=2.2+L*0.9; const p=V(Math.cos(a)*R, 1+L*0.7, Math.sin(a)*R); const v=V(-Math.sin(a),0.05,Math.cos(a)); f.add(p, v, {a: ORI.flapA(i*0.13, i*0.37), bank: 0.35}); } f.end(); cam.position.set(0,6,9); cam.lookAt(0,1,0); return s;`],
  ['pena', base + `const p = ORI.paperFeather(); p.scale.setScalar(1.5); s.add(p); cam.position.set(0.6,1.4,1.4); cam.lookAt(0,0,0.5); return s;`],
];
