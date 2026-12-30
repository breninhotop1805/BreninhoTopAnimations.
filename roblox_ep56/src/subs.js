// Subtitles (new style, dec/2026): MONTSERRAT BLACK, lowercase, thick ROUND black outline — same type as the
// references — with OUR approach/pop animation (elastic ~6%, 0.32 s, origin at the base, never any blur).
/* NOVA FASE: quick approach (3 frames, refs): born 15% bigger and half transparent, lands in place. No pop, no blur */ export const approach = x => { if (x <= 0) return 0; if (x >= 1) return 1; return 1 - Math.exp(-8 * x) * Math.cos(9 * x); };
export function drawSubs(ui, W, H, words, t, o = {}) { let cur = null; for (const w of words) { if (w.t0 <= t + 1e-4) cur = w; else break; }
  if (!cur || t > cur.t1 + (o.hold ?? 0.2)) return; const age = t - cur.t0; /* 30/12: fast, slightly brutal pop from the CENTRE of the word: .62 -> 1.13 in 2 frames, settles by frame 5. no blur, no fade */ const K = [[0, 0.62], [0.034, 1.0], [0.067, 1.13], [0.1, 1.07], [0.134, 0.985], [0.167, 1]]; let s = 1; for (let i = 1; i < K.length; i++) if (age < K[i][0]) { const q = (age - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); s = K[i - 1][1] + (K[i][1] - K[i - 1][1]) * Math.max(0, q); break; } const a = 1;
  const size = (o.size || 0.083) * W; const y = (o.y ?? 0.705) * H;
  ui.save(); ui.globalAlpha = a; ui.translate(W / 2, y); ui.scale(s, s);
  ui.font = `900 ${size.toFixed(1)}px Montserrat`; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.lineJoin = 'round'; ui.lineCap = 'round';
  ui.shadowColor = 'rgba(0,0,0,0.45)'; ui.shadowBlur = size * 0.08; ui.shadowOffsetY = size * 0.05; ui.lineWidth = size * 0.25; ui.strokeStyle = '#000'; ui.strokeText(cur.w, 0, 0); ui.shadowColor = 'transparent';
  ui.fillStyle = cur.r ? '#f0262e' : '#ffffff'; /* key words red again (his rule, 24/12/2026) */ ui.fillText(cur.w, 0, 0); ui.restore(); }
