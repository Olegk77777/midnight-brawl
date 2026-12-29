import test from 'node:test';
import assert from 'node:assert/strict';
import {Training,lessons} from '../src/training.js';
import {cast,P,K,U,D,L,R,B,S} from '../src/combat.js';

for(const [id,v] of cast.entries())test(v.name+' · 12 упражнений выполняются настоящими командами',()=>{
 const list=lessons(id);
 assert.equal(list.length,12);
 const drill=new Training(id);
 for(let i=0;i<12;i++){
  drill.start(i);
  const moves=[[],...v.chains.map(chain=>Array.from(chain.keys,k=>k==='P'?P:K)),[S],[D|S],[R|S],[U|S],[L|S],[D|K],[],[S]];
  const cmds=moves[i];
  for(let t=1;t<=155&&!drill.won;t++){
   let keys=t%10===0?(cmds[t/10-1]||0):0;
   if(!i)keys=t===drill.contact+3?P:t>=drill.contact-3?B:0;
   if(i===10)keys=D|B;
   drill.tick(keys)
  }
  assert.equal(drill.won,true,list[i].name+' '+drill.hint);
  assert.ok(drill.damage>0||i===10);assert.equal(drill.duel.phase,'live');
  assert.equal(drill.done,(1<<(i+1))-1)
 }
 assert.equal(drill.done,4095);
 drill.start(12);assert.equal(drill.index,0);
 drill.start(-1);assert.equal(drill.index,11)
});
test('За ранний блок и неверную связку нет зачёта, попытки возобновляются без выхода в меню',()=>{
 const t=new Training(2);
 const first=t.duel;for(let i=0;i<104;i++)t.tick(B);
 assert.ok(t.hint.includes('ран')||t.hint.includes('Ран'));
 for(let i=0;i<84;i++)t.tick(0);
 assert.notEqual(t.duel,first);assert.equal(t.done,0);
 t.start(1);
 for(let i=0;i<220;i++)t.tick(i%14===0?K:0);
 assert.equal(t.done,0);assert.equal(t.duel.phase,'live')
});
test('Зажатая кнопка силы при перезапуске не выполняет упражнение сама',()=>{
 const t=new Training(0,5);t.start(4);
 t.tick(S);for(let j=0;j<238;j++)t.tick(S);
 assert.equal(t.done,5|16);assert.equal(t.won,false);assert.equal(t.duel.f[0].cool,0);
 assert.equal(t.duel.f[1].hp,100)
});
test('Учитель отмечает тот ответ, которым игрок действительно воспользовался',()=>{
 const t=new Training(3);
 for(let i=1;i<=128;i++)t.tick(i===t.contact+4?K:i>t.contact-4?B:0);
 assert.equal(t.won,true);
 assert.deepEqual(t.row.steps,['B','K']);
 t.start(0);
 assert.deepEqual(t.row.steps,['B','P'])
});
