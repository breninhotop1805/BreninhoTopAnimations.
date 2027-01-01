import * as Q61 from './quintal.js'; import { bosque } from './sets60.js'; export * from './quintal.js';
export const NS = ['quintal']; const TD = { ...Q61, bosque };
export const SETS = Object.fromEntries(NS.filter(k => TD[k]).map(k => [k, TD[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
