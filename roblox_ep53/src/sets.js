import * as S53 from './sets53.js'; export * from './sets53.js';
export const SETS = Object.fromEntries(['torre', 'quarto', 'escada', 'escadaq', 'corredor', 'corredorq', 'cofre', 'telhado', 'placar', 'almoco', 'bolso', 'balanca', 'corte', 'bercinho'].map(k => [k, S53[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
