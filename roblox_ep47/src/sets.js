import { vila } from './sets_a.js'; import { casaIn, quarto, circo, ponte, rio, toca } from './sets_b.js'; export * from './sets_a.js'; export * from './sets_b.js';
export const SETS = { vila, casa: casaIn, quarto, circo, ponte, rio, toca };
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
