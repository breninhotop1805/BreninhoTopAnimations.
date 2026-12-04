// Ambientacao viva: poeira suspensa (brilha dentro do cone da luz principal) + feixe volumetrico do spot principal
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const fr = x => x - Math.floor(x);
export function makeAtmos(scene) {
  const N = 1800, R = 2.6;
  const seed = new Float32Array(N * 4); for (let i = 0; i < N; i++) { seed[i * 4] = fr(Math.sin(i * 12.9898) * 43758.5); seed[i * 4 + 1] = fr(Math.sin(i * 78.233) * 12345.6); seed[i * 4 + 2] = fr(Math.sin(i * 39.425) * 24634.6); seed[i * 4 + 3] = fr(Math.sin(i * 7.31) * 9731.1); }
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const mat = new THREE.PointsMaterial({ size: 0.014, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const dust = new THREE.Points(geo, mat); dust.frustumCulled = false; dust.userData.noCheck = true; scene.add(dust);
  // feixe: cone aberto, alfa cai com a distancia e nas bordas
  const shMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uCol: { value: new THREE.Color() }, uI: { value: 0 } },
    vertexShader: `varying float vV; varying vec3 vN; varying vec3 vP; void main(){ vV = uv.y; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uI; varying float vV; varying vec3 vN; varying vec3 vP; void main(){ float edge = abs(dot(normalize(vN), normalize(-vP))); float a = uI * pow(edge, 2.2) * pow(vV, 1.6); gl_FragColor = vec4(uCol * a, 1.); }` });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 1, 1, 48, 1, true), shMat); shaft.userData.noCheck = true; shaft.frustumCulled = false; scene.add(shaft);
  const tmp = V(), dir = V(), toP = V();
  return {
    dust, shaft,
    update(t, tgt, key, o = {}) {
      const amt = o.dust ?? 1; dust.visible = amt > 0;
      const kOn = key.intensity > 0.01; const kp = key.position, kd = dir.copy(key.target.position).sub(kp).normalize(); const cosA = Math.cos(key.angle);
      const base = o.dustCol || [0.55, 0.6, 0.7];
      if (dust.visible) for (let i = 0; i < N; i++) {
        const s0 = seed[i * 4], s1 = seed[i * 4 + 1], s2 = seed[i * 4 + 2], s3 = seed[i * 4 + 3];
        // deriva lenta + queda, com volta (wrap) numa caixa centrada no alvo
        const x = tgt.x + (fr(s0 + 0.011 * t * (s3 - 0.5) + 0.02 * Math.sin(t * 0.4 + i)) - 0.5) * 2 * R;
        const y = tgt.y + (fr(s1 - 0.006 * t * (0.5 + s3)) - 0.5) * 2 * R * 0.7;
        const z = tgt.z + (fr(s2 + 0.009 * t * (s0 - 0.5) + 0.02 * Math.cos(t * 0.3 + i)) - 0.5) * 2 * R;
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        let b = 0.05 * amt;
        if (kOn) { toP.set(x, y, z).sub(kp); const d = toP.length(); const c = toP.dot(kd) / d; if (c > cosA) b += amt * Math.min(1.2, key.intensity / 25) * (0.25 + 0.75 * Math.min(1, (c - cosA) / (1 - cosA) * 3)) * (0.4 + 0.6 * s3) / (1 + 0.15 * d * d); }
        const tw = 0.7 + 0.3 * Math.sin(t * (2 + 3 * s1) + i);
        col[i * 3] = base[0] * b * tw; col[i * 3 + 1] = base[1] * b * tw; col[i * 3 + 2] = base[2] * b * tw;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
      const sI = (o.shaft ?? 1) * (kOn ? Math.min(1, key.intensity / 30) : 0); shaft.visible = sI > 0.001;
      if (shaft.visible) {
        const L = Math.min(key.distance || 8, kp.distanceTo(key.target.position) * 1.25); const r = Math.tan(key.angle) * L;
        shaft.scale.set(r, L, r); shaft.position.copy(kp).addScaledVector(kd, L / 2);
        shaft.quaternion.setFromUnitVectors(V(0, -1, 0), kd); shMat.uniforms.uCol.value.copy(key.color); shMat.uniforms.uI.value = 0.05 * sI;
      }
    },
  };
}
