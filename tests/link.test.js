import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {Link,invite} from '../src/link.js'
import {Duel,bot} from '../src/combat.js'

const location=globalThis.location={href:'https://game.local/',hash:''};
test('Обычная ссылка, приглашение и неполный код',()=>{
 const host=new Link(null,()=>{});
 assert.equal(invite(),null);
 location.hash=host.url.slice(host.url.indexOf('#'));
 assert.equal(invite(),host.code);
 for(const v of ['#duel=',location.hash+'x','#duel=<img>','#other']){location.hash=v;assert.equal(invite(),null)}
})
for(const rtt of [60,150,250,430]){
 test('Дуэль и реванш с сетевой задержкой '+rtt+' мс',()=>{
  // Имитируем упорядоченные каналы и неравномерную доставку с обеих сторон.
  let frame=0,seed=15;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const events=[[],[]],duels=[null,null],snapshot=[[],[]],queues=[[],[]];
  const receive=i=>(ev,p)=>{
   events[i].push(ev);
   if(ev==='start')duels[i]=new Duel(p.a,p.b);
  };
  const host=new Link(null,receive(0)),guest=new Link(host.code,receive(1));
  const link=[host,guest],socket=[new EventEmitter(),new EventEmitter()];
  for(const [i,s] of socket.entries()){
   s.send=packet=>{
    const q=queues[1-i];
    const lag=Math.ceil(rtt*.03+rnd()*3);
    q.push([packet,Math.max(frame+lag,q.at(-1)?.[1]||0)]);
   };
   s.open=true;s.close=()=>{s.open=false};
   link[i].attach(s);link[i].rtt=rtt;
  }
  const advance=()=>{
   frame++;
   for(const [i,q] of queues.entries())while(q.length&&q[0][1]<=frame)socket[i].emit('data',q.shift()[0])
  };
  try{
   host.host(1,3);while(!events[1].length&&frame<50)advance();
   assert.equal(events[1][0],'choose');
   guest.pick(3);
   for(;frame<22000;advance()){
    for(let i=0;i<2;i++){
     const m=duels[i];if(!m||m.phase==='done')continue;
     const pair=link[i].step(bot(m,i,2,rnd));if(!pair)continue;
     m.tick(...pair);
     if(m.clock%60===0)snapshot[i].push(m.f.map(f=>[f.x,f.y,f.hp,f.rage,f.move?.type,m.time,m.phase,m.frames]));
    }
    if(duels.every(m=>m?.phase==='done'))break;
   }
   assert.ok(duels.every(m=>m?.phase==='done'));
   assert.ok(duels[0].clock/frame>.92,'слишком много пропущенных кадров');
   assert.deepEqual(snapshot[0],snapshot[1]);
   assert.deepEqual(duels[0].wins,duels[1].wins);
   guest.rematch();for(let t=0;t<35;t++)advance();
   assert.equal(host.round,1);host.rematch();for(let t=0;t<35;t++)advance();
   assert.equal(host.round,2);assert.equal(guest.round,2);
   socket[1].emit('data',['keys',1,0,140]);socket[1].emit('data',['keys',2,200,140]);
   assert.equal(guest.other.size,0);
  }finally{host.close();guest.close()}
 })
}
