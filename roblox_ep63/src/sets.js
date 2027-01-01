import * as D63 from './demo.js'; import * as M63 from './mini63.js'; export * from './demo.js';
export const NS = ['casa', 'dial', 'pizzas', 'galeria', 'ceu', 'loja', 'xic', 'nariz', 'cela', 'novela']; const TD = { ...D63, ...M63 };
export const SETS = Object.fromEntries(NS.filter(k => TD[k]).map(k => [k, TD[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
