import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Duel,cast,P,K,B,S,L,R,U,D} from '../src/combat.js';

function setup(id=0,side=0,distance=170){
 const events=[],rival=(id+1)%4;
 const m=new Duel(...(side?[rival,id]:[id,rival]),e=>events.push(e));
 m.skip();m.f[0].x=640-distance/2;m.f[1].x=640+distance/2;
 const step=(key=0,n=1,other=0)=>{while(n-->0)side?m.tick(other,key):m.tick(key,other)};
 return {m,events,step,a:m.f[side],b:m.f[1-side],front:side?L:R,back:side?R:L}
}
for(const [id,v] of cast.entries())for(const side of [0,1]){
 const where=v.name+(side?' справа':' слева');
 test(where+' · серия ногами проходит вперёд, наносит пять ударов и приземляется',()=>{
  const {a,b,step,front,events}=setup(id,side,320);const start=a.x;
  step(front|S);assert.equal(a.move.type,'pedal');step(0,18);
  assert.ok(a.y>0);assert.ok(Math.abs(a.x-start)>50);
  step(0,102);assert.equal(a.y,0);assert.equal(a.move,null);
  assert.equal(events.filter(e=>e.type==='hit').length,5);assert.equal(a.best,5);
  assert.ok(b.hp>=70&&b.hp<90);assert.ok(a.cool>0);
 });
 test(where+' · длинный удар ногой с земли и из прыжка',()=>{
  for(const jump of [0,1]){
   const {a,b,step,front,events}=setup(id,side,600);
   if(jump)step(U|front,10);
   step(jump?S:U|S);assert.equal(a.move.type,'eagle');
   step(0,96);assert.ok(b.hp<100);assert.equal(a.y,0);
   assert.equal(events.filter(e=>e.type==='hit').length,1);
  }
 });
 test(where+' · короткие и длинные связки, медленный и быстрый ввод',()=>{
  assert.equal(v.chains.length,3);assert.equal(new Set(v.chains.map(c=>c.keys)).size,3);
  for(const {keys,title} of v.chains)for(const hold of [5,19]){
   const {a,step,events}=setup(id,side,182);
   for(const key of keys){step(key==='P'?P:K);step(0,hold)}
   step(0,78);
   const names=events.filter(e=>e.type==='chain').map(e=>e.title);
   assert.deepEqual(names,[title],keys+' шаг '+hold);
   assert.ok(a.best>=keys.length);assert.ok(a.rage>=68)
  }
 });
 test(where+' · направление сохраняется при коротком нажатии во время стоп-кадра',()=>{
  const {m,a,step,front}=setup(id,side);
  m.stop=4;step(front|S);step(0,5);assert.equal(a.move.type,'pedal');
 });
 test(where+' · подсечка, апперкот, вертушка, локоть и пробивание защиты',()=>{
  for(const [key,kind] of [[D|P,'upper'],[D|K,'sweep'],['backK','spin'],['backP','elbow'],['backS','breaker']]){
   const {a,b,step,back}=setup(id,side);
   const breaker=kind==='breaker';
   step(typeof key==='string'?back|(kind==='spin'?K:breaker?S:P):key,1,breaker?B:0);
   assert.equal(a.move.type,kind);
   step(0,72,breaker?B:0);assert.ok(b.hp<100);
   if(breaker)assert.ok(b.hp<95)
  }
 });
 test(where+' · блок останавливает серию, ярость усиливает удар',()=>{
  const {step,a,b,front}=setup(id,side,160);
  step(front|S,1,B);step(0,90,B);assert.equal(a.combo,0);assert.ok(b.hp>=90);
  const run=rage=>{
   const {step,a,b}=setup(id,side,320);
   a.rage=rage;step(U|S);assert.equal(a.rage,0);step(0,95);return b.hp
  };
  assert.ok(run(100)<run(0));
 });
}
test('Четыре разные особые атаки вниз и сила',()=>{
 const kinds=['quake','cyclone','blink','flare'];
 for(let id=0;id<4;id++){
  const {a,b,step,events}=setup(id,0,id===0||id===2?470:175);
  step(D|S);assert.equal(a.move.type,kinds[id]);step(0,100);
  assert.ok(b.hp<100,kinds[id]);assert.equal(a.y,0);assert.equal(a.move,null);
  if(id===2)assert.ok(a.x>b.x&&a.face===-1);
  if(id===1||id===3)assert.ok(events.filter(e=>e.type==='hit').length>=2)
 }
});
test('Промах и блок сбрасывают ввод связки. Заблокированный удар не даёт бонуса',()=>{
 const {a,b,step,events}=setup();step(P);step(0,27);assert.equal(a.seq,'P');
 b.x=1140;step(P);step(0,29);assert.equal(a.seq,'');
 b.x=a.x+180;step(K,1,B);step(0,36,B);assert.ok(!events.some(e=>e.type==='chain'))
});
test('Команды не висят после раунда. Одно удержание не повторяет суперприём',()=>{
 const {a,b,m,step,events}=setup();
 step(S|R,180);assert.equal(events.filter(e=>e.type==='special').length,1);
 b.hp=0;m.over();step(P,190);m.skip();step(0,1);assert.equal(m.f[0].move,null);assert.equal(m.f[0].combo,0);
});
test('В углу рывок за спину не переносит за границу арены',()=>{
 for(const side of [0,1]){
  const {a,b,step}=setup(2,side);b.x=side?105:1175;
  step(S|D);step(0,70);
  assert.ok(a.x>=105&&a.x<=1175&&b.x>=105&&b.x<=1175);assert.ok(b.hp<100);
 }
});
