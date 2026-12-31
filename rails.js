'use strict';

const RAIL={lead:5,height:.66,width:.82,zone:5};
// Vybrané medzery medzi rampami. Pôvodný generátor kryštálov a prekážok
// má rovnaké náhodné čísla, takže staré záznamy sa prehrávajú na tej istej trati.
const railRows=[
  [1,4,8,10,13],
  [1,5,8,11,16,19,23],
  [2,5,8,11,14,20,23,26,32],
  [1,3,11,15,17,21]
];
const railX=(e,d)=>e.x+(d-e.d)*e.slopeX;
const railHeight=(e,d)=>RAIL.height*clamp(1+(d-e.d)/RAIL.lead,0,1);

function placeRails(list,id){
  const gems=list.filter(e=>e.type==='gem');
  for(const [index,row] of railRows[id].entries()){
    const last=gems[3*row+2],next=gems[3*row+3];
    if(!last)continue;
    const d=last.d+7, start=d-RAIL.lead, end=d+[23,21,19,25][id];
    const intro=id===3&&index===0;
    const x0=intro?0:last.x;
    const exitX=next?next.x:piste(id,end);
    // Mierne natočenie smerom k ďalšej línii kryštálov uľahčí výjazd.
    const slopeX=clamp((exitX-x0)/(end-start+9),-.20,.20);
    const e={type:'rail',d,end,x:x0+RAIL.lead*slopeX,slopeX};
    const safe=list.every(o=>o.d<start||o.d>end+4||
      !['pine','rock','ramp'].includes(o.type)||Math.abs(o.x-railX(e,o.d))>2.65);
    if(!safe)continue;
    let fits=true;
    for(let s=start;s<=end;s+=1){
      if(Math.abs(railX(e,s)-piste(id,s))>courses[id].width-1.8)fits=false;
    }
    if(fits)list.push(e);
  }
  return list;
}

// Zachytenie na čele alebo dopad na hornú plochu. Pri šikmom vjazde
// zboku sa doska skĺzne pozdĺž konštrukcie, nevyskočí na ňu cez bok.
function meetRail(r,e,oldD,oldX,oldH){
  const start=e.d-RAIL.lead;
  if(r.rail||r.ramp||r.falling||r.d<start||r.d>=e.end)return;
  const offset=r.x-railX(e,r.d),prev=oldX-railX(e,oldD);
  const height=railHeight(e,r.d);
  const front=oldD<=start&&!r.air&&Math.abs(offset)<RAIL.width+.22;
  const descending=r.vy<r.vd*(r.grade+(r.d<e.d?RAIL.height/RAIL.lead:0));
  const above=r.air&&descending&&oldH>=railHeight(e,oldD)&&r.clearance<=height&&Math.abs(offset)<=RAIL.width;
  if((front||above)&&r.hit<=0){
    if(above&&!contact(r,hill(course,r.d)+height,r.grade,true)){
      r.air=r.falling=true;
      return;
    }
    r.rail=e;r.slideStart=Math.max(e.d,r.d);
    r.balance=clamp(offset*.52+(r.dx/r.vd-e.slopeX)*.62,-.82,.82);
    r.y=hill(course,r.d)+height;r.clearance=height;
    r.entryOffset=offset;r.railEntryD=r.d;r.railFromAbove=above;
    if(above)r.speed=Math.hypot(r.dx,r.vd);
    r.railQueued=false;r.showJump=0;
    r.grab=0;r.turns=0;r.spin=0;r.spinDir=0;
    tone(290,.1,0,'triangle');
  }else if(Math.abs(prev)>=RAIL.width&&Math.abs(offset)<RAIL.width&&r.clearance<height){
    const side=Math.sign(prev);
    r.x=railX(e,r.d)+side*(RAIL.width+.001);
    r.dx=r.vd*e.slopeX+side*Math.abs(r.dx-e.slopeX*r.vd)*.12;
    r.speed=Math.hypot(r.dx,r.vd);
  }
}

function stepRail(r,c,input,dt){
  const e=r.rail,oldD=r.d,oldX=r.x;
  const rise=oldD<e.d?RAIL.height/RAIL.lead:0;
  const rush=r.rushPower*(1-input.brake);
  const drive=4.2*(1-(r.speed/(c.speed*(1+.2*rush)))**2)-GRAVITY*(r.grade+rise)-input.brake*8;
  r.speed=clamp(r.speed+drive*dt,6,Math.max(40+8*rush,r.speed-5*dt));
  r.vd=r.speed/Math.hypot(1,e.slopeX);
  const distance=r.vd*dt;
  r.d+=distance;
  const onDeck=r.d>=e.d;
  // Odchýlka rastie so vzdialenosťou. Krátke ťuknutie proti náklonu
  // stačí na vyrovnanie, dlhé držanie slúži na zjazd do strany.
  if(onDeck){
    const wobble=.029*Math.sin((r.d-e.d)*.34+e.d);
    r.balance+=distance*(.029*r.balance+.155*input.turn+wobble);
  }
  const slipping=Math.abs(r.balance)>=1;
  r.balance=clamp(r.balance,-1,1);
  const entry=clamp((r.d-r.railEntryD)/3,0,1);
  const blend=r.railFromAbove?entry*entry*(3-2*entry):
    clamp((r.d-(e.d-RAIL.lead))/RAIL.lead,0,1);
  r.x=railX(e,r.d)+mix(r.entryOffset,r.balance*.68,blend);
  r.dx=(r.x-oldX)/dt;
  r.grade=slope(course,r.d);
  r.clearance=railHeight(e,r.d);r.y=hill(course,r.d)+r.clearance;
  r.pitch=ease(r.pitch,Math.atan(r.grade+(onDeck?0:rise)),26,dt);
  r.lean=ease(r.lean,r.balance*.88+input.turn*.12,15,dt);
  r.bank=ease(r.bank,.12*r.balance,19,dt);
  r.edge=r.skid=r.soft=r.brake=0;
  r.duck=ease(r.duck,.44+Number(input.tuck)*.3,12,dt);
  const yaw=Math.atan(e.slopeX);
  r.boardYaw=ease(r.boardYaw,yaw+1.36*blend,23,dt);

  const remaining=e.end-r.d;
  if(r.buffer>0&&remaining>RAIL.zone&&remaining<=RAIL.zone+.08*r.vd){
    r.railQueued=true;r.buffer=0;
  }
  const jump=r.buffer>0||(r.railQueued&&remaining<=RAIL.zone);
  if(!jump&&remaining>0&&!slipping)return;
  const meters=Math.max(0,Math.min(e.end,r.d)-r.slideStart);
  const perfect=jump&&!slipping&&remaining<=RAIL.zone&&meters>=3;
  const full=!slipping&&(perfect||remaining<=0);
  if(meters>=3){
    const points=earn(20*Math.floor(meters)+(full?200:0)+(perfect?300:0));
    r.railMeters+=meters;r.tricks++;
    if(full){r.railsDone++;chargeRush(r,16)}
    if(perfect)r.boost=Math.max(2,r.boost);
    say((perfect?tr('SUPER ODRAZ','GREAT POP'):slipping?tr('ZOSUN','SLIP'):'SLIDE')+'  +'+num(points),.76);
    tone(perfect?880:520,.16);if(perfect)tone(1320,.21,.08);
  }
  r.rail=null;r.railQueued=false;
  r.dx=r.vd*e.slopeX+(slipping?Math.sign(r.balance)*5:input.turn*1.6);
  if(slipping)r.x=railX(e,r.d)+Math.sign(r.balance)*(RAIL.width+.02);
  launch(r,r.grade*r.vd+(slipping?.4:perfect?7.8:jump?5.73:.55),false);
  r.burst=0;r.speed=Math.hypot(r.vd,r.dx);
}

// DOM sa mení len pri viditeľnej zmene ukazovateľa.
let railHudPanel=null,railHudState=null;
function railDisplay(r){
  const panel=$('railMeter'),e=r.rail;
  if(panel!==railHudPanel){railHudPanel=panel;railHudState=null}
  if(panel.hidden===!!e)panel.hidden=!e;
  if(!e){railHudState=null;return}
  if(!railHudState)railHudState={};
  const state=railHudState,remaining=e.end-r.d;
  const green=remaining<=RAIL.zone,risk=Math.abs(r.balance)>.7;
  const span=e.end-e.d;
  if(state.span!==span){
    state.span=span;
    panel.style.setProperty('--zone',100*(1-RAIL.zone/span)+'%');
  }
  if(state.green!==green){panel.classList.toggle('green',green);state.green=green}
  if(state.risk!==risk){panel.classList.toggle('risk',risk);state.risk=risk}
  hudText('railLabel',green?tr('ODRAZ TERAZ','JUMP NOW'):risk?
    (r.balance>0?tr('← DOĽAVA','← LEFT'):tr('DOPRAVA →','RIGHT →')):tr('ROVNOVÁHA','BALANCE'));
  hudText('railLength',Math.floor(Math.max(0,r.d-r.slideStart))+' m');
  // Desatina percenta je pod rozlíšením ukazovateľa aj na širokom displeji.
  const needle=Math.round((50+r.balance*49)*10)/10;
  const fill=Math.round(1000*clamp((r.d-e.d)/span,0,1))/10;
  if(state.needle!==needle){$('railNeedle').style.left=needle+'%';state.needle=needle}
  if(state.fill!==fill){$('railFill').style.width=fill+'%';state.fill=fill}
  hudText('railKey',green?tr('SKOK','JUMP'):'←  →');
}
