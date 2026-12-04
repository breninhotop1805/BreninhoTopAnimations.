// QA automatico: atravessamento personagem x cenario, pes no chao, camera bloqueada, suavidade de camera/personagem.
import { computeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
export async function install({ THREE, piz, C, cam, V }) {
  THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree; THREE.Mesh.prototype.raycast = acceleratedRaycast;
  const meshes = []; piz.traverse(o => { if (o.isMesh && o.visible) { o.geometry.computeBoundsTree(); o.geometry.computeBoundingBox(); meshes.push(o); } });
  const boxes = meshes.map(o => new THREE.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
  const ray = new THREE.Raycaster(); ray.firstHitOnly = true;
  // amostra fixa de vertices por personagem
  const samp = {}; for (const [n, c] of Object.entries(C)) { const l = []; c.root.traverse(o => { if (o.isSkinnedMesh && o.visible) { const N = o.geometry.attributes.position.count; const k = Math.max(1, Math.floor(N / 700)); for (let i = 0; i < N; i += k) l.push([o, i]); } }); samp[n] = l; }
  const v = V(), hb = new THREE.Box3();
  window.APP.check = (t) => {
    window.APP.renderAt(t, true);
    const sh = window.APP._shot; const out = { t, shot: sh.name, cam: cam.position.toArray().map(x => +x.toFixed(4)), probs: [] };
    for (const n of sh.vis) {
      const c = C[n]; c.root.updateMatrixWorld(true);
      const pts = samp[n].map(([o, i]) => o.getVertexPosition(i, V()).applyMatrix4(o.matrixWorld));
      hb.setFromPoints(pts); const cand = meshes.filter((m, i) => boxes[i].intersectsBox(hb));
      const ctr = c.bones['bip_spine'].getWorldPosition(V());
      out[n] = { root: c.root.position.toArray().map(x => +x.toFixed(4)), minY: +hb.min.y.toFixed(3), b: {} };
      for (const k of ['bip_head', 'bip_hand_L', 'bip_hand_R', 'bip_foot_L', 'bip_foot_R', 'bip_jaw']) out[n].b[k] = c.bones[k].getWorldPosition(V()).toArray().map(x => +x.toFixed(4));
      let nHit = 0, worst = 0, what = '';
      for (const p of pts) {
        const d = p.clone().sub(ctr); const L = d.length(); ray.set(ctr, d.normalize()); ray.far = L;
        const h = ray.intersectObjects(cand, false)[0];
        if (h && h.distance < L - 0.02) { nHit++; const pen = L - h.distance; if (pen > worst) { worst = pen; what = h.object.material.name || h.object.name; } }
      }
      if (nHit) out.probs.push(`${n} atravessa ${what}: ${nHit} pts, ${(worst * 100).toFixed(1)} cm`);
    }
    // camera: algo entre camera e o alvo? camera dentro de objeto?
    const tg = (C[sh.vis[0]]).bones['bip_head'].getWorldPosition(V()); const d = tg.clone().sub(cam.position); const L = d.length();
    ray.set(cam.position, d.normalize()); ray.far = L - 0.4; const h = ray.intersectObjects(meshes, false)[0];
    if (h) out.probs.push(`camera bloqueada por ${h.object.material.name || h.object.name} a ${h.distance.toFixed(2)} m`);
    // personagem x personagem
    const vis = sh.vis.map(n => C[n]);
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i].root.position, b = vis[j].root.position; if (a.distanceTo(b) < 0.9) out.probs.push(`personagens muito perto ${a.distanceTo(b).toFixed(2)}`); }
    return out;
  };
}
