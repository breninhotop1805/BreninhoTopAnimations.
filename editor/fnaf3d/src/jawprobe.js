// varre a abertura da boca de cada personagem (olhando reto e olhando pra baixo) e acha o maximo seguro
import * as THREE from 'three';
import { makeRenderer } from './core.js';
import { loadChar } from './cast.js';
import { pose } from './anim.js';
import { jawHit } from './selfhit.js';
const qs = new URLSearchParams(location.search); window.APP = {};
try {
  makeRenderer(64, 64); const res = {};
  for (const n of qs.get('chars').split(',')) {
    const c = await loadChar(n); const P0 = new THREE.Vector3();
    const r = {}; let safe = 0, stop = false;
    for (let j = 0; j <= 0.6001; j += 0.03) {
      let worst = 0;
      for (const ly of [1.0, 0.0, -1.5]) {    // olhar reto, baixo, bem baixo (bote)
        const st = { pos: P0, yaw: 0, blinks: false, look: new THREE.Vector3(0, c.height * 0.9 + ly, 2.5), lookW: 1 };
        pose(c, 0, { ...st, jaw: j });
        worst = Math.max(worst, jawHit(c, () => pose(c, 0, { ...st, jaw: 0 })).n);
      }
      r[j.toFixed(2)] = worst; if (!stop && worst < 3) safe = +j.toFixed(2); else stop = true;
    }
    res[n] = { safe, r };
  }
  window.APP.probe = () => res; window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
