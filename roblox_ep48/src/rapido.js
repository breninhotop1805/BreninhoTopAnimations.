// SAME IMAGE, LESS WORK (the software renderer runs BOTH sides of every `if`; only loops really skip, so SE(c) is an `if` that skips):
// a light that is off or behind the surface adds nothing, so its shadow lookup and shading are skipped; shadow texels are read directly.
import * as THREE from 'three';
const C = THREE.ShaderChunk; const put = (k, a, b, all) => { if (!C[k].includes(a)) throw new Error('rapido: ' + k + ' ' + a.slice(0, 40)); C[k] = all ? C[k].replaceAll(a, b) : C[k].replace(a, b); };
put('lights_fragment_begin', 'RE_Direct( directLight, geometryPosition', 'SE( directLight.visible && LADO ) RE_Direct( directLight, geometryPosition', true);
for (const [q, fim] of [['getPointShadow', 'pointLightShadow.shadowCameraFar )'], ['getShadow( spotShadowMap', 'vSpotLightCoord[ i ] )'], ['getShadow( directionalShadowMap', 'vDirectionalShadowCoord[ i ] )']]) { const L = C.lights_fragment_begin, i = L.indexOf('directLight.color *= ( directLight.visible && receiveShadow ) ? ' + q), j = L.indexOf(' : 1.0;', i); if (i < 0 || j < 0) throw new Error('rapido: ' + q); C.lights_fragment_begin = L.slice(0, i) + 'SE( directLight.visible && receiveShadow && LADO ) directLight.color *= ' + L.slice(i + 'directLight.color *= ( directLight.visible && receiveShadow ) ? '.length, j) + ';' + L.slice(j + 7); }
C.common = '#ifndef SE\n#define SE(c) for (int i_ = (c) ? 1 : 0; i_ > 0; i_--)\n#endif\n' + C.common;
C.lights_fragment_begin = '#ifdef USE_CLEARCOAT\n#define LADO true\n#else\n#define LADO dot( geometryNormal, directLight.direction ) > 0.0\n#endif\n' + C.lights_fragment_begin;
put('shadowmap_pars_fragment', 'if ( frustumTest ) {', 'SE( frustumTest ) {');
{ const s = C.shadowmap_pars_fragment, i = s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i); if (i < 0 || j < 0) throw new Error('rapido: sombra');
  const T = (x, y) => `step( z, unpackRGBAToDepth( texelFetch( shadowMap, clamp( b + ivec2( ${x}, ${y} ), ivec2( 0 ), mx ), 0 ) ) )`;
  C.shadowmap_pars_fragment = s.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 q = shadowCoord.xy * shadowMapSize + 0.5; vec2 f = fract( q ); ivec2 b = ivec2( floor( q ) ) - 1, mx = ivec2( shadowMapSize ) - 1; float z = shadowCoord.z;
			vec4 r0 = vec4( ${[-1, 0, 1, 2].map(x => T(x, -1)).join(', ')} ), r1 = vec4( ${[-1, 0, 1, 2].map(x => T(x, 0)).join(', ')} ), r2 = vec4( ${[-1, 0, 1, 2].map(x => T(x, 1)).join(', ')} ), r3 = vec4( ${[-1, 0, 1, 2].map(x => T(x, 2)).join(', ')} );
			vec4 c = vec4( 1.0 - f.x, 1.0, 1.0, f.x ); shadow = ( dot( r0, c ) * ( 1.0 - f.y ) + dot( r1, c ) + dot( r2, c ) + dot( r3, c ) * f.y ) * ( 1.0 / 9.0 );
		` + s.slice(j); }
