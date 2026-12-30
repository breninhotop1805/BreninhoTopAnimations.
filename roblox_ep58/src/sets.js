import * as S58 from './sets58.js'; export * from './sets58.js';
export const NS = ['rua', 'viagem', 'lar', 'sala', 'caderno'];
export const SETS = Object.fromEntries(NS.filter(k => S58[k]).map(k => [k, S58[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
