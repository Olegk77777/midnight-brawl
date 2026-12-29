// Один номер описывает одну постановку. В сетевой игре победитель передаёт этот номер с кнопкой силы.
// Звуки привязаны к тикам симуляции, в том числе во время паузы и на медленных устройствах.
// Тихая точка после удара. Короткую надпись сопровождает последний звук самой сцены.
const codas={
 freight:['Билет в один конец','gong',1.74],
 glove:['Доставлено лично в челюсть','punch',.7],
 safe:['Вклад заморожен','guard',1.62],
 saw:['Теперь вас трое','whoosh',.63],
 cannon:['Загадывай желание','blast',1.63],
 parcel:['Получатель выбыл','land',.66],
 manhole:['Осторожно, ступенька','guard',.76],
 snowball:['Снеговик готов','ice',1.43],
 lake:['До весны','ice',.63],
 bear:['Кормить запрещено','land',.42],
 spires:['Пик формы','ice',1.71],
 eagle:['Ручная кладь','whoosh',.59],
 night:['Погасите свет','gong',.81],
 judo:['Иппон!','land',.91],
 race:['До финиша не доехал','whoosh',.81],
 phone:['Абонент вне зоны доступа','zap',1.91],
 loop:['Следующий выход — нигде','zap',.69],
 cell:['Осталось заряда — 0%','zap',.52],
 glitch:['Сообщение удалено','guard',2.36],
 fan:['Продуло','whoosh',.45],
 copies:['Все четверо в сети','guard',1.8],
 mine:['Я же сказал, не трогай','guard',1.32],
 rocket:['Земля, приём!','zap',1.68],
 crt:['Сигнала нет','zap',.76],
 cork:['Шампанское открыто','ice',1.88],
 bauble:['Раз в год и шарик бьётся','ice',1.18],
 gift:['Обмену не подлежит','guard',1.92],
 scarf:['Узелок на память','whoosh',.71],
 anchor:['Пошёл ко дну','crush',.63],
 gears:['Смазка механизма','guard',.47],
 tomb:['Отлит навечно','gong',.84],
 rewind:['Второго шанса не будет','zap',1.22],
 hands:['Тик. Так. Тишина.','guard',1.38],
 void:['Был в сети вчера','blast',.75],
 lion:['Ужин подан','gong',.94],
 summit:['Эхо ответило первым','whoosh',.49],
 factory:['Годен к переплавке','guard',.77],
 tram:['Конечная. Просьба выйти','gong',1.97],
 tree:['Раз, два, три. Гори!','ice',2.2]
};
export const stomps=new Set(['anvil','press','manhole','metal','trap','lake','meteor','gears','anchor']);
const scene=(key,name,impact,voice,voiceOut,beats)=>{
 const title=impact+30,out=Math.max(145,impact+57,voice==='in0'?221:voice==='in1'?202:voice?.startsWith('super')?164:0);
 const sounds=beats.map(([t,k,r=1,v=.62,p=0])=>[t,k,r,v,p]);
 const [remark,accent,pitch]=codas[key]||[];
 if(stomps.has(key))sounds.push([impact+42,'land',.72,.58,0]);
 if(remark)sounds.push([out,accent,pitch,.35,0]);
 const tail=remark?116:voiceOut==='win0'?141:voiceOut==='win2'?156:voiceOut==='super2'?133:109;
 return {key,name,impact,voice,voiceOut:remark?null:voiceOut||'out',remark,title,out,end:out+tail,sounds}
};
export const roster=[
 [
  scene('press','Под пресс',86,'fatal0',null,[[6,'guard',.67],[29,'crush',.65],[56,'guard',1.26],[69,'whoosh',.54],[86,'crush',.65,1],[86,'blast',.86],[103,'guard',.55]]),
  scene('freight','Последний вагон',98,null,'win0',[[8,'gong',1.84],[26,'guard',.63,.6,-.8],[44,'guard',.78,.65,-.5],[58,'crush',.77],[71,'guard',1.05],[79,'whoosh',.42,.8,-.7],[92,'land',.55],[98,'kick',.68,.9],[99,'crush',.71],[107,'whoosh',.7,.72,.85]]),
  scene('ball','Чугунный маятник',79,null,'win0',[[5,'guard',.75],[25,'guard',.59],[51,'guard',1.2],[66,'whoosh',.67],[79,'kick',.6,1],[79,'gong',1.23],[108,'land',.5,.65,.8]]),
  scene('glove','Привет из Брюсселя',90,null,null,[[9,'punch',.86],[26,'punch',.9],[47,'guard',1.18],[67,'whoosh',.67],[76,'kick',.71,1],[90,'ice',.65,.95],[91,'land',.47]]),
  scene('metal','В одну плавку',105,null,'win0',[[15,'blast',.52,.43],[28,'punch',1.12],[44,'kick',.76],[59,'whoosh',.5],[90,'whoosh',.87],[105,'blast',.73,.93],[106,'ice',.66],[130,'guard',.66]]),
  scene('safe','Вклад до востребования',106,null,null,[[7,'land',.5],[24,'guard',1.5],[40,'guard',1.7],[50,'guard',1.97],[67,'whoosh',.62],[75,'crush',1.2],[106,'guard',.5,.95],[106,'crush',.72],[119,'guard',2.3,.39]]),
  scene('saw','Стальная вьюга',93,null,null,[[9,'guard',1.5],[29,'zap',1.25,.44],[50,'whoosh',.8],[59,'crush',1.43,.6,.6],[77,'whoosh',1.4],[93,'ice',.77,.8],[94,'kick',.63],[115,'guard',1.4]]),
  scene('anvil','Закон тяжести',111,'fatal0','win0',[[9,'guard',.79],[31,'punch'],[42,'kick',.77],[55,'gong',1.52,.45],[83,'whoosh',.6],[91,'land',.49],[111,'crush',.63,.95],[112,'guard',.53],[128,'guard',1.31,.46]]),
  scene('cannon','Праздничный залп',117,null,null,[[13,'land',.54],[28,'kick',.82],[49,'guard',.74],[70,'blast',.77,.97],[71,'kick',.55],[90,'whoosh',.6],[117,'blast',1.25],[123,'crush',1.8],[132,'ice',1.25,.4]]),
  scene('parcel','Без обратного адреса',89,'in0',null,[[7,'land',.67],[18,'kick',.93],[33,'crush',1.11],[49,'guard',1.45],[62,'crush',1.1],[89,'guard',.68,.98],[89,'punch',.61],[105,'guard',1.34],[122,'whoosh',.7]]),
  scene('barrage','Девятый вал',104,null,'win0',[[10,'whoosh'],...[22,32,41,49,56,62,68,73].map((t,i)=>[t,i%2?'punch':'kick',.96+i*.065,.61]),[89,'whoosh',.65],[104,'kick',.5,.96],[104,'blast',1.22]]),
  scene('manhole','Нижний этаж',99,null,null,[[14,'land',.74],[26,'land',.65],[50,'crush',.51],[54,'guard',1.21],[75,'whoosh',.5],[99,'guard',.54,.98],[100,'land',.62],[114,'guard',1.13,.38]])
 ],[
  scene('frozen','Вечная мерзлота',92,'fatal1',null,[[10,'ice',.55],[27,'ice',.8,.39],[42,'ice',1.1,.33],[77,'whoosh',.68],[92,'kick',.76],[93,'ice',.62,1],[106,'ice',1.38,.51]]),
  scene('pack','Волчья стая',108,'super1','win1',[[9,'whoosh',.55],[29,'land',.76],[45,'whoosh',.87,.54,-.85],[57,'punch',.77],[69,'whoosh',.97,.5,.75],[84,'kick',.98],[108,'crush',.66,.9],[108,'whoosh',.64]]),
  scene('snowball','Сход лавины',81,'super1',null,[[8,'crush',.42],[26,'land',.47],[45,'ice',.59],[67,'land',.76],[81,'kick',.53,.9],[82,'ice',.87],[104,'land',.44,.65,.76],[129,'blast',.76,.5,.9]]),
  scene('twister','Северный вихрь',115,null,'win1',[[6,'whoosh',.51],[26,'whoosh',.56],[45,'blast',.49,.44],[53,'whoosh',.7],[71,'whoosh',.87],[85,'whoosh',1.3],[104,'ice',.7],[115,'kick',.75,.96],[117,'whoosh',.64]]),
  scene('lake','На тонком льду',89,'super1','win1',[[8,'ice',.5],[42,'guard',1.54,.34],[57,'ice',1.36,.39],[72,'land',.75],[89,'ice',.68,.92],[90,'blast',1.18,.47],[111,'ice',.91,.44]]),
  scene('bear','Хозяин тайги',107,null,'win1',[[8,'land',.55],[28,'crush',.52],[41,'blast',.48,.52],[57,'whoosh',.81],[68,'kick',.72],[92,'whoosh',.77],[107,'crush',.63,1],[109,'ice',.87]]),
  scene('sabre','Лунный срез',94,null,null,[[9,'guard',1.76],[28,'ice',.77,.49],[47,'whoosh',1.47],[51,'guard',1.53,.47],[69,'whoosh',1.54],[73,'guard',1.6,.58],[94,'whoosh',.71],[94,'ice',.87,.94]]),
  scene('spires','Зубы Алтая',96,'fatal1',null,[[15,'land',.63],[33,'ice',.64,.42],[46,'crush',1.37],[60,'ice',1.42,.41],[76,'ice',.97],[96,'ice',.57,.98],[97,'kick',.67],[121,'ice',1.2,.43]]),
  scene('eagle','Крылья Алтая',113,'super1','win1',[[6,'whoosh',.69],[22,'whoosh',.52],[39,'whoosh',.61],[51,'kick',.84],[61,'whoosh',.57],[80,'whoosh',.54],[113,'blast',.94,.54],[114,'ice',1.09]]),
  scene('trap','Медвежья услуга',78,null,'win1',[[4,'guard',.73],[28,'guard',1.52],[43,'punch',.75],[58,'land',.7],[78,'crush',1.05,1],[78,'guard',.58],[98,'ice',.68],[110,'land',.62]]),
  scene('night','Полярная ночь',113,'in1',null,[[5,'gong',.57,.58],[42,'ice',.59,.49],[83,'whoosh',.57],[113,'ice',.52,.92],[115,'gong',1.48,.46]]),
  scene('judo','Бросок за перевал',92,null,'win1',[[11,'whoosh'],[23,'guard',1.25],[36,'kick',.86],[55,'whoosh',.56],[74,'whoosh',.79],[92,'land',.44,1],[92,'blast',.83,.84],[101,'ice',.67],[126,'land',.6]])
 ],[
  scene('voltage','Высокое напряжение',103,'fatal2',null,[[11,'zap',1.43],[34,'zap',.84],[66,'zap',.61,.49],[92,'whoosh',1.24],[103,'blast',1.1,.84],[104,'zap',1.55]]),
  scene('race','До сотни за секунду',87,'super2',null,[[7,'blast',.51,.36,-.77],[31,'zap',.53,.45,-.6],[59,'whoosh',.46,.84,-.8],[73,'land',.82],[87,'kick',.6,.96],[87,'ice',.83],[98,'whoosh',.54,.78,.9],[120,'crush',.85,.52,.87]]),
  scene('coil','Полюса',105,null,'super2',[[10,'guard',.63],[28,'zap',.79,.48],[43,'zap',1.42],[81,'whoosh',.49],[105,'zap',.6,.85],[106,'guard',1.28]]),
  scene('phone','Номер недоступен',102,null,'super2',[[9,'guard',2.15,.33],[22,'guard',2.15,.33],[41,'zap',1.31,.59],[71,'whoosh',.56],[102,'guard',1.84],[103,'crush',.69],[131,'zap',2.04,.32]]),
  scene('loop','Мёртвая петля',121,'super2',null,[[9,'zap',.72,.51],...[32,59,81,98,111].map((t,i)=>[t,'whoosh',.67+i*.18,.73]),[121,'blast',1.34],[122,'crush',.51]]),
  scene('lens','Солнечный зайчик',96,null,'super2',[[7,'guard',2,.42],[26,'guard',2.35,.52],[47,'zap',.71,.49],[69,'zap',1.41,.77],[96,'ice',.66,.95],[96,'kick',.74]]),
  scene('cell','Плюс на минус',110,'fatal2',null,[[9,'land',.67],[32,'guard',1.1],[46,'guard',1.42],[61,'zap',.61],[98,'zap',1.81],[110,'blast',.78,.96],[112,'punch',.64]]),
  scene('pits','Пит-стоп',89,null,'win2',[[5,'land',.61],[25,'land',.79],[44,'land',.96],[58,'whoosh',.57,.67,-.66],[66,'whoosh',.49,.68,.66],[89,'crush',.73,.98],[90,'blast',1.71],[113,'land',.83]]),
  scene('glitch','Ошибка связи',97,'super2',null,[[9,'zap',2.27,.44],[24,'guard',1.92,.5],[43,'zap',1.27,.52],[61,'crush',2.4,.46],[82,'zap',2.17,.44],[97,'zap',.42,.76],[98,'land',.68]]),
  scene('fan','Турборежим',114,null,'super2',[[9,'guard',.7],[26,'whoosh',.5],[45,'blast',.55,.48],[65,'zap',.64,.41],...[85,92,98,103,107].map(t=>[t,'whoosh',1.4,.49]),[114,'crush',.67,.88],[115,'ice',1.32]]),
  scene('copies','Вчетвером на одного',104,'super2',null,[[8,'zap',1.62,.55],[21,'whoosh',1.26,.55,-.6],[33,'whoosh',1.26,.55,.6],[46,'whoosh',1.16],[74,'zap',1.41],[104,'kick',.66,.99],[104,'blast',1.22]]),
  scene('claw','Приз в студию',112,null,'win2',[[6,'guard',.87],[20,'guard',1.42,.4],[34,'guard',1.23,.4],[52,'crush',1.33],[64,'whoosh',.49],[91,'guard',1.79],[112,'land',.56,.91],[114,'guard',1.87],[133,'guard',2.3,.36]])
 ],[
  scene('midnight','Двенадцатый удар',108,'fatal3',null,[...Array.from({length:12},(_,i)=>[8+8*i,'guard',1.25+i*.047,.34]),[108,'gong',1,.94],[108,'blast',.78],[122,'crush',1.45]]),
  scene('mine','Красная кнопка',102,'super3',null,[[10,'guard',.91],[28,'land',.73],[42,'land',1.2],...[53,69,82,91,97].map(t=>[t,'guard',2.55,.34]),[102,'blast',.68,.98],[102,'crush',.62]]),
  scene('rocket','Поехали!',122,null,'win3',[[11,'land',.73],[27,'guard',1.45],[45,'zap',1.2,.38],[61,'blast',.57,.59],[87,'whoosh',.5],[122,'blast',1.2,1],[128,'ice',1.5],[138,'crush',1.26]]),
  scene('crt','Конец эфира',121,null,'win3',[[8,'land',.75],[23,'zap',1.3,.56],[34,'kick',.72],[59,'punch',1.1],[76,'punch',1.02],[93,'punch',.76],[121,'zap',1.56,.87],[122,'guard',.71],[125,'ice',.86]]),
  scene('meteor','Небо в огне',93,'super3',null,[[7,'gong',.48,.51],[37,'blast',.5,.35],[64,'whoosh',.49,.77],[93,'blast',.63,.94],[93,'land',.43],[103,'crush',.7],[123,'land',.91,.38]]),
  scene('cork','Пробка в потолок',76,null,'win3',[[8,'guard',1.31],[22,'whoosh',1.12],[43,'guard',1.46],[65,'punch',1.67],[76,'kick',.81,.94],[76,'blast',1.5,.47],[113,'ice',.63,.81]]),
  scene('bauble','Ёлочная игрушка',115,'fatal3',null,[[10,'guard',2.32,.32],[29,'ice',1.74,.48],[50,'whoosh',.72],[79,'whoosh',.62],[101,'whoosh',1.24],[115,'ice',.67,1],[116,'kick',.71],[128,'ice',1.37,.39]]),
  scene('gift','Сюрприз внутри',100,null,'win3',[[7,'land',.72],[32,'punch',1.34],[50,'punch',1.61],[66,'punch',1.8],[85,'guard',1.72],[100,'blast',1.32,.93],[101,'kick',.68],[111,'ice',1.48,.49]]),
  scene('star','Багровая звезда',96,null,'win3',[[9,'guard',1.83],[23,'whoosh',1.1],[39,'guard',1.74],[57,'whoosh',1.52],[72,'guard',1.29],[96,'crush',.79,.84],[96,'kick',.68]]),
  scene('solar','Солнечное сплетение',97,'super3',null,[[13,'gong',.63,.49],[35,'zap',.54,.36],[72,'whoosh',.54],[97,'blast',.69,.93],[97,'punch',.56],[105,'zap',.78,.45]]),
  scene('scarf','Красная нить',104,null,'win3',[[16,'whoosh',.47],[38,'whoosh',.83,.55,.5],[52,'whoosh',.81,.66,-.4],[69,'whoosh',1.1],[81,'guard',1.16],[104,'crush',.6,.86],[106,'kick',.7]]),
  scene('slow','Смотри в замедленной',118,'fatal3','win3',[[7,'punch',.82],[21,'whoosh',.55],[42,'guard',.46,.44],[54,'punch',.42,.92],[89,'gong',.48,.34],[118,'kick',.59,.98],[119,'blast',.81],[128,'crush',1.06]])
 ],[
  scene('bell','Удар колокола',98,null,null,[[11,'gong',1.15,.42],[38,'guard',.72],[55,'gong',.74,.66],[77,'whoosh',.53],[98,'gong',.64,1],[99,'land',.52]]),
  scene('anchor','Камень на шею',89,null,'win0',[[8,'guard',.75],[23,'guard',1.23],[45,'crush',.85],[62,'whoosh',.6],[89,'land',.46,.96],[90,'blast',.82],[110,'guard',.56]]),
  scene('gears','Между зубьями',112,null,null,[[9,'guard',.62],[18,'guard',1.17],...[39,53,66,78,89,99].map(t=>[t,'crush',1.47,.5]),[112,'crush',.63,1],[117,'guard',.53]]),
  scene('axe','Приговор',93,'super3',null,[[7,'guard',.87],[35,'guard',.57],[58,'whoosh',1.2],[77,'whoosh',.51],[93,'kick',.7,.86],[94,'guard',.63],[100,'land',.58]]),
  scene('tomb','Заживо в бронзе',116,null,'win0',[[11,'gong',.55,.59],[41,'crush',.51],[68,'guard',.73],[88,'guard',1.03],[116,'land',.62],[116,'guard',.58,.99],[126,'crush',.71]]),
  scene('echo','Оглушительный набат',108,null,null,[[4,'gong',1.54,.44],[35,'gong',1.14,.64],[71,'gong',.86,.7],[108,'gong',.57,.86],[109,'blast',.63],[113,'ice',.75]])
 ],[
  scene('sand','Время вышло',115,'super2',null,[[7,'guard',.7],[35,'ice',.65,.45],[65,'whoosh',.57],[95,'guard',1.75],[115,'ice',.57,.95],[115,'land',.85]]),
  scene('rewind','Обратная перемотка',111,null,'super2',[[15,'punch',.82],[28,'kick',.66],[49,'whoosh',.5],[72,'kick',1.1],[84,'whoosh',.66],[111,'blast',.83,.82],[112,'zap',.74]]),
  scene('hands','Минута молчания',96,null,null,[...Array.from({length:6},(_,i)=>[11+i*12,'guard',1.76,.39]),[81,'whoosh',.71],[96,'guard',.54,.98],[96,'kick',.75],[111,'gong',.87]]),
  scene('wheel','Колесо времени',109,null,'super2',[[11,'guard',.64],[34,'land',.79],[57,'crush',.65],[74,'whoosh',.57],[91,'whoosh',.93],[109,'blast',.75,.89],[115,'guard',.63]]),
  scene('ghost','Исчезнувшая секунда',100,'super2',null,[[5,'zap',.66,.5],[37,'guard',1.1],[51,'whoosh',1.31],[69,'whoosh',1.41],[84,'whoosh',1.54],[100,'zap',.88,.83],[101,'punch',.73]]),
  scene('void','Горизонт событий',119,null,null,[[6,'gong',.51,.45],[35,'zap',.52,.42],[63,'whoosh',.51],[84,'blast',.63,.41],[119,'crush',.53,.87],[120,'gong',1.16]])
 ]
];
export const arenas=[
 scene('lion','Лев Гран-Плас',105,null,null,[[12,'guard',.66],[29,'land',.57],[56,'blast',.43,.55],[78,'whoosh',.64],[105,'kick',.58],[105,'crush',.56,.88]]),
 scene('summit','Обрыв на перевале',98,null,null,[[5,'whoosh',.43],[28,'land',.71],[52,'ice',.73],[73,'crush',.66],[98,'land',.47,.86],[99,'ice',.56,.86],[127,'blast',.84,.42]]),
 scene('factory','Линия сборки',112,null,null,[[7,'guard',.77],...[28,41,53,65,76].map(t=>[t,'guard',1.34,.42]),[83,'zap',.74],[112,'crush',.61,.91],[113,'blast',.92]]),
 scene('tram','Последний трамвай',106,null,null,[[6,'gong',2,.6],[22,'gong',2.2,.76],[44,'guard',.73],[68,'whoosh',1.08],[74,'kick',.7],[106,'guard',.63,.81],[108,'zap',.64],[129,'whoosh',.61]]),
 scene('tree','Огни на ёлке',111,null,null,[[10,'guard',1.34],[28,'land',.63],[48,'whoosh',.62],[79,'zap',.86],[90,'guard',1.72],[111,'blast',1.23,.84],[118,'ice',1.14],[132,'gong',1.76,.56]])
];
roster.forEach((row,owner)=>row.forEach(f=>{f.owner=owner}));
arenas.forEach((f,stage)=>{f.stage=stage});
export const library=[...roster.flat(),...arenas];
library.forEach((f,i)=>{f.number=i+1});
export function findFinish(id,stage,number){
 const f=library[number-1];
 return f&&(f.owner===id||f.stage===stage&&f.stage!==undefined)?f:roster[id][0]
}
// В начале следующего круга отложим последний сыгранный приём. Левые, верхние и правые
// варианты показываем в первую очередь из оставшихся. Четвёртая стрелка всегда за ареной.
export function handFor(id,stage,history,random=Math.random){
 const pool=roster[id];
 const log=Array.isArray(history?.used?.[id])?history.used[id]:[];
 const prev=log.at(-1);
 const unused=pool.filter(f=>!log.includes(f.key));
 const shuffle=list=>{
  for(let j=list.length-1;j>0;j--){
   const i=Math.floor(random()*(j+1));[list[i],list[j]]=[list[j],list[i]]
  }
  return list
 };
 const fresh=shuffle(unused);
 const rest=shuffle(pool.filter(f=>!fresh.includes(f)&&f.key!==prev));
 return [...fresh,...rest].slice(0,4).concat(arenas[stage])
}
export function remember(history,f){
 if(!Array.isArray(history.seen))history.seen=[];
 if(!history.seen.includes(f.key))history.seen.push(f.key);
 if(f.owner===undefined)return;
 if(!history.used||typeof history.used!=='object'||Array.isArray(history.used))history.used={};
 const id=f.owner,pool=roster[id];
 const past=history.used[id];
 const valid=Array.isArray(past)?pool.filter(s=>past.includes(s.key)).map(s=>s.key):[];
 history.used[id]=valid.length===pool.length?[f.key]:valid.filter(k=>k!==f.key).concat(f.key)
}
export function packFinish(mask,hand){
 if(!(mask&128)||!hand)return mask;
 const index=mask&8?4:mask&4?2:mask&1?1:mask&2?3:0;
 return mask|(hand[index]||hand[0]).number<<8
}
