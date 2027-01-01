import * as A65 from './sitio.js'; import * as B65 from './lugares.js'; export { VAR, LAM, ARV, PORTA, ondaP } from './sitio.js'; export { JAN, TR } from './lugares.js';
export const NS = ['sitio', 'igreja', 'trilhos', 'prato', 'sonho']; const TD = { ...A65, ...B65 };
export const SETS = Object.fromEntries(NS.map(k => [k, TD[k]]));
export function buildSets(C, only) { const S = {}; for (const [k, f] of Object.entries(SETS)) if (!only || only.includes(k)) S[k] = f(C); return S; }
