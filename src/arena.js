import {cast,clamp} from './combat.js';
import {atlas} from './atlas.js';
import {fx,say,battle} from './sound.js';

const game=document.querySelector('#game'),c=game.getContext('2d',{alpha:false});
const ash=document.querySelector('#ash').getContext('2d');
const G=596,pi=Math.PI,tau=pi*2,rnd=Math.random,sin=Math.sin,cos=Math.cos;
const gold='#ffca5e',red='#fc3419',cream='#fff5d4';
const img={},gravity=.52,mod=(n,v)=>((n%v)+v)%v;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let width=1280;
export function resize(){
 if(!game.clientHeight)return;
 const next=clamp(Math.round(game.clientWidth/game.clientHeight*360)*2,800,1280);
 if(width!==next){game.width=width=next}
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(game);
else addEventListener('resize',resize);
let particles=[],stains=[],shake=0,pop=0,toast=[],stage=0,mid=640,zoom=1,trail=[],rays=[],artBlood=true;
// Сначала загружаем портреты. Если сеть прервалась, повторяем только недошедшие файлы.
export async function loadArt(){
 const queue=['face','stage','actor','motion'].flatMap(key=>[0,1,2,3].map(i=>key+i));
 async function worker(){
  while(queue.length){
   const key=queue.shift();
   if(img[key]?.naturalWidth)continue;
   for(let attempt=0;attempt<3;attempt++){
    const a=img[key]=new Image();
    const ok=await new Promise(resolve=>{
     a.onload=()=>resolve(true);a.onerror=()=>resolve(false);
     a.src='assets/'+key+'.webp';
    });
    if(ok)break;
    if(attempt===2)throw Error(key);
    await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));
   }
  }
 }
 await Promise.all(Array.from({length:4},worker))
}
export function arena(n,blood){
 stage=n;artBlood=blood;particles=[];stains=[];rays=[];trail=[];shake=pop=0;toast=[];mid=640;zoom=1;
}
const dust=Array.from({length:165},()=>[rnd()*1350,rnd()*770,rnd(),rnd()*6.28]);
export function embers(ms){
 if(reduced)return;ash.clearRect(0,0,960,540);
 for(let [x,y,z,phase] of dust){
  const snow=z<.32,t=ms*.001,rad=1+z*2;
  ash.fillStyle=snow?'#a2d7ff':'#ff6925';ash.globalAlpha=(.22+.18*sin(t*3+phase))*(1+z);
  ash.fillRect(mod(x+t*(snow?-42:14)+sin(t+phase)*23,960),mod(y+t*(snow?53:-28)*(.54+z),540),rad*.75,rad*1.4);
 }
}
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function grad(x,y,h,colors){
 let g=c.createLinearGradient(x,y,x,y+h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
}
function poly(points,color,stroke,sw=2){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}
}
function line(x,y,a,b,col,width=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
function glow(x,y,r,col,alpha=1,sy=1){
 c.save();c.translate(x,y);c.scale(1,sy);c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
 const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(.38,col+'62');g.addColorStop(1,col+'00');
 rect(-r,-r,r*2,r*2,g);c.restore()
}
function text(s,x,y,size,fill=cream,align='center',font='Rus',stroke=3,slant=0){
 c.save();c.translate(x,y);c.transform(1,0,-slant,1,0,0);
 c.font=size+'px '+font+', sans-serif';c.textAlign=align;c.textBaseline='middle';
 c.lineJoin='round';if(stroke){c.strokeStyle='#08060c';c.lineWidth=stroke*2;c.strokeText(s,0,1)}
 c.fillStyle=Array.isArray(fill)?grad(0,-size*.45,size*.85,fill):fill;c.fillText(s,0,0);c.restore()
}
function headline(s,y,size=95,hot=false){
 size=Math.min(size,(width-65)/(.76*s.length));
 const colors=hot?['#fff0a0','#ff7b1d','#dd1307','#9d1400']:['#fff','#fff1cd','#baa286','#ffd276'];
 text(s,640,y+5,size,'#580805','center','Rus',7,.11);
 text(s,640,y,size,colors,'center','Rus',2,.11)
}
function scatter(x,y,count,col,dir=0,force=1,kind='spark'){
 for(let i=0;i<count;i++){
  const v=(3+rnd()*14)*force,angle=rnd()*tau;
  particles.push({x,y,vx:v*(cos(angle)+dir*.67),vy:v*sin(angle)-v*.51,life:15+rnd()*28,kind,col,size:1.6+rnd()*(kind==='spark'?3:6)});
 }
}
function burst(x,y,color,scale=1){
 scatter(x,y,30*scale,color,0,scale);scatter(x,y,12*scale,'#fff1a3',0,scale);
 rays.push({x,y,color,ttl:10,size:scale});
}
function bolt(x1,y1,x2,y2,col,t,w=3){
 const p=[[x1,y1]];
 for(let i=1;i<15;i++){
  const amp=sin(i*pi/15)*26;
  p.push([x1+(x2-x1)*i/15+sin(i*83.1+t*.7)*amp,y1+(y2-y1)*i/15+cos(i*13.22+t)*amp]);
 }
 p.push([x2,y2]);c.save();c.globalCompositeOperation='lighter';
 for(const [size,alpha] of [[w*6,.12],[w*2,.6],[w,1]]){
  c.lineWidth=size;c.globalAlpha=alpha;c.strokeStyle=size===w?'#fffdeb':col;c.beginPath();
  for(const [x,y] of p)c.lineTo(x,y);c.stroke()
 }
 c.restore()
}
export function cue(m,e){
 const a=m.f[e.i],ch=a&&cast[a.id],pan=a?clamp((a.x-640)/740,-.8,.8):0;
 switch(e.type){
  case 'enter':say('in'+a.id);fx(ch.fx,.5,1,pan);break;
  case 'round':say('round'+m.round);fx('gong',.54,1.2);break;
  case 'live':say('go');battle(1);fx('kick',.45);break;
  case 'jump':fx('whoosh',.45,.88,pan);break;
  case 'land':fx('land',.45,1,pan);scatter(a.x,G,9,'#c1d6f6',0,.4);break;
  case 'swing':fx('whoosh',.56,.94+rnd()*.3,pan);break;
  case 'special':
   fx(ch.fx,.66,e.boost?.82:1.13,pan);
   if(e.boost){say(a.id?'super'+a.id:'fatal0');pop=5;toast[a.i]={t:66,s:ch.skill}}
   break;
  case 'block':fx('guard',.67,.92+rnd()*.18,pan);burst(e.x,G-e.height,'#46aeff',.66);break;
  case 'hit':{
   fx(e.heavy?'kick':'punch',.97,.86+rnd()*.28,pan);
   if(e.heavy)fx('crush',.43,1.22,pan);
   shake=e.heavy?12:6;pop=e.boost?5:e.heavy?3:1;
   burst(e.x,G-e.height,e.boost?ch.color:'#ff8528',e.heavy?1.32:.76);
   if(artBlood)scatter(e.x,G-e.height,e.heavy?28:11,'#c81220',e.dir,.86,'blood');
   if(e.kind==='frost')scatter(e.x,G-e.height,16,'#6aebff',e.dir,.8,'ice');
   break;
  }
  case 'chain':toast[e.i]={t:55,s:ch.combo};fx(ch.fx,.43);break;
  case 'charged':fx('guard',.49,1.5);break;
  case 'finish':say('finish');battle(.12);fx('gong',.69,.72);break;
  case 'fatal':say('fatal'+a.id,m.finishDelay);fx('whoosh',.9,.66);break;
  case 'slam':{
   const x=640+170*(a.i?-1:1);
   fx(ch.fx,1,.78);fx('kick',.89,.68);fx('blast',.69,.9);shake=24;pop=9;
   burst(x,G-140,ch.color,2.2);scatter(x,G-142,100,ch.color,0,1.15,a.id===1?'ice':'spark');
   if(artBlood&&a.id!==1)scatter(x,G-158,96,'#ba081d',0,1.35,'blood');
   break;
  }
  case 'out':say('out');break;
  case 'taunt':say('stop');break;
  case 'ko':battle(.28);fx('gong',.69,.86);break;
  case 'victory':say(a.hp===100?'perfect':'win'+a.id);break;
  case 'done':battle(.15);break;
 }
}
export function animate(m){
 shake*=.79;pop=Math.max(0,pop-1);
 for(const a of m.f){
  if(toast[a.i])toast[a.i].t--;
  if(a.move?.special&&a.move.t>=a.move.wind&&a.move.t<a.move.wind+a.move.span){
   if(a.id===2||a.id===0)trail.push({id:a.id,x:a.x,face:a.face,p:pose(a,m.clock),ttl:8});
  }
 }
 trail=trail.filter(v=>--v.ttl>0);
 for(const s of m.shots)scatter(s.x,G-s.y,3,cast[m.f[s.i].id].color,-Math.sign(s.dx),.45);
 for(const p of particles){
  p.x+=p.vx;p.y+=p.vy;p.vy+=gravity;p.life--;
  if(p.y>G+6){
   if(p.kind==='blood'&&artBlood)stains.push([p.x,G+rnd()*32-8,p.size*(1+rnd())]);
   p.life=0
  }
 }
 if(stains.length>115)stains.splice(0,stains.length-115);
 particles=particles.filter(p=>p.life>0);rays=rays.filter(p=>--p.ttl>0);
 const diff=Math.abs(m.f[0].x-m.f[1].x),average=(m.f[0].x+m.f[1].x)/2;
 const target=m.phase==='fatal'?1.13:m.phase==='intro'?1.03:1+clamp((640-diff)/2600,0,.16);
 zoom+=(target-zoom)*.06;mid+=((m.phase==='fatal'?640:average)-mid)*.12;
}
function fireworks(x,y,t,offset,clr){
 const age=mod(t+offset,270)/78;if(age>1)return;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.8*(1-age);
 for(let i=0;i<39;i++){
  const angle=i*2.4,r=(80+25*sin(i*68))*Math.pow(age,.58),dx=cos(angle)*r,dy=sin(angle)*r;
  line(x+dx*.85,y+dy*.85+age*age*45,x+dx,y+dy+age*age*45,clr,1.9)
 }
 c.restore();glow(x,y,120,clr,.18*(1-age))
}
function background(t,focus,extra){
 const src=img['stage'+stage];
 if(extra>0){
  c.drawImage(src,0,0,src.width,src.height*.12,0,-extra,1280,extra);
  c.drawImage(src,0,src.height*.88,src.width,src.height*.12,0,720,1280,extra);
  rect(0,-extra,1280,extra,'#060611ad');rect(0,720,1280,extra,'#060611ad')
 }
 c.drawImage(src,0,0,1280,720);
 rect(0,0,1280,720,grad(0,0,720,['#020617bd','#08102528','#07112d26','#0a06164f','#01030d96']));
 if(stage===0||stage===3){
  fireworks(740,165,t,44,'#ff9e6f');fireworks(894,196,t,79,'#ffcca3');fireworks(220,170,t,177,'#87e1ff')
 }
 const lum=[[80,395,1200,395],[132,404,1170,404],[344,430,905,404],[88,335,1170,310]][stage];
 for(let k=0;k<4;k+=2){
  const x=lum[k],y=lum[k+1],b=.32+.09*sin(.11*t+x)+.05*sin(.53*t);
  glow(x,y,106,stage===3?'#ff1738':'#ff670e',b);glow(x,634,134,'#ff5524',b*.35,.25);
  if(stage!==3)for(let j=0;j<26;j++){
   const age=mod(t*1.32+j*13,125);c.globalAlpha=(1-age/125)*.82;rect(x+sin(age*.04+j)*j*1.2,y-age,2,3,'#ffa539')
  }
  c.globalAlpha=1
 }
 if(stage===1)glow(713,155,360,'#26ffd1',.12+.06*sin(t*.018),.25);
 if(stage===2)glow(872,430,320,'#ff3408',.28+.05*cos(t*.18));
 // Под снегом мокрый пол, более тёмный под ногами
 for(let [x,y,z,phase] of dust){
  const sx=mod(x-t*(.4+z)+sin(t*.018+phase)*16,1340)-30,sy=mod(y+(stage===2?-1:1)*t*(.6+z*1.5),734);
  c.globalAlpha=.18+z*.42;rect(sx,sy,1+z*2,1+z*3,stage===2?'#ff953c':'#dfedff')
 }
 c.globalAlpha=1;
 for(const [x,y,size] of stains){
  rect(x-size,y,size*2,2.5,'#6f0011d9');rect(x,y-1,size*.7,1.5,'#c10920e6')
 }
 if(focus)rect(0,0,1280,720,'rgba(4,2,10,'+focus+')')
}
const anchors=[.46,.44,.48,.44,.38,.45,.32,.37,.44,.43,.33,.21,.31,.55,.49,.48,.46,.46,.53,.47,.3,.33,.48,.47];
function sprite(id,p,x,y,face,opacity=1,rot=0,tint='',mirror=false){
 const h=cast[id].h,scale=h/178,[sx,sy,sw,sh]=atlas[id][p];
 const w=sw*scale*cast[id].w,hh=sh*scale;
 c.save();c.translate(Math.round(x),Math.round(y));
 c.scale(face,mirror?-.54:1);c.globalAlpha*=opacity;
 if(rot){c.translate(0,-hh/2);c.rotate(rot);c.translate(0,hh/2)}
 c.imageSmoothingEnabled=false;
 const sheet=img[(p<16?'actor':'motion')+id];
 if(tint){
  const ctx=ink.getContext('2d');ctx.clearRect(0,0,232,204);ctx.drawImage(sheet,sx,sy,sw,sh,0,0,sw,sh);
  ctx.globalCompositeOperation='source-atop';ctx.fillStyle=tint;ctx.fillRect(0,0,sw,sh);ctx.globalCompositeOperation='source-over';
  c.drawImage(ink,0,0,sw,sh,-w*anchors[p],-hh,w,hh)
 }else c.drawImage(sheet,sx,sy,sw,sh,-w*anchors[p],-hh,w,hh);
 c.restore()
}
const ink=document.createElement('canvas');ink.width=232;ink.height=204;
function pose(a,t){
 if(a.throwTime)return 13;
 if(a.fall)return a.fall>19?13:a.fall>7?14:22;
 if(a.stun)return a.freeze||a.y||a.stun>10?13:19;
 if(a.guard)return a.low?4:3;
 if(a.move){
  const m=a.move,q=m.t-m.wind;
  if(q<0){
   if(m.air)return 5;
   if(m.special)return a.id===0?8:a.id===1?16:a.id===2?2:4;
   return m.type==='sweep'||m.type==='upper'?4:m.pose===11?10:m.pose===6?16:8
  }
  if(q>=m.span+3)return m.air?5:m.pose===11?10:m.type==='sweep'?4:16;
  if(m.type==='fly')return 20;
  if(m.type==='rush')return [7,6,11][Math.min(2,q/7|0)];
  if(m.type==='frost'||m.type==='fire')return 21;
  if(m.type==='throw')return q<3?6:9;
  if(m.type==='ram')return q<8?18:7;
  return m.pose
 }
 if(a.low)return 4;
 if(a.y)return a.vy>10?10:a.vy< -10?17:5;
 if(a.walk)return [0,17,1,16][(t/6|0)%4];
 return [0,0,16,16,2,16,16,0][(t/8+a.i*2|0)%8]
}
function shadow(x,y,size=1){
 const grad=c.createRadialGradient(x,0,0,x,0,134*size);
 grad.addColorStop(0,'#000000fa');grad.addColorStop(.55,'#010409ad');grad.addColorStop(1,'#01030a00');
 c.save();c.translate(0,G+1);c.scale(1,.14);rect(x-160, -144,320,288,grad);c.restore()
}
function drawActor(a,m){
 const s=m.phase,t=m.time,v=cast[a.id],dir=a.face,win=m.winner===a.i,entry=t-159*a.i;
 let p=pose(a,m.clock),x=a.x,y=G-a.y,rot=0,tint='';
 if(s==='intro'){
  if(a.i===0&&t>=160)return;
  if(entry<0)return;
  if(width<1150)x=640-dir*width*.237;
  const u=clamp(entry/54),r=1-u;
  const home=x;
  x-=dir*r*r*585;
  if(a.id===0)p=u<1?[1,17,16,0][(entry/7|0)%4]:entry<96?23:entry<118?8:0;
  if(a.id===1){
   x=home-180*r*dir;y-=r*590;p=u<1?5:entry<72?22:entry<114?21:16;
   if(entry>44&&entry<110)glow(x,G-50,240,v.color,.64*(1-(entry-44)/66))
  }
  if(a.id===2){
   x=home-dir*clamp(1-entry/24)*650;p=entry<26?18:entry<51?12:entry<99?8:0;
   if(entry<44)for(let j=1;j<6;j++)sprite(a.id,p,x-j*44*dir,y,dir,.32*(1-j*.14),0,v.color+'88')
  }
  if(a.id===3){
   x=home;const d=clamp(entry/52);
   if(d<1){glow(x,G-165,256,v.color,1-d);bolt(x,0,x,G,v.color,t,5)}
   if(d<.45)return;
   p=entry<64?22:entry<88?23:entry<118?15:16;
  }
 }else if(s==='finish'){
  p=win?16:((t/32|0)%2?19:22)
 }else if(s==='ko'||s==='done'){
  p=win?(t<28?16:15):(m.tied?22:t<12?13:t<21?22:14)
 }else if(a.throwTime){rot=-(41-a.throwTime)*tau/41}
 else if(a.freeze)tint='#76ecffc9';
 else if(a.flash>3)tint='#ffda9477';
 if(p===0||p===16)y-=Math.max(0,sin((m.clock+a.i*33)*.116)*2);
 shadow(x,y,1-a.y/750);
 sprite(a.id,p,x,G+3+a.y*.5,dir,.14,rot,'',true);
 if(a.rage>=100||a.move?.boost)glow(x,y-142,200,v.color,.24+.08*sin(t*.21));
 sprite(a.id,p,x,y,dir,1,rot,tint);
 if(a.freeze){
  glow(x,y-174,112,v.color,.15,1.8);ice(x,y,1,a.id)
 }
 if(a.guard&&a.low)glow(x+dir*48,y-97,62,'#50e8ff',.48,1.4);
 if(a.move?.special){
  const k=a.move.t-a.move.wind;
  glow(x+dir*(k>=0?118:28),y-(a.id===3?132:196),k<0?77:123,v.color,a.move.boost?.63:.36);
  if(a.id===2&&k>=0&&k<24)bolt(x-75*dir,y-170,x+143*dir,y-196,v.color,t);
 }
}
function ice(x,y,amount){
 c.save();c.translate(x,y);c.scale(1,amount);
 for(let i=0;i<7;i++){
  const x0=(i-3)*31,h=363-Math.abs(x0)*.88+13*sin(i*9),dx=x0*.2;
  poly([[x0-24,0],[x0-22,-h*.64],[x0+dx,-h],[x0+24,-h*.71],[x0+23,0]],i%2?'#4988ef77':'#4edafa80','#beffffa8');
  poly([[x0,-h*.32],[x0+dx,-h],[x0+23,-h*.71]],'#ccffff9a')
 }
 c.restore()
}
function clock(x,y,r,t){
 c.save();c.translate(x,y);glow(0,0,r*1.4,'#c31019',.48);
 for(let d of [1,.92,.67]){
  c.beginPath();c.arc(0,0,r*d,0,tau);c.strokeStyle=gold;c.lineWidth=d===1?7:2;c.stroke();
 }
 for(let j=0;j<12;j++){
  let a=j*tau/12;const z=mod(Math.floor(t/7),12);
  text(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j],sin(a)*r*.8,-cos(a)*r*.8,26,j<=z?'#fffbe4':'#b34d26');
  if(j===z)glow(sin(a)*r*.8,-cos(a)*r*.8,63,gold,.8)
 }
 c.rotate(Math.min(1,t/84)*tau);
 poly([[0,40],[8,-3],[0,-r*.94],[-8,-3]],cream,gold,3);c.restore()
}
function finale(m){
 const win=m.f[m.winner],loser=m.f[1-m.winner],i=win.id,t=m.time,dir=win.i?-1:1,
 x=640-170*dir,z=640+170*dir,clr=cast[i].color,u=clamp(t/86);
 shadow(x,G);
 if(t<86){
  shadow(z,G);sprite(loser.id,t<24?22:i===2&&(t%10)<5?19:13,z,G,-dir,1,0,i===1?'#86e6ffab':i===2&&t%6<3?'#fff9b6df':'');
  if(i===1){ice(z,G,clamp(u*1.55));glow(z,G-162,155,clr,u*.55,1.7)}
  if(i===2){
   for(let k=-1;k<=1;k++)bolt(z+k*180,-20,z,G-40,clr,t+k*91,2+u*5);
   bolt(x+dir*140,G-221,z,G-193,clr,t,4);glow(z,G-130,160,clr,.58)
  }
  if(i===3)clock(z,G-181,212,t);
  for(let k=0;k<13;k++){
   const a=k*tau/13+t*.11,r=300*(1-u)+21;
   glow(z+cos(a)*r,G-158+sin(a)*r,19,clr,.73)
  }
 }else{
  const age=t-86;
  // Раскол по отдельным фрагментам последнего кадра.
  if(age<76){
   const [sx,sy,w,h]=atlas[loser.id][13];
   c.save();c.globalAlpha=clamp(1-age/65);
   for(let yy=0;yy<h;yy+=15)for(let xx=0;xx<w;xx+=15){
    const seed=xx*8.21+yy*45.7,dx=(xx-w/2)*2,dy=yy*2-h*1.83;
    let x0=z+dx+age*(dx*.058+cos(seed)*6),y0=G+dy-age*(13+sin(seed)*10)+.41*age*age;
    if(y0>G+14)continue;
    c.save();c.translate(x0,y0);c.rotate(age*.15*sin(seed));
    if(i===1)poly([[-14,15],[0,-21],[11,-9],[15,12]],'#6de4ff','#e7ffff');
    else if(i===2)rect(-6,-6,12,12,age%4?clr:cream);
    else c.drawImage(img['actor'+loser.id],sx+xx,sy+yy,Math.min(15,w-xx),Math.min(15,h-yy),-12,-12,23,23);
    c.restore()
   }
   c.restore()
  }
  if(age<42){glow(z,G-136,406,clr,1-age/42);glow(z,G+4,354,clr,1-age/42,.19)}
 }
 if(i===0&&t<125){
  const floor= -77+255*(1-(1-clamp(t/44))**3)+405*clamp((t-66)/20)**2-712*clamp((t-92)/33)**2;
  for(let j of [-80,80]){
   rect(z+j-23,-120,46,Math.max(0,floor+70),'#32313b');rect(z+j-8,-120,12,Math.max(0,floor+70),'#acabb5');
   for(let k=1;k<=14;k++)rect(z+j-23,floor-47-k*48,46,6,'#1c141d')
  }
  rect(z-161,floor-72,322,72,grad(0,floor-72,72,['#969393','#201e26','#040409','#938883']));
  for(let j=-6;j<=5;j++)poly([[z+j*25,floor-45],[z+j*25+14,floor-45],[z+j*25+3,floor-17],[z+j*25-11,floor-17]],'#e8a930');
  for(let j=-5;j<=5;j++)poly([[z+j*27-12,floor-6],[z+j*27+12,floor-6],[z+j*27,floor+24]],'#c7c0b5');
  glow(z,floor,174,'#ff3012',.82,.38)
 }
 let p=t<30?8:t<78?[23,21,21,15][i]:t<105?[4,7,7,9][i]:15;
 let dash=t<77?0:clamp((t-77)/9)*clamp((124-t)/21)*(i===0?50:166);
 sprite(win.id,p,x+dir*dash,G,dir);
}
function effects(m){
 for(const s of m.shots){
  const cold=s.m.type==='frost',clr=cold?'#5be0ff':'#ff5614',y=G-s.y,r=s.m.boost?58:39;
  glow(s.x,y,r*2.8,clr,.84);glow(s.x,G,r*2.3,clr,.7,.24);
  c.save();c.translate(s.x,y);c.scale(Math.sign(s.dx),1);c.globalCompositeOperation='lighter';
  for(let j=0;j<18;j++){
   const p=mod(j*.39+m.clock*.073,1),x=r*(.27-3.85*p),a=j*7.4+m.clock*.23;
   const h=r*(sin(a)*.75-(cold?0:p*.7)),size=(1-p)*r*.58;
   c.globalAlpha=(1-p)*.87;
   if(cold)poly([[x+size*2,h],[x,h-size*.5],[x-size,h+size*.24],[x,h+size*.6]],j%2?'#4296ff':'#88e9fa');
   else poly([[x+size,h-size],[x-size,h-.35*size],[x-size*2.9,h+size*(cos(a)-.7)],[x,h+size*.65]],j%2?'#ff3808':'#ffa721')
  }
  c.globalAlpha=1;
  if(cold)poly([[r*1.45,0],[-r*.7,-r*.8],[-r*.36,0],[-r*.7,r*.8]],'#c7faff',cream,2);
  else for(let j=0;j<8;j++)glow(r*.32*cos(j*1.77+m.clock*.22),r*.42*sin(j),r*.83,'#ff962a',.68);
  glow(0,0,r,cream,.93);c.restore()
 }
 for(const p of particles){
  c.globalAlpha=clamp(p.life/10);
  const {x,y,size:r,col}=p;
  if(p.kind==='blood'){rect(x,y,r,r,'#810517');rect(x,y,r*.55,r*.77,'#f32729')}
  else if(p.kind==='ice')poly([[x,y-r*3],[x+r*1.8,y],[x-r,y+r*1.3]],col,'#fff');
  else line(x,y,x-p.vx*.89,y-p.vy*.89,col,r*.7)
 }
 c.globalAlpha=1;
 for(let a of rays){
  const u=a.ttl/10;
  glow(a.x,a.y,180*a.size,a.color,u*.74);
  c.save();c.translate(a.x,a.y);c.globalCompositeOperation='lighter';c.globalAlpha=u;
  for(let i=0;i<13;i++){
   c.rotate(tau/13);
   const l=(52+47*cos(i*79))*a.size*(2-u);
   poly([[-6,3],[l,0],[-4,-8]],i%3?'#ffd58a':a.color)
  }
  c.restore()
 }
}
function hud(m,mode,controls){
 const trim=640-width/2,k=(width-290)/990;
 for(const a of m.f){
  const i=a.i,v=cast[a.id],sign=i?-1:1,left=(i?1196:84)+trim*sign;
  c.save();c.translate(left,0);c.scale(sign*k,1);
  poly([[-21,28],[497,28],[471,91],[-21,91]],'#09070deb','#937758',3);
  rect(0,54,474,26,'#410b17');
  rect(0,54,a.lag*4.74,26,'#c5411a');
  rect(0,54,a.hp*4.74,26,grad(0,54,26,a.hp>28?['#fff7ba','#efb134','#cf671a','#ffaf2f']:['#ffb548','#e53012','#8f0412']));
  for(let j=1;j<10;j++)rect(j*47.4,54,1.7,26,'#20090071');
  rect(30,91,256,12,'#0b0a11f2');rect(31,93,a.rage*2.53,8,a.rage===100&&m.clock%23<10?'#fff6cb':v.color);
  for(let j=1;j<5;j++)rect(30+j*51,92,2,9,'#16131a');
  for(let j=0;j<2;j++){
   const xx=455-j*23;
   poly([[xx-8,96],[xx,89],[xx+8,96],[xx,103]],m.wins[i]>j?gold:'#211920','#ce9661',1)
  }
  c.restore();
  const side=i?'right':'left',x=left+sign*40;
  text(v.name.toUpperCase(),x,36,width<960?25:30,cream,side,'Rus',3,.1);
  text(mode==='local'||mode==='net'?(i?'P2':'P1'):i?'CPU':'P1',left+sign*460*k,39,14,gold,i?'left':'right','Pix',2);
  const px=(i?1174:31)+trim*sign;
  rect(px-3,19,82,87,'#d39349');rect(px,22,76,81,'#190f15');
  c.drawImage(img['face'+a.id],0,33,456,492,px+3,25,70,75);
  if(a.rage===100){glow(x+sign*107,98,125,v.color,.33,.16);text('ЯРОСТЬ  '+controls[i],x,123,19,v.color,side)}
  else if(a.cool>0&&m.phase==='live')text('СИЛА  '+Math.ceil(a.cool/6)/10,x,121,16,'#eadccf',side);
  let msg=toast[i];
  if(m.phase==='live'&&(a.combo>=2||msg?.t>0)){
   const label=msg?.t>0?msg.s.toUpperCase():a.combo+' × КОМБО';
   text(label,(i?1171:109)+trim*sign,167,Math.min(36,(width/2-86)/(.69*label.length)),[cream,gold,v.color],side,'Rus',4,.1)
  }
 }
 poly([[581,22],[699,22],[683,99],[597,99]],'#130d10ef','#bc9152',3);
 const seconds=Math.ceil(m.frames/60);
 text(String(seconds).padStart(2,'0'),640,62,49,seconds<11?red:cream,'center','Rus',2);
 text('РАУНД '+m.round,640,116,12,gold,'center','Pix',2);
}
export function render(m,mode,controls,touch,roomSide=0){
 const t=m.time,s=m.phase,focus=s==='fatal'?.8:s==='finish'?.54:0;
 c.save();c.translate(width/2-640,0);c.save();
 // На узком экране камера приближается между ударами и отъезжает, если бойцы расходятся.
 const combat=s!=='intro'&&s!=='fatal'&&s!=='done',delta=Math.abs(m.f[0].x-m.f[1].x);
 const z=Math.min(reduced?1:zoom,combat?width/(delta+215):width/810),sh=reduced?0:shake;
 const half=width/(2*z),target=combat?clamp(mid,half,1280-half):640;
 const pad=Math.ceil(410*Math.max(0,1/z-1));
 c.translate(640+sh*(rnd()-.5),400+sh*(rnd()-.5));c.scale(z,z);c.translate(-target,-400);
 background(m.clock,focus,pad);
 if(s==='fatal'||s==='done'&&m.didFatal)finale(m);
 else{
  for(const tr of trail)sprite(tr.id,tr.p,tr.x,G,tr.face,tr.ttl*.048,0,cast[tr.id].color+'a1');
  const [a,b]=m.f;
  if(a.move&&!b.move){drawActor(b,m);drawActor(a,m)}else{drawActor(a,m);drawActor(b,m)}
 }
 effects(m);c.restore();
 if(pop>0&&!reduced)rect(0,0,1280,720,'rgba(255,211,155,'+(pop*.048)+')');
 if(s!=='fatal'&&s!=='intro'&&s!=='done')hud(m,mode,controls);
 if(s==='intro'){
  const i=+(t>=160),v=cast[m.f[i].id],x=640+(i?-1:1)*width*.25;
  rect(0,0,1280,70,'#05050bef');rect(0,650,1280,70,'#05050bef');
  text((cast[stage].home+'  /  '+cast[stage].stage).toUpperCase(),640,36,18,gold,'center','Pix');
  text(v.home.toUpperCase(),x,283,21,v.color,'center','Pix');
  text(v.name.toUpperCase(),x,351,83,[cream,gold,v.color],'center','Rus',6,.12);
  text('«'+v.line+'»',x,432,Math.min(27,width/48));
 }else if(s==='round'){
  headline('РАУНД '+m.round,326,91);
  text(cast[stage].stage.toUpperCase(),640,405,19,gold,'center','Pix');
 }else if(s==='live'){
  if(t<39){c.save();c.globalAlpha=clamp((39-t)/15);headline('БЕЙ!',316,110,true);c.restore()}
  const padGuide='ГЕЙМПАД     X   РУКА       A   НОГА       LB   БЛОК       Y   СИЛА';
  const help=mode==='local'&&controls[0]!=='Y'?'P1   WASD  /  F G H J         P2   '+(controls[1]==='Y'?'ГЕЙМПАД  /  X A LB Y':'СТРЕЛКИ  /  1 2 3 4'):controls[0]==='Y'?padGuide:'WASD   ДВИЖЕНИЕ       F   РУКА       G   НОГА       H   БЛОК       J   СИЛА';
  if(!touch)text(help,640,695,Math.min(17,width/55),'#eee3cf');
 }else if(s==='finish'){
  const cpu=m.winner===1&&(mode==='tour'||mode==='solo');
  const yours=!cpu&&(mode!=='net'||m.winner===roomSide);
  headline('СОКРУШИ ЕГО!',234,72,true);
  text(yours?controls[m.winner]+'   •   ФАТАЛИТИ':cast[m.f[m.winner].id].name.toUpperCase()+' ЗАВЕРШАЕТ БОЙ',640,305,30,gold);
  rect(484,337,312*(1-t/255),6,red);
 }else if(s==='ko'){
  headline(m.tied?'НИЧЬЯ':m.frames<=0?'ВРЕМЯ!':'НОКАУТ',240,81,true);
  if(!m.tied&&t>=27)text('«'+(m.f[m.winner].hp===100?'Чистая победа!':cast[m.f[m.winner].id].out)+'»',640,647,29)
 }else if(s==='fatal'&&t>=112){
  headline(cast[m.f[m.winner].id].fatal.toUpperCase(),168,72,true);
  if(t>=142)text('ВЫШЕЛ ИЗ ЧАТА',640,249,23,cream,'center','Pix');
 }
 c.restore()
}
