// EP21 "Os espantalhos" — engine: post (GTAO + bokeh + bloom + grade w/ flash/fade/tint), KOMIKAX subtitles, 2-pass camera, full QA every frame
// (characters, obstacles, camera framing/occlusion, VISIBLE flicker, camera inside objects) + BEASTS (GLB animals): ground, vs people, vs obstacles.
import * as THREE from 'three';
window.THREE = THREE;
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { loadBodies } from './realbody.js';
import { loadFonts, charCheck, obstacleCheck, cameraCheck, sceneCheck, flickerCheck, cameraInsideCheck, emptyBgCheck } from './kit.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { loadSubFont, drawSubs } from './subs.js';
import { buildCast21, buildScare } from './cast21.js';
import { buildSets21 } from './sets21.js';
import * as PR20 from './props20.js';
import { strawBundle } from './scarecrow.js';
import { eyeDrop, kitchenTimer } from './props21.js';
import * as PR18 from './props18.js';
import { loadHairs } from './hairglb.js';
import { makeShots } from './shots.js';
import { setFont } from './props5.js';
import { setFont6 } from './props6.js';
import { buildProps16 } from './props16.js';
import { lensCheck, needCheck, titanLens, setLensSkip } from './qa15.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const q = new URLSearchParams(location.search); const W = +q.get('w') || 540, H = +q.get('h') || 960;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.86; renderer.localClippingEnabled = true; document.body.appendChild(renderer.domElement);
await loadFonts(); await loadSubFont(); await loadBodies(); await loadHairs(); { const fnt = await new FontLoader().loadAsync('/node_modules/three/examples/fonts/helvetiker_bold.typeface.json'); setFont(fnt); setFont6(fnt); }
const camera = new THREE.PerspectiveCamera(40, W / H, 0.3, 2600);
const C = buildCast21(); const S = buildSets21();
const E = buildScare((() => { const h = C.N.hatG.clone(true); h.position.set(0, 0.36, 0); h.rotation.set(-0.05, 0, 0.08); h.scale.setScalar(1.05); return h; })());
for (const e of E.all) e.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
const B = {}; const DOG = null;
for (const [k, A] of Object.entries(B)) { A.key = A.key || k; A.root.name = 'bicho-' + k; A.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
const FL = {}; const NOTE = {}; const PAPER = {};
// ---- FX sprites (kept OUT of the AO pass)
const spriteTex = (draw, s = 128) => { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const sparkTex = spriteTex((g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? s * 0.06 : s * 0.42; g.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r); } g.fill(); });
const bubbleTex = sym => spriteTex((g, s) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(s / 2, s * 0.44, s * 0.38, 0, 7); g.fill(); g.beginPath(); g.moveTo(s * 0.42, s * 0.75); g.lineTo(s * 0.36, s * 0.96); g.lineTo(s * 0.6, s * 0.78); g.fill(); g.lineWidth = s * 0.05; g.strokeStyle = '#111'; g.beginPath(); g.arc(s / 2, s * 0.44, s * 0.38, 0, 7); g.stroke();
  g.fillStyle = sym === '!' ? '#e8282a' : '#2a62d8'; g.font = `${s * 0.5}px Komikax`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sym, s / 2, s * 0.47); }, 256);
const heartTex = spriteTex((g, s) => { g.fillStyle = '#ff3a7a'; g.strokeStyle = '#ffffff'; g.lineWidth = s * 0.06; g.beginPath(); const x = s / 2, y = s * 0.3; g.moveTo(x, s * 0.85); g.bezierCurveTo(s * 0.02, s * 0.5, s * 0.12, s * 0.08, x, y); g.bezierCurveTo(s * 0.88, s * 0.08, s * 0.98, s * 0.5, x, s * 0.85); g.closePath(); g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(s * 0.33, s * 0.33, s * 0.08, s * 0.05, -0.6, 0, 7); g.fill(); });
const dotsTex = spriteTex((g, s) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(s * 0.08, s * 0.22, s * 0.84, s * 0.46, s * 0.2); g.fill(); g.beginPath(); g.moveTo(s * 0.36, s * 0.66); g.lineTo(s * 0.3, s * 0.86); g.lineTo(s * 0.52, s * 0.67); g.fill(); g.lineWidth = s * 0.04; g.strokeStyle = '#111'; g.beginPath(); g.roundRect(s * 0.08, s * 0.22, s * 0.84, s * 0.46, s * 0.2); g.stroke(); g.fillStyle = '#111'; for (const k of [-1, 0, 1]) { g.beginPath(); g.arc(s / 2 + k * s * 0.2, s * 0.45, s * 0.06, 0, 7); g.fill(); } }, 256);
const zTex = spriteTex((g, s) => { g.font = `${s * 0.8}px Komikax`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = s * 0.1; g.strokeStyle = '#ffffff'; g.strokeText('Z', s / 2, s / 2); g.fillStyle = '#8a3ad8'; g.fillText('Z', s / 2, s / 2); });
const SP = (tex, o = {}) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? true, color: o.color || '#ffffff', toneMapped: o.toneMapped ?? true, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending })); if (o.order) m.renderOrder = o.order; return m; };
const puffTex = spriteTex((g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
const FX = { puff: new THREE.Group(), gold: new THREE.Group(), tiles: new THREE.Group(), steam: new THREE.Group(), q: SP(bubbleTex('?'), { depthTest: false, order: 20 }), ex: SP(bubbleTex('!'), { depthTest: false, order: 20 }), zzz: new THREE.Group(), sparks: new THREE.Group(), dust: new THREE.Group(), leaves: new THREE.Group(), glow: SP(sparkTex, { add: true, toneMapped: false, color: '#9ad0ff' }), dots: SP(dotsTex, { depthTest: false, order: 20 }), hearts: new THREE.Group(), conf: new THREE.Group() };
for (let i = 0; i < 14; i++) { const h = SP(heartTex); h.userData.ph = (i * 0.618) % 1; h.userData.a = i * 2.4; FX.hearts.add(h); }
for (let i = 0; i < 60; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), new THREE.MeshStandardMaterial({ color: ['#e8283a', '#f4c03a', '#3ab04a', '#2a8ad8', '#ff5ab0', '#b84ae8'][i % 6], side: THREE.DoubleSide })); l.userData.ph = (i * 0.618) % 1; l.userData.a = i * 1.7; l.userData.dyn = true; l.userData.noOcc = true; l.userData.lensOk = true; FX.conf.add(l); }
for (let i = 0; i < 18; i++) { const p = SP(puffTex, { color: '#ffffff' }); p.userData.ph = (i * 0.618) % 1; p.userData.a = i * 2.4; FX.puff.add(p); }
for (let i = 0; i < 160; i++) { const h = SP(sparkTex, { add: true, toneMapped: false, color: i % 4 ? '#ffd860' : '#fff4c0' }); h.userData.ph = (i * 0.618) % 1; h.userData.a = i * 2.4; h.userData.r = (i * 0.37) % 1; FX.gold.add(h); }
for (let i = 0; i < 26; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.6), new THREE.MeshStandardMaterial({ color: ['#c8502a', '#a84a3a', '#d8603a'][i % 3] })); t.castShadow = true; t.userData.ph = (i * 0.618) % 1; t.userData.a = i * 1.7; FX.tiles.add(t); }
for (let i = 0; i < 10; i++) { const p = SP(puffTex, { color: '#ffffff' }); p.userData.ph = i / 10; FX.steam.add(p); }
{ const cg = new THREE.BoxGeometry(1, 1, 1); const cm = new THREE.MeshStandardMaterial({ roughness: 0.5, emissive: '#3a5a7a', emissiveIntensity: 0.25 }); const im = new THREE.InstancedMesh(cg, cm, 260); im.frustumCulled = false; im.castShadow = true; im.count = 0; FX.cubes = im; }
FX.glow2 = SP(sparkTex, { add: true, toneMapped: false, color: '#ff8ac0' });
for (const g of Object.values(FX)) g.traverse(o => { o.userData.dyn = true; });
const muteTex = spriteTex((g, s) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.46, 0, 7); g.fill(); g.lineWidth = s * 0.05; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#222'; g.fillRect(s * 0.2, s * 0.4, s * 0.14, s * 0.2); g.beginPath(); g.moveTo(s * 0.34, s * 0.4); g.lineTo(s * 0.5, s * 0.26); g.lineTo(s * 0.5, s * 0.74); g.lineTo(s * 0.34, s * 0.6); g.fill(); g.strokeStyle = '#e8283a'; g.lineWidth = s * 0.08; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 0.6, s * 0.38); g.lineTo(s * 0.8, s * 0.62); g.moveTo(s * 0.8, s * 0.38); g.lineTo(s * 0.6, s * 0.62); g.stroke(); }, 256);
FX.mute = SP(muteTex, { depthTest: false, order: 20 }); FX.water = new THREE.Group(); FX.column = new THREE.Group();
{ const wm = new THREE.MeshBasicMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.7, depthWrite: false }); for (let i = 0; i < 90; i++) { const d = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), wm); d.userData.ph = (i * 0.618) % 1; d.userData.a = i * 2.39; d.userData.r = ((i * 0.37) % 1); FX.water.add(d); } }
{ const cm = new THREE.MeshBasicMaterial({ color: '#7ad8ff', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }); const cy = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 9, 32, 1, true), cm); cy.position.y = 4.5; FX.column.add(cy); FX.column.cyl = cy; }
for (const k of ['mute', 'water', 'column']) FX[k].traverse(o => { o.userData.dyn = true; });
FX.snow = new THREE.Group(); for (let i = 0; i < 140; i++) { const h = SP(puffTex, { color: '#ffffff' }); h.userData.ph = (i * 0.618) % 1; h.userData.a = i * 2.39; h.userData.r = (i * 0.37) % 1; h.userData.dyn = true; FX.snow.add(h); } FX.snow.userData.dyn = true;
FX.mist = new THREE.Group(); for (let i = 0; i < 40; i++) { const h = SP(puffTex, { color: '#e0f6ff' }); h.userData.ph = (i * 0.618) % 1; h.userData.a = i * 2.39; h.userData.r = (i * 0.37) % 1; h.userData.dyn = true; FX.mist.add(h); } FX.mist.userData.dyn = true;
for (let i = 0; i < 3; i++) { const z = SP(zTex); z.userData.ph = i / 3; FX.zzz.add(z); }
for (let i = 0; i < 40; i++) { const h = SP(sparkTex, { add: true, toneMapped: false, color: i % 3 ? '#9ad8ff' : '#fff2a0' }); h.userData.ph = (i * 0.618) % 1; h.userData.a = i * 2.4; h.userData.r = 0.4 + ((i * 0.37) % 1); FX.sparks.add(h); }
for (let i = 0; i < 26; i++) { const h = SP(sparkTex, { add: true, toneMapped: false, color: '#b8e0ff' }); h.userData.ph = (i * 0.618) % 1; h.userData.a = i * 2.4; FX.dust.add(h); }
for (let i = 0; i < 40; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshStandardMaterial({ color: ['#e8743a', '#f4c03a', '#c83a2a'][i % 3], side: THREE.DoubleSide })); l.userData.ph = (i * 0.618) % 1; l.userData.a = i * 1.7; FX.leaves.add(l); }
const spriteTex2 = sparkTex;
const T = {}; const EYES = {};

const P = buildProps16(sparkTex); P.bigClock = PR20.bigClock(); P.straw = strawBundle(5); P.straw2 = strawBundle(9); P.drops = eyeDrop(); P.drop = P.drops.userData.drop; P.timer = kitchenTimer();
{ const { calendar } = await import('./props15.js'); P.bigCal = calendar(); }
P.lamp = new THREE.PointLight('#ffd890', 40, 20, 1.6); P.lamp2 = new THREE.PointLight('#ffb060', 40, 20, 1.6); P.ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffd860', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); P.ring2 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 8, 64), new THREE.MeshBasicMaterial({ color: '#c060ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
for (const o of Object.values(P).flat().filter(o => o && o.isObject3D)) o.traverse(m => { m.userData.dyn = true; m.userData.noOcc = true; if (m.isMesh && !m.isInstancedMesh) m.castShadow = true; });
// ---- post
const composer = new EffectComposer(renderer); const rp = new RenderPass(S.world, camera); composer.addPass(rp);
const gtao = new GTAOPass(S.world, camera, W, H); { const ov = gtao.overrideVisibility.bind(gtao); gtao.overrideVisibility = function () { ov(); this.scene.traverse(o => { if (o.isSprite || o.name === 'ceu' || o.userData.dissolving || (o.isMesh && o.material && o.material.transparent && o.material.opacity < 0.97)) o.visible = false; }); }; }
{ const ss = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => ss(Math.round(w / 2), Math.round(h / 2)); } gtao.blendIntensity = 0.8; gtao.updateGtaoMaterial({ radius: 1.2, distanceExponent: 1.5, thickness: 1.0, scale: 1.1, samples: 6 }); composer.addPass(gtao);
const bokeh = new BokehPass(S.world, camera, { focus: 10, aperture: 0.0009, maxblur: 0.005 }); composer.addPass(bokeh);
{ const br = bokeh.render.bind(bokeh); bokeh.render = (...a) => { const hid = []; bokeh.scene.traverse(o => { if (o.visible && (o.userData.dissolving || o.name === 'parede-invisivel' || o.isInstancedMesh && o.userData.fxNoDepth)) { o.visible = false; hid.push(o); } }); br(...a); for (const o of hid) o.visible = true; }; }
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.2, 0.5, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.3 }, sat: { value: 1.28 }, sepia: { value: 0 }, flash: { value: 0 }, fade: { value: 0 }, glitch: { value: 0 }, gt: { value: 0 }, lid: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, sat, sepia, flash, fade, glitch, gt, lid; uniform vec3 tint; varying vec2 vUv;
    void main(){ vec2 uv=vUv; float band=floor(uv.y*28.0+floor(gt*12.0)*7.0); float rnd=fract(sin(band*91.7+floor(gt*12.0)*13.1)*4375.5); uv.x+=glitch*(rnd>0.72?(rnd-0.86)*0.22:0.0); vec3 c=texture2D(tDiffuse,uv).rgb; if(glitch>0.0){ c.r=mix(c.r,texture2D(tDiffuse,uv+vec2(0.012*glitch,0.0)).r,0.9); c.b=mix(c.b,texture2D(tDiffuse,uv-vec2(0.012*glitch,0.0)).b,0.9); } float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,sat); c=mix(c, vec3(l*1.1,l*0.94,l*0.74), sepia); c*=tint;
      vec2 d=(vUv-0.5)*vec2(1.0,0.8); c*=clamp(1.0-(vig+0.25*sepia)*dot(d,d)*2.2,0.0,1.0); c=mix(c,vec3(1.0),flash); c*=1.0-fade; if(lid>0.0){ float xx=(vUv.x-0.5)*1.6; float e=lid*0.56; float top=1.0-e+0.10*lid*xx*xx; float bot=e-0.10*lid*xx*xx; float sh=smoothstep(top-0.05,top,vUv.y)+1.0-smoothstep(bot,bot+0.05,vUv.y); float edge=smoothstep(top-0.012,top,vUv.y)*(1.0-smoothstep(top,top+0.02,vUv.y))+smoothstep(bot-0.02,bot,vUv.y)*(1.0-smoothstep(bot,bot+0.012,vUv.y)); c=mix(c,vec3(0.02,0.01,0.01),clamp(sh,0.0,1.0)); c+=vec3(0.25,0.08,0.06)*edge*lid; if(lid>0.995) c=vec3(0.0); } gl_FragColor=vec4(c,1.0); }` }); composer.addPass(grade);
const uiCanvas = document.createElement('canvas'); uiCanvas.width = W; uiCanvas.height = H; const ui = uiCanvas.getContext('2d'); const uiTex = new THREE.CanvasTexture(uiCanvas);
const uiPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tUI: { value: uiTex } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse, tUI; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec4 u = texture2D(tUI, vUv); gl_FragColor = vec4(c.rgb*(1.0-u.a) + u.rgb, 1.0); }' }); uiPass.uniforms.tUI.value = uiTex; composer.addPass(uiPass);
// ---- subtitles
const WJ = await (await fetch('/assets/words.json')).json(); const clean = s => s.replace(/[.,;:!?]+$/g, '').replace(/^-/, '');
const WORDS = []; WJ.forEach((w, i) => { const t = clean(w[2]); if (!t) return; if (w[2].startsWith('-') && WORDS.length) { WORDS[WORDS.length - 1].w += '-' + t.toUpperCase(); return; } WORDS.push({ w: t.toUpperCase(), t0: w[0], t1: i + 1 < WJ.length ? Math.min(WJ[i + 1][0], w[1] + 0.35) : w[1] + 0.6 }); });
// ---- QA for the round friends (spheres) vs people parts / obstacles + their face framing
const _b = new THREE.Box3(), _c = new THREE.Vector3();  // (kept: generic sphere QA for round props)
function blobQA(t, s, x) { let n = 0; const O = s.userData.obst || []; for (const B of x.blobs) { const o = B.obj; if (!o.parent || !o.visible) continue; o.updateMatrixWorld(true); const c = B.center(); const r = B.r;
    for (const ch of x.live) { if (!ch.root.visible || B.allow?.has(ch.name)) continue; ch.root.updateMatrixWorld(true); const hs = B.hold?.[ch.name]; const HA = hs && ch['arm' + hs]; for (const pm of [ch.torsoMesh, ch.headMesh, ch.lowerTorso, ch.armR.mesh, ch.armL.mesh, ch.armR.lower, ch.armL.lower, ch.armR.handMesh, ch.armL.handMesh, ch.legR.mesh, ch.legL.mesh, ch.legR.lower, ch.legL.lower, ch.legR.foot, ch.legL.foot]) { if (!pm || (HA && (pm === HA.handMesh || pm === HA.lower || pm === HA.mesh))) continue; _b.setFromObject(pm).expandByScalar(-0.06); if (_b.distanceToPoint(c) < r * 0.93) { n++; console.log(`LOG ATRAVESSA t=${t.toFixed(2)} ${o.name} x ${ch.name} [${["torsoMesh","headMesh","lowerTorso"].find(k => ch[k] === pm) || ["armR","armL","legR","legL"].map(a => ["mesh","lower","handMesh","foot"].filter(q => ch[a][q] === pm).map(q => a + "." + q)).flat()[0] || "?"}]`); break; } } }
    for (const ob of O) { if (B.allowObst?.has(ob.name)) continue; ob.obj.updateMatrixWorld(true); const box = ob.dyn ? _b.setFromObject(ob.obj) : (ob.box ||= new THREE.Box3().setFromObject(ob.obj)); if (box.distanceToPoint(c) < r * 0.9) { n++; console.log(`LOG ATRAVESSA t=${t.toFixed(2)} ${o.name} x ${ob.name}`); } }
    if (B.face && !B.noFrame) { const f = B.face().project(camera); if (f.z > 1 || Math.abs(f.x) > 0.95 || f.y > 0.95 || f.y < -0.92) { n++; console.log(`LOG FORA_DO_QUADRO t=${t.toFixed(2)} ${o.name} ndc=${f.x.toFixed(2)},${f.y.toFixed(2)}`); } } } return n; }
// ---- BEASTS (GLB animals) QA: skinned vertices sampled every frame -> ground (buried / floating), vs every R15 part of the people, vs obstacles, camera inside
const _v = new THREE.Vector3(), _im = new THREE.Matrix4(), _bb2 = new THREE.Box3();
function beastPts(A) { if (A.pts) return A.pts(A.qaN || 420); const meshes = A._sk ||= (() => { const a = []; A.root.traverse(o => { if (o.isSkinnedMesh) a.push(o); }); return a; })(); A.root.updateMatrixWorld(true); const pts = [];
  for (const m of meshes) { let vis = true; for (let p = m; p; p = p.parent) if (!p.visible) { vis = false; break; } if (!vis) continue; const n = m.geometry.attributes.position.count; const st = Math.max(1, Math.floor(n / (A.qaN || 420))); for (let i = 0; i < n; i += st) { m.getVertexPosition(i, _v); pts.push(m.localToWorld(_v.clone())); } } return pts; }
window.BEASTPTS = k => { const p = beastPts(B[k]); let lo = 1e9, hi = -1e9; for (const v of p) { lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } return [p.length, +lo.toFixed(3), +hi.toFixed(3)]; };
function beastQA(t, s, x) { let n = 0; const O = s.userData.obst || []; for (const b of x.beasts) { const A = b.A; if (!A.root.parent || !A.root.visible) continue; const pts = beastPts(A); if (!pts.length) continue; const nm = A.key;
    _bb2.makeEmpty(); for (const v of pts) _bb2.expandByPoint(v);
    if (!b.air) { const gy = b.gy ?? 0; const lo = _bb2.min.y; if (lo < gy - (b.tolDown ?? 0.12)) { n++; console.log(`LOG BICHO_ENTERRADO t=${t.toFixed(2)} ${nm} minY=${lo.toFixed(2)} chao=${gy}`); } else if (lo > gy + (b.tolUp ?? 0.2)) { n++; console.log(`LOG BICHO_FLUTUANDO t=${t.toFixed(2)} ${nm} minY=${lo.toFixed(2)} chao=${gy}`); } }
    for (const ch of x.live) { if (!ch.root.visible || b.allow?.has(ch.name)) continue; ch.root.updateMatrixWorld(true); const cb = new THREE.Box3().setFromObject(ch.root); if (!cb.intersectsBox(_bb2)) continue;
      for (const pm of [ch.torsoMesh, ch.headMesh, ch.lowerTorso, ch.armR.mesh, ch.armL.mesh, ch.armR.lower, ch.armL.lower, ch.armR.handMesh, ch.armL.handMesh, ch.legR.mesh, ch.legL.mesh, ch.legR.lower, ch.legL.lower, ch.legR.foot, ch.legL.foot]) { if (!pm || !pm.geometry) continue;
        const gb = (pm.geometry.boundingBox || (pm.geometry.computeBoundingBox(), pm.geometry.boundingBox)).clone(); const sz = gb.getSize(new THREE.Vector3()).multiplyScalar(0.08); gb.min.add(sz); gb.max.sub(sz); _im.copy(pm.matrixWorld).invert(); let hit = 0; for (const v of pts) if (gb.containsPoint(_v.copy(v).applyMatrix4(_im))) { hit++; if (hit > 1) break; }
        if (hit > 1) { n++; console.log(`LOG ATRAVESSA t=${t.toFixed(2)} bicho-${nm} x ${ch.name}:${pm.name || 'peca'}`); break; } } }
    for (const ob of O) { if (b.allowObst?.has(ob.name)) continue; ob.obj.updateMatrixWorld(true); const box = (ob.dyn ? new THREE.Box3().setFromObject(ob.obj) : (ob.box ||= new THREE.Box3().setFromObject(ob.obj))).clone().expandByScalar(-0.08); if (!box.intersectsBox(_bb2)) continue; let hit = 0; for (const v of pts) if (box.containsPoint(v)) { hit++; if (hit > 2) break; } if (hit > 2) { n++; console.log(`LOG ATRAVESSA t=${t.toFixed(2)} bicho-${nm} x ${ob.name}`); } }
    let dmin = 1e9; for (const v of pts) dmin = Math.min(dmin, v.distanceTo(camera.position)); if (dmin < (b.camMin ?? 0.6)) { n++; console.log(`LOG CAMERA_NO_BICHO t=${t.toFixed(2)} ${nm} d=${dmin.toFixed(2)}`); } }
  return n; }
// ---- SCARECROWS (not R15): spheres along the body (head, chest, belly, hands, knees) vs every R15 part of the people, vs obstacles, vs each other; face framing
const _sb = new THREE.Box3();
function scarePts(e) { const R = e.root; R.updateMatrixWorld(true); const k = R.scale.x; const pts = [[e.headP(), 0.62 * k, 'cabeça'], [e.chestP(), 0.62 * k, 'peito'], [e.torso.localToWorld(new THREE.Vector3(0, 0.3, 0)), 0.55 * k, 'barriga']];
  for (const a of e.arms) pts.push([a.el.localToWorld(new THREE.Vector3(a.s * 1.0, 0, 0)), 0.3 * k, 'mão'], [a.el.localToWorld(new THREE.Vector3(0, 0, 0)), 0.28 * k, 'cotovelo']); for (const l of e.legs) pts.push([l.kn.localToWorld(new THREE.Vector3(0, 0, 0)), 0.32 * k, 'joelho'], [l.boot.localToWorld(new THREE.Vector3(0, -0.2, 0.12)), 0.28 * k, 'pé']); return pts; }
function scareQA(t, s, x) { let n = 0; const O = s.userData.obst || []; const ts = t.toFixed(2);
  for (const q of x.scare) { const e = q.e; if (!e.root.parent || !e.root.visible) continue; const pts = scarePts(e); const nm = e.root.name;
    for (const ch of x.live) { if (!ch.root.visible || q.allow?.has(ch.name)) continue; ch.root.updateMatrixWorld(true); for (const pm of [ch.torsoMesh, ch.headMesh, ch.lowerTorso, ch.armR.mesh, ch.armL.mesh, ch.armR.lower, ch.armL.lower, ch.armR.handMesh, ch.armL.handMesh, ch.legR.mesh, ch.legL.mesh, ch.legR.lower, ch.legL.lower, ch.legR.foot, ch.legL.foot]) { if (!pm) continue; _sb.setFromObject(pm, true).expandByScalar(-0.04);
        for (const [p, r, w] of pts) if (_sb.distanceToPoint(p) < r * 0.9) { n++; console.log(`LOG ATRAVESSA t=${ts} ${nm}:${w} x ${ch.name}:${pm.name || 'peca'}`); break; } } }
    for (const ob of O) { if (q.allowObst?.has(ob.name)) continue; ob.obj.updateMatrixWorld(true); const box = ob.dyn ? _sb.setFromObject(ob.obj, true) : (ob.box ||= new THREE.Box3().setFromObject(ob.obj, true)); for (const [p, r, w] of pts) if (box.distanceToPoint(p) < r * 0.8) { n++; console.log(`LOG ATRAVESSA t=${ts} ${nm}:${w} x ${ob.name}`); break; } }
    for (const q2 of x.scare) { if (q2 === q || q2.e.root.id < e.root.id || !q2.e.root.parent || !q2.e.root.visible) continue; const P2 = scarePts(q2.e); let hit = false; for (const [a, ra] of pts) { for (const [b, rb] of P2) if (a.distanceTo(b) < (ra + rb) * 0.85) { hit = true; break; } if (hit) break; } if (hit) { n++; console.log(`LOG ATRAVESSA t=${ts} ${nm} x ${q2.e.root.name}`); } }
    if (!q.noFrame) { const f = e.faceP().project(camera); if (f.z > 1 || Math.abs(f.x) > 0.92 || f.y > 0.93 || f.y < -0.4) { n++; console.log(`LOG FORA_DO_QUADRO t=${ts} ${nm} ndc=${f.x.toFixed(2)},${f.y.toFixed(2)}`); } }
    let dmin = 1e9; for (const [p, r] of pts) dmin = Math.min(dmin, p.distanceTo(camera.position) - r); if (dmin < (q.camMin ?? 0.5)) { n++; console.log(`LOG CAMERA_NO_ESPANTALHO t=${ts} ${nm} d=${dmin.toFixed(2)}`); } }
  return n; }
// ---- shots
const ctx = { THREE, C, S, P, B, E, DOG, T, EYES, FX, FL, NOTE, PAPER, camera, grade: grade.uniforms, bloom, bokeh, renderer, sparkTex };
const { SHOTS, DUR } = makeShots(ctx);
const TITANS = Object.values(T);
{ const roots = new Set(C.all.map(c => c.root)); for (const tt of TITANS) roots.add(tt.root); for (const e of E.all) roots.add(e.root); setLensSkip(m => { for (let p = m; p; p = p.parent) if (roots.has(p) || p.userData.dyn) return true; return false; }); }
// metal needs something to reflect: PMREM of a neutral room for the titans only (robot was reading almost black)
{ const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(new RoomEnvironment(), 0.04).texture; for (const tt of TITANS) tt.root.traverse(o => { if (o.isMesh && o.material && !o.userData.envDone) { const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { if (m.userData.envDone) continue; m.userData.envDone = true; m.envMap = env; m.envMapIntensity = tt.isRobot ? 1.1 : 0.55; m.needsUpdate = true; } } }); }
function resetWorld() { for (const c of C.all) { c.root.removeFromParent(); c.reset(); c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.root.visible = true; c.noCollide = null; c.link = null; if (c.whistleM) { c.whistleM.visible = false; c.whistle.visible = true; } c.allowObst = null; c.noFrame = false; c.noQA = false; if (c.hatG) { c.hatG.position.copy(c.hatG.userData.p0); c.hatG.rotation.set(0, 0, 0); } c.mirrorOnly = false; c.noTitan = false; }
  for (const o of Object.values(P).flat().filter(o => o && o.isObject3D)) { o.removeFromParent(); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.visible = true; }
  if (P.reset) P.reset();
  for (const A of Object.values(B)) { A.root.removeFromParent(); A.root.position.set(0, 0, 0); A.root.rotation.set(0, 0, 0); A.root.scale.setScalar(1); A.root.visible = true; if (A.reset) A.reset(); }
  for (const e of E.all) { e.root.removeFromParent(); e.reset(); e.root.position.set(0, 0, 0); e.root.rotation.set(0, 0, 0); e.root.visible = true; }
  for (const t of TITANS) { t.root.removeFromParent(); t.reset(); t.root.position.set(0, 0, 0); t.root.rotation.set(0, 0, 0); t.root.scale.setScalar(t.babyK || 1); t.root.visible = true; t.live = false; t.allowObst = null; t.phase = 0; t.speed = 0; }

  for (const sc of Object.values(S)) if (sc.userData.reset) sc.userData.reset();

  for (const sc of Object.values(S)) sc.traverse(o => { if (o.userData.dissolving) o.userData.dissolving = false; });
  for (const c of C.all) { const m = c.torsoMesh; if (m.userData.s0) m.scale.copy(m.userData.s0); }
  for (const o of Object.values(FX)) { o.removeFromParent(); o.visible = true; o.scale.setScalar(1); o.rotation.set(0, 0, 0); if (o.material) o.material.opacity = 1; o.children?.forEach(k => { k.visible = true; k.scale.setScalar(1); if (k.material) k.material.opacity = 1; }); }
  const G = grade.uniforms; G.vig.value = 0.3; G.sat.value = 1.4; G.sepia.value = 0; G.flash.value = 0; G.fade.value = 0; G.glitch.value = 0; G.gt.value = 0; G.lid.value = 0; G.tint.value.set(1, 1, 1); bloom.strength = 0.2; bokeh.uniforms.aperture.value = 0.0009; camera.fov = 40; camera.up.set(0, 1, 0); }

let qaCount = 0;
function renderAt(t) { let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].t > t) i--; const sh = SHOTS[i]; const end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : DUR;
  const run = () => { resetWorld(); const x = { t, shotT: sh.t, L: t - sh.t, d: end - sh.t, live: [], blobs: [], beasts: [], scare: [], focus: null }; x.u = Math.min(1, x.L / x.d); const s = sh.fn(x); for (const b of x.beasts) if (b.settle) { const pts = beastPts(b.A); let lo = 1e9; for (const v of pts) lo = Math.min(lo, v.y); if (pts.length) b.A.root.position.y += (b.gy ?? 0) - lo + 0.05; } for (const f of Object.values(FL)) f.end(); return { s, x }; };
  const clampCam = s => { const r = s.userData.room; if (!r) return; const m = 0.8, inside = p => Math.abs(p.x) < r.W / 2 - m && Math.abs(p.z - (r.CZ || 0)) < r.D / 2 - m && p.y > 0.8 && p.y < r.H - 0.8; if (inside(camera.position)) return;
    const f = camera.getWorldDirection(new THREE.Vector3()); for (let k = 1; k < 400; k++) { const p = camera.position.clone().addScaledVector(f, k * 0.1); if (inside(p)) { camera.position.copy(p); window.CAMCLAMP = (window.CAMCLAMP || 0) + 1; return; } } };
  const r1 = run(); clampCam(r1.s); const cp = camera.position.clone(), cq = camera.quaternion.clone(), cf = camera.fov; const { s, x } = run(); camera.position.copy(cp); camera.quaternion.copy(cq); camera.fov = cf; s.traverse(o => { if (o.userData.billboard && o.visible) { o.parent.updateMatrixWorld(true); const pq = o.parent.getWorldQuaternion(new THREE.Quaternion()); o.quaternion.copy(pq.invert().multiply(camera.quaternion)); } });
  for (const c of C.all) c.applyFace(); camera.aspect = W / H; camera.updateProjectionMatrix(); if (false) { const sm_ = S.world.userData.seaMap; sm_.offset.x = (t * 0.006) % 1; sm_.offset.y = (t * 0.004) % 1; } if (s.userData.tick) s.userData.tick(t);
  if (!sh.noQA && !window.NOQA) { const L = x.live.filter(c => !c.noQA); const Lc = L.filter(c => !c.mirrorOnly); if (!s.userData.zchecked) { s.userData.zchecked = true; s.updateMatrixWorld(true); const roots = new Set([...C.all.map(c => c.root), ...E.all.map(e => e.root)]); for (const tt of TITANS) roots.add(tt.root); sceneCheck(s, { quiet: true, debug: false, skip: m => { for (let p = m; p; p = p.parent) if (roots.has(p) || p.userData.dyn) return true; return false; } }); }
    qaCount += charCheck(t, L) + obstacleCheck(t, s, L) + cameraCheck(t, s, camera, L.filter(c => !c.noFrame)) + blobQA(t, s, x) + scareQA(t, s, x) + beastQA(t, s, x) + flickerCheck(t, s, camera) + cameraInsideCheck(t, s, camera) + (x.noBg ? 0 : emptyBgCheck(t, s, camera, console.log, { every: 5, maxD: s.userData.bgMaxD ?? 90, thr: s.userData.bgThr ?? 0.4 })) 
      + (x.noLens ? 0 : lensCheck(t, s, camera, { ok: x.lensOk })) + needCheck(t, s, camera, x.need) ; }
  if (window.NORENDER) return; { const VL = s.userData._vest ||= (() => { const a = []; s.traverse(o => { if (o.userData.vest) a.push(o); }); return a; })(); const cd = camera.getWorldDirection(new THREE.Vector3()), wp = new THREE.Vector3();
    for (const l of VL) { l.getWorldPosition(wp); const d = wp.sub(camera.position); const dist = d.length(); l.visible = dist < 24 && d.dot(cd) > -3; } }
  rp.scene = s; gtao.scene = s; bokeh.scene = s; bokeh.uniforms.focus.value = x.focus || 10; ui.clearRect(0, 0, W, H); drawSubs(ui, W, H, WORDS, t); uiTex.needsUpdate = true; composer.render(); }
window.CAST = C; window.SCARE = E; window.BEASTS = B; window.CAMERA = camera; window.APP = { S, P, ready: true, duration: DUR, renderAt, shots: SHOTS.map(s => [s.t, s.name]), qa: () => qaCount };
window.ZSP = n => (S[n].userData.zspots || []).map(z => [z.p.toArray().map(v => +v.toFixed(2)), z.n.toArray().map(v => +v.toFixed(2)), z.lab, +z.area.toFixed(2)]);
window.PP = { gtao, bokeh, bloom, composer, renderer, v2: THREE.Vector2 };
// debug: top-down map of the world (node render.mjs view out/map.jpg <zoom>) — grid every 50 units, north (sea, -z) at the top
window.VIEW = (zoom = 1) => { const hw = 300 / zoom, hh = hw * H / W; const cz = zoom > 1 ? 60 : -15, cx = 0; const cam = new THREE.OrthographicCamera(cx - hw, cx + hw, hh, -hh, 1, 3000); cam.position.set(cx, 900, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz);
  resetWorld(); const s = S.world; s.fog = null; const g = new THREE.GridHelper(1000, 20, '#ff0000', '#ffffff'); g.position.y = 70; s.add(g); const ax = new THREE.AxesHelper(60); ax.position.y = 71; s.add(ax);
  renderer.render(s, cam); g.removeFromParent(); ax.removeFromParent(); };
