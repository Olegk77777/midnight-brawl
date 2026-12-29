// Сервер PeerJS только знакомит два браузера. В бою передаём кнопки с номером тика.
// Никогда не запускаем сеть до явного выбора игроком режима по ссылке.
import {pickVictories,validVictories} from './victories.js';
import {arrivals,validArrivals} from './entries.js';
import {library as finishers} from './finishers.js';
let loading;
function library(){
 if(window.Peer)return Promise.resolve();
 return loading??=new Promise((ok,bad)=>{
  const tag=document.createElement('script');tag.src='assets/vendor/peerjs.min.js';
  tag.onload=ok;tag.onerror=()=>{loading=null;bad(Error('Не удалось загрузить модуль связи'))};
  document.head.append(tag)
 })
}
export function invite(){
 const hash=location.hash.slice(1);
 return /^duel=[0-9a-f]{24}$/.test(hash)?hash.slice(5):null
}
const valid=id=>Number.isInteger(id)&&id>=0&&id<4;
export class Link{
 constructor(token,change,draw=arrivals,wins=pickVictories){
  this.wins=wins;
  this.draw=draw;
  this.guest=!!token;this.change=change;this.closed=false;this.choices=[null,null];this.round=0;
  this.code=token||Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
  this.url=location.href.split('#')[0]+'#duel='+this.code;
 }
 async open(){
  try{
   await library();if(this.closed)return;
   const id='mid27v5-'+this.code;
   const p=this.peer=new Peer(this.guest?undefined:id,{secure:true,debug:0});
   this.timeout=setTimeout(()=>this.fail('Нет ответа от сервера связи.'),16000);
   p.on('error',e=>{
    if(this.conn?.open&&['network','server-error','socket-closed'].includes(e.type))return;
    this.fail(e.type==='peer-unavailable'?'Приглашение уже закрыто. Попроси новую ссылку.':'Не удалось установить связь. Попробуйте другую сеть.')
   });
   p.on('open',()=>{
    if(this.closed)return;
    clearTimeout(this.timeout);
    if(this.guest)this.attach(p.connect(id,{reliable:true,serialization:'json',metadata:{game:1}}));
    else this.change('ready',this.url)
   });
   p.on('connection',conn=>{
    if(this.conn||this.guest||conn.metadata?.game!==1){conn.close();return}
    this.attach(conn)
   })
  }catch{this.fail('Не удалось запустить сетевую дуэль.')}
 }
 attach(conn){
  this.conn=conn;
  this.timeout=setTimeout(()=>this.fail('Не удалось соединить устройства.'),24000);
  conn.on('open',()=>{
   if(this.closed)return;
   clearTimeout(this.timeout);this.seen=performance.now();
   this.timer=setInterval(()=>{
    if(performance.now()-this.seen>12000)this.fail('Связь прервалась.');
    else this.send(['ping',Date.now()])
   },2000);
   this.change('connected');this.send(['ping',Date.now()])
  });
  conn.on('error',()=>this.fail('Ошибка соединения.'));
  conn.on('close',()=>this.fail('Друг вышел из дуэли.'));
  conn.on('data',pkt=>{
   if(this.closed||!Array.isArray(pkt))return;
   this.seen=performance.now();
   const [op,a,b,d]=pkt;
   if(op==='ping')this.send(['pong',a]);
   if(op==='pong'&&Number.isFinite(a))this.rtt=Math.max(0,Date.now()-a);
   if(op==='host'&&this.guest&&valid(a)&&valid(b)&&this.choices[0]===null){
    this.choices=[a,null];this.stage=b;this.change('choose',a)
   }
   if(op==='guest'&&!this.guest&&valid(a)&&valid(this.choices[0])&&a!==this.choices[0]&&this.choices[1]===null){
    this.choices[1]=a;this.begin()
   }
   if(op==='start'&&this.guest&&a===this.round+1&&this.choices.every(valid)&&
      validArrivals(b,this.choices)&&validVictories(d,this.choices))this.start(a,b,d);
   if(op==='keys'&&a===this.round&&this.other&&Number.isInteger(b)&&b>=this.cursor&&b<this.cursor+120&&Number.isInteger(d)&&d>=0&&d<256*(finishers.length+1)&&(d<256||(d&128)))this.other.set(b,d);
   if(op==='again'&&this.round>0&&a===this.round){this.away=true;this.restart()}
   if(op==='quit')this.fail('Друг вышел из дуэли.')
  })
 }
 host(id,stage){this.stage=stage;this.choices[0]=id;this.send(['host',id,stage])}
 pick(id){this.choices[1]=id;this.send(['guest',id])}
 // Ведущий заранее выбирает оба комплекта. Чтение локальных звёзд
 // на стороне гостя не должно менять ни последнюю реплику, ни длину боя.
 begin(){
  const pair=this.draw(this.choices),wins=this.wins(this.choices);
  this.send(['start',this.round+1,pair,wins]);this.start(this.round+1,pair,wins)
 }
 start(round,entries=[0,0],victories=[0,0]){
  this.round=round;this.cursor=0;this.sent=0;this.mine=new Map();this.other=new Map();this.again=this.away=false;
  this.window=Math.max(5,Math.min(22,Math.ceil((this.rtt||95)*.03)+4));this.pending=0;
  this.change('start',{a:this.choices[0],b:this.choices[1],stage:this.stage,entries,victories})
 }
 step(keys){
  if(!this.conn?.open)return null;
  // В очереди обоих игроков одинаковые по порядку кадры, включая паузы сети.
  if(this.sent-this.cursor<this.window){
   // При паузе доставки сохраняем первое подтверждение целиком. Номера сцен нельзя склеивать побитово.
   keys=this.pending>255?this.pending:keys>255?keys:keys|this.pending;this.pending=0;
   this.send(['keys',this.round,this.sent,keys]);this.mine.set(this.sent++,keys);
  }else if(this.pending<256){
   if(keys>255)this.pending=keys;
   else this.pending|=keys&(keys&176?255:252)
  }
  if(!this.other.has(this.cursor)||!this.mine.has(this.cursor))return null;
  const pair=[this.mine.get(this.cursor),this.other.get(this.cursor)];
  this.mine.delete(this.cursor);this.other.delete(this.cursor++);
  return this.guest?pair.reverse():pair
 }
 rematch(){this.again=true;this.send(['again',this.round]);this.restart()}
 restart(){if(this.again&&this.away&&!this.guest)this.begin()}
 send(packet){if(!this.closed&&this.conn?.open)try{this.conn.send(packet)}catch{this.fail('Связь прервалась.')}}
 fail(message){if(!this.closed){this.close();this.change('error',message)}}
 close(){
  if(this.closed)return;
  this.closed=true;clearInterval(this.timer);clearTimeout(this.timeout);
  this.conn?.close();this.peer?.destroy()
 }
}
