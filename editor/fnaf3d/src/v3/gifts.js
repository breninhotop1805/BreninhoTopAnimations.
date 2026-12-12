// Video 5 — minijogo 8-bit "GIVE GIFTS, GIVE LIFE" (releitura propria no estilo Atari): sala escura com moldura roxa,
// 4 criancas cinzas com presentes; a Puppet flutua de uma em uma e poe a mascara (Freddy, Bonnie, Chica, Foxy).
// Mundo em "pixels de jogo" 160 x 120; camera { cx, cy, px } (px = tamanho do pixel na tela).
const PAL = { k: '#000000', w: '#f2f2f2', g: '#8e8e8e', G: '#5c5c5c', s: '#c9c9c9', d: '#2a2a2a', m: '#e86ea0', p: '#6b2fb5', P: '#8f55d8', y: '#ffd21e',
  b: '#7a4318', B: '#a8662c', t: '#c99a5e', h: '#141414', u: '#4a52c8', U: '#7b86ee', o: '#ff8a1e', r: '#c41e2a', R: '#8a1218', e: '#3a3a3a' };
const KID = ['....GGGG....', '...GggggG...', '...GgkgkG...', '...GggggG...', '....GggG....', '..GGGGGGGG..', '.GgGGGGGGgG.', '.Gg.GGGG.gG.', '.Gg.GGGG.gG.', '....GGGG....', '....GG.GG...', '...GGG.GGG..'];
const HEADS = {
  fred: ['..b.hhhh.b..', '.bbbhhhhbbb.', '.bbwkbbkwbb.', '.bbbbttbbbb.', '..bbtkktbb..'],
  bon: ['..UU....UU..', '..uu....uu..', '.uuuuuuuuuu.', '.uuwkuukwuu.', '..uuummuuu..'],
  chi: ['...yy.yy....', '..yyyyyyyy..', '.yywkyykwyy.', '.yyyooooyyy.', '..yyyooyyy..'],
  fox: ['.r........r.', '.rrrrrrrrrr.', '.rrwkrrkwrr.', '.rrrrttrrrr.', '..rrtwwtrr..'] };
const PUP = ['...wwwww...', '..wwwwwww..', '..wkwwwkw..', '..wkwwwkw..', '..mwwwwwm..', '..wwkkkww..', '...wwwww...', '....ddd....', '..dddddddd.', '.dwdddddwd.', '.d.ddddd.d.', '.w.ddddd.w.', '.d.ddddd.d.', '...ddddd...', '...dd.dd...', '...dd.dd...'];
const GIFT = ['..y..y..', '...yy...', 'pppyyppp', 'PPPyyPPP', 'pppyyppp', 'PPPyyPPP'];
function spr(g, rows, x, y, px, a = 1) { g.globalAlpha = a; const w = rows[0].length;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const c = PAL[rows[j][i]]; if (!c) continue; g.fillStyle = c; g.fillRect(Math.round(x + i * px), Math.round(y + j * px), Math.ceil(px), Math.ceil(px)); }
  g.globalAlpha = 1; }
const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
export const KX = [34, 66, 98, 130], KY = 66;            // criancas (canto sup. esq. do sprite)
export const MASK_T = [46.3, 46.8, 47.3, 47.75];           // mascaras no ritmo da fala ("colocou", "mascaras", "outras", "criancas")
const ORDER = ['fred', 'bon', 'chi', 'fox'];
// posicao da Puppet: entra pela esquerda e para em cima de cada crianca um pouco antes da mascara
export function puppetAt(t) { let x = 4, y = 30;
  const stops = MASK_T.map((m, i) => [m - 0.32, KX[i] + 1]);
  if (t < stops[0][0]) x = lerp(-14, stops[0][1], sm((t - 45.2) / (stops[0][0] - 45.2)));
  else { x = stops[0][1]; for (let i = 1; i < 4; i++) if (t > stops[i - 1][0] + 0.18) x = lerp(stops[i - 1][1], stops[i][1], sm((t - stops[i - 1][0] - 0.18) / (stops[i][0] - stops[i - 1][0] - 0.18))); }
  y = 34 + 2.2 * Math.sin(t * 6); return [x, y]; }
export function draw(g, W, H, t, cam) {
  const { cx, cy, px } = cam; const X = x => W / 2 + (x - cx) * px, Y = y => H / 2 + (y - cy) * px;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  // moldura dupla roxa (sala)
  g.fillStyle = '#3b2fa8'; g.fillRect(X(4), Y(18), 152 * px, 92 * px); g.fillStyle = '#6a5cf0'; g.fillRect(X(5), Y(19), 150 * px, 90 * px); g.fillStyle = '#000'; g.fillRect(X(7), Y(21), 146 * px, 86 * px);
  // chao xadrez escuro
  for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#12102a' : '#1c1840'; g.fillRect(X(7 + i * 8.1), Y(88), 8.1 * px, 6 * px); g.fillStyle = i % 2 ? '#1c1840' : '#12102a'; g.fillRect(X(7 + i * 8.1), Y(94), 8.1 * px, 6 * px); }
  // titulo
  g.textAlign = 'center'; g.font = `bold ${Math.round(8 * px)}px monospace`;
  const title = t < MASK_T[0] - 0.05 ? 'GIVE GIFTS' : 'GIVE LIFE';
  g.fillStyle = Math.floor(t * 4) % 2 ? '#ffd21e' : '#ffffff'; g.fillText(title, X(80), Y(12));
  g.font = `bold ${Math.round(5 * px)}px monospace`; g.fillStyle = '#9fe870'; g.textAlign = 'right';
  const done = MASK_T.filter(m => t >= m).length; g.fillText(String(400 + 1000 * done).padStart(5, '0'), X(154), Y(116)); g.textAlign = 'left';
  // criancas (+ presente ao lado; mascara depois do toque)
  for (let i = 0; i < 4; i++) { const x = X(KX[i]), y = Y(KY);
    spr(g, GIFT, X(KX[i] + 12), Y(KY + 6), px);
    const on = t >= MASK_T[i]; const rows = on ? HEADS[ORDER[i]].concat(KID.slice(5)) : KID; spr(g, rows, x, y, px);
    if (on) { const k = (t - MASK_T[i]) / 0.35; if (k < 1) { g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = Math.max(1, px);   // anel de "vida"
      g.beginPath(); g.arc(X(KX[i] + 6), Y(KY + 3), (4 + 14 * k) * px, 0, 7); g.stroke(); } } }
  // Puppet
  const [qx, qy] = puppetAt(t); spr(g, PUP, X(qx), Y(qy), px);
}
// enquadramento: plano geral da sala; no fim aproxima o Freddy (crianca 0) pro match-cut com o rosto 3D
export function camAt(t, W, H) { const px0 = W / H > 1 ? W / 168 : W / 118; const hw = W / (2 * px0);
  const [qx] = puppetAt(t); const cx0 = hw < 78 ? Math.max(4 + hw - 3, Math.min(156 - hw + 3, qx + 6)) : 80;
  const z = sm((t - 47.95) / 0.7); return { cx: lerp(cx0, KX[0] + 6, z), cy: lerp(64, KY + 3, z), px: px0 * lerp(1, 4.8, z * z) }; }
