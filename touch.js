'use strict';

// Dotykový monitor ani veľkosť okna nerozlíšia telefón od počítača.
// Príznak mobile môže mať aj tablet. Telefón s Androidom uvádza „Mobile“ v UA.
function isPhone(){
  const ua=navigator.userAgent;
  return /\biPhone\b/i.test(ua)||/\bAndroid\b.*\bMobile\b/i.test(ua);
}

// Klávesnica má vlastný stav. Pustenie palca nesmie uvoľniť aj držaný kláves.
function makeTouchControls(onTrick){
  const stick=$('stick'),cap=$('stickCap'),actions=$('actions');
  const buttons=Array.from(actions.querySelectorAll('button'));
  const fingers=new Map(),pressed=new Set();
  const input={enabled:isPhone(),turn:0,brake:0,tuck:0,held:key=>pressed.has(key),reset};
  let steering=null,centerX=0,centerY=0,radius=1;
  if(!input.enabled)return input;
  document.body.classList.add('touch');

  function moveStick(e){
    if(steering!==e.pointerId)return;
    const dx=(e.clientX-centerX)/radius,dy=(e.clientY-centerY)/radius;
    const limit=Math.max(1,Math.hypot(dx,dy));
    const x=dx/limit,y=dy/limit;
    // Malá neutrálna oblasť tlmí chvenie prsta. Diagonály umožňujú
    // brzdenie alebo skrčenie aj v plnom oblúku.
    const axis=v=>clamp((Math.abs(v)-.15)/.64,0,1)*Math.sign(v);
    input.turn=axis(x);
    input.tuck=Math.max(0,-axis(y));
    input.brake=Math.max(0,axis(y));
    cap.style.transform='translate3d('+x*radius*.86+'px,'+y*radius*.86+'px,0)';
    stick.dataset.speed=input.tuck?'fast':input.brake?'slow':'';
  }
  function releaseStick(){
    steering=null;
    input.turn=input.tuck=input.brake=0;
    stick.classList.remove('held');
    delete stick.dataset.speed;
    cap.style.transform='';
  }
  stick.onpointerdown=e=>{
    if(mode!=='ride'||steering!==null||e.button!==0)return;
    e.preventDefault();
    const box=stick.getBoundingClientRect();
    centerX=box.left+box.width/2;centerY=box.top+box.height/2;radius=box.width*.36;
    steering=e.pointerId;
    stick.setPointerCapture(e.pointerId);
    stick.classList.add('held');
    moveStick(e);
  };
  stick.onpointermove=moveStick;
  function sync(){
    pressed.clear();
    for(const finger of fingers.values()){
      if(finger.key)pressed.add(finger.key);
      if(finger.grab)pressed.add('KeyX');
    }
    for(const button of buttons)button.classList.toggle('held',pressed.has(button.dataset.key));
  }
  function action(e,button){
    const finger=fingers.get(e.pointerId);
    const key=button?.dataset.key;
    if(!finger||!key||finger.key===key)return;
    // Presun palca z GRAB na otočku zachová úchop do zdvihnutia prsta.
    finger.key=key;
    if(key==='KeyX')finger.grab=true;
    if(key!=='KeyX')onTrick(key);
    sync();
  }
  actions.onpointerdown=e=>{
    const button=e.target.closest('button');
    if(!button||e.button!==0||mode!=='ride')return;
    e.preventDefault();
    actions.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{grab:false,key:null});
    action(e,button);
  };
  actions.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    const button=document.elementFromPoint(e.clientX,e.clientY)?.closest('#actions button');
    if(button)action(e,button);
  };
  function release(e){
    if(steering===e.pointerId)releaseStick();
    if(fingers.delete(e.pointerId))sync();
  }
  for(const area of [stick,actions]){
    for(const type of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(type,release);
    area.oncontextmenu=e=>e.preventDefault();
  }
  function reset(){
    if(steering!==null)releaseStick();
    if(fingers.size){fingers.clear();sync()}
  }
  matchMedia('(orientation: portrait)').addEventListener('change',reset);
  return input;
}

function touchGuide(){
  if(language==='en')return '<div>Steer and balance <b>Stick left or right</b></div>'+
    '<div>Speed up <b>Stick up ↑</b></div><div>Brake <b>Stick down ↓</b></div>'+
    '<div>Extra lift <b>JUMP</b></div><div>Spin left or right <b>Hold 360°</b></div>'+
    '<p>Move the stick with your left thumb. Push farther to turn harder, or diagonally to speed up or brake while turning.</p>'+
    '<p>In the air, hold the stick up for a frontflip or down for a backflip. The flip starts automatically if you have enough time. Tap FLIP to start immediately.</p>'+
    '<p>At the lip of a blue ramp, tap JUMP and slide your thumb to FLIP. To spin with a grab, hold GRAB and slide your thumb to 360°.</p>'+
    '<p>In the air, hold GRAB and push up for a Nose Grab or down for a Tail Grab. Center the stick when the meter fills. Land on your board to score.</p>'+
    '<p>On rails, nudge the stick to balance. Tap JUMP in the green zone.</p>'+
    '<p>Start flips and spins at takeoff. Line up your board with your direction of travel before landing. Missing by more than 35° causes a crash and ends your combo.</p>';
  return '<div>Oblúky a rovnováha <b>Páčka do strán</b></div>'+
    '<div>Zrýchliť <b>Páčka hore ↑</b></div><div>Brzdiť <b>Páčka dole ↓</b></div>'+
    '<div>Silnejší odraz <b>SKOK</b></div><div>Otočka doľava alebo doprava <b>Drž 360°</b></div>'+
    '<p>Ľavým palcom posúvaj páčku. Čím ďalej ju potiahneš, tým prudšie zatočíš. Šikmým pohybom môžeš v oblúku aj zrýchliť alebo zabrzdiť.</p>'+
    '<p>Vo vzduchu podrž páčku hore pre frontflip alebo dole pre backflip. Pri dostatku času sa salto spustí samo. Tlačidlom SALTO ho spustíš hneď.</p>'+
    '<p>Na konci modrej rampy ťukni na SKOK a posuň palec na SALTO. Na otočku s chytením dosky podrž GRAB a presuň palec na 360°.</p>'+
    '<p>Vo vzduchu drž GRAB a posuň páčku hore na špičku (Nose Grab) alebo dole na pätku (Tail Grab). Po vyplnení ukazovateľa vráť páčku do stredu. Body získaš po úspešnom dopade.</p>'+
    '<p>Na zábradlí jemne vyvažuj páčkou. V zelenej časti ťukni na SKOK.</p>'+
    '<p>Salto aj otočku začni pri odraze. Pri dopade musí doska smerovať pozdĺž jazdy. Odchýlka nad 35° znamená pád a koniec série.</p>';
}
