// Minijogo 8-bit (estilo dos minigames do FNaF 4), desenhado em canvas: corredor da casa rolando, o menino anda chorando,
// o armario range, o irmao de mascara de Foxy SALTA ("!!"), o menino cai sentado chorando e o irmao ri. Grade de 96 x 170.
export const MB = { T0: 32.89, TSTOP: 33.95, TOPEN: 34.12, TJUMP: 34.42, TEND: 35.37 };
const P = {
  k: '#000000', w: '#f4f4f4', W: '#cfcfd8', g: '#8a8a96', G: '#55556a',
  h: '#5a3418', H: '#3a200c', s: '#f2c9a0', S: '#d39c70', e: '#101010', t: '#6fe0ff', T: '#bff4ff',
  b: '#161616', B: '#e8e8e8', j: '#2c4aa8', J: '#1c3278', o: '#4a2c14',
  r: '#c8321e', R: '#8a1c10', n: '#f0b088', y: '#ffd23a', m: '#3a0808', z: '#bcbcbc', Z: '#8c8c8c', q: '#2f5a42', Q: '#1f3e2c',
};
// menino (10x17): 2 quadros de andar + parado chorando + sentado
const KID = {
  w1: ['..hhhhh...', '.hhhhhhh..', '.hHhhhhHh.', '.hssssssh.', '.sesssess.', '.stssssts.', '..ssSSss..', '...ssss...', '.bBbBbBb..', 'sbBbBbBbs.', 'sbBbBbBbs.', '.jjjjjjj..', '.jjjJjjj..', '.ss...ss..', '.ss....ss.', 'oo.....oo.', '..........'],
  w2: ['..hhhhh...', '.hhhhhhh..', '.hHhhhhHh.', '.hssssssh.', '.sesssess.', '.stssssts.', '..ssSSss..', '...ssss...', '.bBbBbBb..', '.sBbBbBs..', '.sBbBbBs..', '.jjjjjjj..', '.jjjJjjj..', '..ss.ss...', '..ss.ss...', '..oo.oo...', '..........'],
  cry: ['..hhhhh...', '.hhhhhhh..', '.hHhhhhHh.', '.hssssssh.', '.seTsseTs.', '.stTsstTs.', '..tsmmst..', '..t.ss.t..', 'sbBbBbBbs.', 'sbBbBbBbs.', '.bBbBbBb..', '.jjjjjjj..', '.jjjJjjj..', '.ss...ss..', '.ss...ss..', 'oo.....oo.', '..........'],
  sit: ['..........', '..........', '..........', '..hhhhh...', '.hhhhhhh..', '.hHhhhhHh.', '.hssssssh.', '.seTsseTs.', 't.TmmmmT.t', 't.sBbBbs.t', 'sbBbBbBbs.', 'sbBbBbBbs.', '.jjjjjjj..', 'ssjjJjjss.', 'ss.....ss.', 'oo.....oo.', '..........'],
};
// irmao com a mascara de Foxy (16x24): escondido / salto bracos erguidos / rindo
const BRO = {
  jump: ['s..r......r...s.', 's.rRr....rRr..s.', 'ss.rrrrrrrr...ss', '.s.rrrrrrrrr.s..', '.s.ryrrrrrry.s..', '.ssrrrnnnnrrss..', '..srnnnnnnnns...', '...nwmwmwmwn....', '...nmmmmmmmn....', '....wmwmwmw.....', '.....zzzzzz.....', '....zzzzzzzz....', '....zZzzzzZz....', '....zzzzzzzz....', '....zzzzzzzz....', '....qqqqqqqq....', '....qqqQqqqq....', '....ss....ss....', '....ss....ss....', '...ss......ss...', '...ss......ss...', '..oo........oo..', '................', '................'],
  laugh: ['................', '................', '...r......r.....', '..rRr....rRr....', '...rrrrrrrr.....', '...rrrrrrrrr....', '...ryrrrrrry....', '...rrrnnnnrr....', '...rnnnnnnnn....', '...nwmwmwmwn....', '...nmmmmmmmn....', '....wmwmwmw.....', '.....zzzzzz.....', '...szzzzzzzzs...', '..s.zZzzzzZz.s..', '..s.zzzzzzzz.s..', '...szzzzzzzzs...', '....qqqqqqqq....', '....qqqQqqqq....', '....ss....ss....', '....ss....ss....', '....ss....ss....', '...ooo....ooo...', '................'],
};
function spr(g, px0, ox, oy, rows, x, y, flip = false, sc = 2) {
  const w = rows[0].length, px = px0 * sc; ox += x * px0; oy += y * px0; x = 0; y = 0;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const c = P[rows[j][flip ? w - 1 - i : i]]; if (!c) continue; g.fillStyle = c; g.fillRect(Math.round(ox + (x + i) * px), Math.round(oy + (y + j) * px), Math.ceil(px), Math.ceil(px)); }
}
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => x * x * (3 - 2 * x);

export function mini8b(g, W, H, t) {
  const px = W / 96, ROWS = Math.ceil(H / px);
  const kidX = 8 + 100 * ease(cl((t - MB.T0) / (MB.TSTOP - MB.T0)));   // anda ate a frente do armario
  const camX = cl(kidX - 34, 0, 230 - 96);
  const sh = t > MB.TJUMP && t < MB.TJUMP + 0.45 ? Math.round(Math.sin(t * 90) * 2 * (1 - (t - MB.TJUMP) / 0.45)) : 0;
  const ox = -camX * px + sh * px, oy = (Math.floor((H - 170 * px) / 2 / px)) * px + (sh ? px : 0);
  const R = (x, y, w, h, c) => { g.fillStyle = P[c] || c; g.fillRect(Math.round(ox + x * px), Math.round(oy + y * px), Math.ceil(w * px), Math.ceil(h * px)); };
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const top = 22, floorY = 128;
  // papel de parede listrado + rodape + carpete pontilhado
  for (let x = 0; x < 230; x++) R(x, top, 1, floorY - top - 26, (Math.floor(x / 3) % 2) ? '#3a2a6a' : '#4b3685');
  for (let x = 0; x < 230; x += 6) for (let y = top + 4; y < floorY - 30; y += 8) R(x + ((y / 8) % 2 ? 3 : 0), y, 1, 1, '#6a54b0');
  R(0, floorY - 26, 230, 26, '#24193f'); for (let x = 0; x < 230; x += 4) R(x, floorY - 26, 2, 26, '#2c1f4d');
  R(0, floorY - 27, 230, 1, '#7a64c0');
  for (let y = floorY; y < 170; y++) for (let x = 0; x < 230; x++) R(x, y, 1, 1, ((x + y) % 2) ? '#1a2550' : '#22306a');
  R(0, top - 2, 230, 2, '#120c24');
  // quadros, abajur, janela, porta do corredor
  const frame = (x, y, c) => { R(x, y, 10, 8, '#7a5a2a'); R(x + 1, y + 1, 8, 6, c); };
  frame(30, 44, '#2a6a5a'); frame(92, 40, '#6a2a3a'); frame(180, 46, '#2a3a7a');
  R(58, floorY - 18, 12, 18, '#5a3a1a'); R(59, floorY - 17, 10, 2, '#7a5226'); R(62, floorY - 30, 4, 12, '#caa060'); R(59, floorY - 36, 10, 6, '#ffe2a0'); R(60, floorY - 35, 8, 4, '#fff4d0');
  R(200, 36, 18, 22, '#0a1030'); R(201, 37, 16, 20, '#18306a'); R(208, 37, 1, 20, '#0a1030'); R(201, 46, 16, 1, '#0a1030');
  // ARMARIO (folhas de veneziana)
  const CX = 134, CW = 26, CY = 52, CH = floorY - CY;
  R(CX - 2, CY - 2, CW + 4, CH + 2, '#d8d8e4');
  const open = cl((t - MB.TOPEN) / 0.25) * (t < MB.TJUMP ? 0.35 : 1);
  R(CX, CY, CW, CH, '#050508');
  if (t > MB.TOPEN && t < MB.TJUMP + 0.05 && Math.floor(t * 10) % 5 !== 0) { R(CX + 10, CY + 14, 2, 2, 'y'); R(CX + 15, CY + 14, 2, 2, 'y'); }   // olhos no escuro
  const leaf = (x0, w, dir) => { const ww = Math.max(1, Math.round(w * (1 - open * 0.9))); const xs = dir < 0 ? x0 : x0 + w - ww;
    R(xs, CY, ww, CH, '#e8e8f0'); for (let y = CY + 3; y < CY + CH - 2; y += 3) R(xs + 1, y, Math.max(1, ww - 2), 1, '#b8b8c8'); R(dir < 0 ? xs + ww - 2 : xs + 1, CY + CH / 2, 1, 2, '#c8a040'); };
  leaf(CX, CW / 2, -1); leaf(CX + CW / 2, CW / 2, 1);
  // irmao
  if (t >= MB.TJUMP) {
    const u = cl((t - MB.TJUMP) / 0.32), hop = Math.sin(Math.PI * u) * 12;
    const laugh = t > MB.TJUMP + 0.5; const bx = CX - 3 - 16 * ease(u), by = floorY - 46 - hop + (laugh ? Math.round(Math.abs(Math.sin(t * 14))) : 0);
    spr(g, px, ox, oy, laugh ? BRO.laugh : BRO.jump, bx, by, true);
    if (t - MB.TJUMP < 0.7 && Math.floor(t * 14) % 2 === 0) txt(g, '!!', ox + (bx + 16) * px, oy + (by - 6) * px, 12 * px, '#ff3a2a');
    if (laugh && Math.floor(t * 6) % 2 === 0) txt(g, 'HA HA', ox + (bx + 16) * px, oy + (by - 5) * px, 8 * px, '#f4f4f4');
  }
  // menino
  const walking = t < MB.TSTOP - 0.05, fell = t > MB.TJUMP + 0.12;
  const back = fell ? 14 * ease(cl((t - MB.TJUMP - 0.12) / 0.25)) : 0;
  const ky = floorY - 33 + (walking ? (Math.floor(t * 8) % 2) : 0);
  spr(g, px, ox, oy, fell ? KID.sit : walking ? (Math.floor(t * 8) % 2 ? KID.w1 : KID.w2) : KID.cry, kidX - back, ky, false);
  if (!fell && !walking && t > MB.TOPEN) txt(g, '?', ox + (kidX + 10) * px, oy + (ky - 5) * px, 9 * px, '#f4f4f4');
  if (fell) for (let i = 0; i < 4; i++) { const ph = ((t * 3 + i / 4) % 1); R(kidX - back + (i % 2 ? 18 : 1), ky + 16 + ph * 14, 2, 2, 't'); }   // lagrimas caindo
  // HUD do jogo: barra de texto
  const by0 = 140; R(camX + 4, by0, 88, 22, '#000'); R(camX + 4, by0, 88, 1, '#f4f4f4'); R(camX + 4, by0 + 21, 88, 1, '#f4f4f4'); R(camX + 4, by0, 1, 22, '#f4f4f4'); R(camX + 91, by0, 1, 22, '#f4f4f4');
  const line = t < MB.TJUMP ? 'Não tem nada aqui...' : 'HAHAHA! Que chorão!';
  const n = Math.floor(cl((t - (t < MB.TJUMP ? MB.T0 + 0.3 : MB.TJUMP + 0.15)) / 0.7) * line.length);
  g.fillStyle = '#f4f4f4'; g.font = `bold ${Math.round(5 * px)}px monospace`; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(line.slice(0, n), ox + (camX + 8) * px, oy + (by0 + 11) * px);
  // flash vermelho do susto
  if (t > MB.TJUMP && t < MB.TJUMP + 0.25) { g.fillStyle = `rgba(255,30,20,${0.45 * (1 - (t - MB.TJUMP) / 0.25)})`; g.fillRect(0, 0, W, H); }
  // CRT: linhas, aberracao, vinheta, cintilacao
  const img = g.getImageData(0, 0, W, H); const d = img.data, sh2 = 3 * 4;
  for (let y = 0; y < H; y++) { const dark = (y % 3 === 0) ? 0.72 : 1; const row = y * W * 4;
    for (let x = W - 1; x >= 0; x--) { const i = row + x * 4; if (x >= 3) d[i] = d[i - sh2]; d[i] *= dark; d[i + 1] *= dark; d[i + 2] *= dark; } }
  g.putImageData(img, 0, 0);
  const fl = 0.04 + 0.04 * Math.sin(t * 61); g.fillStyle = `rgba(255,255,255,${fl * 0.5})`; g.fillRect(0, 0, W, H);
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.85)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function txt(g, s, x, y, size, col) { g.font = `bold ${Math.round(size)}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(s, x + size * 0.12, y + size * 0.12); g.fillStyle = col; g.fillText(s, x, y); }
