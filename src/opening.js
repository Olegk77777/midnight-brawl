// Для обоих углов арены используем одну систему координат. Текст рисуется
// отдельно, поэтому у второго бойца зеркально меняется только постановка.
import {celebrations} from './celebration.js';
import {brussels} from './brussels.js';
import {altai} from './altai.js';
import {garage} from './garage.js';
import {kharkiv} from './kharkiv.js';
import {belfry} from './belfry.js';
export const direction={...brussels,...altai,...garage,...kharkiv,...belfry};
const X=320;
export function makeOpening(tools){
 const {c,sprite,shadow,glow,sin,cos,pi,tau,clamp,hash,ease,G,line,ring,clip,obj,spray}=tools;
 return (a,scene,t,width,reduced,color,wins)=>{
  const col=a.shadow?'#b490ff':color;
  const u=(from,to)=>clamp((t-from)/(to-from)),e=(from,to)=>ease(u(from,to));
  const arc=(from,to)=>sin(pi*u(from,to)),out=(from,to)=>1-(1-u(from,to))**3;
  const stride=[1,17,16,0][Math.floor(t/7)%4];
  const ready=[0,16,2,16][Math.floor((t+scene.index*5)/14)%4];
  const side=scene.podium?(a.i?-1:1):a.face;
  const zoom=scene.podium?Math.min(width/787,1.09)*(reduced?1:.958+.042*e(0,scene.end)):1;
  const scale=scene.podium?zoom:scene.relay?1:Math.min(1,width/1030+.04);
  c.save();c.translate(scene.podium?640:scene.relay?a.x:640-a.face*width*.239,G-(scene.podium?7:0));c.scale(side*scale,scale);c.translate(-X,-G);
  // Конечный силуэт, тень и отражение сходятся в одной точке даже при смене ориентации.
  function figure(p,x,y,rot,size,alpha,dir,tint,mirror=false){
   if(size<=0||alpha<=0)return;
   c.save();c.translate(x,y);c.scale(size,size);
   sprite(a.id,p,0,0,dir,alpha,rot,tint,mirror);c.restore()
  }
  function ghost(p,x=X,y=G,alpha=.33,tint=col+'bb',size=1,rot=0,dir=1){
   figure(p,x,y,rot,size,alpha,dir,tint)
  }
  function hero(p,x=X,y=G,rot=0,size=1,alpha=1,dir=1,tint=''){
   if(size<=0||alpha<=0)return;
   if(scene.podium&&!reduced&&y===G)size*=1+.005*sin(t*.109);
   const d=clamp((G-y)/410);
   if(p===0||p===16||p===2)y-=Math.max(0,sin(t*.117)*2.3);
   if(d<1){
    c.save();c.globalAlpha*=alpha*(1-d);
    shadow(x,G,Math.max(.1,size*(1-d*.44)));
    if(d<.29)figure(p,x,G+3+(G-y)*.54,rot,size,.13,dir,'',true);
    c.restore()
   }
   if(a.shadow){
    glow(x,y-160*size,205*size,col,.49*alpha,1.3);
    if(!reduced)ghost(p,x-5,y,alpha*.64,'#ceacff',size,rot,dir);
    tint='#210448bb'
   }
   figure(p,x,y,rot,size,alpha,dir,tint)
  }
  function hit(x,y,when,kind='spark',strength=1,ink=col){
   const q=t-when;
   if(q<0||q>62)return;
   const s=clamp(q/26);
   if(s<1){
    glow(x,y,235*strength,ink,(1-s)*.67,.31);
    ring(x,y,18+(1-(1-s)**2)*220*strength,ink,2+8*(1-s),1-s,.16)
   }
   spray(x,y,q,ink,kind,reduced?13:38,strength*.87)
  }
  function gust(x,y,w,h,when,duration,ink=col,dy=0){
   const q=u(when,when+duration);
   if(q<=0||q>=1||reduced)return;
   c.save();c.globalAlpha*=sin(q*pi)*.66;
   for(let j=0;j<23;j++){
    const v=(hash(j+11)+q*2)%1,dx=w*(v-.5),len=w*(.04+.32*hash(j+897));
    const yy=y+(hash(j+610)-.5)*h;
    line(x+dx-len,yy-dy,x+dx,yy,j%4?ink:'#ffe9ba',1+hash(j+63)*4)
   }
   c.restore()
  }
  // Ломаем именно предмет, который зритель только что видел. Осколки
  // сохраняют рисунок поверхности и улетают по разным баллистическим дугам.
  function shatter(key,x,y,w,h,when,force=1){
   if(t<when){obj(key,x,y,w,0,1,h);return}
   const q=t-when;
   if(q>49)return;
   for(let i=0;i<12;i++){
    const ix=i%4,iy=Math.floor(i/4),dx=w/4,dy=h/3;
    const xx=(ix-1.5)*dx,yy=(iy-1)*dy,dr=Math.sign(xx);
    const vx=dr*(5+hash(i*97)*8)*force,vy=-(3+hash(i*31)*10-iy*2)*force;
    const py=y+yy+vy*q+.52*q*q;
    if(py>G+h/4)continue;
    c.save();c.translate(x+xx+q*vx,py);c.rotate(dr*q*(.035+.13*hash(i+7)));
    c.globalAlpha*=1-clamp((q-13)/30);
    const skew=(iy%2?.13:-.13)*dx;
    clip([[-dx/2+skew,-dy/2],[dx/2+skew,-dy/2],[dx/2-skew,dy/2],[-dx/2-skew,dy/2]],()=>obj(key,-xx,-yy,w,0,1,h));
    c.restore()
   }
  }
  function flash(x,y,r,ink,amount){
   tools.flash(x,y,r,ink,clamp(amount)*(reduced?.18:.85))
  }
  glow(X,G-173,285,col,.135+.05*cos(t*.049),1.23);
  glow(X,G,277,col,.31,.1);
  const draw=scene.podium?celebrations[scene.key]:scene.relay?relays[a.id][scene.index]:direction[scene.key];
  draw({...tools,t,col,X,side,wins,scene,u,e,arc,out,hero,ghost,hit,gust,shatter,flash,stride,ready,reduced});
  c.restore()
 }
}

// У второго соперника в парном карауле только 45 тиков. В 27-й он уже
// стоит на земле, оставляя 18 тиков на принятие стойки до возобновления боя.
export const relays=[
 [
  ({t,X,G,e,out,hero,gust,col})=>{
   const x=X-471*(1-out(0,27));gust(x,453,335,266,1,30,col);
   hero(t<22?18:t<27?7:t<38?2:16,x,G)
  },
  ({t,X,G,u,hero,cable,cracks,e})=>{
   const y=G-414*(1-u(0,27)**2);
   if(t<23)cable(X,-17,X,y-306,10,true);
   hero(t<22?23:t<27?5:t<39?31:16,X,y);
   if(t>=27)cracks(X,G,153,e(27,33)*(1-e(36,44)))
  },
  ({t,X,G,e,hero,obj,inArea,glow,col})=>{
   const k=e(7,27);glow(X,G,177,col,1-e(27,44),.14);
   inArea(X-206,0,418,G,()=>hero(t<22?9:t<35?8:16,X,G+334*(1-k)));
   if(t<27)obj('lid',X-184*k,G-8-291*Math.sin(k*Math.PI),186,5*k,1-k,42+83*k)
  }
 ],[
  ({t,X,G,u,hero,obj,arc})=>{
   const x=X-407*(1-u(0,27))**2;
   obj('rock',x-83,G-29,163*arc(0,34),t*.24);hero(t<23?12:t<36?4:16,x,G)
  },
  ({t,X,G,u,hero,obj,arc})=>{
   const q=u(0,27);obj('wolf',X-343+688*u(0,38),G-61-97*arc(0,38),193,0,1-u(30,38));
   hero(t<16?24:t<27?20:t<38?22:16,X-302*(1-q),G-134*arc(-8,27))
  },
  ({t,X,G,e,arc,hero,ice,spray,col})=>{
   hero(t<27?3:t<36?21:16,X,G,0,1,e(9,26));
   if(t<30)ice(X,G,arc(0,30));spray(X,G-94,t-24,col,'shards',19,.56)
  }
 ],[
  ({t,X,G,out,hero,ghost,e})=>{
   const x=X-445*(1-out(0,27));for(let j=1;j<=3;j++)ghost(18,x-j*58,G,.37*(1-e(14,27)));
   hero(t<22?18:t<30?6:16,x,G)
  },
  ({t,X,G,u,arc,hero,obj})=>{
   obj('tyre',X-316+u(0,35)*636,G-64,125,t*.22,1-u(25,35));
   hero(t<18?24:t<27?5:t<34?4:16,X-157*(1-u(0,27)),G-168*arc(-4,27))
  },
  ({t,X,G,e,hero,bolt,col})=>{
   if(t<28)bolt(X-172+172*e(0,16),36,X,G,col,t,4);
   hero(t<27?23:t<37?8:16,X,G-69*(1-e(16,27)),0,1,e(7,22))
  }
 ],[
  ({t,X,G,u,arc,e,hero,flame})=>{
   const x=X-269*(1-e(0,27));flame(x-79,G,t,114*arc(0,36),208);
   hero(t<16?9:t<27?5:t<37?22:16,x,G-122*arc(0,27))
  },
  ({t,X,G,u,arc,hero,cut,col})=>{
   const k=u(0,27);cut(X,342,492,.67,col,u(3,28));
   hero(t<21?5:t<27?28:t<34?4:16,X-281*(1-k),G-187*arc(-8,27),u(1,22)*Math.PI*2)
  },
  ({t,X,G,e,u,hero,sky,col})=>{
   sky(X-105,252,t-4,col,133);sky(X+116,324,t-15,'#ffb128',99);
   hero(t<22?15:t<27?10:t<37?2:16,X,G-276*(1-u(0,27)**2),0,1,e(2,17))
  }
 ]
];
