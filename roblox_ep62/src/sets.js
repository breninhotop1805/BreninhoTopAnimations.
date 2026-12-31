import * as D62 from './demo.js'; import { livro, banho, feira } from './mini62.js'; export * from './demo.js';
export const NS = ['rua', 'livro', 'banho', 'feira']; const TD = { ...D62, livro, banho, feira };
export const SETS = Object.fromEntries(NS.filter(k => TD[k]).map(k => [k, TD[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
