import * as THREE from 'three';
import { makeRenderer } from './core.js';
import { loadChar } from './cast.js';
import { pose } from './anim.js';
import { jawOcc, jawBase } from './selfhit.js';
const qs = new URLSearchParams(location.search); window.APP = {};
try {
  makeRenderer(64, 64); const res = {};
  for (const n of qs.get('chars').split(',')) {
    const c = await loadChar(n); const sc = new THREE.Scene(); sc.add(c.root); const P0 = new THREE.Vector3(); const r = { base: JSON.stringify(jawBase(c)) };
    for (const [nm, look] of [['reto', null], ['baixo', new THREE.Vector3(0, c.height * 0.25, 1.6)]]) for (const j of [0, 0.2, 0.42]) {
      const st = { pos: P0, yaw: 0, blinks: false, jaw: j, ...(look ? { look, lookW: 1 } : {}) };
      pose(c, 0, { ...st, guard: false }); const raw = jawOcc(c);
      const t0 = performance.now(); pose(c, 0, st); const ms = performance.now() - t0;
      r[nm + j] = `cru ${raw}px -> guarda ${jawOcc(c)}px jaw ${(+c.jawUsed).toFixed(2)} ${ms.toFixed(0)}ms`;
    }
    res[n] = r;
  }
  window.APP.probe = () => res; window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
