import {cast} from './combat.js';
import {padNames} from './book.js';

const board=document.querySelector('#coach'),tools=document.querySelector('#practiceTools');
const hint=board.querySelector('p'),dial=board.querySelector('.beat'),stats=board.querySelector('output');
// На узком экране выводим тот же счётчик в свободное поле над стиком.
const tracker=board.querySelector('.tracker'),portrait=matchMedia('(max-aspect-ratio:1/1)');
function alignTracker(){
 if(portrait.matches)tools.after(tracker);
 else hint.before(tracker)
}
portrait.addEventListener('change',alignTracker);alignTracker();
let last='',progress=-1;
export function bindPractice(change){
 for(const btn of tools.children)btn.onclick=()=>change(+btn.dataset.step)
}
export function hidePractice(){
 board.hidden=tools.hidden=true;last=''
}
export function showPractice(t,scheme){
 board.hidden=tools.hidden=false;
 const {row,hero,index,done,step,duel}=t;
 const signature=[hero,index,done,step,scheme].join('/');
 if(last!==signature){
  last=signature;
  const names=padNames(scheme);
  board.querySelector('h2').textContent=row.name;
  board.querySelector('.count').textContent=cast[hero].name+'　/　'+String(index+1).padStart(2,'0')+' из 12';
  tracker.querySelector('.marks').innerHTML=t.list.map((_,i)=>'<b class="'+(done&(1<<i)?'cleared':'')+(i===index?' now':'')+'"></b>').join('');
  board.querySelector('.recipe').innerHTML=row.steps.map((keys,i)=>{
   const cmd=keys.split('+').map(k=>names['PKBS'.indexOf(k)]||k).join(' + ');
   return '<span class="'+(i<step?'met':i===step?'due':'')+'">'+cmd+'</span>'
  }).join('<i>›</i>');
  const labels=scheme==='first'?['Q','R','E']:scheme==='pad'?['L3','','R3']:['','',''];
  Array.from(tools.children).forEach((b,i)=>b.firstChild.textContent=labels[i]);
  dial.hidden=!row.reaction;
  progress=-1
 }
 const state=t.won?'won':t.reset?'retry':!index&&duel.time>=t.contact-16?'ready':'';
 if(board.dataset.state!==state){board.dataset.state=state;tools.dataset.state=state}
 if(hint.textContent!==t.hint)hint.textContent=t.hint;
 const value='Урон '+t.damage+'　Серия ×'+t.combo;
 if(value!==stats.textContent)stats.textContent=value;
 if(row.reaction&&progress!==duel.time){
  progress=duel.time;
  dial.firstChild.style.transform='scaleX('+Math.min(1,progress/t.contact)+')'
 }
}
