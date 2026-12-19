'use strict';

// Každý pás má vedľa seba aj bežný sneh. Šírka a stred sú v metroch
// od osi trate. Obrys aj priľnavosť používajú tie isté trojmetrové uzly.
const surfaceZones={
  0:[{start:132,end:171,x:-4,w:5},{start:315,end:360,x:5,w:5.5},
    {start:516,end:555,x:-5,w:5.2},{start:828,end:876,x:4,w:5}],
  4:[{start:99,end:132,x:2,w:5,ice:true},{start:198,end:240,x:-1,w:5.1,ice:true},
    {start:492,end:552,x:2,w:5.8,ice:true},{start:786,end:831,x:-3,w:5,ice:true},
    {start:1032,end:1065,x:1,w:4.7,ice:true}],
  8:[{start:411,end:447,x:3,w:5.6},{start:918,end:960,x:-4,w:5.2}]
};
function zoneEdge(z,d,side){
  const taper=clamp(Math.min(d-z.start,z.end-d)/10,0,1);
  return z.x+side*(.4+taper*(z.w-.4+.53*Math.sin(d*.39+side)));
}
function surfaceContact(r,across){
  r.ice=r.deep=0;
  const zones=surfaceZones[course];
  if(!zones||r.ramp)return;
  for(const z of zones){
    if(r.d<z.start)break;
    if(r.d>z.end)continue;
    const d=Math.floor(r.d/3)*3,t=(r.d-d)/3;
    const side=across>z.x?1:-1;
    const edge=mix(zoneEdge(z,d,side),zoneEdge(z,d+3,side),t);
    const depth=clamp(Math.min((edge-across)*side,r.d-z.start,z.end-r.d)/1.3,0,1);
    if(z.ice)r.ice=depth;
    else r.deep=depth;
    break;
  }
}
function surfaceHint(r){
  if(r.air||r.notice||r.rail)return '';
  if(r.ice>.55)return tr('ĽAD  ·  JEMNE ZATÁČAJ','ICE  ·  STEER GENTLY');
  if(r.deep>.55)return tr('PRAŠAN','DEEP SNOW');
  return '';
}
function buildSurfaces(b,id,s){
  const zones=surfaceZones[id];
  if(!zones)return;
  for(const z of zones){
    if(z.end<=s||z.start>=s+60)continue;
    for(let d=Math.max(z.start,s);d<Math.min(z.end,s+60);d+=3){
      const rng=randomStream(d*2039);
      const left=piste(id,d)+zoneEdge(z,d,-1),right=piste(id,d)+zoneEdge(z,d,1);
      const ahead=piste(id,d+3);
      const left2=ahead+zoneEdge(z,d+3,-1),right2=ahead+zoneEdge(z,d+3,1);
      const point=(u,t,y=.016)=>[mix(mix(left,right,u),mix(left2,right2,u),t),y,-d-3*t];
      if(z.ice){
        const cyan=[0x8ddbef,0x77cee9,0x70c2df,0x92d8ee];
        const tint=()=>cyan[Math.floor(rng()*cyan.length)];
        const p=point(.36+rng()*.3,.5);
        b.tri(point(0,0),point(1,0),p,tint());b.tri(point(1,0),point(1,1),p,tint());
        b.tri(point(1,1),point(0,1),p,tint());b.tri(point(0,1),point(0,0),p,tint());
        // Drobné lomy a odlesky, bez samostatného materiálu či textúry.
        for(const u of [.035,.96,.2+.42*rng()]){
          const v=u<.8?u+.12:u-.07;
          b.tri(point(u,.08,.019),point(u+.016,.1,.019),point(v,.8,.019),0xe0fcff);
          b.tri(point(v,.8,.019),point(v-.007,.76,.019),point(v-.056,.92,.019),0xadf6ff);
        }
      }else{
        b.quad(point(0,0),point(1,0),point(1,1),point(0,1),0xd6e8fa,0xdbeaf9);
        // Mäkké svetlé záveje a úzke modré tiene v smere jazdy.
        for(let i=0;i<5;i++){
          const u=(i+rng()*.4+.3)/5,t=.25+rng()*.45;
          const ridge=point(u,t,.072);
          b.tri(point(u-.065,t-.23),ridge,point(u,t+.29),0xb4d0e7);
          b.tri(point(u,t-.24),ridge,point(u+.12,t+.17),0xffffff);
          b.tri(point(u,t+.29),ridge,point(u+.12,t+.17),0xeef9ff);
        }
      }
    }
  }
}
