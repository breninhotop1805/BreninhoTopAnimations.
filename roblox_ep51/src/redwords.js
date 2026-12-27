// key words painted red in the subtitles (asked back on 24/12/2026): nouns/verbs that carry the sentence, never two in a row
const S = `rasgou lixo nada cinquenta avião flutua espirra super-heróis prédio invisível bingo esquece parceiro sorri derrubar lei paredes velho tranca robô demolição bola grito telhado iogurte mesa costuro perdido acende bengala azeitona tornozelo crec joelho chave flutuando ganhando andador tropeço cima nariz atchim foguete segura afundam tremem solta sentado carro aplaudindo menino lembra orgulhoso noite capa coçar dedinhos inscreve pote`.split(/\s+/);
const R = new Set(S);
export function markRed(W) { let last = -9; W.forEach((w, i) => { const k = w.w.replace(/["“”()]/g, ''); w.r = R.has(k) && i - last > 2; if (w.r) last = i; }); return W; }
