import * as THREE from 'three';
import { loadChar } from './cast.js';
window.APP = {}; const out = {};
try {
  for (const n of new URLSearchParams(location.search).get('chars').split(',')) {
    const c = await loadChar(n); c.root.updateMatrixWorld(true);
    const b = new THREE.Box3(); c.root.traverse(o => { if (o.isSkinnedMesh) { o.computeBoundingBox && o.computeBoundingBox(); b.expandByObject(o); } });
    const r = a => a.toArray().map(v => +v.toFixed(2));
    out[n] = { scale: +c.inner.scale.x.toFixed(5), rotY: +c.inner.rotation.y.toFixed(2), box: [r(b.min), r(b.max)], head: r(c.wp('bip_head')), bones: Object.keys(c.bones).filter(k => k.startsWith('bip_')).join(' '),
      meshes: (() => { const l = []; c.root.traverse(o => { if (o.isMesh) l.push(o.name + (o.isSkinnedMesh ? '*' : '') + ':' + (o.material.name || '')); }); return l.slice(0, 40).join(' | '); })() };
  }
  window.APP.probe = () => out; window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
