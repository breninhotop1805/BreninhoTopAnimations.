// EP37 "O Contador" — shots. Each shot shows its phrase literally; cut ~1 frame before the word; every action is still going when the cut comes.
import * as THREE from 'three';
import { alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { hs, PR, TEL } from './mundo37.js'; import { SOT, BEC, seta } from './sets37.js'; import { UC, CT } from './contador.js';
import { SP } from './crowd37.js';
import { run3, walk3, go, jog, flail3, land, tumble, sit3, lap3, sobDrops, ball } from './move35.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function makeShots(ctx) { const { BRU, C, S, P, CRW, FX, camera, grade, bloom, bokeh, LAG } = ctx; const SHOTS_ = []; let NI = 0; const at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
