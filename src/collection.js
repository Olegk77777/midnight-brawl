import {fighters} from './combat.js';
import {roster,arenas,library,remember} from './finishers.js';

const store='midnight.endings';
let record={};
try{
 const data=JSON.parse(localStorage.getItem(store));
 if(data&&typeof data==='object'&&!Array.isArray(data))record=data
}catch{}
export const historyOfFights=record;
const known=f=>Array.isArray(record.seen)&&record.seen.includes(f.key);
export const progress=()=>library.filter(known).length+' / '+library.length;
export function collect(f){
 remember(record,f);
 try{localStorage.setItem(store,JSON.stringify(record))}catch{}
}
export const sections=[...roster,arenas];
const groups=fighters.map(f=>f.name).concat('Арены');
const number=n=>String(n).padStart(2,'0');
const star=f=>known(f)?'<i aria-label="Было в бою">★</i>':'';
function frame(f){
 const n=f.number-1;
 return '<span class="still" style="background-position:'+(n%13/12*100)+'% '+(Math.floor(n/13)/4*100)+'%"></span>'
}
export function choicesView(hand,key){
 const touch=key==='СИЛА',directions=key==='4'?['J','I','L','K']:['←','↑','→','↓'];
 const cards=hand.slice(1).map((f,i)=>{
  const how=touch?i===3?'Арена':'':directions[i]+' + '+key+(i===3?'　Арена':'');
  return '<button data-choice="'+(i+1)+'" class="finish-card'+(i===3?' place':'')+'">'+frame(f)+
   '<span>'+(how?'<b>'+how+'</b>':'')+f.name+'</span>'+star(f)+'</button>'
 });
 return cards.join('')+'<button data-choice="0" class="random">'+(touch?'Добить':key)+'　•　Наугад</button>'
}
export function archiveView(index,touch){
 const list=sections[index];
 const tabs=groups.map((s,i)=>'<button class="shelf" aria-pressed="'+(i===index)+'">'+
  '<img src="assets/'+(i<6?'face'+i:'stage4')+'.webp" alt=""><span>'+s+'</span></button>').join('');
 const cards=list.map(f=>'<button class="fin-card">'+frame(f)+'<span><b>'+
  (f.owner===undefined?fighters[f.stage].home:'№ '+number(f.number))+'</b>'+f.name+'</span>'+star(f)+'</button>').join('');
 const tip=touch?'Коснись кадра, чтобы посмотреть':'← →　Раздел　　 ↑ ↓　Сцена　　 Enter　Смотреть';
 return '<div class="archive"><header><h1>Фаталити</h1><div class="micro">★ В боях　'+progress()+'</div></header>'+
  '<nav>'+tabs+'</nav><div class="cuts">'+cards+'</div><footer>'+tip+'</footer></div>'
}
export function reelView(f,auto){
 const label=f.owner===undefined?'Арена　/　'+fighters[f.stage].home:groups[f.owner];
 return '<div class="reel-caption"><b>'+number(f.number)+' / '+library.length+'</b>　'+label+'<span>'+f.name+'</span></div>'+
  '<div class="transport"><button data-move="-1" aria-label="Предыдущая">◀</button>'+
  '<button data-move="0">Ещё раз</button><button id="autoReel" aria-pressed="'+auto+'">'+(auto?'По одной':'Все подряд')+'</button>'+
  '<button data-move="1" aria-label="Следующая">▶</button></div>'
}
