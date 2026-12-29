import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Duel,L,R,U,D,S,bot} from '../src/combat.js'
import {roster,arenas,library,handFor,remember,packFinish,findFinish} from '../src/finishers.js'
import {cues} from '../src/cues.js'

const step=(m,n,l=0,r=0)=>{for(let i=0;i<n;i++)m.tick(l,r)}
function duel(id,side,stage=3){
 const m=new Duel(side?0:id,side?id:1,()=>{},null,stage)
 m.wins[side]=1;m.f[1-side].hp=0;m.over()
 return m
}
test('65 отдельных постановок с уникальными именами и ключами',()=>{
 assert.deepEqual(roster.map(row=>row.length),[12,12,12,12,6,6])
 assert.equal(arenas.length,5)
 assert.equal(library.length,65)
 for(const field of ['key','name'])assert.equal(new Set(library.map(v=>v[field])).size,65)
 for(const f of library){
  assert.ok(f.impact>=60 && f.impact<=132)
  assert.ok(f.title>f.impact&&f.out>f.title&&f.end>f.out)
  if(f.voiceOut)assert.ok(f.end-f.out>=Math.ceil(cues[f.voiceOut][1]*60/.865)+5,f.name)
  else {
   assert.ok(f.remark?.length>5&&f.end-f.out>=105,f.name)
   assert.ok(f.sounds.some(([t])=>t===f.out),f.name)
  }
  for(const [t,key,rate] of f.sounds){
   assert.ok(t>0 && t<f.end && cues[key] && rate>=.4 && rate<3, f.key+' '+key)
  }
  if(f.voice)assert.ok(cues[f.voice])
 }
})
test('В колоде проходят все приёмы без повтора, включая стык двух кругов',()=>{
 for(let id=0;id<6;id++){
  const history={},pool=roster[id]
  let last=''
  for(let cycle=0;cycle<4;cycle++){
   const seen=new Set()
   for(let i=0;i<pool.length;i++){
    const hand=handFor(id,i%5,history,()=>.25)
    assert.equal(new Set(hand.map(v=>v.key)).size,5)
    assert.ok(!seen.has(hand[0].key))
    assert.notEqual(hand[0].key,last)
    seen.add(hand[0].key);last=hand[0].key
    remember(history,hand[0])
   }
   assert.equal(seen.size,pool.length)
  }
 }
})
test('Направления относятся к экрану. Вниз выбирает именно текущую арену',()=>{
 for(let i=0;i<5;i++)for(const side of [0,1]){
  const hand=handFor(2,i,{})
  for(const [j,dir] of [0,L,U,R,D].entries()){
   const m=duel(2,side,i)
   const keys=packFinish(S|dir,hand)
   assert.equal(packFinish(dir,hand),dir)
   step(m,22,side?0:keys,side?keys:0)
   assert.equal(m.ending,hand[j])
   if(dir===D)assert.equal(m.ending,arenas[i])
   assert.equal(m.phase,'fatal')
  }
 }
})
test('Вручную выбранная сцена уходит из случайного набора до следующего круга',()=>{
 const log={},first=handFor(1,3,log,()=>.2)[2]
 remember(log,first)
 for(let i=1;i<12;i++){
  const f=handFor(1,3,log)[0]
  assert.notEqual(first,f);remember(log,f)
 }
 assert.equal(log.used[1].length,12)
})
test('Сломанное локальное сохранение не мешает выбирать',()=>{
 for(const log of [null,{}, {seen:19,used:'oops',last:23},{used:{1:['x','y']}}]){
  assert.equal(handFor(1,0,log).length,5)
 }
})
test('Код другого бойца или чужой арены не участвует в выборе',()=>{
 assert.equal(findFinish(1,0,65),roster[1][0])
 assert.equal(findFinish(2,1,255),roster[2][0])
})
test('Каждый финал доходит до конца с одним главным ударом, обе стороны видят один исход',()=>{
 for(const f of library)for(const side of [0,1]){
  const id=f.owner??3,stage=f.stage??2
  const a=duel(id,side,stage),b=duel(id,side,stage)
  const key=packFinish(S,[f])
  for(const m of [a,b]){
   step(m,1,side?0:key,side?key:0)
   step(m,20)
   assert.equal(m.ending,f);assert.equal(m.phase,'fatal')
   step(m,f.impact-1);assert.ok(!m.eventsLog.includes('slam'))
   step(m,1);assert.equal(m.eventsLog.at(-1),'slam')
   step(m,f.end-f.impact-1)
   assert.equal(m.phase,'fatal');step(m,1)
   assert.equal(m.phase,'celebrate');step(m,m.celebration.end)
   assert.equal(m.phase,'done')
   assert.equal(m.eventsLog.filter(e=>e==='out').length,1)
   assert.equal(m.eventsLog.filter(e=>e==='slam').length,1)
  }
  assert.deepEqual(a.eventsLog,b.eventsLog)
 }
})
test('Смена направления после первого подтверждения не меняет выбор',()=>{
 const m=duel(3,0),hand=handFor(3,3,{})
 m.tick(packFinish(L|S,hand));m.tick();m.tick(packFinish(R|S,hand))
 step(m,25);assert.equal(m.ending,hand[1])
})
test('Страж и тень тоже меняют добивания. Игрок не может закончить бой вместо них',()=>{
 for(const id of [0,1,2,3,4,5]){
  const m=duel(id,1,4),hand=handFor(id,4,{})
  for(let t=0;t<105;t++)m.tick(packFinish(S|D,hand),packFinish(bot(m,1,1),hand))
  assert.equal(m.ending,hand[0])
 }
})
test('Короткие послесловия относятся к конкретному финалу',()=>{
 const lines=library.filter(f=>f.remark).map(f=>f.remark)
 assert.ok(lines.length>=25)
 assert.equal(new Set(lines).size,lines.length)
 for(const f of library)assert.ok(Boolean(f.remark)!==Boolean(f.voiceOut))
})
test('Без подтверждения за отведённое время остаётся обычная победа',()=>{
 const m=duel(1,0)
 step(m,255,L,0)
 assert.equal(m.phase,'ko');assert.equal(m.ending,null)
 step(m,45)
 assert.equal(m.phase,'celebrate');step(m,m.celebration.end)
 assert.equal(m.phase,'done');assert.equal(m.didFatal,false);assert.equal(m.winner,0)
})

test('Удержание Силы после удара ничего не выбирает, касание карточки срабатывает сразу',()=>{
 const m=duel(0,0)
 m.f[0].held=S
 step(m,10,S)
 assert.equal(m.ending,null)
 const hand=handFor(0,3,{})
 m.tick(packFinish(S|U,hand))
 assert.equal(m.ending,hand[2])
})
