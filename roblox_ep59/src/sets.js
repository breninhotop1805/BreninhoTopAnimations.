import * as S59 from './sets59.js'; export * from './sets59.js';
export const NS = ['mercado', 'dentro', 'estrada'];
export const SETS = Object.fromEntries(NS.filter(k => S59[k]).map(k => [k, S59[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
