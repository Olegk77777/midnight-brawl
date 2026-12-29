import {victoryCues} from './victorycues.js';
import {cues} from './cues.js';

// Мелодия и ритм взяты из одной петли. Оба источника идут от одного времени.
let ctx,master,music,rhythm,echo,voice,started=false,muted=false,mix=0,lastLine=0,resting=false;
const buffers={},sounds=new Set(),introSounds=new Set();
let reviewRate=null;
const replaySounds=new Set();
export function review(rate){
 if(rate===null||rate===0){
  for(const source of replaySounds)source.stop();
  replaySounds.clear()
 }
 reviewRate=rate
}
const files={sound:'sound.mp3',victories:'victories.mp3',night:'night.flac',fight:'fight.flac'};
const requests={};
async function fetchAudio(key,file){
 for(let retry=0;retry<3;retry++){
  try{
   const r=await fetch('assets/'+file,{priority:key==='sound'?'high':'low'});
   if(r.ok)return await r.arrayBuffer()
  }catch{}
  if(retry<2)await new Promise(ok=>setTimeout(ok,600*(1+retry)))
 }
 return null
}
export function preload(){
 for(const [key,file] of Object.entries(files)){
  requests[key]=fetchAudio(key,file)
 }
}
export function enable(){
 if(ctx){if(!resting&&ctx.state!=='running')ctx.resume().catch(()=>{});return}
 try{
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=muted?0:.84;
  const limit=ctx.createDynamicsCompressor();limit.threshold.value=-9;limit.ratio.value=5;limit.attack.value=.002;limit.release.value=.21;
  // На резком ударе могут совпасть голос, гонг и звон осколков. Первые
  // отсчёты проходят до срабатывания компрессора. Оставляем запас до 2
  // на входе кривой и мягко сводим только вершины к −1,5 дБ.
  const headroom=ctx.createGain(),ceiling=ctx.createWaveShaper();
  headroom.gain.value=.5;
  ceiling.curve=Float32Array.from({length:4097},(_,i)=>{
   const x=i/1024-2,r=Math.abs(x);
   return r<=.66?x:Math.sign(x)*(.66+.18*Math.tanh((r-.66)/.18))
  });
  master.connect(limit).connect(headroom).connect(ceiling).connect(ctx.destination);
  music=ctx.createGain();music.gain.value=.47;music.connect(master);
  rhythm=ctx.createGain();rhythm.gain.value=mix;rhythm.connect(music);
  echo=ctx.createDelay();echo.delayTime.value=.149;
  const tail=ctx.createGain();tail.gain.value=.21;
  const filter=ctx.createBiquadFilter();filter.frequency.value=3100;
  echo.connect(filter).connect(tail);tail.connect(master);tail.connect(echo);
  ctx.resume().catch(()=>{});
  let origin,full=false;
  const loop=(key,node)=>{
   const source=ctx.createBufferSource();source.buffer=buffers[key];source.loop=true;
   const when=Math.max(origin,ctx.currentTime+.025);
   source.connect(node);source.start(when,(when-origin)%source.buffer.duration)
  };
  for(const [id,p] of Object.entries(requests)){
   p.then(raw=>raw&&ctx.decodeAudioData(raw)).then(data=>{
    if(!data)return;
    buffers[id]=data;
    // На медленной сети меню может звучать ещё до прихода барабанов.
    if(buffers.night&&!started){
     started=true;origin=ctx.currentTime+.06;loop('night',music)
    }
    if(started&&buffers.fight&&!full){full=true;loop('fight',rhythm)}
   }).catch(()=>{})
  }
 }catch{}
}
export function volume(v){muted=!v;if(master)master.gain.setTargetAtTime(v?.84:0,ctx.currentTime,.015)}
export function battle(level){
 mix=level;if(rhythm)rhythm.gain.setTargetAtTime(level,ctx.currentTime,.18)
}
export function rest(v){resting=v;if(ctx)(v?ctx.suspend():ctx.resume()).catch(()=>{})}
function play(key,level,rate,pan,speech,metal=false){
 if(reviewRate===0)return;
 if(reviewRate&&!speech)rate*=.62+.38*reviewRate;
 const win=typeof key==='number',buffer=win?buffers.victories:buffers.sound;
 const cue=win?victoryCues[key]:cues[key];
 if(!ctx||!buffer||!cue||muted)return;
 const [start,length]=cue;
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;s.playbackRate.value=rate;
 g.gain.value=level;
 s.connect(g);
 if(ctx.createStereoPanner&&pan){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p).connect(master)}
 else g.connect(master);
 if(speech){
  if(voice)voice.stop();
  voice=s;g.connect(echo);
  // Два ранних отражения создают металлический отзвук в маске стража.
  if(metal){
   for(const [sec,gain] of [[.017,.45],[.053,.33]]){
    const delay=ctx.createDelay(.1),tap=ctx.createGain();delay.delayTime.value=sec;tap.gain.value=gain;
    g.connect(delay).connect(tap).connect(master)
   }
  }
  const t=ctx.currentTime;
  music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(.23,t,.04);music.gain.setTargetAtTime(.47,t+length/rate,.18);
 }
 if(reviewRate)replaySounds.add(s);
 sounds.add(s);s.onended=()=>{sounds.delete(s);introSounds.delete(s);replaySounds.delete(s);if(voice===s)voice=null};
 s.start(0,start,length);return s
}
export function say(key,delay=0,metal=false,entry=false){
 if(!entry&&!metal&&!delay&&voice&&key.startsWith('super'))return;
 const n=++lastLine,begin=performance.now();
 function call(){
  if(n!==lastLine||muted||!ctx)return;
  if(!buffers.sound&&performance.now()-begin<1400){setTimeout(call,40);return}
  const match=key.match(/^(?:win|fatal|super|in)([0-3])$/);
  if(metal)play(key,.78,Math.max(.76,cues[key][1]/2.1),0,true,true);
  else play(key,1.07,match?[.915,.99,1.035,.975][+match[1]]:key==='year'?1:.865,0,true)
 }
 if(delay)setTimeout(call,delay*1000);else call()
}
// На медленной сети сохраняем синхрон с жестом. Субтитр не зависит от загрузки.
export function cheer(scene,shadow){
 const n=++lastLine,start=performance.now(),metal=scene.owner>=4||shadow;
 function begin(){
  if(n!==lastLine||muted||!ctx)return;
  if(!buffers.victories&&performance.now()-start<160){setTimeout(begin,30);return}
  play(scene.voice,metal?.84:1.1,scene.rate,0,true,metal)
 }
 begin()
}
export function hush(){
 for(const source of introSounds)source.stop();
 introSounds.clear();
 lastLine++;if(voice){voice.stop();voice=null}
 if(music){const t=ctx.currentTime;music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(.47,t,.08)}
}
export const fx=(key,vol=.72,rate=1,pan=0)=>play(key,vol,rate,pan,false);
export function entryFx([,key,level,rate],pan){
 const source=fx(key,level,rate,pan);
 if(source)introSounds.add(source)
}
export const select=()=>fx('guard',.27,1.93);
export const ok=()=>{fx('punch',.58,1.07);fx('guard',.38,1.05)};
export const audioState=()=>[...Object.keys(buffers),ctx?.state,started];
