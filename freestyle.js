'use strict';

// Kruh za hranou rampy je nepovinný. Prelet stredom dá bonus aj bez triku.
const RING_RADIUS=2.65;
const ringOuter=keepGeometry(new T.TorusGeometry(RING_RADIUS,.164,8,64));
const ringInner=keepGeometry(new T.TorusGeometry(RING_RADIUS,.121,8,64));
const ringDash=keepGeometry(new T.TorusGeometry(RING_RADIUS,.159,8,10,.29));
const ringJewel=keepGeometry(new T.OctahedronGeometry(.21));
function buildRing(group,e){
  const ring=node(group,e.x,hill(course,e.d)+e.center,-e.d);
  const cyan=0x40f9ff, ink=0x074784;
  shape(ring,ringOuter,ink,0,0,0,1,1,1,true);
  shape(ring,ringInner,cyan,0,0,.105,1,1,1,true);
  const beads=node(ring);
  for(let i=0;i<8;i++){
    const a=TAU*i/8;
    const mark=shape(beads,ringDash,0xffffff,0,0,.109,1,1,1,true);
    mark.rotation.z=a;
    const jewel=shape(beads,ringJewel,0x39e9ff,
      (RING_RADIUS+.38)*Math.cos(a+.48),(RING_RADIUS+.38)*Math.sin(a+.48),0,1,1,1,true);
    jewel.rotation.z=a+.48;
  }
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
  r.ringFlash=.68;
  const bonus=earn(450);
  say('KRUH   +'+num(bonus),.63);
  tone(740,.19);tone(989,.28,.065);tone(1480,.29,.12);
}

// Salto sa točí okolo pásu jazdca. Je nezávislé od rotácie okolo zvislej osi.
const flipPivot=new T.Vector3();
function applyFlip(root,angle){
  if(!angle)return;
  root.position.add(flipPivot.set(0,.82,0).applyQuaternion(root.quaternion));
  root.rotateX(angle);
  root.position.sub(flipPivot.set(0,.82,0).applyQuaternion(root.quaternion));
}
function flipStep(r,left,dt){
  if(r.flipBuffer>0&&!r.flipping&&!r.didFlip&&(left>=.87||(r.flipTap&&left>.2))){
    r.flipBuffer=0;
    r.flipping=true;r.flipTime=0;
    r.flipDuration=clamp(left-.09,.78,.99);
  }
  r.flipTap=false;
  if(!r.flipping)return;
  // Neskoro začaté salto sa už tesne nad snehom nedokončí samo.
  r.flipTime=Math.min(1,r.flipTime+dt/r.flipDuration);
  const t=r.flipTime;
  r.flipAngle=-TAU*(t*t*(3-2*t));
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
  return Math.max(r.duck,r.brace);
}
// Nedotočený trik doznie pri prechode do pádu, nepreskočí v jedinej snímke na 0°.
function rideSpin(r){
  return r.hit>.84?r.tumbleYaw*(1-fallPose(r.hit)):r.spin;
}
function rideFlip(r){
  return r.hit>.84?r.tumbleFlip*(1-fallPose(r.hit)):r.flipAngle;
}
