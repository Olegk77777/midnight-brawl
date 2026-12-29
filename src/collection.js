import {victories,podiums,pickVictories,markVictory} from './victories.js';
import {walks,openings,arrivals,noteArrival} from './entries.js';
import {fighters} from './combat.js';
import {roster,arenas,library,remember} from './finishers.js';

function readRecord(key){
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&typeof data==='object'&&!Array.isArray(data))return data
 }catch{}
 return {}
}
const entryStore='midnight.entries',winStore='midnight.victories';
const visits=readRecord(entryStore),wins=readRecord(winStore);
export const drawVictories=ids=>pickVictories(ids,wins);
export function sawVictory(f){
 markVictory(wins,f);
 if(!Array.isArray(wins.seen))wins.seen=[];
 if(!wins.seen.includes(f.key))wins.seen.push(f.key);
 try{localStorage.setItem(winStore,JSON.stringify(wins))}catch{}
}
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
const record=readRecord(store);
export const historyOfFights=record;
const known=f=>{
 const seen=(f.podium?wins:f.entry?visits:record).seen;
 return Array.isArray(seen)&&seen.includes(f.key)
};
export const progress=()=>library.filter(known).length+' / '+library.length;
export function collect(f){
 remember(record,f);
 try{localStorage.setItem(store,JSON.stringify(record))}catch{}
}
const sections=[...roster,arenas];
export const categories=[
 {name:'Фаталити',shelves:sections,all:library,style:''},
 {name:'Выходы',shelves:walks,all:openings,style:' walk-archive'},
 {name:'Победы',shelves:podiums,all:victories,style:' walk-archive win-archive'}
];
export const catalog=f=>categories[f.podium?2:f.entry?1:0];
const groups=fighters.map(f=>f.name).concat('Арены');
const number=n=>String(n).padStart(2,'0');
const star=f=>known(f)?'<i aria-label="Было в бою">★</i>':'';
function frame(f){
 const n=f.number-1;
 if(f.podium)return '<span class="still win-still" style="background-position:'+(n%6/5*100)+'% '+(Math.floor(n/6)/4*100)+'%"></span>';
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
export function archiveView(index,touch,category){
 const {shelves,all,style}=category,list=shelves[index];
 const tabs=groups.slice(0,shelves.length).map((s,i)=>'<button class="shelf" aria-pressed="'+(i===index)+'">'+
  '<img src="'+(i<6?fighters[i].portrait:'assets/stage4.webp')+'" alt=""><span>'+s+'</span></button>').join('');
 const cards=list.map(f=>'<button class="fin-card">'+frame(f)+'<span><b>'+
  (f.owner===undefined?fighters[f.stage].home:'№ '+number(f.number))+'</b>'+f.name+'</span>'+star(f)+'</button>').join('');
 const tip=touch?'Коснись кадра, чтобы посмотреть':'← →　Раздел　　 ↑ ↓　Сцена　　 Enter　Смотреть　　 W　Сменить каталог';
 const counter=all.filter(known).length+' / '+all.length;
 const selector=categories.map(item=>'<button class="category" aria-pressed="'+(item===category)+'">'+item.name+'</button>').join('');
 return '<div class="archive'+style+'"><header><h1>'+selector+'</h1><div class="micro">★ В боях　'+counter+'</div></header>'+
  '<nav>'+tabs+'</nav><div class="cuts">'+cards+'</div><footer>'+tip+'</footer></div>'
}
export function reelCaption(f){
 const label=f.owner===undefined?'Арена　/　'+fighters[f.stage].home:groups[f.owner];
 return '<b>'+number(f.number)+' / '+catalog(f).all.length+'</b>　'+label+'<span>'+f.name+'</span>'
}
