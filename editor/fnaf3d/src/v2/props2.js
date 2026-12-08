// Props do video 2
import * as THREE from 'three';
export { doorPanel } from '../v1/props.js';
// Tablet de cameras (FNaF 1/2): imagem da camera ao vivo (render em textura) + interface do jogo (nome, mapa, REC, estatica)
// cams: [{ id:'4B', name:'E. Hall Corner', cam: PerspectiveCamera, x, y }] (x,y = posicao no mini mapa, 0..1)
export function camTablet(renderer, scene, cams, opt = {}) {
  // portrait: tablet de pe (cabe no quadro 9:16 sem cortar a interface)
  const P = !!opt.portrait, W = P ? 640 : 1024, H = P ? 1024 : 640, sw = P ? 0.325 : 0.52, sh = P ? 0.52 : 0.325;
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.06, sh + 0.075, 0.03), new THREE.MeshStandardMaterial({ color: 0x18191c, roughness: 0.5, metalness: 0.35 }));
  body.position.z = -0.016; group.add(body);
  const rt = new THREE.WebGLRenderTarget(P ? 500 : 800, P ? 800 : 500, { type: THREE.HalfFloatType });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: true })); scr.position.z = 0.0005; group.add(scr);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const ui = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); ui.position.z = 0.001; group.add(ui);
  const glow = new THREE.PointLight(0x9fc6b0, 0, 1.6, 2); glow.position.set(0, 0, 0.25); group.add(glow);
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let cur = 0, stat = 0;
  const mm = P ? { x: 70, y: 700, w: 500, h: 280 } : { x: 700, y: 360, w: 290, h: 240 };
  function update(t, ci, st = 0) {     // ci = indice da camera, st = estatica 0..1 (troca de camera)
    cur = ci; stat = st; seed = 1 + Math.floor(t * 60); g.clearRect(0, 0, W, H);
    const n = 700 + 5000 * st;
    for (let i = 0; i < n; i++) { const v = 130 + rnd() * 125; g.fillStyle = `rgba(${v},${v},${v},${0.06 + 0.06 * rnd() + 0.6 * st})`; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 4, 1 + rnd() * 2); }
    if (st > 0.5) { g.fillStyle = `rgba(20,20,20,${(st - 0.5) * 1.4})`; g.fillRect(0, 0, W, H); for (let i = 0; i < 2500; i++) { const v = rnd() * 255; g.fillStyle = `rgba(${v},${v},${v},0.8)`; g.fillRect(rnd() * W, rnd() * H, 3, 2); } }
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4; g.beginPath(); g.roundRect(16, 16, W - 32, H - 32, 16); g.stroke();
    const c = cams[ci];
    g.fillStyle = '#fff'; g.font = 'bold 58px Arial'; g.fillText('CAM ' + c.id, 44, 92); g.font = '34px Arial'; g.fillText(c.name, 44, 136);
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#e02020'; g.beginPath(); g.arc(W - 62, 70, 15, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 28px Arial'; g.fillText('REC', W - 150, 80); }
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(mm.x, mm.y, mm.w, mm.h);
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.strokeRect(mm.x, mm.y, mm.w, mm.h);
    cams.forEach((k, i) => { const x = mm.x + k.x * mm.w - 34, y = mm.y + k.y * mm.h - 20;
      g.fillStyle = i === ci ? (Math.floor(t * 4) % 2 ? '#8fdc5e' : '#5fa83c') : 'rgba(70,70,70,0.95)'; g.fillRect(x, y, 68, 40); g.strokeStyle = '#ddd'; g.lineWidth = 2; g.strokeRect(x, y, 68, 40);
      g.fillStyle = '#fff'; g.font = 'bold 19px Arial'; g.fillText('CAM', x + 12, y + 18); g.fillText(k.id, x + 18, y + 36); });
    const yx = mm.x + mm.w * 0.5, yy = mm.y + mm.h * 0.9;
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(yx, yy, 9, 0, 7); g.fill(); g.font = 'bold 18px Arial'; g.fillText('YOU', yx - 22, yy - 16);
    tex.needsUpdate = true;
  }
  function render(hide = []) {
    const prev = renderer.getRenderTarget(); const v = hide.map(o => o.visible); hide.forEach(o => o.visible = false);
    renderer.setRenderTarget(rt); renderer.render(scene, cams[cur].cam); renderer.setRenderTarget(prev); hide.forEach((o, i) => o.visible = v[i]);
  }
  return { group, update, render, glow, scr, setTone: (k) => { scr.material.color.setScalar(k); } };
}
// halo de luz volumetrico simples (cone aditivo) para lampada/porta
export function lightCone(len = 2.6, rad = 0.9, col = 0xfff0d8) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uCol: { value: new THREE.Color(col) }, uI: { value: 0 } },
    vertexShader: `varying float vV; varying vec3 vN; varying vec3 vP; void main(){ vV = uv.y; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uI; varying float vV; varying vec3 vN; varying vec3 vP; void main(){ float e = abs(dot(normalize(vN), normalize(-vP))); gl_FragColor = vec4(uCol * uI * pow(e, 2.0) * pow(vV, 1.4), 1.); }` });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, rad, len, 40, 1, true).translate(0, -len / 2, 0), mat); m.userData.noCheck = true; m.frustumCulled = false;
  return { mesh: m, set(I) { mat.uniforms.uI.value = I; m.visible = I > 0.001; } };
}
