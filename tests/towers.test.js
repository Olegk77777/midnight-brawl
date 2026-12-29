import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Duel,bot,fighters} from '../src/combat.js';
import {towers,newTour,restoreTour,winFloor,levelFor} from '../src/towers.js';

test('На трёх путях всегда есть все друзья и разные вершины',()=>{
 assert.deepEqual(towers.map(t=>t.height),[3,5,7]);assert.equal(fighters.length,6);
 for(let hero=0;hero<4;hero++)for(let i=0;i<3;i++){
  const t=newTour(hero,i,1,()=>.33);
  assert.equal(t.leg,0);assert.equal(t.hero,hero);assert.equal(t.floors.length,towers[i].height);
  const foes=t.floors.slice(0,3).map(f=>f.foe);
  assert.equal(new Set([...foes,hero]).size,4);
  assert.ok(t.floors.every(v=>v.stage>=0&&v.stage<=4&&fighters[v.foe]));
  if(i){assert.deepEqual(t.floors.slice(-2).map(v=>v.foe),[4,5]);assert.equal(t.floors.at(-1).stage,4)}
  if(i===2){assert.equal(t.floors[3].kind,'shadow');assert.equal(t.floors[3].foe,hero);assert.ok(t.floors[4].partner!==undefined)}
  let level=-1;
  for(let n=0;n<t.floors.length;n++){
   assert.ok(levelFor(t)>=level&&levelFor(t)<=2);level=levelFor(t);
   assert.equal(t.leg,n);
   const record=JSON.parse(JSON.stringify(t));assert.deepEqual(restoreTour(record),t);
   assert.equal(winFloor(t),n===t.floors.length-1)
  }
  assert.equal(restoreTour(t),null);
 }
});
test('Повреждённая закладка не заменяет игру и не создаёт посторонние бои',()=>{
 const good=newTour(2,2,0);
 for(const broken of [null,{},false,{...good,leg:-1},{...good,tower:9},{...good,hero:4},{...good,difficulty:6},{...good,floors:[]},{...good,order:[0,1,1]},{...good,order:[0,1,5]}])assert.equal(restoreTour(broken),null);
});
test('Парный караул меняется в одном раунде, здоровье игрока не восполняется',()=>{
 const t=newTour(0,2,0),f=t.floors[4],m=new Duel(0,f.foe,()=>{},f);m.skip();
 assert.equal(m.f[1].hp,60);
 m.f[0].hp=62;m.f[0].rage=27;m.f[1].hp=0;m.tick();
 assert.equal(m.phase,'relay');assert.equal(m.wins[0],0);
 for(let i=0;i<85;i++)m.tick();
 assert.equal(m.phase,'live');assert.equal(m.f[0].hp,62);assert.equal(m.f[0].rage,27);
 assert.equal(m.f[1].hp,60);assert.equal(m.f[1].id,f.partner);
 m.f[1].hp=0;m.tick();assert.equal(m.wins[0],1);assert.equal(m.phase,'ko');
 for(let i=0;i<168;i++)m.tick();
 assert.equal(m.f[1].hp,60);assert.equal(m.f[1].id,f.foe)
});
test('Все особые этажи проходимы, в том числе при смене соперника',()=>{
 let seed=2701;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(let hero=0;hero<4;hero++)for(const f of newTour(hero,2,1,rnd).floors.slice(3)){
  const m=new Duel(hero,f.foe,()=>{},f);
  for(let i=0;i<21000&&m.phase!=='done';i++){
   m.tick(bot(m,0,2,rnd),bot(m,1,1,rnd));
   for(const a of m.f)assert.ok(Number.isFinite(a.hp+a.y+a.x)&&a.hp>=0&&a.hp<=100);
  }
  assert.equal(m.phase,'done');assert.equal(m.wins[m.winner],2)
 }
});
