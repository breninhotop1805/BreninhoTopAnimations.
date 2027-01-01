import { ilha } from './sets_ilha.js'; import { cozinha, farolIn, caverna, bocao, nova } from './sets_ep48.js'; export * from './sets_ilha.js'; export * from './sets_ep48.js'; export * from './mar.js';
export const SETS = { ilha, cozinha, farol: farolIn, caverna, bocao, nova };
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
