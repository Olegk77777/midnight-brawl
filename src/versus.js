import {clamp,fighters} from './combat.js';

// У первого раунда уже есть 92 такта объявления. В это же время две
// створки с портретами сходятся и открывают арену, не задерживая ввод.
export function makeVersus({c,img,rect,grad,line,text,glow,clock,reduced}){
 const cream='#fff3c7',gold='#f9ba59',black='#07050c';
 const metal=['#fff','#fff9da','#ffc16e','#ac611d','#ffebb4'];
 function side(a,m,mode,half,slide){
  const v=fighters[a.id],portrait=img['face'+a.id],left=!a.i;
  const color=a.shadow?'#b487ff':v.color,tag=a.shadow?'Отражение':v.home;
  const name=a.shadow?'Тень':v.name;
  const slot=left?'P1':mode==='local'||mode==='net'?'P2':m.floor?.kind==='relay'?'КАРАУЛ':'CPU';
  const sign=left?1:-1,offset=-half*.531;
  const spin=sign*78;
  c.save();c.translate(640-sign*slide,0);c.scale(sign,1);
  c.beginPath();c.moveTo(-half-4,0);c.lineTo(spin-4,0);c.lineTo(-spin-4,720);c.lineTo(-half-4,720);c.closePath();c.clip();
  rect(-half,0,half+80,720,black);
  const w=Math.min(586,half+46),h=w*portrait.height/portrait.width;
  const top=238-h*[.366,.336,.33,.331,.306,.304][a.id];
  const x=offset-w*.5;
  c.drawImage(portrait,x,top,w,h);
  if(a.shadow){
   c.globalCompositeOperation='color';rect(-half,0,half+80,720,'#8551df');
   c.globalCompositeOperation='source-over';rect(-half,0,half+80,720,'#210b4477');
   for(const dx of [-.115,.113])glow(offset+w*dx,238,w*.1,'#cf96ff',.93,.31)
  }
  const fade=c.createLinearGradient(x,0,x+w,0);
  for(const [at,tone] of [[0,black],[.17,'#05031000'],[.74,'#05031000'],[1,black]])fade.addColorStop(at,tone);
  rect(-half,0,half+80,720,fade);
  rect(-half,0,half+80,720,grad(0,0,720,[black,'#05030b00','#05030b00','#08061016','#080614ad',black,black]));
  glow(-half,180,half*.64,color,.42,1.7);
  glow(-42,352,half*.41,color,.37,1.8);
  line(spin-11,0,-spin-11,720,color,15);
  line(spin-12,0,-spin-12,720,cream,2);
  line(spin-22,0,-spin-22,720,color+'74',2);
  c.translate(offset,0);c.scale(sign,1);
  const size=Math.min(73,.77*half/(name.length*.76));
  const title=name.toUpperCase();
  line(-half*.33,565,half*.33,565,color,3);
  glow(0,565,half*.37,color,.62,.051);
  text(title,0,519,size,'#600d0c','center','Rus',7,.13);
  text(title,0,513,size,metal,'center','Rus',2,.13);
  const city=(slot+'  /  '+tag).toUpperCase();
  text(city,0,596,Math.min(18,half*.8/city.length),cream,'center','Pix',2);
  c.restore()
 }
 return function versus(m,mode,location,width){
  const t=m.time,half=width/2,rad=Math.min(122,width*.109);
  const out=clamp((t-67)/22);
  const hit=reduced?1:clamp(t/12);
  const slide=reduced?0:(half+88)*((1-hit)**3+out**2);
  c.save();
  if(t<68)rect(640-half,0,width,720,black);
  else if(reduced)c.globalAlpha=1-out;
  for(const a of m.f)side(a,m,mode,half,slide);
  c.globalAlpha=(1-out)*clamp((t+1)/5);
  if(!reduced){
   // Ледяная пыль и медные искры летят от шва циферблата.
   for(let i=1;i<=68;i++){
    const age=(t+i*19)%66,d=(i%2?1:-1)*(age*(1.2+i%7)+8);
    const x=640+d,y=(i*47)%686-age*2+age*age*.024;
    if(y>450)continue;
    line(x,y,x+d*.067,y-1,i%3?'#ffcf8ba9':'#fff6cf',i%4===0?2.2:1)
   }
  }
  c.save();c.translate(640,309);const k=rad/200;
  c.scale(k,k);
  c.beginPath();c.arc(0,0,200,0,Math.PI*2);c.fillStyle='#11080bdc';c.fill();
  clock(0,0,197,reduced?0:Math.min(84,t*1.31));
  c.restore();
  const spark=reduced?0:Math.max(0,1-Math.abs(t-12)/7);
  glow(640,306,half*.63,'#ff5a0c',.26+.72*spark,.37);
  glow(640,309,half,'#ffc46c',.48+.49*spark,.026);
  const size=rad*(1.03+.18*spark);
  text('VS',636,319,size,'#a92009','center','Rus',10,.16);
  text('VS',636,310,size,metal,'center','Rus',4,.16);
  // Надпись гаснет до появления таймера на том же месте.
  c.globalAlpha=clamp((68-t)/8)*clamp((t+1)/6);
  const shade=c.createLinearGradient(390,0,890,0);
  for(const [at,col] of [[0,'#06030a00'],[.29,black],[.72,black],[1,'#06030a00']])shade.addColorStop(at,col);
  rect(390,26,500,53,shade);rect(390,641,500,58,shade);
  for(const y of [80,641])glow(640,y,185,'#ffc76c',.58,.013);
  text('РАУНД 1',640,54,24,gold,'center','Pix',4);
  text(location.stage.toUpperCase(),640,671,Math.min(25,width*.028),'#edbb74','center','Rus',3);
  c.restore()
 }
}
