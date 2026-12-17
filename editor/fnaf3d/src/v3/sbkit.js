// Video 7 (Security Breach) — kit de efeitos: canhoes de luz volumetricos, confete com fisica simples, fumaca/poeira,
// faiscas, elevador do palco e IK de braco em coordenadas de mundo. Tudo deterministico no tempo (render por quadro).
import * as THREE from 'three';
import { clamp, hash } from '../core.js';
import { limbIK, toLocal } from './cam5.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const nc = o => { o.userData.noCheck = true; o.frustumCulled = false; o.traverse && o.traverse(k => { k.userData.noCheck = true; k.frustumCulled = false; }); return o; };

// textura de bolinha suave (particulas)
let _soft = null;
export function softTex() {
  if (_soft) return _soft;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); _soft = new THREE.CanvasTexture(cv); return _soft;
}

// canhao de luz: cone aditivo com fresnel e queda no comprimento (o "feixe" visivel na fumaca)
export function cone(scene, col = 0xffffff, len = 9, rad = 1.6) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uCol: { value: new THREE.Color(col) }, uI: { value: 0 } },
    vertexShader: 'varying float vV; varying vec3 vN; varying vec3 vP; void main(){ vV = uv.y; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); vP = mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uCol; uniform float uI; varying float vV; varying vec3 vN; varying vec3 vP; void main(){ float e = abs(dot(normalize(vN), normalize(-vP))); gl_FragColor = vec4(uCol * uI * pow(e, 2.2) * pow(vV, 1.6), 1.); }' });
  const geo = new THREE.CylinderGeometry(0.06, rad, len, 48, 1, true).translate(0, -len / 2, 0).rotateX(-Math.PI / 2);   // ponta na origem, abre em +z (lookAt aponta +z)
  const m = nc(new THREE.Mesh(geo, mat)); m.visible = false; scene.add(m);
  return { mesh: m, mat, set(p, tg, I, c) { m.position.copy(p); m.lookAt(tg); mat.uniforms.uI.value = I; if (c !== undefined) mat.uniforms.uCol.value.set(c); m.visible = I > 0.002; }, off() { m.visible = false; } };
}

// confete: N papeizinhos que caem girando (cor por instancia); t0 = disparo; area = caixa de origem
export function confetti(scene, N = 320) {
  const geo = new THREE.PlaneGeometry(0.05, 0.03);
  const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.4, metalness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.0 });
  const im = nc(new THREE.InstancedMesh(geo, mat, N)); im.visible = false; scene.add(im);
  const cols = [0xff3fa4, 0x34e3ff, 0xffe14a, 0x9a5bff, 0x4dff8a, 0xffffff];
  for (let i = 0; i < N; i++) im.setColorAt(i, new THREE.Color(cols[i % cols.length]));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V(1, 1, 1);
  return { mesh: im, off() { im.visible = false; },
    set(t, t0, c, w = 6, h = 5, glow = 0.25) {
      im.visible = t > t0; if (!im.visible) return; const dt = t - t0; mat.emissiveIntensity = glow;
      for (let i = 0; i < N; i++) {
        const r1 = hash(i * 3.1), r2 = hash(i * 7.7 + 1), r3 = hash(i * 1.9 + 5), r4 = hash(i * 9.3 + 2);
        const d = Math.max(0, dt - r4 * 1.2);                                   // cada um sai num instante
        const vy = 2.2 + 2.0 * r3, g = 6.0, term = 0.55 + 0.25 * r1;            // sobe e cai com arrasto (velocidade terminal)
        const up = Math.min(d, vy / g); let y = vy * up - 0.5 * g * up * up; if (d > up) y -= term * (d - up);
        const sway = 0.25 * Math.sin(d * (2 + 3 * r2) + i);
        const p = V(c.x + (r1 - 0.5) * w + sway + (r2 - 0.5) * 0.8 * d, c.y + h * r4 * 0.3 + y, c.z + (r2 - 0.5) * w * 0.6 + 0.3 * Math.cos(d * 2.3 + i));
        e.set(d * (3 + 5 * r1) + i, d * (4 + 4 * r2), d * (2 + 6 * r3)); q.setFromEuler(e);
        s.setScalar(d > 0 && y > -h * 1.2 ? 1 : 0); M.compose(p, q, s); im.setMatrixAt(i, M);
      }
      im.instanceMatrix.needsUpdate = true;
    } };
}

// fumaca / poeira: sprites suaves que sobem/espalham; col, opacidade, aditivo opcional
export function puffs(scene, N = 60, col = 0xb8a8d8, additive = false) {
  const mat = new THREE.SpriteMaterial({ map: softTex(), color: col, transparent: true, depthWrite: false, opacity: 0.5, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: true });
  const S = []; for (let i = 0; i < N; i++) { const s = nc(new THREE.Sprite(mat.clone())); s.visible = false; scene.add(s); S.push(s); }
  return { off() { S.forEach(s => (s.visible = false)); },
    // modo 'rise' (fumaca do elevador) ou 'burst' (poeira de queda); c = centro; r = raio; t0 = inicio
    set(t, t0, c, { r = 2, rise = 1.0, size = 1.6, op = 0.35, life = 3.2, mode = 'rise', dir = V(0, 0, 0) } = {}) {
      S.forEach((s, i) => {
        const r1 = hash(i * 2.3 + 0.1), r2 = hash(i * 5.1 + 0.7), r3 = hash(i * 8.9 + 0.3);
        let age; if (mode === 'rise') age = ((t - t0) + r1 * life) % life; else age = (t - t0) - r1 * 0.25;
        if (t < t0 || age < 0 || age > life) { s.visible = false; return; }
        const u = age / life; const a = r2 * Math.PI * 2;
        const rr = mode === 'rise' ? r * (0.3 + 0.7 * r3) * (0.6 + 0.6 * u) : r * (0.2 + 1.0 * (1 - Math.exp(-3 * u))) * (0.4 + 0.6 * r3);
        s.position.set(c.x + Math.cos(a) * rr + dir.x * u, c.y + (mode === 'rise' ? rise * u * (0.6 + 0.8 * r1) : rise * (1 - Math.exp(-2.5 * u)) * r1) + dir.y * u, c.z + Math.sin(a) * rr + dir.z * u);
        const sz = size * (0.5 + 0.8 * r2) * (0.6 + 0.8 * u); s.scale.set(sz, sz, 1);
        s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.8; s.material.rotation = r3 * 6 + u * (r1 - 0.5); s.visible = true;
      });
    } };
}

// faiscas: riscos brilhantes que saem de 'o' em leque (dir) e caem
export function sparks(scene, N = 90, col = 0xffc46a) {
  const geo = new THREE.BoxGeometry(0.012, 0.012, 0.16).translate(0, 0, -0.08);
  const mat = new THREE.MeshBasicMaterial({ color: col, toneMapped: false, fog: false }); mat.color.multiplyScalar(6);
  const im = nc(new THREE.InstancedMesh(geo, mat, N)); im.visible = false; scene.add(im);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V();
  return { off() { im.visible = false; },
    set(t, t0, o, dir = V(0, 0, 1), spread = 1.2, speed = 5) {
      const dt = t - t0; im.visible = dt > 0 && dt < 1.4; if (!im.visible) return;
      for (let i = 0; i < N; i++) {
        const r1 = hash(i * 4.4 + 9), r2 = hash(i * 6.6 + 3), r3 = hash(i * 2.2 + 7);
        const d = V((r1 - 0.5) * spread, (r2 - 0.3) * spread, (r3 - 0.5) * spread).add(dir.clone().normalize()).normalize();
        const v = d.multiplyScalar(speed * (0.4 + 0.8 * r2)); const life = 0.35 + 0.7 * r3; const a = Math.min(dt, life);
        const p = o.clone().addScaledVector(v, a); p.y -= 4.9 * a * a;
        const vel = v.clone(); vel.y -= 9.8 * a; q.setFromUnitVectors(V(0, 0, -1), vel.clone().normalize());
        const k = dt < life ? 1 - dt / life : 0; sc.set(1, 1, 0.4 + 1.6 * k); M.compose(p, q, k > 0 ? sc : sc.set(0, 0, 0)); im.setMatrixAt(i, M);
      }
      im.instanceMatrix.needsUpdate = true;
    } };
}

// elevador do palco: disco com aro de luz (o topo fica em 'top')
export function liftDisk(scene, r = 2.8) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 3.0, 64).translate(0, -1.5, 0), new THREE.MeshStandardMaterial({ color: 0x1a1020, roughness: 0.25, metalness: 0.6 }));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.97, 0.02, 64).translate(0, 0.01, 0), new THREE.MeshStandardMaterial({ color: 0x2a1530, roughness: 0.18, metalness: 0.4 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.985, 0.03, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff4fd8).multiplyScalar(3), toneMapped: false }));
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(r * 0.6, 0.02, 8, 96).rotateX(Math.PI / 2).translate(0, 0.012, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3fd8ff).multiplyScalar(2.5), toneMapped: false }));
  g.add(body, top, ring, ring2); nc(g); g.visible = false; scene.add(g);
  return { g, set(c, y) { g.position.set(c.x, y, c.z); g.visible = true; }, off() { g.visible = false; } };
}

// altura do piso do mapa em (x,z) por raio vertical (de cima pra baixo, a partir de y0)
export function floorAt(map, x, z, y0 = 8) {
  const R = new THREE.Raycaster(V(x, y0, z), V(0, -1, 0), 0, 40); const h = R.intersectObject(map, true)[0]; return h ? h.point.y : 0;
}

// lanterna: corpo (cilindro escuro + lente acesa) que segue a mao; o facho (cone) e a luz ficam a cargo do plano
export function flashlight(scene) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.22, 16).rotateX(Math.PI / 2).translate(0, 0, -0.06), new THREE.MeshStandardMaterial({ color: 0x1c1d22, roughness: 0.5, metalness: 0.7 }));
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.06, 16).rotateX(Math.PI / 2).translate(0, 0, 0.07), new THREE.MeshStandardMaterial({ color: 0x2a2b30, roughness: 0.4, metalness: 0.8 }));
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.036, 20).translate(0, 0, 0.101), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4dc).multiplyScalar(4), toneMapped: false }));
  g.add(body, head, lens); nc(g); g.visible = false; scene.add(g);
  return { g, lens, off() { g.visible = false; },
    set(p, dir, on = 1) { g.position.copy(p); g.lookAt(p.clone().add(dir)); g.visible = true; lens.material.color.set(0xfff4dc).multiplyScalar(0.2 + 3.8 * on); },
    tip() { return g.localToWorld(V(0, 0, 0.11)); } };
}

// escombros: pedacos de concreto, placas de forro e vigas tortas; lista de [tipo, pos, rot(euler), escala]
export function rubble(scene, items, seed = 1) {
  const g = new THREE.Group();
  const conc = new THREE.MeshStandardMaterial({ color: 0x141311, roughness: 1, metalness: 0.0, flatShading: true });
  const conc2 = new THREE.MeshStandardMaterial({ color: 0x0d0c0b, roughness: 1, metalness: 0.0, flatShading: true });
  const tile = new THREE.MeshStandardMaterial({ color: 0x1e1d1a, roughness: 0.9 });
  const jag = (geo, sd) => { const p = geo.attributes.position, m = new Map();   // pedra irregular (vertices deslocados, costuras mantidas)
    for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); if (!m.has(k)) m.set(k, 0.72 + 0.5 * hash(m.size * 3.7 + sd)); const f = m.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.8, p.getZ(i) * f); }
    geo.computeVertexNormals(); return geo; };
  const metal = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.55, metalness: 0.8 });
  const G = { rock: jag(new THREE.IcosahedronGeometry(0.5, 1), 1.3), rock2: jag(new THREE.DodecahedronGeometry(0.5, 1), 7.9), slab: new THREE.BoxGeometry(1, 0.08, 1), tile: new THREE.BoxGeometry(0.6, 0.025, 0.6), beam: new THREE.BoxGeometry(0.12, 0.2, 2.4), pipe: new THREE.CylinderGeometry(0.05, 0.05, 2, 10) };
  items.forEach(([k, p, r, sc], i) => {
    const m = new THREE.Mesh(G[k], k === 'tile' ? tile : k === 'beam' || k === 'pipe' ? metal : (hash(i * 3.3 + seed) > 0.5 ? conc : conc2));
    m.position.copy(p); m.rotation.set(r[0], r[1], r[2]); if (typeof sc === 'number') m.scale.setScalar(sc); else m.scale.set(sc[0], sc[1], sc[2]); g.add(m);
  });
  g.traverse(o => { o.userData.noCheck = true; }); g.visible = false; scene.add(g);
  return { g, on(v = true) { g.visible = v; } };
}
// gera uma pilha: n pedras ao redor de c (no chao y), raio r
export function pile(c, n, r, seed = 1, big = 0.5) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = hash(i * 1.7 + seed) * 6.283, d = r * Math.sqrt(hash(i * 2.9 + seed * 3)), s = big * (0.25 + 0.75 * hash(i * 5.3 + seed)) * (1 - 0.5 * d / r);
    const k = hash(i * 7.1 + seed) > 0.75 ? 'tile' : hash(i * 4.1 + seed) > 0.5 ? 'rock' : 'rock2';
    const sc = k === 'tile' ? 1 + hash(i) : [s, s * (0.5 + 0.4 * hash(i * 9.9)), s * (0.8 + 0.4 * hash(i * 3.7))];
    out.push([k, V(c.x + Math.cos(a) * d, c.y + (k === 'tile' ? 0.02 + 0.06 * hash(i * 2.2) : s * 0.18), c.z + Math.sin(a) * d), [hash(i * 8.1) * 0.6 - 0.3, hash(i * 6.1) * 6.28, hash(i * 1.3) * 0.6 - 0.3], sc]);
  }
  return out;
}

// braco por IK com alvo em MUNDO (pole no espaco do personagem)
export function armTo(c, s, w, pole) {
  const ua = c.has('bip_upperarm_' + s) ? 'bip_upperarm_' + s : 'bip_upperArm_' + s, la = c.has('bip_lowerarm_' + s) ? 'bip_lowerarm_' + s : 'bip_lowerArm_' + s;
  limbIK(c, ua, la, 'bip_hand_' + s, toLocal(c, w), pole || V(s === 'L' ? 0.5 : -0.5, -0.6, -0.6).normalize());
}
// mistura de dois alvos de braco (por peso)
export const lerpV = (a, b, u) => a.clone().lerp(b, clamp(u));
export { V, nc };
