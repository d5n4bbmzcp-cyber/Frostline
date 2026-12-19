'use strict';

const challenges=[
  [
    ['Nazbieraj 15 kryštálov',15,r=>r.gems],
    ['Preleť cez dva kruhy',2,r=>r.rings],
    ['Urob salto a dopadni na dosku',1,r=>r.flips]
  ],
  [
    ['Predveď otočku o 720° s grabom',1,r=>r.doubleGrab?1:0],
    ['Dokonči 8 trikov',8,r=>r.tricks],
    ['Získaj 9 500 bodov',9500,r=>r.score]
  ],
  [
    ['Preleť cez tri kruhy',3,r=>r.rings],
    ['Nazbieraj 30 kryštálov',30,r=>r.gems],
    ['Dojazdi do 90 sekúnd',1,r=>r.seconds<=90?1:0,r=>bestTime(r.seconds)]
  ],
  [
    ['Preleť cez päť kruhov',5,r=>r.rings],
    ['Spoj salto a otočku v jednom skoku',1,r=>r.cork?1:0],
    ['Zvládni štyri skoky so saltom',4,r=>r.flips]
  ],
  [
    ['Nazbieraj 28 kryštálov v tiesňave',28,r=>r.gems],
    ['Preleť cez tri kruhy',3,r=>r.rings],
    ['Prejdi slalom bez pádu',1,r=>r.falls===0?1:0]
  ],
  [
    ['Prejdi 60 m po zábradliach',60,r=>Math.floor(r.railMeters)],
    ['Dokonči štyri jazdy po zábradlí',4,r=>r.railsDone],
    ['Predveď 12 trikov',12,r=>r.tricks]
  ],
  [
    ['Zvládni šesť čistých dopadov',6,r=>r.cleanLandings],
    ['Preleť cez sedem kruhov',7,r=>r.rings],
    ['Urob päť sált',5,r=>r.flips]
  ],
  [
    ['Prejdi kalderu do 75 sekúnd',1,r=>r.seconds<=75?1:0,r=>bestTime(r.seconds)],
    ['Nazbieraj 32 kryštálov',32,r=>r.gems],
    ['Predveď otočku o 720° s grabom',1,r=>r.doubleGrab?1:0]
  ],
  [
    ['Dokonči dve jazdy po zábradlí',2,r=>r.railsDone],
    ['Nazbieraj 30 kryštálov',30,r=>r.gems],
    ['Preleť cez štyri kruhy',4,r=>r.rings]
  ]
];
const challengeTotal=challenges.reduce((n,row)=>n+row.length,0);
const requirements=[[0,0,0,1,3,6],[0,0,0,2,4,8]];
const symbol=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function loadClub(){
  let saved={};
  try{saved=JSON.parse(localStorage.getItem('frostline.club.v1')||'{}')||{}}catch{}
  const best=challenges.map((row,i)=>row.map(([,goal],j)=>{
    const value=saved.best?.[i]?.[j];
    return Number.isInteger(value)?clamp(value,0,goal):0;
  }));
  const total=countStars(best);
  const look=requirements.map((prices,i)=>{
    const n=saved.look?.[i];
    return Number.isInteger(n)&&prices[n]<=total?n:0;
  });
  const last=Number.isInteger(saved.last)&&courses[saved.last]?saved.last:courses.length-1;
  return {best,look,last,showGhost:saved.showGhost!==false};
}
function countStars(best){
  return challenges.reduce((count,row,i)=>count+row.filter(([,goal],j)=>best[i][j]>=goal).length,0);
}
function saveClub(){
  try{localStorage.setItem('frostline.club.v1',JSON.stringify(club))}
  catch{canSave=false}
}
function completeChallenges(r){
  const before=countStars(club.best), winners=[];
  challenges[course].forEach(([name,goal,measure],j)=>{
    const old=club.best[course][j];
    const current=clamp(measure(r),0,goal);
    if(current===goal&&old<goal)winners.push(name);
    club.best[course][j]=Math.max(old,current);
  });
  saveClub();
  const after=countStars(club.best), unlocks=[];
  [OUTFITS,BOARDS].forEach((items,i)=>items.forEach((v,j)=>{
    const price=requirements[i][j];
    if(price>before&&price<=after)unlocks.push(labelFor(v.name));
  }));
  if(winners.length===0)return '';
  return '<p class="won">★ &nbsp; '+tr('Splnené výzvy','Challenges completed')+' &nbsp; +'+winners.length+
    (unlocks.length?'<br>'+tr('Odomknutá výbava · ','Gear unlocked · ')+unlocks.join(', '):'')+'</p>';
}
function courseLabel(){
  const digits=n=>String(n).padStart(2,'0');
  return tr('TRAŤ ','COURSE ')+digits(course+1)+' / '+digits(courses.length);
}
function showGoals(){
  const rows=challenges[course], values=club.best[course];
  const cards=rows.map(([name,goal],i)=>{
    const done=values[i]>=goal;
    const value=done?symbol('check'):num(values[i])+' / '+num(goal);
    return '<div class="task '+(done?'done':'')+'"><span>'+labelFor(name)+'</span><b>'+value+'</b></div>';
  }).join('');
  const n=countStars(club.best);
  const next=nextReward(n);
  dialog('goals','★  '+n+' / '+challengeTotal+tr('  ·  VÝZVY','  ·  CHALLENGES'),labelFor(courses[course].name),
    '<div class="pages"><button aria-label="'+tr('Predošlá trať','Previous course')+'" id="prevGoals">'+symbol('left')+'</button>'+
    courseLabel()+
    '<button aria-label="'+tr('Ďalšia trať','Next course')+'" id="nextGoals">'+symbol('right')+'</button></div>'+
    cards+'<p>'+tr('Každú úlohu splň v jednej jazde. Výsledok sa uloží v cieli.',
      'Complete each challenge in a single run. Progress is saved at the finish line.')+'</p>'+
    '<p class="prize">'+(next?tr('Ďalšia odmena &nbsp; · &nbsp; ','Next reward &nbsp; · &nbsp; ')+next:tr('Všetka výbava je odomknutá!','All gear unlocked!'))+'</p>',
    tr('Jazdiť na tejto trati','Ride this course'));
  $('prevGoals').onclick=()=>cycleGoals(-1);
  $('nextGoals').onclick=()=>cycleGoals(1);
}
function cycleGoals(change){
  course=(course+courses.length+change)%courses.length;
  showGoals();
}
function nextReward(n){
  let next=Infinity,label='';
  [OUTFITS,BOARDS].forEach((items,i)=>items.forEach((v,j)=>{
    const price=requirements[i][j];
    if(price>n&&price<next){
      label=(i?tr('Doska ','Board '):tr('Odev ','Outfit '))+labelFor(v.name)+tr(' za ',' for ')+price+' ★';
      next=price;
    }
  }));
  return label;
}
function bestTime(s){
  const hundredths=Math.round(s*100);
  return Math.floor(hundredths/6000)+':'+String(Math.floor(hundredths/100)%60).padStart(2,'0')+
    tr(',','.')+String(hundredths%100).padStart(2,'0');
}
function updateClub(){
  const best=ghost.best(course);
  $('goalTotal').textContent=countStars(club.best)+'/'+challengeTotal;
  $('fastest').textContent=best?tr('Najlepší čas  ','Best time  ')+bestTime(best)+tr('    ·    Duch ','    ·    Ghost ')+(club.showGhost?tr('zapnutý','on'):tr('vypnutý','off')):'';
  const btn=$('ghostToggle');
  btn.setAttribute('aria-pressed',String(club.showGhost));
  btn.title=tr('Duch najrýchlejšej jazdy (T) • ','Fastest run ghost (T) • ')+(club.showGhost?tr('zapnutý','on'):tr('vypnutý','off'));
}
function toggleGhost(){
  club.showGhost=!club.showGhost;
  updateClub();saveClub();$('ghostToggle').blur();
  tone(club.showGhost?720:415,.14);
  if(mode==='ride')say(!club.showGhost?tr('DUCH VYPNUTÝ','GHOST OFF'):ghost.best(course)?tr('DUCH ZAPNUTÝ','GHOST ON'):tr('DOKONČ PRVÚ JAZDU','FINISH YOUR FIRST RUN'),.85);
}
function updateSplit(r){
  const label=$('split');
  const delta=club.showGhost&&r.ready<=0?ghost.delta(r):null;
  label.hidden=delta==null;
  if(label.hidden)return;
  label.classList.toggle('ahead',delta<-.005);
  const sign=Math.abs(delta)<.005?'':delta<0?'−':'+';
  label.textContent=tr('Duch   ','Ghost   ')+sign+decimal(Math.abs(delta),2)+' s';
}

function pauseTasks(r){
  return '<p class="subhead">'+tr('VÝZVY V TEJTO JAZDE','RUN CHALLENGES')+'</p>'+challenges[course].map(([label,goal,measure,progress])=>{
    const value=measure(r);
    const count=progress?progress(r):num(Math.min(goal,value))+' / '+num(goal);
    return '<div class="task"><span>'+labelFor(label)+'</span><b>'+count+'</b></div>';
  }).join('');
}
let selection=[0,0],focusedItem=0,rotation=0,rotationGoal=0;
function garage(){
  selection=club.look.slice();focusedItem=0;rotation=rotationGoal=0;
  setMode('garage');showEquipment();
}
function showEquipment(){
  const stars=countStars(club.best);
  rider.setStyle(...selection);
  $('options').innerHTML=[OUTFITS,BOARDS].map((items,i)=>{
    const swatches=items.map(({name,colors},j)=>{
      const locked=requirements[i][j]>stars;
      const title=labelFor(name)+(locked?' • '+requirements[i][j]+' ★':'');
      const bg='linear-gradient(120deg,'+colors[0]+' 49%,'+colors[1]+' 50% 77%,'+colors[2]+' 78%)';
      return '<button data-line="'+i+'" data-item="'+j+'" class="swatch" aria-label="'+title+
        '" title="'+title+'" aria-pressed="'+(selection[i]===j)+'" style="background:'+bg+'">'+
        (locked?symbol('lock'):selection[i]===j?symbol('check'):'')+'</button>';
    }).join('');
    return '<div class="kit '+(i===focusedItem?'current':'')+'"><div class="kitName"><span>'+
      (i?tr('DOSKA','BOARD'):tr('OBLEČENIE','OUTFIT'))+'</span><b>'+labelFor(items[selection[i]].name)+'</b></div><div class="swatches">'+swatches+'</div></div>';
  }).join('');
  const need=Math.max(...selection.map((v,i)=>requirements[i][v]));
  $('equipInfo').textContent=need>stars?tr('Ukážka  ·  Potrebuješ ','Preview  ·  You need ')+need+tr(' ★, máš ',' ★, you have ')+stars+' ★':'★  '+stars+'/'+challengeTotal+tr('   ·   Ďalšiu výbavu získaš vo výzvach','   ·   Complete challenges to unlock gear');
  if(stars>=8)$('equipInfo').textContent='★  '+stars+'/'+challengeTotal+tr('   ·   Všetka výbava je odomknutá','   ·   All gear unlocked');
  $('equip').disabled=need>stars;
  for(const btn of document.querySelectorAll('.swatch')){
    btn.onclick=()=>chooseKit(Number(btn.dataset.line),Number(btn.dataset.item));
  }
}
function chooseKit(i,v){
  focusedItem=i;selection[i]=(v+requirements[i].length)%requirements[i].length;
  showEquipment();tone(390+selection[i]*65,.11);
}
function closeGarage(use){
  if(use&&$('equip').disabled)return;
  if(use){club.look=selection.slice();saveClub();tone(685,.2)}
  rider.setStyle(...club.look);rotation=rotationGoal=0;
  setMode('menu');
}
function kitKey(code){
  if(code==='Escape'||code==='KeyG')closeGarage(false);
  if(code==='ArrowUp'||code==='ArrowDown'){focusedItem=1-focusedItem;showEquipment()}
  if(code==='ArrowLeft'||code==='ArrowRight')chooseKit(focusedItem,selection[focusedItem]+(code==='ArrowLeft'?-1:1));
  if(code==='KeyR')rotationGoal+=Math.PI/2;
}
function setupClub(){
  $('openGarage').onclick=garage;
  $('openGoals').onclick=showGoals;
  $('ghostToggle').onclick=toggleGhost;
  $('equip').onclick=()=>closeGarage(true);
  $('cancelEquip').onclick=()=>closeGarage(false);
  $('rotateLook').onclick=()=>{rotationGoal+=Math.PI/2;$('rotateLook').blur()};
  rider.setStyle(...club.look);
}
