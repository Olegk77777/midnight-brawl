import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {atlas} from '../src/atlas.js'
import {cues} from '../src/cues.js'
import {cast,fighters} from '../src/combat.js'
const data=file=>readFileSync(new URL('../assets/'+file,import.meta.url))
test('Браузер загружает одну версию игры, портретов и главных иллюстраций',()=>{
 const file=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
 const html=file('index.html'),css=file('style.css')
 const suffix=html.match(/src="src\/main\.js(\?v=[a-z0-9-]+)"/)[1]
 const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]+?)<\/script>/)[1])
 for(const name of readdirSync(new URL('../src/',import.meta.url)).filter(n=>n.endsWith('.js'))){
  const path='./src/'+name
  if(name==='main.js'||name==='touch.js')assert.ok(html.includes('src/'+name+suffix))
  else assert.equal(imports[path],path+suffix)
 }
 for(const f of ['cover.webp','end.webp','victories.webp'])assert.ok(css.includes('assets/'+f+suffix))
 assert.ok(html.includes('assets/cover.webp'+suffix)&&html.includes('assets/card.jpg'+suffix))
 for(const [i,v] of fighters.entries()){
  assert.equal(v.portrait.split('?')[0],'assets/face'+i+'.webp')
 }
 assert.ok(cast[3].portrait.endsWith(suffix))
})
test('Все кадры бойцов и стражей помещаются в свои ячейки',()=>{
 assert.equal(atlas.length,fighters.length)
 for(const [i,poses] of atlas.entries()){
  assert.equal(poses.length,i<4?32:24)
  for(const [p,[x,y,w,h]] of poses.entries()){
   assert.ok(w>20&&h>20&&x>=0&&y>=0)
   assert.equal(Math.floor(x/232),p%4)
   assert.equal(Math.floor(y/204),Math.floor((p<16?p:p%8)/4))
   assert.ok(x%232+w<=232&&y%204+h<=204)
  }
  for(const name of ['actor','motion','face',...(i<4?['action','stage']:[])]){
   assert.equal(data(name+i+'.webp').toString('ascii',8,12),'WEBP')
  }
 }
 for(const file of ['cover.webp','logo.webp','end.webp','card.jpg','crown.webp','floor.webp','base.webp','towers.webp','stage4.webp'])assert.ok(data(file).length>1000)
})
test('Оба музыкальных слоя имеют одинаковую длину в отсчётах',()=>{
 const read=file=>{
  const buf=data(file)
  assert.equal(buf.toString('ascii',0,4),'fLaC')
  const hz=buf.readUIntBE(18,3)>>>4,frames=Number(buf.readBigUInt64BE(18)&0xfffffffffn)
  assert.ok(hz>=32000&&frames>hz*20)
  return [hz,frames]
 }
 assert.deepEqual(read('night.flac'),read('fight.flac'))
})
test('Реплики и эффекты идут подряд без перекрытий',()=>{
 let end=0
 for(const [start,duration] of Object.values(cues)){
  assert.ok(duration>.05&&start>=end)
  end=start+duration
 }
 assert.ok(data('sound.mp3').length>=end*112000/8)
 for(const [i,hero] of cast.entries())for(const word of ['in'+i,'win'+i,'fatal'+i,'n'+i,hero.fx])assert.ok(cues[word])
})

// Диктор говорит медленнее, чем в исходной записи. Время рассчитывается с учётом скорости.
test('Переход к результату и следующему раунду оставляет время досказать реплики',async()=>{
 const {Duel}=await import('../src/combat.js')
 const scene=new Duel(2,0);
 scene.skip();scene.wins[0]=1;scene.f[1].hp=0;scene.over();
 scene.tick(128)
 let outAt;
 while(scene.phase!=='done'&&scene.clock<700){
  scene.tick();if(outAt===undefined&&scene.eventsLog.includes('out'))outAt=scene.clock
 }
 assert.ok((scene.clock-outAt)/60>cues.out[1]/.865+.12,'диктор должен произнести «Вышел из чата» полностью')
 const first=new Duel(2,0);
 first.skip();first.f[1].hp=0;first.over();
 let victoryAt;
 while(first.phase==='ko'&&first.clock<400){
  first.tick();if(!victoryAt&&first.eventsLog.includes('victory'))victoryAt=first.clock
 }
 assert.ok((first.clock-victoryAt)/60>cues.win2[1]/1.035+.08)
});

test('Детали фаталити и 65 кадров каталога попадают в границы своих листов',async()=>{
 const {props}=await import('../src/props.js')
 const {library}=await import('../src/finishers.js')
 const sheet=data('relics.webp'),reel=data('reel.webp')
 assert.equal(sheet.toString('ascii',12,16),'VP8X')
 assert.equal(reel.toString('ascii',12,16),'VP8 ')
 const width=1+sheet.readUIntLE(24,3),height=1+sheet.readUIntLE(27,3)
 assert.equal(Object.keys(props).length,48)
 for(const [name,[x,y,w,h]] of Object.entries(props)){
  assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=width&&y+h<=height,name)
 }
 assert.equal(reel.readUInt16LE(26)&0x3fff,180*13)
 assert.equal(reel.readUInt16LE(28)&0x3fff,104*Math.ceil(library.length/13))
})
