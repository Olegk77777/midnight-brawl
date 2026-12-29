// Реквизит побед. Весь текст в кадре, даже на летящем предмете,
// разворачивается лицом к зрителю у обоих игроков.
export function trophies({c,rect,grad,line,ring,text,poly,side,cream,gold,t,col,hash,sin,glow,reduced}){
 function label(s,x,y,size,fill=cream,font='Rus',stroke=2){
  c.save();c.translate(x,y);c.scale(side,1);
  text(s,0,0,size,fill,'center',font,stroke);c.restore()
 }
 function panel(x,y,w,h,edge=gold){
  c.save();c.translate(x,y);
  const contour=(d,fill,stroke)=>{
   const a=w/2-d,b=h/2-d,r=7;
   poly([[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]],fill,stroke,2)
  };
  contour(0,grad(0,-h/2,h,['#fff9d2','#746368','#110e19','#51454d','#0e0e14']),edge);
  contour(5,grad(0,-h/2,h,['#100b11','#29262c','#0b080d']),'#08070a');
  for(const d of [-1,1])for(const n of [-1,1]){
   const bx=d*(w/2-12),by=n*(h/2-10);
   ring(bx,by,3,'#08070a',3);line(bx-1.6,by-1.8,bx+1,by+.7,'#c5b196',2.4)
  }
  c.restore()
 }
 // Кабель отстаёт от броска, корпус, крестовина и кнопки вращаются вместе.
 function pad(x,y,k,angle,tail){
  c.save();c.strokeStyle='#090711';c.lineWidth=8*k;
  c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(x-130*k,y-105*k,x+55*k,tail-53,243,tail);
  c.stroke();c.lineWidth=1.6*k;c.strokeStyle='#c3b6a6';c.stroke();
  c.translate(x,y);c.rotate(angle);c.scale(k*side,k);
  for(const shift of [9,0]){
   c.save();c.translate(0,shift);c.beginPath();c.moveTo(-87,51);
   c.bezierCurveTo(-118,53,-111,-45,-68,-48);
   c.quadraticCurveTo(0,-60,68,-48);c.bezierCurveTo(111,-45,118,53,87,51);
   c.bezierCurveTo(52,49,70,14,0,19);c.bezierCurveTo(-70,14,-52,49,-87,51);
   c.closePath();c.fillStyle=shift?'#08080d':grad(0,-53,108,['#535163','#21202c','#100d14','#363443']);
   c.strokeStyle=shift?'#0e0e18':'#978981';c.lineWidth=2;c.fill();c.stroke();c.restore()
  }
  ring(-58,-7,32,'#05040b',3);ring(-58,-6,30,'#766872',1);
  for(const [dx,dy,w,h] of [[-81,-15,46,16],[-66,-30,16,46]]){
   rect(dx,dy,w,h,'#000108');line(dx+1,dy+1,dx+w-2,dy+1,'#7b7584',2)
  }
  for(let j=0;j<3;j++){
   const bx=37+j*21,by=5-j*9;
   ring(bx,by+2,10,'#07050b',5);ring(bx,by,7,'#ce2c23',6);
   ring(bx,by,3,'#f34f2a',6);line(bx-4,by-5,bx+2,by-6,'#ffe299',2)
  }
  rect(-14,-9,27,8,'#08070c');rect(-12,-9,23,4,'#b09882');
  for(let i=-2;i<3;i++)line(i*5,-33,i*5-3,-20,'#09090f',2.6);
  c.restore()
 }
 function snow(q=1){
  if(q<=0)return;
  c.save();c.globalAlpha*=q;
  for(let i=0;i<(reduced?28:94);i++){
   const speed=hash(i+413),x=(hash(i*7)*1190+t*(3+5*speed))%1190-278;
   const y=(hash(i*19)*580+t*(1.2+3*speed))%580+26;
   line(x-4-speed*12,y-2-speed*6,x,y,i%3?'#e0fafcc4':'#91eaff8c',1+speed*3)
  }
  c.restore()
 }
 function wave(x,y,dt,r=260,ink=col,ratio=1){
  if(dt<0||dt>=39)return;
  const q=dt/39;
  ring(x,y,r*(1-(1-q)**2),ink,1+6*(1-q),1-q,ratio);
  ring(x,y,r*.92*(1-(1-q)**2),cream,2,.69*(1-q),ratio)
 }
 function bubble(x,y,w,progress,ink=col){
  if(progress<=0)return;
  c.save();c.translate(x,y);c.scale(progress,progress);
  poly([[-w/2,-43],[-w/2+9,-53],[w/2-9,-53],[w/2,-43],[w/2,38],[w/2-12,48],[-w*.15,48],[-w*.39,71],[-w*.33,48],[-w/2+9,48],[-w/2,38]],grad(0,-53,101,['#403b46','#161320','#0a080d']),ink,4);
  glow(0,-52,w*.59,ink,.33,.13);
  for(let i=0;i<3;i++){
   const by=sin(t*.14-i)*7,bx=(i-1)*w*.22;
   ring(bx,by,5,cream,9);glow(bx,by,23,ink,.42)
  }
  c.restore()
 }
 function dial(x,y,size,angle,dark=false){
  const h=size*.47;
  c.save();c.translate(x,y);c.rotate(angle);
  line(0,17,0,-h,'#130f0b',10);
  poly([[0,18],[-5,-h*.71],[-11,-h*.68],[0,-h],[11,-h*.68],[5,-h*.71]],dark?col:cream,'#b57323',1.5);
  ring(0,0,9,gold,7);c.restore()
 }
 return {label,panel,pad,snow,wave,bubble,dial}
}
