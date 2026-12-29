import {walks,openings,arrivals,noteArrival} from './entries.js';
import {fighters} from './combat.js';
import {roster,arenas,library,remember} from './finishers.js';

const entryStore='midnight.entries';
let visits={};
try{
 const data=JSON.parse(localStorage.getItem(entryStore));
 if(data&&typeof data==='object'&&!Array.isArray(data))visits=data
}catch{}
export const drawEntries=ids=>arrivals(ids,visits);
// В парном карауле бой уже начат. Для коротких смен отдельная очередь без звёзд.
export function nextRelay(id){
 const key='tag'+id;
 const value=Number.isInteger(visits[key])&&visits[key]>=0&&visits[key]<=2?(visits[key]+1)%3:Math.floor(Math.random()*3);
 visits[key]=value;
 try{localStorage.setItem(entryStore,JSON.stringify(visits))}catch{}
 return value
}
export function sawEntry(f){
 noteArrival(visits,f);
 if(!Array.isArray(visits.seen))visits.seen=[];
 if(!visits.seen.includes(f.key))visits.seen.push(f.key);
 try{localStorage.setItem(entryStore,JSON.stringify(visits))}catch{}
}
const store='midnight.endings';
let record={};
try{
 const data=JSON.parse(localStorage.getItem(store));
 if(data&&typeof data==='object'&&!Array.isArray(data))record=data
}catch{}
export const historyOfFights=record;
const known=f=>{
 const seen=(f.entry?visits:record).seen;
 return Array.isArray(seen)&&seen.includes(f.key)
};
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
 if(f.entry)return '<span class="still walk-still" style="background-position:'+(n%8/7*100)+'% '+(Math.floor(n/8)/4*100)+'%"></span>';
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
export function archiveView(index,touch,entry=false){
 const shelves=entry?walks:sections,list=shelves[index];
 const tabs=groups.slice(0,shelves.length).map((s,i)=>'<button class="shelf" aria-pressed="'+(i===index)+'">'+
  '<img src="assets/'+(i<6?'face'+i:'stage4')+'.webp" alt=""><span>'+s+'</span></button>').join('');
 const cards=list.map(f=>'<button class="fin-card">'+frame(f)+'<span><b>'+
  (f.owner===undefined?fighters[f.stage].home:'№ '+number(f.number))+'</b>'+f.name+'</span>'+star(f)+'</button>').join('');
 const tip=touch?'Коснись кадра, чтобы посмотреть':'← →　Раздел　　 ↑ ↓　Сцена　　 Enter　Смотреть　　 W　Сменить каталог';
 const counter=entry?openings.filter(known).length+' / '+openings.length:progress();
 const selector=['Фаталити','Выходы'].map((title,i)=>'<button class="category" aria-pressed="'+(i===+entry)+'">'+title+'</button>').join('');
 return '<div class="archive'+(entry?' walk-archive':'')+'"><header><h1>'+selector+'</h1><div class="micro">★ В боях　'+counter+'</div></header>'+
  '<nav>'+tabs+'</nav><div class="cuts">'+cards+'</div><footer>'+tip+'</footer></div>'
}
export function reelCaption(f){
 const label=f.owner===undefined?'Арена　/　'+fighters[f.stage].home:groups[f.owner];
 return '<b>'+number(f.number)+' / '+(f.entry?openings:library).length+'</b>　'+label+'<span>'+f.name+'</span>'
}
