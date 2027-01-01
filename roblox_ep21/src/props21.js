// EP21 props: eye-drop bottle (white squeeze bottle, red cap, dropper tip) + the drop; round kitchen timer with an LED screen (set(text, ring)).
import * as THREE from 'three';
import { WORLD_FONT } from './kit.js';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.4, metalness: o.m ?? 0, ...(o.x || {}) });
export function eyeDrop() { const g = new THREE.Group(); g.name = 'colirio'; const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.5, 20), M('#f4f6f8', { r: 0.3 })); body.position.y = 0.25; g.add(body);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.183, 0.183, 0.26, 20, 1, true), M('#2a8ad8')); lab.position.y = 0.24; g.add(lab); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.12, 20), M('#f4f6f8')); sh.position.y = 0.56; g.add(sh);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 16), M('#f4f6f8')); tip.position.y = 0.74; g.add(tip); g.userData.tip = new THREE.Vector3(0, 0.86, 0);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#bfe8ff', roughness: 0.02, transmission: 0, transparent: true, opacity: 0.85, emissive: '#5ab0ff', emissiveIntensity: 0.5 })); drop.scale.set(1, 1.35, 1); drop.userData.dyn = true; g.userData.drop = drop;
  return g; }
export function kitchenTimer() { const g = new THREE.Group(); g.name = 'timer'; const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 20), M('#e8283a', { r: 0.35 })); b.scale.set(1, 1, 0.72); b.position.y = 0.9; g.add(b);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.2, 28), M('#a81a24')); base.position.y = 0.1; g.add(base); const bell = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#d8d8e0', { m: 0.8, r: 0.25 })); bell.position.y = 1.72; g.add(bell);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const q = cv.getContext('2d');
  const fr = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.6, 0.1), M('#1a1a22')); fr.position.set(0, 0.95, 0.63); g.add(fr); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.48), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); sc.position.set(0, 0.95, 0.69); g.add(sc);
  let last = ''; g.set = (txt, on = 1) => { const k = txt + on; if (k === last) return; last = k; q.fillStyle = '#081008'; q.fillRect(0, 0, 256, 128); q.fillStyle = on ? '#5aff7a' : '#1a4a24'; q.font = `900 86px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 128, 68); tx.needsUpdate = true; };
  g.set('10:00'); return g; }
