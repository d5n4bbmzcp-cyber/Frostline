'use strict';

// Osobný rekord v čase je nezávislý od bodov. Ukladáme pohyb a postoj,
// takže prehrávanie nezávisí od počtu snímok ani od ďalších zmien fyziky.
function makeGhost(scene){
  // Verzia 2 pridáva smer a mieru úchopu ako 19. bajt. Pôvodný kľúč
  // a prvých 18 bajtov zostávajú rovnaké aj pre staršie jazdy.
  const hz=20, sampleSize=19, key=id=>'frostline.ghost.v1.'+id;
  const countFor=t=>Math.ceil(t*hz-1e-7)+1;
  let id, previous, recording, samples, persisted=true;
  const records=courses.map((course,index)=>{
    try{
      const data=localStorage.getItem(key(index));
      if(!data||data.length>650000)return null;
      const {length,time,replay,version=1}=JSON.parse(data);
      if(length!==course.length||!Number.isFinite(time)||time<=0||time>1200)return null;
      if(version!==1&&version!==2)return null;
      const stride=version===1?18:sampleSize, expected=countFor(time)*stride;
      if(expected<2*stride||typeof replay!=='string'||replay.length!==4*Math.ceil(expected/3))return null;
      const raw=atob(replay);
      if(raw.length!==expected)return null;
      const bytes=new Uint8Array(expected);
      for(let i=0;i<expected;i++)bytes[i]=raw.charCodeAt(i);
      const view=new DataView(bytes.buffer);
      if(view.getUint16(0)!==0||view.getUint16(bytes.length-stride)!==65535)return null;
      for(let i=stride;i<bytes.length;i+=stride){
        if(view.getUint16(i)<view.getUint16(i-stride))return null;
      }
      return {time,view,stride};
    }catch{
      // Nepoužiteľný záznam jednej trate nesmie zablokovať ostatné trate.
      return null;
    }
  });

  function capture(r){
    // Zapisujeme priamo do spoločného poľa, ktoré rastie až pri dlhšej jazde.
    const offset=samples*sampleSize;
    if(offset+sampleSize>recording.byteLength){
      const larger=new Uint8Array(recording.byteLength*2);
      larger.set(new Uint8Array(recording.buffer));
      recording=new DataView(larger.buffer);
    }
    recording.setUint16(offset,Math.round(65535*clamp(r.d/courses[id].length,0,1)));
    recording.setInt16(offset+2,Math.round(r.x*256));
    recording.setInt16(offset+4,Math.round(r.y*256));
    recording.setInt8(offset+6,Math.round(r.pitch*80));
    recording.setInt8(offset+7,Math.round(r.lean*127));
    recording.setInt8(offset+8,Math.round(r.boardYaw*80));
    recording.setInt8(offset+9,Math.round(r.bank*127));
    recording.setUint8(offset+10,r.air?Math.round(255*clamp(r.clearance*.83,0,1)):0);
    recording.setUint8(offset+11,Math.round(r.grab*255));
    recording.setUint8(offset+12,Math.round(fallPose(r.hit)*255));
    recording.setUint8(offset+13,Math.round(rideCrouch(r)*255));
    recording.setUint8(offset+14,Math.round(r.compress*220));
    recording.setUint8(offset+15,Math.round(r.brake*255));
    recording.setUint8(offset+16,Math.round(rideSpin(r)*256/TAU));
    recording.setUint8(offset+17,Math.round((rideFlip(r)||0)*256/TAU));
    recording.setInt8(offset+18,Math.round(clamp(r.grabReach, -1,1)*127));
    samples++;
  }
  function start(index,r){
    hide();
    id=index;
    previous=records[id];
    recording=new DataView(new ArrayBuffer(sampleSize*countFor(60)));
    samples=0;
    capture(r);
  }
  function step(r){
    if(!recording||r.seconds>1200)return;
    if(Math.floor(r.seconds*hz+1e-7)>=samples)capture(r);
  }
  function finish(r){
    hide();
    if(!recording||r.d<courses[id].length||r.seconds<=0||r.seconds>1200||
      r.seconds>=(records[id]?.time??Infinity))return false;
    // Pri dojazde medzi dvomi vzorkami uložíme ešte presnú polohu v cieli.
    const expected=countFor(r.seconds);
    if(samples<expected)capture(r);
    if(samples!==expected)return false;
    const bytes=new Uint8Array(recording.buffer.slice(0,samples*sampleSize));
    recording=null;
    records[id]={time:r.seconds,view:new DataView(bytes.buffer),stride:sampleSize};
    try{
      let binary='';
      for(let i=0;i<bytes.length;i+=8192){
        binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
      }
      localStorage.setItem(key(id),JSON.stringify({
        version:2,length:courses[id].length,time:r.seconds,replay:btoa(binary)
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
    const {view,time,stride}=previous;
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
    const {view,time,stride}=previous;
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
    const floor=hill(id,d)+pipeHeight(id,d,x);
    rider.root.position.set(x,Math.max(y,floor)+.008,-d);
    rider.root.rotation.set(signed(6,80),0,pipeBank(id,d,x)*clamp(1-(y-floor)*1.5,0,1),'XYZ');
    rider.pose(r.seconds,signed(7,127),unit(10),angle(16),unit(11),unit(12),false,unit(13),{
      boardYaw:signed(8,80),bank:signed(9,127),compress:unit(14,220),brake:unit(15),
      grabReach:stride===sampleSize?clamp(signed(18,127),-1,1):0
    });
    applyFlip(rider.root,angle(17));
  }
  return {start,step,finish,paint,hide,delta,
    best:index=>records[index]?.time||0,persisted:()=>persisted};
}
