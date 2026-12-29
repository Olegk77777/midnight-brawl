// Кадры от начала личного выхода. Звук, жест и реплика идут по одним часам,
// включая машину гостя. Последний кадр первой сцены держим ещё три тика.
const quotes={
 in0:'Принимай посылку!',fatal0:'Под пресс!',win0:'Ещё кто-нибудь?',n0:'Димон!',
 in1:'Сделай вдох. Последний.',super1:'Чуешь холод?',fatal1:'Замёрзни!',win1:'Снег заметёт.',
 in2:'Моргнёшь — пропустишь.',super2:'Не успел?',fatal2:'Полный разряд!',win2:'С тебя шампанское.',
 in3:'Ну что, мужики? Соскучились?',super3:'Сейчас вырубит!',fatal3:'Отбой!',win3:'Пересмотри в замедленной.'
}
const rows=[
 [
  ['delivery','Особый груз','in0',1,[1,'whoosh',.45,.54],[29,'land',.64,.7],[53,'crush',.61,1.12],[77,'land',.53,.78]],
  ['crane','Портовый кран','win0',20,[1,'guard',.36,.51],[34,'guard',.32,.71],[58,'whoosh',.56,.85],[72,'land',.69,.68]],
  ['express','Товарняк','n0',51,[3,'crush',.31,.52],[26,'guard',.33,.56],[44,'whoosh',.47,.58],[79,'land',.56,.68]],
  ['forge','Из горна','fatal0',63,[1,'blast',.46,.59],[28,'guard',.32,.74],[49,'land',.56,.81],[75,'guard',.47,.63]],
  ['vault','Взломщик','win0',25,[8,'guard',.48,.82],[24,'guard',.46,1.03],[43,'crush',.65,.72],[82,'land',.48,.74]],
  ['comet','Падение звезды','in0',1,[3,'whoosh',.52,.46],[40,'blast',.54,.71],[41,'land',.62,.61],[88,'crush',.42,.84]],
  ['jack','Честный жим','fatal0',51,[1,'guard',.44,.47],[28,'crush',.51,.65],[64,'guard',.57,.7],[82,'whoosh',.5,.63]],
  ['king','Лев Брюсселя','n0',48,[3,'gong',.36,1.32],[26,'land',.51,.64],[45,'land',.58,.69],[71,'blast',.4,1.22]]
 ],[
  ['pack','Белая стая','in1',5,[1,'whoosh',.53,.63],[23,'whoosh',.52,.92],[48,'land',.57,.88],[70,'whoosh',.56,1.07]],
  ['thaw','Вечная мерзлота','super1',32,[1,'ice',.3,.51],[39,'guard',.28,1.43],[61,'ice',.67,1.13],[84,'land',.43,.9]],
  ['falcon','На крыльях','win1',61,[1,'whoosh',.54,.5],[28,'whoosh',.56,.65],[59,'land',.61,.83],[61,'ice',.39,.69]],
  ['peak','На острие','fatal1',49,[4,'crush',.49,.65],[23,'ice',.56,.84],[55,'whoosh',.46,1.14],[80,'ice',.48,1.21],[81,'land',.52,.78]],
  ['polar','Зов медведя','super1',38,[1,'blast',.33,.53],[29,'crush',.41,.73],[52,'land',.62,.69],[77,'ice',.43,.84]],
  ['blade','Лунный клинок','in1',2,[1,'guard',.44,1.35],[31,'whoosh',.42,.89],[50,'guard',.52,1.13],[76,'ice',.58,1.31]],
  ['powder','Снежный гребень','win1',42,[1,'ice',.43,.59],[23,'whoosh',.53,.67],[56,'land',.46,1.21],[66,'ice',.58,.8]],
  ['gust','Глаз бури','fatal1',52,[1,'whoosh',.59,.45],[25,'whoosh',.41,.63],[42,'whoosh',.31,.85],[61,'ice',.55,.89],[71,'land',.56,.86]]
 ],[
  ['drift','Ручник','in2',4,[1,'whoosh',.59,.52],[24,'guard',.44,.59],[39,'whoosh',.44,.9],[70,'land',.47,1.16]],
  ['signal','Вне зоны','super2',37,[1,'zap',.32,1.65],[26,'zap',.34,1.62],[44,'zap',.49,.87],[72,'land',.41,1.12]],
  ['charger','Под напряжением','fatal2',34,[2,'guard',.31,.61],[25,'zap',.45,.71],[58,'zap',.59,1.31],[74,'land',.39,.97]],
  ['echoes','Фальстарт','super2',39,[1,'whoosh',.46,.69],[22,'whoosh',.41,.99],[42,'whoosh',.49,1.45],[62,'guard',.56,1.26]],
  ['pit','Пит-стоп','win2',14,[1,'land',.51,1.22],[21,'kick',.52,.71],[47,'kick',.51,1.04],[70,'land',.56,.83]],
  ['aviator','Авиаторы','in2',4,[2,'guard',.31,1.4],[31,'whoosh',.52,.78],[58,'zap',.41,1.5],[82,'punch',.49,1.24]],
  ['winch','Захват','win2',6,[1,'guard',.37,.67],[32,'crush',.39,.78],[55,'guard',.4,1.32],[71,'land',.55,1.14]],
  ['race','Три зелёных','fatal2',44,[1,'guard',.34,.82],[16,'guard',.36,1.06],[31,'guard',.44,1.37],[36,'whoosh',.62,.59],[54,'zap',.46,1.19]]
 ],[
  ['route','Последний трамвай','in3',7,[1,'gong',.36,1.88],[26,'guard',.36,.63],[47,'whoosh',.42,.68],[72,'land',.62,.86]],
  ['tube','Прямой эфир','super3',29,[2,'zap',.34,1.36],[30,'guard',.25,1.34],[48,'ice',.58,.87],[68,'land',.6,.94]],
  ['launch','Салют с крыши','fatal3',47,[1,'blast',.47,.8],[38,'whoosh',.51,.67],[56,'blast',.42,1.52],[67,'land',.52,.76],[82,'blast',.31,1.64]],
  ['spool','Перемотка','win3',40,[2,'whoosh',.51,.62],[24,'whoosh',.45,1.33],[45,'whoosh',.35,1.68],[67,'guard',.46,1.11]],
  ['silk','Красный шарф','in3',6,[1,'whoosh',.45,.75],[25,'whoosh',.43,.84],[51,'whoosh',.57,.61],[73,'land',.49,.88]],
  ['surprise','От Олега','fatal3',42,[1,'gong',.33,1.67],[27,'kick',.36,.93],[48,'blast',.48,1.25],[84,'land',.58,.84]],
  ['halo','Огненное кольцо','super3',27,[1,'blast',.48,.8],[41,'whoosh',.53,.72],[64,'kick',.51,.78],[71,'land',.56,.67]],
  ['roof','Крыши Харькова','win3',47,[1,'whoosh',.42,.76],[25,'kick',.43,.81],[44,'whoosh',.53,.8],[68,'crush',.56,1.14]]
 ],[
  ['bronze','Медный свод','super3',12,[1,'gong',.39,.77],[39,'guard',.52,.62],[64,'land',.61,.62]],
  ['swing','Под маятником','win0',5,[1,'guard',.38,.51],[26,'whoosh',.63,.51],[54,'crush',.51,.63],[71,'gong',.33,1.43]],
  ['gates','Врата башни','fatal0',25,[1,'crush',.45,.49],[33,'guard',.51,.51],[58,'land',.59,.61],[83,'land',.5,.58]],
  ['toll','Третий удар','super3',5,[1,'gong',.31,1.55],[26,'gong',.39,1.29],[51,'gong',.45,.88],[52,'blast',.36,.83]]
 ],[
  ['sands','Сквозь песок','super2',12,[1,'ice',.32,.65],[27,'whoosh',.47,.65],[59,'ice',.58,1.23],[77,'land',.42,.91]],
  ['hands','Без пяти двенадцать','in2',9,[3,'guard',.35,1.2],[22,'guard',.36,.88],[41,'guard',.38,.67],[60,'gong',.45,1.19]],
  ['shards','Осколки времени','super2',11,[1,'zap',.33,.7],[27,'whoosh',.37,.51],[54,'ice',.51,1.12],[75,'guard',.44,1.36]],
  ['eclipse','Затмение','in2',15,[1,'gong',.4,.87],[31,'whoosh',.47,.47],[56,'zap',.56,1.13],[73,'land',.5,.71]]
 ]
]
let n=0
export const walks=rows.map((list,owner)=>list.map(([key,name,voice,at,...beats],index)=>({
 key,name,owner,index,voice,quote:quotes[voice],at,beats,number:++n,end:156,entry:true
})))
export const openings=walks.flat()
export const validArrivals=(pair,ids,pool=walks)=>Array.isArray(pair)&&pair.length===2&&ids.every((id,i)=>
 Number.isInteger(pair[i])&&pair[i]>=0&&pair[i]<pool[id].length)

function recent(history,id,pool){
 const a=history[id]
 return Array.isArray(a)?[...new Set(a.filter(k=>Number.isInteger(k)&&!!pool[id][k]))]:[]
}
export function noteArrival(history,f,pool=walks){
 const a=recent(history,f.owner,pool)
 history[f.owner]=a.length===pool[f.owner].length?[f.index]:a.filter(i=>i!==f.index).concat(f.index)
}
// Сначала пробуем оба выбора на копии. Так Тень всегда выходит иначе, а пропуск
// заставки до появления соперника оставляет его сцену в запасе.
export function arrivals(ids,history={},random=Math.random,pool=walks){
 const draft={...history}
 return ids.map(id=>{
  const a=recent(draft,id,pool),last=pool[id][a.at(-1)]
  const free=pool[id].filter(f=>a.length===pool[id].length?f!==last:!a.includes(f.index))
  const fresh=free.filter(f=>f.voice!==last?.voice)
  const bag=fresh.length?fresh:free
  const f=bag[Math.floor(random()*bag.length)]
  noteArrival(draft,f,pool)
  return f.index
 })
}
