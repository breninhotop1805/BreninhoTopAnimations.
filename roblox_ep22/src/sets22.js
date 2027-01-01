// EP22 "Pensamentos" — sets (each a 360° world or a closed room):
//  world : the EP16 town by DAY (plaza + fountain + clock tower, PREFEITURA with balcony, ESCOLA front, houses, hills, sea)
//  aula  : the classroom (EP10): 3 rows x 4 desks, students face the board (-z). HIM = row 1 col 1, LIA = row 2 col 1 (right behind him).
//  corr  : the school corridor with lockers (EP10)       patio : the school yard (EP10) with benches
//  coz   : the sunny yellow kitchen (EP8) for breakfast  profs : the teachers' room (EP14)
import * as THREE from 'three';
import { SC } from './kit.js';
import { buildSets16, WD } from './sets16.js';
import { classroom, corridor, yard } from './sets10.js';
import { aurKitchen, AK } from './sets8.js';
import { teachers, PR } from './sets14.js';
export { WD, AK, PR };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const CL = { seat: (row, col) => ({ x: -6.9 + col * 4.6, z: 1.0 + row * 5.4 + 1.85, dz: 1.0 + row * 5.4, ry: Math.PI }), HIM: [1, 1], LIA: [2, 1] };
function aula22() { const s = classroom(); s.name = 'aula'; s.userData.board.set(['PORTUGUÊS'], 1); s.updateMatrixWorld(true); s.traverse(o => { if (o.set && o.isGroup && !s.userData.clock && o !== s.userData.board) { const p = o.getWorldPosition(V(0, 0, 0)); if (Math.abs(p.x - 9) < 0.05 && Math.abs(p.y - 8.9) < 0.05) s.userData.clock = o; } });
  s.userData.reset = () => { s.userData.board.set(['PORTUGUÊS'], 1); }; return s; }
export function buildSets22() { const w16 = buildSets16(); const S = { world: w16.world, aula: aula22(), corr: corridor(), patio: yard(), coz: aurKitchen(), profs: teachers() }; S.corr.name = 'corredor'; S.patio.name = 'patio'; S.coz.name = 'cozinha'; return S; }
