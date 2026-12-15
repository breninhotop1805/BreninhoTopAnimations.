// Video 5 — kit de exterior molhado: recorte de vao (shader), chao de asfalto com POCAS que refletem de verdade
// (Reflector com ondinhas de gota), chuva em volta da camera (gotas alongadas, sem chover dentro de predio),
// respingos no chao, raio (relampago com tremulacao).
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- recorte: descarta fragmentos dentro de uma caixa (vao da porta) e/ou atras de um plano ----------
export function makeCut() {
  const U = { uHMin: { value: V(1e9, 1e9, 1e9) }, uHMax: { value: V(-1e9, -1e9, -1e9) }, uCut: { value: new THREE.Vector4(0, 0, 0, 1e9) } };
  const apply = m => {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vCutW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vCutW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vCutW; uniform vec3 uHMin, uHMax; uniform vec4 uCut;\n' + sh.fragmentShader.replace('void main() {',
        'void main() {\n  if (all(greaterThan(vCutW, uHMin)) && all(lessThan(vCutW, uHMax))) discard;\n  if (dot(vCutW, uCut.xyz) + uCut.w < 0.0) discard;'); };
    m.customProgramCacheKey = () => 'cut' + (prev ? 'p' : ''); m.needsUpdate = true;
    // o checador de colisao usa isto: ponto descartado pelo recorte = superficie invisivel (nao conta)
    const pc = m.userData.cutTest; m.userData.cutTest = q => (pc && pc(q)) || (q.x > U.uHMin.value.x && q.y > U.uHMin.value.y && q.z > U.uHMin.value.z && q.x < U.uHMax.value.x && q.y < U.uHMax.value.y && q.z < U.uHMax.value.z) || (q.x * U.uCut.value.x + q.y * U.uCut.value.y + q.z * U.uCut.value.z + U.uCut.value.w < 0); };
  return { U, apply, hole(a, b) { U.uHMin.value.copy(a); U.uHMax.value.copy(b); }, plane(n, w) { U.uCut.value.set(n.x, n.y, n.z, w); } };
}

// ---------- texturas procedurais ----------
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(91);
function canvasTex(N, draw, rep = 1) { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); draw(g, N);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; }
export function asphaltTex(rep) {
  return canvasTex(512, (g, N) => { g.fillStyle = '#2b2c30'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 26000; i++) { const v = 30 + rnd() * 50 | 0; g.fillStyle = `rgba(${v},${v},${v + 3},${0.35 + rnd() * 0.4})`; const s = 1 + rnd() * 2.2; g.fillRect(rnd() * N, rnd() * N, s, s); }
    g.strokeStyle = 'rgba(12,12,14,0.55)'; g.lineWidth = 1.4; for (let k = 0; k < 7; k++) { g.beginPath(); let x = rnd() * N, y = rnd() * N; g.moveTo(x, y); for (let j = 0; j < 14; j++) { x += (rnd() - 0.5) * 40; y += (rnd() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } }, rep);
}
// mascara das pocas: branco = asfalto, preto = poca (alphaTest recorta e mostra o espelho por baixo)
export function puddleTex(rep, density = 1) {
  const t = canvasTex(1024, (g, N) => { g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); g.fillStyle = '#000';
    for (let i = 0; i < 46 * density; i++) { const cx = rnd() * N, cy = rnd() * N, R = 10 + rnd() * 46; g.beginPath();
      for (let a = 0; a <= 40; a++) { const th = a / 40 * Math.PI * 2; const rr = R * (0.65 + 0.35 * Math.sin(th * 3 + i) * Math.cos(th * 2 - i * 0.7) + 0.15 * rnd()); const x = cx + Math.cos(th) * rr * 1.6, y = cy + Math.sin(th) * rr; a ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.fill();
      for (const dx of [-N, N]) { g.save(); g.translate(dx, 0); g.fill(); g.restore(); } } }, rep);
  t.colorSpace = THREE.NoColorSpace; return t;
}
export function brickTex(rep, base = '#5a3a30') {
  return canvasTex(512, (g, N) => { g.fillStyle = '#2a201c'; g.fillRect(0, 0, N, N); const bw = 64, bh = 26;
    for (let r = 0; r < N / bh + 1; r++) for (let c = -1; c < N / bw + 1; c++) { const x = c * bw + (r % 2) * bw / 2, y = r * bh; const k = 0.75 + rnd() * 0.4;
      const col = new THREE.Color(base).multiplyScalar(k); g.fillStyle = '#' + col.getHexString(); g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.18})`; g.fillRect(x + 2 + rnd() * (bw - 6), y + 2 + rnd() * (bh - 6), 2, 2); } }
    const gr = g.createLinearGradient(0, 0, 0, N); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, N, N); }, rep);
}

// ---------- espelho das pocas (com ondinhas de gota e neblina) ----------
export function puddleMirror(scene, W, H, area = [140, 140], center = V(60, -0.004, -20)) {
  const shader = {
    name: 'PocaShader',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uRain: { value: 1 }, uFogC: { value: new THREE.Color() }, uFogD: { value: 0.03 }, uTint: { value: 0.5 } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
      void main() { vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uRain, uFogD, uTint; uniform vec3 uFogC; varying vec4 vUv; varying vec3 vW;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec2 ripple(vec2 p, float sc, float sp) {
        vec2 g = p * sc; vec2 c = floor(g); vec2 d = vec2(0.);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 cc = c + vec2(float(i), float(j)); float h = h21(cc); vec2 o = vec2(h21(cc + 3.1), h21(cc + 7.7)) * 0.8 + 0.1;
          float ph = fract(uT * sp + h); vec2 dv = g - cc - o; float r = length(dv);
          float ring = sin((r - ph * 0.9) * 38.0) * smoothstep(0.0, 0.12, ph) * (1.0 - ph) * smoothstep(0.9 * ph + 0.12, 0.9 * ph, r) * smoothstep(0.9 * ph - 0.25, 0.9 * ph - 0.05, r);
          d += normalize(dv + 1e-4) * ring; }
        return d; }
      void main() {
        vec2 d = (ripple(vW.xz, 2.2, 1.05) + 0.6 * ripple(vW.xz + 13.0, 3.7, 1.4)) * 0.012 * uRain;
        vec4 uv = vUv; uv.xy += d * uv.w;
        vec3 col = texture2DProj(tDiffuse, uv).rgb * uTint;
        float fd = distance(cameraPosition, vW); float f = 1.0 - exp(-uFogD * uFogD * fd * fd);
        gl_FragColor = vec4(mix(col, uFogC, clamp(f, 0.0, 1.0)), 1.0);
        #include <colorspace_fragment>
      }`,
  };
  const m = new Reflector(new THREE.PlaneGeometry(area[0], area[1]), { clipBias: 0.003, textureWidth: Math.round(W * 0.6), textureHeight: Math.round(H * 0.6), color: 0xffffff, shader });
  m.rotation.x = -Math.PI / 2; m.position.copy(center); m.userData.noCheck = true; scene.add(m);
  return m;
}

// ---------- chuva ----------
// gotas alongadas no sentido da velocidade, numa caixa que acompanha a camera; nao chove dentro de `indoor(x,z)`
// (retangulos [x0,x1,z0,z1] passados como uniform); brilham mais perto das lampadas (uL: posicao + raio)
export function makeRain(scene, { N = 7000, box = V(18, 12, 18), indoor = [] } = {}) {
  const base = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  const sd = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) sd[i] = Math.random(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(sd, 4)); g.instanceCount = N;
  const IN = []; for (let i = 0; i < 4; i++) { const r = indoor[i] || [0, -1, 0, -1]; IN.push(new THREE.Vector4(...r)); }
  const U = { uT: { value: 0 }, uC: { value: V() }, uBox: { value: box }, uLen: { value: 0.42 }, uW: { value: 0.0065 }, uA: { value: 0.55 }, uCol: { value: new THREE.Color(0x9fb2cc) },
    uWind: { value: V(-0.9, 0, 0.35) }, uFlash: { value: 0 }, uIn: { value: IN }, uL: { value: [new THREE.Vector4(0, -99, 0, 1), new THREE.Vector4(0, -99, 0, 1), new THREE.Vector4(0, -99, 0, 1)] }, uSlow: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 aS; uniform float uT, uLen, uW, uSlow; uniform vec3 uC, uBox, uWind; uniform vec4 uIn[4]; uniform vec4 uL[3]; varying float vA; varying vec2 vUv; varying float vLit;
      void main() {
        float sp = 8.5 + 3.0 * aS.w; vec3 vel = vec3(uWind.x, -sp, uWind.z);
        vec3 p = aS.xyz * uBox + vel * uT;
        vec3 c0 = uC - uBox * 0.5; p = c0 + mod(p - c0, uBox);
        vec3 dv = normalize(vel); vec3 toC = normalize(cameraPosition - p); vec3 sd = normalize(cross(dv, toC));
        float L = uLen * mix(0.25, 1.0, uSlow);
        vec3 wp = p + dv * position.y * L + sd * position.x * uW * (1.0 + 0.25 * length(cameraPosition - p));
        vec3 q = abs(p - uC) / (uBox * 0.5); float edge = 1.0 - smoothstep(0.7, 1.0, max(max(q.x, q.y), q.z));
        float inside = 0.0; for (int i = 0; i < 4; i++) { vec4 r = uIn[i]; if (p.x > r.x && p.x < r.y && p.z > r.z && p.z < r.w) inside = 1.0; }
        float near = smoothstep(0.25, 1.2, length(cameraPosition - p));
        vA = edge * (1.0 - inside) * near * step(0.0, p.y); vUv = uv;
        float lit = 0.0; for (int i = 0; i < 3; i++) { float d = length(p - uL[i].xyz); lit += exp(-d * d / (uL[i].w * uL[i].w)); } vLit = lit;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uA, uFlash; varying float vA; varying vec2 vUv; varying float vLit;
      void main() { float a = (1.0 - abs(vUv.x - 0.5) * 2.0) * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.75, vUv.y) * vA * uA;
        gl_FragColor = vec4(uCol * (0.55 + 1.8 * vLit + 3.0 * uFlash), a); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.userData.noCheck = true; mesh.renderOrder = 5; scene.add(mesh);
  return { mesh, U };
}
// respingos: coroas que abrem e somem no chao, perto do ponto de interesse
export function makeSplash(scene, { N = 1400, R = 9, indoor = [] } = {}) {
  const g = new THREE.BufferGeometry(); const sd = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) sd[i] = Math.random();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(sd, 4));
  const IN = []; for (let i = 0; i < 4; i++) { const r = indoor[i] || [0, -1, 0, -1]; IN.push(new THREE.Vector4(...r)); }
  const U = { uT: { value: 0 }, uC: { value: V() }, uR: { value: R }, uY: { value: 0.006 }, uIn: { value: IN }, uPx: { value: 1 }, uA: { value: 0.5 }, uFlash: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 aS; uniform float uT, uR, uY, uPx; uniform vec3 uC; uniform vec4 uIn[4]; varying float vA; varying float vPh;
      float h(float n) { return fract(sin(n * 91.37) * 43758.5453); }
      void main() { float rate = 2.2 + 1.5 * aS.z; float k = uT * rate + aS.w; float cyc = floor(k); float ph = fract(k);
        vec2 o = (vec2(h(aS.x * 17.0 + cyc), h(aS.y * 29.0 + cyc * 1.3)) - 0.5) * 2.0 * uR; vec3 p = vec3(uC.x + o.x, uY, uC.z + o.y);
        float inside = 0.0; for (int i = 0; i < 4; i++) { vec4 r = uIn[i]; if (p.x > r.x && p.x < r.y && p.z > r.z && p.z < r.w) inside = 1.0; }
        vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (2.0 + 26.0 * ph) / max(0.6, -mv.z); vA = (1.0 - ph) * (1.0 - ph) * (1.0 - inside) * smoothstep(uR, uR * 0.6, length(o)); vPh = ph; }`,
    fragmentShader: `uniform float uA, uFlash; varying float vA; varying float vPh;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; q.y *= 2.6; float r = length(q); float ring = smoothstep(0.62, 0.85, r) * smoothstep(1.0, 0.86, r) + 0.6 * smoothstep(0.35, 0.0, r) * (1.0 - vPh * 2.0);
        gl_FragColor = vec4(vec3(0.62, 0.7, 0.82) * (1.0 + 2.0 * uFlash), ring * vA * uA); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.userData.noCheck = true; p.renderOrder = 4; scene.add(p);
  return { p, U };
}
// relampago: lista de descargas [t0, forca]; cada uma com 2-3 tremulacoes
export function lightningAt(t, strikes) {
  let v = 0;
  for (const [t0, k] of strikes) { const d = t - t0; if (d < -0.02 || d > 1.2) continue;
    const a = Math.exp(-Math.max(0, d) * 9) + 0.75 * Math.exp(-Math.max(0, d - 0.13) * 11) * (d > 0.13 ? 1 : 0) + 0.45 * Math.exp(-Math.max(0, d - 0.31) * 13) * (d > 0.31 ? 1 : 0);
    v = Math.max(v, k * a * (d < 0 ? 0 : 1)); }
  return Math.min(1.6, v);
}
