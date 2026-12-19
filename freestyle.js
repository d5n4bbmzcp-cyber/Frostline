'use strict';

// Kruh za hranou rampy je nepovinný. Prelet stredom dá bonus aj bez triku.
const RING_RADIUS=2.65;
const ringOuter=keepGeometry(new T.TorusGeometry(RING_RADIUS,.164,8,64));
const ringInner=keepGeometry(new T.TorusGeometry(RING_RADIUS,.121,8,64));
// Všetkých osem značiek rovnakej farby tvorí jeden zdieľaný objekt.
// Každá dvojica sa otáča spolu s kruhom bez samostatných volaní WebGL.
function ringMarks(base,offset,phase){
  const vertices=[];
  const piece=base.index?base.toNonIndexed():base;
  for(let i=0;i<8;i++){
    const a=TAU*i/8+phase,cos=Math.cos(a),sin=Math.sin(a);
    const p=piece.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j)+offset,y=p.getY(j);
      vertices.push(x*cos-y*sin,x*sin+y*cos,p.getZ(j));
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  return keepGeometry(geo);
}
const ringDash=ringMarks(new T.TorusGeometry(RING_RADIUS,.159,8,10,.29),0,0);
const ringJewel=ringMarks(new T.OctahedronGeometry(.21),RING_RADIUS+.38,.48);
function buildRing(group,e){
  const ring=node(group,e.x,hill(course,e.d)+e.center,-e.d);
  const cyan=0x40f9ff, ink=0x074784;
  shape(ring,ringOuter,ink,0,0,0,1,1,1,true);
  shape(ring,ringInner,cyan,0,0,.105,1,1,1,true);
  const beads=node(ring);
  shape(beads,ringDash,0xffffff,0,0,.109,1,1,1,true);
  shape(beads,ringJewel,0x39e9ff,0,0,0,1,1,1,true);
  e.obj=ring;e.beads=beads;
}
function updateRings(rings,t,d){
  for(const e of rings){
    e.obj.visible=e.d>d-6.8;
    e.beads.rotation.z=t*.95;
  }
}
function hitRing(e,r){
  if(!r.air||r.falling||Math.hypot(r.x-e.x,r.clearance+.85-e.center)>RING_RADIUS+.06)return;
  r.rings++;r.boost=Math.max(r.boost,2.65);
  r.ringFlash=.68;chargeRush(r,14);
  const bonus=earn(450);
  say(tr('KRUH   +','RING   +')+num(bonus),.63);
  tone(740,.19);tone(989,.28,.065);tone(1480,.29,.12);
}

// Smer sa volí vo vzduchu. Jeden skok môže získať jeden bonus za úchop.
const GRAB_HOLD=.2;
function resetGrab(r){
  r.grab=r.grabReach=r.grabAim=r.grabSide=r.grabTime=0;
  r.grabbed=false;
}
function grabName(side){
  return side>0?'NOSE GRAB':side<0?'TAIL GRAB':'GRAB';
}
function grabStep(r,input,left,dt){
  if(!input.grab&&!r.grab&&!r.grabReach)return;
  const active=input.grab&&left>.16;
  const axis=input.tuck-input.brake;
  const aim=active?(r.grabSide||(Math.abs(axis)>.55?Math.sign(axis):0)):0;
  if(r.grabAim!==aim){
    r.grabAim=aim;
    r.grabTime=0;
  }
  // Pri poslednej štvrtine sekundy sa rozsah pohybu plynulo zmenší
  // až na nulu. Na uvoľnenie dosky tak netreba čakať na dotyk so zemou.
  if(left>.16){
    r.grab=ease(r.grab,active?1:0,15,dt);
    r.grabReach=ease(r.grabReach,aim,15,dt);
  }
  if(left<.23){
    const t=left/.23,limit=t*t*(3-2*t);
    r.grab=Math.min(r.grab,limit);
    r.grabReach=clamp(r.grabReach,-limit,limit);
  }
  if(r.grab>.76)r.grabbed=true;
  if(!aim||r.grabSide)return;
  r.grabTime+=dt;
  if(r.grabTime+1e-8>=GRAB_HOLD){
    r.grabSide=aim;
    tone(aim>0?784:587,.12);
  }
}

// Salto sa točí okolo pásu jazdca. Je nezávislé od rotácie okolo zvislej osi.
const flipPivot=new T.Vector3();
function applyFlip(root,angle){
  if(!angle)return;
  root.position.add(flipPivot.set(0,.82,0).applyQuaternion(root.quaternion));
  root.rotateX(angle);
  root.position.sub(flipPivot.set(0,.82,0).applyQuaternion(root.quaternion));
}
// Jazdec smeruje po zápornej osi Z. Záporná rotácia okolo X je salto vpred.
function flipDirection(tuck,brake){
  const axis=brake-tuck;
  return Math.abs(axis)>.55?Math.sign(axis):0;
}
function flipStep(r,input,left,dt){
  if(!r.flipping&&!r.didFlip){
    const dir=flipDirection(input.tuck,input.brake);
    // Krátke ťuknutia sa nesčítavajú. X s tým istým smerom patrí úchopu.
    if(!dir||input.grab||r.grabbed||dir*r.flipHold<0)r.flipHold=0;
    if(dir&&!input.grab&&!r.grabbed)r.flipHold+=dir*dt;
    const manual=r.flipBuffer>0&&(left>=.87||(r.flipTap&&left>.2));
    const auto=Math.abs(r.flipHold)>=.15&&left>=.70;
    if(manual||auto){
      r.flipDir=manual?(r.flipRequest||dir||-1):dir;
      r.flipBuffer=0;r.flipHold=0;
      r.flipping=true;r.flipTime=0;
      r.flipDuration=clamp(left-.09,manual?.78:.61,.99);
    }
  }
  r.flipTap=false;
  if(!r.flipping)return;
  // Neskoro začaté salto sa už tesne nad snehom nedokončí samo.
  r.flipTime=Math.min(1,r.flipTime+dt/r.flipDuration);
  const t=r.flipTime;
  r.flipAngle=r.flipDir*TAU*(t*t*(3-2*t));
  if(t>=1){
    r.flipAngle=0;r.flipping=false;r.didFlip=true;
  }
}

// Rýchly pád na bok, krátky šmyk, potom plynulé postavenie sa na dosku.
function fallPose(hit){
  if(hit<=0)return 0;
  const t=clamp(Math.min((1-hit)/.16,hit/.49),0,1);
  return t*t*(3-2*t);
}
function rideCrouch(r){
  return Math.max(r.duck,r.brace,r.terrainFlex,r.rushPower*.55*(1-r.brake));
}
// Nedotočený trik doznie pri prechode do pádu, nepreskočí v jedinej snímke na 0°.
function rideSpin(r){
  return r.hit>.84?r.tumbleYaw*(1-fallPose(r.hit)):r.spin;
}
function rideFlip(r){
  return r.hit>.84?r.tumbleFlip*(1-fallPose(r.hit)):r.flipAngle;
}
