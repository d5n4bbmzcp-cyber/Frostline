'use strict';

// Súradnice x sú vo svete, aby odraz a kruh ležali na rovnakej priamke.
// Zábradlie určuje poloha začiatku nájazdu, výjazdu a dĺžka hornej plochy.
const parkRows=[
  {d:62,jump:0},
  {d:149,rails:[[0,0,27]]},
  {d:238,rails:[[-13,-16,20],[-5,-8,20]]},
  {d:406,jump:1},
  {d:554,jump:16,rails:[[9,12,36]]},
  {d:718,jump:-2,rails:[[5,1,34]]},
  {d:822,rails:[[-8.5,-10,27]]},
  {d:1028,jump:3.5,rails:[[-3,1.5,30]]},
  {d:1194,jump:10.5,rails:[[17,16,30]]},
  {d:1350,jump:-1.6},
  {d:1445,rails:[[-10,-7,16],[-2,1,16]]},
  {d:1518,jump:0}
];

function parkEvents(){
  const list=[];
  function put(type,d,x,extra){
    list.push({type,d,x,offset:x-piste(6,d),done:false,...extra});
  }
  for(const {d,jump,rails=[]} of parkRows){
    const fork=rails.length+Number(jump!==undefined)>1;
    // Pred voľbou sa stopa končí v strede. Za druhú vetvu sa tak nestratí kombo.
    if(!fork){
      const x=jump??rails[0][0];
      for(const delta of d===149?[-18,-11]:[-26,-19,-12])put('gem',d+delta,x);
    }
    if(jump!==undefined){
      put('ramp',d,jump);
      const y=4.5+hill(6,d)+14*slope(6,d)-hill(6,d+14);
      put('ring',d+14,jump,{center:clamp(y,3.7,5.75)});
    }
    for(const [x,exit,length] of rails){
      const slopeX=(exit-x)/(length+RAIL.lead);
      put('rail',d,x+RAIL.lead*slopeX,{end:d+length,slopeX});
    }
  }
  for(const d of [199,206,213,498,505,512,659,666,673,1132,1139,1146,1602,1609,1616]){
    put('gem',d,piste(6,d));
  }
  return list.sort((a,b)=>a.d-b.d);
}

// Smerovky a vlajky zdieľajú geometriu úseku. Fialová označuje park,
// tyrkysová U-rampu, oranžová zábradlie a modrá odraz.
function buildPark(b,s){
  const purple=0xb85cff,ink=0x172b61,mint=0x1de6cc,orange=0xff741f,blue=0x1689fc;
  const here=d=>d>=s&&d<s+60;
  function marker(d,side,color){
    const x=piste(6,d)+side*15.3;
    const p=(u,y,z=0)=>[x+side*u,y,z-d];
    b.quad(p(0,0),p(.18,0),p(.18,5.8),p(0,5.8),ink);
    b.quad(p(.18,1),p(2,1.8),p(2,5.8),p(.18,5.8),color);
    b.tri(p(.18,3,.02),p(2,4.7,.02),p(2,1.8,.02),ink);
    for(const y of [3.7,4.6]){
      for(const a of [-1,1])b.quad(p(1,y,.05),p(1+a*.7,y-.62,.05),
        p(1+a*.7,y-.22,.05),p(1,y+.4,.05),0xffffff);
    }
  }
  function arrow(d,x,dx,col){
    const p=(u,t,y)=>[x+u,y,-d-t];
    for(const a of [-1,1]){
      const arm=1.18*a;
      b.quad(p(0,0,.04),p(arm,-1,.04),p(arm,-.18,.04),p(0,.82,.04),ink);
      b.tri(p(0,1.6,.05),p(-1.06,0,.05),p(1.06,0,.05),col);
      b.quad(p(0,1.6,.06),p(arm,0,.06),p(arm+dx,.65,.06),p(dx,2.25,.06),col);
    }
  }
  for(const d of [18,129,263,389,516,681,787,871,1008,1154,1316,1416,1496]){
    if(here(d))for(const side of [-1,1])marker(d,side,d===263||d===871?mint:purple);
  }
  for(const start of [273,882]){
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const d=start+5+i*6;
      if(here(d))arrow(d,piste(6,d)+side*(3+i*1.25),side*.68,mint);
    }
  }
  for(const {d,jump,rails=[]} of parkRows){
    if(rails.length+Number(jump!==undefined)<2)continue;
    for(const delta of [30,23,16]){
      const t=d-delta;
      if(!here(t))continue;
      if(jump!==undefined)arrow(t,jump,0,blue);
      for(const [x] of rails)arrow(t,x,0,orange);
    }
  }
}
