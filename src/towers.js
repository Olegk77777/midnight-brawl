// Этаж строится из номера бойца и правила поединка. В хранилище нет данных участников чата.
export const towers=[
 {name:'Дозор',height:3,detail:'Три друга на своих аренах'},
 {name:'Набат',height:5,detail:'За друзьями ждут два стража часов'},
 {name:'Полночь',height:7,detail:'Твоя тень, парный караул и оба стража'}
];
function build(hero,tower,difficulty,order,leg=0){
 const floors=order.map(foe=>({kind:'friend',foe,stage:foe}));
 if(tower===2)floors.push(
  {kind:'shadow',foe:hero,stage:hero},
  {kind:'relay',foe:order[0],partner:order[1],stage:4});
 if(tower>0)floors.push({kind:'keeper',foe:4,stage:4},{kind:'clock',foe:5,stage:4});
 return {hero,tower,difficulty,order,floors,leg}
}
export function newTour(hero,tower,difficulty,random=Math.random){
 const order=[0,1,2,3].filter(n=>n!==hero);
 for(let i=2;i>0;i--){
  const r=Math.floor(random()*(i+1));[order[i],order[r]]=[order[r],order[i]]
 }
 return build(hero,tower,difficulty,order)
}
export function restoreTour(save){
 if(!save)return null;
 const {hero,tower,difficulty,order,leg}=save;
 if(!Array.isArray(order)||order.length!==3||[hero,...order].some(n=>![0,1,2,3].includes(n))||
    new Set([hero,...order]).size!==4||![0,1,2].includes(difficulty)||![0,1,2].includes(tower)||
    !Number.isInteger(leg)||leg<0||leg>=towers[tower].height)return null;
 if(save.floors!==undefined&&(!Array.isArray(save.floors)||save.floors.length!==towers[tower].height))return null;
 return build(hero,tower,difficulty,order,leg)
}
export function winFloor(tour){return ++tour.leg===tour.floors.length}
export function levelFor(t){
 // На «Новичке» не подменяем выбранную сложность. В других режимах оставляем разминку.
 const warm=t.leg===0&&t.difficulty>0?1:0;
 const peak=t.tower===2&&t.leg===6&&t.difficulty===1?1:0;
 return t.difficulty-warm+peak
}
