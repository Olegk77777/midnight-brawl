import {L,R,U,D,P,K,B,S} from './combat.js';
const maps=[
 {ArrowLeft:L,ArrowRight:R,ArrowUp:U,ArrowDown:D,KeyA:P,KeyS:K,KeyD:B,KeyW:S},
 {KeyJ:L,KeyL:R,KeyI:U,KeyK:D,Digit1:P,Digit2:K,Digit3:B,Digit4:S,Numpad1:P,Numpad2:K,Numpad3:B,Numpad4:S}
];
const stick=document.getElementById('stick'),nub=stick.querySelector('i'),pad=document.getElementById('pad');
let held=new Set(),analog=0,stickId=null,pointers=new Map(),taps=[0,0],pads=[0,0],commands=[0,0],scheme='keyboard',local=false,count=0;
export const padCount=()=>count;
export const mobile=()=>navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches;
export const gamepad=()=>scheme==='pad';
export function clear(){
 held.clear();taps=[0,0];analog=0;stickId=null;pointers.clear();nub.style.transform='';highlight()
}
export function twoPlayers(value){local=value}
function highlight(){
 for(const b of pad.children)b.classList.toggle('pressed',[...pointers.values()].includes(+b.dataset.bit))
}
function idFor(code){return local&&maps[1][code]?1:0}
function bit(code,i){return maps[i][code]||0}
export function read(i){
 let value=pads[i]|taps[i];
 taps[i]=0;
 if(i===0){value|=analog;for(const b of pointers.values())value|=b}
 for(const code of held)value|=bit(code,i);
 return value
}
export function install(onUI,onBlur,unlock){
 window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab')return;
  if(e.target.tagName==='INPUT'&&!['Escape','Enter'].includes(e.code))return;
  const i=idFor(e.code),k=bit(e.code,i);
  if(k||['Escape','Enter','Space','KeyM','KeyP','Backspace'].includes(e.code))e.preventDefault();
  if(e.repeat)return;
  scheme='keyboard';unlock();
  if(onUI(e.code))return;
  if(k){
   // Палец может отпустить стрелку между событием удара и очередным тиком.
   if(k&(P|K|S))for(const code of held)taps[i]|=bit(code,i)&(L|R|U|D);
   held.add(e.code);taps[i]|=k
  }
 });
 window.addEventListener('keyup',e=>held.delete(e.code));
 window.addEventListener('blur',()=>{clear();onBlur()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();onBlur()}});
 window.addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
 const update=e=>{
  if(e.pointerId!==stickId)return;
  const b=stick.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
  const d=Math.hypot(x,y),k=.35/Math.max(.35,d);
  const next=(Math.abs(x)>Math.max(.09,Math.abs(y)*.44)?x>0?R:L:0)|(Math.abs(y)>Math.max(.14,Math.abs(x)*.58)?y>0?D:U:0);
  taps[0]|=(next&~analog)&U;analog=next;
  nub.style.transform='translate('+x*b.width*k+'px,'+y*b.height*k+'px)'
 };
 stick.onpointerdown=e=>{
  if(stickId!==null)return;
  scheme='touch';stickId=e.pointerId;stick.setPointerCapture(stickId);update(e);
 };
 stick.onpointermove=update;
 function endStick(e){if(stickId===e.pointerId){stickId=null;analog=0;nub.style.transform=''}}
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=endStick;
 const setButton=e=>{
  if(!pointers.has(e.pointerId))return;
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-bit]');
  const next=b?+b.dataset.bit:0;
  if(next!==pointers.get(e.pointerId)){
   taps[0]|=next|(next?analog:0);pointers.set(e.pointerId,next);highlight()
  }
 };
 pad.onpointerdown=e=>{scheme='touch';pad.setPointerCapture(e.pointerId);pointers.set(e.pointerId,0);setButton(e)};
 pad.onpointermove=setButton;
 pad.onpointercancel=pad.onpointerup=pad.onlostpointercapture=e=>{pointers.delete(e.pointerId);highlight()};
 // Поддерживаем раскладку стандартного геймпада. Меню реагирует на фронт нажатия.
 return ()=>{
  let list=[];
  try{list=Array.from(navigator.getGamepads?.()||[]).filter(Boolean).slice(0,2)}catch{}
  count=list.length;
  pads=[0,0];
  for(let i=0;i<2;i++){
   let p=list[i];if(!p){commands[i]=0;continue}
   const down=n=>p.buttons[n]?.pressed;
   let x=p.axes[0]||0,y=p.axes[1]||0;
   const mask=(down(14)||x<-.4?L:0)|(down(15)||x>.4?R:0)|(down(12)||y<-.52?U:0)|(down(13)||y>.49?D:0)|
    (down(2)?P:0)|(down(0)?K:0)|(down(4)||down(6)?B:0)|(down(3)||down(5)?S:0)|(down(1)?256:0)|(down(9)?512:0);
   const training=mask|(down(10)?1024:0)|(down(11)?2048:0);
   const edge=training&~commands[i];commands[i]=training;
   // Один геймпад в локальном режиме дополняет клавиатуру первого игрока.
   const player=local&&list.length===1?1:i;
   if(edge){
    scheme='pad';unlock();
    for(const [key,code] of [[512,'KeyP'],[256,'Escape'],[1024,'KeyQ'],[2048,'KeyE'],[K,'Enter'],[L,'ArrowLeft'],[R,'ArrowRight'],[U,'ArrowUp'],[D,'ArrowDown']]){
     if(edge&key&&onUI(code))break;
    }
   }
   pads[player]=mask&255;
  }
 }
}
