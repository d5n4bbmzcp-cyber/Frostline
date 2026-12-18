'use strict';

// Osobný rekord v čase je nezávislý od bodov. Ukladáme pohyb a postoj,
// takže prehrávanie nezávisí od počtu snímok ani od ďalších zmien fyziky.
function makeGhost(scene){
  // 20 vzoriek za sekundu, 18 bajtov na vzorku, približne 29 kB za minútu
  // po prevode na Base64. Posledná vzorka vždy patrí presnému času dojazdu.
  const hz=20, stride=18, key=id=>'frostline.ghost.v1.'+id;
  const countFor=t=>Math.ceil(t*hz-1e-7)+1;
  let id, previous, recording, persisted=true;
  const records=courses.map((course,index)=>{
    try{
      const data=localStorage.getItem(key(index));
      if(!data||data.length>650000)return null;
      const {length,time,replay}=JSON.parse(data);
      if(length!==course.length||!Number.isFinite(time)||time<=0||time>1200)return null;
      const raw=atob(replay);
      if(raw.length!==countFor(time)*stride)return null;
      const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
      const view=new DataView(bytes.buffer);
      if(view.getUint16(0)!==0||view.getUint16(bytes.length-stride)!==65535)return null;
      for(let i=stride;i<bytes.length;i+=stride){
        if(view.getUint16(i)<view.getUint16(i-stride))return null;
      }
      return {time,view};
    }catch{
      // Nepoužiteľný záznam jednej trate nesmie zablokovať ostatné trate.
      return null;
    }
  });

  function capture(r){
    const sample=new DataView(new ArrayBuffer(stride));
    sample.setUint16(0,Math.round(65535*clamp(r.d/courses[id].length,0,1)));
    sample.setInt16(2,Math.round(r.x*256));
    sample.setInt16(4,Math.round(r.y*256));
    sample.setInt8(6,Math.round(r.pitch*80));
    sample.setInt8(7,Math.round(r.lean*127));
    sample.setInt8(8,Math.round(r.boardYaw*80));
    sample.setInt8(9,Math.round(r.bank*127));
    sample.setUint8(10,r.air?Math.round(255*clamp(r.clearance*.83,0,1)):0);
    sample.setUint8(11,Math.round(r.grab*255));
    sample.setUint8(12,Math.round(Math.sin(Math.PI*clamp((r.hit-.52)/.76,0,1))*255));
    sample.setUint8(13,Math.round(r.duck*255));
    sample.setUint8(14,Math.round(r.compress*220));
    sample.setUint8(15,Math.round(r.brake*255));
    sample.setUint8(16,Math.round(r.spin*256/TAU));
    sample.setUint8(17,Math.round((r.flipAngle||0)*256/TAU));
    recording.push(...new Uint8Array(sample.buffer));
  }
  function start(index,r){
    hide();
    id=index;
    previous=records[id];
    recording=[];
    capture(r);
  }
  function step(r){
    if(!recording||r.seconds>1200)return;
    if(Math.floor(r.seconds*hz+1e-7)>=recording.length/stride)capture(r);
  }
  function finish(r){
    hide();
    if(!recording||r.d<courses[id].length||r.seconds<=0||r.seconds>1200||
      r.seconds>=(records[id]?.time??Infinity))return false;
    if(recording.length<countFor(r.seconds)*stride)capture(r);
    const bytes=Uint8Array.from(recording);
    recording=null;
    records[id]={time:r.seconds,view:new DataView(bytes.buffer)};
    try{
      let binary='';
      for(let i=0;i<bytes.length;i+=8192){
        binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
      }
      localStorage.setItem(key(id),JSON.stringify({
        length:courses[id].length,time:r.seconds,replay:btoa(binary)
      }));
      persisted=true;
    }catch{
      // Aj po naplnení úložiska je rekord dostupný do zavretia stránky.
      persisted=false;
    }
    return true;
  }

  // Časový rozdiel pri rovnakom prejdenom úseku. Mínus znamená náskok.
  function delta(r){
    if(!previous)return null;
    const {view,time}=previous;
    const target=65535*clamp(r.d/courses[id].length,0,1);
    if(target>=65535)return r.seconds-time;
    const last=view.byteLength/stride-1;
    let a=0,b=last;
    while(b-a>1){
      const mid=(a+b)>>1;
      if(view.getUint16(mid*stride)<=target)a=mid;
      else b=mid;
    }
    const start=view.getUint16(a*stride),end=view.getUint16(b*stride);
    const fraction=(target-start)/Math.max(1,end-start);
    return r.seconds-mix(a/hz,b===last?time:b/hz,fraction);
  }

  let rider;
  const materials=new Map();
  function build(){
    rider=makeRider(scene);
    const dark=new T.Color(0x0867cf),bright=new T.Color(0x92ffff);
    rider.root.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const original=mesh.material;
      if(!materials.has(original)){
        const mat=original.clone();
        const c=original.color;
        const level=Math.sqrt((c.r+c.g+c.b)/3);
        mat.color.copy(dark).lerp(bright,level);
        mat.transparent=true;
        mat.depthWrite=false;
        if(mat.emissive)mat.emissive.set(0x084d7c);
        materials.set(original,mat);
      }
      mesh.material=materials.get(original);
    });
  }
  function hide(){
    if(rider)rider.root.visible=false;
  }
  function paint(r,enabled){
    if(!enabled||!previous||r.ready>0||r.seconds>=previous.time)return hide();
    const {view,time}=previous;
    const last=view.byteLength/stride-1;
    const i=Math.min(Math.floor(r.seconds*hz),last-1);
    const t0=i/hz,t1=i+1===last?time:(i+1)/hz;
    const f=clamp((r.seconds-t0)/(t1-t0),0,1),a=i*stride,b=a+stride;
    const d=mix(view.getUint16(a),view.getUint16(b),f)*courses[id].length/65535;
    const ahead=d-r.d;
    if(ahead< -2.7||ahead>110)return hide();
    const x=mix(view.getInt16(a+2),view.getInt16(b+2),f)/256;
    const y=mix(view.getInt16(a+4),view.getInt16(b+4),f)/256;

    // Pri predbiehaní jazdec postupne zmizne, aby nezakryl hráčovi výhľad.
    const spacing=Math.hypot(x-r.x,(y-r.y)*.65,Math.max(0,ahead)*.31);
    const alpha=clamp((spacing-.7)/1.1,0,1)*clamp((ahead+2.7)/2,0,1)*
      clamp((110-ahead)/30,0,1)*clamp((time-r.seconds)*3,0,1);
    if(alpha<.02)return hide();
    if(!rider)build();
    rider.root.visible=true;
    for(const material of materials.values())material.opacity=.48*alpha;

    const signed=(n,k)=>mix(view.getInt8(a+n),view.getInt8(b+n),f)/k;
    const unit=(n,k=255)=>mix(view.getUint8(a+n),view.getUint8(b+n),f)/k;
    // Kratšia cesta cez 0° zabráni spätnému pretočeniu pri 360°.
    function angle(n){
      const start=view.getUint8(a+n),end=view.getUint8(b+n);
      const arc=((end-start+384)%256)-128;
      return (start+f*arc)*TAU/256;
    }
    rider.root.position.set(x,y+.008,-d);
    rider.root.rotation.set(signed(6,80),0,0,'XYZ');
    rider.pose(r.seconds,signed(7,127),unit(10),angle(16),unit(11),unit(12),false,unit(13),{
      boardYaw:signed(8,80),bank:signed(9,127),compress:unit(14,220),brake:unit(15)
    });
    applyFlip(rider.root,angle(17));
  }
  return {start,step,finish,paint,hide,delta,
    best:index=>records[index]?.time||0,persisted:()=>persisted};
}
