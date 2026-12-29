import {fighters as cast,clamp,impactTicks} from './combat.js';
import {Detail,Scenery} from './scenery.js';
import {makeLighting} from './lighting.js';
import {makeEnvironment} from './environment.js';
import {makeCinema} from './cinema.js';
import {makeVersus} from './versus.js';
import {atlas} from './atlas.js';
import {fx,say,battle,entryFx,cheer,hush} from './sound.js';

const game=document.querySelector('#game'),c=game.getContext('2d',{alpha:false});
const ash=document.querySelector('#ash').getContext('2d');
const G=596,pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos;
// Декоративные искры не расходуют случайные числа, которыми пользуется бот.
let seed=27127;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const gold='#ffca5e',red='#fc3419',cream='#fff5d4';
const img={},gravity=.52,mod=(n,v)=>((n%v)+v)%v;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const detail=new Detail(),light=makeLighting(c);
export const setDetail=mode=>detail.set(mode);
export const sampleFrame=ms=>detail.sample(ms);
let scene,width=1280;
export function resize(){
 if(!game.clientHeight)return;
 const next=clamp(Math.round(game.clientWidth/game.clientHeight*360)*2,800,1280);
 if(width!==next){game.width=width=next}
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(game);
else addEventListener('resize',resize);
let particles=[],stains=[],shake=0,pop=0,toast=[],stage=0,mid=640,zoom=1,airFrame=0,trail=[],rays=[],artBlood=true;
// Сначала загружаем портреты. Если сеть прервалась, повторяем только недошедшие файлы.
export async function loadArt(){
 const queue=['face','actor','motion'].flatMap(key=>cast.map((_,i)=>key+i));
 queue.push('relics',...[0,1,2,3,4].map(n=>'stage'+n),...[0,1,2,3].map(n=>'action'+n));
 async function worker(){
  while(queue.length){
   const key=queue.shift();
   if(img[key]?.naturalWidth)continue;
   for(let attempt=0;attempt<3;attempt++){
    const a=img[key]=new Image();
    const ok=await new Promise(resolve=>{
     a.onload=()=>resolve(true);a.onerror=()=>resolve(false);
     a.src=key.startsWith('face')?cast[+key.slice(4)].portrait:'assets/'+key+'.webp';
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
 seed=27127+n;scene=new Scenery(n,fx);light.reset(n);environment.prepare(n);
 stage=n;artBlood=blood;particles=[];stains=[];rays=[];trail=[];shake=pop=0;toast=[];mid=640;zoom=1;airFrame=0;
}
// Начало повтора может оказаться после разрушения реквизита. Восстанавливаем
// состояние до первого тика ролика, дальше события опять ведут сцену сами.
const copyLayer=layer=>layer.map(v=>({...v}));
export function cameraState(){
 return {mid,zoom,airFrame,seed,shake,pop,particles:copyLayer(particles),trail:copyLayer(trail),rays:copyLayer(rays),
  objects:copyLayer(scene.objects),walk:[...scene.walk],
  marks:[...scene.marks],rings:[...scene.rings],strike:scene.strike,stains:[...stains]}
}
export function replayStart(first,blood){
 arena(first.stage,blood);
 const v=first.view;
 if(!v)return;
 ({mid,zoom,airFrame,seed,shake,pop}=v);stains=[...v.stains];
 particles=copyLayer(v.particles);trail=copyLayer(v.trail);rays=copyLayer(v.rays);
 scene.objects=copyLayer(v.objects);scene.walk=[...v.walk];
 scene.marks=[...v.marks];scene.rings=[...v.rings];scene.strike=v.strike
}
export function replayTick(frame){
 for(const e of frame.events){
  const at=e.origin?{...frame,f:frame.f.map(a=>a.i===e.i?{...a,...e.origin}:a)}:frame;
  cue(at,e,true)
 }
 animate(frame);
 if(frame.blow)fx('gong',.45,.83)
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
// Один мягкий световой круг на цвет. Масштабирование готового блика дешевле
// повторного расчёта градиента для каждой искры, лампы и отражения.
const lights=new Map();
function glow(x,y,r,col,alpha=1,sy=1){
 if(r<=0||alpha<=0||sy<=0)return;
 let lamp=lights.get(col);
 if(!lamp){
  lamp=document.createElement('canvas');lamp.width=lamp.height=128;
  const ctx=lamp.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,col);g.addColorStop(.38,col+'62');g.addColorStop(1,col+'00');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  if(lights.size===48)lights.delete(lights.keys().next().value);
  lights.set(col,lamp)
 }
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(alpha);
 c.drawImage(lamp,x-r,y-r*sy,2*r,2*r*sy);c.restore()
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
 const budget=detail.lite?114:248;
 count=Math.min(budget-particles.length,Math.ceil(count*(detail.lite?.58:1)));
 for(let i=0;i<count;i++){
  const v=(3+rnd()*14)*force,angle=rnd()*tau;
  particles.push({x,y,vx:v*(cos(angle)+dir*.67),vy:v*sin(angle)-v*.51,life:15+rnd()*28,kind,col,size:1.6+rnd()*(kind==='spark'?3:6)});
 }
}
function burst(x,y,color,scale=1,guard=0){
 scatter(x,y,30*scale,color,0,scale);scatter(x,y,12*scale,'#fff1a3',0,scale);
 rays.push({x,y,color,guard,ttl:10,size:scale});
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
export function cue(m,e,replay=false){
 scene.event(m,e);
 const a=m.f[e.i],ch=a&&cast[a.id],pan=a?clamp((a.x-640)/740,-.8,.8):0;
 switch(e.type){
  case 'entryVoice':say(m.entries[e.i].voice,0,a.id>=4||a.shadow,true);break;
  case 'entrySound':entryFx(e.beat,pan);break;
  case 'round':
   stains=[];particles=[];rays=[];trail=[];
   if(m.round===1)entryFx([0,'whoosh',.48,1.1],0);
   say('round'+m.round);fx('gong',.54,1.2);break;
  case 'live':say('go');battle(1);fx('kick',.45);break;
  case 'jump':fx('whoosh',.45,.88,pan);break;
  case 'land':fx('land',.45,1,pan);break;
  case 'swing':fx('whoosh',.56,.94+rnd()*.3,pan);break;
  case 'special':
   fx(ch.fx,.66,e.boost?.82:1.13,pan);
   toast[a.i]={t:55,s:e.title};
   if(e.boost){
    if(!replay&&a.id<4&&e.title===ch.skill)say(a.id?'super'+a.id:'fatal0');
    else fx('gong',.49,1.45,pan);
    pop=5
   }
   break;
  case 'warp':
   burst(e.x,G-186,ch.color,.85);burst(e.end,G-195,ch.color,.95);
   fx('zap',.6,1.4,pan);
   break;
  case 'relay':fx('gong',.52,.87);toast=[];break;
  case 'arrive':
   fx(['whoosh','guard',ch.fx][m.tag],.48,[.78,1.42,1.08][m.tag],pan);break;
  case 'touchdown':
   burst(a.x,G-26,ch.color,.79);fx(m.tag===2?'land':ch.fx,.46,1.19,pan);break;
  case 'block':
   if(e.perfect){
    fx('guard',.82,1.37,pan);fx('gong',.31,1.81,pan);
    burst(e.x,G-e.height,gold,1.16,a.face);shake=4;
    toast[e.i]={t:40,s:'Точный блок'}
   }else{
    fx('guard',.67,.92+rnd()*.18,pan);burst(e.x,G-e.height,'#46aeff',.66,a.face)
   }
   break;
  case 'hit':{
   e=contactPoint(m,e);
   fx(e.heavy?'kick':'punch',.97,.86+rnd()*.28,pan);
   if(e.multi&&!e.last){
    fx('whoosh',.47,1.42,pan);shake=5;pop=1;
    burst(e.x,G-e.height,ch.color,.72);
    if(artBlood&&m.f[1-e.i].id<4)scatter(e.x,G-e.height,6,'#c81220',e.dir,.6,'blood');
    break
   }
   if(e.heavy)fx('crush',.43,1.22,pan);
   shake=e.heavy?12:6;pop=e.boost?5:e.heavy?3:1;
   if(e.counter){
    toast[e.i]={t:48,s:'Контрудар'};fx('guard',.56,.7,pan)
   }
   const tone=e.counter?gold:e.boost||['frost','cyclone','rush','blink','pulse'].includes(e.kind)?ch.color:'#ff8528';
   burst(e.x,G-e.height,tone,e.heavy?1.22:.76);
   if(artBlood&&m.f[1-e.i].id<4)scatter(e.x,G-e.height,e.heavy?28:11,'#c81220',e.dir,.86,'blood');
   if(e.kind==='frost')scatter(e.x,G-e.height,16,'#6aebff',e.dir,.8,'ice');
   break;
  }
  case 'chain':toast[e.i]={t:63,s:e.title};fx(ch.fx,.43);break;
  case 'charged':fx('guard',.49,1.5);break;
  case 'finish':say('finish');battle(.12);fx('gong',.69,.72);break;
  case 'fatal':
   toast=[];particles=[];rays=[];trail=[];
   if(m.ending.voice)say(m.ending.voice,m.finishDelay,a.id>=4||a.shadow);
   fx('whoosh',.48,.76);battle(.04);break;
  case 'beat':
   for(const [at,key,rate,level,channel] of m.ending.sounds){
    if(at===m.time)fx(key,level,rate,channel*(a.i?-1:1))
   }
   break;
  case 'slam':
   shake=16;pop=4;break;
  case 'out':
   if(m.ending.voiceOut)say(m.ending.voiceOut,0,m.ending.voiceOut!=='out'&&(a.id>=4||a.shadow));
   battle(.29);break;
  case 'taunt':say('stop');break;
  case 'ko':battle(.28);fx('gong',.69,.86);break;
  case 'celebrate':
   shake=pop=airFrame=0;particles=[];stains=[];rays=[];trail=[];toast=[];
   hush();battle(.19);break;
  case 'cheerVoice':cheer(m.celebration,a.shadow);break;
  case 'cheerSound':entryFx(e.beat,0);break;
  case 'victory':say(a.hp===100?'perfect':ch.winCue||'win'+a.id,0,a.id>=4||a.shadow);break;
  case 'done':battle(.15);break;
 }
}
export function animate(m){
 scene.tick(m);
 shake*=.79;pop=Math.max(0,pop-1);
 for(const a of m.f){
  if(toast[a.i])toast[a.i].t--;
  if(a.freeze===1&&!m.stop&&!reduced){
   scatter(a.x,G-208,17,'#73e4ff',0,.68,'ice');
   fx('ice',.23,1.67,clamp((a.x-640)/740,-.8,.8))
  }
  if(a.move?.special&&a.move.t>=a.move.wind&&a.move.t<a.move.wind+a.move.span){
   const q=a.move.t-a.move.wind;
   if(!reduced&&(!detail.lite||m.clock%2===0)&&!m.stop&&(a.move.flight||['rush','ram'].includes(a.move.type)))trail.push({id:a.id,x:a.x,y:a.y,face:a.face,p:pose(a,m.clock),ttl:8});
   if(!q&&!m.stop&&['bell','quake'].includes(a.move.type)){
    shake=13;burst(a.x+a.face*92,G,cast[a.id].color,1.5);fx('land',.9,.72)
   }
   if(!m.stop&&a.move.flight)scatter(a.x-a.face*40,G-a.y-90,2,cast[a.id].color,-a.face,.47);
  }
 }
 trail=trail.filter(v=>--v.ttl>0);
 if(!m.stop)for(const s of m.shots)scatter(s.x,G-s.y,3,cast[m.f[s.i].id].color,-Math.sign(s.dx),.45);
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
 // В прыжке камера берёт обоих бойцов от пола до макушки. Возврат после сбивания плавный.
 const peak=Math.max(m.f[0].y+cast[m.f[0].id].h,m.f[1].y+cast[m.f[1].id].h);
 const rise=m.phase==='live'?Math.max(0,(peak-390)/145):0;
 airFrame=Math.max(rise,airFrame-.085);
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
function weather(t,front=false,target=640){
 if(reduced&&front||detail.lite&&front)return;
 const heat=stage===2,age=reduced?0:t;
 // Ближние хлопья крупнее, с разной скоростью по глубине. Удара снег не закрывает.
 const end=front?18:detail.lite||reduced?54:105;
 c.save();
 for(let j=0;j<end;j++){
  const [x,y,z,phase]=dust[front?j+116:j];
  const speed=front?2.7+z:1;
  const sx=mod(x-age*(.42+z)*speed+sin(age*.018+phase)*16+640-target,1340)+target-670;
  const sy=mod(y+(heat?-1:1)*age*(.66+z*1.5)*speed,758)-19;
  if(front){
   if(sy<158||sy>670)continue;
   glow(sx,sy,4+z*8,heat?'#ff7733':'#dcfaff',.13+.17*z);
   c.globalAlpha=.44;rect(sx-1,sy-1,2+z,3+z,heat?'#ffb355':'#dcf6ff');c.globalAlpha=1
  }else{
   c.globalAlpha=.15+z*.49;rect(sx,sy,1+z*2,1+z*3,heat?'#ff953c':'#dfedff')
  }
 }
 c.restore()
}
function background(t,focus,extra,z=1,target=640,half=640,active=false){
 c.save();
 // При крупном плане у стены камера выходит за арену. Растягиваем только
 // дальний план от линии пола. Декорации сохраняют игровые координаты.
 const overscan=Math.max((half+Math.abs(target-640))/640,1)*1.014;
 c.translate(640,G);c.scale(overscan,overscan);c.translate(-640,-G);
 environment.backdrop(t,extra,z,640+(target-640)/overscan,half/overscan,active?scene:null,detail.lite||reduced,fireworks);
 c.restore();
 weather(t,false,target);
 if(active)environment.setPieces(t,scene);
 for(const [x,y,size] of stains){
  rect(x-size,y,size*2,2.5,'#6f0011d9');rect(x,y-1,size*.7,1.5,'#c10920e6')
 }
 if(focus)rect(target-half-16,-extra,half*2+32,720+extra*2,'rgba(4,2,10,'+focus+')')
}
const anchors=[.46,.44,.48,.44,.38,.45,.32,.37,.44,.43,.33,.21,.31,.55,.49,.48,.46,.46,.53,.47,.3,.33,.48,.47,.49,.35,.46,.4,.33,.38,.47,.45];
// Координаты костяшек, локтя или носка внутри вырезанного рисунка.
// Игровой объём удара шире. Искры идут от видимой точки касания.
const tips={6:[.94,.24],7:[.93,.29],9:[.59,.093],11:[.92,.28],12:[.93,.78],
 20:[.94,.47],25:[.91,.21],27:[.94,.51],28:[.94,.56],29:[.92,.15],30:[.89,.18]};
function stepIn(a){
 const m=a.move;
 if(!m||m.air||m.flight)return 0;
 const q=m.t-m.wind;
 const reach=m.type==='upper'?86:m.type==='elbow'||m.type==='breaker'?53:m.type==='kick'?-16:m.type==='jab'?8:0;
 if(!reach)return 0;
 const u=clamp(1+q/5)*clamp(1-(q-m.span)/7);
 return a.face*reach*u*u*(3-2*u)
}
function contactPoint(m,e){
 const a=m.f[e.i],p=pose(a,m.clock),tip=tips[p];
 if(!tip||a.move?.type!==e.kind||!atlas[a.id][p])return e;
 const ch=cast[a.id],scale=ch.h/178,[,,w,h]=atlas[a.id][p];
 const tipX=a.x+stepIn(a)+e.dir*(tip[0]-anchors[p])*w*scale*ch.w;
 const b=m.f[1-e.i];
 const x=clamp(tipX,b.x-95,b.x+95),height=a.y+h*scale*(1-tip[1]);
 return {...e,x,height:clamp(height,b.y+24,b.y+cast[b.id].h-14)}
}
function sprite(id,p,x,y,face,opacity=1,rot=0,tint='',mirror=false,actor=null,ground=false){
 if(id>=4&&p>=24)p=[10,20,5,11,20,11,7,4][p-24];
 const h=cast[id].h,scale=h/178,[sx,sy,sw,sh]=atlas[id][p];
 const w=sw*scale*cast[id].w,hh=sh*scale;
 const sheet=img[(p<16?'actor':p<24?'motion':'action')+id];
 const mask=actor&&light.get(id,p,face,sheet,sx,sy,sw,sh);
 if(ground){
  light.ground(mask,sheet,sx,sy,sw,sh,actor,-w*anchors[p],w,hh,frameTime);
  return
 }
 c.save();c.translate(Math.round(x),Math.round(y));
 c.scale(face,mirror?-.54:1);c.globalAlpha*=opacity;
 if(rot){c.translate(0,-hh/2);c.rotate(rot);c.translate(0,hh/2)}
 c.imageSmoothingEnabled=false;
 if(tint){
  const ctx=ink.getContext('2d');ctx.clearRect(0,0,232,204);ctx.drawImage(sheet,sx,sy,sw,sh,0,0,sw,sh);
  ctx.globalCompositeOperation='source-atop';ctx.fillStyle=tint;ctx.fillRect(0,0,sw,sh);ctx.globalCompositeOperation='source-over';
  c.drawImage(ink,0,0,sw,sh,-w*anchors[p],-hh,w,hh)
 }else c.drawImage(sheet,sx,sy,sw,sh,-w*anchors[p],-hh,w,hh);
 if(actor)light.illuminate(mask,x,y,face,-w*anchors[p],w,hh,sw,sh,frameTime);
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
  if(m.type==='pedal'){
   if(q<0)return q< -4?10:24;
   if(q>=m.span)return q<m.span+7?26:4;
   const beat=m.last===undefined?Math.floor(q/6):Math.max(0,m.count-1);
   const age=m.last===undefined?q%6:q-m.last;
   return beat%2?(age<4?27:24):(age<4?25:26)
  }
  if(m.type==='eagle')return q<0?24:q<m.span?28:q<m.span+6?20:4;
  if(m.type==='quake'||m.type==='slam')return q<0?23:q<m.span+9?31:22;
  if(m.type==='bell')return q<0?23:q<m.span+9?4:22;
  if(m.type==='blink')return q< -3?18:q<0?8:q<m.span?30:16;
  if(m.type==='cyclone')return q<0?4:q<m.span?[29,29,26,20,20,24][(q/2|0)%6]:q<m.span+7?5:4;
  if(m.type==='flare')return q<0?4:q<m.span?q<5?30:9:q<m.span+5?10:4;
  if(m.type==='spin')return q<0?10:q<m.span?29:16;
  if(q<0){
   if(m.air)return 5;
   if(m.special)return m.type==='breaker'?8:a.id===0?8:a.id===1?16:a.id===2?2:4;
   return m.type==='sweep'||m.type==='upper'?4:m.pose===11?10:m.pose===6?16:8
  }
  if(q>=m.span+3)return m.air?5:m.pose===11?10:m.type==='sweep'?4:16;
  if(m.type==='fly')return 20;
  if(m.type==='rush')return [7,6,11][Math.min(2,q/7|0)];
  if(['frost','fire','pulse'].includes(m.type))return 21;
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
function drawActor(a,m,ground=false){
 const s=m.phase,t=m.time,v=cast[a.id],dir=a.face,win=m.winner===a.i;
 let p=pose(a,m.clock),x=a.x+stepIn(a),y=G-a.y,rot=0,tint='';
 if(s==='relay'&&a.i===1){
  if(!m.second)p=t<10?13:14;
  else{if(ground)return;entrance(a,{relay:true,index:m.tag},t-35,width,reduced,v.color);return}
 }else if(s==='finish'){
  p=win?16:((t/32|0)%2?19:22)
 }else if(s==='ko'||s==='done'){
  if(win){
   const gesture=[[8,9,15],[3,22,16],[6,21,15],[8,23,15],[23,9,15],[21,23,16]][a.id];
   p=t<17?16:gesture[t<26?0:t<53?1:2]
  }else p=m.tied?22:t<12?13:t<21?22:14
 }else if(a.throwTime){rot=-(41-a.throwTime)*tau/41}
 else if(a.freeze)tint='#6bd9ff62';
 else if(a.flash>3)tint='#ffda9430';
 if(p===0||p===16)y-=Math.max(0,sin((m.clock+a.i*33)*.116)*2);
 if(ground){
  sprite(a.id,p,x,y,dir,1,rot,'',false,x===a.x?a:{...a,x},true);
  shadow(x,y,1-a.y/750);return
 }
 if(a.rage>=100||a.move?.boost)glow(x,y-142,200,v.color,.24+.08*sin(t*.21));
 if(a.shadow){
  glow(x,y-162,186,'#9164ff',.42,1.4);
  if(!tint)tint='#1a064abf';
  if(!reduced)sprite(a.id,p,x-4*dir,y-2,dir,.66,rot,'#bd97ff')
 }
 if(a.move?.type==='blink'&&Math.abs(a.move.t-a.move.wind+3)<4)tint='#fff5b2ea';
 if(a.freeze)frozen(a,x,y,false);
 sprite(a.id,p,x,y,dir,1,rot,tint,false,a);
 if(!reduced&&!detail.lite&&s==='live'&&stage!==2&&stage!==4&&!a.stun&&!a.move&&!a.guard&&!a.fall&&!a.low&&!a.y&&!a.walk){
  const u=mod(m.clock+103*a.i,177)/57;
  if(u<1)environment.haze(x+dir*(39+67*u),y-v.h+51-u*19,57+u*139,14+u*59,(1-u)*.51*sin(pi*u))
 }
 if(a.move)attackLight(a,x,y,v.color,t);
 if(a.freeze)frozen(a,x,y,true);
 if(a.guard&&a.low)glow(x+dir*48,y-97,62,'#50e8ff',.48,1.4);
 if(a.riposte){
  const u=a.riposte/25;
  glow(x+dir*57,y-184,140,gold,u*.55);
  c.save();c.translate(x+dir*43,y-(a.low?103:177));c.scale(dir*.6,1);
  c.beginPath();c.arc(0,0,112,-1.3,-1.3+2.6*u);c.lineWidth=4;c.strokeStyle=gold;c.stroke();
  for(let j=0;j<12*u;j++){
   const a=-1.3+.2167*j;line(cos(a)*117,sin(a)*117,cos(a)*131,sin(a)*131,cream,3)
  }
  c.restore()
 }
 if(a.move?.special){
  const k=a.move.t-a.move.wind;
  glow(x+dir*(k>=0?118:28),y-(a.id===3?132:196),k<0?77:123,v.color,a.move.boost?.63:.36);
  if(a.move.type==='rush'&&k>=0&&k<24)bolt(x-75*dir,y-170,x+143*dir,y-196,v.color,t);
 }
}
// Крупные кристаллы за спиной. Передние вырастают от ступней и не закрывают лицо.
function frozen(a,x,y,front){
 const k=reduced?1:clamp(a.freeze/6);
 const {obj}=shared;
 c.save();c.translate(x,y);c.scale(a.face,k);
 if(!front){
  glow(0,-158,162,'#27cfff',.47,1.72);
  obj('spike',-68,-142,88,-.39,.91,306);
  obj('spike',4,-180,132,.065,.81,379);
  obj('spike',79,-157,95,.25,.94,337)
 }else{
  obj('spike',-83,-94,67,-.3,.87,190);
  obj('spike',-34,-126,92,-.09,.43,260);
  obj('spike',47,-95,85,.26,.61,208);
  obj('rock',-63,-23,102,-.13,.92,57);
  obj('rock',35,-26,131,0,.92,67);
  obj('rock',99,-14,61,.13,.91,33);
  glow(0,-16,152,'#35beff',.4,.3);
  if(!detail.lite)environment.haze(17,-13,405,125,.44)
 }
 c.restore()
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
let frameTime=0;
const {finale,entrance,shared}=makeCinema({c,img,sprite,shadow,glow,grad,rect,line,poly,bolt,ice,clock,text});
const versus=makeVersus({c,img,rect,grad,line,text,glow,clock,reduced});
const environment=makeEnvironment(shared,light,reduced);
// Свет от текущего приёма попадает и на соперника, даже если он рисуется первым.
function sources(m){
 for(const a of m.f){
  const col=cast[a.id].color;
  if(a.move?.special){
   const q=a.move.t-a.move.wind;
   light.point(a.x+a.face*(q<0?45:132),G-a.y-167,col,a.move.boost?.95:.63);
   glow(a.x+a.face*74,G+5,173,col,.38,.17)
  }else if(a.rage>=100)light.point(a.x,G-a.y-141,col,.34)
 }
 for(const s of m.shots){
  const col=cast[m.f[s.i].id].color;
  light.point(s.x,G-s.y,col,1.25,365);
  glow(s.x,G+22,213,col,.42,.17)
 }
 for(const a of rays){
  const k=a.ttl/10;
  light.point(a.x,a.y,a.color,k*1.15,342);
  glow(a.x,G+16,264*a.size,a.color,k*.6,.18)
 }
}
// Линии импульса привязаны к активным кадрам и меняют направление вместе с бойцом.
function attackLight(a,x,y,col,t){
 const m=a.move,q=m.t-m.wind;
 if(q<0||q>=m.span)return;
 const u=q/m.span;
 c.save();c.translate(x,y);c.scale(m.dir,1);c.globalCompositeOperation='lighter';
 if(m.type==='eagle'||m.type==='pedal'){
  const high=m.type==='eagle',foot=high?-106:(m.count%2===0?-121:-173);
  const strength=high?1:clamp(1-(q-(m.last??q%6))*.16);
  glow(186,foot,high?100:74,col,.5*strength,.61);
  c.globalAlpha=.64*strength;
  for(let j=0;j<8;j++){
   const v=mod(j*.618+t*.064,1),x1=175-v*(high?275:118),y1=foot+sin(j*16.82+t*.08)*(high?69:46);
   poly([[x1,y1],[x1-(high?207:84),y1+cos(j)*9],[x1-53,y1+4]],j%3?col:cream)
  }
 }else if(m.type==='cyclone'||m.type==='spin'){
  for(let j=0;j<3;j++){
   c.save();c.translate(0,-117-52*j);c.rotate(-.23-j*.11);
   c.globalAlpha=.72-j*.1;c.beginPath();
   const a0=q*.36+j*.55;
   c.ellipse(0,0,187+18*j,31+7*j,0,a0,a0+Math.PI*1.28);
   c.lineWidth=j===0?6:3;c.strokeStyle=j===2?cream:col;c.stroke();c.restore()
  }
 }else if(m.type==='upper'){
  // Короткий след подчёркивает восходящую траекторию кулака.
  const v=cast[a.id].h/178;
  c.scale(v,v);
  for(let k=0;k<3;k++){
   c.beginPath();c.moveTo(18, -82);c.quadraticCurveTo(58+k*4,-125,21+k*2,-167);
   c.quadraticCurveTo(50+k*4,-126,18,-82);
   c.globalAlpha=(1-u)*(k===1?.72:.39);c.fillStyle=k===1?cream:col;c.fill()
  }
 }else if(m.type==='flare'){
  for(let j=0;j<12;j++){
   const v=mod(j*.47-t*.084,1),dx=77+sin(j*49)*57;
   glow(dx,-265+v*269,54,'#ff5816',.68*(1-v),1.76)
  }
 }else if(m.type==='breaker'||m.type==='elbow'){
  glow(97,-184,90,col,.59*(1-u),.74)
 }else if(m.type==='slam'||m.type==='quake'||m.type==='bell'){
  glow(92,0,276,col,.78*(1-u),.19)
 }
 c.restore()
}
function shockwave(s,m){
 const {type}=s.m,dir=Math.sign(s.dx),x=s.x,y=G-s.y;
 if(type==='pulse'){
  glow(x,y,120,'#23e4ff',.87);c.save();c.translate(x,y);c.rotate(m.clock*.1);
  for(let j=0;j<12;j++){c.rotate(tau/12);poly([[-7,-28],[0,-54],[7,-28]],gold,cream,1)}
  c.beginPath();c.arc(0,0,30,0,tau);c.fillStyle='#11374a';c.fill();c.lineWidth=3;c.strokeStyle=cream;c.stroke();
  line(0,0,0,-22,gold,4);line(0,0,13,0,gold,4);c.restore();return
 }
 c.save();c.translate(x,G+3);c.scale(dir,1);
 glow(0,-5,173,'#ff7813',.91,.34);
 // Щель бежит по полу, плиты поднимаются из одной точки и проваливаются на месте.
 const phase=mod(x*dir/37,1);
 shared.inArea(-236,-167,306,168,()=>{
  for(let j=5;j>=0;j--){
   const u=(phase+j)/6,xx=24-37*(phase+j),size=1-u;
   const h=135*Math.min(1,u*5)*size**1.4;
   shared.obj('meteor',xx,-.31*h,49+27*size,.18*sin(j*6.2-u*6),.98,1.57*h+.1);
   glow(xx,-.28*h,69*size,'#ff4c06',.55,1.3)
  }
 });
 glow(-46,-4,131,'#ff9427',.88,.126);
 if(!detail.lite)for(let j=0;j<12;j++){
  const u=mod(j*.377+m.clock*.042,1),yy=sin(pi*u)*(59+91*shared.hash(j));
  shared.obj('meteor',31-u*(114+shared.hash(j+53)*107),-yy,5+9*shared.hash(j+22),j-u*9,.93)
 }
 if(type==='bell'){
  c.globalCompositeOperation='lighter';
  for(let j=0;j<3;j++){c.beginPath();c.ellipse(-37*j,-56,43,69,0,-1.7,1.2);c.lineWidth=5;c.strokeStyle='#ffb536';c.stroke()}
 }
 c.restore()
}
function effects(m){
 for(const s of m.shots){
  if(['quake','bell','pulse'].includes(s.m.type)){shockwave(s,m);continue}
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
  c.globalCompositeOperation='source-over';
  if(cold){
   shared.obj('spike',0,0,r*1.47,pi*.5,1,r*3.58);
   glow(r*.46,0,r*1.67,'#65efff',.57,.42)
  }else{
   shared.obj('meteor',0,0,r*1.81,m.clock*.16,.96);
   glow(0,0,r*1.34,'#ff5215',.71);
   glow(r*.38,-r*.26,r*.64,cream,.81)
  }
  c.restore()
 }
 for(const p of particles){
  c.globalAlpha=clamp(p.life/10);
  const {x,y,size:r,col}=p;
  if(p.kind==='blood'){rect(x,y,r,r,'#810517');rect(x,y,r*.55,r*.77,'#f32729')}
  else if(p.kind==='ice')shared.obj('spike',x,y,r*1.92,p.life*.22+p.vx,.97,r*3.8);
  else line(x,y,x-p.vx*.89,y-p.vy*.89,col,r*.7)
 }
 c.globalAlpha=1;
 for(let a of rays){
  const u=a.ttl/10;
  glow(a.x,a.y,180*a.size,a.color,u*.74);
  c.save();c.translate(a.x,a.y);c.globalCompositeOperation='lighter';c.globalAlpha=u;
  if(a.guard){
   // Блок читается даже без звука. Дуга гасит попадание со стороны удара.
   c.scale(a.guard,1);
   for(let j=0;j<3;j++){
    c.beginPath();c.ellipse(-34-j*8,0,56+21*(1-u),86+24*(1-u),0,-1.45,1.45);
    c.lineWidth=3+j*4;c.globalAlpha=u/(1+2*j);c.strokeStyle=j?a.color:a.color===gold?cream:'#c1fcff';c.stroke()
   }
   c.restore();continue
  }
  if(!detail.lite&&!reduced&&a.size>1){
   glow(0,0,203,cream,u*.41,.035);
   c.save();c.scale(.57,1);c.rotate(.26);
   shared.ring(0,0,32+109*(1-u),a.color,3.5,u*.57);c.restore()
  }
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
  text(a.shadow?'ТЕНЬ':v.name.toUpperCase(),x,36,width<960?23:30,a.shadow?'#dfb5ff':cream,side,'Rus',3,.1);
  text(mode==='local'||mode==='net'?(i?'P2':'P1'):i?(m.floor?.kind==='relay'?(m.second?'2/2':'1/2'):a.id>=4?'БОСС':'CPU'):'P1',left+sign*460*k,39,14,gold,i?'left':'right','Pix',2);
  const px=(i?1174:31)+trim*sign;
  rect(px-3,19,82,87,'#d39349');rect(px,22,76,81,'#190f15');
  c.drawImage(img['face'+a.id],0,33,456,492,px+3,25,70,75);
  if(a.shadow)rect(px+3,25,70,75,'#31145da8');
  if(a.rage===100){glow(x+sign*107,98,125,v.color,.33,.16);text('ЯРОСТЬ  '+controls[i],x,123,19,v.color,side)}
  else if(a.cool>0&&m.phase==='live')text('СИЛА  '+Math.ceil(a.cool/6)/10,x,121,16,'#eadccf',side);
  let msg=toast[i];
  if(m.phase==='live'&&(a.combo>=2||msg?.t>0)){
   const label=a.riposte?'ТОЧНЫЙ БЛОК':msg?.t>0?msg.s.toUpperCase()+(a.combo>=2?' ×'+a.combo:''):a.combo+' × КОМБО';
   text(label,(i?1171:109)+trim*sign,167,Math.min(36,(width/2-86)/(.69*label.length)),[cream,gold,v.color],side,'Rus',4,.1)
   if(a.riposte){
    const keys=controls[i],s=keys==='Y'?'X / A':keys==='4'?'1 / 2':keys==='W'?'A / S':'РУКА / НОГА';
    text('ОТВЕТ　'+s,x,204,23,gold,side);
    rect(x,225,sign*198*a.riposte/25,4,gold)
   }
  }
 }
 poly([[581,22],[699,22],[683,99],[597,99]],'#130d10ef','#bc9152',3);
 const seconds=Math.ceil(m.frames/60);
 const pulse=seconds<11&&m.phase==='live'&&!reduced?Math.max(0,(m.frames%60-43)/16):0;
 if(pulse)glow(640,62,87,red,.37*pulse);
 text(String(seconds).padStart(2,'0'),640,62,49+pulse*6,seconds<11?red:cream,'center','Rus',2);
 text('РАУНД '+m.round,640,116,12,gold,'center','Pix',2);
}
// Вставка после поединка. Портрет и рамка идут за тем же углом, что и победитель.
// Надписи остаются читаемыми при зеркальной постановке и в узком кадре.
function podium(m){
 const a=m.f[m.winner],v=cast[a.id],scene=m.celebration,t=m.time,side=a.i?-1:1;
 const col=a.shadow?'#ba90ff':v.color,portrait=img['face'+a.id],r=width/2;
 const show=reduced?1:1-(1-clamp(t/24))**3;
 c.save();c.translate(640,0);c.scale(side,1);
 const left=-r-(1-show)*r*.45,edge=left+width*.32;
 c.save();c.beginPath();c.moveTo(left,0);c.lineTo(edge+90,0);c.lineTo(edge-58,610);c.lineTo(left,610);c.closePath();c.clip();
 const pw=width*.34,ph=pw*portrait.naturalHeight/portrait.naturalWidth;
 c.globalAlpha=show*(a.shadow?.37:.75);
 c.drawImage(portrait,left,Math.max(0,264-ph*.39),pw,ph);
 c.globalAlpha=1;rect(left,0,pw,620,grad(0,60,550,['#0a081176',col+'17','#06050bee']));
 c.restore();
 line(edge+90,0,edge-58,610,col+'9a',3);
 line(edge+101,0,edge-47,610,col+'4c',1);
 glow(edge,344,231,col,.18,1.3);
 rect(-r,0,width,217,grad(0,0,217,['#040409','#08050dda','#07050800']));
 c.restore();
 entrance(a,scene,t,width,reduced,col,m.wins);
 rect(0,566,1280,154,grad(0,566,154,['#05040a00','#05040af2','#040407']));
 const name=a.shadow?'ТЕНЬ ПОБЕДИЛА':v.name.toUpperCase()+' ПОБЕДИЛ';
 c.save();
 // В мобильном WebKit полупрозрачный шрифт с обводкой иногда пропадает.
 // Заголовок влетает сверху, а реплика появляется за три кадра до голоса.
 const size=Math.min(67,(width-144)/(.78*name.length)),y=64-(1-show)*21;
 rect(0,0,1280,154,grad(0,0,154,['#040309a8','#0504098c','#04020700']));
 text(name,640,y+5,size,'#6c0f09','center','Rus',6,.1);
 text(name,640,y,size,['#fff7ce','#ffdf91','#c98330','#ffe096','white'],'center','Rus',2,.1);
 const label=scene.name.toUpperCase(),half=Math.min(width*.39,310),gap=(label.length+2)*9;
 text(label,640,119,18,cream,'center','Pix',3);
 for(const d of [-1,1])line(640+d*gap,118,640+d*half,118,col,2);
 c.restore();
 if(t<scene.at-3)return;
 const quote='«'+scene.quote+'»';
 c.save();
 c.font='36px Rus, sans-serif';
 const point=Math.min(36,36*(width-74)/Math.max(1,c.measureText(quote).width));
 text(quote,640,611,point,cream,'center','Rus',4,.035);
 c.restore()
}
// На решающем ударе часы арены замирают. Метками и стрелкой управляет
// время показа, а позы и высоту берём из кадра до перехода к нокауту.
function strikeDial(blow,age,strength){
 const x=blow.x,y=G-blow.height,accent=blow.counter?gold:cast[blow.id].color;
 const r=190+strength*26;
 light.point(x,y,accent,1.68,468);
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
 glow(0,0,r*1.84,accent,.32*strength,.73);
 c.globalAlpha=strength*.62;
 for(const size of [r-6,r+1,r+24]){
  c.strokeStyle=size===r+1?gold:accent;c.lineWidth=size===r+1?2:1;
  c.beginPath();c.arc(0,0,size,0,tau);c.stroke()
 }
 for(let i=0;i<60;i++){
  const major=i%5===0;
  if(major||!detail.lite){
   line(0,-r-3,0,-r-(major?21:9),major?cream:gold,major?5:1.3);
   if(major)poly([[-4,-r-29],[0,-r-39],[4,-r-29],[0,-r-25]],gold)
  }
  c.rotate(tau/60)
 }
 c.rotate(reduced?0:-.18*(1-clamp(age/10))**3);
 poly([[-6,47],[0,-r+28],[6,47],[0,64]],gold);
 c.restore()
}
function strikeLens(blow,k,age){
 if(k<=0)return;
 const x=blow.x,y=G-blow.height,col=blow.counter?gold:cast[blow.id].color;
 c.save();c.translate(x,y);
 if(!detail.lite&&!reduced){
  const count=44;
  for(let i=0;i<count;i++){
   c.rotate(tau/count);
   const start=237+115*(1+sin(34*i+3))*.5+age*3;
   c.globalAlpha=k*(.08+.18*(i%3===0));
   poly([[start,0],[start+470,-5-(i%7)*2],[start+628,1]],i%2?col:cream)
  }
 }
 c.globalAlpha=1;
 glow(0,0,255,gold,.47*k,.018);glow(0,0,53,cream,.72*k);
 c.restore()
}
export function render(m,mode,controls,touch,roomSide=0){
 frameTime=m.clock;light.begin(detail.lite);
 const location=stage===4&&m.floor?.kind==='clock'?cast[5]:cast[stage];
 const t=m.time,s=m.phase,focus=s==='fatal'?.58+.12*clamp(t/61):s==='finish'?.54:s==='intro'?.17:0;
 c.save();c.translate(width/2-640,0);
 if(s==='round'&&m.round===1&&t<68){
  versus(m,mode,location,width);c.restore();return
 }
 if(s==='celebrate'){
  background(m.clock,.53,0);podium(m);c.restore();return
 }
 const review=mode==='replay';
 const contact=review?m.blow&&m:(s==='finish'||s==='ko'&&m.wins[m.winner]===1)&&t<impactTicks&&m.contact?.blow&&m.contact;
 const age=review?m.hold||0:t;
 const strength=contact?Math.min(1,(age+2)/6,review?1:(impactTicks-age)/7):0;
 const approach=Math.min(1,(age+1)/8,review?1:(impactTicks-age)/8);
 const close=!contact||reduced?0:approach*approach*(3-2*approach);
 const frame=contact||m;
 const blow=contact&&{...contactPoint(frame,contact.blow),id:frame.f[contact.blow.i].id};
 c.save();
 // На узком экране камера приближается между ударами и отъезжает, если бойцы расходятся.
 const combat=s!=='intro'&&s!=='fatal'&&s!=='done',delta=Math.abs(frame.f[0].x-frame.f[1].x);
 // Верхние 125 пикселей заняты шкалами, нижние 50 — командами.
 const peak=Math.max(...frame.f.map(a=>a.y+cast[a.id].h));
 const altitude=contact?Math.max(airFrame,(peak-390)/145):airFrame;
 const cap=Math.min(1.16-.16*altitude,545/(390+145*altitude));
 const base=Math.min(reduced?1:zoom,combat?width/(delta+215):width/(s==='fatal'?948:810),cap),sh=reduced?0:shake;
 const zoomIn=Math.min(review?1.59:1.47,(review?598:548)/peak,width/(delta+231));
 const z=base+close*Math.max(0,zoomIn-base);
 const half=width/(2*z),rest=combat&&half<640?clamp(mid,half,1280-half):640;
 const target=rest+close*((frame.f[0].x+frame.f[1].x)*.5-rest);
 const rise=(74*Math.min(1,altitude)+(G-400)*Math.max(0,1-cap))*clamp(1+4*(z-Math.min(cap,1)));
 const lift=rise+close*((review?-34:0)+(peak/2-196)*z-rise);
 const pad=Math.ceil(Math.max(0,(400+lift+sh*.5)/z-400));
 c.translate(640+sh*.49*sin(m.clock*57),400+lift+sh*.49*cos(m.clock*73));c.scale(z,z);c.translate(-target,-400);
 const active=combat&&(s!=='finish'||!!contact);
 background(frame.clock,Math.max(focus,strength*.66),pad,z,target,half,active);
 if(blow)strikeDial(blow,age,strength);
 if(s==='intro'){
  const i=+(t>=160),a=m.f[i];
  entrance(a,m.entries[i],t-159*i,width,reduced,cast[a.id].color);
 }else if(s==='fatal'||s==='done'&&m.didFatal)finale(m,artBlood,reduced);
 else{
  sources(frame);
  for(const a of frame.f)drawActor(a,frame,true);
  for(const tr of trail)sprite(tr.id,tr.p,tr.x,G-tr.y,tr.face,tr.ttl*.048,0,cast[tr.id].color+'a1');
  const [a,b]=frame.f;
  if(a.move&&!b.move){drawActor(b,frame);drawActor(a,frame)}else{drawActor(a,frame);drawActor(b,frame)}
 }
 effects(frame);
 if(blow)strikeLens(blow,strength,age);
 if(active){environment.foreground(m.clock,scene);weather(m.clock,true,target)}
 c.restore();
 if(pop>0&&!reduced)rect(0,0,1280,720,'rgba(255,211,155,'+(pop*.048)+')');
 if(mode==='practice'||review){c.restore();return}
 if(s!=='fatal'&&s!=='intro'&&s!=='done')hud(m,mode,controls);
 if(s==='intro'){
  const i=+(t>=160),a=m.f[i],scene=m.entries[i],v=cast[a.id],dir=i?-1:1,age=t-159*i;
  const tone=a.shadow?'#c09aff':v.color,home=a.shadow?'ОТРАЖЕНИЕ':v.home.toUpperCase();
  const label=a.shadow?'ТЕНЬ':v.name.toUpperCase();
  const x=640+dir*width*.241,span=width*.416;
  const shade=c.createLinearGradient(640-dir*width*.078,0,640+dir*width*.5,0);
  shade.addColorStop(0,'#06051000');shade.addColorStop(.43,'#040410ad');shade.addColorStop(1,'#05040be6');
  rect(0,70,1280,580,shade);
  rect(0,0,1280,70,'#05050bf2');rect(0,650,1280,70,'#05050bf2');
  text((location.home+'  /  '+location.stage).toUpperCase(),640,36,Math.min(18,width*.021),gold,'center','Pix');
  const lift=reduced?0:Math.pow(1-clamp(age/18),3);
  c.save();c.translate(40*dir*lift,0);
  text(home,x,221,Math.min(21,span/home.length),tone,'center','Pix');
  text(label,x,294,Math.min(width*.073,span/(label.length*.76)),[cream,gold,tone],'center','Rus',6,.09);
  const title=scene.name.toUpperCase(),r=span*.42*(1-lift);
  line(x-r,358,x+r,358,tone+'95',2);glow(x,358,r*.86,tone,.41,.027);
  text(title,x,395,Math.min(31,span/((title.length+1)*.71)),[cream,gold],'center','Rus',3,.07);
  const quote=scene.voice==='n0'?'«'+v.nick+'»':'«'+scene.quote+'»';
  const lines=width<1070&&quote.length>21?quote.replace(/([?.!]) /,'$1|').split('|'):[quote];
  lines.forEach((row,j)=>text(row,x,463+j*33,Math.min(26,span/(row.length*.565)),cream));
  c.restore();
 }else if(s==='relay'){
  const slide=clamp((t-21)/14);
  headline('ВТОРОЙ СТРАЖ',226-64*slide,62-21*slide,true);
  text('Здоровье не восстановится',640,288-86*slide,25-5*slide,gold)
 }else if(s==='round'){
  if(m.round===1)versus(m,mode,location,width);
  else{
   headline('РАУНД '+m.round,326,91);
   text(location.stage.toUpperCase(),640,405,19,gold,'center','Pix')
  }
 }else if(s==='live'){
  if(t<39){c.save();c.globalAlpha=clamp((39-t)/15);headline('БЕЙ!',316,110,true);c.restore()}
  const padGuide='ГЕЙМПАД     X   РУКА       A   НОГА       LB   БЛОК       Y   СИЛА';
  const help=mode==='local'&&controls[0]!=='Y'?'P1   СТРЕЛКИ  /  A S D W         P2   '+(controls[1]==='Y'?'ГЕЙМПАД  /  X A LB Y':'I J K L  /  1 2 3 4'):controls[0]==='Y'?padGuide:'СТРЕЛКИ   ДВИЖЕНИЕ       A   РУКА       S   НОГА       D   БЛОК       W   СИЛА       P   ПАУЗА';
  if(!touch)text(help,640,695,Math.min(17,width/55),'#eee3cf');
 }else if(s==='finish'&&!contact){
  const cpu=m.winner===1&&(mode==='tour'||mode==='solo');
  const yours=!cpu&&(mode!=='net'||m.winner===roomSide);
  headline('СОКРУШИ ЕГО!',205,68,true);
  const how=touch?'КОСНИСЬ НАЗВАНИЯ ИЛИ ЖМИ «ДОБИТЬ»':'ВЫБЕРИ ФАТАЛИТИ';
  text(yours?how:cast[m.f[m.winner].id].name.toUpperCase()+' ЗАВЕРШАЕТ БОЙ',640,265,Math.min(28,width/30),gold);
  rect(484,294,312,7,'#372834');
  rect(484,294,312*(1-(t-m.choiceAt)/255),7,red);
 }else if(s==='ko'){
  if(!contact||age>=11)headline(m.tied?'НИЧЬЯ':m.frames<=0?'ВРЕМЯ!':'НОКАУТ',240-68*strength,81-19*strength,true);
  if(!m.tied&&m.wins[m.winner]<2&&t>=27)text('«'+(m.f[m.winner].hp===100?'Чистая победа!':cast[m.f[m.winner].id].out)+'»',640,647,29)
 }else if(s==='fatal'&&t>=m.ending.title){
  const v=clamp((t-m.ending.title)/10);
  c.save();c.globalAlpha=reduced?1:v;
  rect(640-width/2,0,width,237,grad(0,0,237,['#03050bd9','#0504088c','#06040800']));
  const name=m.ending.name.toUpperCase();
  headline(name,107+(reduced?0:(1-v)*17),Math.min(71,(width-88)/(.77*name.length)),true);
  if(t>=m.ending.out){
   const line=m.ending.remark||({out:cast[m.f[1-m.winner].id].name+' вышел из чата',super2:'Не успел?',win0:'Ещё кто-нибудь?',win1:'Снег заметёт.',win2:'С тебя шампанское.',win3:'Пересмотри в замедленной.'})[m.ending.voiceOut];
   text(line.toUpperCase(),640,173,Math.min(21,width/(line.length+2)),cream,'center','Pix')
  }
  c.restore()
 }
 c.restore()
}
