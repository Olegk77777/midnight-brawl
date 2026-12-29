import {cast,fighters} from './combat.js';
import {towers} from './towers.js';

const face=id=>'<img draggable="false" src="'+fighters[id].portrait+'" alt="">';
const badge=n=>String(n).padStart(2,'0');
const floors=n=>n===3?'3 этажа':n+' этажей';
function door(f,n,leg){
 const twin=f.kind==='shadow',relay=f.kind==='relay';
 const pictures=relay?face(f.foe)+face(f.partner):face(f.foe);
 const status=n===leg?' current':n<leg?' fallen':'';
 return '<span class="gate'+status+'"><span class="windows'+(twin?' shadeFace':relay?' duo':'')+'">'+pictures+'</span>'+
   (n<leg?'<span class="seal">×</span>':'')+
   (leg>=0?'<span class="serial">'+badge(n+1)+'</span>':'')+'</span>'
}
function stack(t,leg=-1){
 return '<span aria-hidden="true" class="stone"><span class="roof"></span>'+
   t.floors.map((f,n)=>door(f,n,leg)).reverse().join('')+'<span class="plinth"></span></span>'
}
export function towersView(routes,cleared){
 return '<div class="spire-select"><header><div class="eyebrow">Турнир　/　'+cast[routes[0].hero].name+'</div><h1>Выбери башню</h1></header>'+
  '<div class="spires">'+routes.map((t,i)=>{
   const v=towers[i],badge=t.leg?'Этаж '+(t.leg+1)+' / '+v.height:floors(v.height);
   return '<button class="tower" data-tower="'+i+'">'+stack(t)+
    '<span class="towerName">'+v.name+'</span><span class="height">'+(cleared[i]?'★ ':'')+badge+'</span></button>'
  }).join('')+'</div><div class="tower-desc"></div><div class="buttonline"><button class="action"></button><button class="again" hidden>Сначала</button></div></div>'
}
export function ladderView(t,rising){
 const f=t.floors[t.leg],v=fighters[f.foe],s=towers[t.tower],relay=f.kind==='relay',shadow=f.kind==='shadow';
 const names=relay?v.name+' и '+cast[f.partner].name:shadow?'Твоя тень':v.name;
 const place=f.stage===4?'Часовая башня　/　'+(f.foe===5?'Механизм':'Колокольня'):v.home+'　/　'+v.stage;
 const move=shadow?'Отражение':relay?'Парный караул':v.skill;
 const info=shadow?'У тени твои приёмы и полная шкала ярости.':relay?
  'Два соперника по 60 здоровья. Между ними твоё здоровье не восстановится.':v.hint;
 return '<div class="ascent'+(rising?' rising':'')+'" style="--step:'+t.leg+';--tone:'+(shadow?'#c498ff':v.color)+'">'+
  '<div class="opp'+(shadow?' shadeFace':relay?' duo':'')+'">'+face(f.foe)+(relay?face(f.partner):'')+'</div>'+
  '<div class="climb">'+stack(t,t.leg)+'<div class="player-flag">'+face(t.hero)+'<b>P1</b></div></div>'+
  '<div class="next-floor"><div class="eyebrow">'+s.name+'　/　Этаж '+badge(t.leg+1)+' из '+badge(t.floors.length)+'</div>'+
  '<div class="marks" aria-hidden="true">'+t.floors.map((_,i)=>'<b class="'+(i<t.leg?'cleared':i===t.leg?'now':'')+'"></b>').join('')+'</div>'+
  '<p class="against">'+cast[t.hero].name+' <i>VS</i></p><h1>'+names+'</h1>'+
  '<div class="place">'+place+'</div><div class="threat"><h2>'+move+'</h2><p>'+info+'</p></div>'+
  '<button class="action">В бой</button></div></div>'
}
export function padNames(type){
 return {touch:['Рука','Нога','Блок','Сила'],pad:['X','A','LB','Y'],first:['A','S','D','W'],second:['1','2','3','4']}[type]
}
export function sequence(seq,buttons){
 return Array.from(seq,k=>buttons[k==='P'?0:1]).join(' › ')
}
export function moveList(id,type){
 const v=cast[id],[p,k,b,s]=padNames(type);
 const down=type==='second'?'K':'↓',up=type==='second'?'I':'↑';
 const row=([name,keys])=>'<div class="move-line"><span>'+name+'</span><b>'+keys+'</b></div>';
 const list=(title,items)=>'<section><h2>'+title+'</h2>'+items.map(row).join('')+'</section>';
 const power=list('Особые приёмы',[
  [v.skill,s],[v.second,down+' + '+s],['Велосипед','Вперёд + '+s],['Сокол',up+' + '+s],['Пробой','Назад + '+s]
 ]);
 const chains=list('Комбо',v.chains.map(c=>[c.title,sequence(c.keys,[p,k])]));
 const basics=list('Удары',[
  ['Апперкот / подсечка',down+' + '+p+' / '+k],['Локоть / вертушка','Назад + '+p+' / '+k],
  ['Удар в прыжке',up+' + '+p+' / '+k],['Низкий блок',down+' + '+b]
 ]);
 return '<div class="moves-grid" style="--tone:'+v.color+'"><div>'+power+'<p class="usage"><em>'+v.second+'</em> · '+v.secondHint+'</p>'+
 '<p class="usage">«Вперёд» всегда к сопернику. «Сокол» можно запустить кнопкой «'+s+'» и в прыжке. «Пробой» ломает блок вблизи.</p></div><div>'+chains+basics+'</div></div>'
}
export function bookView(){
 return '<div class="move-book"><h1>Приёмы и комбо</h1><div class="tabs">'+cast.map((v,i)=>
  '<button class="tab" data-id="'+i+'">'+face(i)+'<span>'+v.name+'</span></button>').join('')+
  '</div><div class="commands"></div><button class="action">Назад</button></div>'
}
