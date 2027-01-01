import { ceu, estadio, casa, polo } from './sets50.js'; export * from './sets50.js';
export const SETS = { ceu, estadio, casa, polo };
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
