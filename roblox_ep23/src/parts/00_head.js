// EP23 "O poço" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { polar, PC, P2, GW, stairAt, bridgeAt } from './sets23.js';
import { BK, rope, tube } from './props23.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const mergeG = L => mergeGeometries(L, false);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function makeShots(ctx) { const { C, S, P, FX, camera, grade, bloom, bokeh } = ctx; const SHOTS_ = []; let NI = 0; const at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
