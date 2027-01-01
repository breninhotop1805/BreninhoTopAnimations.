import * as S57 from './sets57.js'; export * from './sets57.js';
export const NS = ['predio', 'livro'];
export const SETS = Object.fromEntries(NS.filter(k => S57[k]).map(k => [k, S57[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
