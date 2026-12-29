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
   if(ev==='start')duels[i]=new Duel(p.a,p.b,()=>{},null,p.stage,p.entries,p.victories);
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

test('Выбор сцены переживает остановку сети. Второе нажатие не меняет номер первого',()=>{
 const link=new Link(null,()=>{}),conn=new EventEmitter(),packet=[]
 conn.open=true;conn.send=p=>packet.push(p);conn.close=()=>{}
 try{
  link.attach(conn);link.start(1);link.window=1
  const first=128+256*64+8,second=128+256*37
  assert.equal(link.step(0),null)
  assert.equal(link.step(first),null)
  assert.equal(link.step(second),null)
  assert.equal(link.pending,first)
  conn.emit('data',['keys',1,0,0])
  assert.deepEqual(link.step(0),[0,0])
  // Номер за пределами списка, подмена без Силы и дробный код игнорируются.
  for(const wrong of [128+256*66,256,first+.5,-1]){
   conn.emit('data',['keys',1,1,wrong]);assert.equal(link.other.size,0)
  }
  conn.emit('data',['keys',1,1,second])
  assert.deepEqual(link.step(0),[first,second])
  assert.equal(packet.at(-1)[3],first)
 }finally{link.close()}
})
test('Отправитель и гость видят приём, выбранный победителем, даже при разных сохранениях',async()=>{
 const {library,handFor,packFinish}=await import('../src/finishers.js')
 for(const side of [0,1]){
  const links=[new Link(null,()=>{}),new Link('test',()=>{})],wires=[new EventEmitter(),new EventEmitter()]
  try{
   const games=links.map((link,i)=>{
    const conn=wires[i]
    conn.open=true;conn.close=()=>{};conn.send=p=>wires[1-i].emit('data',p)
    link.attach(conn);link.start(1)
    const m=new Duel(0,3,()=>{},null,3);m.wins[side]=1;m.f[1-side].hp=0;m.over()
    return m
   })
   const options=games.map((_,i)=>handFor(side?3:0,3,{},()=>i?.82:.06))
   assert.notEqual(options[0][2],options[1][2])
   for(let t=0;t<40;t++)for(const [i,m] of games.entries()){
    const pair=links[i].step(t===3?packFinish(128|4,options[i]):0)
    if(pair)m.tick(...pair)
   }
   for(const m of games){
    assert.equal(m.phase,'fatal')
    assert.equal(m.ending,options[side][2])
    assert.equal(m.ending,library[m.ending.number-1])
   }
  }finally{links.forEach(link=>link.close())}
 }
})

test('Ведущий выбирает выходы и победы на обоих устройствах, в том числе при реванше',()=>{
 const calls=[],draws=[[1,5],[2,7]],wins=[[4,1],[5,0]]
 const links=[new Link(null,(ev,p)=>{if(ev==='start')calls.push(p)},()=>draws.shift(),()=>wins.shift()),new Link('x',(ev,p)=>{if(ev==='start')calls.push(p)})]
 const wires=[new EventEmitter(),new EventEmitter()]
 try{
  wires.forEach((w,i)=>{
   w.open=true;w.dispose=w.close=()=>{};w.send=p=>wires[1-i].emit('data',p)
   links[i].attach(w)
  })
  links[0].host(1,2);links[1].pick(3)
  assert.equal(links[1].round,1)
  for(const bad of [[1,-1],[5,8],{},[1],['2',0],null])wires[1].emit('data',['start',2,bad])
  for(const bad of [[2,6],[0,-1],[1,'2'],[0,0,1],null])wires[1].emit('data',['start',2,[1,1],bad])
  assert.equal(links[1].round,1)
  links[0].rematch();links[1].rematch()
  assert.equal(links[1].round,2)
  assert.deepEqual(calls.map(p=>p.entries),[[1,5],[1,5],[2,7],[2,7]])
  assert.deepEqual(calls.map(p=>p.victories),[[4,1],[4,1],[5,0],[5,0]])
 }finally{links.forEach(l=>l.close())}
})
