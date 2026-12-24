// EP20: the family DOG (GLB that he sent: realistic sitting dog, 165k verts, no skeleton).
// Procedural rig by vertex regions (CPU deform every frame): HEAD (tilt / turn / bark jerk), JAW (opens on a bark), TAIL (wag on the floor), CHEST (breathing), EARS (perk).
// Model space: faces +z, sitting, y -0.906..0.904 (bottom = floor). Root scaled so the sitting dog is ~2.6 tall (a medium dog next to a 5.2 person).
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const DOG_K = 1.45;
export async function loadDog(url = '/assets/glb/dog.glb') {
  const g = await new GLTFLoader().loadAsync(url); g.scene.updateMatrixWorld(true); const root = new THREE.Group(); root.name = 'cachorro'; const body = new THREE.Group(); root.add(body); body.position.y = 0.906 * DOG_K; body.scale.setScalar(DOG_K);
  const parts = []; g.scene.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'uv1', 'uv2', 'uv3'].includes(k)) geo.deleteAttribute(k);
    const m = o.material; m.emissiveIntensity = 0.0; m.emissiveMap = null; m.emissive?.set(0); m.side = THREE.FrontSide; m.roughness = 0.75; m.metalnessMap = null; m.metalness = 0; m.needsUpdate = true;
    const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; body.add(me);
    const P0 = geo.attributes.position.array.slice(), N0 = geo.attributes.normal.array.slice(); const n = P0.length / 3; const wH = new Float32Array(n), wJ = new Float32Array(n), wT = new Float32Array(n), wC = new Float32Array(n), wE = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2];
      wH[i] = ss(0.26, 0.52, y + 0.35 * Math.max(0, z - 0.35));
      const line = 0.585 + 0.06 * ss(0.95, 0.66, z); wJ[i] = ss(line + 0.015, line - 0.035, y) * ss(0.6, 0.7, z) * ss(0.2, 0.17, Math.abs(x));
      wT[i] = ss(-0.62, -0.8, z) * ss(-0.42, -0.6, y) * ss(-0.05, 0.08, x);
      wC[i] = ss(0.5, 0.1, y) * ss(-0.5, 0.2, y) * ss(-0.1, 0.25, z);
      wE[i] = ss(0.74, 0.84, y) * ss(0.16, 0.24, Math.abs(x)); }
    parts.push({ me, geo, P0, N0, wH, wJ, wT, wC, wE, n }); });
  // red collar + golden name tag (the dog's name: the fake mom forgets it)
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.032, 10, 40), new THREE.MeshStandardMaterial({ color: '#e8283a', roughness: 0.45 })); col.rotation.x = -1.1; col.scale.set(0.9, 1, 0.55); col.position.set(0, 0.40, 0.40); col.castShadow = true;
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 20), new THREE.MeshStandardMaterial({ color: '#f4c03a', metalness: 0.7, roughness: 0.3 })); tag.rotation.x = Math.PI / 2 - 0.25; tag.position.set(0, 0.25, 0.625); tag.castShadow = true;
  { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d'); q.fillStyle = '#f4c03a'; q.beginPath(); q.arc(128, 128, 128, 0, 7); q.fill(); q.strokeStyle = '#b8860b'; q.lineWidth = 10; q.beginPath(); q.arc(128, 128, 116, 0, 7); q.stroke();
    q.fillStyle = '#5a3a08'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = "900 62px Montserrat, sans-serif"; q.fillText('PIPOCA', 128, 132); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = -1; tx.offset.x = 1; tx.wrapT = THREE.RepeatWrapping; tx.repeat.y = -1; tx.offset.y = 1;
    const nm = new THREE.Mesh(new THREE.CircleGeometry(0.058, 32), new THREE.MeshStandardMaterial({ map: tx, metalness: 0.5, roughness: 0.35 })); nm.rotation.x = -Math.PI / 2; nm.rotation.z = Math.PI; nm.position.y = 0.0095; tag.add(nm); }
  const head = new THREE.Group(); body.add(head); head.add(col, tag); // collar rides with the neck (half head weight)
  const D = { root, body, parts, head, collar: col, tag, st: {} };
  const R = new THREE.Matrix4(), Rj = new THREE.Matrix4(), Rt = new THREE.Matrix4(), v = new THREE.Vector3(), nv = new THREE.Vector3(), e = new THREE.Euler(), q = new THREE.Quaternion(), qI = new THREE.Quaternion(), qq = new THREE.Quaternion();
  const PH = new THREE.Vector3(0, 0.34, 0.3), PJ = new THREE.Vector3(0, 0.6, 0.64), PT = new THREE.Vector3(0, -0.6, -0.72);
  // o: { pitch, yaw, roll (head), jaw (0..1), tail (rad, sweep), breathe (-1..1), ear (0..1 perk) }
  D.pose = (o = {}) => { const key = JSON.stringify(o); if (D._k === key) return; D._k = key; const pitch = o.pitch || 0, yaw = o.yaw || 0, roll = o.roll || 0, jaw = (o.jaw || 0) * 0.32, tail = o.tail || 0, br = o.breathe || 0, ear = o.ear || 0;
    q.setFromEuler(e.set(-pitch, yaw, roll, 'YXZ'));
    for (const p of parts) { const A = p.geo.attributes.position.array, Nn = p.geo.attributes.normal.array;
      for (let i = 0; i < p.n; i++) { const i3 = i * 3; v.set(p.P0[i3], p.P0[i3 + 1], p.P0[i3 + 2]); nv.set(p.N0[i3], p.N0[i3 + 1], p.N0[i3 + 2]);
        if (p.wC[i] > 0 && br) { const k = 1 + 0.025 * br * p.wC[i]; v.x *= k; v.z = 0.1 + (v.z - 0.1) * k; }
        if (p.wE[i] > 0 && ear) { v.y += 0.03 * ear * p.wE[i]; }
        if (p.wJ[i] > 0 && jaw) { qq.setFromAxisAngle(_X, jaw * p.wJ[i]); v.sub(PJ).applyQuaternion(qq).add(PJ); nv.applyQuaternion(qq); }
        if (p.wT[i] > 0 && tail) { qq.setFromAxisAngle(_Y, tail * p.wT[i]); v.sub(PT).applyQuaternion(qq).add(PT); nv.applyQuaternion(qq); }
        const w = p.wH[i]; if (w > 0 && (pitch || yaw || roll)) { qq.copy(qI).slerp(q, w); v.sub(PH).applyQuaternion(qq).add(PH); nv.applyQuaternion(qq); }
        A[i3] = v.x; A[i3 + 1] = v.y; A[i3 + 2] = v.z; Nn[i3] = nv.x; Nn[i3 + 1] = nv.y; Nn[i3 + 2] = nv.z; }
      p.geo.attributes.position.needsUpdate = true; p.geo.attributes.normal.needsUpdate = true; }
    qq.copy(qI).slerp(q, 0.45); head.position.copy(PH).negate().applyQuaternion(qq).add(PH); head.quaternion.copy(qq); };
  D.reset = () => D.pose({});
  // QA points (world): sampled vertices
  D.pts = (N = 400) => { root.updateMatrixWorld(true); const out = []; for (const p of parts) { const A = p.geo.attributes.position.array; const st = Math.max(1, Math.floor(p.n / (N / 3))); for (let i = 0; i < p.n; i += st) out.push(p.me.localToWorld(new THREE.Vector3(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]))); } return out; };
  D.headW = () => { root.updateMatrixWorld(true); return body.localToWorld(PH.clone().add(new THREE.Vector3(0, 0.35, 0.3))); };
  D.mouthW = () => { root.updateMatrixWorld(true); return body.localToWorld(new THREE.Vector3(0, 0.6, 0.85)); };
  return D; }
const _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0);
// debug: color by region
export function dogDebug(D) { for (const p of D.parts) { const c = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) { c[i * 3] = p.wH[i]; c[i * 3 + 1] = p.wJ[i] + p.wE[i]; c[i * 3 + 2] = p.wT[i] + p.wC[i] * 0.5; } p.geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); p.me.material = new THREE.MeshStandardMaterial({ vertexColors: true }); } }
