import { zoo, zoon, floresta, escritorio } from './sets52.js'; export * from './sets52.js';
export const SETS = { zoo, zoon, floresta, escritorio };
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
