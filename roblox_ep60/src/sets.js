import * as LD from './ladeira.js'; import * as S60 from './sets60.js'; import * as CZ from './casa60.js'; export * from './ladeira.js'; export * from './casa60.js';
export const NS = ['ladeira', 'lar']; const TD = { ...LD, ...S60, ...CZ };
export const SETS = Object.fromEntries(NS.filter(k => TD[k]).map(k => [k, TD[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
