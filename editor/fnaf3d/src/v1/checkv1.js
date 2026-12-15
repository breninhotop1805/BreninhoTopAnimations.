// QA automatico do video 1: personagem atravessando cenario/props, camera dentro de objeto ou bloqueada.
import * as THREE from 'three';
import { computeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { jawOcc } from '../selfhit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export async function install(ctx) {
  const { scene, C, cam } = ctx;
  THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree; THREE.Mesh.prototype.raycast = acceleratedRaycast;
  const charRoots = Object.values(C).map(c => c.root);
  const inChar = o => { for (let p = o; p; p = p.parent) if (charRoots.includes(p)) return true; return false; };
  const cutOff = h => [h.object.material].flat().some(m => m && m.userData && m.userData.cutTest && m.userData.cutTest(h.point));
  const firstHit = hs => hs.find(h => !cutOff(h));
  const solid = []; scene.traverse(o => { if (o.isMesh && !inChar(o) && !o.userData.noCheck && o.geometry && o.geometry.attributes.position) { o.geometry.computeBoundsTree(); o.geometry.computeBoundingBox(); solid.push(o); } });
  const visOK = o => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
  const ray = new THREE.Raycaster(); ray.firstHitOnly = true;
  const samp = {}; for (const [n, c] of Object.entries(C)) { const l = []; c.root.traverse(o => { if (!o.userData.guardProxy && (o.isSkinnedMesh || (o.isMesh && o.geometry))) { const N = o.geometry.attributes.position.count; const k = Math.max(1, Math.floor(N / 500)); for (let i = 0; i < N; i += k) l.push([o, i]); } }); samp[n] = l; }
  const hb = new THREE.Box3(), bb = new THREE.Box3();
  // fluidez: posicao/direcao da camera e cabeca/maos dos personagens visiveis (para medir trancos)
  window.APP.motion = (t) => {
    window.APP.renderAt(t, true); const sh = window.APP._shot; const d = V(0, 0, -1).applyQuaternion(cam.quaternion);
    const o = { shot: sh.name, cam: cam.position.toArray(), dir: d.toArray(), ch: {} };
    o.vis = {};
    const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const live = window.APP.motionVis ? solid.filter(visOK) : null;
    for (const [n, c] of Object.entries(C)) if (c.root.visible) {
      const hb2 = c.bones['bip_head']; const hp = hb2.getWorldPosition(V());
      const fwd = V(0, 0, 0.35).applyQuaternion(hb2.getWorldQuaternion(new THREE.Quaternion())).add(hp);     // ponta do "nariz": giro seco da cabeca vira tranco aqui
      o.ch[n] = [...['bip_head', 'bip_hand_L', 'bip_hand_R'].filter(b => c.bones[b]).map(b => c.bones[b].getWorldPosition(V()).toArray()), fwd.toArray()];
      if (live) { // sujeito aparece? cabeca ou peito dentro do quadro e sem parede na frente
        let ok = false;
        for (const p of [hp, (c.bones['bip_spine'] ? c.bones['bip_spine'].getWorldPosition(V()) : c.bones['bip_head'].getWorldPosition(V()).add(V(0, -0.45, 0)))]) { if (!fr.containsPoint(p)) continue;
          const d = p.clone().sub(cam.position); const L = d.length(); ray.set(cam.position, d.normalize()); ray.far = L - 0.25; ray.near = 0.02;
          if (!ray.intersectObjects(live, false).filter(h => !cutOff(h)).filter(h => { const m = h.object.material; if (window.__hitLog) window.__hitLog.add((m && m.name) + '/' + h.object.name); return !(m && (/glass|vidro|window/i.test(m.name) || (m.transparent && m.opacity < 0.75) || m.alphaTest > 0)); }).length) { ok = true; break; } }
        o.vis[n] = ok; }
    }
    return o;
  };
  window.APP.check = (t) => {
    window.APP.renderAt(t, true);
    const sh = window.APP._shot; const out = { t, shot: sh.name, probs: [] };
    scene.updateMatrixWorld(true);
    const live = solid.filter(visOK); const boxes = live.map(o => bb.copy(o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox)).applyMatrix4(o.matrixWorld).clone());
    for (const [n, c] of Object.entries(C)) {
      if (!c.root.visible) continue;
      const pts = samp[n].filter(([o]) => visOK(o)).map(([o, i]) => (o.isSkinnedMesh ? o.getVertexPosition(i, V()) : V().fromBufferAttribute(o.geometry.attributes.position, i)).applyMatrix4(o.matrixWorld));
      hb.setFromPoints(pts); const cand = live.filter((m, i) => boxes[i].intersectsBox(hb));
      // REGRA RIGIDA: boca nunca atravessa o proprio corpo
      if (c._holdBad) out.probs.push(`${n} OBJETO ATRAVESSA O CORPO (${c._holdBad})`);   // REGRA: nada atravessa nada
      if (c.has('bip_jaw') && !c.noJawCheck) { const jo = jawOcc(c); if (jo > 2) out.probs.push(`${n} BOCA ATRAVESSA O CORPO (${jo} px)`); }
      if (!cand.length) continue;
      let ctr = (c.bones['bip_spine'] ? c.bones['bip_spine'].getWorldPosition(V()) : c.bones['bip_head'].getWorldPosition(V()).add(V(0, -0.45, 0))); let hd = c.bones['bip_head'].getWorldPosition(V());
      if (c.headOnly) { hd = hb.getCenter(V()); ctr = hd; }   // so a cabeca visivel (corpo escondido): raios saem do centro da cabeca
      let nHit = 0, worst = 0, what = '', wp = null;
      // centro do tronco e da cabeca -> cada vertice: se cruza superficie do cenario, esta atravessando
      for (const p of pts) {
        const o = p.distanceTo(ctr) < p.distanceTo(hd) ? ctr : hd;
        const d = p.clone().sub(o); const L = d.length(); if (L < 1e-4) continue; ray.set(o, d.normalize()); ray.far = L;
        const h = firstHit(ray.intersectObjects(cand, false));
        if (h && h.distance < L - 0.015 && !(ctx.checkAllow && ctx.checkAllow(n, h.object, p))) { nHit++; const pen = L - h.distance; if (pen > worst) { worst = pen; wp = p; what = (h.object.material && h.object.material.name) || h.object.name; } }
      }
      // pes abaixo do chao
      if (!c.root.userData.hang && hb.min.y < c.root.position.y - 0.04) out.probs.push(`${n} abaixo do chao ${(c.root.position.y - hb.min.y).toFixed(2)} m`);
      if (nHit >= 2 && worst > 0.02) out.probs.push(`${n} atravessa ${what}: ${nHit} pts, ${(worst * 100).toFixed(1)} cm @${wp.toArray().map(v => v.toFixed(2)).join(',')}`);
    }
    // camera dentro/encostada em objeto (corta pelo near plane)
    for (const d of [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)]) {
      ray.set(cam.position, d); ray.far = 0.06; const h = firstHit(ray.intersectObjects(live, false));
      if (h && !(ctx.checkAllow && ctx.checkAllow('cam', h.object, cam.position))) { out.probs.push(`camera encostada em ${(h.object.material && h.object.material.name) || h.object.name} (${h.distance.toFixed(3)} m)`); break; }
    }
    // camera bloqueada: algo entre a camera e a cabeca do personagem principal
    const main = sh.vis.map(n => C[n]).find(c => c.root.visible);
    if (main) { const tg = main.bones['bip_head'].getWorldPosition(V()); const d = tg.clone().sub(cam.position); const L = d.length();
      ray.set(cam.position, d.normalize()); ray.far = L - 0.35; const h = firstHit(ray.intersectObjects(live, false));
      if (h && !h.object.userData.see && !(ctx.checkAllow && ctx.checkAllow(null, h.object, tg)) && !(h.object.material && (h.object.material.transparent && h.object.material.opacity < 0.7 || /glass|vidro|puerta_de_seguridad/i.test(h.object.material.name)))) out.probs.push(`camera bloqueada por ${(h.object.material && h.object.material.name) || h.object.name} a ${h.distance.toFixed(2)} m`); }
    return out;
  };
}
