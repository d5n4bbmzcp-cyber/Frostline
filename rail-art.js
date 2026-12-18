'use strict';

// Rovnaká os ako pri jazde po zábradlí. Batch.mesh pridá výšku svahu.
function buildRail(b,e){
  const {width:w,height:h,lead}=RAIL;
  const start=e.d-lead, green=e.end-RAIL.zone;
  const navy=0x102944, steel=0x335676, orange=0xff671d, lime=0xd4ff46;
  const p=(u,d,y)=>[railX(e,d)+u,y,-d];
  const band=(l,r,a,z,y,c)=>b.quad(p(l,a,y),p(r,a,y),p(r,z,y),p(l,z,y),c);
  // Každé tri metre mení terén sklon. Priečne spoje ležia presne na zlome.
  function sections(from,to,draw){
    for(let d=from;d<to;){
      const next=Math.min(3*(Math.floor(d/3)+1),to);
      draw(d,next);
      d=next;
    }
  }
  function arrow(d,width,y,color){
    for(const s of [-1,1]){
      const x=s*width;
      b.quad(p(x,d,y),p(0,d+.67,y),p(0,d+1.18,y),p(x,d+.51,y),color);
    }
  }

  // Prístup cez zrezaný snehový klin s oranžovými vodidlami.
  for(const d of [start-6,start-3.5])arrow(d,w+.12,.038,orange);
  const rise=d=>h*(d-start)/lead;
  sections(start,e.d,(a,z)=>{
    const u=rise(a),v=rise(z);
    b.quad(p(-w,a,u),p(w,a,u),p(w,z,v),p(-w,z,v),0xdef5ff);
    for(const s of [-1,1]){
      const x=s*w, rim=s*(w+.34);
      b.quad(p(rim,a,0),p(x,a,u),p(x,z,v),p(rim,z,0),s>0?0x9ab8d8:0xbad8ef);
      b.quad(p(x,a,u+.01),p(x-s*.14,a,u+.01),p(x-s*.14,z,v+.01),p(x,z,v+.01),orange);
    }
  });

  function deck(a,z,color){
    band(-w+.12,w+.46,a,z,.018,courses[course].shade);
    band(-w+.12,w-.12,a,z,h,color);
    for(const s of [-1,1]){
      const x=s*w;
      band(x-s*.12,x-s*.065,a,z,h,navy);
      band(x-s*.065,x,a,z,h,0xf6ffff);
      b.quad(p(x,a,h),p(x,z,h),p(x,z,h-.065),p(x,a,h-.065),0x9fc3e3);
      b.quad(p(x,a,h-.065),p(x,z,h-.065),p(x,z,h-.24),p(x,a,h-.24),navy);
      b.quad(p(x,a,h-.24),p(x,z,h-.24),p(x-s*.07,z,h-.29),p(x-s*.07,a,h-.29),color);
    }
  }
  sections(e.d,green,(a,z)=>deck(a,z,orange));
  sections(green,e.end,(a,z)=>deck(a,z,lime));
  b.quad(p(-w,e.end,h),p(w,e.end,h),p(w,e.end,h-.24),p(-w,e.end,h-.24),navy);
  for(const d of [green+.6,green+2.55])arrow(d,w-.2,h+.02,navy);

  // Dvojice nôh s priečnou výstuhou a oranžovou pätkou.
  const pairs=Math.ceil((e.end-e.d)/5);
  for(let i=0;i<=pairs;i++){
    const d=mix(e.d+.48,e.end-.48,i/pairs), a=d-.095, z=d+.095;
    for(const s of [-1,1]){
      const x=s*(w-.2), inner=x-s*.16;
      b.quad(p(x,a,0),p(x,z,0),p(x,z,h-.24),p(x,a,h-.24),steel);
      for(const q of [a,z])b.quad(p(x,q,0),p(inner,q,0),p(inner,q,h-.24),p(x,q,h-.24),navy);
      b.quad(p(x+s*.01,a,0),p(x+s*.01,z,0),p(x+s*.01,z,.11),p(x+s*.01,a,.11),orange);
    }
    b.quad(p(-w+.36,a,.26),p(w-.36,a,.26),p(w-.36,a,h-.24),p(-w+.36,a,h-.24),steel);
  }
}

// Krátke iskry letia od oboch hrán dosky. Všetky zdieľajú jedinú geometriu.
function makeRailSparks(scene){
  const count=38,verts=new Float32Array(count*9),colors=new Float32Array(count*9);
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(verts,3);
  const bright=new T.Color(0xfff89e),ember=new T.Color(0xff691a);
  for(let i=0;i<count;i++){
    bright.toArray(colors,9*i);bright.toArray(colors,9*i+3);ember.toArray(colors,9*i+6);
  }
  geo.setAttribute('position',pos);
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const streaks=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  streaks.frustumCulled=false;streaks.visible=false;scene.add(streaks);
  return r=>{
    const e=r?.rail;
    streaks.visible=!!e&&r.d>=e.d;
    if(!streaks.visible)return;
    for(let i=0;i<count;i++){
      const side=i%2?1:-1;
      const t=(r.seconds*5+i*.38197)%1;
      const back=t*Math.min(4.4,r.vd*.15);
      const d=r.d-back;
      const x=railX(e,d)+side*(.57+t*(.58+.6*Math.sin(i*37)));
      const y=hill(course,d)+RAIL.height+.056+t*(.33+.31*Math.cos(i*13))-.48*t*t;
      const w=d<e.d?0:.026*(1-t);
      pos.setXYZ(3*i,x-w,y-w,-d);
      pos.setXYZ(3*i+1,x+w,y+w,-d);
      pos.setXYZ(3*i+2,x+w*side*3,y-w*2,-d+w*17);
    }
    pos.needsUpdate=true;
  };
}
