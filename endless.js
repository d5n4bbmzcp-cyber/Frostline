'use strict';

// Každých 300 m má vlastný generátor. Poradie načítania úsekov ani FPS
// nemenia trať a na opakovanie pokusu netreba ukladať staršie prekážky.
function endlessBlock(index){
  const base=index*300,rng=randomStream(Math.imul(index+1,0x9e3779b1)^4187),events=[];
  const difficulty=Math.min(1,index/7),reach=2.2+3*difficulty;
  const count=rng()<.8*difficulty?5:4;
  const jump=index===0?0:Math.floor(rng()*(count-1));
  // Za rampou vždy zostane voľný priestor na pristátie. Pohyblivej
  // prekážke predchádza slalom, aby bolo vidieť celé 54 m varovanie.
  const choices=[];
  for(let i=0;i<count-1;i++)if(i!==jump&&i!==jump+1)choices.push(i);
  const feature=choices[Math.floor(rng()*choices.length)];
  const hazard=index>=2&&rng()<.20+.25*difficulty;
  const phase=rng()*TAU,turn=1.15+rng()*1.45;
  function add(type,d,x,extra){
    events.push({type,d,x,offset:x-piste(0,d),done:false,...extra});
  }
  let previous=0,takeoffX;
  for(let i=0;i<count;i++){
    const cross=i===feature&&hazard;
    const jitter=cross?rng()*3:hazard&&i===feature-1?rng()*3-3:rng()*6-3;
    const d=base+Math.round(43+220*i/(count-1)+jitter);
    const mid=piste(0,d),landing=i===jump+1;
    const arc=Math.sin(phase+i*turn)*reach;
    const offset=clamp(arc,previous-5.8,previous+5.8);
    const x=!index&&!i?0:mid+offset;
    const rail=i===feature&&!hazard;
    const side=offset>=0?-1:1;
    const target=cross?mid-side*3:x;
    // Kryštály značia voľnú stopu. Posledné pred odrazom sú priamo
    // v osi rampy, pri slalome navedú do oblúka ešte pred bránou.
    const slopeX=rail?clamp((piste(0,d+20)-x)/35,-.18,.18):0;
    for(let j=landing?1:3;j>=1;j--){
      const t=d-4-j*7;
      const aim=i===jump?x:rail?x+(t-d)*slopeX:
        piste(0,t)+mix(target-mid,previous,(j-1)*.19);
      const center=piste(0,t);
      add('gem',t,clamp(aim,center-8.8,center+8.8));
    }
    if(i===jump){
      takeoffX=x;
      add('ramp',d,x);
      const center=clamp(4.5+hill(0,d)+14*slope(0,d)-hill(0,d+14),3.7,5.75);
      add('ring',d+14,x,{center});
    }else if(rail){
      add('rail',d,x,{end:d+17+Math.floor(rng()*7),slopeX});
    }else if(cross){
      add('hazard',d,mid,{kind:rng()<.5?'boulder':'pine',side});
    }else{
      const gap=4.8-1.6*difficulty+rng()*.65;
      for(const dir of [-1,1]){
        const obstacle=offset+dir*gap;
        if(Math.abs(obstacle)>10.4)continue;
        // Chráň aj priamy doskok po skoku, ktorý môže preletieť ďalšiu bránu.
        if(landing&&Math.abs(mid+obstacle-takeoffX)<3.8)continue;
        add(rng()<.53?'pine':'rock',d,mid+obstacle);
      }
    }
    previous=target-mid;
  }
  return events;
}

let endlessSelected=false,previousCourse=0;
const endlessKey='frostline.endless.v1',endlessName=()=>tr('Nekonečná jazda','Endless Ride');
let endlessBest=0;
try{
  const best=Number(localStorage.getItem(endlessKey));
  if(Number.isSafeInteger(best)&&best>0)endlessBest=best;
}catch{}

function chooseEndless(){
  if(mode!=='menu'||endlessSelected)return;
  previousCourse=course;
  endlessSelected=true;escapeSelected=false;
  menu(0);
}
function endlessMenu(){
  $('brandText').textContent='SNOWBOARD   /   ENDLESS RIDE';
  $('routeNo').textContent=tr('BEZ CIEĽA','NO FINISH');
  $('level').textContent=tr('3 ŽIVOTY','3 LIVES');
  $('route').textContent=endlessName();
  $('length').textContent=tr('Úseky po 300 m','300 m stages');
  $('best').textContent=tr('Rekord ','Best ')+(endlessBest?num(endlessBest)+' m':'—');
  $('medal').textContent='';
  $('fastest').textContent=tr('Každých 900 m sa ti vráti jeden život','Recover one life every 900 m');
}
function endlessGuide(){
  return '<p>'+tr('Sleduj kryštály medzi prekážkami. Každých 300 metrov prejdeš modrou bránou. Svah postupne zrýchľuje, slalom sa zužuje a pribudnú padajúce stromy a balvany.',
    'Follow the crystals between obstacles. Pass a blue arch every 300 meters. The pace picks up, gates get tighter and falling trees and boulders enter the course.')+'</p>'+
    '<p>'+tr('Štartuješ s troma životmi. Pád stojí jeden život. Každých 900 m ti zelená brána vráti jeden život, najviac do troch. Po poslednom páde sa jazda skončí.',
    'Start with three lives. Each crash costs one. Every 900 m a green arch restores one life up to three. Your last crash ends the ride.')+'</p>'+
    '<p>'+tr('Rozhoduje vzdialenosť. Tvoj rekord zostane na tomto zariadení. Ďalší pokus má rovnaké prekážky.',
    'Go for distance. Your best stays on this device. Every attempt follows the same course.')+'</p>';
}
function indexEvents(r){
  r.nextEvent=0;
  r.objects=events.filter(e=>e.type!=='rail'&&e.type!=='hazard').sort((a,b)=>a.d-b.d);
  r.ramps=events.filter(e=>e.type==='ramp');
  r.hazards=events.filter(e=>e.type==='hazard');
  r.rails=events.filter(e=>e.type==='rail');
}
function bankDistance(r){
  const meters=Math.floor(r.lastCrash??r.d);
  if(meters<=endlessBest)return;
  endlessBest=meters;
  try{localStorage.setItem(endlessKey,String(meters))}catch{r.saveFailed=true}
}
function endlessStats(r){
  return statRow(tr('Vzdialenosť','Distance'),num(r.lastCrash??r.d)+' m')+
    statRow(tr('Prejdené brány','Arches passed'),num(r.stage))+
    statRow(tr('Životy','Lives'),r.lives+' / 3')+
    statRow(tr('Čas','Time'),bestTime(r.stopTime??r.seconds));
}
function endlessStep(r){
  if(!r.lives){
    r.lastCrash=r.d;r.stopTime=r.seconds;
    bankDistance(r);
    return;
  }
  if(r.d<(r.stage+1)*300)return;
  r.stage++;
  // Recyklácia až po prejazde hranicou. Na ďalších 300 m už vidno
  // aj začiatok nasledujúceho bloku, kamera kreslí len blízke úseky.
  events=events.filter(e=>e.d>=r.stage*300).concat(endlessBlock(r.stage+1));
  indexEvents(r);
  bankDistance(r);
  const heal=r.stage%3===0&&r.lives<3;
  if(heal)r.lives++;
  if(!r.hit)say(heal?tr('+1 ŽIVOT','+1 LIFE'):num(r.stage*300)+' m',1);
  tone(heal?880:554,.22);
  if(heal)tone(1175,.31,.12);
}
function finishEndless(r){
  const better=Math.floor(r.lastCrash)>r.bestAtStart;
  dialog('finish',endlessName(),num(r.lastCrash)+' m',endlessStats(r)+
    statRow(tr('Skóre','Score'),num(r.score))+statRow(tr('Pády','Crashes'),r.falls)+
    '<p class="won">'+(better?tr('Nový rekord','New best'):tr('Rekord','Best'))+' · '+num(endlessBest)+' m</p>'+
    (r.saveFailed?'<p>'+tr('Rekord ostane len v tejto hre.','Best saved for this session only.')+'</p>':''),
    tr('Skúsiť znova','Try again'));
}
function endlessHud(r){
  const d=r.lastCrash??r.d;
  hudText('runName','◆'.repeat(r.lives)+'◇'.repeat(3-r.lives)+'   ·   '+num(r.stage+1));
  hudText('remaining',num(d)+' m');
  $('fill').style.transform='scaleX('+clamp(d/300-r.stage,0,1)+')';
}
// Jedna dávka trojuholníkov s terénom. Brána nemá kolízne stĺpy na trati.
function endlessGate(b,d){
  const x=piste(0,d),ink=0x143755,accent=d%900===0?0xd4ff46:0x53eafa;
  const panel=(a,z,l,h,t,color)=>b.quad([x+a,l,-d+t],[x+z,l,-d+t],[x+z,h,-d+t],[x+a,h,-d+t],color);
  for(const s of [-1,1]){
    panel(s*12.3,s*13,0,7.3,0,ink);
    for(let i=0;i<5;i++)panel(s*12.4,s*12.9,.45+i*1.32,1+i*1.32,.04,accent);
    for(let i=0;i<3;i++){
      const u=x+s*(3+i*1.5);
      b.tri([u+s,6.35,.04-d],[u+s,7.15,.04-d],[u,6.75,.04-d],accent);
    }
  }
  panel(-13,13,6.2,7.3,0,ink);panel(-13,13,6.2,6.32,.05,accent);
  for(let i=0;i<3;i++)panel(-1.3+i,-.7+i,6.45,7.05,.05,i<((d/300-1)%3+1)?accent:0x4275a0);
}
