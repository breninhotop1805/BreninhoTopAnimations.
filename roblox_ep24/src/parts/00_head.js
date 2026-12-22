// EP24 "O monstro da montanha" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { EN, SA, JA, terr } from './sets24.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function makeShots(ctx) { const { C, S, P, M, FX, camera, grade, bloom, bokeh } = ctx; const SHOTS_ = []; let NI = 0; const at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
