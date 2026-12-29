import test from 'node:test'
import assert from 'node:assert/strict'
import {Duel,R,L,D,K,U,P,S,B} from '../src/combat.js'
import {Scenery,Detail} from '../src/scenery.js'
import {cues} from '../src/cues.js'

function setup(stage=0,x=354,y=926,a=0,b=1){
 const sounds=[],scene=new Scenery(stage,(...args)=>sounds.push(args))
 const m=new Duel(a,b,e=>scene.event(m,e),null,stage)
 m.skip()
 m.f[0].x=x;m.f[1].x=y
 const run=(n,l=0,r=0)=>{for(let j=0;j<n;j++){m.tick(l,r);scene.tick(m)}}
 return {scene,m,run,sounds}
}

for(let stage=0;stage<5;stage++){
 test('Арена '+stage+' · таран у края, отклик только с нужной стороны, восстановление в новом раунде',()=>{
  const {scene,m,run,sounds}=setup(stage,834,1019)
  run(23,S)
  const [left,right]=scene.objects
  assert.equal(left.hits,0)
  assert.equal(right.hits,1)
  assert.equal(right.broken,[0,1,3].includes(stage))
  assert.ok(scene.strike && scene.strike.x>900)
  assert.ok(sounds.some(([key,vol,rate,pan])=>cues[key]&&pan>0&&vol>0&&rate>0))
  run(42)
  assert.equal(right.hits,1,'пауза при попадании не повторяет разрушение')
  m.next()
  assert.ok(scene.objects.every(o=>!o.broken&&!o.hits))
  assert.equal(scene.strike,null)
  assert.equal(scene.rings.length,0)
 })
}
test('При блоке нет разрушения за спиной, удар в центре не разбивает оба края',()=>{
 const shield=setup(0,836,1028);shield.run(17,K,B)
 assert.ok(shield.m.eventsLog.includes('block'))
 assert.ok(shield.scene.objects.every(o=>!o.broken))
 const center=setup(0,499,705);center.run(17,K)
 assert.ok(center.scene.strike)
 assert.ok(center.scene.objects.every(o=>!o.hits))
})
test('Волна пересекает край под прыгнувшим соперником, лёд реагирует один раз',()=>{
 const {scene,run,m}=setup(1,722,1110,3)
 run(10,S);run(31,0,U)
 assert.equal(m.f[1].hp,100)
 assert.deepEqual(scene.objects.map(o=>o.hits),[0,1])
 run(64)
 assert.equal(scene.objects[1].hits,1)
})
test('Слева также можно сбить декорацию. Простая ходьба ничего не ломает',()=>{
 const {scene,run,m}=setup(3,188,394,1,0)
 run(20)
 assert.equal(scene.objects[0].hits,0)
 run(25,0,S)
 assert.equal(scene.objects[0].broken,true)
 assert.ok(m.f[0].hp<100)
 const pass=setup(0)
 pass.run(65,L,R)
 assert.ok(pass.scene.objects.every(o=>!o.hits))
})
test('Приземление в центре оставляет расходящийся след и не запускает сильный удар',()=>{
 const {scene,run,m}=setup(1,430,820)
 run(45,U)
 assert.ok(m.eventsLog.includes('land'))
 assert.ok(scene.rings.some(o=>Math.abs(o.x-430)<1))
 assert.equal(scene.strike,null)
 run(95)
 assert.deepEqual(scene.rings,[])
})
test('Разрядник снова готов через несколько секунд, колокол звонит повторно',()=>{
 for(const n of [2,4]){
  const {scene,run,m}=setup(n,834,1019)
  run(26,S);run(284)
  assert.equal(scene.objects[1].hits,1)
  m.f[0].x=834;m.f[1].x=1019
  run(26,S)
  assert.equal(scene.objects[1].hits,2)
 }
})
test('Зрительные эффекты не меняют ни одного шага дуэли и имеют предел по числу следов',()=>{
 const {m,scene,run}=setup(2)
 const plain=new Duel(0,1,undefined,null,2);plain.skip()
 const keys=[R,L,R|U,0,K,P,D|K,D|P,S,R|S,U|K,B,0,L|P]
 for(let i=0;i<3300;i++){
  const a=keys[(i/11|0)%keys.length],b=keys[(i/17+4|0)%keys.length]
  run(1,a,b);plain.tick(a,b)
  assert.ok(scene.rings.length<=8)
  if(i%41===0)assert.deepEqual(m.f,plain.f)
 }
 assert.deepEqual(m.eventsLog,plain.eventsLog)
 assert.deepEqual(m.wins,plain.wins)
})
test('Автоматическая экономия реагирует на длительные просадки, игнорирует разовый рывок и паузу',()=>{
 const detail=new Detail()
 for(const dt of [16,16,500,66,16,16])detail.sample(dt)
 assert.equal(detail.lite,false)
 for(let i=0;i<65;i++)detail.sample(33)
 assert.equal(detail.lite,true)
 for(let i=0;i<90;i++)detail.sample(16.7)
 assert.equal(detail.lite,true)
 for(let i=0;i<360;i++)detail.sample(16.7)
 assert.equal(detail.lite,false)
 detail.set('lite')
 for(let i=0;i<500;i++)detail.sample(16)
 assert.equal(detail.lite,true)
 detail.set('full')
 for(let i=0;i<100;i++)detail.sample(33)
 assert.equal(detail.lite,false)
})

test('На удар по земле и мороз отвечают разные следы, через несколько секунд пол чист',()=>{
 const cold=setup(1,354,926,1,3)
 cold.run(60,S)
 assert.ok(cold.scene.marks.some(p=>p.kind==='frost'&&Math.abs(p.x-926)<4))
 const ground=setup(2)
 ground.run(60,D|S)
 assert.ok(ground.scene.marks.some(p=>p.kind==='quake'))
 for(const fight of [ground,cold]){
  fight.run(220)
  assert.deepEqual(fight.scene.marks,[])
 }
})
test('Промах в прыжке над колоколом и проход под ним не дают ложного звона',()=>{
 const {scene,m,run}=setup(4,834,1029,3,1)
 run(4,S);run(33,0,U)
 assert.equal(m.f[1].hp,100)
 assert.equal(scene.objects[1].hits,0)
 scene.touch(52,1065,357,1,40)
 assert.equal(scene.objects[1].hits,0)
 scene.touch(54,1065,152,1,40)
 assert.equal(scene.objects[1].hits,1)
})
test('Пропущенные кадры отрисовки не дублируют разбитый реквизит, ничья восстанавливает его',()=>{
 const {scene,m,run}=setup(3,834,1019)
 run(30,S)
 assert.ok(scene.objects[1].broken)
 m.f[1].hp=m.f[0].hp;m.frames=0;m.over()
 run(160)
 assert.equal(m.round,1)
 assert.equal(m.phase,'round')
 assert.equal(scene.objects[1].broken,false)
})
