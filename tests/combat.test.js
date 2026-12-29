import test from 'node:test';
import assert from 'node:assert/strict';
import { Duel,cast,P,K,S,B,D,U,L,R,bot } from '../src/combat.js';
function play(i=0){
  const m=new Duel(i,(i+1)%4);
  m.skip();m.f[0].x=550;m.f[1].x=730;return m;
}
function frames(m,n,l=0,r=0){for(let i=0;i<n;i++)m.tick(l,r)}
test('Удар, блок, подсечка, приседание и прыжок',()=>{
 let m=play();frames(m,24,P);assert(m.f[1].hp<100);
 m=play();frames(m,24,P,B);assert.equal(m.f[1].hp,100);
 m=play();frames(m,28,D|K,B);assert(m.f[1].hp<100);
 m=play();frames(m,28,D|K,B|D);assert.equal(m.f[1].hp,100);
 m=play();frames(m,28,D|K,U);assert.equal(m.f[1].hp,100);
 m=play();frames(m,24,P,D);assert.equal(m.f[1].hp,100);
});
for(let id=0;id<4;id++){
 test('Фирменная связка и шкала — '+cast[id].name,()=>{
   let m=play(id),a=m.f[0];
   for(let key of cast[id].chain){frames(m,1,key==='P'?P:K);frames(m,24,R)}
   assert(a.best>=3);assert(a.rage>49);assert(m.eventsLog.includes('chain'));
   frames(m,55);a.rage=100;frames(m,1,S);assert.equal(a.rage,0);
 });
 test('Финальный удар — '+cast[id].name,()=>{
   let m=play(id);m.wins[0]=1;m.f[1].hp=1;frames(m,26,P);
   assert.equal(m.phase,'finish');frames(m,35,0,S);assert.equal(m.phase,'finish');
   frames(m,1,S);assert.equal(m.phase,'fatal');frames(m,380);
   assert.equal(m.phase,'done');assert.equal(m.winner,0);assert(m.didFatal);
 });
}
test('По времени возможны ничья и победа, без зависания',()=>{
 let m=play();m.frames=2;frames(m,3);assert.equal(m.winner,-1);
 frames(m,220);m.skip();m.frames=2;m.f[0].hp=40;frames(m,3);assert.equal(m.winner,1);
});
test('Все пары и стороны способны завершить поединок',()=>{
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
   const m=new Duel(i,j);
   for(let t=0;t<20000&&m.phase!=='done';t++){
    m.tick(bot(m,0,1),bot(m,1,1));
    for(let f of m.f){assert(f.hp>=0&&f.hp<=100);assert(f.rage>=0&&f.rage<=100);assert(Number.isFinite(f.x+f.y))}
   }
   assert.equal(m.phase,'done');assert.equal(m.wins[m.winner],2);
 }
});
