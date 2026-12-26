// key words painted red in the subtitles (asked back on 24/12/2026): nouns/verbs that carry the sentence, never two in a row
const S = `superpoder ridículo nó asas força tremeu fumaça riu nuvem ninguém fila capitão poderes some normal trânsito asfalto soltaram velhinho garganta tossiu fogo sumiu amarrado abraço parede sorriso apagou camisa sapato cadarço botão tudo médico dedo umbigo voando bexiga relógio torre roubado raio gelo murcho raiva medo nunca força cima maior segurando soltando fresta olho gigante desfazer`.split(/\s+/);
const R = new Set(S);
export function markRed(W) { let last = -9; W.forEach((w, i) => { const k = w.w.replace(/["“”()]/g, ''); w.r = R.has(k) && i - last > 2; if (w.r) last = i; }); return W; }
