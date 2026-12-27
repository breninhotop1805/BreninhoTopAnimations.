// key words painted red in the subtitles (asked back on 24/12/2026): nouns/verbs that carry the sentence, never two in a row
const S = `empurrou paraquedas relaxa altura troféu dividir lanche refrigerante volta funciona príncipe avesso antena nuvem janela piloto maior pão direção calça voando sombra cair ninguém peneira despenca estico sorriso inteiro quinhentos sacudiu fuuuuush quatrocentos arroto pódio mudo céu carinho vazia farelo polo tira escapa explode primeira levanto assustadora tampa gansos`.split(/\s+/);
const R = new Set(S);
export function markRed(W) { let last = -9; W.forEach((w, i) => { const k = w.w.replace(/["“”()]/g, ''); w.r = R.has(k) && i - last > 2; if (w.r) last = i; }); return W; }
