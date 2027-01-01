// v11 (4 new references, 30/12): vivid colour. ACES washed every light colour (pastel). Hue-keeping curve: the ratio between channels survives, only the peak is rolled off, soft contrast in the mids.
// Imported before any material is compiled; replaces the body of ACESFilmicToneMapping (used by OutputPass).
import * as THREE from 'three';
const C = THREE.ShaderChunk, k = 'tonemapping_pars_fragment', a = C[k].indexOf('vec3 ACESFilmicToneMapping'); if (a < 0) throw new Error('cor11'); let i = C[k].indexOf('{', a), n = 0, j = i; for (; j < C[k].length; j++) { if (C[k][j] === '{') n++; if (C[k][j] === '}' && --n === 0) break; }
C[k] = C[k].slice(0, a) + `vec3 ACESFilmicToneMapping( vec3 color ) {
	color = max( color * toneMappingExposure * 0.84 * vec3( 0.945, 1.0, 1.13 ), 0.0 ); /* whites really white: the warm key used to paint skin, hat and wall cream */
	float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
	/* contrast round middle grey, on luminance only: hue and purity stay */
	float l2 = 0.20 * pow( max( l, 1e-5 ) / 0.20, 1.16 ); color *= mix( l2 / max( l, 1e-5 ), 1.0, smoothstep( 0.35, 1.2, l ) * 0.6 );
	/* purity: near-neutral goes to neutral, coloured goes to pure: clean white next to vivid colour is the look of the references */
	float mx = max( color.r, max( color.g, color.b ) ), mn = min( color.r, min( color.g, color.b ) ); float s = ( mx - mn ) / max( mx, 1e-4 ); float g = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ); color = max( mix( vec3( g ), color, mix( 0.45, 1.0 + 0.30 * ( 1.0 - 0.8 * s ), smoothstep( 0.10, 0.42, s ) ) ), 0.0 );
	/* shoulder on the peak */
	float p = max( color.r, max( color.g, color.b ) ); const float st = 0.68; if ( p > st ) { float d = 1.0 - st; float np = 1.0 - d * d / ( p + d - st ); color *= np / p; color = mix( color, vec3( np ), 1.0 - 1.0 / ( 0.10 * ( p - np ) + 1.0 ) ); }
	return color; }` + C[k].slice(j + 1);
