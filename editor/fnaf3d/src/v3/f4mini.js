// Video 6 — minijogo 8-bit do FNaF 4 (Noite 3), releitura propria no estilo Atari: calcada a noite (ceu azul, casas com
// janelas acesas, poste, cerca), o menino que chora anda pra direita ate a garota com a colecao de 3 bonequinhos
// (Toy Freddy, Toy Bonnie e a Toy Chica SEM BICO); caixa de fala; zoom no bonequinho da Toy Chica.
// Mundo em "pixels de jogo" 200 x 120; camera { cx, cy, px }.
const PAL = { k: '#000000', w: '#f2f2f2', g: '#9a9a9a', G: '#5e5e5e', c: '#5fd3ff', s: '#c9c9c9', d: '#2a2a2a', m: '#ff6fa8', M: '#c23c7a',
  n: '#6b3a1a', f: '#f1c49a', y: '#ffd21e', Y: '#e0a810', b: '#a0602a', B: '#6e3c14', h: '#141414', u: '#5a7cff', U: '#9fb2ff', o: '#ff8a1e', r: '#d8263a', t: '#e8e0c8' };
const KID_A = ['...GGGG...', '..GggggG..', '..GgkgkG..', '..GcggcG..', '..GcgggG..', '...GggG...', '..GGGGGG..', '.GgGGGGgG.', '.Gg.GG.gG.', '.Gg.GG.gG.', '...GGGG...', '...GG.GG..', '...GG.GG..', '..GGG.GGG.'];
const KID_B = KID_A.slice(0, 11).concat(['...GGGG...', '....GGG...', '...GGGG...']);
const GIRL = ['...nnnn...', '..nnnnnn..', '.nnffffnn.', '.nnfkfkfn.', '.nnffffnn.', '.nn.fmf.n.', '...mmmm...', '..mmmmmm..', '.fmmmmmmf.', '.f.mmmm.f.', '..mmmmmm..', '.mmmmmmmm.', '...f..f...', '...f..f...', '..MM..MM..'];
const GIRL_T = GIRL.slice(0, 7).concat(['..mmmmmm..', '.fmmmmmm.f', '...mmmm.f.', '..mmmmmm..', '.mmmmmmmm.', '...f..f...', '...f..f...', '..MM..MM..']);
// bonequinhos 7 x 9 (sobre um pezinho/base escura)
const FIG = {
  fred: ['..hhh..', '.hhhhh.', 'bBbbbBb', 'bUkbUkb', 'mbtttbm', '.bttb..', '.bbbbb.', '.b.b.b.', 'hhhhhhh'],
  bon: ['.U...U.', '.u...u.', 'uuuuuuu', 'uwkuwku', 'muuuuum', '.uttu..', '.uuuuu.', '.u.u.u.', 'hhhhhhh'],
  chi: ['..y.y..', '.yyyyy.', 'yyyyyyy', 'ykwykwy', 'mhthtmy', '.htthy.', '.yyyyy.', '.y.y.y.', 'hhhhhhh'] };   // Chica: olhos pretos, boca com dentes, SEM bico laranja
function spr(g, rows, x, y, px, a = 1) { g.globalAlpha = a; const w = rows[0].length;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const c = PAL[rows[j][i]]; if (!c) continue; g.fillStyle = c; g.fillRect(Math.round(x + i * px), Math.round(y + j * px), Math.ceil(px), Math.ceil(px)); }
  g.globalAlpha = 1; }
const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
export const T0 = 37.07, TWALK = [37.25, 39.55], KX0 = 10, KX1 = 118, GX = 132, FX = [146, 156, 166], GY = 92;   // GY = linha do chao
export const TSAY = 38.75, TZ = [40.55, 41.75];
export function kidX(t) { return lerp(KX0, KX1, sm((t - TWALK[0]) / (TWALK[1] - TWALK[0]))); }
const SAY = ['WHY ARE YOU CRYING?', "DON'T YOU LIKE MY", 'TOY COLLECTION?'];
export function draw(g, W, H, t, cam) {
  const { cx, cy, px } = cam; const X = x => W / 2 + (x - cx) * px, Y = y => H / 2 + (y - cy) * px, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.floor(X(x)), Math.floor(Y(y)), Math.ceil(w * px), Math.ceil(h * px)); };
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  // ceu em faixas (Atari) + estrelas + lua
  const sky = ['#05061a', '#080a26', '#0b0f33', '#101642', '#151c52'];
  for (let i = 0; i < 5; i++) R(-20, -20 + i * 14, 260, 14, sky[i]);
  for (let i = 0; i < 26; i++) { const sx = (i * 47) % 230 - 10, sy = (i * 29) % 46 - 12; if ((Math.floor(t * 3) + i) % 7) R(sx, sy, 1, 1, i % 3 ? '#cfd6ff' : '#fff6c8'); }
  R(160, -6, 10, 10, '#f6f0c8'); R(162, -8, 6, 1, '#f6f0c8'); R(162, 4, 6, 1, '#f6f0c8'); R(158, -4, 1, 6, '#f6f0c8'); R(170, -4, 1, 6, '#f6f0c8'); R(163, -3, 2, 2, '#d8d0a0');
  // casas (silhuetas) com janelas acesas
  const houses = [[-14, 46, 40, '#1b1638'], [30, 40, 46, '#221a44'], [82, 50, 36, '#1b1638'], [124, 38, 50, '#221a44'], [178, 48, 40, '#1b1638']];
  for (const [hx, hy, hw, col] of houses) { R(hx, hy, hw, GY - 10 - hy, col); for (let k = 0; k < hw / 2; k++) R(hx + k, hy - Math.min(k, hw - k) * 0.6, 2, Math.min(k, hw - k) * 0.6 + 1, col);
    for (let wx = hx + 6; wx < hx + hw - 8; wx += 13) for (let wy = hy + 8; wy < GY - 22; wy += 14) R(wx, wy, 6, 6, (wx + wy) % 3 ? '#ffd86a' : '#3a2f6a'); }
  // cerca
  R(-20, GY - 16, 260, 2, '#4a3a2a'); for (let fx = -18; fx < 240; fx += 6) R(fx, GY - 20, 2, 10, '#5c4832');
  // poste com halo
  const lx = 96; R(lx, GY - 52, 2, 52, '#4c4c5c'); R(lx - 4, GY - 54, 9, 3, '#6a6a7a');
  const lg = g.createRadialGradient(X(lx + 1), Y(GY - 50), 0, X(lx + 1), Y(GY - 30), 46 * px); lg.addColorStop(0, 'rgba(255,230,140,0.38)'); lg.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  // calcada (2 faixas) e meio-fio
  R(-20, GY - 10, 260, 10, '#3a3a48'); for (let sx = -20; sx < 240; sx += 16) R(sx, GY - 10, 1, 10, '#2a2a36');
  R(-20, GY, 260, 3, '#8a8a9a'); R(-20, GY + 3, 260, 40, '#121218'); for (let sx = -16; sx < 240; sx += 22) R(sx, GY + 12, 10, 2, '#d6c24a');
  // garota + colecao
  const told = t > TSAY; spr(g, told && Math.floor(t * 2.5) % 2 ? GIRL_T : GIRL, X(GX), Y(GY - 15), px);
  ['fred', 'bon', 'chi'].forEach((k, i) => spr(g, FIG[k], X(FX[i]), Y(GY - 9), px));
  // destaque piscando na Toy Chica (no zoom)
  if (t > TZ[1] - 0.2) { const on = Math.floor(t * 6) % 2; if (on) { g.strokeStyle = '#ff3a3a'; g.lineWidth = Math.max(1, px * 0.6); g.strokeRect(X(FX[2] - 1.5), Y(GY - 10.5), 10 * px, 12 * px); } }
  // menino chorando (2 quadros de passo; lagrimas pingando)
  const kx = kidX(t), walking = t > TWALK[0] && t < TWALK[1]; spr(g, walking && Math.floor(t * 7) % 2 ? KID_B : KID_A, X(kx), Y(GY - 14), px);
  for (let i = 0; i < 2; i++) { const ph = ((t * 1.6 + i * 0.5) % 1); R(kx + 3 + i * 3, GY - 10 + ph * 6, 1, 1, '#5fd3ff'); }
  // caixa de fala (texto datilografado)
  const zA = 1 - sm((t - TZ[0]) / 0.35);
  if (told && zA > 0.01) { g.globalAlpha = zA; const k = (t - TSAY) * 22; const bx = Math.max(cx - W / (2 * px) + 3, GX - 40), by = GY - 42;
    R(bx, by, 76, 24, '#000'); R(bx, by, 76, 1, '#fff'); R(bx, by + 23, 76, 1, '#fff'); R(bx, by, 1, 24, '#fff'); R(bx + 75, by, 1, 24, '#fff');
    g.fillStyle = '#fff'; g.font = `bold ${Math.round(4.6 * px)}px monospace`; g.textAlign = 'left'; g.textBaseline = 'top';
    let left = Math.floor(k); SAY.forEach((s, i) => { const n = Math.max(0, Math.min(s.length, left)); left -= s.length; if (n) g.fillText(s.slice(0, n), X(bx + 3), Y(by + 2.5 + i * 7)); }); g.textBaseline = 'alphabetic'; g.globalAlpha = 1; }
  // HUD do jogo
  g.font = 'bold 34px monospace'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText('NIGHT 3', 30, 70);
}
// enquadramento: acompanha o menino; depois vai pra garota/colecao e da ZOOM no bonequinho da Toy Chica
export function camAt(t, W, H) { const px0 = W / H > 1 ? W / 168 : W / 84; const hw = W / (2 * px0);
  const follow = Math.max(hw - 14, Math.min(214 - hw, kidX(t) + 22));
  const z = sm((t - TZ[0]) / (TZ[1] - TZ[0]));
  return { cx: lerp(follow, FX[2] + 3.5, z), cy: lerp(68, GY - 5, z), px: px0 * lerp(1, 4.0, z * z) }; }
