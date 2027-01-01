import * as A66 from './mundo66.js'; import * as B66 from './terra66.js'; export { FUN, TER } from './lug66.js';
export const NS = ['mar', 'fundo', 'gengiva', 'praia', 'sala', 'quintal', 'quarto']; const TD = { ...A66, ...B66 };
export const SETS = Object.fromEntries(NS.filter(k => TD[k]).map(k => [k, TD[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
