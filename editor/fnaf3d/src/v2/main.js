import { setup, runner } from './common.js';
import { Raycaster } from 'three'; window.THREE_RAY = Raycaster;
const qs = new URLSearchParams(location.search); const W = +qs.get('w'), H = +qs.get('h');
window.APP = { duration: 64.32 };
try {
  const key = qs.get('map');
  const ctx = await setup(key, W, H); window.__scene = ctx.scene;
  const mod = await import(`./${key}.js`);
  const SHOTS = await mod.build(ctx);
  window.APP.shots = SHOTS.map(s => ({ name: s.name, a: s.a, b: s.b, seen: s.seen }));
  window.APP.renderAt = runner(ctx, SHOTS);
  window.APP.probe = () => (mod.probe ? mod.probe(ctx) : window.APP.shots);
  if (qs.get('check')) await (await import('../v1/checkv1.js')).install(ctx);
  window.APP.ctx = ctx; window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
