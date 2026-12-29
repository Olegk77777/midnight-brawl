import {test} from 'node:test';
import assert from 'node:assert/strict';
import {L,R,U,D,P,K,B,S} from '../src/combat.js';

// Минимальный получатель событий без браузера. Отдельно проверяем команды между тиками.
const touch={hidden:false},stick={querySelector:()=>({style:{}})},pad={children:[]};
globalThis.window=new EventTarget();
globalThis.document=Object.assign(new EventTarget(),{getElementById:id=>({stick,pad,touch})[id]});
const input=await import('../src/input.js');
await import('../src/touch.js');
const actions=[];
const pollPads=input.install(code=>{actions.push(code);return false},()=>{},()=>{});
function press(code,down=true){
 const e=new Event(down?'keydown':'keyup',{cancelable:true});
 Object.assign(e,{code});window.dispatchEvent(e)
}
test('Первый игрок двигается стрелками. WASD отвечают только за бой',()=>{
 input.twoPlayers(false);input.clear();
 for(const [code,bit] of Object.entries({ArrowLeft:L,ArrowRight:R,ArrowUp:U,ArrowDown:D,KeyA:P,KeyS:K,KeyD:B,KeyW:S,KeyF:0,KeyJ:0})){
  press(code);assert.equal(input.read(0),bit);press(code,false);assert.equal(input.read(0),0)
 }
});
test('Удар сохраняет направление, даже если стрелку уже отпустили к следующему кадру',()=>{
 input.clear();press('ArrowRight');assert.equal(input.read(0),R);
 press('KeyW');press('KeyW',false);press('ArrowRight',false);
 assert.equal(input.read(0),S|R);assert.equal(input.read(0),0)
});
test('Два игрока получают независимые команды одной клавиатуры',()=>{
 input.twoPlayers(true);input.clear();
 for(const [code,bit] of Object.entries({KeyJ:L,KeyL:R,KeyI:U,KeyK:D,Digit1:P,Digit2:K,Digit3:B,Digit4:S,Numpad1:P,Numpad2:K,Numpad3:B,Numpad4:S})){
  press(code);press('KeyW');assert.equal(input.read(0),S);
  assert.equal(input.read(1),bit);input.clear()
 }
});
test('Перехват жестов на арене оставляет одно касание меню, тренировки и паузы браузеру',()=>{
 function blocked(name,n=1,tool=null){
  const e=new Event(name,{cancelable:true});
  Object.defineProperties(e,{touches:{value:Array(n)},target:{value:{closest:s=>s===tool}}});
  window.dispatchEvent(e);return e.defaultPrevented
 }
 touch.hidden=false;
 for(const type of ['touchstart','touchmove','touchend','dblclick','gesturestart','gesturechange','gestureend'])assert.ok(blocked(type));
 assert.ok(!blocked('touchstart',1,'#tools'));assert.ok(!blocked('touchstart',1,'#practiceTools'));
 assert.ok(blocked('touchstart',2,'#practiceTools'));
 touch.hidden=true;assert.ok(!blocked('touchstart'));assert.ok(blocked('touchstart',2));
});
test('Щелчки стиками меняют упражнение один раз и не уходят в команды боя',()=>{
 const buttons=Array.from({length:16},()=>({pressed:false}));
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{axes:[0,0],buttons}]});
 try{
  input.clear();input.twoPlayers(false);actions.length=0;
  for(const n of [10,11]){
   buttons[n].pressed=true;pollPads();pollPads();
   assert.equal(input.read(0),0);buttons[n].pressed=false;pollPads()
  }
  assert.deepEqual(actions,['KeyQ','KeyE'])
 }finally{delete navigator.getGamepads;pollPads()}
});
