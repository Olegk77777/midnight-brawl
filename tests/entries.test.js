import test from 'node:test'
import assert from 'node:assert/strict'
import {Duel,fighters} from '../src/combat.js'
import {openings,walks,arrivals,noteArrival,validArrivals} from '../src/entries.js'
import {cues} from '../src/cues.js'

test('У четвёрки по восемь выходов, у стражей по четыре. Реплики помещаются в кадр',()=>{
 assert.deepEqual(walks.map(s=>s.length),[8,8,8,8,4,4])
 for(const k of ['key','name','number'])assert.equal(new Set(openings.map(f=>f[k])).size,40)
 for(const [n,f] of openings.entries()){
  assert.equal(f.number,n+1)
  assert.equal(walks[f.owner][f.index],f)
  assert.equal(f.end,156)
  assert.ok(f.quote&&cues[f.voice],f.name)
  const speed=f.owner>=4?Math.max(.76,cues[f.voice][1]/2.1):[.915,.99,1.035,.975][f.owner]
  assert.ok(f.at+cues[f.voice][1]/speed*60<=f.end,f.name)
  assert.ok(f.beats.length>=2)
  for(const [tick,fx,level,rate] of f.beats){
   assert.ok(Number.isInteger(tick)&&tick>=1&&tick<f.end&&cues[fx],f.name)
   assert.ok(level>0&&level<=1&&rate>=.45&&rate<=2)
  }
 }
})
test('Круги без повторов, в том числе на границе и в поединке с тенью',()=>{
 for(const [i,list] of walks.entries()){
  const history={},seen=new Set()
  let prev=-1
  for(let r=0;r<list.length*12;r++){
   const ids=[i,i],pair=arrivals(ids,history,()=>r%2?.11:.99)
   assert.ok(validArrivals(pair,ids))
   assert.notEqual(pair[0],pair[1])
   for(const id of pair){
    assert.notEqual(id,prev)
    assert.ok(!seen.has(id));seen.add(id)
    if(seen.size===list.length)seen.clear()
    noteArrival(history,list[id]);prev=id
   }
  }
 }
})
test('Выбор не списывает пропущенный выход и защищён от испорченных сохранений и пакетов',()=>{
 const saved={0:'123',2:[null,'nan',15,-4,3,3]},ids=[0,2]
 const copy=structuredClone(saved)
 const pair=arrivals(ids,saved,()=>0)
 assert.deepEqual(saved,copy)
 assert.ok(validArrivals(pair,ids))
 for(const invalid of [null,[],[0,,],[0,8],[8,0],[0,-1],[2,3.5],['1',2],{length:2},[1,2,3]]){
  assert.equal(validArrivals(invalid,ids),false)
 }
 assert.equal(validArrivals([0,4],[0,5]),false)
 const log=[]
 const m=new Duel(...ids,e=>log.push(e),null,0,pair)
 for(let n=0;n<7;n++)m.tick()
 m.skip()
 for(let n=0;n<312;n++)m.tick()
 assert.deepEqual(log.filter(e=>e.type==='enter').map(e=>e.i),[0])
 assert.ok(log.every(e=>e.type!=='entrySound'&&e.type!=='entryVoice'||e.i===0))
})
test('Синхрон звука с движением и неизменное время боя у обеих сторон, включая стражей',()=>{
 for(const f of openings){
  const events=[]
  const m=new Duel(f.owner,f.owner,e=>events.push([m.clock,e]),null,0,[f.index,f.index])
  assert.equal(m.entries[0],f)
  for(let n=0;n<407;n++)m.tick()
  assert.equal(m.phase,'round');m.tick();assert.equal(m.phase,'live')
  assert.equal(m.frames,3600)
  for(const i of [0,1]){
   const ticks=type=>events.filter(([,e])=>e.type===type&&e.i===i).map(([t])=>t-159*i)
   assert.deepEqual(ticks('enter'),[1])
   assert.deepEqual(ticks('entrySound'),f.beats.map(b=>b[0]))
   assert.deepEqual(ticks('entryVoice'),[f.at])
   assert.equal(m.f[i].hp,100)
   assert.equal(m.f[i].id,f.owner)
   assert.ok(fighters[f.owner].name)
  }
 }
})

test('У героев и Тени есть постановки для каждой сцены и по три короткие смены на этажах',async()=>{
 const {direction,relays}=await import('../src/opening.js')
 for(const f of openings)assert.equal(typeof direction[f.key],'function',f.name)
 for(let i=0;i<4;i++){
  assert.equal(relays[i].length,3)
  let events=[]
  const m=new Duel((i+1)%4,(i+2)%4,e=>events.push([e.type,m.time]),{kind:'relay',stage:4,partner:i})
  m.skip();m.f[0].hp=72;m.f[1].hp=0;m.over()
  for(let n=0;n<80;n++)m.tick()
  assert.deepEqual(events.filter(([kind])=>kind==='arrive'||kind==='touchdown'),[['arrive',35],['touchdown',62]])
  assert.equal(m.phase,'live')
  assert.equal(m.f[1].id,i)
  assert.deepEqual(m.f.map(a=>a.hp),[72,60])
 }
})
