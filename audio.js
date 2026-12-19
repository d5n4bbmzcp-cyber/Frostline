'use strict';

// Prehliadač môže čakať na gesto aj vtedy, keď hráč zvuk nezakázal.
let audio,master,noise,noiseGain,edgeGain,edgeFilter,railGain,metal;
let enabled=false,muted=false,carol=null;
try{muted=localStorage.getItem('frostline.muted')==='1'}catch{}
function volume(bus,value,fade=.045){
  bus.gain.setTargetAtTime(value,audio.currentTime,fade);
}
function channel(parent,level=0){
  const bus=audio.createGain();
  bus.gain.value=level;bus.connect(parent);
  return bus;
}
function filter(type,hz,q){
  const f=audio.createBiquadFilter();
  f.type=type;f.frequency.value=hz;f.Q.value=q;
  return f;
}
function initAudio(){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  audio=new Context();
  master=channel(audio.destination);
  noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const wind=audio.createBufferSource();
  wind.buffer=noise;wind.loop=true;
  const low=filter('lowpass',700,.5);
  edgeFilter=filter('bandpass',1500,.76);
  metal=filter('bandpass',1700,3.5);
  noiseGain=channel(master);edgeGain=channel(master);railGain=channel(master);
  wind.connect(low).connect(noiseGain);
  wind.connect(edgeFilter).connect(edgeGain);
  wind.connect(metal).connect(railGain);
  wind.start();
  audio.onstatechange=syncAudio;
}
function refreshAudioLabel(){
  const button=$('audio');
  const action=enabled?tr('Vypnúť zvuk','Mute sound'):tr('Zapnúť zvuk','Enable sound');
  $('audioLabel').textContent=enabled?tr('Zvuk zapnutý','Sound on'):action;
  button.querySelector('use').setAttribute('href',enabled?'#sound':'#mute');
  button.title=action+' (M)';
  button.setAttribute('aria-label',action);
  button.setAttribute('aria-pressed',String(enabled));
}
function unlockAudio(){
  if(muted||document.hidden||(enabled&&audio.state==='running'))return;
  if(!audio||audio.state==='closed'){
    try{initAudio()}catch{audio=null}
    if(!audio)return;
  }
  // Ak prehliadač prehrávanie zamietne, ďalšie gesto ho skúsi znova.
  if(audio.state!=='running')audio.resume().then(syncAudio,syncAudio);
  syncAudio();
}
function toggleAudio(){
  $('audio').blur();
  muted=enabled;
  try{localStorage.setItem('frostline.muted',muted?'1':'0')}catch{}
  if(muted)syncAudio();
  else unlockAudio();
  if(mode!=='menu')tone(660,.17);
}
// Gesto spracujeme ešte pred zmenou obrazovky. Reproduktor a M majú vlastný prepínač.
function audioGesture(e){
  if(!e.isTrusted||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab'||e.code==='KeyM')return;
  if(e.target.closest?.('#audio')&&(e.type!=='keydown'||e.code==='Space'||e.code==='Enter'))return;
  unlockAudio();
}
for(const event of ['click','touchend','keydown']){
  window.addEventListener(event,audioGesture,{capture:true,passive:true});
}
// Po návrate z pozadia môže zostať prehrávanie prerušené až do ďalšieho gesta.
document.addEventListener('visibilitychange',()=>{if(audio)unlockAudio()});
function syncAudio(){
  if(!audio)return;
  const active=!muted&&audio.state==='running';
  if(enabled!==active){
    enabled=active;
    // Na iOS označíme hudbu ako prehrávanie médií len pre túto stránku.
    try{if(navigator.audioSession)navigator.audioSession.type=enabled?'playback':'auto'}catch{}
    refreshAudioLabel();
  }
  const audible=enabled&&!document.hidden&&mode!=='pause';
  volume(master,audible?.76:0,.012);
  if(!audible||mode!=='ride'||run.ready>0){
    volume(noiseGain,0);volume(edgeGain,0);volume(railGain,0,.025);
  }
  if(audible&&mode==='menu'){
    if(!carol)carol=winterMusic();
  }else if(carol){
    carol();carol=null;
  }
}
function voice(bus,hz,t,len,level,attack,wave='sine',end=hz){
  const osc=audio.createOscillator(),gain=channel(bus);
  osc.type=wave;osc.frequency.setValueAtTime(hz,t);
  if(end!==hz)osc.frequency.exponentialRampToValueAtTime(end,t+len);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(level,t+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  osc.connect(gain);osc.start(t);osc.stop(t+len);
}
function tone(hz,len,delay=0,wave='sine'){
  if(!enabled||document.hidden)return;
  voice(master,hz,audio.currentTime+delay,len,.088,.011,wave);
}

// Vlastná zimná melódia v 6/8. Prvá nota riadka je bas,
// ďalšie tri tvoria akord. Nuly v melodickom hlase sú pomlčky.
const winterBars=[
  [43,55,59,62,  71,0,74,79,0,78],
  [40,55,59,64,  76,0,74,71,0,0],
  [36,55,60,64,  72,0,76,79,0,83],
  [38,54,57,62,  81,0,79,78,0,0],
  [35,55,59,62,  74,0,71,67,0,69],
  [36,55,60,64,  72,0,71,69,0,67],
  [38,55,57,62,  69,0,74,76,0,74],
  [43,55,59,62,  71,0,0,0,0,0],
  [40,55,59,64,  76,0,79,83,0,81],
  [35,54,59,62,  78,0,74,71,0,0],
  [36,55,60,64,  79,0,76,72,0,71],
  [43,55,59,62,  74,0,0,71,0,0],
  [33,52,57,60,  69,0,72,76,0,79],
  [38,54,57,62,  78,0,76,74,0,69],
  [43,55,59,62,  71,0,69,67,0,0],
  [43,55,59,62,  0,0,0,0,0,69]
];
function winterMusic(){
  const bus=channel(master),echo=audio.createDelay(),soft=filter('lowpass',2300,.55);
  echo.delayTime.value=.57;
  const reflected=channel(bus,.19);
  soft.connect(bus);soft.connect(echo).connect(reflected);
  volume(bus,1.5,.14);
  const hz=n=>440*2**((n-69)/12);
  const beat=.39;
  let step=0,next=audio.currentTime+.04;
  // Plánuje krátko dopredu podľa zvukových hodín, nezávisle od FPS.
  function schedule(){
    if(next<audio.currentTime)next=audio.currentTime+.025;
    while(next<audio.currentTime+.42){
      const bar=Math.floor(step/6),i=step%6,row=winterBars[bar];
      const t=next,melody=row[4+i];
      if(i===0){
        voice(soft,hz(row[0]),t,3.6,.083,.15,'triangle');
        for(let j=1;j<=3;j++)voice(soft,hz(row[j]),t,4.2,.032,.7);
      }
      if(i===1||i===3||i===5){
        const note=row[i===1?1:i===3?3:2];
        voice(soft,hz(note),t+.019,1.9,.05,.024,'triangle');
      }
      if(melody){
        const f=hz(melody),accent=i===0||i===3;
        voice(soft,f,t,accent?2.45:1.55,accent?.113:.067,.023);
        voice(soft,f*2.002,t,1.3,.019,.012);
        if(accent)voice(soft,f*3.01,t,.82,.008,.009);
      }
      step=(step+1)%(winterBars.length*6);
      next+=beat;
    }
  }
  schedule();
  const timer=setInterval(schedule,130);
  return ()=>{
    clearInterval(timer);volume(bus,0,.105);
    setTimeout(()=>bus.disconnect(),800);
  };
}

// Krátky výdych snehu pri odraze, tlmený úder pri dopade a dlhšia
// spŕška pri páde. Náhodný začiatok v spoločnej vzorke mení textúru.
function snowSound(kind,strength=1){
  if(!enabled||document.hidden)return;
  const jump=kind==='jump',fall=kind==='fall';
  const power=clamp(strength,.18,1),t=audio.currentTime;
  const len=jump?.22:fall?.67:.15+.21*power;
  const src=audio.createBufferSource(),gain=channel(master);
  const sweep=filter('bandpass',jump?600:2100,.78);
  sweep.frequency.exponentialRampToValueAtTime(jump?2600:320,t+len);
  src.buffer=noise;
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(power*(jump?.19:.37),t+(jump?.055:.012));
  gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.connect(sweep).connect(gain);src.start(t,Math.random(),len);
  if(!jump)voice(master,fall?109:154,t,fall?.38:.22,.23*power,.008,'sine',fall?43:68);
}
function rideAudio(r){
  if(!enabled||document.hidden||mode!=='ride'||r.ready>0)return;
  const speed=clamp(r.speed/32,0,1.2);
  const slide=r.rail&&r.d>=r.rail.d;
  const cut=Math.abs(r.lean)*.48+r.skid*.82+r.soft*.4;
  volume(noiseGain,(.012+.073*speed+.048*r.rushPower+.15*avalanchePressure(r))*(r.air?1.36:1),.09);
  volume(edgeGain,r.air||r.rail?0:speed*(.026+.16*cut+.058*r.deep+.038*r.ice),.05);
  edgeFilter.frequency.setTargetAtTime(900+speed*860+cut*1350+1250*r.ice-480*r.deep,audio.currentTime,.065);
  if(slide)metal.frequency.setTargetAtTime(740+r.speed*50,audio.currentTime,.06);
  volume(railGain,slide?.16:0,.035);
}
