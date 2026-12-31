import * as Z64 from './zoo.js'; import * as M64 from './mini64.js'; export * from './zoo.js';
export const NS = ['zoo', 'costura', 'mesa', 'campo', 'santuario', 'la', 'saida']; const TD = { ...Z64, ...M64 };
export const SETS = Object.fromEntries(NS.filter(k => TD[k]).map(k => [k, TD[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
