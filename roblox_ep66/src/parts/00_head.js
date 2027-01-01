// EP54 "Cem vidas". Each shot shows its phrase literally; cut ~1 frame before the word; the action is still going at the cut.
import * as THREE from 'three';
import { alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, reach, springE } from './act.js';
import { Bd as Bd9, cyl as cyl9 } from './base.js'; import { tx as tx9 } from './tex.js';
import { pose15, POSE15 } from './poses15.js';
import { hs } from './base.js'; import * as G_ from './sets.js'; import { distMao } from './qa44.js'; import * as P_ from './props.js';
import { run3, walk3, go, jog, flail3, land, tumble, sit3, lap3, sobDrops, ball } from './move35.js';

import * as BC_ from './bichos.js'; import { pose as pose11 } from './cam11.js'; import * as F11 from './fisica11.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function makeShots(ctx) { const { MAR_, B, LABS, C, S, P, U38, FX, camera, grade, bloom, bokeh, LAG } = ctx; const SHOTS_ = []; let NI = 0; let at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
