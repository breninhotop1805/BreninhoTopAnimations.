import * as THREE from './node_modules/three/build/three.module.js';
const L=new THREE.TextureLoader();
export async function tex(n,rep){const t=await L.loadAsync('tex/'+n+'.png');t.magFilter=t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;return t}
// caixa no padrao Minecraft (y pra baixo, frente em -z)
export function box(W,H,u,v,x,y,z,w,h,d,mats,inf=0,mir=false){
 const x0=x-inf,x1=x+w+inf,y0=y-inf,y1=y+h+inf,z0=z-inf,z1=z+d+inf;
 const F=[[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],u+d,v+d,w,h],[[x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],u+2*d+w,v+d,w,h],
 [[x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],u,v+d,d,h],[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],u+d+w,v+d,d,h],
 [[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],u+d,v,w,d],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],u+d+w,v,w,d]];
 const P=[],U=[],I=[];let n=0;
 for(const f of F){if(!f[6]||!f[7])continue;for(let k=0;k<4;k++)P.push(...f[k]);let a=f[4]/W,b=(f[4]+f[6])/W,c=1-f[5]/H,e=1-(f[5]+f[7])/H;const q=.02/W;a+=q;b-=q;c-=q;e+=q;if(mir)[a,b]=[b,a];U.push(a,c,b,c,b,e,a,e);I.push(n,n+2,n+1,n,n+3,n+2);n+=4}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const o=new THREE.Group();mats.forEach((m,i)=>{const s=new THREE.Mesh(g,m);s.renderOrder=i;s.castShadow=i==0;s.receiveShadow=i==0;o.add(s)});return o}
const solid=t=>new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.85});
const glow=(t,c=0xffffff,k=1)=>{const m=new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,color:new THREE.Color(c).multiplyScalar(k),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});return m};
const piv=(p,x,y,z,...c)=>{const g=new THREE.Group();g.position.set(x,y,z);c.forEach(k=>g.add(k));p.add(g);return g};
function root(h){const r=new THREE.Group(),i=new THREE.Group();i.rotation.x=Math.PI;i.position.y=h;r.add(i);r.i=i;return r}
export async function enderman(){const a=await tex('enderman'),e=await tex('enderman_eyes');const m=[solid(a),glow(e,0xffffff,1.25)],M=[solid(a)];const r=root(42),i=r.i;
 r.body=piv(i,0,0,0,box(64,32,32,16,-4,0,-2,8,12,4,M));
 r.head=piv(i,0,0,0);r.top=piv(r.head,0,0,0,box(64,32,0,0,-4,-8,-4,8,8,8,m));r.jaw=piv(r.head,0,0,0,box(64,32,0,16,-4,-8,-4,8,8,8,M,-.5));
 r.ra=piv(i,-5,2,0,box(64,32,56,0,-1,-2,-1,2,30,2,M));r.la=piv(i,5,2,0,box(64,32,56,0,-1,-2,-1,2,30,2,M,0,true));
 r.rl=piv(i,-2,12,0,box(64,32,56,0,-1,0,-1,2,30,2,M));r.ll=piv(i,2,12,0,box(64,32,56,0,-1,0,-1,2,30,2,M,0,true));return r}
// "humano": pele do Steve esticada no corpo do Enderman, com os olhos roxos
export async function humano(){const a=await tex('steve'),e=await tex('enderman_eyes');const M=[solid(a)];const r=root(42),i=r.i;
 r.body=piv(i,0,0,0,box(64,64,16,16,-4,0,-2,8,12,4,M));r.head=piv(i,0,0,0,box(64,64,0,0,-4,-8,-4,8,8,8,M),box(64,64,32,0,-4,-8,-4,8,8,8,M,.4));
 const eg=box(64,32,0,0,-4,-8,-4,8,8,8,[glow(e,0xd040ff,1)],.06);r.head.add(eg);
 const limb=(px,py,u,v)=>{const b=box(64,64,u,v,-2,0,-2,4,12,4,M);b.scale.set(.72,2.5,.72);return piv(i,px,py,0,b)};
 r.ra=limb(-5.5,0,40,16);r.la=limb(5.5,0,32,48);r.rl=limb(-2,12,0,16);r.ll=limb(2,12,16,48);return r}
export async function warden(){const a=await tex('warden'),b=await tex('warden_bioluminescent_layer'),h=await tex('warden_heart'),s=await tex('warden_pulsating_spots_1');
 const g1=glow(b,0xffffff,1.6),g2=glow(h,0xffffff,2),g3=glow(s,0xffffff,1.3);const m=[solid(a),g1,g2,g3];const r=root(34),i=r.i;r.heart=g2;r.spots=g3;const X=(u,v,...q)=>box(128,128,u,v,...q,m);
 const B=r.body=piv(i,0,21,0,X(0,0,-9,-13,-4,18,21,11));B.position.y=13+8-0;
 r.rr=piv(B,-7,-2,-4,X(90,11,-2,-11,-.1,9,21,0));r.lr=piv(B,7,-2,-4,box(128,128,90,11,-7,-11,-.1,9,21,0,m,0,true));
 r.head=piv(B,0,-13,0,X(0,32,-8,-16,-5,16,16,10));r.rt=piv(r.head,-8,-12,0,X(52,32,-16,-13,0,16,16,0));r.lt=piv(r.head,8,-12,0,X(58,0,0,-13,0,16,16,0));
 r.ra=piv(B,-13,-13,1,X(44,50,-4,0,-4,8,28,8));r.la=piv(B,13,-13,1,X(0,58,-4,0,-4,8,28,8));
 r.rl=piv(i,-5.9,21,0,X(76,48,-3.1,0,-3,6,13,6));r.ll=piv(i,5.9,21,0,X(76,76,-2.9,0,-3,6,13,6));return r}
