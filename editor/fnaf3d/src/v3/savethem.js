// SAVE THEM (minijogo de morte do FNaF 2) recriado em 8-bit: fundo preto, paredes da pizzaria nova em contorno roxo/azul,
// Freddy marrom de cartola (o jogador) seguindo a Puppet (preta, rosto branco), 5 criancas mortas cinza no chao e o Purple Guy.
// Mundo em "pixels Atari"; a camera 2D (cx, cy, px = tamanho do pixel na tela) e definida por plano.

// salas (x, y, w, h) — planta simplificada da Freddy Fazbear's Pizza nova (palco em cima, escritorio embaixo)
export const ROOMS = [
  [70, 8, 100, 46],     // Show Stage
  [70, 54, 100, 70],    // Main Hall
  [8, 8, 58, 46],       // Parts/Service
  [174, 8, 58, 46],     // Game Area
  [8, 58, 58, 58],      // Kid's Cove
  [174, 58, 58, 58],    // Prize Corner
  [104, 124, 32, 118],  // corredor
  [8, 128, 92, 50],     // Party Room 1
  [8, 186, 92, 50],     // Party Room 2
  [140, 128, 92, 50],   // Party Room 3
  [140, 186, 92, 50],   // Party Room 4
  [92, 242, 56, 40],    // escritorio
];
// portas (retangulos pretos recortando as paredes)
const DOORS = [[100, 120, 40, 8], [62, 24, 12, 14], [166, 24, 12, 14], [62, 76, 12, 18], [166, 76, 12, 18], [96, 142, 12, 16], [96, 200, 12, 16], [132, 142, 12, 16], [132, 200, 12, 16], [108, 238, 24, 8], [100, 50, 40, 8]];
// 5 corpos (x, y, virado)
export const BODIES = [[30, 150, 0], [196, 210, 1], [28, 90, 1], [196, 30, 0], [44, 206, 0]];
const PAL = { '.': null, k: '#000000', b: '#7a4318', B: '#a8662c', t: '#c99a5e', h: '#141414', r: '#c41e2a', w: '#f2f2f2', g: '#8e8e8e', G: '#5c5c5c', d: '#2a2a2a', p: '#6b2fb5', P: '#8f55d8', y: '#ffd21e', s: '#c9c9c9', m: '#e86ea0', e: '#3a3a3a' };
const SPR = {
  // Freddy (jogador): cartola preta com faixa, orelhas, focinho claro, corpo marrom; 2 quadros de andar
  fred0: ['....hhhh....', '....hhhh....', '...rrrrrr...', '..hhhhhhhh..', '.bb.bbbb.bb.', '.bbbbbbbbbb.', '.bbwkbbkwbb.', '.bbbbttbbbb.', '..bbttttbb..', '..bbbkkbbb..', '...bbbbbb...', '..bBBBBBBb..', '.bbBBBBBBbb.', '.bbBBBBBBbb.', '.b.BBBBBB.b.', '...bbbbbb...', '...bb..bb...', '..bbb..bbb..'],
  fred1: ['....hhhh....', '....hhhh....', '...rrrrrr...', '..hhhhhhhh..', '.bb.bbbb.bb.', '.bbbbbbbbbb.', '.bbwkbbkwbb.', '.bbbbttbbbb.', '..bbttttbb..', '..bbbkkbbb..', '...bbbbbb...', '..bBBBBBBb..', '.bbBBBBBBbb.', '.bbBBBBBBbb.', '.b.BBBBBB.b.', '...bbbbbb...', '....bb.bb...', '...bbb.bbb..'],
  // Puppet: rosto branco (bochechas rosa, olhos pretos com riscas), corpo preto fino com listras brancas nos bracos
  pup: ['...wwwww...', '..wwwwwww..', '..wkwwwkw..', '..wkwwwkw..', '..mwwwwwm..', '..wwkkkww..', '...wwwww...', '....ddd....', '..dddddddd.', '.dwdddddwd.', '.d.ddddd.d.', '.w.ddddd.w.', '.d.ddddd.d.', '...ddddd...', '...dd.dd...', '...dd.dd...', '...dd.dd...', '..ddd.ddd..'],
  // crianca morta deitada (cinza), virada pra direita
  body: ['.....gggg.......', '....gsssgg......', '...gsksksg.GGGG.', '...gsssssgGGGGGGG', '....gGGgGGGGGGG.', '.....gg..GG.GG..'],
  // Purple Guy: roxo, rosto claro com sorriso branco, distintivo dourado
  purp0: ['...pppppp...', '..pPPPPPPp..', '..pPkPPkPp..', '..pPPPPPPp..', '..pPwwwwPp..', '...pppppp...', '..pppppppp..', '.pppyppppppp', '.pppppppppp.', '.pp.pppp.pp.', '.pp.pppp.pp.', '....pppp....', '....pp.pp...', '...ppp.ppp..'],
  purp1: ['...pppppp...', '..pPPPPPPp..', '..pPkPPkPp..', '..pPPPPPPp..', '..pPwwwwPp..', '...pppppp...', '..pppppppp..', '.pppyppppppp', '.pppppppppp.', '.pp.pppp.pp.', '.pp.pppp.pp.', '....pppp....', '...pp..pp...', '..ppp..ppp..'],
};
function sprite(g, name, x, y, px, flip = false, alpha = 1) {
  const s = SPR[name]; const w = s[0].length; g.globalAlpha = alpha;
  for (let j = 0; j < s.length; j++) for (let i = 0; i < w; i++) { const c = PAL[s[j][flip ? w - 1 - i : i]]; if (!c) continue; g.fillStyle = c; g.fillRect(Math.round(x + i * px), Math.round(y + j * px), Math.ceil(px), Math.ceil(px)); }
  g.globalAlpha = 1;
}
// desenha o mundo com camera (cx, cy) em pixels Atari e px = tamanho do pixel na tela
export function drawWorld(g, W, H, cam, ents = {}) {
  const { cx, cy, px } = cam; const X = x => W / 2 + (x - cx) * px, Yy = y => H / 2 + (y - cy) * px;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  // paredes: contorno duplo roxo/azul (estilo Atari) — borda clara por dentro
  for (const [x, y, w, h] of ROOMS) { g.fillStyle = '#3b2fa8'; g.fillRect(X(x - 2), Yy(y - 2), (w + 4) * px, (h + 4) * px); g.fillStyle = '#6a5cf0'; g.fillRect(X(x - 1), Yy(y - 1), (w + 2) * px, (h + 2) * px); }
  for (const [x, y, w, h] of ROOMS) { g.fillStyle = '#000'; g.fillRect(X(x), Yy(y), w * px, h * px); }
  for (const [x, y, w, h] of DOORS) { g.fillStyle = '#000'; g.fillRect(X(x), Yy(y), w * px, h * px); }
  // mesas das party rooms (retangulos roxos baixos) e o palco
  g.fillStyle = '#2a2470'; for (const [x, y] of [[24, 140], [60, 140], [24, 214], [60, 198], [156, 140], [192, 140], [156, 214], [210, 196], [96, 80], [128, 80], [96, 100], [128, 100]]) g.fillRect(X(x), Yy(y), 14 * px, 6 * px);
  g.fillStyle = '#4a3a12'; g.fillRect(X(82), Yy(12), 76 * px, 14 * px);
  // corpos
  (ents.bodies || []).forEach(([i, a]) => { if (a <= 0) return; const [x, y, f] = BODIES[i]; sprite(g, 'body', X(x - 8), Yy(y - 3), px, !!f, a); });
  for (const e of ents.sprites || []) sprite(g, e.s, X(e.x - 6), Yy(e.y - 9), px, e.flip, e.a ?? 1);
}
// estatica de tela (fim do minijogo)
export function staticNoise(g, W, H, t, k) {
  if (k <= 0) return; let s = 1 + Math.floor(t * 60) * 7919; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const n = Math.floor(2500 * k); for (let i = 0; i < n; i++) { const v = Math.floor(r() * 255); g.fillStyle = `rgba(${v},${v},${v},${0.5 + 0.5 * k})`; g.fillRect(r() * W, r() * H, 3 + r() * 6, 2 + r() * 3); }
  if (k > 0.6) { g.fillStyle = `rgba(0,0,0,${(k - 0.6) * 0.8})`; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2); }
}
// tela de CRT: linhas de varredura + vinheta suave
export function crt(g, W, H, k = 1) {
  g.fillStyle = `rgba(0,0,0,${0.22 * k})`; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
  const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${0.55 * k})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
// caminho da Puppet e do Freddy: do escritorio sobe o corredor, entra na Party Room 1, volta, sobe pro Main Hall e vai pro Prize Corner
const PATH = [[120, 262], [120, 200], [120, 150], [102, 150], [60, 160], [102, 150], [120, 130], [120, 100], [150, 90], [190, 86], [205, 80]];
const plen = (() => { const L = [0]; for (let i = 1; i < PATH.length; i++) L.push(L[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1])); return L; })();
export function along(d) {
  d = Math.max(0, Math.min(plen[plen.length - 1], d)); let i = 1; while (i < plen.length - 1 && plen[i] < d) i++;
  const k = (d - plen[i - 1]) / (plen[i] - plen[i - 1] || 1); return [lerp(PATH[i - 1][0], PATH[i][0], k), lerp(PATH[i - 1][1], PATH[i][1], k), PATH[i][0] < PATH[i - 1][0]];
}
// estado do minijogo no tempo t (tempo do video): posicoes, camera e efeitos. Usado pelo fliperama (3D) e pela tela cheia.
export function frame(t) {
  // andar: velocidade constante em pixels Atari/s (entra suave)
  const t0 = 26.9, v = 30; const dd = t < t0 ? 0 : (t - t0 < 0.4 ? v * (t - t0) ** 2 / 0.8 : v * (t - t0 - 0.2));
  const fd = Math.max(0, dd), pd = fd + 34;
  const [fx, fy, ff] = along(fd), [qx, qy, qf] = along(pd);
  const step = Math.floor(t * 6) % 2;
  const ents = { sprites: [], bodies: [] };
  ents.sprites.push({ s: 'pup', x: qx, y: qy + Math.sin(t * 5) * 1.2, flip: qf });
  ents.sprites.push({ s: step ? 'fred1' : 'fred0', x: fx, y: fy, flip: ff });
  // corpos aparecem um a um no "cinco" (31,79) e ficam
  for (let i = 0; i < 5; i++) { const ta = 31.85 + i * 0.36; ents.bodies.push([i, t < ta ? 0 : (Math.floor((t - ta) * 10) % 2 === 0 || t > ta + 0.4 ? 1 : 0.25)]); }
  if (t < 31.79) ents.bodies.forEach(b => (b[1] = 0));
  // Purple Guy: entra pela direita no "William" (35,83), anda ate perto do Freddy e para
  if (t > 35.7) { const u = sm((t - 35.83) / 0.9); ents.sprites.push({ s: Math.floor(t * 6) % 2 && u < 1 ? 'purp1' : 'purp0', x: lerp(fx + 70, fx + 26, u), y: fy, flip: true }); }
  // camera: plano a plano
  let cam;
  if (t < 30.48) cam = { cx: fx, cy: fy - 30, px: 6.0 };                                                   // segue o Freddy (subindo o corredor)
  else if (t < 31.79) { const u = sm((t - 30.48) / 1.1); cam = { cx: lerp(fx, 120, u), cy: lerp(fy - 30, 145, u), px: lerp(6.0, 2.1, u) }; }   // mapa inteiro
  else if (t < 34.29) { const u = sm((t - 31.79) / 2.4); cam = { cx: 120, cy: lerp(145, 140, u), px: lerp(2.1, 2.3, u) }; }                  // os 5 corpos
  else if (t < 35.83) { const u = sm((t - 34.29) / 1.4); const [bx, by] = BODIES[0]; cam = { cx: lerp(bx + 10, bx + 4, u), cy: by - 4, px: lerp(7, 9, u) }; }
  else cam = { cx: fx + 14, cy: fy - 6, px: 6.5 };
  return { ents, cam, fx, fy };
}
// plano 34,29–35,83: Freddy parado diante do corpo da Party Room 1
export function frameBody(t) {
  const [bx, by] = BODIES[0]; const ents = { sprites: [{ s: 'fred0', x: bx + 20, y: by - 2, flip: true }], bodies: [[0, 1]] };
  const u = sm((t - 34.29) / 1.4); return { ents, cam: { cx: lerp(bx + 12, bx + 8, u), cy: by - 4, px: lerp(7, 9, u) } };
}
// plano 35,83–37,05: Purple Guy entra sorrindo perto do Freddy (Party Room 1)
export function framePurple(t) {
  const [bx, by] = BODIES[0]; const u = sm((t - 35.83) / 0.85);
  const ents = { sprites: [{ s: 'fred0', x: bx + 20, y: by - 2, flip: true }, { s: Math.floor(t * 6) % 2 && u < 1 ? 'purp1' : 'purp0', x: lerp(bx + 80, bx + 42, u), y: by - 2, flip: true }], bodies: [[0, 1]] };
  return { ents, cam: { cx: lerp(bx + 40, bx + 30, u), cy: by - 6, px: 6.5 } };
}
// plano 37,05–39,41: a Puppet passeia pelo Main Hall rumo ao Prize Corner; o Freddy atras
export function framePuppet(t) {
  const u = (t - 37.05) / 2.36; const d0 = 220 + 70 * u;   // depois do desvio ate a sala do corpo (d 130..216 vai e volta)
  const [fx, fy, ff] = along(d0), [qx, qy, qf] = along(d0 + 40);
  const ents = { sprites: [{ s: 'pup', x: qx, y: qy + Math.sin(t * 5) * 1.2, flip: qf }, { s: Math.floor(t * 6) % 2 ? 'fred1' : 'fred0', x: fx, y: fy, flip: ff }], bodies: [] };
  return { ents, cam: { cx: lerp(fx, qx, 0.6), cy: lerp(fy, qy, 0.6) - 8, px: 5.5 } };
}
