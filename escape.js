'use strict';

// Únik je samostatný pokus. Nezapisuje postup, body ani ducha do voľnej jazdy.
let escapeSelected=false;
const escapeKey=id=>'frostline.escape.v1.'+id;
const escapeRecords=courses.map((c,id)=>{
  try{
    const b=JSON.parse(localStorage.getItem(escapeKey(id)));
    if(b&&Number.isInteger(b.meters)&&b.meters>0&&b.meters<=c.length&&
      Number.isFinite(b.seconds)&&b.seconds>0)return b;
  }catch{}
  return null;
});
const escapeName=()=>tr('Únik pred lavínou','Avalanche Escape');
const escapeGap=42;

function chooseRide(escape){
  if(mode!=='menu')return;
  escapeSelected=escape;
  if(endlessSelected){
    endlessSelected=false;
    menu(previousCourse);return;
  }
  updateMenuLabels();
}
function updateRideChoice(){
  const special=escapeSelected||endlessSelected;
  $('hints').firstElementChild.hidden=endlessSelected;
  $('courseArrows').hidden=$('onlineToggle').hidden=endlessSelected;
  $('menu').classList.toggle('endless',endlessSelected);
  $('endlessRide').setAttribute('aria-pressed',String(endlessSelected));
  $('freeRide').setAttribute('aria-pressed',String(!special));
  $('escapeRide').setAttribute('aria-pressed',String(escapeSelected));
  $('menu').classList.toggle('escape',escapeSelected);
  $('brandText').textContent=escapeSelected?'SNOWBOARD   /   '+escapeName().toUpperCase():'SNOWBOARD   /   FREESTYLE';
  $('ghostToggle').hidden=$('openGoals').hidden=special;
  $('escapeInfo').hidden=!special;
  if(endlessSelected){endlessMenu();return}
  if(!escapeSelected)return;
  const best=escapeRecords[course];
  $('medal').textContent='';
  $('best').textContent=escapeRecordText(best);
  $('fastest').textContent=tr('Náskok 42 m   ·   Ujdi až do cieľa','42 m head start   ·   Reach the finish');
}
function escapeRecordText(best){
  if(!best)return tr('Prvý pokus','First attempt');
  if(best.meters===courses[course].length)return tr('Najlepší čas ','Best time ')+bestTime(best.seconds);
  return tr('Najďalej ','Furthest ')+num(best.meters)+' m';
}
function escapeGuide(){
  return '<p>'+tr('Vyštartuješ s náskokom 42 m. Lavína postupne zrýchľuje. Ak ťa dobehne, pokus končí. Pri páde máš ešte šancu, kým ti zostáva náskok.',
    'You start 42 m ahead of the avalanche. It keeps accelerating. A fall costs time, but you can recover until the snow catches you.')+'</p>'+
    '<p>'+(touch.enabled?tr('Na snehu posuň páčku hore. Plný adrenalín aktivuj ťuknutím na ŠTART.',
      'Push the stick up on snow. Tap GO when adrenaline is full.'):
      tr('Na snehu drž W alebo ↑. Plný adrenalín aktivuj Shiftom.',
      'Hold W or ↑ on snow. Press Shift when adrenaline is full.'))+' '+
    tr('Sleduj náskok v metroch. Pri oranžovej výstrahe využi kruh alebo adrenalín.',
      'Watch your lead in meters. When the warning turns orange, aim for a ring or use adrenaline.')+'</p>'+
    '<p>'+tr('Počíta sa najdlhší únik na každej trati. Po prvom dojazde rozhoduje najlepší čas. Výzvy a rekordy voľnej jazdy zostanú samostatné.',
      'Each course tracks your furthest escape. Once you finish, beat your best time. Freestyle challenges and records stay separate.')+'</p>';
}
function showEscapeInfo(){
  pausedFrom='menu';
  dialog('help',labelFor(courses[course].name),endlessSelected?endlessName():escapeName(),
    endlessSelected?endlessGuide():escapeGuide(),tr('Rozumiem','Got it'));
}
function beginEscape(r){
  r.avalanche={time:0,gap:escapeGap,front:-escapeGap,result:'',pressure:0,pulse:0};
}
function escapeStep(r,dt){
  const a=r.avalanche,c=courses[course];
  // Krok končiaci v cieli započítame iba po cieľovú čiaru. Lavína beží
  // podľa vlastných hodín aj vtedy, keď jazdec spomalí alebo spadne.
  const overshoot=Math.max(0,r.d-c.length)/Math.max(1,r.vd);
  const elapsed=dt-clamp(overshoot,0,dt);
  a.time+=elapsed;
  const progress=clamp(a.time*c.speed/c.length,0,1.25);
  // Z pokoja sa sneh rozbieha niekoľko sekúnd, aby aj na strmej trati
  // stihol jazdec získať rýchlosť pred prvou prekážkou.
  // Užšie trate vyžadujú viac brzdenia. Pri veľkom náskoku sa prúd snehu
  // zrýchli, no jeho poloha sa nikdy neposunie skokom.
  const pace=c.width<=9?.86:c.width<=11?.93:1;
  const surge=clamp((a.gap-65)*.20,0,c.speed*.34);
  const speed=mix(9,c.speed*pace*(.76+.48*progress),Math.min(1,a.time/6))+surge;
  a.front+=speed*elapsed;
  a.gap=Math.min(c.length,r.d)-a.front;
  a.pressure=clamp(1-a.gap/78,.22,1)*Math.min(1,a.time*1.6);
  if(a.gap<=0){
    a.gap=0;a.result='caught';
  }else if(r.d>=c.length){
    a.result='escaped';
    r.seconds=a.time;
  }else if(a.gap<18){
    a.pulse-=dt;
    if(a.pulse<=0){
      tone(131,.14,0,'triangle');tone(98,.18,.12,'triangle');
      a.pulse=.42+a.gap*.04;
    }
  }else a.pulse=0;
}
function escapeStats(r){
  return statRow(tr('Prejdené','Distance'),num(r.d)+' / '+num(courses[course].length)+' m')+
    statRow(tr('Čas','Time'),bestTime(r.seconds))+
    statRow(tr('Náskok','Lead'),Math.ceil(r.avalanche.gap)+' m');
}
function finishEscape(r){
  const win=r.avalanche.result==='escaped',length=courses[course].length;
  const meters=win?length:Math.min(length-1,Math.floor(r.d));
  const previous=escapeRecords[course];
  const improved=!previous||meters>previous.meters||win&&meters===previous.meters&&r.seconds<previous.seconds;
  let saved=true;
  if(improved){
    const best={meters,seconds:r.seconds};
    escapeRecords[course]=best;
    try{localStorage.setItem(escapeKey(course),JSON.stringify(best))}catch{saved=false}
  }
  dialog('finish',escapeName()+'  /  '+labelFor(courses[course].name),
    win?tr('Unikol si!','You escaped!'):tr('Lavína ťa dobehla','Caught!'),
    escapeStats(r)+statRow(tr('Pády','Crashes'),r.falls)+statRow(tr('Skóre','Score'),num(r.score))+
    '<p class="won">'+(improved?tr('Nový rekord  ·  ','New record  ·  '):'')+escapeRecordText(escapeRecords[course])+'</p>'+
    (saved?'':'<p>'+tr('Rekord platí len do zatvorenia hry.','Record saved for this session only.')+'</p>'),
    tr('Skúsiť znova','Try again'));
  if(win)[392,494,587,784].forEach((f,i)=>tone(f,.38,.12*i));
  else{snowSound('fall');tone(147,.45,0,'triangle');tone(98,.58,.17,'triangle')}
}
