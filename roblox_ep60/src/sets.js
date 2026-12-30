import * as S59 from './sets59.js'; import * as S60 from './sets60.js'; export * from './sets59.js';
export const NS = ['bosque', 'mercado', 'dentro', 'estrada']; const TD = { ...S59, ...S60 };
export const SETS = Object.fromEntries(NS.filter(k => TD[k]).map(k => [k, TD[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
