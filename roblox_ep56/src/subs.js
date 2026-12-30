// Subtitles (new style, dec/2026): MONTSERRAT BLACK, lowercase, thick ROUND black outline — same type as the
// references — with OUR approach/pop animation (elastic ~6%, 0.32 s, origin at the base, never any blur).
/* NOVA FASE: quick approach (3 frames, refs): born 15% bigger and half transparent, lands in place. No pop, no blur */ export const approach = x => { if (x <= 0) return 0; if (x >= 1) return 1; return 1 - Math.exp(-8 * x) * Math.cos(9 * x); };
export function drawSubs(ui, W, H, words, t, o = {}) { let cur = null; for (const w of words) { if (w.t0 <= t + 1e-4) cur = w; else break; }
  if (!cur || t > cur.t1 + (o.hold ?? 0.2)) return; const age = t - cur.t0; const q = Math.min(1, age / 0.1); const s = 1 + 0.17 * Math.pow(1 - q, 1.8); const a = 0.5 + 0.5 * Math.min(1, age / 0.066);
  const size = (o.size || 0.083) * W; const y = (o.y ?? 0.705) * H;
  ui.save(); ui.globalAlpha = a; ui.translate(W / 2, y + size * 0.42); ui.scale(s, s); ui.translate(0, -size * 0.42);
  ui.font = `900 ${size.toFixed(1)}px Montserrat`; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.lineJoin = 'round'; ui.lineCap = 'round';
  ui.shadowColor = 'rgba(0,0,0,0.45)'; ui.shadowBlur = size * 0.08; ui.shadowOffsetY = size * 0.05; ui.lineWidth = size * 0.25; ui.strokeStyle = '#000'; ui.strokeText(cur.w, 0, 0); ui.shadowColor = 'transparent';
  ui.fillStyle = cur.r ? '#f0262e' : '#ffffff'; /* key words red again (his rule, 24/12/2026) */ ui.fillText(cur.w, 0, 0); ui.restore(); }
