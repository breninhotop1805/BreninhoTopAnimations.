import { lar, coz, esc } from './sets49.js'; export * from './sets49.js';
export const SETS = { lar, coz, esc };
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
