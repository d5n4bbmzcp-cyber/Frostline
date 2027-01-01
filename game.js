'use strict';
const $=id=>document.getElementById(id);
let renderer;
try{
  renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:true,powerPreference:'high-performance'});
}catch(err){$('error').hidden=false;throw err}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,225);
const hemi=new T.HemisphereLight(0xfffaff,0xacc7ff,1.9);
const sun=new T.DirectionalLight(0xffedd5,2.4);
sun.position.set(-5,9,4);scene.add(hemi,sun);
const rider=makeRider(scene), track=makeTracks(scene), powder=makePowder(scene);
const railSparks=makeRailSparks(scene),rushTrail=makeRushTrail(scene);
const avalancheCloud=makeAvalanche(scene);
const shadow=new T.Mesh(new T.CircleGeometry(1,24),
  new T.MeshBasicMaterial({color:0x274b89,transparent:true,opacity:.38}));
scene.add(shadow);shadow.rotation.x=-Math.PI/2;
const snowData=new Float32Array(660*3);
const drift=Float32Array.from({length:snowData.length/3},(_,i)=>1.9+Math.sin(i));
const snowfall=Float32Array.from({length:snowData.length/3},(_,i)=>1.35+i%4*.53);
for(let i=0;i<snowData.length;i++)snowData[i]=Math.random()*40;
const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.BufferAttribute(snowData,3));
const snow=new T.Points(snowGeo,new T.PointsMaterial({color:0xffffff,size:.048,transparent:true,opacity:.8}));
snow.frustumCulled=false;scene.add(snow);

const ghost=makeGhost(scene),club=loadClub();
let course=club.last,mode='menu',world,events,sections,run,pausedFrom,clock=0;
let rival=null;
let records=courses.map(()=>0),canSave=true;
try{records=records.map((_,i)=>Math.max(0,parseInt(localStorage.getItem('frostline.score.'+i))||0))}
catch{canSave=false}
const keys=new Set(),onlinePanel=$('onlinePanel'),ridePanel=$('ridePanel');
const touch=makeTouchControls(triggerTrick);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const medals=['Bronz','Striebro','Zlato'];
const goals=courses.map(c=>c.medals);
function medal(score){
  const count=goals[course].filter(n=>score>=n).length;
  return count?labelFor(medals[count-1]):'';
}
const pressed=code=>keys.has(code)||touch.held(code);
const held=(code,alternate)=>pressed(code)||!!alternate&&pressed(alternate);
const ease=(v,target,s,dt)=>mix(v,target,1-Math.exp(-s*dt));
function layout(){
  const w=innerWidth,h=innerHeight;
  const maxPixels=touch.enabled?1350000:2950000;
  renderer.setPixelRatio(Math.min(touch.enabled?1.55:1.75,devicePixelRatio,Math.sqrt(maxPixels/(w*h))));
  renderer.setSize(w,h,false);camera.aspect=w/h;
  const preview=mode==='menu'||mode==='garage'||mode==='goals'||(mode==='help'&&pausedFrom==='menu');
  camera.fov=preview?(mode==='garage'?53:49):56;
  const portrait=w/h<=1.1;
  // Na krátkom displeji nechaj pod doskou priestor pre oba palce.
  const compact=touch.enabled&&portrait?clamp((790-h)/230,0,1):0;
  const raise=preview?(w/h<.65?.156+.095*compact:.25):touch.enabled?.035+.045*compact:0;
  camera.setViewOffset(w,h,preview?-w*(portrait?.032:.207):0,portrait?h*raise:0,w,h);
  camera.updateProjectionMatrix();
  if(!lost&&mode!=='menu'&&mode!=='ride')renderer.render(scene,camera);
}
function generate(){
  if(courses[course].layout)return generateTrail(course);
  const c=courses[course],rng=randomStream(624+course*545),list=[];
  const add=(type,d,offset)=>list.push({type,d,x:piste(course,d)+offset,offset,done:false});
  const gap=c.gap;
  for(let i=0,d=48;d<c.length-44;i++,d+=gap){
    const jump=i%(course===3?2:3)===0;
    const lane=i===0?0:(rng()>.5?1:-1)*Math.floor(rng()*(c.width-(jump?5:3)));
    for(let j=0;j<3;j++)add('gem',d-27+j*7,lane);
    if(jump){
      add('ramp',d,lane);
      const ringD=d+14;
      const center=clamp(4.5+hill(course,d)+14*slope(course,d)-hill(course,ringD),3.7,5.75);
      list.push({type:'ring',d:ringD,x:piste(course,d)+lane,center,done:false});
      for(const s of [-1,1]) add('pine',d,s*(c.width-1.6));
    }else{
      const positions=course===0?[-7,0,7]:course===3?[-9,-3,3,9]:[-6,0,6];
      for(const p of positions){
        if(Math.abs(p-lane)>3 && (course!==0||rng()<.81))add(rng()>.47?'rock':'pine',d,p);
      }
      if(course===2)add('rock',d+18,lane>0?-4:4);
    }
  }
  return placeRails(list,course);
}
function makeRamp(e,b){
  const x=e.x,z=-e.d,w=RAMP.width;
  const p=(u,v,h=0)=>[x+u,rampHeight(v)+h,z+v];
  for(let i=0;i<14;i++){
    const a=i/2,bottom=a+.5;
    b.quad(p(-w,a),p(w,a),p(w,bottom),p(-w,bottom),0x92e9ff);
    for(const dir of [-1,1]){
      const u=w*dir, inner=u-dir*.24;
      b.quad(p(u,a),p(u,bottom),[x+u,0,z+bottom],[x+u,0,z+a],0x275389);
      b.quad(p(u,a,.012),p(inner,a,.012),p(inner,bottom,.012),p(u,bottom,.012),0xff5436);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const v=1+j*1.72;
      b.quad(p(0,v,.025),p(1.64*s,v+.93,.025),p(1.64*s,v+1.53,.025),p(0,v+.6,.025),0x173b6d);
    }
  }
  b.quad(p(-w,0),p(w,0),[x+w,0,z],[x-w,0,z],0x275389);
}
function finishGate(group,c,b){
  const gate=node(group,piste(course,c.length),hill(course,c.length),-c.length),w=c.width+3;
  for(const s of [-1,1])box(gate,0xff5029,s*w,3,0,.58,6,.64,true);
  box(gate,0x0e2842,0,6.6,0,w*2+.58,2,.6,true);
  for(let i=-w;i<w;i++)for(let row=0;row<2;row++){
    // Šachovnica kopíruje sklon snehu a zdieľa geometriu s traťou.
    const x=gate.position.x+i,z=row-c.length;
    b.quad([x,.036,z-.5],[x+1,.036,z-.5],[x+1,.036,z+.5],[x,.036,z+.5],
      (i+row)%2===0?0xffffff:0x132d4f);
  }
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;
  const g=cv.getContext('2d');g.fillStyle='#d4ff46';g.textAlign='center';
  g.font='italic 900 105px sans-serif';g.fillText(escapeSelected?tr('ÚNIK','ESCAPE'):tr('CIEĽ','FINISH'),256,105);
  const plane=new T.Mesh(new T.PlaneGeometry(7,1.82),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true}));
  plane.position.set(0,6.57,.32);gate.add(plane);
}
// Obe farebné vrstvy kryštálu sa pohybujú spolu. Ich vrcholy stačí
// zostaviť raz a kresliť jediným volaním aj pri viacerých úsekoch.
function crystalGeometry(){
  const vertices=[],colors=[];
  function layer(geometry,color){
    const p=geometry.attributes.position;
    const c=new T.Color(color);
    for(let i=0;i<p.count;i++){
      vertices.push(p.getX(i),p.getY(i),p.getZ(i));
      colors.push(c.r,c.g,c.b);
    }
  }
  layer(new T.OctahedronGeometry(.56).scale(.76,1.21,.76),0xffae05);
  layer(new T.OctahedronGeometry(.42).scale(.89,1.31,.89).rotateY(.785).translate(0,.07,0),0xffec54);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return keepGeometry(geometry);
}
const gemShape=crystalGeometry(),gemPaint=new T.MeshBasicMaterial({vertexColors:true});
palette.set('crystal',gemPaint);
function addSection(s){
  const group=node(world), b=new Batch(), c=courses[course];
  createSection(group,course,s);
  const gems=[],obstacles=[],rings=[],hazards=[];
  for(const e of events){
    // Dlhá prekážka musí zostať v scéne, kým kamera neprejde jej koniec.
    const sectionD=e.end??e.d;
    if(sectionD<s||sectionD>=s+60)continue;
    const x=e.x,z=-e.d;
    if(e.type==='hazard'){buildHazard(group,e);hazards.push(e)}
    else if(e.type==='ramp')makeRamp(e,b);
    else if(e.type==='rail')buildRail(b,e);
    else if(e.type==='ring'){buildRing(group,e);rings.push(e)}
    else if(e.type==='gem'){
      e.obj=new T.Mesh(gemShape,gemPaint);
      e.baseY=hill(course,e.d)+1.12;
      e.obj.position.set(x,e.baseY,z);
      group.add(e.obj);
      b.oval(x,.026,z,.34,.22,c.shade);
      gems.push(e);
    }else{
      b.oval(x+.54,.023,z+.37,1.47,.85,c.shade,.25);
      const block=new Batch();
      if(e.type==='pine')tree(block,x,0,z,4.35,c,randomStream(e.d*421));
      else rock(block,x,z,1.07,c);
      const obj=block.mesh(group,course);
      obstacles.push({e,obj});
    }
  }
  if(endlessSelected&&s>0&&s%300===0)endlessGate(b,s);
  if(challenge?.build)challenge.build(b,s);
  buildSurfaces(b,course,s);
  buildShortcut(b,course,s);
  buildPipe(b,course,s);
  if(!endlessSelected&&s<=c.length&&s+60>c.length)finishGate(group,c,b);
  b.mesh(group,course);
  const cable=(s%360===0)?lift(group,course,s+58):null;
  sections.set(s,{group,gems,cable,obstacles,rings,hazards});
}
function stream(d){
  const start=Math.floor((d-12)/60)*60;
  for(const [s,section] of sections){
    if(s<start){
      for(const e of section.gems)e.obj=null;
      for(const e of section.hazards)e.obj=null;
      for(const e of section.rings){e.obj=null;e.beads=null}
      disposeGroup(section.group);sections.delete(s);
    }
  }
  const horizon=rideId==='night'?135:165;
  for(let s=start;s<d+horizon;s+=60)if(!sections.has(s))addSection(s);
  for(const {gems,cable,obstacles,rings,hazards} of sections.values()){
    for(const e of hazards)paintHazard(e,d);
    updateRings(rings,clock,d);
    if(cable)cable(clock);
    // Prekážka po prejazde nekryje kameru za jazdcom.
    for(const {e,obj} of obstacles) {
      const passed=d-e.d;
      obj.visible=passed<.45||!run||Math.abs(e.x-run.camX)>1.65;
    }
    for(const e of gems){
      e.obj.visible=!e.done;
      if(e.done)continue;
      e.obj.rotation.y=clock*2.7+e.d;
      e.obj.position.y=e.baseY+.135*Math.sin(clock*3+e.d);
    }
  }
}
function resetWorld(){
  if(world)disposeGroup(world);
  world=node(scene);sections=new Map();
  events=challenge?.events?challenge.events():endlessSelected?endlessBlock(0).concat(endlessBlock(1)):addHazards(addShortcut(generate(),course),course);
  challenge?.prepare?.(course,events);
  setNight(rideId==='night');
  rushTrail(null);track(0,0,false,true);stream(0);
}
function setMode(m){
  cancelRestart();
  mode=m;keys.clear();touch.reset();syncAudio();
  if(run)run.flipHold=0;
  const preview=m==='menu'||m==='garage'||m==='goals'||(m==='help'&&pausedFrom==='menu');
  const dialog=['pause','help','finish','goals'].includes(m);
  $('brand').hidden=$('shade').hidden=!preview;
  $('menu').hidden=$('hints').hidden=m!=='menu';
  document.body.dataset.mode=m;
  $('garage').hidden=$('rotateLook').hidden=m!=='garage';
  $('ghostToggle').hidden=m==='garage'||rideId!=='free';
  $('hud').hidden=preview||dialog;
  if(m!=='ride')ghost.hide();
  $('tools').hidden=dialog||m==='garage';$('stop').hidden=preview;$('help').hidden=!preview;
  $('veil').hidden=!dialog;
  $('veil').dataset.screen=m;
  $('rideOptions').hidden=m==='finish'&&rideId!=='free';
  $('onlineFinish').hidden=m!=='finish'||!!challenge||run.endless||(run.escape?run.avalanche.result!=='escaped':run.score<=0);
  $('veil').querySelector('section').scrollTop=0;
  $('content').scrollTop=0;
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  layout();
}
function menu(next=course){
  rival=null;
  if(mode==='pause'&&run.endless)bankDistance(run);
  course=rideTypes[rideId].fixed??((next+courses.length)%courses.length);
  updateMenuLabels();resetWorld();setMode('menu');
}
function updateMenuLabels(){
  const c=courses[course];
  $('routeNo').textContent=courseLabel();
  $('route').textContent=labelFor(c.name);$('level').textContent=labelFor(c.level).toUpperCase();
  $('length').textContent=num(c.length)+' m';
  $('best').textContent=tr('Rekord ','Best ')+(records[course]?num(records[course])+tr(' b.',' pts'):'—');
  $('medal').textContent=medal(records[course]);
  updateClub();updateRideChoice();
}
function start(){
  if(run?.endless&&mode!=='menu')bankDistance(run);
  $('reward').textContent='';
  $('scoreTitle').textContent=rideId==='time'?tr('ČAS','TIME'):tr('SKÓRE','SCORE');
  run={...boardState(course),challenge,escape:escapeSelected,endless:endlessSelected,chain:0,score:0,gems:0,seconds:0,combo:1,tricks:0,
    falls:0,notice:0,maxGems:0,ready:1.55,
    rings:0,maxRings:0,ringFlash:0,flips:0,cork:false,doubleGrab:false,
    flipAngle:0,flipBuffer:0,flipping:false,didFlip:false};
  // Zaokrúhli čas na najbližší fyzikálny krok. Pri 60 Hz sa tak po
  // zaokrúhlení času snímky nestrieda jeden krok s tromi krokmi.
  accumulator=STEP*.5;
  resetWorld();
  indexEvents(run);
  // Pri rozvetvení je možné dokončiť len jednu z paralelných koľají.
  run.maxRails=new Set(run.rails.map(e=>e.d)).size;
  if(challenge)challenge.begin?.(run);
  else if(run.endless)Object.assign(run,{stage:0,lives:3,bestAtStart:endlessBest});
  else if(run.escape)beginEscape(run);
  else{club.last=course;saveClub();ghost.start(course,run)}
  run.maxRings=events.filter(e=>e.type==='ring').length;
  run.maxGems=events.filter(e=>e.type==='gem').length;
  $('notice').classList.remove('longTrick');
  $('notice').textContent='';$('runName').textContent=labelFor(courses[course].name);
  setMode('ride');tone(330,.22);tone(495,.19,.55);tone(660,.25,1.1);
  hud();
}
function dialog(m,kicker,title,content,label){
  $('kicker').textContent=kicker;$('heading').textContent=title;
  $('content').innerHTML=content;$('ok').textContent=label;$('back').hidden=m==='help';
  setMode(m);
}
function help(){
  pausedFrom=mode;
  dialog('help',tr('FROSTLINE  /  OVLÁDANIE','FROSTLINE  /  CONTROLS'),tr('Ako hrať','How to play'),
    (rideId==='free'?'':rideGuide())+(touch.enabled?touchGuide():desktopGuide())+rushGuide(),tr('Rozumiem','Got it'));
}
function desktopGuide(){
  if(language==='en')return '<div>Carve <b>← → &nbsp; / &nbsp; A D</b></div><div>Speed up or brake <b>↑ ↓ &nbsp; / &nbsp; W S</b></div>'+
    '<div>Jump or pop off a ramp <b>Space</b></div><div>Spin in the air <b>Q or E</b></div>'+
    '<div>Frontflip in the air <b>Hold W or ↑</b></div><div>Backflip in the air <b>Hold S or ↓</b></div>'+
    '<div>Instant flip <b>F</b></div><div>Race your ghost <b>T</b></div>'+
    '<div>Grab the board <b>Hold X</b></div><div>Nose / tail in the air <b>X + ↑ / ↓</b></div>'+
    '<div>Pause <b>P</b></div><div>Restart <b>Hold R for 3 seconds</b></div>'+
    '<p>In the air, hold X with W or ↑ for a Nose Grab, or with S or ↓ for a Tail Grab. Release the direction when the meter fills. Land on your board to score.</p>'+
    '<p>Blue ramps launch you automatically. Press Space at the lip for extra height. Fly through rings for a speed boost. To combine tricks, press F and hold Q or E at takeoff.</p>'+
    '<p>Start flips and spins at takeoff. Line up your board with your direction of travel before landing. Missing by more than 35° or leaving a trick unfinished ends your combo.</p>'+
    '<p>Ride straight onto orange rails. Tap the arrow keys to balance. Press Space in the green zone for a bigger jump. In the menu, press B for game modes, K for the park, C for Time Attack, J for Night Ride, G for the garage and V for challenges or rules.</p>';
  return '<div>Oblúky <b>← → &nbsp; / &nbsp; A D</b></div><div>Zrýchliť a brzdiť <b>↑ ↓ &nbsp; / &nbsp; W S</b></div>'+
    '<div>Skok alebo odraz na hrane rampy <b>Medzerník</b></div><div>Otočka vo vzduchu <b>Q alebo E</b></div>'+
    '<div>Frontflip vo vzduchu <b>Drž W alebo ↑</b></div><div>Backflip vo vzduchu <b>Drž S alebo ↓</b></div><div>Okamžité salto <b>F</b></div><div>Osobný súper <b>T</b></div>'+
    '<div>Chytenie dosky <b>Drž X</b></div><div>Špička / pätka vo vzduchu <b>X + ↑ / ↓</b></div><div>Pauza <b>P</b></div><div>Začať odznova <b>Drž R 3 sekundy</b></div>'+
    '<p>Vo vzduchu podrž X s W alebo ↑ pre Nose Grab, s S alebo ↓ pre Tail Grab. Po vyplnení ukazovateľa pusti smer. Body získaš po dopade na dosku.</p>'+
    '<p>Na modrej rampe sa odrazíš automaticky. Medzerník na jej konci pridá výšku. Preleť kruhom a získaj zrýchlenie. Pri odraze stlač F a podrž Q alebo E.</p>'+
    '<p>Salto aj otočku začni pri odraze. Pri dopade smeruj doskou pozdĺž jazdy. Odchýlka nad 35° alebo nedotočený trik ukončí sériu.</p>'+
    '<p>Na oranžové zábradlie vojdi rovno. Krátkymi stlačeniami šípok vyvažuj dosku. V zelenej časti stlač medzerník pre silný odraz. V menu otvoríš režimy cez B, park cez K, jazdu na čas cez C, nočnú jazdu cez J, garáž cez G a výzvy alebo pravidlá cez V.</p>';
}
function statRow(label,value){
  return '<div>'+label+' <b>'+value+'</b></div>';
}
function pause(){
  if(mode==='ride')dialog('pause',challenge?rideName():run.endless?endlessName():labelFor(courses[course].name),tr('Pauza','Paused'),
    (rival?rival.stats():'')+
    statRow(tr('Skóre','Score'),num(run.score))+
    (challenge?challenge.stats(run):run.endless?endlessStats(run):run.escape?escapeStats(run):statRow(tr('Do cieľa','Distance left'),Math.ceil(courses[course].length-run.d)+' m')+pauseTasks(run))+
    (touch.enabled?'':'<p>'+tr('Reštart · drž R 3 sekundy &nbsp; / &nbsp; H · Ovládanie',
      'Restart · hold R for 3 seconds &nbsp; / &nbsp; H · Controls')+'</p>'),tr('Pokračovať','Resume'));
  else if(mode==='pause')setMode('ride');
}
function finish(){
  const r=run, bonus=Math.max(0,Math.round(courses[course].length*3-r.seconds*43));
  r.score+=bonus;
  const faster=ghost.finish(r);
  const completed=completeChallenges(r);
  const best=r.score>records[course];
  const next=goals[course].find(g=>g>r.score);
  const target=next?statRow(tr('Ďalšia medaila','Next medal'),num(next)+tr(' b.',' pts')):'';
  if(best){
    records[course]=r.score;
    try{localStorage.setItem('frostline.score.'+course,r.score)}catch{canSave=false}
  }
  const heading=best?tr('NOVÝ REKORD','NEW RECORD'):tr('CIEĽ','FINISH');
  dialog('finish',heading+'  /  '+labelFor(courses[course].name),num(r.score)+tr(' bodov',' points'),
    (rival?rival.result(r):'')+
    statRow(tr('Medaila','Medal'),medal(r.score)||'—')+target+
    statRow(faster?tr('Nový najlepší čas','New best time'):tr('Čas','Time'),bestTime(r.seconds))+
    statRow(tr('Časový bonus','Time bonus'),'+'+num(bonus))+
    statRow(tr('Kryštály','Crystals'),r.gems+' / '+r.maxGems)+
    statRow(tr('Kruhy','Rings'),r.rings+' / '+r.maxRings)+
    statRow(tr('Zábradlia','Rails'),r.railsDone+' / '+r.maxRails+' &nbsp; · &nbsp; '+Math.floor(r.railMeters)+' m')+
    statRow(tr('Triky','Tricks'),r.tricks)+
    statRow(tr('Tesné prejazdy','Near misses'),r.nearMisses)+
    statRow(tr('Adrenalín','Adrenaline'),r.rushCount+'×')+
    (r.noseGrabs||r.tailGrabs?statRow('Nose Grab / Tail Grab',r.noseGrabs+' / '+r.tailGrabs):'')+
    statRow(tr('Čisté dopady','Clean landings'),r.cleanLandings)+statRow(tr('Pády','Crashes'),r.falls)+
    completed+(!canSave||!ghost.persisted()?'<p>'+tr('Ukladanie je obmedzené. Časť výsledkov platí len do zatvorenia hry.',
      'Storage is limited. Some results will be lost when you close the game.')+'</p>':''),rival?tr('Odveta','Rematch'):tr('Ďalšia trať','Next course'));
  [392,494,587,784].forEach((f,i)=>tone(f,.38,.12*i));
}
function say(msg,duration=.93){
  $('notice').classList.toggle('longTrick',msg.length>26);
  $('notice').textContent=msg;run.notice=duration;
}
function earn(value){
  const r=run;
  r.combo=Math.min(5,1+Math.floor(r.chain/4));
  const points=value*r.combo*(r.rushTime>0?2:1);
  r.score+=points;r.chain++;
  if(r.chain%4===0)chargeRush(r,8);
  return points;
}
function crash(reason=''){
  const r=run;
  if(r.hit>0)return;
  r.rail=null;r.railQueued=false;r.ramp=null;
  r.crashReason=reason;r.landingCue=0;
  r.tumbleYaw=Math.atan2(Math.sin(r.spin),Math.cos(r.spin));
  r.tumbleFlip=Math.atan2(Math.sin(r.flipAngle),Math.cos(r.flipAngle));
  r.brace=0;r.spinTap=0;r.flipTap=false;
  // Po zásahu vo vzduchu doska ďalej klesá až na sneh.
  r.falling=r.air;r.showJump=0;r.flipping=false;r.didFlip=false;r.flipAngle=0;r.flipBuffer=0;
  r.vy=Math.min(r.vy,0);resetGrab(r);r.spin=0;r.spinDir=0;r.turns=0;
  r.pop=0;r.latePop=0;r.buffer=0;
  r.hit=1;r.chain=0;r.combo=1;r.vd=7;r.dx*=-.23;
  r.speed=Math.hypot(r.vd,r.dx);r.falls++;r.burst=172;
  if(r.endless)r.lives--;
  r.challenge?.crash?.(r);
  r.spring=0;r.compress=0;r.ringFlash=0;
  r.rush=r.rushTime=r.rushPower=0;
  r.boost=0;say(tr('PÁD','CRASH'),.91);snowSound('fall');
}
function land(){
  const r=run;
  if(r.airtime>.35&&r.peak>=1){
    r.cleanLandings++;r.landingCue=.85;chargeRush(r,12);
  }
  const tricks=[];
  if(r.didFlip){
    tricks.push(r.flipDir>0?'BACKFLIP':'FRONTFLIP');r.flips++;
    if(r.turns)r.cork=true;
  }
  if(r.turns>=2&&r.grabbed)r.doubleGrab=true;
  if(r.turns)tricks.push(r.turns*360+'°');
  if(r.grabbed){
    tricks.push(grabName(r.grabSide));
    if(r.grabSide>0)r.noseGrabs++;
    if(r.grabSide<0)r.tailGrabs++;
  }
  if(tricks.length){
    if(rideId==='park')r.aerials++;
    const points=earn(300*r.turns+(r.grabSide?300:r.grabbed?175:0)+(r.didFlip?500:0));
    r.tricks+=r.turns+Number(r.grabbed)+Number(r.didFlip);
    chargeRush(r,18);
    r.boost=Math.max(r.boost,1.7);
    say(tricks.join(' + ')+'   +'+num(points),1.18);tone(622,.19);tone(932,.26,.086);
  }
  resetGrab(r);r.spin=0;r.spinDir=0;
}

// Fyzika beží v krátkych krokoch aj pri pomalšom vykresľovaní.
function physics(dt){
  const r=run,c=courses[course];
  if(r.ready>0){r.ready-=dt;if(r.ready<=0)say(r.escape?tr('UJDI LAVÍNE!','OUTRUN THE AVALANCHE!'):tr('ŠTART','GO!'),.8);return}
  r.seconds+=dt;
  for(const name of ['hit','notice','boost','showJump','flipBuffer','ringFlash','landingCue'])r[name]=Math.max(0,r[name]-dt);
  if(r.hit<1e-8)r.hit=0;
  const input={
    turn:clamp(touch.turn+Number(held('ArrowRight','KeyD'))-Number(held('ArrowLeft','KeyA')),-1,1),
    brake:held('ArrowDown','KeyS')?1:touch.brake,tuck:held('ArrowUp','KeyW')?1:touch.tuck,
    spin:Number(held('KeyE'))-Number(held('KeyQ')),grab:held('KeyX')
  };
  const old=r.d,oldX=r.x,oldH=r.clearance;
  // Vstup na rampu vedie cez jej spodnú hranu, nie cez zvislý bok.
  if(!r.ramp&&!r.air&&!r.hit){
    const entry=r.ramps.find(e=>!e.done&&e.d>=r.d&&
      e.d-r.d<=RAMP.length+r.vd*dt&&e.d-r.d>=RAMP.length-1.05&&
      Math.abs(r.x-e.x)<=RAMP.width);
    if(entry)r.ramp=entry;
  }
  stepBoard(r,c,input,dt);
  if(r.lastCrash!==undefined){
    // Po poslednom páde nechaj dobehnúť šmyk a dopad, vzdialenosť je už uzavretá.
    if(r.hit<=.52&&!r.air){
      if(r.challenge)r.challenge.finish(r);else finishEndless(r);
    }
    return;
  }
  pipeStep(r,dt,old,oldX);
  if(r.escape){
    escapeStep(r,dt);
    if(r.avalanche.result==='caught'){finishEscape(r);return}
  }else avalancheStep(r,dt);
  hazardStep(r);
  shortcutStep(r);
  let closePass=false;
  // Jazda pokračuje iba vpred. Testujeme len krátke okno pred doskou.
  const objects=r.objects;
  while(r.nextEvent<objects.length&&objects[r.nextEvent].d<old)r.nextEvent++;
  for(let i=r.nextEvent;i<objects.length&&!r.hit;i++){
    const e=objects[i];
    if(e.d-r.d>RAMP.length)break;
    if(e.done)continue;
    const dx=Math.abs(r.x-e.x);
    if(e.type==='ramp'&&!r.ramp&&dx<=RAMP.width&&r.d<e.d){
      const h=rampHeight(e.d-r.d);
      const grade=r.grade+rampGradient*(1-(e.d-r.d)/RAMP.length);
      if(r.clearance<h&&Math.abs(oldX-e.x)>=RAMP.width&&h-r.clearance>.08){
        // Pri šikmom náraze do vysokého boku sa doska skĺzne popri rampe.
        const side=Math.sign(oldX-e.x);
        r.x=e.x+side*(RAMP.width+.001);
        r.dx=side*Math.abs(r.dx)*.17;
        r.speed=Math.hypot(r.dx,r.vd);
        r.burst+=14;
      }else if(r.clearance<=h&&r.vy<=r.vd*grade&&r.air){
        if(contact(r,hill(course,r.d)+h,grade))r.ramp=e;
        else r.air=r.falling=true;
        r.clearance=h;
        r.speed=Math.hypot(r.dx,r.vd);
      }else if(!r.air&&h<=.08){
        r.ramp=e;r.y=hill(course,r.d)+h;r.clearance=h;
      }
    }
    if(r.d<e.d)continue;
    e.done=true;
    if(e.type==='ring')hitRing(e,r);
    if(e.type==='gem'){
      if(dx<1.38&&r.clearance<2.3){
        const reward=$('reward');
        reward.textContent='+'+earn(100);
        reward.classList.remove('pop');
        void reward.offsetWidth;
        reward.classList.add('pop');
        r.gems++;tone([523,587,659,784,880,1047][(r.chain-1)%6],.3);
      }else if(dx>2.8&&!r.inShortcut){r.chain=0;r.combo=1}
    }
    if(e.type==='pine'||e.type==='rock'){
      const gap=obstacleGap(e,r,old,oldX,oldH);
      if(gap<0)crash();
      else if(gap<=.8)closePass=true;
    }
  }
  for(const e of r.rails){
    if(r.d>=e.d-RAIL.lead&&r.d<e.end)meetRail(r,e,old,oldX,oldH);
  }
  // Prejazd bránou sa započíta len raz a až po kontrole celej rady prekážok.
  if(closePass&&!r.hit&&!r.falling)nearMiss(r);
  if(r.rushTime>0)r.rushTime=r.rushTime>dt+1e-8?r.rushTime-dt:0;
  if(r.challenge){
    const length=c.length;
    if(r.challenge.step)r.challenge.step(r,old,oldX,dt);
    if(r.d>=length&&r.lastCrash===undefined){
      r.seconds-=dt*clamp((r.d-length)/Math.max(.00001,r.d-old),0,1);
      r.d=length;r.challenge.finish(r);
    }
    return;
  }
  if(r.endless){endlessStep(r);return}
  r.d=Math.min(c.length,r.d);
  if(r.escape){
    if(r.avalanche.result==='escaped')finishEscape(r);
  }else{
    ghost.step(r);
    if(r.d>=c.length)finish();
  }
}
// Stále hodnoty (napr. skóre a počty) netreba znovu zapisovať každý snímok.
function hudText(id,value){
  const el=$(id);
  if(el.textContent!==value){
    if(id==='notice')el.classList.remove('longTrick');
    el.textContent=value;
  }
}
function hud(){
  const r=run,c=courses[course];
  const avalanche=avalancheDisplay(r);
  const split=$('split');
  if(avalanche){
    if(split.hidden)split.hidden=false;
    split.classList.toggle('chase',r.escape);
    if(!split.classList.contains('avalanche'))split.classList.add('avalanche');
    const scale=r.escape?84:36;
    const gap=Math.ceil(clamp(r.avalanche.gap,0,scale));
    if(r.avalanche.shownGap!==gap){
      split.style.setProperty('--gap',String(gap/scale));
      split.classList.toggle('danger',gap<=(r.escape?18:11));
      r.avalanche.shownGap=gap;
    }
    hudText('split',avalanche);
    // Na Polárnej noci nechaj viditeľný aj náskok pred lavínou.
    if(rideId==='time')timeRide.hud(r,$('runName'));
  }else{
    if(split.classList.contains('avalanche')){
      split.classList.remove('avalanche','danger','chase');
      hudText('runName',labelFor(c.name));
    }
    if(r.challenge)r.challenge.hud(r,split);
    else if(r.escape||r.endless)split.hidden=true;
    else updateSplit(r);
  }
  railDisplay(r);
  rushDisplay(r);
  const warning=r.rail?'':hazardDisplay(r);
  const hint=r.hit||r.rail?'':warning||shortcutHint(r)||pipeHint(r)||surfaceHint(r);
  const banner=$('hazardAlert');
  if(hint){
    if(banner.hidden)banner.hidden=false;
    banner.classList.toggle('routeHint',!warning);
    hudText('hazardAlert',hint);
  }else if(!banner.hidden)banner.hidden=true;
  $('notice').hidden=!!r.rail||!!hint;
  if(rideId==='time'){
    if(r.penalty!==r.shownPenalty){
      r.shownPenalty=r.penalty;
      hudText('scoreTitle',tr('ČAS','TIME')+(r.penalty?'   +'+r.penalty+' s':''));
    }
    const tenth=Math.floor((r.seconds+r.penalty)*10);
    if(tenth!==r.clockShown){
      r.clockShown=tenth;
      hudText('score',raceTime(tenth*10).slice(0,-1));
    }
  }else if(r.score!==r.shownScore){
    r.shownScore=r.score;
    hudText('score',num(r.score));
  }
  hudText('rings',r.endless?String(r.rings):r.rings+' / '+r.maxRings);
  if(r.ringFlash||$('hud').style.getPropertyValue('--flash')!=='0')
    $('hud').style.setProperty('--flash',String((r.ringFlash/.68)**2));
  hudText('gems',r.endless?String(r.gems):r.gems+' / '+r.maxGems);
  const multiplier=r.combo*(r.rushTime>0?2:1);
  hudText('combo',multiplier>1?multiplier+'×':'');
  if(r.endless)endlessHud(r);
  else{
    if(rival)rival.hud(r);
    const distance=r.lastCrash??r.d;
    hudText('remaining',Math.ceil(c.length-distance)+' m');
    $('fill').style.transform='scaleX('+distance/c.length+')';
  }
  hudText('velocity',String(Math.round(r.speed*3.6)));
  const badge=$('landing'),failed=r.hit>0&&!!r.crashReason;
  badge.hidden=!!r.rail||(!failed&&r.landingCue<=0);
  if(!badge.hidden){
    badge.classList.toggle('miss',failed);
    hudText('landingText',failed?labelFor(r.crashReason):tr('Čistý dopad!','Clean landing!'));
  }
  $('flight').hidden=!(r.showJump>0||(r.air&&!r.falling));
  if(!$('flight').hidden){
    const tag=$('grabTag');
    tag.hidden=!r.air||!r.grabAim;
    if(!tag.hidden){
      hudText('grabName',grabName(r.grabAim));
      tag.classList.toggle('tail',r.grabAim<0);
      tag.classList.toggle('locked',!!r.grabSide);
      const bar=$('grabFill');
      if(!r.grabSide)bar.style.transform='scaleX('+(r.grabTime/GRAB_HOLD)+')';
      else if(bar.style.transform)bar.style.transform='';
    }
    hudText('jumpLabel',r.air?tr('SKOK','JUMP'):'MAX.');
    hudText('height',decimal(r.air?r.clearance:r.peak,1));
    hudText('airtime',decimal(r.airtime,2));
  }
  if(r.ready>0)hudText('notice',tr('PRIPRAV SA','GET READY'));
  else if(r.notice===0)hudText('notice',r.air&&r.turns? (r.turns*360)+'°':'');
  if(touch.enabled)return;
  const nearRamp=r.ramps.find(e=>e.d>r.d&&e.d-r.d<21&&Math.abs(r.x-e.x)<4);
  const nearRail=r.rails.find(e=>e.d-RAIL.lead>r.d&&e.d-r.d<36);
  hudText('tip',r.lastCrash!==undefined?tr('Koniec jazdy','Run over'):
    r.hit?tr('Po páde pokračuješ automaticky','You get back up automatically'):
    r.rail?tr('V zelenej časti stlač medzerník','Press Space in the green zone'):
    r.air?tr('↑ Frontflip  ·  ↓ Backflip  ·  Q / E Otočka  ·  X Grab','↑ Frontflip  ·  ↓ Backflip  ·  Q / E Spin  ·  X Grab'):
    Math.abs(r.pipeRoll)>.2?tr('Wallride  ·  Vráť sa do stredu','Wallride  ·  Carve back to the middle'):
    nearRail?tr('Zábradlie   ·   Nájdi oranžové šípky','Rail ahead   ·   Look for orange arrows'):
    nearRamp?tr('Koniec rampy   ·   Medzerník + F','Ramp lip   ·   Space + F'):
    r.d<42?tr('←  →   Oblúky     ·     Medzerník   Skok','←  →   Carve     ·     Space   Jump'):'');
}
function paint(dt,preview){
  const r=run;
  const d=preview?0:r.d, x=preview?.38:r.x, y=preview?0:r.y;
  const lean=preview?-.33+.08*Math.sin(clock*1.6):r.lean;
  const heading=Math.atan((piste(course,d+14)-piste(course,d))/14);
  stream(d);
  railSparks(preview?null:r);
  rushTrail(preview?null:r);
  const air=preview||!r.air?0:clamp(r.clearance*.83,0,1);
  const angle=preview?0:r.pitch;
  rider.root.position.set(x,y+.008,-d);
  rider.root.rotation.set(angle,preview?-heading:0,preview?0:r.pipeRoll,'XYZ');
  rider.pose(clock,lean,air,preview?0:rideSpin(r),preview?0:r.grab,
    preview?0:fallPose(r.hit),preview,preview?0:rideCrouch(r),preview?null:r);
  if(mode==='garage'){
    rotation=ease(rotation,rotationGoal,7,dt);
    rider.root.rotateY(rotation);
  }
  if(!preview)applyFlip(rider.root,rideFlip(r));
  if(!preview&&mode==='ride'&&rideId==='free')ghost.paint(r,club.showGhost);
  const clearance=preview||!r.air?0:r.clearance;
  const onRamp=!preview&&(r.ramp||r.rail);
  const bank=pipeBank(course,d,x);
  shadow.position.set(x+.15,(onRamp?y:hill(course,d)+pipeHeight(course,d,x))+.043+.15*Math.tan(bank),-d);
  shadow.rotation.set(-Math.PI/2+(onRamp?angle:Math.atan(slope(course,d))),-bank,
    preview?0:Math.PI/2-r.boardYaw,'XYZ');
  shadow.scale.set(1.02+clearance*.06,.47+clearance*.07,1);
  shadow.material.opacity=.37/(1+clearance*.55);
  if(preview){
    const distance=innerWidth/innerHeight<=1.1?(mode==='menu'?6.62:6.2):3.57;
    camera.position.set(-.55-(distance-3.57)*.22,1.835+.03*Math.sin(clock*1.5),distance);
    camera.rotation.set(-.128,-.215,0,'YXZ');
    powder(dt,x,d,.44,lean,0);
  }else{
    const direction=Math.atan2(r.dx,r.vd);
    r.heading=ease(r.heading,heading*.65+direction*.29,5.4,dt);
    // Na úzkom displeji drž v zábere aj hlavu jazdca pri páde na bok.
    const fallFocus=camera.aspect<1&&r.hit ? .73*fallPose(r.hit) : 0;
    const wallFocus=camera.aspect<1?.52*r.pipeRoll:0;
    r.camX=ease(r.camX,x+.048*r.dx+fallFocus-wallFocus,10,dt);
    // Vysoký skok ostane v zábere aj pri prudšom zlome svahu.
    const follow=.7+.13*clamp((clearance-2)/3.4,0,1);
    r.camY=ease(r.camY,y-(1-follow)*clearance+.024*Math.max(0,r.vy),10,dt);
    r.camLift=ease(r.camLift,r.compress,14,dt);
    const rushView=reducedMotion.matches?0:r.rushPower;
    const dist=5.56+Math.min(37,r.speed)*.022+clamp(1.1-camera.aspect,0,.7)*2+rushView*.47+Math.abs(wallFocus);
    const camY=2.86+r.camY-.12*r.camLift;
    camera.position.set(r.camX-Math.sin(r.heading)*dist,camY,-d+Math.cos(r.heading)*dist);
    camera.rotation.set(-.174+.4*r.grade,-r.heading,-lean*.029,'YXZ');
    if(r.hit>.72&&!reducedMotion.matches){
      const age=1-r.hit,k=(1-age/.28)**2;
      camera.position.x+=.105*k*Math.cos(63*age);
      camera.position.y+=.074*k*Math.sin(81*age);
      camera.rotation.z+=.019*k*Math.sin(52*age);
    }
    const fov=ease(camera.fov,54+clamp((r.speed-17)*.28,0,6)+rushView*4,4,dt);
    if(Math.abs(camera.fov-fov)>.002){camera.fov=fov;camera.updateProjectionMatrix()}
    const grounded=!r.air&&!r.ramp&&!r.rail;
    const cut=(.125-.055*Math.abs(r.bank)+.52*r.skid+.16*r.soft+.19*r.deep)*(1-.56*r.ice);
    track(x,d,grounded,false,cut);
    const spray=(.16+Math.abs(r.lean)*1.72+r.skid*2.65+r.soft+1.65*r.deep)*(1-.82*r.ice)*Math.min(1,r.speed/16);
    powder(dt,x,d,grounded?spray:0,lean-r.skidSide*r.brake,r.burst,y);r.burst=0;
  }
  const pos=snowGeo.attributes.position;
  const forward=dt*(preview?2:r.vd);
  for(let i=0;i<pos.count;i++){
    const u=i*3;
    const sx=snowData[u]+dt*drift[i];
    const sy=snowData[u+1]-dt*snowfall[i];
    const sz=snowData[u+2]+forward;
    snowData[u]=sx>=40?sx-40:sx;
    snowData[u+1]=sy<0?sy+40:sy;
    snowData[u+2]=sz>=40?sz-40:sz;
  }
  snow.position.set(x-20,-6,-d-34);pos.needsUpdate=true;
  if(rideId==='night')aimLamp(r,preview);
  avalancheCloud(preview?null:r);
  renderer.render(scene,camera);
}
function ok(){
  if(mode==='help'){
    if(pausedFrom==='pause'){setMode('ride');pause()}else setMode('menu');
  }
  else if(mode==='garage')closeGarage(true);
  else if(mode==='goals')start();
  else if(mode==='pause')pause();
  else if(mode==='finish'){if(rideId==='free'&&!rival)course=(course+1)%courses.length;start()}
  else if(mode==='menu')start();
}
function triggerTrick(code){
  if(run.hit>0||run.falling)return;
  if(code==='Space')run.buffer=.16;
  if(code==='KeyF'&&!run.flipping&&!(run.air&&run.didFlip)){
    run.flipRequest=flipDirection(held('ArrowUp','KeyW')?1:touch.tuck,held('ArrowDown','KeyS')?1:touch.brake);
    run.flipBuffer=.30;run.flipTap=run.air;
  }
  if(run.air&&(code==='KeyQ'||code==='KeyE'))run.spinTap=code==='KeyQ'?-1:1;
}
const restartHold=$('restartHold'),restartMs=3000;
let restartSince=null;
function cancelRestart(){
  restartSince=null;
  restartHold.hidden=true;
}
function updateRestart(now){
  if(restartSince===null)return;
  if(document.hidden||lost)return cancelRestart();
  const progress=(now-restartSince)/restartMs;
  if(progress>=1)start(); // setMode zruší odpočet aj pri ďalšom držaní R.
  else restartHold.firstElementChild.style.transform='scaleX('+Math.max(0,progress)+')';
}
function control(code,now=performance.now()){
  if(lost)return;
  if(code==='KeyM'){toggleAudio();return}
  if(code==='ShiftLeft'||code==='ShiftRight'){activateRush();return}
  if(code==='Enter'){ok();return}
  if(mode==='garage'){kitKey(code);return}
  if(mode==='goals'){
    if(code==='Escape'||code==='KeyV')menu();
    if(code==='ArrowLeft'||code==='ArrowRight')cycleGoals(code==='ArrowLeft'?-1:1);
    return;
  }
  if(code==='KeyT'&&rideId==='free'&&(mode==='menu'||mode==='ride')){toggleGhost();return}
  if(mode==='help'){if(['Escape','KeyH'].includes(code))ok();return}
  if(code==='KeyH'&&mode==='ride')pause();
  if(code==='KeyH'&&(mode==='menu'||mode==='pause')){help();return}
  if(mode==='menu'){
    if(code==='KeyG')garage();
    if(code==='KeyL')chooseRide(!escapeSelected);
    if(code==='KeyV')rideId!=='free'?showRideInfo():showGoals();
    if(code==='KeyB')openRides();
    if(code==='KeyK')selectRide('park');
    if(code==='KeyC')selectRide('time');
    if(code==='KeyJ')selectRide('night');
    if(code==='KeyN')chooseEndless();
    if(rideTypes[rideId].fixed===undefined&&(code==='ArrowLeft'||code==='KeyA'))menu(course-1);
    if(rideTypes[rideId].fixed===undefined&&(code==='ArrowRight'||code==='KeyD'))menu(course+1);
    if(code==='Space')start();
  }else if(code==='KeyR'){
    if(restartSince===null&&!document.hidden){
      restartSince=now;
      restartHold.hidden=false;
      updateRestart(now);
    }
  }else if(code==='Escape'&&mode==='finish')menu();
  else if(code==='Escape'||code==='KeyP')pause();
  else if(mode==='ride'){
    keys.add(code);
    triggerTrick(code);
  }
}
$('endlessRide').onclick=chooseEndless;
$('freeRide').onclick=()=>chooseRide(false);
$('escapeRide').onclick=()=>chooseRide(true);
$('escapeInfo').onclick=showRideInfo;
$('modePicker').onclick=openRides;
$('rideClose').onclick=()=>ridePanel.close();
$('start').onclick=start;$('prev').onclick=()=>menu(course-1);$('next').onclick=()=>menu(course+1);
$('language').onclick=()=>{
  if(mode!=='menu'||lost)return;
  language=language==='sk'?'en':'sk';
  try{localStorage.setItem(languageKey,language)}catch{}
  localizeMarkup();
  refreshAudioLabel();
  updateMenuLabels();
};
$('rush').onclick=activateRush;
// Pri držaní páčky druhým palcom sa nemusí vytvoriť udalosť click.
$('rush').onpointerdown=e=>{
  if(e.pointerType==='touch'){e.preventDefault();activateRush()}
};
$('audio').onclick=toggleAudio;$('help').onclick=help;$('stop').onclick=pause;
$('ok').onclick=ok;$('back').onclick=()=>menu();
$('restart').onclick=start;$('rideHelp').onclick=help;
window.addEventListener('keydown',e=>{
  if(onlinePanel.open||ridePanel.open)return;
  if(e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab')return;
  if((e.code==='Enter'||e.code==='Space')&&e.target.matches?.('summary, button:focus-visible'))return;
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  if(!e.repeat)control(e.code,e.timeStamp);
});
window.addEventListener('keyup',e=>{
  if(onlinePanel.open||ridePanel.open)return;
  keys.delete(e.code);
  if(e.code==='KeyR'){
    // Aj pri nízkom FPS môže tretia sekunda uplynúť medzi dvomi snímkami.
    updateRestart(e.timeStamp);
    cancelRestart();
  }
});
window.addEventListener('resize',layout);
function loseFocus(){
  cancelRestart();keys.clear();
  if(mode==='ride')pause();
}
window.addEventListener('blur',loseFocus);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)loseFocus();
  syncAudio();
});
let lost=false;
$('world').addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  lost=true;
  cancelRestart();
  if(mode==='ride')pause();
  $('error').textContent=tr('Obnovujem 3D grafiku… Ak sa obraz nevráti, obnov stránku.','Restoring 3D graphics… Reload the page if the picture does not return.');
  $('error').hidden=false;
});
$('world').addEventListener('webglcontextrestored',()=>{
  lost=false;$('error').hidden=true;
  layout();renderer.render(scene,camera);
});
let previous=performance.now(),accumulator=0;
function frame(now){
  if(restartSince!==null)updateRestart(now);
  const dt=clamp((now-previous)/1000,0,.1);previous=now;
  rideAudio(run);
  if(!lost&&(mode==='ride'||mode==='garage'||(mode==='menu'&&!onlinePanel.open&&!ridePanel.open))){
    clock+=dt;
    if(mode==='ride'){
      accumulator+=dt;
      while(accumulator>=STEP&&mode==='ride'){
        physics(STEP);accumulator-=STEP;
      }
      hud();
    }
    paint(dt,mode==='menu'||mode==='garage');
  }
  requestAnimationFrame(frame);
}
setupClub();refreshAudioLabel();menu();requestAnimationFrame(frame);
