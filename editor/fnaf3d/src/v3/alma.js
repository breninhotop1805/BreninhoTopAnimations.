// Video 5 — "a alma dentro dela": vazio escuro com poeira de luz; a Charlie de costas sob um feixe; no "Charlotte" (6,72)
// ela vira o rosto. Camera: do branco do clarao, GRUA DESCENDO ate o ombro dela e TILT SUBINDO pro feixe — a luz cresce e
// vira a lampada da bancada do plano seguinte (oficina).
import * as THREE from 'three';
import { clamp, mix, e_io, smooth } from '../core.js';
import { pose } from '../anim.js';
import { V, head } from '../v2/common.js';
import { path } from './cam5.js';
import { glowSprite } from './ext.js';

function beam(scene, p, r) {
  const h = p.y; const geo = new THREE.CylinderGeometry(0.05, r, h, 48, 1, true).translate(0, -h / 2, 0);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uI: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) }, uH: { value: h } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; uniform float uH; void main(){ vY = -position.y / uH; vec4 mv = modelViewMatrix * vec4(position,1.); vV = normalize(-mv.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uI; uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(abs(dot(vN, vV)), 1.6); float a = uI * f * (1. - vY * 0.75) * 0.16; gl_FragColor = vec4(uC * a, 1.); }' });
  const m = new THREE.Mesh(geo, mat); m.position.copy(p); m.userData.noCheck = true; m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  disc.position.set(p.x, 0.004, p.z); disc.userData.noCheck = true; scene.add(disc);
  return { set(I, col) { mat.uniforms.uI.value = I; disc.material.opacity = 0.07 * I; if (col !== undefined) { mat.uniforms.uC.value.set(col); disc.material.color.set(col); } m.visible = disc.visible = I > 0.005; } };
}

export async function build(ctx) {
  const { C, L, scene } = ctx;
  const CH = C.charlie;
  // chao preto espelhado de leve (reflexo do feixe) + poeira de luz subindo
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x07060c, roughness: 0.55, metalness: 0.0, envMapIntensity: 0 }));
  floor.receiveShadow = true; scene.add(floor); floor.userData.noCheck = true;
  const BM = beam(scene, V(0, 5.2, 0), 1.05); BM.set(1, 0xe8dcff);
  const lamp = glowSprite(0xf2eaff, 1.0); lamp.position.set(0, 5.2, 0); scene.add(lamp);
  const motes = []; { let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { const s = glowSprite(0xd8ccff, 0.03 + R() * 0.04); s.userData.m = { x: (R() - 0.5) * 3.2, z: (R() - 0.5) * 3.2, y0: R() * 4.5, v: 0.12 + R() * 0.2, ph: R() * 6.28 }; scene.add(s); motes.push(s); } }
  const moteAt = t => motes.forEach(s => { const m = s.userData.m; s.position.set(m.x + 0.15 * Math.sin(t * 0.7 + m.ph), (m.y0 + m.v * t) % 4.8, m.z + 0.15 * Math.cos(t * 0.6 + m.ph)); s.material.opacity = 0.55 * (0.5 + 0.5 * Math.sin(t * 2 + m.ph)); });
  const SH = [];
  const CP = V(0, 0, 0);
  SH.push({ a: 4.56, b: 7.40, name: 'alma', vis: ['charlie'], seen: { charlie: [4.9, 7.0] }, noMove: 1, fn: (t) => {
    // de costas (olhando -z); no "Charlotte" vira o rosto e o ombro pra camera
    const turn = smooth(clamp((t - 6.55) / 0.45));
    const K = [
      { t: 4.56, p: V(0.3, 5.0, 3.2), l: V(0, 0.6, 0), f: 46 },
      { t: 5.9, p: V(0.7, 2.1, 2.2), l: () => head(CH).add(V(0, -0.25, 0)), f: 42 },
      { t: 6.75, p: V(0.75, 1.3, 1.75), l: () => head(CH).add(V(0, -0.02, 0)), f: 40 },
      { t: 7.0, p: V(0.7, 1.22, 1.62), l: () => head(CH).add(V(0, 0.05, 0)).lerp(V(0, 3.6, 0), 0.08), f: 41 },
      { t: 7.40, p: V(0.5, 1.05, 1.3), l: V(0, 3.6, 0), f: 46 }];
    const r = path(t, K, { v0: true, v1: true });
    pose(CH, t, { pos: CP, yaw: Math.PI - 1.15 * turn, look: r.pos, lookW: 0.95 * turn, breathe: 0.7, expr: 0.3 * turn });
    r.ap = 0.0016; r.dust = 0; r.shaft = 0;
    r.light = () => { L.hemi.intensity = 0.02; L.spot(L.key, V(0, 5.2, 0), V(0, 0, 0), 46, 0xe8dcff, 0.3); L.key.penumbra = 0.55; L.key.shadow.bias = -0.0006; L.key.shadow.normalBias = 0.02;
      L.spot(L.rim, V(-1.2, 2.4, -2.2), head(CH), 16 * turn + 4, 0x9a7cff, 0.5); L.fill.position.set(1.2, 1.2, 2.4); L.fill.intensity = 0.25; };
    r.fx = g => { g.uFlash.value = 0.9 * (1 - smooth((t - 4.56) / 0.32)) + 0.95 * smooth((t - 7.12) / 0.28); };
    r.pre = () => { moteAt(t); lamp.scale.setScalar(1.0 + 1.6 * smooth((t - 6.9) / 0.5)); };
    return r;
  } });
  return SH;
}
