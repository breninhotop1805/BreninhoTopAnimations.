import * as THREE from 'three';
import { makeRenderer } from './core.js';
import { loadChar } from './cast.js';
import { pose } from './anim.js';
import { jawDebug } from './selfhit.js';
const qs = new URLSearchParams(location.search); window.APP = {};
try {
  makeRenderer(64, 64); const c = await loadChar(qs.get('char')); const sc = new THREE.Scene(); sc.add(c.root);
  const look = qs.get('down') ? { look: new THREE.Vector3(0, c.height * 0.25, 1.6), lookW: 1 } : {};
  pose(c, 0, { pos: new THREE.Vector3(), yaw: 0, blinks: false, jaw: +(qs.get('jaw') || 0), guard: false, ...look });
  const d = jawDebug(c); window.APP.probe = () => d; window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
