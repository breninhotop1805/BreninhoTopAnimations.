import * as S56 from './sets56.js'; export * from './sets56.js';
export const NS = ['praia', 'corte', 'balde', 'carro', 'fundo', 'estrada'];
export const SETS = Object.fromEntries(NS.filter(k => S56[k]).map(k => [k, S56[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
