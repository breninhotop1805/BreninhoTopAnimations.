import { asilo, quarto, passado } from './sets51.js'; export * from './sets51.js';
export const SETS = { asilo, quarto, passado };
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
