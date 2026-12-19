'use strict';

// Os trate zostáva prejazdná. Znamienko označuje stranu, odkiaľ príde prekážka.
// Poloha sa riadi vzdialenosťou, aby pauza ani počet snímok nezmenili kolíziu.
const hazardSites={
  7:[[255,1,'boulder'],[1064,-1,'boulder']],
  8:[[312,1,'pine'],[1440,-1,'pine']]
};
const boulderRadius=1.3;
const pineRoot=11.3,pineHeight=9.2;
function addHazards(list,id){
  const sites=hazardSites[id];
  if(!sites)return list;
  for(const [d,side,kind] of sites){
    list.push({type:'hazard',kind,side,d,x:piste(id,d),done:false});
  }
  return list.sort((a,b)=>a.d-b.d);
}

function hazardDisplay(r){
  if(r.hit||r.falling)return '';
  for(const e of r.hazards){
    const gap=e.d-r.d;
    if(e.done||gap<0||gap>54)continue;
    const pine=e.kind==='pine';
    // Smer ukáž až po prejazde predchádzajúcou bránou slalomu.
    if(gap>29)return pine?tr('PADÁ STROM','FALLING TREE'):tr('PADÁ BALVAN','ROCKFALL');
    const danger=pine?tr('STROM','TREE'):tr('BALVAN','BOULDER');
    return e.side>0?'← '+danger+tr(' · DOĽAVA',' · GO LEFT'):danger+tr(' · DOPRAVA →',' · GO RIGHT →');
  }
  return '';
}

// Balvan dopadne z rímsy a po dvoch odskokoch pokračuje naprieč svahom.
function boulderOffset(gap){
  const t=clamp(1-gap/48,0,1.1);
  return 13.6-9.4*t*(.64+.36*t);
}
function boulderY(gap){
  const t=clamp((48-gap)/18,0,1);
  const hop=gap>10?(30-gap)/20:(10-gap)/10;
  const bounce=hop>0&&hop<1?4*hop*(1-hop)*(gap>10?.61:.16):0;
  return boulderRadius-.06+2.1*(1-t*t)+bounce;
}
function hazardStep(r){
  for(const e of r.hazards){
    if(e.done)continue;
    const gap=e.d-r.d;
    if(gap>2.6)break;
    if(gap< -2.6||r.hit||r.falling){e.done=true;continue}
    const lane=(r.x-e.x)*e.side;
    if(e.kind==='pine'){
      // Kmeň a zužujúca sa koruna. Nízku špičku možno preskočiť.
      const along=pineRoot-lane;
      if(along<-.42||along>pineHeight*1.04+.26)continue;
      const radius=along<1?.3:Math.max(0,Math.min(2.04,2.36-.18*along,(pineHeight*1.04-along)*.41));
      if(Math.abs(gap)>radius+.35||r.clearance>.34+.06*along+.79*radius)continue;
      e.done=true;crash(tr('Spadnutý strom','Fallen tree'));
    }else{
      const dx=lane-boulderOffset(gap),dy=Math.max(0,r.clearance-boulderY(gap));
      if(dx*dx+dy*dy+gap*gap>(boulderRadius+.27)**2)continue;
      e.done=true;crash(tr('Náraz do balvana','Boulder impact'));
    }
  }
}

function basaltBall(batch,d){
  const geom=new T.IcosahedronGeometry(boulderRadius,1);
  const p=geom.getAttribute('position'),rng=randomStream(d);
  const stone=[0x3e2943,0x714356,0x211c36,0x512d40,0x55314d,0x302339];
  const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i)];
  for(let i=0;i<p.count;i+=3){
    const a=vertex(i),b=vertex(i+1),c=vertex(i+2);
    const color=stone[Math.floor(rng()*stone.length)];
    // Rozžeravené pukliny zvýrazňujú smer otáčania.
    if(rng()<.24){
      const midpoint=a.map((v,k)=>(v+b[k]+c[k])/3);
      const inset=q=>q.map((v,k)=>mix(v,midpoint[k],.18));
      const u=inset(a),v=inset(b);
      batch.quad(a,b,v,u,0xff6524,0xffc247);
      batch.tri(a,u,c,color);batch.tri(b,c,v,color);batch.tri(u,v,c,color);
    }else batch.tri(a,b,c,color);
  }
  geom.dispose();
}

function buildHazard(group,e){
  const c=courses[course],pine=e.kind==='pine';
  const root=node(group,e.x,hill(course,e.d),-e.d);
  e.obj=root;
  // Šípky ležia na skutočnom profile snehu a smerujú k voľnej stope.
  const markers=new Batch();
  for(const gap of [6,10,14]){
    const d=e.d-gap;
    const pt=(x,z)=>[piste(course,d-z)+e.side*x,.044,z-d];
    for(const dir of [-1,1]){
      markers.quad(pt(1.7,0),pt(3.2,0),pt(4.5,dir*1.6),pt(3,dir*1.6),0x182b48);
      const edge=(x,z)=>{const a=pt(x,z);a[1]+=.012;return a};
      markers.quad(edge(2,0),edge(2.86,0),edge(4,dir*1.4),edge(3.14,dir*1.4),0xffce34);
    }
  }
  markers.mesh(group,course);
  const body=new Batch(),shadow=new Batch();
  if(pine)tree(body,0,0,0,pineHeight,c,randomStream(e.d));
  else basaltBall(body,e.d);
  shadow.oval(0,0,0,1,1,c.shade);
  // Batch.mesh zvyčajne pripočíta terén. Otáčaný objekt potrebuje lokálne súradnice.
  for(const b of [body,shadow]){
    for(let i=1;i<b.xyz.length;i+=3)b.xyz[i]-=hill(course,-b.xyz[i+1]);
  }
  root.userData.body=body.mesh(root,course);
  root.userData.shadow=shadow.mesh(root,course);
  paintHazard(e,0);
}

function paintHazard(e,d){
  const gap=e.d-d;
  const root=e.obj,{body,shadow}=root.userData;
  root.visible=gap> -2.6;
  if(!root.visible)return;
  if(e.kind==='pine'){
    const t=clamp((51-gap)/39,0,1);
    // Zrýchlenie pri páde, krátke odpruženie konárov, potom pokoj.
    const impact=clamp((12-gap)/8,0,1);
    const angle=.06+1.45*t*t-.11*Math.sin(impact*Math.PI);
    const reach=4.8*Math.sin(angle);
    body.position.set(pineRoot*e.side,.34*t,0);
    body.rotation.z=e.side*angle;
    body.scale.x=1-.21*t;
    shadow.position.set(e.side*(pineRoot-reach),.04,0);
    shadow.scale.set(1.5+.69*reach,1,1.7);
  }else{
    const x=boulderOffset(gap),y=boulderY(gap);
    body.position.set(e.side*x,y,0);
    body.rotation.z=e.side*(13.6-x)/boulderRadius;
    shadow.position.set(e.side*x,.04,0);
    shadow.scale.set(1.54-.1*y,1,1.18-.08*y);
  }
  shadow.rotation.x=Math.atan(slope(course,e.d));
}
