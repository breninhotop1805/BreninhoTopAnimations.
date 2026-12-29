const B=[];const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
// ocean
const oc=[];const cor=['brain_coral_block','fire_coral_block','horn_coral_block','tube_coral_block','bubble_coral_block'];
for(let x=-9;x<=9;x++)for(let z=-7;z<=5;z++){let h=z<-5?2:(z<-3&&Math.abs(x)>3?1:0);for(let y=Math.max(0,h-1);y<=h;y++)oc.push([(z<-3&&rnd()<.35)?cor[rnd()*5|0]:'sand',x,y,z]);}
for(const[x,z,h,c]of[[-6,-3,4,1],[-7,-4,6,3],[6,-4,5,0],[7,-3,3,4],[5,-5,7,2],[-4,-5,3,2]])for(let y=1;y<=h;y++)oc.push([cor[c],x,y,z]);
const cv=[];for(let x=-9;x<=9;x++)for(let z=-7;z<=5;z++){const p=rnd();cv.push([p<.45?'sculk':p<.8?'deepslate':'tuff',x,0,z,p>=.45&&p<.8?'deepslate_top':0]);}
for(let x=-9;x<=9;x++)for(let y=1;y<=11;y++){const d=Math.hypot(x*.8,y-5);if(d>4.1){const p=rnd();cv.push([p<.3?'sculk':p<.75?'deepslate':'tuff',x,y,-6+(d>6?1:0)+(d>7.4?1:0)])}}
const en=[];for(let x=-14;x<=14;x++)for(let z=-10;z<=5;z++){en.push(['end_stone',x,(z<-7&&Math.abs(x)>4)?1:0,z]);}
for(const[x,z,h,w]of[[-10,-9,9,2],[10,-9,7,2],[-13,-5,5,1],[13,-6,11,2]])for(let a=0;a<w;a++)for(let b=0;b<w;b++)for(let y=1;y<=h;y++)en.push(['obsidian',x+a,y,z+b]);
const fo=[];for(let x=-14;x<=14;x++)for(let z=-10;z<=5;z++)fo.push(['grass_block_side',x,z<-6?1:0,z,'grass_block_top','#6fae4a']);
const tree=(x,z,h,g)=>{for(let y=g;y<g+h;y++)fo.push(['dark_oak_log',x,y,z]);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let y=0;y<3;y++)if(Math.abs(a)+Math.abs(b)+y<4+(rnd()<.5))fo.push(['L',x+a,g+h-1+y,z+b])};
tree(-10,-5,6,1);tree(10,-6,7,1);tree(-5,-9,6,2);tree(5,-9,7,2);tree(-13,-8,7,2);tree(13,-3,6,1);
const sc=(b,cam,at,size,x={})=>({m:'scene',blocks:b.filter(k=>k[0]!='L'),cam,at,size,fov:42,...x});
const jobs={
foxy1:{m:'player',tex:'tex/foxy.png',foxy:1,yaw:.42,pitch:.06,p:{ra:[-1.0,.1,.1],la:[-1.45,-.75,0],head:[.02,-.12,.06],body:[.06,0,0],rl:[-.25,0,.1],ll:[.25,0,-.12]}},
foxy2:{m:'player',tex:'tex/foxy.png',foxy:1,yaw:.4,pitch:.02,p:{ra:[0,0,2.6],la:[0,0,-2.5],head:[-.12,-.1,.1],rl:[0,0,.25],ll:[-.5,0,-.2]}},
foxy3:{m:'player',tex:'tex/foxy.png',foxy:1,yaw:.5,pitch:.03,p:{ra:[.25,0,.35],la:[-1.75,-.75,0],head:[-.05,-.1,-.08],rl:[.25,0,.08],ll:[-.3,0,-.08]}},
squid:{m:'squid',yaw:-.35,pitch:.05,roll:.1,look:-.08},
warden:{m:'warden',yaw:-.3,pitch:.0,face:1,fov:45,amb:'#cfe6ff',ai:2.8,li:4,p:{ra:[-.2,0,2.78],la:[-.2,0,-2.7],body:[-.1,0,-.05],head:[.05,.05,.1],rt:[0,.3,-.1],lt:[0,-.3,.1],rl:[-.3,0,.1],ll:[.2,0,-.14]}},
cookie:{m:'item',tex:'tex/items/cookie.png',yaw:.45,pitch:.2,depth:2.4},
bucket:{m:'item',tex:'tex/items/milk_bucket.png',yaw:-.35,pitch:.1,depth:3},
creeper:{m:'creeper',yaw:-.35,pitch:.1,hat:0,look:-.06},
creeper3:{m:'creeper',yaw:-.6,pitch:.05,look:-.1,p:{head:[.05,.2,.12]}},
axo:{m:'axolotl',yaw:-.5,pitch:.45},
dragon:{m:'dragon',yaw:0,pitch:0,hat:1,look:0,fov:70,cam:[0,25,215],at:[0,4,0],hsc:2.5,ai:3.2,li:4.6,amb:'#c9b0ff',hp:[0,-20,-40],p:{head:[.06,0,.09],jaw:.4,wl:[.2,.3,-.35],wr:[.2,-.3,.35],wt:[0,0,-.6]}},
claw:{m:'claw',yaw:0,pitch:.35,ai:3.2,li:4.6,amb:'#c9b0ff'},
hero:{m:'player',tex:'tex/hero.png',hero:1,yaw:0,pitch:0},
bg_ocean:sc(oc,[0,75,230],[0,62,-40],[1500,1440],{amb:'#6fe0ff',ai:2.4,li:2}),
bg_cave:sc(cv,[0,85,230],[0,82,-40],[1500,1440],{amb:'#4fc3d8',ai:1.8,li:1.4}),
bg_end:sc(en,[0,60,270],[0,95,-40],[2560,1440],{amb:'#c8a4ff',ai:2.2,li:2.4}),
bg_forest:{m:'scene',blocks:fo.map(b=>b[0]=='L'?['moss_block',b[1],b[2],b[3],0]:b),cam:[0,60,270],at:[0,85,-40],size:[2560,1440],fov:42,amb:'#8fb4ff',ai:1.6,li:1.4},
};
const only=process.argv[2]&&process.argv[2].split(',');require('./shoot')(only?Object.fromEntries(only.map(k=>[k,jobs[k]])):jobs).catch(e=>console.log(e));
