// EP34 "O trem que volta dez minutos" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { VG, CB, EDGE, RIM, FAR, railP, railA, NC, GAP } from './sets34.js'; import { CT } from './props34.js';
import { SP } from './crowd34.js';
import { run2, walk2, go, plant, flail, kneelDrop } from './move25.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function makeShots(ctx) { const { C, S, P, CRW, SU, SCR, FX, camera, grade, bloom, bokeh, LAG } = ctx; const SHOTS_ = []; let NI = 0; const at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
