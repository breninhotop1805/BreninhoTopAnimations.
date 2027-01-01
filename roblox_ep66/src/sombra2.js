// second, tight shadow map of the sun round what the camera looks at: contact shadows stay sharp in close-ups (the wide map alone showed steps under the hat brim).
// lib.js lights() adds U.sun2 (intensity 0, casts shadow); rapido.js must be imported first.
import * as THREE from 'three';
const C = THREE.ShaderChunk; { const L = C.lights_fragment_begin, a = 'SE( directLight.visible && receiveShadow && LADO ) directLight.color *= getShadow( directionalShadowMap[ i ]', i = L.indexOf(a), j = L.indexOf(';', i); if (i < 0) throw new Error('sombra2'); const v = L.slice(i, j + 1); const f = k => `getShadow( directionalShadowMap[ ${k} ], directionalLightShadows[ ${k} ].shadowMapSize, directionalLightShadows[ ${k} ].shadowBias, directionalLightShadows[ ${k} ].shadowRadius, vDirectionalShadowCoord[ ${k} ] )`;
  C.lights_fragment_begin = L.slice(0, i) + `#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
		SE( directLight.visible && receiveShadow && LADO ) { vec3 q1 = vDirectionalShadowCoord[ 1 ].xyz / vDirectionalShadowCoord[ 1 ].w; vec3 e1 = abs( q1 - 0.5 ); float w1 = 1.0 - smoothstep( 0.42, 0.49, max( e1.x, max( e1.y, e1.z ) ) ); float s0 = 0.0, s1 = 0.0; SE( w1 < 1.0 ) s0 = ${f(0)}; SE( w1 > 0.0 ) s1 = ${f(1)}; directLight.color *= mix( s0, s1, w1 ); }
		#else
		${v}
		#endif` + L.slice(j + 1); }
const f = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); const R = [4.5, 7, 11, 16];
export function sombraPerto(s, cam, foco) { const U = s.userData.U; const L = U?.sun2, S = U?.sun; if (!L) return; const D = Math.min(22, foco || 8); const r = R.find(q => q >= 0.72 * D) || 16; cam.updateMatrixWorld(true); cam.getWorldDirection(f); c.copy(cam.position).addScaledVector(f, D); d.copy(S.position).sub(S.target.position).normalize();
  a.set(0, 1, 0).cross(d).normalize(); b.copy(d).cross(a); const tx = 2 * r / 2048 * 8; const u = Math.round(c.dot(a) / tx) * tx, v = Math.round(c.dot(b) / tx) * tx, w = c.dot(d); c.copy(a).multiplyScalar(u).addScaledVector(b, v).addScaledVector(d, w); L.target.position.copy(c); L.position.copy(c).addScaledVector(d, 60); const k = L.shadow.camera; k.left = k.bottom = -r; k.right = k.top = r; k.updateProjectionMatrix(); L.shadow.normalBias = 0.012 + 0.003 * r; L.target.updateMatrixWorld(true); L.updateMatrixWorld(true); }
