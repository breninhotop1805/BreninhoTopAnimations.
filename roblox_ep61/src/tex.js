// EP47 TEXTURE ENGINE: every surface of the world and every garment carries a real material (Poly Haven CC0, repainted and made neutral, so the colour
// still comes from us). Two texture arrays: a = architecture/nature (1024), b = cloth (512). cor = sqrt(colour ratio / 4), rel = normal xy + ambient occlusion.
import * as THREE from 'three';
export const TXN = {"a": ["reboco", "liso", "tijolo", "tijpint", "taco", "deck", "tabuaV", "siding", "tora", "veio", "paral", "leque", "bloco", "rustica", "telha", "ardosia", "rocha", "penhasco", "grama", "folhas", "terra", "areia", "casca", "piso", "laje", "ferro", "damasco", "onda", "xadrez", "azulejo", "listra", "bolinha", "ripado", "hexa", "florido"], "b": ["jeans", "malha", "la", "couro", "cotele", "feltro", "juta", "linho", "trico", "teddy", "toalha", "waffle"]};
// units of the world covered by one tile, relief strength, roughness
const CFG = { reboco: [13, 0.9], liso: [10, 0.8], tijolo: [5.2, 1], tijpint: [6, 1], taco: [8, 0.8, 0.62], deck: [9, 0.9, 0.7], tabuaV: [6, 0.9], siding: [5.6, 1], tora: [8, 1], veio: [4.6, 0.8, 0.72], paral: [7.5, 1.1], leque: [11, 1.1], bloco: [9, 1.1], rustica: [8, 1.1], telha: [9, 1.1], ardosia: [9, 1.1], rocha: [14, 1.2], penhasco: [18, 1.2], grama: [8, 0.8], folhas: [8, 1], terra: [10, 1], areia: [13, 0.9], casca: [5, 1.2], piso: [7, 0.9, 0.5], laje: [9, 0.9, 0.7], ferro: [7, 0.9, 0.55], damasco: [9, 0.6], onda: [11, 1.0], xadrez: [8, 0.8, 0.5], azulejo: [6, 0.9, 0.4], listra: [8, 0.5], bolinha: [7, 0.5], ripado: [6, 1], hexa: [7, 0.9, 0.5], florido: [8, 0.5],
  jeans: [1.5, 1], malha: [2.4, 1], la: [1.5, 1], couro: [1.8, 1, 0.55], cotele: [1.7, 1.1], feltro: [1.5, 1.2], juta: [1.5, 1], linho: [1.6, 1], trico: [1.4, 1.2], teddy: [2.4, 1.2], toalha: [1.4, 1.2], waffle: [1.3, 1.1] };
export const TXU = { tA: { value: null }, tAr: { value: null }, tB: { value: null }, tBr: { value: null }, uSC: { value: new Float32Array(64).fill(8) }, uRl: { value: new Float32Array(64).fill(1) }, uRg: { value: new Float32Array(64).fill(0.92) }, uTxK: { value: 1 }, uSt: { value: new Float32Array(64).fill(1) } };
globalThis.TXU = TXU;
export const idx = n => { const a = TXN.a.indexOf(n); if (a >= 0) return a; const b = TXN.b.indexOf(n); if (b >= 0) return 40 + b; throw new Error('textura? ' + n); };
export const NUV = { value: null };
export async function loadTex(aniso = 4) { { const ff = new FontFace('Letra', 'url(/assets/tex/letra.ttf)'); await ff.load(); document.fonts.add(ff); } { const t = await new THREE.TextureLoader().loadAsync('/assets/tex/nuvens.jpg'); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 1; NUV.value = t; } const J = TXN;
  const get = async (f, n, S) => { const im = await createImageBitmap(await (await fetch('/assets/tex/' + f + '.jpg')).blob()); const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); const D = new Uint8Array(S * S * 4 * n); for (let i = 0; i < n; i++) { g.drawImage(im, i % 4 * S, Math.floor(i / 4) * S, S, S, 0, 0, S, S); D.set(g.getImageData(0, 0, S, S).data, i * S * S * 4); } im.close?.();
    const t = new THREE.DataArrayTexture(D, S, S, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t; };
  [TXU.tA.value, TXU.tAr.value, TXU.tB.value, TXU.tBr.value] = await Promise.all([get('a_cor', J.a.length, 1024), get('a_rel', J.a.length, 1024), get('b_cor', J.b.length, 512), get('b_rel', J.b.length, 512)]);
  for (const n of [...J.a, ...J.b]) { const i = idx(n), c = CFG[n] || [8, 1]; TXU.uSC.value[i] = c[0]; TXU.uRl.value[i] = c[1]; TXU.uRg.value[i] = c[2] ?? 0.92; TXU.uSt.value[i] = 1; } }
// surface code for the builder: tx('telha', { s: scale 0..4 (1, .5, 2, .33, 3), r: 1 = turned 90 deg })
const SX = [1, 0.5, 2, 0.33, 3];
export const tx = (n, o = {}) => 100 + idx(n) + 64 * (o.s ? SX.indexOf(o.s) : 0) + (o.r ? 0.25 : 0);
// old surface codes -> materials
export const OLD = { 1: ['tijolo'], 2: ['veio'], 5: ['bloco'], 6: ['telha'], 8: ['penhasco'], 9: ['laje'], 13: ['bloco'], 15: ['piso'], 17: ['taco', { r: 1 }], 18: ['veio', { r: 1 }], 19: ['tabuaV'], 4: ['linho'], 20: ['juta'], 21: ['liso'], 22: ['reboco'], 23: ['reboco'], 0: ['liso', { s: 0.5 }] };
export const TXG = `
#ifndef SE
#define SE(c) for (int i_ = (c) ? 1 : 0; i_ > 0; i_--)
#endif
uniform highp sampler2DArray tA, tAr, tB, tBr; uniform float uSC[64], uRl[64], uRg[64], uTxK, uSt[64]; vec3 txC, txD; float txA, txR;
void txN(float L, vec3 c, vec3 r, vec2 a, vec2 b, vec3 ex, vec3 ey, vec3 N, float w){ vec3 q1 = cross(ey, N), q0 = cross(N, ex); vec3 T = q1 * a.x + q0 * b.x, B = q1 * a.y + q0 * b.y; float d = max(dot(T, T), dot(B, B)); float s = d < 1e-20 ? 0.0 : inversesqrt(d); r.xy = r.xy * 2.0 - 1.0; c = c * c * 4.0; c = mix(vec3(dot(c, vec3(0.3, 0.5, 0.2))), c, uSt[int(L)]); txC += w * c; txD += w * s * (T * r.x - B * r.y); txA += w * r.z; }
// per pixel layer (clothes painted in the atlas): explicit gradients
void txS(float L, vec2 u, vec2 a, vec2 b, vec3 ex, vec3 ey, vec3 N, float w){ vec3 c = textureGrad(tB, vec3(u, L - 40.0), a, b).rgb, r = textureGrad(tBr, vec3(u, L - 40.0), a, b).rgb; txN(L, c, r, a, b, ex, ey, N, w); }
// same layer over the whole triangle: plain lookups (4 times faster here). Called for every pixel; the coordinates exist in all of them, so the mip is right at the borders too
void txP(float L, vec2 u, vec2 a, vec2 b, vec3 ex, vec3 ey, vec3 N, float w){ vec3 c = vec3(0.0), r = vec3(0.0); SE(w > 0.0 && L < 39.5) { c = texture(tA, vec3(u, L)).rgb; r = texture(tAr, vec3(u, L)).rgb; } SE(w > 0.0 && L > 39.5) { c = texture(tB, vec3(u, L - 40.0)).rgb; r = texture(tBr, vec3(u, L - 40.0)).rgb; } SE(w > 0.0) { txN(L, c, r, a, b, ex, ey, N, w); } }
vec2 txQ(vec2 u, float rot){ return rot > 0.5 ? vec2(u.y, -u.x) : u; }
void txGo(float L, float sc, float rot, vec3 p, vec3 dx, vec3 dy, vec3 n, vec3 uv, vec2 ux, vec2 uy, vec3 vp, vec3 N){ txC = vec3(0.0); txD = vec3(0.0); txA = 0.0; float k = 1.0 / (uSC[int(L)] * sc); vec3 ex = dFdx(-vp), ey = dFdy(-vp); N *= sign(dot(cross(ex, ey), N) + 1e-12); float qu = uv.z > 0.5 ? 1.0 : 0.0;
  vec3 w = pow(abs(n), vec3(6.0)); w /= w.x + w.y + w.z + 1e-6; w = max(w - 0.09, 0.0); w /= w.x + w.y + w.z + 1e-6; w *= 1.0 - qu;
  // first lookup: the piece's own drawing, or the x side of the projection
  vec2 u0 = qu > 0.5 ? uv.xy : vec2(p.z, -p.y), a0 = qu > 0.5 ? ux : vec2(dx.z, -dx.y), b0 = qu > 0.5 ? uy : vec2(dy.z, -dy.y);
  txP(L, txQ(u0, rot) * k, txQ(a0, rot) * k, txQ(b0, rot) * k, ex, ey, N, qu > 0.5 ? 1.0 : w.x);
  txP(L, txQ(p.xz, rot) * k, txQ(dx.xz, rot) * k, txQ(dy.xz, rot) * k, ex, ey, N, w.y);
  txP(L, txQ(vec2(p.x, -p.y), rot) * k, txQ(vec2(dx.x, -dx.y), rot) * k, txQ(vec2(dy.x, -dy.y), rot) * k, ex, ey, N, w.z); }
`;
// per-vertex uv in world units (xy) + mode (1 = uv, 0 = projected by the normal). Boxes and prisms keep the drawing aligned with the piece even when it is turned.
const v_ = new THREE.Vector3(), a_ = new THREE.Vector3(), b_ = new THREE.Vector3();
export function uvOf(g, S, O) { const t = g.type || '', P = g.attributes.position, n = P.count, U = new Float32Array(n * 3); const src = g.attributes.uv; const prm = g.parameters;
  if (/Cylinder|Cone/.test(t) && src && prm) { const R = Math.max(prm.radiusTop ?? prm.radius ?? 1, prm.radiusBottom ?? prm.radius ?? 1) * (Math.abs(S.x) + Math.abs(S.z)) / 2, H = prm.height * Math.abs(S.y); const C = Math.max(0.5, Math.round(2 * Math.PI * R * 2) / 2); const hz = i => Math.abs(P.getY(i));
    for (let i = 0; i < n; i += 3) { const same = Math.abs(P.getY(i) - P.getY(i + 1)) < 1e-5 && Math.abs(P.getY(i) - P.getY(i + 2)) < 1e-5; for (let q = i; q < i + 3; q++) { if (same) { U[q * 3] = P.getX(q) * S.x + O.x; U[q * 3 + 1] = P.getZ(q) * S.z + O.z; } else { U[q * 3] = src.getX(q) * C + O.x; U[q * 3 + 1] = (1 - src.getY(q)) * H - O.y; } U[q * 3 + 2] = 1; } } return U; }
  if (!/Box|Extrude|Plane|Shape/.test(t)) return U;
  for (let i = 0; i < n; i += 3) { v_.fromBufferAttribute(P, i).multiply(S); a_.fromBufferAttribute(P, i + 1).multiply(S).sub(v_); b_.fromBufferAttribute(P, i + 2).multiply(S).sub(v_); a_.cross(b_); const x = Math.abs(a_.x), y = Math.abs(a_.y), z = Math.abs(a_.z); const k = y >= x && y >= z ? 1 : x >= z ? 0 : 2;
    for (let q = i; q < i + 3; q++) { const X = P.getX(q) * S.x + O.x, Y = P.getY(q) * S.y + O.y, Z = P.getZ(q) * S.z + O.z; U[q * 3] = k === 0 ? Z : X; U[q * 3 + 1] = k === 1 ? Z : -Y; U[q * 3 + 2] = 1; } } return U; }
// ---- any standard material (plastic props, hats, skin): projected in the piece's own space, so nothing swims when it moves
export function tecido(m, name, o = {}) { if (m.userData.txd) return m; m.userData.txd = name; const ob = m.onBeforeCompile, ck = m.customProgramCacheKey(); const U = { uLy: { value: 0 }, uLs: { value: o.s ?? 1 }, uLk: { value: o.k ?? 1 }, uLc: { value: o.c ?? 1 }, uLr: { value: o.r ? 1 : 0 } }; m.userData.uT = U; m.userData.nome = name;
  m.onBeforeCompile = function (s, r) { ob.call(this, s, r); U.uLy.value = idx(name); Object.assign(s.uniforms, TXU, U); s.vertexShader = 'varying vec3 vTp, vTn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTp = position; vTn = normal;\n#ifdef USE_INSTANCING\n vTp *= length(instanceMatrix[1].xyz);\n#endif\n');
    s.fragmentShader = 'varying vec3 vTp, vTn; uniform float uLy, uLs, uLk, uLc, uLr;\n' + TXG + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { txGo(uLy, uLs, uLr, vTp, dFdx(vTp), dFdy(vTp), normalize(vTn), vec3(0.0), vec2(0.0), vec2(0.0), vViewPosition, normalize(vNormal)); diffuseColor.rgb *= mix(vec3(1.0), txC, uLc) * mix(1.0, txA, 0.7 * uLc); }').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + txD * uLk * uRl[int(uLy)]);'); };
  m.customProgramCacheKey = () => ck + '|tecido'; m.needsUpdate = true; return m; }
// ---- clothes of the body: the cloth of each pixel comes from the G channel of the bump atlas (0 = skin), drawn in atlas space (never swims with the bend)
export function roupa(m) { const ob = m.onBeforeCompile, ck = m.customProgramCacheKey(); m.onBeforeCompile = function (s, r) { ob.call(this, s, r); Object.assign(s.uniforms, TXU);
    s.fragmentShader = TXG + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n vec3 rpD = vec3(0.0); { ivec2 bz = textureSize(bumpMap, 0); float q = floor(texelFetch(bumpMap, ivec2(clamp(vMapUv, 0.0, 0.999) * vec2(bz)), 0).g * 255.0 / 6.0 + 0.5); SE(q > 0.5) { float L = 39.0 + q; vec2 u = vMapUv * 11.0, a = dFdx(vMapUv) * 11.0, b = dFdy(vMapUv) * 11.0; float k = 1.0 / uSC[int(L)]; vec3 ex = dFdx(-vViewPosition), ey = dFdy(-vViewPosition); vec3 N = normalize(vNormal); N *= sign(dot(cross(ex, ey), N) + 1e-12); txC = vec3(0.0); txD = vec3(0.0); txA = 0.0; SE(max(dot(a, a), dot(b, b)) < 4.0) { txS(L, u * k, a * k, b * k, ex, ey, N, 1.0); diffuseColor.rgb *= txC * mix(1.0, txA, 0.7); rpD = txD * uRl[int(L)] * 0.9; } } }').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + rpD);'); };
  m.customProgramCacheKey = () => ck + '|roupa'; return m; }
