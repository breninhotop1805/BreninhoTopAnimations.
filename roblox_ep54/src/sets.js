import * as S54 from './sets54.js'; export * from './sets54.js';
export const SETS = Object.fromEntries(['rua', 'cozinha', 'hall', 'caixinha', 'livro', 'barbearia', 'bercario', 'arena'].map(k => [k, S54[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
