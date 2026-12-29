// Режиссура добиваний. Все траектории зависят от времени боя, а не частоты экрана.
// Сцена строится слева направо. При победе справа зеркалится весь свет и реквизит.
import {makeOpening} from './opening.js';
import {props} from './props.js';
import {stomps} from './finishers.js';
import {fighters,clamp} from './combat.js';
import {iron} from './iron.js';
import {frost} from './frost.js';
import {current} from './current.js';
import {midnight} from './midnight.js';
import {keepers} from './keepers.js';
import {places} from './places.js';
const shows=[iron,frost,current,midnight,keepers,keepers];
const {cos,sin,PI:pi}=Math,tau=pi*2;
const mix=(a,b,v)=>a+(b-a)*v;
const hash=k=>{const v=sin(k*247.17+5.103)*45321.499;return v-Math.floor(v)};
const ease=v=>v*v*(3-2*v);
const cream='#fff6c9',gold='#ffbf46',iceBlue='#7ceaff';
const X=420,Z=814,G=596;
// Победная поза продолжается после основного удара. Уход, поклон, разряд и добивающий
// топот привязаны к действию, чтобы при просмотре подряд не повторялась одна концовка.
const bows=new Set(['frozen','judo','sabre','eagle','tomb','bell','hands','night','summit']);
const exits=new Set(['freight','glove','safe','parcel','twister','snowball','lens','pits','mine','crt','scarf','ghost','factory','tram']);
const charge=new Set(['voltage','coil','glitch','fan','loop','solar','star','midnight','rewind','void','sand','echo']);
export function makeCinema(tools){
 const {c,img,sprite,shadow,glow,grad,rect,line,poly}=tools;
 function inArea(x,y,w,h,draw){
  c.save();c.beginPath();c.rect(x,y,Math.max(0,w),Math.max(0,h));c.clip();draw();c.restore()
 }
 function clip(points,draw){
  c.save();c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.clip();draw();c.restore()
 }
 function obj(key,x,y,w,angle=0,alpha=1,h=0){
  if(!w||alpha<=0)return;
  const [sx,sy,sw,sh]=props[key];
  c.save();c.translate(x,y);if(angle)c.rotate(angle);if(w<0)c.scale(-1,1);
  w=Math.abs(w);h=h||w*sh/sw;c.globalAlpha*=clamp(alpha);
  c.imageSmoothingEnabled=w<sw*1.72;
  c.drawImage(img.relics,sx,sy,sw,sh,-w/2,-h/2,w,h);c.restore()
 }
 function ring(x,y,r,col,w=2,alpha=1,sy=1){
  if(r<=0||alpha<=0)return;
  c.save();c.globalAlpha*=clamp(alpha);c.beginPath();c.ellipse(x,y,r,Math.max(.01,r*sy),0,0,tau);
  c.lineWidth=w;c.strokeStyle=col;c.stroke();c.restore()
 }
 function cable(x0,y0,x1,y1,w=6,chain=false){
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
  c.save();c.translate(x0,y0);c.rotate(Math.atan2(dy,dx));
  line(0,0,len,0,'#0a090c',w+4);
  if(chain){
   for(let x=0;x<len;x+=w*1.48){
    ring(x,0,w*.94,'#292431',w*.62,1,.55);
    ring(x,-1,w*.89,'#d9a862',w*.22,1,.47);
    line(x+w*.44,0,x+1.14*w,0,'#88858e',w*.48)
   }
  }else{line(0,0,len,0,'#4b4642',w);line(0,-w*.22,len,-w*.22,'#e1c995',w*.22)}
  c.restore()
 }
 function cracks(x,y,r,q,col='#ffc36c',sy=.34){
  c.save();c.translate(x,y);c.scale(1,sy);
  for(let i=0;i<13;i++){
   const a=tau*i/13+hash(i)*.36,dist=r*(.55+.45*hash(i+88))*q;
   let px=0,py=0;
   for(let j=1;j<=6;j++){
    const ang=a+(hash(i*32+j)-.5)*.39,dx=cos(ang)*j*dist/6,dy=sin(ang)*j*dist/6;
    line(px,py,dx,dy,'#040409',14-j*2);line(px,py,dx,dy,col,5-j*.76);
    px=dx;py=dy
   }
  }
  c.restore()
 }
 function flash(x,y,r,col,k){
  if(k<=0)return;
  glow(x,y,r,col,k*.94);glow(x,y,r*1.59,col,k*.96,.065);
  glow(x,y,r*.59,cream,k)
 }
 function cut(x,y,len,angle,col,q){
  if(q<=0||q>=1)return;
  c.save();c.translate(x,y);c.rotate(angle);
  const v=clamp(q*3),r=len*.5,w=(1-q)*16;
  glow(0,0,r,col,(1-q)*.87,.12);
  poly([[-r,0],[0,-w],[-r+len*v,0],[0,w]],col);
  poly([[-r,0],[0,-w*.36],[-r+len*v,0],[0,w*.36]],cream);c.restore()
 }
 function spray(x,y,age,col,kind='spark',n=52,k=1,dir=0){
  if(age<0||age>92)return;
  c.save();
  for(let j=1;j<=n;j++){
   const a=hash(j+31)*tau,s=(3+hash(j+871)*16)*k,b=hash(j+91),d=hash(j*7+19);
   const time=age-5*hash(j+4);
   if(time<0)continue;
   const vx=s*(cos(a)+dir),vy=(sin(a)-.72)*s;
   const px=x+vx*time,py=y+vy*time+time*time*.32;
   if(py>G+20||px< -15||px>1300)continue;
   const size=(4+b*13)*k;
   c.globalAlpha=clamp(1-time/83);
   c.save();c.translate(px,py);c.rotate((d-.5)*time*.69);
   if(kind==='shards')poly([[0,-size],[size*.56,0],[0,size*1.34],[-size*.46,size*.3]],j%3?col:'#d4edff',cream,1);
   else if(kind==='stone')poly([[-size,0],[-size*.4,-size*.65],[size,0],[0,size*.64]],j%3?'#393341':'#6d6561','#201b22');
   else if(kind==='coin'){ring(0,0,size*.69,gold,4,1,.65);rect(-size*.4,-size*.32,size*.8,size*.64,cream)}
   else if(kind==='confetti')rect(-size*.5,-size*.25,size,size*.5,['#ffb72e','#dd1824','#1addc3','#eee9e1'][j%4]);
   else if(kind==='blood'){rect(-size*.5,-size*.4,size,size*.8,'#980712');rect(-size*.5,-size*.4,size*.74,size*.3,'#ed2522')}
   else{c.rotate(Math.atan2(vy+.64*time,vx)-(d-.5)*time*.69);line(-s*1.6,0,0,0,j%3?col:cream,b*4+1)}
   c.restore()
  }
  c.restore()
 }
 function smoke(x,y,t,n,col='#918d92',k=1){
  if(t<0)return;
  for(let j=0;j<n;j++){
   let v=(t+hash(j+139)*57)%57/57;if(v*57>t)continue;
   const a=hash(j+73)*6.28;
   glow(x+cos(a)*(40+145*v)*k,y-v*154*k,(32+67*v)*k,col,.28*(1-v),.77)
  }
 }
 function flame(x,y,t,w,h,col='#ff471a'){
  if(t<0||w<=0||h<=0)return;
  glow(x,y,w*1.1,col,.83,h/w);
  for(let j=0;j<51;j++){
   const v=(t*.027+hash(j+817))%1;
   const dx=x+(hash(j)-.5)*w*(1-v*.66)+sin(t*.24+j*9)*12;
   const size=(1-v)*w*.079,py=y-h*v*(.53+hash(j+2)*.47);
   const sway=cos(.13*t+j)*size;
   c.beginPath();c.moveTo(dx-size,py);
   c.quadraticCurveTo(dx+sway,py-size*2,dx-sway,py-size*3.2);
   c.quadraticCurveTo(dx+size*1.6+sway,py-size*.7,dx+size,py);
   c.quadraticCurveTo(dx,py+size,dx-size,py);
   c.fillStyle=v<.36?'#ffdc4598':v<.61?'#ff7918c9':col+'a0';c.fill()
  }
 }
 function sky(x,y,age,col,r=183){
  if(age<0||age>76)return;
  const u=age/76,d=r*(1-(1-u)**3);flash(x,y,r,col,clamp(1-u*4));
  c.save();c.globalAlpha=1-u;
  for(let j=0;j<57;j++){
   const a=j*2.4,b=d*(.7+hash(j)*.39);
   line(x+b*cos(a)*.89,y+b*sin(a)*.89+u*u*145,x+b*cos(a),y+b*sin(a)+u*u*145,j%3?col:cream,2.8)
  }
  c.restore()
 }
 const shared={...tools,clamp,hash,sin,cos,pi,tau,mix,ease,cream,gold,iceBlue,G,
  obj,inArea,clip,ring,cable,cracks,flash,cut,spray,smoke,flame,sky};
 const entrance=makeOpening(shared);
 function finale(m,blood,reduced){
  const win=m.f[m.winner],lose=m.f[1-m.winner],side=win.i? -1:1;
  const f=m.ending,t=m.time,age=t-f.impact,id=win.id,key=f.key;
  const col=f.stage===undefined?fighters[id].color:['#ffbb57','#65dcff','#ff7126','#ef3821','#ffc252'][f.stage];
  const hot=blood&&lose.id<4;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),arc=(a,b)=>sin(pi*u(a,b));
  function actor(i,p,x,y,face,angle,size,tint,alpha){
   if(alpha<=0||size<=0)return;
   c.save();c.translate(x,y);c.scale(size,size);
   sprite(i,p,0,0,face,alpha,angle,tint);c.restore()
  }
  function foe(p=22,x=Z,y=G,rot=0,size=1,tint='',alpha=1){
   actor(lose.id,p,x,y,-1,rot,size,tint,alpha)
  }
  function hero(p,x=X,y=G,rot=0,size=1,dir=1,tint='',alpha=1){
   actor(id,p,x,y,dir,rot,size,tint||(win.shadow?'#532d99b2':''),alpha)
  }
  function stance(seq,x=X,y=G,dir=1){
   let p=0;
   for(let j=0;j<seq.length;j+=2)if(t>=seq[j])p=seq[j+1];
   const hold=e(f.impact+9,f.impact+27);
   let xx=mix(x,Math.min(x,690),hold);
   if(age>=27){
    p=15;
    if(bows.has(key)){
     p=age<38?16:age<48?4:age<98?22:age<107?4:age<119?0:23;
     if(age>106)ring(xx,y-7,32+141*e(f.impact+106,f.impact+137),col,4,clamp((144-age)/25),.17)
    }else if(exits.has(key)){
     const walk=clamp((age-51)/55);
     if(walk>0){
      dir=-dir;xx+=dir*Math.min(xx-268,118)*ease(walk);
      p=walk===1?0:[0,17,1,16][Math.floor((age-51)/7)%4];
     }else p=age<42?8:2
    }else if(stomps.has(key)){
     p=age<42?10:age<58?4:age<70?16:15;
     if(age>=42&&age<78){
      const s=(age-42)/36;
      ring(xx+51,y,31+s*237,col,9*(1-s),1-s,.14);
      spray(xx+53,y,age-42,col,'spark',24,.56)
     }
    }else if(charge.has(key)){
     p=age<49?21:age<71?23:age<81?9:15;
     const k=clamp((age-27)/29)*clamp((99-age)/39);
     if(k>0){
      glow(xx,y-203,178,col,.42*k);
      for(let j=0;j<3;j++)ring(xx,y-194,47+46*j,col,6-j,.59*k,.29+.12*sin(t*.14+j))
     }
    }
   }
   shadow(xx,y,.96);
   hero(p,xx,y,0,1,dir);
   if(hold)glow(xx,G,180,col,.39*hold,.19)
  }
  function bloodPop(x,y,d,dir=0){
   if(hot)spray(x,y,d,'#cb1519','blood',61,.94,dir);
   else spray(x,y,d,col,'spark',56,.98,dir)
  }
  function stagger(until,p=22,x=Z){
   if(t>=until)return;
   shadow(x,G,.89);foe(p,x+sin(t*.14)*5,G,.045*sin(t*.115))
  }
  c.save();c.translate(640,0);c.scale(side,1);c.translate(-640,0);
  glow(X,G-105,377,col,.24,1.22);glow(Z,G-80,255,col,.21,.66);
  glow(635,G+4,645,col,.32,.062);
  const draw=f.stage===undefined?shows[id]:places;
  draw({...shared,X,Z,key,col,t,age,u,e,arc,side,hot,reduced,hero,foe,stance,stagger,bloodPop});
  c.restore()
 }
 return {finale,entrance,shared}
}
