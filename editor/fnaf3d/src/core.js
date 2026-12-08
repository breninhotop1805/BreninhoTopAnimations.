// Nucleo: renderizador, pos-processamento (bloom, DOF, grade de cor, grao, vinheta), utilitarios de tempo/curvas.
import * as THREE from 'three';
import { setGuardRenderer } from './selfhit.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, u) => a + (b - a) * u;
export const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const e_io = x => { x = clamp(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
export const e_out = x => { x = clamp(x); return 1 - (1 - x) ** 3; };
export const e_back = (x, s = 1.6) => { x = clamp(x); return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2; };
// progresso "reto" com rampas suaves de no maximo `r` segundos no inicio e no fim (velocidade continua)
export function rampLin(t, T, r = 0.3) {
  if (T <= 0) return 1; t = clamp(t, 0, T); r = Math.min(r, T / 2);
  const v = 1 / (T - r);                       // velocidade de cruzeiro (area total = 1)
  if (t < r) return v * t * t / (2 * r);
  if (t > T - r) { const u = T - t; return 1 - v * u * u / (2 * r); }
  return v * (t - r / 2);
}
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise1(x, seed = 0) {          // ruido suave 1D (value noise com interpolacao quintica)
  const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10);
  return mix(hash(i + seed * 57.3) * 2 - 1, hash(i + 1 + seed * 57.3) * 2 - 1, u);
}

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.32 }, uGrain: { value: 0.035 }, uSat: { value: 1.12 },
    uContrast: { value: 1.06 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uLift: { value: new THREE.Vector3(0.0, 0.0, 0.0) }, uCA: { value: 0.0012 }, uFade: { value: 0 }, uStatic: { value: 0 }, uCCTV: { value: 0 }, uFlash: { value: 0 }, uBars: { value: 0 }, uShake: { value: new THREE.Vector2() }, uShadow: { value: new THREE.Vector3() }, uHigh: { value: new THREE.Vector3() }, uVib: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime,uVig,uGrain,uSat,uContrast,uCA,uFade,uStatic,uCCTV,uFlash,uBars; uniform vec2 uShake; uniform vec3 uTint,uLift,uShadow,uHigh; uniform float uVib; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.31) * 43758.5453); }
  void main(){
    vec2 uv = vUv + uShake;
    if (uCCTV > 0.) { float ln = floor(uv.y*480.); uv.x += (fract(sin(ln*91.7+floor(uTime*30.)*13.1)*4375.5)-.5)*0.004*uCCTV; }
    if (uStatic > 0.) { float ln = floor(uv.y*240.); uv.x += (fract(sin(ln*17.3+floor(uTime*60.)*7.7)*4375.5)-.5)*0.03*uStatic; }
    vec2 d = uv - .5; float r2 = dot(d,d);
    vec3 c; c.r = texture2D(tDiffuse, uv + d*(uCA+uCCTV*0.006)).r; c.g = texture2D(tDiffuse, uv).g; c.b = texture2D(tDiffuse, uv - d*(uCA+uCCTV*0.006)).b;
    float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, uSat);
    float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); c = mix(vec3(l), c, 1. + uVib * (1. - clamp((mx - mn) * 2.2, 0., 1.)));   // vibrance: realca cor fraca sem estourar a forte
    c += uShadow * (1. - smoothstep(0., .45, l)) + uHigh * smoothstep(.35, 1., l);   // split-toning (sombra fria, luz quente)
    c = (c - .5) * uContrast + .5; c = c * uTint + uLift;
    c *= 1. - uVig * smoothstep(.12, .62, r2*1.6);
    c += (h(vUv*vec2(1080.,1920.)) - .5) * uGrain;
    if (uCCTV > 0.) { float g = dot(c, vec3(.3,.59,.11)); vec3 cc = vec3(g*.82, g*1.0, g*.86) * (0.9 + 0.1*sin(vUv.y*1400.)); c = mix(c, cc, uCCTV); c += (h(vUv*vec2(540.,960.)+3.1)-.5)*0.09*uCCTV; }
    if (uStatic > 0.) { float n = h(floor(vUv*vec2(360.,640.))/vec2(360.,640.)+1.7); float band = smoothstep(.0,.08,abs(fract(vUv.y*1.3-uTime*2.1)-.5)); c = mix(c, vec3(n*.85+.05), uStatic*(.75+.25*(1.-band))); }
    c += vec3(uFlash);
    c *= 1. - uFade;
    float bar = uBars*0.5; c *= step(bar, vUv.y) * step(vUv.y, 1.-bar);
    gl_FragColor = vec4(max(c, 0.), 1.);
  }`
};

export function makeRenderer(W, H) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = true;
  document.body.appendChild(renderer.domElement);
  setGuardRenderer(renderer);   // regra rigida: guarda da boca usa o renderer
  return renderer;
}

export function makeComposer(renderer, scene, camera, W, H) {
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  const rp = new RenderPass(scene, camera); composer.addPass(rp);
  // limpa o HDR: brilho especular extremo vira Inf/NaN no buffer de 16 bits e o bloom espalha em mancha preta
  const San = { uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 k = c.rgb; if (any(isnan(k)) || any(isinf(k))) k = vec3(0.0); k = clamp(k, 0.0, 24.0); gl_FragColor = vec4(k, 1.0); }' };
  composer.addPass(new ShaderPass(San));
  const bokeh = new BokehPass(scene, camera, { focus: 3.0, aperture: 0.002, maxblur: 0.006 }); bokeh.enabled = false; composer.addPass(bokeh);
  composer.addPass(new ShaderPass(San));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.55, 0.88); composer.addPass(bloom);
  const out = new OutputPass(); composer.addPass(out);
  const grade = new ShaderPass(GradeShader); composer.addPass(grade);
  return { composer, rp, bokeh, bloom, grade };
}

export function envMap(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture; pm.dispose(); return tex;
}
