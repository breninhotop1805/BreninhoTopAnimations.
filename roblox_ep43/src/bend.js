// SOFT JOINTS (refs 24/12/2026): knees, elbows, waist and ankles bend in a smooth curve instead of two rigid blocks meeting at a corner.
// The official parts are cut into rows near each joint and, after the final pose, the rows turn progressively (spherical blend around the joint).
import * as THREE from 'three';
const ATT = ['position', 'normal', 'uv'];
// cut a mesh by the planes y = const (keeps the surface, only adds rows)
function slice(g, ys) { let src = g.index ? g.toNonIndexed() : g; const names = ATT.filter(n => src.attributes[n]); let tris = []; const S = names.map(n => src.attributes[n].itemSize), n = src.attributes.position.count; const vert = i => { const o = []; names.forEach((nm, k) => { const a = src.attributes[nm]; for (let c = 0; c < S[k]; c++) o.push(a.array[i * S[k] + c]); }); return o; };
  for (let i = 0; i < n; i += 3) tris.push([vert(i), vert(i + 1), vert(i + 2)]); const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (const y of ys) { const out = []; for (const T of tris) { const d = T.map(v => v[1] - y); const up = d.map(v => v >= 0); if (up[0] === up[1] && up[1] === up[2]) { out.push(T); continue; } const k = up[0] === up[1] ? 2 : up[0] === up[2] ? 1 : 0; const a = T[k], b = T[(k + 1) % 3], c = T[(k + 2) % 3]; const da = a[1] - y, ab = mix(a, b, da / (da - (b[1] - y) || 1e-9)), ac = mix(a, c, da / (da - (c[1] - y) || 1e-9)); if (Math.abs(da) < 1e-5) { out.push(T); continue; } out.push([a, ab, ac], [ab, b, c], [ab, c, ac]); } tris = out; }
  const q = new THREE.BufferGeometry(); let off = 0; names.forEach((nm, k) => { const arr = new Float32Array(tris.length * 3 * S[k]); let j = 0; for (const T of tris) for (const v of T) for (let c = 0; c < S[k]; c++) arr[j++] = v[off + c]; q.setAttribute(nm, new THREE.BufferAttribute(arr, S[k])); off += S[k]; }); q.computeBoundingBox(); q.computeBoundingSphere(); return q; }
const sst = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const Q = new THREE.Quaternion(), I = new THREE.Quaternion(), QI = new THREE.Quaternion(), v = new THREE.Vector3(), nn = new THREE.Vector3();
// joint = the group that turns (elbow, knee...). A = mesh above it (its frame holds the joint at `at`), B = mesh under it (joint at its origin)
export function softJoints(c) { const J = []; const add = (joint, A, at, B, up, dn, rows = 5) => { if (!A?.geometry?.attributes?.position || !B?.geometry) return; J.push({ joint, A, at, B, up, dn, rows }); };
  for (const X of [c.armR, c.armL]) { add(X.elbow, X.mesh, X.elbow.position, X.lower, 0.34, 0.34); }
  for (const X of [c.legR, c.legL]) { add(X.knee, X.mesh, X.knee.position, X.lower, 0.42, 0.42, 6); }
  add(c.torso, c.lowerTorso, new THREE.Vector3(), c.torsoMesh, 0.25, 0.8, 7); J[J.length - 1].up2 = true;
  const M = new Map(); const reg = (m, ys) => { let r = M.get(m); if (!r) M.set(m, r = { ys: [], js: [] }); r.ys.push(...ys); return r; };
  for (const j of J) { const s = j.up2 ? -1 : 1; // limbs hang down (-y goes to the child); the torso child goes up
    const ya = [], yb = []; for (let i = 0; i <= j.rows; i++) { const k = i / j.rows; const y = s * (j.up - (j.up + j.dn) * k); ya.push(j.at.y + y); yb.push(y); } reg(j.A, ya).js.push({ j, side: 0, s }); reg(j.B, yb).js.push({ j, side: 1, s }); }
  const L = []; for (const [m, r] of M) { const g = slice(m.geometry, r.ys); m.geometry = g; const p = g.attributes.position, n = g.attributes.normal; p.setUsage(THREE.DynamicDrawUsage); L.push({ m, js: r.js, p0: p.array.slice(), n0: n.array.slice(), p, n, last: '' }); }
  c.soft = { on: true, L, apply() { for (const e of L) { const { p, n, p0, n0 } = e; const key = e.js.map(q => q.j.joint.quaternion.toArray().map(x => x.toFixed(4)).join()).join('|'); if (key === e.last) continue; e.last = key; p.array.set(p0); n.array.set(n0);
        for (const { j, side, s } of e.js) { Q.copy(j.joint.quaternion); if (Math.abs(Q.w) > 0.99999) continue; QI.copy(Q).invert(); const ox = side ? 0 : j.at.x, oy = side ? 0 : j.at.y, oz = side ? 0 : j.at.z; const lo = j.up + j.dn;
          for (let i = 0; i < p.count; i++) { const y = p0[i * 3 + 1] - oy; const w = sst((j.up - s * y) / lo); if (side ? w >= 0.9999 : w <= 0.0001) continue; const q = I.identity().slerp(Q, w); if (side) q.premultiply(QI); // child frame = q^-1 * slerp
            v.set(p0[i * 3] - ox, y, p0[i * 3 + 2] - oz).applyQuaternion(q); nn.set(n0[i * 3], n0[i * 3 + 1], n0[i * 3 + 2]).applyQuaternion(q); p.array[i * 3] = v.x + ox; p.array[i * 3 + 1] = v.y + oy; p.array[i * 3 + 2] = v.z + oz; n.array[i * 3] = nn.x; n.array[i * 3 + 1] = nn.y; n.array[i * 3 + 2] = nn.z; } }
        p.needsUpdate = n.needsUpdate = true; } } }; return c.soft; }
