import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Duel,S} from '../src/combat.js'
import {cues} from '../src/cues.js'
import {victoryCues} from '../src/victorycues.js'
import {victories,podiums,pickVictories,markVictory,validVictories} from '../src/victories.js'
import {celebrations} from '../src/celebration.js'

const advance=(m,n)=>{for(let k=0;k<n;k++)m.tick()}
const data=file=>readFileSync(new URL('../assets/'+file,import.meta.url))

test('30 индивидуальных сцен с разными репликами, звуками и запасом до конца кадра',()=>{
 assert.deepEqual(podiums.map(g=>g.length),[6,6,6,6,3,3])
 for(const k of ['key','name','quote','number','voice'])assert.equal(new Set(victories.map(f=>f[k])).size,30)
 assert.equal(new Set(Object.values(celebrations)).size,30)
 assert.equal(victoryCues.length,30)
 let end=0
 for(const [i,f] of victories.entries()){
  assert.equal(f.number,i+1);assert.equal(f.voice,i)
  assert.equal(podiums[f.owner][f.index],f)
  assert.equal(typeof celebrations[f.key],'function',f.name)
  const [start,duration]=victoryCues[i]
  assert.ok(start>=end&&duration>1&&duration<4)
  end=start+duration
  assert.ok(f.at>0&&f.at+duration/f.rate*60+12<=f.end&&f.end<=245,f.quote)
  assert.ok(f.beats.length>=2)
  for(const [tick,key,level,rate] of f.beats){
   assert.ok(Number.isInteger(tick)&&tick>0&&tick<f.end&&cues[key]&&level>0&&level<=1&&rate>=.45&&rate<=2,f.name)
  }
 }
 assert.ok(data('victories.mp3').length>=end*112000/8)
})
test('Кадры галереи побед помещаются в лист 6 × 5',()=>{
 const sheet=data('victories.webp')
 assert.equal(sheet.toString('ascii',12,16),'VP8 ')
 assert.equal(sheet.readUInt16LE(26)&0x3fff,180*6)
 assert.equal(sheet.readUInt16LE(28)&0x3fff,104*5)
})
test('Очередь принадлежит победителю. Проигрыш, Тень и смена на этаже не расходуют запас',()=>{
 for(const [id,list] of podiums.entries()){
  const save={},other=(id+1)%4
  let prev=-1
  for(let cycle=0;cycle<11;cycle++){
   const seen=new Set()
   for(let j=0;j<list.length;j++){
    const old=structuredClone(save)
    const pair=pickVictories([id,other],save,()=>j%2?.99:0)
    assert.deepEqual(save,old)
    assert.ok(validVictories(pair,[id,other]))
    assert.notEqual(pair[0],prev)
    markVictory(save,list[pair[0]])
    prev=pair[0];seen.add(prev)
    assert.equal(save[other],undefined)
   }
   assert.equal(seen.size,list.length)
  }
 }
 const ids=[1,5]
 assert.ok(validVictories(pickVictories(ids,{1:[99,'1',0,0],5:'bad'}),ids))
 for(const bad of [[0,3],[6,1],null,{},['0',0],[0,-1],[0,1.1],[0],[0,0,0],[0,,]])assert.equal(validVictories(bad,ids),false)
})
test('Время и нокаут с фаталити или без него приводят к одной победе и одной реплике',()=>{
 for(const f of victories)for(const side of [0,1])for(const outcome of ['time','fatal','ko']){
  const log=[]
  const m=new Duel(side?2:f.owner,side?f.owner:2,e=>log.push([m.time,e]),null,1,[0,0],side?[0,f.index]:[f.index,0])
  m.skip();m.wins[side]=1;m.f[1-side].hp=outcome==='time'?47:0
  if(outcome==='time')m.frames=0
  m.over()
  if(outcome==='fatal')m.tick(side?0:S,side?S:0)
  for(let j=0;j<600&&m.phase!=='celebrate';j++)m.tick()
  assert.equal(m.phase,'celebrate');assert.equal(m.celebration,f)
  const final=m.ending
  assert.equal(m.didFatal,outcome==='fatal')
  advance(m,f.end-1);assert.equal(m.phase,'celebrate')
  const times=type=>log.filter(([,e])=>e.type===type&&e.i===side).map(([t])=>t)
  assert.deepEqual(times('victory'),[])
  assert.deepEqual(times('celebrate'),[0])
  assert.deepEqual(times('cheerVoice'),[f.at])
  assert.deepEqual(times('cheerSound'),f.beats.map(b=>b[0]))
  advance(m,5);assert.equal(m.phase,'done');assert.equal(m.ending,final)
  assert.equal(m.winner,side);assert.deepEqual(times('done'),[0])
 }
})
test('Между раундами и при ничьей длинной сцены нет, пропуск не меняет результат',()=>{
 const m=new Duel(3,3,()=>{},{kind:'shadow',stage:3,foe:3})
 m.skip();m.frames=0;m.over();advance(m,160)
 assert.equal(m.phase,'round');assert.equal(m.celebration,null)
 m.skip();m.f[0].hp=0;m.over();advance(m,160)
 assert.equal(m.phase,'round');assert.deepEqual(m.wins,[0,1])
 assert.equal(m.eventsLog.filter(e=>e==='victory').length,1)
 assert.ok(!m.eventsLog.includes('celebrate'))
 m.skip();m.frames=0;m.f[0].hp=5;m.over();advance(m,60)
 assert.equal(m.phase,'celebrate');assert.ok(m.f[1].shadow)
 m.skip();m.skip();advance(m,50)
 assert.equal(m.phase,'done');assert.deepEqual(m.wins,[0,2])
 assert.equal(m.eventsLog.filter(e=>e==='done').length,1)
})
test('В парном карауле говорит тот, кто закончил поединок',()=>{
 const m=new Duel(0,2,()=>{},{kind:'relay',partner:1,foe:2,stage:4},4,[0,0],[1,3,5])
 m.skip();m.wins[1]=1;m.f[1].hp=0;m.over();advance(m,80)
 m.frames=0;m.f[0].hp=19;m.over();advance(m,60)
 assert.equal(m.celebration,podiums[1][5])
})
