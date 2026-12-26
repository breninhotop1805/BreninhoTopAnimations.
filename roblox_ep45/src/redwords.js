// key words painted red in the subtitles (asked back on 24/12/2026): nouns/verbs that carry the sentence, never two in a row
const S = `monstro bateu dormir pior oito três tremendo bonequinho descobri maior ninguém voltou subindo lanterna desceu arranhado monstra ônibus dente medo fila mãos trinta reviradas arrancadas arregalados eco falhar tapete quebrado cem última respirava esconderam luz passagem força janela cima cartola abajur voz garras espelho esquecer fundo assustar barulho colchão`.split(/\s+/);
const R = new Set(S);
export function markRed(W) { let last = -9; W.forEach((w, i) => { const k = w.w.replace(/["“”()]/g, ''); w.r = R.has(k) && i - last > 2; if (w.r) last = i; }); return W; }
