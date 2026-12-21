'use strict';

// Jednotky sú metre a sekundy. Os d vedie dolu svahom, os x naprieč.
// Základný sklon vyjadrujú zložky zrýchlenia pozdĺž a kolmo na svah.
// Kratšie vlny kopca aj rampy majú navyše skutočný výškový profil.
const STEP=1/120;
const GRAVITY=12.8;
// Od vrcholu skoku pribudne 18 % tiaže. Výška ani rýchlosť na vrchole neskočí.
const EXTRA_FALL=GRAVITY*.18;
const MAX_LANDING_ANGLE=35*Math.PI/180;
const RAMP={length:7,width:2.65,rise:1.14};
const rampGradient=2*RAMP.rise/RAMP.length;
function rampHeight(remaining){
  const u=clamp(1-remaining/RAMP.length,0,1);
  return RAMP.rise*u*u;
}
function heightSample(id,d){
  if(courses[id].height)return courses[id].height(d);
  const k=1+id*.17;
  return k*(.85*Math.sin(.063*d)+.32*Math.sin(.091*d)-.57*Math.sin(.034*d));
}
// Trojmetrové uzly sú spoločné pre geometriu, kolízie aj snehové častice.
const profileStart=-180;
const profiles=courses.map((c,id)=>Float64Array.from(
  {length:Math.ceil((c.length+300-profileStart)/3)+1},(_,i)=>heightSample(id,profileStart+i*3)
));
// Za koncom pôvodnej trate si držíme len 256 uzlov (768 m).
// Tie isté vzorky výšky využívajú vrcholy terénu, odpruženie aj kamera.
const longSamples=new Float64Array(256),longNodes=new Float64Array(256);
function longSample(i){
  const k=i&255;
  if(longNodes[k]!==i){
    longNodes[k]=i;
    longSamples[k]=heightSample(0,profileStart+i*3);
  }
  return longSamples[k];
}
function hill(id,d){
  // Rovnaká lineárna interpolácia ako na vykreslených 3 m úsekoch.
  const a=Math.floor(d/3)*3;
  const table=profiles[id],i=(a-profileStart)/3;
  if(id===0&&i>=table.length-1)return mix(longSample(i),longSample(i+1),(d-a)/3);
  return mix(table[i]??heightSample(id,a),table[i+1]??heightSample(id,a+3),(d-a)/3);
}
function slope(id,d){
  return (hill(id,d+1.4)-hill(id,d-1.4))/2.8;
}
function boardState(id){
  return {
    nextEvent:0,terrainFlex:0,d:0,x:0,y:hill(id,0),dx:0,vd:13,vy:0,speed:13,air:false,
    lean:0,edge:0,brake:0,duck:0,skid:0,soft:0,skidSide:1,skidDirection:1,
    boardYaw:0,bank:0,grade:slope(id,0),pitch:Math.atan(slope(id,0)),
    ramp:null,pop:0,latePop:0,buffer:0,clearance:0,
    rail:null,balance:0,railQueued:false,railsDone:0,railMeters:0,
    compress:0,spring:0,hit:0,boost:0,burst:0,falling:false,airtime:0,peak:0,showJump:0,
    grab:0,grabbed:false,grabReach:0,grabSide:0,grabTime:0,grabAim:0,
    noseGrabs:0,tailGrabs:0,spin:0,spinTime:0,spinDir:0,turns:0,
    camX:0,camY:hill(id,0),heading:0,camLift:0,brace:0,
    cleanLandings:0,landingCue:0,crashReason:'',spinTap:0,flipTap:false,
    ice:0,deep:0,pipeRoll:0,pipeSide:0,pipeDone:0,
    rush:0,rushTime:0,rushPower:0,rushCount:0,nearMisses:0,
    flipHold:0,flipDir:-1,flipRequest:0
  };
}

function rideSnow(r,c,input,dt){
  // Náklon sa prenáša na hranu postupne. Prudké prehranenie vyvolá šmyk.
  const steer=r.hit>0?0:input.turn;
  const edgeSpeed=steer===0?19:steer*r.edge<0?18:13;
  r.edge=ease(r.edge,steer,edgeSpeed,dt);
  r.brake=ease(r.brake,r.hit>0?0:Number(input.brake),10,dt);
  // Pri uvoľnení brzdy doska prejde na druhú hranu cez plochú sklznicu.
  if(steer&&r.brake<.25)r.skidDirection=Math.sign(steer);
  if(r.skidSide!==r.skidDirection){
    r.skidSide=ease(r.skidSide,r.skidDirection,22,dt);
    if(Math.abs(r.skidSide-r.skidDirection)<.001)r.skidSide=r.skidDirection;
  }
  let theta=Math.atan2(r.dx,r.vd);
  const across=r.x-piste(course,r.d);
  surfaceContact(r,across);
  r.soft=clamp((Math.abs(across)-(c.width-2.5))/1.85,0,1);
  const reversing=clamp(-theta*steer*2.7,0,1);
  r.skid=ease(r.skid,Math.max(r.brake,reversing*.7,r.soft*.54),13,dt);

  // Normálová sila riadi priľnavosť. Pri vyššej rýchlosti treba na rovnaký
  // oblúk väčší polomer. Pustenie ovládania dosku postupne zarovná.
  const curvature=(slope(course,r.d+2)-slope(course,r.d-2))/4;
  const load=clamp(1+curvature*r.vd*r.vd/GRAVITY,.65,1.35);
  // Na ľade je hrana menej ostrá. Kolená pri prejazde jamou postupne
  // preberajú zaťaženie a na vrchole vlny sa zasa vystierajú.
  const grip=(c.grip??1)*(1-.21*r.skid-.24*r.soft)*(1-.52*r.ice-.16*r.deep)*Math.sqrt(load);
  if(c.height||r.endless){
    // Pri priečnom oblúku v U-rampe sa kolená pod zaťažením pokrčia
    // aj na pozdĺžne rovnom úseku. Pri návrate do stredu sa odľahčia.
    const wall=Math.min(1,Math.abs(r.pipeRoll)*3)*Math.min(.38,r.dx*r.dx*.004);
    r.terrainFlex=ease(r.terrainFlex,Math.max(0,load-1)*.86+wall,10,dt);
  }
  const aim=r.edge*clamp(Math.atan2(17,r.speed),.38,.88);
  const turnLimit=(49+9*Math.abs(steer)+9*reversing)*grip/Math.max(12,r.speed);
  const omega=clamp((aim-theta)*8.55*grip,-turnLimit,turnLimit);
  theta+=omega*dt;
  const outward=Math.sign(across)*Math.sin(theta);
  if(r.soft>0){
    theta-=Math.sign(across)*r.soft*(1.12+Math.max(0,outward)*2.1)*dt;
  }
  theta=clamp(theta,-.97,.97);

  // Sila po spádnici, trenie sklznice a odpor vzduchu úmerný v².
  const pull=c.pull??(5.8+course*.75);
  const downhill=(pull-GRAVITY*r.grade)*Math.cos(theta);
  // Adrenalín zvyšuje cestovnú rýchlosť o 20 %. Doska zrýchľuje plynulo,
  // brzda má prednosť a hybnosť v lete sa nemení skokom.
  const rush=r.rushPower*(1-r.brake);
  // Pri prejazde bránou rýchlosť neposkočí. V nekonečnej jazde
  // sa odpor vzduchu mení plynulo počas prvých siedmich úsekov.
  const pace=c.speed+(r.endless?3*Math.min(1,r.d/2100):0);
  const cruise=pace*(1+.2*rush);
  const drag=(pull-.48)*(1-.41*r.duck)*(r.speed/cruise)**2;
  const resistance=(.48+1.32*r.edge*r.edge+4.4*r.skid+8*r.soft)*(1-.51*r.ice);
  const scrape=(resistance+r.deep*(1.9+.105*r.speed))*load;
  const braking=r.brake*13*clamp((r.speed-5)/8,0,1)*(1-.38*r.ice);
  // Po páde pomôže pri nízkej rýchlosti krátke rozbehnutie.
  const recovery=clamp((16-r.speed)*.52,0,5)*(1-r.brake);
  const drive=r.hit>0?0:downhill+recovery+(r.boost>0?3.7:0);
  const kick=rush*clamp((cruise-r.speed)*.85,0,6);
  const limit=Math.max(40+8*rush,r.speed-5*dt);
  r.speed=clamp(r.speed+dt*(drive+kick-drag-scrape-braking),5.4,limit);
  r.vd=r.speed*Math.cos(theta);
  r.dx=r.speed*Math.sin(theta);
  r.lean=ease(r.lean,clamp(.65*r.edge+.34*omega/1.95,-1,1),12,dt);
  const slip=r.skidSide*.97*r.brake+steer*(.22*reversing+.17*r.ice);
  r.boardYaw=ease(r.boardYaw,clamp(theta+.085*r.edge+slip,-1.34,1.34),14,dt);
  r.bank=ease(r.bank,.48*r.lean*(1-.5*r.skid)-.32*r.brake*r.skidSide,14,dt);
}

function launch(r,vertical,fromRamp){
  r.airtime=0;r.peak=0;r.showJump=0;
  r.landingCue=0;r.brace=0;r.spinTap=0;r.flipTap=false;
  r.didFlip=false;r.flipping=false;r.flipAngle=0;r.flipHold=0;
  r.air=true;r.falling=false;r.vy=vertical;r.buffer=0;r.burst=54;
  resetGrab(r);r.turns=0;r.spin=0;r.spinDir=0;r.spinTime=0;
  r.ramp=null;
  r.latePop=(fromRamp&&!r.pop) ? .1 : 0;
  if(fromRamp||vertical-r.grade*r.vd>3)snowSound('jump',fromRamp?1:.72);
  if(fromRamp){
    if(r.pop>.68)say(tr('SUPER ODRAZ','GREAT POP'),.43);
  }
  r.pop=0;
}

function fallTime(vy,dt){
  return Math.max(0,dt-Math.max(0,vy)/GRAVITY);
}
function advanceHeight(r,dt){
  // Ak vrchol leží uprostred kroku, silnejšie zrýchlenie pôsobí iba po ňom.
  const down=fallTime(r.vy,dt);
  r.y+=dt*(r.vy-.5*GRAVITY*dt)-.5*EXTRA_FALL*down*down;
  r.vy-=GRAVITY*dt+EXTRA_FALL*down;
}
function fly(r,input,dt){
  // Po odraze sa zachová vodorovná hybnosť. Vo vzduchu je dovolená
  // iba jemná korekcia smeru, aby sa dalo doladiť miesto dopadu.
  r.airtime+=dt;
  if(r.falling){
    advanceHeight(r,dt);
    r.pitch=ease(r.pitch,Math.atan(r.grade),10,dt);
    return;
  }
  r.dx+=dt*(input.turn*4.85-.13*r.dx);
  r.vd+=dt*((courses[course].airPull??(3.25+course*.45))-.0044*r.vd*r.vd);
  r.edge=ease(r.edge,0,8,dt);
  r.brake=ease(r.brake,0,11,dt);
  r.skid=ease(r.skid,0,12,dt);
  r.bank=ease(r.bank,0,8,dt);
  r.lean=ease(r.lean,input.turn*.39,6,dt);
  r.boardYaw=ease(r.boardYaw,Math.atan2(r.dx,r.vd)+.14*input.turn,4,dt);
  if(r.latePop>0&&r.buffer>0){
    r.vy+=1.75*(.6+4*r.latePop);r.latePop=0;r.buffer=0;
    say(tr('SUPER ODRAZ','GREAT POP'),.58);tone(325,.16);
  }
  r.latePop=Math.max(0,r.latePop-dt);
  advanceHeight(r,dt);
}

// Predpoveď dotyku musí používať rovnaký oblúk ako samotný let.
function remainingFlight(r){
  const v=r.vy-r.vd*slope(course,r.d);
  let t=(v+Math.sqrt(Math.max(0,v*v+2*GRAVITY*r.clearance)))/GRAVITY;
  for(let i=0;i<3;i++){
    const d=r.d+t*r.vd;
    const down=fallTime(r.vy,t);
    const wall=pipeHeight(course,d,r.x+r.dx*t);
    const err=r.y+r.vy*t-.5*GRAVITY*t*t-.5*EXTRA_FALL*down*down-hill(course,d)-wall;
    const closing=GRAVITY*t+EXTRA_FALL*down-r.vy+slope(course,d)*r.vd;
    if(closing>.5)t=clamp(t+err/closing,0,2.4);
  }
  return t;
}
function tricks(r,input,dt){
  const left=remainingFlight(r);
  flipStep(r,input,left,dt);
  const duration=input.grab ? .515 : .575;
  // Držanie nedá pokyn na ďalšiu nebezpečnú otočku. Nové stlačenie áno.
  const spin=r.spinTap||input.spin;
  if(spin&&!r.spinDir&&(left>duration+.035||(r.spinTap&&left>.14))){
    r.spinDir=spin;r.spinTime=0;r.spinDuration=duration;
  }
  r.spinTap=0;
  if(r.spinDir){
    r.spinTime=Math.min(1,r.spinTime+dt/r.spinDuration);
    r.spin=r.spinDir*TAU*(.5-.5*Math.cos(Math.PI*r.spinTime));
    if(r.spinTime===1){r.turns++;r.spinDir=0;r.spin=0}
  }
  grabStep(r,input,left,dt);
  // Pred kontaktom vyrovnaj dosku podľa miesta dopadu. Čím bližšie
  // je sneh, tým viac sleduj jeho sklon namiesto smeru letu.
  const alpha=Math.atan2(r.vy,r.vd);
  const approach=clamp((left-.06)*4,0,1);
  const target=approach===1?alpha:mix(Math.atan(slope(course,r.d+left*r.vd)),alpha,approach);
  r.pitch=ease(r.pitch,target,10+19*(1-approach),dt);
  const prepare=r.vy<r.vd*r.grade ? .5*clamp((.26-left)/.2,0,1) : 0;
  r.brace=ease(r.brace,prepare,20,dt);
}

function angleError(angle){
  return Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)));
}
function landingFault(r,ontoRail){
  // Zodpovedá orientácii spin.rotation.y v rider.js. Samotné držanie
  // smeru v oblúku nie je chyba, rozhoduje smer rýchlosti pri dotyku.
  if(angleError(r.flipAngle||0)>MAX_LANDING_ANGLE)return 'Nedotočené salto';
  if(angleError(r.spin)>MAX_LANDING_ANGLE)return 'Nedotočená otočka';
  if(!ontoRail&&angleError(r.boardYaw-r.spin-Math.atan2(r.dx,r.vd))>MAX_LANDING_ANGLE)
    return 'Doska naprieč';
  return '';
}
function contact(r,surface,grade,ontoRail=false){
  const impact=Math.max(0,r.vd*grade-r.vy);
  const fault=!r.falling&&landingFault(r,ontoRail);
  r.y=surface;r.vy=0;r.air=false;r.latePop=0;
  r.pitch=Math.atan(grade);
  if(fault){
    crash(fault);
    return false;
  }
  // Tlmená pružina simuluje prácu nôh pri pristátí.
  r.spring+=clamp(impact*2.9,5,39);
  r.burst=Math.round(clamp(impact*9,22,125));
  const loss=clamp((impact-6)*.012+Math.abs(r.lean)*.034,0,.15);
  r.dx*=1-loss;r.vd*=1-loss;
  if(!r.falling){
    if(!ontoRail)snowSound('land',impact/13);
    r.showJump=1.6;land();
  }
  r.flipping=false;r.flipAngle=0;r.flipHold=0;r.flipBuffer=0;
  r.falling=false;
  return true;
}

function stepBoard(r,c,input,dt){
  r.rushPower=ease(r.rushPower,r.rushTime>0?1:0,8,dt);
  r.grade=slope(course,r.d);
  if(r.air||r.rail){
    r.ice=r.deep=0;
    r.terrainFlex=ease(r.terrainFlex,0,12,dt);
  }
  if(r.rail){
    stepRail(r,c,input,dt);
    settleBoard(r,dt);
    return;
  }
  if(!r.air)r.brace=ease(r.brace,0,15,dt);
  r.duck=ease(r.duck,!input.brake&&!r.air&&!r.hit?Number(input.tuck):0,7,dt);
  // Na rampe sa stlačenie medzerníka prenesie až na hranu odrazu.
  if(r.buffer>0&&!r.air&&!r.hit){
    if(r.ramp){
      const seconds=(r.ramp.d-r.d)/Math.max(1,r.vd);
      r.pop=clamp(1-Math.max(0,seconds-.055)*4.3,.16,1);
      r.buffer=0;
    }else{
      launch(r,r.grade*r.vd+pipeLift(r)+5.73,false);
    }
  }
  r.buffer=Math.max(0,r.buffer-dt);
  if(r.air)fly(r,input,dt);
  else rideSnow(r,c,input,dt);

  const old=r.d;
  r.x+=r.dx*dt;r.d+=r.vd*dt;
  const middle=piste(course,r.d);
  const side=Math.sign(r.x-middle);
  const limit=c.width-.67;
  if(Math.abs(r.x-middle)>limit){
    const lateral=(piste(course,r.d+.5)-piste(course,r.d-.5))*r.vd;
    const out=Math.max(0,(r.dx-lateral)*side);
    r.x=middle+side*limit;
    r.dx-=side*out*1.17;
    r.vd*=Math.exp(-dt*.72);
    if(!r.air)r.burst+=2;
  }

  const base=hill(course,r.d)+pipeHeight(course,r.d,r.x);
  r.grade=slope(course,r.d);
  const ramp=r.ramp;
  if(ramp){
    const before=ramp.d-old, after=ramp.d-r.d;
    const lip=after<=0;
    const gradient=rampGradient*clamp(1-after/RAMP.length,0,1);
    if(Math.abs(r.x-ramp.x)>RAMP.width){
      // Z boku rampy sa dá zísť bez prepadnutia priamo na sneh.
      r.pop=0;launch(r,(r.grade+gradient)*r.vd,false);
    }else{
      const gain=rampHeight(after)-rampHeight(before);
      const oldGradient=rampGradient*clamp(1-before/RAMP.length,0,1);
      r.vd=Math.sqrt(Math.max(12,(r.vd*r.vd*(1+oldGradient**2)-2*GRAVITY*gain)/(1+gradient**2)));
      r.y=base+rampHeight(after);
      r.pitch=Math.atan(r.grade+gradient);
      if(lip){
        const pop=.83+1.9*r.pop;
        launch(r,r.grade*r.vd+clamp(r.vd*rampGradient,2,9.45)+pop,true);
      }
    }
  }else if(!r.air){
    r.y=base;r.pitch=Math.atan(r.grade);
  }
  if(r.air){
    r.clearance=Math.max(0,r.y-base);
    r.peak=Math.max(r.peak,r.clearance);
    if(!r.falling)tricks(r,input,dt);
    if(r.y<=base){
      const landingGrade=r.grade+pipeLift(r)/Math.max(1,r.vd);
      if(r.vy<=landingGrade*r.vd||r.y<base-.015)contact(r,base,landingGrade);
    }
  }else{
    r.grab=ease(r.grab,0,17,dt);
  }
  r.clearance=Math.max(0,r.y-base);
  r.speed=Math.hypot(r.dx,r.vd);
  settleBoard(r,dt);
}

function settleBoard(r,dt){
  r.spring+=(-380*r.compress-29*r.spring)*dt;
  r.compress=clamp(r.compress+r.spring*dt,0,1.12);
  if(!r.compress&&r.spring<0)r.spring=0;
}
