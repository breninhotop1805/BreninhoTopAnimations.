const W=1920,H=1080,CK=[905,470];
// ================= BACKGROUND: cave painted in flat planes
g.fillStyle=lg(0,0,0,H,'#0d5f78','#12a0a8','#0a4a63');g.fillRect(0,0,W,H);
soft(CK[0],CK[1],900,'#7dfff0',.75);soft(CK[0],CK[1],420,'#fff3b0',.9);
// far cave silhouettes
const cave=(P,c)=>{g.beginPath();g.moveTo(...P[0]);P.slice(1).forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=c;g.fill()};
cave([[0,0],[1920,0],[1920,250],[1760,250],[1760,190],[1600,190],[1600,300],[1480,300],[1480,150],[1300,150],[1300,210],[1180,210],[1180,110],[980,110],[980,170],[840,170],[840,90],[640,90],[640,200],[520,200],[520,130],[380,130],[380,280],[240,280],[240,210],[110,210],[110,330],[0,330]],'#0b5468');
cave([[0,H],[0,640],[130,640],[130,720],[300,720],[300,660],[430,660],[430,760],[640,760],[640,700],[760,700],[760,770],[1080,770],[1080,710],[1220,710],[1220,770],[1420,770],[1420,680],[1580,680],[1580,730],[1740,730],[1740,620],[1920,620],[1920,H]],'#0c6476');
// light rays behind cookie (few, clean)
g.save();g.globalAlpha=.32;for(let i=0;i<14;i++){const a=i/14*6.283+.12,b=a+.17;g.fillStyle='#fff2a8';g.beginPath();g.moveTo(...CK);g.lineTo(CK[0]+1500*Math.cos(a),CK[1]+1500*Math.sin(a));g.lineTo(CK[0]+1500*Math.cos(b),CK[1]+1500*Math.sin(b));g.fill()}g.restore();


// ancient-city wall pieces, inked bricks
const brick=(x,y,w,h,rows,c,d,l)=>{const q=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];path(q,8);g.fillStyle=c;g.fill();g.lineWidth=9;g.strokeStyle=K;g.stroke();const rh=h/rows;for(let i=0;i<rows;i++){if(i)ink([[x+4,y+i*rh],[x+w/2,y+i*rh+2],[x+w-4,y+i*rh]],6,d,1,1);const o=i%2?.5:.28;ink([[x+w*o,y+i*rh+5],[x+w*o+1,y+(i+1)*rh-5]],6,d,1,1);if(i%2)ink([[x+w*.94,y+i*rh+5],[x+w*.94,y+(i+1)*rh-5]],0.1,d);ink([[x+w*o+16,y+i*rh+15],[x+w*o+42,y+i*rh+13]],5,l,.2,.2)}};
brick(-30,190,150,680,8,'#0f4d62','#083243','#2c8596');brick(1800,140,150,720,8,'#0f4d62','#083243','#2c8596');
brick(690,690,120,165,2,'#0f5a70','#083243','#2c8596');brick(1010,640,105,215,3,'#0f5a70','#083243','#2c8596');brick(612,770,84,85,1,'#0d4c60','#083243','#2c8596');
// near ceiling frame w/ ink
const teto=[[-20,-20],[1940,-20],[1940,150],[1840,150],[1840,95],[1690,95],[1690,50],[1500,50],[1500,-20],[420,-20],[420,60],[290,60],[290,120],[130,120],[130,200],[-20,200]];path(teto,8);g.fillStyle='#083243';g.fill();g.lineWidth=9;g.strokeStyle=K;g.stroke();
[[60,60,50],[200,50,26],[1760,40,34],[1880,90,30]].forEach(([x,y,s])=>{ink([[x-s,y],[x,y-4],[x+s,y]],5,'#0f5a6e')});

// soul lanterns
const lant=(x,y,k,top)=>{for(let q=top;q<y-14*k;q+=26*k){g.beginPath();g.ellipse(x,q+13*k,6*k,14*k,0,0,7);g.lineWidth=6*k;g.strokeStyle=K;g.stroke()}soft(x,y+40*k,190*k,'#5ffcff',.75);path([[x-20*k,y-8*k],[x+20*k,y-8*k],[x+20*k,y+10*k],[x-20*k,y+10*k]],5);g.fillStyle='#3d4d63';g.fill();g.lineWidth=8*k;g.strokeStyle=K;g.stroke();const q=[[x-32*k,y+8*k],[x+32*k,y+8*k],[x+34*k,y+78*k],[x-34*k,y+78*k]];path(q,8);g.fillStyle='#22b9cf';g.fill();blob([[x,y+16*k],[x+20*k,y+46*k],[x+12*k,y+70*k],[x-12*k,y+70*k],[x-20*k,y+46*k]],'#d9ffff');path(q,8);g.lineWidth=9*k;g.stroke();path([[x-38*k,y+74*k],[x+38*k,y+74*k],[x+38*k,y+90*k],[x-38*k,y+90*k]],5);g.fillStyle='#3d4d63';g.fill();g.stroke()};
lant(690,210,.95,-10);
// floor: big simple slabs
const gy=850;fill([[-20,gy],[1940,gy-10],[1940,1100],[-20,1100]],lg(0,gy,0,1080,'#12808c','#083c50'),2);ink([[-20,gy],[960,gy-7],[1940,gy-10]],10,K,1,1);
soft(CK[0]+30,gy+90,520,'#ffe28a',.5);
[[[300,gy],[170,1090]],[[760,gy],[730,1090]],[[1180,gy],[1240,1090]],[[1600,gy],[1770,1090]]].forEach(l=>ink(l,6,'#06303f',.4,1));ink([[-20,955],[960,948],[1940,950]],6,'#06303f',1,1);
// sculk spots, glowing
for(const[x,y,s]of[[90,900,1],[560,890,.8],[640,1015,1.2],[1010,905,.7],[1110,1020,1.3],[1330,900,.8],[1700,905,1],[1860,1010,1.1],[400,1030,1.1]]){soft(x,y,46*s,'#39f5ff',.55);g.fillStyle='#6ffcff';g.beginPath();g.ellipse(x,y,15*s,6*s,0,0,7);g.fill()}
// ================= WARDEN
const N={f:'#1a4557',l:'#2b7284',r:'#0c2436',t:'#2f8391',b:'#081c2b',k:'#0c2436'};const T='#22b8bd',TL='#5ff3ea',BONE='#f2e6bd',BS='#b99f86';
const w=Ch({x:1462,y:575,s:19.5,D:75,yaw:-.42,pitch:.10,roll:-.06});
const wb=Bx(w,[0,2,0],[0,-20,0],20,11),wh=Bx(w,[-.5,19,1],[-.5,1.5,2.5],18,12);
const WL=[Bx(w,[-6,-19,0],[-6.5,-31,1],7,7),Bx(w,[6,-19,0],[7,-31,-1],7,7)];
const aL=[Bx(w,[-13,-2,1],[-15,-13,6],8,8),Bx(w,[-15,-13,6],[-9.5,5.5,13],7.6,7.6)],aR=[Bx(w,[13,-1,1],[18,-13,5],8,8),Bx(w,[18,-13,5],[10.5,5.5,12],7.6,7.6)];
// tendrils = big curvy horns, hand-shaped
const horn=(s,ox,oy)=>[[-14,2],[38,-4],[60,-30],[56,-66],[34,-92],[40,-128],[58,-122],[66,-96],[88,-92],[92,-134],[112,-160],[132,-146],[124,-112],[122,-82],[150,-88],[168,-66],[150,-46],[122,-40],[108,2],[74,36],[-14,48]].map(p=>[ox+s*p[0],oy+p[1]]);
const h1=horn(-1,...wh.F.f(.04,.34)),h2=horn(1,...(wh.F.r(.55,.34)));
const smooth=(P,c,lw)=>{path(P,16);if(lw){g.lineWidth=lw;g.strokeStyle=K;g.stroke()}if(c){g.fillStyle=c;g.fill()}};
const all=[...WL,wb,wh,...aL,...aR];
soft(1430,560,640,'#3ffcff',.35);
for(const[c,lw]of[['#fff',46],[K,24]]){g.strokeStyle=c;g.lineWidth=lw;[h1,h2].forEach(q=>{path(q,16);g.stroke()});outline(all,lw/2,c)}
[h1,h2].forEach((q,i)=>{smooth(q,lg(q[5][0],q[5][1],q[0][0],q[0][1],'#8dfff5','#23b9c4','#0d5468'),11);{const e=i?1:-1;ink([[q[1][0]+e*34,q[1][1]+16],[q[2][0]+e*30,q[2][1]-8],[q[9][0]+e*18,q[9][1]+16],[q[10][0]+e*2,q[10][1]+18]],9,'#e6fffb',.1,.1);ink([[q[4][0]+e*18,q[4][1]+6],[q[5][0]+e*12,q[5][1]+16]],7,'#e6fffb',.2,.2)}});
const leg=s=>({f:(m)=>{fill(face(m,[[0,.62],[.25,.55],[.5,.66],[.75,.56],[1,.64],[1,1],[0,1]]),T,3);[.12,.42,.72].forEach(u=>{fill(face(m,[[u,.78],[u+.18,.78],[u+.18,1.02],[u,1.02]]),BONE,8);ink(face(m,[[u,.78],[u,1]]),5)});},l:m=>fill(face(m,[[0,.6],[1,.6],[1,1],[0,1]]),TL,3)});
WL.forEach(b=>drawBox(b,N,leg()));
drawBox(wb,N,{f:(m)=>{
  // cel shadow right & under chin
  fill(face(m,[[.72,0],[1,0],[1,1],[.62,1],[.7,.5]]),'#103346',30);fill(face(m,[[0,0],[1,0],[1,.10],[.5,.17],[0,.1]]),'#0c2a3c',20);
  // chest cavity with the soul heart
  const c=m(.5,.52);blob(face(m,[[.3,.2],[.5,.14],[.7,.2],[.74,.5],[.68,.84],[.5,.9],[.32,.84],[.26,.5]]),'#04121d',9);soft(...c,150,'#2ff6ff',.8);
  blob(face(m,[[.42,.36],[.5,.42],[.58,.34],[.66,.44],[.6,.6],[.5,.72],[.4,.6],[.35,.46]]),'#35eef5',7);blob(face(m,[[.45,.42],[.5,.47],[.52,.55],[.47,.58],[.42,.5]]),'#d6fffd');
  for(const s of[0,1])for(let i=0;i<4;i++){const v=.2+i*.185,U=u=>s?1-u:u;const q=face(m,[[U(.03),v+.02],[U(.2),v-.02],[U(.4),v+.035],[U(.43),v+.085],[U(.38),v+.11],[U(.2),v+.075],[U(.03),v+.105]]);path(q,14);g.lineWidth=15;g.strokeStyle=K;g.stroke();g.fillStyle=s?'#dccba4':BONE;g.fill();clip(q,()=>fill(face(m,[[U(.03),v+.07],[U(.2),v+.04],[U(.43),v+.09],[U(.43),v+.13],[U(.03),v+.13]]),BS,3),14)}
 },l:m=>{hatch(m,[[[.2,.2],[.28,.24],[.55,.22]],[[.3,.6],[.5,.64],[.8,.62]],[[.15,.85],[.3,.88],[.45,.86]]],5,'#0f3a4c');}});
drawBox(wh,N,{f:(m)=>{
  fill(face(m,[[0,0],[1,0],[1,.09],[.85,.09],[.85,.15],[.62,.15],[.62,.1],[.36,.1],[.36,.17],[.14,.17],[.14,.11],[0,.11]]),'#2ba0aa',3);
  fill(face(m,[[.8,0],[1,0],[1,1],[.72,1],[.78,.5]]),'#103346',30);
  // worried brow ridges
  for(const s of[0,1]){const U=u=>s?1-u:u;const q=face(m,[[U(.1),.40],[U(.38),.24],[U(.42),.31],[U(.14),.50]]);path(q,12);g.lineWidth=13;g.strokeStyle=K;g.stroke();g.fillStyle=TL;g.fill()}
  // screaming mouth
  const M=face(m,[[.2,.62],[.32,.47],[.5,.44],[.68,.47],[.8,.62],[.78,.84],[.62,.95],[.5,.93],[.38,.95],[.22,.84]]);blob(M,'#3a0b2b',14);g.save();blob(M,null);g.clip();
  blob(face(m,[[.3,.95],[.36,.78],[.5,.82],[.64,.78],[.7,.95],[.5,1.05]]),'#ff6f8e',7);
  [[.24,.12],[.36,.13],[.495,.13],[.63,.12],[.75,.1]].forEach(([u,h])=>{const q=face(m,[[u-.055,.42],[u+.055,.42],[u+.045,.50+h*.6],[u-.045,.50+h*.6]]);path(q,8);g.fillStyle='#fffbe6';g.fill();g.lineWidth=6;g.strokeStyle=K;g.stroke()});[[.33,.1],[.67,.1]].forEach(([u,h])=>{const q=face(m,[[u-.045,.98],[u+.045,.98],[u+.035,.98-h*1.5],[u-.035,.98-h*1.5]]);path(q,8);g.fillStyle='#fffbe6';g.fill();g.lineWidth=6;g.strokeStyle=K;g.stroke()});g.restore();g.lineWidth=11;g.strokeStyle=K;blob(M,null);g.stroke();
 },t:m=>{fill(face(m,[[0,0],[1,0],[1,1],[0,1]]),'#3bbcc0',2);hatch(m,[[[.2,.4],[.4,.36],[.6,.4]],[[.5,.7],[.65,.66],[.85,.7]]],5,'#19747f')}});
const arm={f:m=>{fill(face(m,[[.62,0],[1,0],[1,1],[.55,1]]),'#103346',12)}};
const fore={};for(const n of'flrk')fore[n]=(m)=>{fill(face(m,[[0,.66],[.3,.6],[.3,.7],[.62,.7],[.62,.6],[1,.64],[1,1],[0,1]]),n=='r'?'#127a88':T,4);const q=face(m,[[.18,.12],[.56,.12],[.56,.2],[.82,.2],[.82,.4],[.62,.4],[.62,.5],[.34,.5],[.34,.36],[.18,.36]]);path(q,5);g.fillStyle=n=='r'?'#b7a482':BONE;g.fill();g.lineWidth=8;g.strokeStyle=K;g.stroke();clip(q,()=>fill(face(m,[[.62,.2],[.82,.2],[.82,.5],[.34,.5],[.34,.43],[.62,.36]]),n=='r'?'#97836c':BS,3),5);ink(face(m,[[.28,.2],[.42,.19]]),6,'#fffbe8')};fore.b=m=>{fill(face(m,[[0,0],[1,0],[1,1],[0,1]]),TL,2);[.33,.66].forEach(u=>ink(face(m,[[u,.1],[u+.01,.5],[u,.95]]),7))};
drawBox(aR[0],N,arm);drawBox(aL[0],N,arm);drawBox(aR[1],N,fore);drawBox(aL[1],N,fore);
// warm rim from the cookie
const rim=(b,n,u,v0,v1,c='#ffe9a0',lw=8)=>b.vis[n]&&ink([[u,v0],[u,(v0+v1)/2],[u,v1]].map(p=>b.F[n](...p)),lw,c,.1,.1);
rim(aL[1],'l',.12,.1,.9);rim(aL[0],'l',.12,.1,.7);rim(wb,'l',.1,.3,.95);rim(wh,'l',.12,.12,.8);
// sweat drops
const drop=(x,y,s,a)=>{const q=[[0,-2.3],[.45,-1.05],[1,.1],[.7,.95],[0,1.2],[-.7,.95],[-1,.1],[-.45,-1.05]].map(([u,v])=>[x+s*(u*Math.cos(a)-v*Math.sin(a)),y+s*(u*Math.sin(a)+v*Math.cos(a))]);blob(q,'#6fdcff',9);g.fillStyle='#6fdcff';g.fill();ink([[x-s*.4,y+s*.0],[x-s*.38,y+s*.45],[x-s*.05,y+s*.7]],6,'#fff')};
drop(1225,82,25,-.5);drop(1700,92,28,.5);drop(1862,250,22,1.1);

// ================= YOU (Nada de orelha: so a skin)
const Rd={f:'#b3261f',l:'#7f1519',r:'#e2452f',t:'#cf3527',b:'#5c0f16',k:'#7f1519'},Br={f:'#5a3524',l:'#39211a',r:'#7c4c33',t:'#7c4c33',b:'#2b1712'},Gy={f:'#8f9489',l:'#5d625d',r:'#c3c6b6',t:'#c3c6b6',b:'#4b504d'},Dk={f:'#3b3b42',l:'#232329',r:'#62626b',t:'#62626b',b:'#1a1a1f'};
const f=Ch({x:400,y:560,s:35,D:60,yaw:.30,pitch:.06,roll:.05});
const fb=Bx(f,[0,0,0],[0,-13,0],9,4.6),fs=Bx(f,[0,-12.2,0],[0,-18,0],9.1,4.8),fh=Bx(f,[.2,9.6,.6],[0,.2,.8],10.2,9.4);
const ra=[Bx(f,[-6.6,-.4,0],[-8.6,-7,.5],4.3,4.3),Bx(f,[-8.5,-6.3,.5],[-4.6,-11.4,3.2],4.3,4.3)],la=[Bx(f,[5.2,-2.2,.2],[9.6,-7.6,1.6],4.3,4.3),Bx(f,[8.9,-7.3,1.6],[13.6,-.2,2.6],4.2,4.2)];
const FA=[fs,fb,...ra,...la,fh];
for(const[c,lw]of[['#fff',23],[K,12]])outline(FA,lw,c);
drawBox(fs,Br,{f:m=>{fill(face(m,[[0,0],[.4,0],[.34,1],[0,1]]),'#40241a',10);ink(face(m,[[.5,.3],[.51,.6],[.5,1]]),8)}});
drawBox(fb,Rd,{f:m=>{fill(face(m,[[0,0],[1,0],[1,.13],[.5,.2],[0,.15]]),'#7f1519',16);fill(face(m,[[0,0],[.16,0],[.12,1],[0,1]]),'#8e1a1b',10);
  const q=face(m,[[.2,.05],[.84,.05],[.86,.55],[.72,.9],[.32,.92],[.2,.6]]);path(q,34);g.fillStyle='#e8705a';g.fill();g.lineWidth=7;g.strokeStyle=K;g.stroke();clip(q,()=>{fill(face(m,[[.2,0],[.86,0],[.86,.16],[.5,.24],[.2,.18]]),'#b94438',14);fill(face(m,[[.1,0],[.34,.1],[.32,.95],[.1,.95]]),'#c9533f',14)},34);
  // torn holes
  fill(face(m,[[.40,.30],[.52,.26],[.56,.34],[.70,.30],[.66,.44],[.58,.46],[.56,.60],[.48,.54],[.36,.56],[.42,.44]]),K,3);ink(face(m,[[.45,.40],[.5,.42],[.56,.39]]),6,'#6b6b75');
  fill(face(m,[[.2,.70],[.32,.74],[.36,.84],[.46,.88],[.36,.94],[.2,.92]]),K,3);hatch(m,[[[.74,.62],[.78,.68],[.76,.76]],[[.66,.7],[.7,.76],[.67,.83]]],5,'#a93b30');}});
const slv={};for(const n of'flrtbk')slv[n]=m=>{hatch(m,[[[.2,.3],[.4,.36],[.55,.3]],[[.5,.62],[.62,.68],[.8,.64]]],5,'#5c0f16')};
drawBox(ra[0],Rd,{f:m=>{fill(face(m,[[0,0],[.35,0],[.3,1],[0,1]]),'#8e1a1b',8);fill(face(m,[[.45,.5],[.7,.44],[.66,.62],[.82,.7],[.56,.76],[.4,.66]]),K,3)}});
const hand=(C,cut,ring)=>{const o={};for(const n of'flrtk')o[n]=m=>{const c={f:C.f,l:C.l,r:C.r,t:C.t,k:C.l}[n];fill(face(m,[[-.1,cut],[.25,cut-.05],[.5,cut+.03],[.75,cut-.04],[1.1,cut],[1.1,1.1],[-.1,1.1]]),c,4);ink(face(m,[[0,cut],[.25,cut-.05],[.5,cut+.03],[.75,cut-.04],[1,cut]]),9,K,1,1);ink(face(m,[[0,cut+.2],[.5,cut+.23],[1,cut+.2]]),6,K,.6,.6)};o.b=m=>fill(face(m,[[0,0],[1,0],[1,1],[0,1]]),C.b,2);return o};
drawBox(ra[1],Rd,hand(Gy,.5));
drawBox(la[0],Rd,{f:m=>{fill(face(m,[[.0,.45],[.3,.35],[.36,.6],[.2,.8],[0,.8]]),K,3)},...{}});drawBox(la[1],Rd,hand(Dk,.56));
// HEAD
drawBox(fh,Rd,{f:m=>{
  fill(face(m,[[0,0],[.2,0],[.13,.5],[.16,1],[0,1]]),'#8e1a1b',30);
  // skin marks on the forehead corners (flat, no ears)
  for(const s of[0,1]){const U=u=>s?1-u:u;fill(face(m,[[U(0),0],[U(.2),0],[U(.2),.10],[U(.11),.10],[U(.11),.2],[U(0),.2]]),s?'#e8705a':'#c9533f',5)}
  hatch(m,[[[.38,.10],[.5,.075],[.62,.10]],[[.42,.17],[.5,.155],[.58,.17]]],7,'#7f1519');
  // muzzle
  const z=face(m,[[.2,.56],[.8,.56],[.95,.66],[.95,.96],[.05,.96],[.05,.66]]);path(z,30);g.fillStyle='#e8705a';g.fill();g.lineWidth=8;g.strokeStyle=K;g.stroke();clip(z,()=>{fill(face(m,[[.05,.5],[.24,.5],[.2,1],[.05,1]]),'#c9533f',14);},30);
  // smirk with fangs
  const s=face(m,[[.13,.74],[.3,.795],[.5,.805],[.7,.79],[.88,.70],[.86,.84],[.7,.93],[.5,.945],[.3,.93],[.16,.85]]);blob(s,'#3a0710',12);g.save();blob(s,null);g.clip();
  const tooth=(u,w,v,d)=>{const q=face(m,[[u-w,v],[u+w,v],[u+w*.55,v+d],[u-w*.55,v+d]]);path(q,9);g.fillStyle='#fff6d8';g.fill();g.lineWidth=6;g.strokeStyle=K;g.stroke()};
  tooth(.21,.05,.73,.10);tooth(.33,.055,.75,.135);tooth(.45,.05,.76,.09);tooth(.56,.05,.76,.09);tooth(.68,.055,.74,.135);tooth(.80,.05,.69,.12);g.restore();blob(s,null);g.lineWidth=10;g.strokeStyle=K;g.stroke();ink(face(m,[[.86,.66],[.9,.69],[.905,.74]]),9);ink(face(m,[[.09,.72],[.12,.735],[.14,.77]]),9);
  // nose
  const n=face(m,[[.39,.55],[.61,.55],[.62,.62],[.55,.69],[.45,.69],[.38,.62]]);path(n,14);g.fillStyle=K;g.fill();ink(face(m,[[.43,.58],[.48,.572],[.53,.58]]),8,'#8b8b99');
  // SUNGLASSES
  const L=u=>face(m,[[u-.2,.27],[u+.2,.27],[u+.185,.45],[u+.11,.545],[u-.11,.545],[u-.185,.45]]);
  fill(face(m,[[-.02,.265],[1.02,.265],[1.02,.36],[-.02,.36]]),K,4);
  for(const u of[.265,.735]){const q=L(u);path(q,22);g.fillStyle=K;g.fill();g.lineWidth=11;g.strokeStyle=K;g.stroke();clip(q,()=>{fill(face(m,[[u-.2,.45],[u,.5],[u+.2,.42],[u+.2,.6],[u-.2,.6]]),'#262a4d',20);
    fill(face(m,[[u-.10,.27],[u-.01,.27],[u-.10,.5],[u-.19,.5]]),'#ffffff',2);fill(face(m,[[u+.025,.27],[u+.06,.27],[u-.03,.5],[u-.065,.5]]),'#ffffff',2)},22);}
  ink(face(m,[[.03,.253],[.5,.247],[.97,.253]]),7,'#ffd98a',.1,.1);
  ink(face(m,[[.965,.06],[.972,.15],[.965,.22]]),9,'#ffe9a0',.1,.1);ink(face(m,[[.965,.42],[.97,.5],[.965,.6]]),9,'#ffe9a0',.1,.1);
 },r:m=>{fill(face(m,[[-.02,.265],[1,.265],[1,.34],[-.02,.36]]),K,2);hatch(m,[[[.3,.12],[.45,.1],[.65,.12]],[[.4,.62],[.55,.66],[.75,.63]]],6,'#a3241e')},l:m=>{fill(face(m,[[0,.265],[1.02,.265],[1.02,.36],[0,.34]]),K,2)},t:m=>{hatch(m,[[[.2,.5],[.4,.46],[.6,.5]]],6,'#f58a6b')}},{lw:12});
rim(la[1],'r',.8,.05,.45);

// ================= COOKIE
const[cx,cy]=CK,r=112;soft(cx,cy,190,'#ffe27a',.5);const ring=(R0,j=0)=>Array.from({length:26},(_,i)=>{const a=i/26*6.283,q=R0*(1+.022*Math.sin(i*2.3)+.018*Math.cos(i*4.1));return[cx+j+q*Math.cos(a),cy+q*.97*Math.sin(a)]});
for(const[c,lw]of[['#fff',46],[K,24]]){blob(ring(r),null);g.lineWidth=lw;g.strokeStyle=c;g.stroke()}
blob(ring(r),'#b8641f');g.save();blob(ring(r),null);g.clip();blob(ring(r*.97,-9).map(([x,y])=>[x,y-9]),'#e99a3e');blob(ring(r*.78,-16).map(([x,y])=>[x,y-16]),'#f6b356');
for(const[x,y,s,a]of[[-52,-48,20,.3],[18,-62,16,-.4],[62,-18,19,.8],[-70,22,15,.2],[-18,64,19,-.3],[48,50,17,.5],[-6,-8,17,.1]]){const q=[[-1,-.7],[.6,-1],[1.1,.2],[.4,1],[-.9,.7]].map(([u,v])=>[cx+x+s*(u*Math.cos(a)-v*Math.sin(a)),cy+y+s*(u*Math.sin(a)+v*Math.cos(a))]);path(q,7);g.fillStyle='#4a2113';g.fill();g.lineWidth=6;g.strokeStyle=K;g.stroke();ink([[cx+x-s*.5,cy+y-s*.35],[cx+x,cy+y-s*.5],[cx+x+s*.3,cy+y-s*.45]],5,'#b06a45')}g.restore();
ink([[cx-88,cy-22],[cx-70,cy-62],[cx-34,cy-88]],11,'#fff4cf',.1,.1);
// finger over the cookie
{const Q=[[cx-58,cy+128],[cx-66,cy+92],[cx-50,cy+52],[cx-22,cy+46],[cx-12,cy+66],[cx-16,cy+104],[cx-10,cy+132]];path(Q,14);g.lineWidth=22;g.strokeStyle=K;g.stroke();g.fillStyle='#4a4a54';g.fill();clip(Q,()=>fill([[cx-34,cy+40],[cx,cy+40],[cx,cy+140],[cx-30,cy+140]],'#77777f',4),14);ink([[cx-52,cy+88],[cx-36,cy+84],[cx-22,cy+88]],6)}
const star=(x,y,s)=>{const q=[];for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,k=i%2?.24:1;q.push([x+s*k*Math.cos(a),y+s*k*Math.sin(a)])}path(q,3);g.lineWidth=12;g.strokeStyle=K;g.stroke();g.fillStyle='#fff';g.fill()};
star(1035,352,32);star(775,375,24);star(1045,590,22);

// ================= 27 : hand lettering, white like the reference
const two=[[0,34],[22,6],[70,-4],[118,8],[138,44],[128,84],[82,134],[146,130],[142,184],[-4,190],[0,142],[66,80],[76,56],[62,46],[46,62],[-2,66]],sev=[[0,4],[150,-6],[152,44],[100,186],[36,190],[82,58],[2,62]];
const LX=738,LY=62,LS=.98;const tr=(P,dx,a)=>P.map(([x,y])=>[LX+dx+LS*(x*Math.cos(a)-y*Math.sin(a)),LY+LS*(x*Math.sin(a)+y*Math.cos(a))]);
const A2=tr(two,0,-.06),A7=tr(sev,166,.05);
for(const q of[A2,A7]){path(q.map(p=>[p[0]+7,p[1]+11]),9);g.lineWidth=26;g.strokeStyle=K;g.stroke();g.fillStyle=K;g.fill()}
for(const q of[A2,A7]){path(q,9);g.lineWidth=24;g.strokeStyle=K;g.stroke();g.fillStyle='#fff';g.fill()}
window.done=1;
