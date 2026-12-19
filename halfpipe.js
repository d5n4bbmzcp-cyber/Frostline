'use strict';

// Nad oblakmi. Stredných 14 m je rovných, zostáva v nich aj zábradlie.
const PIPE={id:6,start:273,end:378,flat:7,width:8,rise:3.4};
function pipeScale(d){
  const u=clamp(Math.min(d-PIPE.start,PIPE.end-d)/18,0,1);
  return u*u*(3-2*u);
}
function pipeHeight(id,d,x){
  if(id!==PIPE.id||d<=PIPE.start||d>=PIPE.end)return 0;
  const u=clamp((Math.abs(x-piste(id,d))-PIPE.flat)/PIPE.width,0,1);
  return PIPE.rise*pipeScale(d)*u*u;
}
function pipeBank(id,d,x){
  if(id!==PIPE.id||d<=PIPE.start||d>=PIPE.end)return 0;
  const offset=x-piste(id,d);
  const u=clamp((Math.abs(offset)-PIPE.flat)/PIPE.width,0,1);
  return Math.atan(Math.sign(offset)*2*PIPE.rise*pipeScale(d)*u/PIPE.width);
}
// Zmena výšky počas jazdy šikmo cez stenu. Pri odraze sa prenesie
// aj časť zvislej rýchlosti, odraz z hrany však nenahradí veľkú rampu.
function pipeLift(r){
  if(course!==PIPE.id||r.d<=PIPE.start||r.d>=PIPE.end)return 0;
  const sample=t=>pipeHeight(course,r.d+t*r.vd,r.x+t*r.dx);
  return clamp((sample(.02)-sample(-.02))/.04,-4,4);
}
function pipeStep(r,dt){
  if(course!==PIPE.id||r.d<PIPE.start)return;
  if(r.d>=PIPE.end){
    if(r.pipeRoll)r.pipeRoll=0;
    return;
  }
  const bank=pipeBank(course,r.d,r.x);
  const roll=r.rail?0:bank*clamp(1-r.clearance*1.5,0,1);
  r.pipeRoll=ease(r.pipeRoll||0,roll,26,dt);
  if(r.hit||r.falling||r.rail){r.pipeSide=0;return}
  if(r.air)return;
  const side=Math.sign(bank);
  if(side){
    const sample=d=>pipeHeight(course,d,r.x);
    r.pitch=Math.atan(r.grade+sample(r.d+.5)-sample(r.d-.5));
    // Pri výjazde sa časť kinetickej energie mení na výšku. Pri návrate
    // sa uvoľní naspäť, priečna zložka tiaže stáča dosku do žľabu.
    const delta=sample(r.d)-pipeHeight(course,r.d-r.vd*dt,r.x-r.dx*dt);
    const speed=Math.sqrt(Math.max(5.4**2,r.speed*r.speed-2*GRAVITY*delta));
    r.dx-=GRAVITY*Math.sin(bank)*Math.cos(bank)*dt;
    r.dx=clamp(r.dx,-.91*speed,.91*speed);
    r.vd=Math.sqrt(speed*speed-r.dx*r.dx);
    r.speed=speed;
    if(sample(r.d)>=.85&&r.dx*side>1)r.pipeSide=side;
  }else if(r.pipeSide){
    const flag=r.pipeSide<0?1:2;
    r.pipeSide=0;
    if(r.pipeDone&flag)return;
    r.pipeDone=(r.pipeDone||0)|flag;
    r.tricks++;chargeRush(r,20);
    say('WALLRIDE   +'+num(earn(450)),.9);
    tone(523,.16);tone(784,.24,.08);
  }
}
function pipeHint(r){
  return course===PIPE.id&&!r.hit&&!r.air&&r.d>=252&&r.d<292?
    tr('U-RAMPA  ·  VYJDI NA STENU A SPÄŤ','HALFPIPE  ·  CARVE UP AND BACK'):'';
}

function buildPipe(b,id,s){
  if(id!==PIPE.id||s+60<=PIPE.start||s>=PIPE.end)return;
  const ink=0x203765,mint=0x44f3db;
  for(const sign of [-1,1]){
    const p=(u,d,y=0)=>{
      const x=piste(id,d)+sign*(PIPE.flat+u);
      return [x,pipeHeight(id,d,x)+y,-d];
    };
    const shades=sign>0?[0xe7fbff,0xd8f3ff,0xc3ebff,0xb7e6ff]:
      [0xcee5ff,0xc2ddff,0xaccdfc,0x93bff7];
    for(let d=Math.max(PIPE.start,s);d<Math.min(PIPE.end,s+60);d+=3){
      const band=(l,r,y,col)=>b.quad(p(l,d,y),p(r,d,y),p(r,d+3,y),p(l,d+3,y),col);
      for(let i=0;i<PIPE.width;i++)band(i,i+1,.012,shades[i>>1]);
      // Čiara v polovici steny označuje výšku potrebnú na Wallride.
      if(d>=PIPE.start+18&&d<PIPE.end-18){
        band(3.88,4.12,.043,ink);
        band(4.12,4.33,.047,mint);
        if(d%12===0)band(4.33,6,.05,mint);
      }
      band(7.46,8,.055,ink);
      band(7.6,7.88,.075,d%6?0xff654b:0xfff6f0);
      b.quad(p(8,d),p(8,d+3),p(8,d+3,-pipeScale(d+3)*PIPE.rise),
        p(8,d,-pipeScale(d)*PIPE.rise),0x6a96cb);
    }
  }
}
