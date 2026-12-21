'use strict';

// Osobitné jazdy si ukladajú len vlastné výsledky, bez zásahu do klubu a ducha.
const parkRide={
  events:parkEvents,build:buildPark,
  guide:()=>'<p>'+tr('Na trati Nad oblakmi kombinuj skoky, zábradlia a jazdu po stenách dvoch U-rámp. Tyrkysovú čiaru na stene prejdi a vráť sa do stredu.',
    'On Above the Clouds, combine jumps and rails with two halfpipes. Cross the turquoise line high on the wall, then carve back to the middle.')+'</p><p>'+
    tr('Získaj tri značky za jazdu. Dopadni po triku vo vzduchu, prejdi celé zábradlie a zvládni wallride. Za kompletnú trojicu dostaneš v cieli 3 000 bodov. Čas nehrá rolu.',
    'Collect three stamps in one run. Land an aerial trick, complete a rail and ride a wall. Get all three for a 3,000 point finish bonus. There is no time bonus.')+'</p>',
  begin(r){r.aerials=0;r.walls=0},
  marks(r){return Number(r.aerials>0)+Number(r.railsDone>0)+Number(r.walls>0)},
  stats(r){
    return statRow(tr('Skoky s trikom','Trick jumps'),num(r.aerials))+
      statRow(tr('Celé zábradlia','Full rails'),r.railsDone+' / '+r.maxRails)+
      statRow('Wallride',r.walls+' / 4');
  },
  hud(r,split){
    split.hidden=false;
    const mask=(r.aerials?1:0)|(r.railsDone?2:0)|(r.walls?4:0);
    if(mask===r.markMask)return;
    r.markMask=mask;
    split.classList.toggle('ahead',mask===7);
    split.textContent=[tr('Skok','Air'),'Rail',tr('Stena','Wall')].map((s,i)=>
      (mask&(1<<i)?'✓ ':'○ ')+s).join('   ');
  },
  finish(r){
    const bonus=this.marks(r)===3?3000:0;
    r.score+=bonus;
    const saved=saveRide(r.score);
    resultScreen(saved,num(r.score)+tr(' bodov',' points'),this.stats(r)+
      statRow(tr('Bonus za trojicu','All three bonus'),'+'+num(bonus))+
      statRow(tr('Pády','Crashes'),r.falls));
  }
};
const survivalRide={
  guide:()=>'<p>'+tr('Máš jediný život. Prejdi čo najďalej bez pádu. Pri náraze alebo zlom dopade sa meranie hneď zastaví. Šmyk po páde už metre nepridá.',
    'You have one life. Ride as far as you can without crashing. A collision or bad landing stops the meter immediately. Sliding after the crash adds no distance.')+'</p><p>'+
    tr('Každá trať má vlastný rekord v metroch. Dokonči ju bez pádu a získaš plnú vzdialenosť.',
    'Each course has its own distance record. Reach the finish without crashing to earn the full distance.')+'</p>',
  format:n=>num(n)+' m',
  crash(r){
    r.lastCrash=Math.min(Math.floor(r.d),courses[course].length-1);
    r.stopTime=r.seconds;
    r.savedDistance=saveRide(r.lastCrash);
  },
  stats(r){
    return statRow(tr('Prejdené','Distance'),num(r.lastCrash??r.d)+' / '+num(courses[course].length)+' m')+
      statRow(tr('Čas','Time'),bestTime(r.stopTime??r.seconds));
  },
  hud(r,split){
    split.hidden=false;
    const alive=r.lastCrash===undefined;
    split.classList.toggle('ahead',alive);
    hudText('split',(alive?tr('♥  1 život','♥  1 life'):tr('Koniec','Run over'))+'  ·  '+this.format(r.lastCrash??r.d));
  },
  finish(r){
    const win=r.lastCrash===undefined;
    resultScreen(win?saveRide(r.d):r.savedDistance,win?tr('Bez pádu!','Flawless run!'):this.format(r.lastCrash),
      (win?'':statRow(tr('Pád','Crash'),labelFor(r.crashReason)||tr('Náraz','Collision')))+
      this.stats(r)+statRow(tr('Skóre','Score'),num(r.score)),win);
  }
};
const rideTypes={
  free:{name:()=> 'Freestyle',color:'#d4ff46',icon:'peaks',hint:()=>tr('Triky, výzvy a tvoj duch','Tricks, challenges and your ghost')},
  escape:{name:escapeName,color:'#ffad66',icon:'slideSnow',hint:()=>tr('Ujdi lavíne až do cieľa','Beat the avalanche to the finish')},
  endless:{name:endlessName,fixed:0,color:'#67efff',icon:'gem',hint:()=>tr('Tri životy, nekonečný svah','Three lives, endless snow')},
  park:{name:()=> 'Freestyle Park',fixed:6,color:'#ffaccf',icon:'pop',rules:parkRide,
    hint:()=>tr('Skoky, zábradlia a dve U-rampy','Jumps, rails and two halfpipes')},
  survival:{name:()=>tr('Prežitie','Survival'),color:'#ff9c89',icon:'heart',rules:survivalRide,
    hint:()=>tr('Jeden život. Ako ďaleko dôjdeš?','One life. How far can you go?')},
  time:{name:()=>tr('Na čas','Time Attack'),color:'#77ebff',icon:'timer',rules:timeRide,
    hint:()=>tr('Vynechaná brána pridá 3 sekundy','Miss a gate, add 3 seconds')},
  night:{name:()=>tr('Nočná jazda','Night Ride'),color:'#bdadff',icon:'moon',rules:nightRide,
    hint:()=>tr('Kryštály zosilnia tvoju čelovku','Crystals power your headlamp')}
};
let rideId='free',challenge=null,previousCourse=0,escapeSelected=false,endlessSelected=false;
const rideName=()=>rideTypes[rideId].name();
const rideGuide=()=>challenge?challenge.guide():endlessSelected?endlessGuide():escapeGuide();
const chooseRide=escape=>selectRide(escape?'escape':'free');
const chooseEndless=()=>selectRide('endless');

function selectRide(id){
  if(mode!=='menu'||!rideTypes[id])return;
  if(ridePanel.open)ridePanel.close();
  if(id===rideId)return;
  if(rideTypes[rideId].fixed===undefined)previousCourse=course;
  rideId=id;challenge=rideTypes[id].rules??null;
  escapeSelected=id==='escape';endlessSelected=id==='endless';
  menu(previousCourse);
}
function openRides(){
  if(mode!=='menu'||ridePanel.open)return;
  const list=$('rideLibrary');
  list.replaceChildren();
  for(const [id,type] of Object.entries(rideTypes)){
    const button=document.createElement('button');
    button.id=id+'Mode';button.style.setProperty('--tint',type.color);
    button.setAttribute('aria-pressed',String(rideId===id));
    button.innerHTML='<svg aria-hidden="true"><use href="#'+type.icon+'"/></svg><span><b>'+
      type.name()+'</b>'+type.hint()+'</span><svg aria-hidden="true"><use href="#'+
      (rideId===id?'check':'right')+'"/></svg>';
    button.onclick=()=>selectRide(id);
    list.append(button);
  }
  ridePanel.showModal();ridePanel.scrollTop=0;
}
function showRideInfo(){
  pausedFrom='menu';
  dialog('help',labelFor(courses[course].name),rideName(),rideGuide(),tr('Rozumiem','Got it'));
}
const rideKey=()=>'frostline.mode.v1.'+rideId+'.'+course;
function readRide(){
  try{
    const n=Number(localStorage.getItem(rideKey()));
    if(Number.isSafeInteger(n)&&n>0)return n;
  }catch{}
  return 0;
}
function saveRide(value,lower=false){
  const best=readRide();
  if(!value||best&&(lower?value>=best:value<=best))return 'old';
  try{localStorage.setItem(rideKey(),String(value));return 'new'}catch{return 'failed'}
}
function resultScreen(saved,title,body,win=true){
  const tag=saved==='new'?tr('NOVÝ REKORD','NEW BEST'):labelFor(courses[course].name);
  dialog('finish',rideName()+'  /  '+tag,title,body+(saved==='failed'?'<p>'+
    tr('Výsledok sa nepodarilo uložiť.','Unable to save this result.')+'</p>':''),
    tr('Skúsiť znova','Try again'));
  (win?[392,494,587,784]:[147,98]).forEach((f,i)=>tone(f,.38,.12*i));
}
function updateRideChoice(){
  const special=rideId!=='free',type=rideTypes[rideId],fixed=type.fixed!==undefined;
  $('hints').firstElementChild.hidden=$('courseArrows').hidden=fixed;
  $('onlineToggle').hidden=endlessSelected||!!challenge;
  const menu=$('menu');
  menu.classList.toggle('endless',endlessSelected);
  menu.classList.toggle('escape',escapeSelected);
  menu.classList.toggle('challenge',!!challenge);
  menu.style.setProperty('--tint',type.color);
  for(const id of ['free','escape','endless'])$(id+'Ride').setAttribute('aria-pressed',String(id===rideId));
  $('modePicker').setAttribute('aria-pressed',String(!!challenge));
  $('brandText').textContent='SNOWBOARD   /   '+rideName().toUpperCase();
  $('ghostToggle').hidden=$('openGoals').hidden=special;
  $('escapeInfo').hidden=!special;
  if(!special)return;
  if(endlessSelected){endlessMenu();return}
  $('medal').textContent='';
  if(escapeSelected){
    $('best').textContent=escapeRecordText(escapeRecords[course]);
    $('fastest').textContent=tr('Náskok 42 m   ·   Ujdi až do cieľa','42 m head start   ·   Reach the finish');
    return;
  }
  const best=readRide();
  $('routeNo').textContent=rideName().toUpperCase();
  $('level').textContent=fixed?tr('2 U-RAMPY','2 HALFPIPES'):courseLabel();
  $('best').textContent=tr('Rekord ','Best ')+(best?(challenge.format?challenge.format(best):num(best)+tr(' b.',' pts')):'—');
  $('fastest').textContent=type.hint();
}
