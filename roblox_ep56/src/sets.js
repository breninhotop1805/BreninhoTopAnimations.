import * as S02 from './sets02.js'; export * from './sets02.js';
export const NS = ['casa', 'rua', 'beco', 'banheiro', 'quarto', 'telhado', 'torre', 'poco', 'mar', 'praia', 'globo', 'calend', 'desenho', 'numeros', 'branco', 'racha'];
export const SETS = Object.fromEntries(NS.filter(k => S02[k]).map(k => [k, S02[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
