'use strict';

// Polárna noc. Čelo sa rozbehne 36 m za jazdcom, medzi dvoma zábradliami.
const avalancheStart=786,avalancheEnd=1002;
function avalancheStep(r,dt){
  if(course!==2||r.d<732)return;
  if(!r.avalanche){
    if(r.d>=avalancheEnd)return;
    r.avalanche={time:0,gap:36,result:'',pressure:0,warned:false};
    tone(196,.42,0,'triangle');tone(147,.64,.23,'triangle');
  }
  const a=r.avalanche;
  if(a.result){
    a.pressure=Math.max(0,a.pressure-2*dt);
    return;
  }
  if(r.d<avalancheStart)return;
  // Simulačný čas stojí v pauze. Počítame len čas strávený v úseku.
  const vd=Math.max(1,r.vd);
  const step=a.time?dt:Math.min(dt,(r.d-avalancheStart)/vd);
  const overshoot=Math.max(0,r.d-avalancheEnd);
  a.time+=Math.max(0,step-overshoot/vd);
  const front=avalancheStart-36+27*a.time+.92*a.time*a.time;
  a.gap=r.d-overshoot-front;
  a.pressure=clamp(1-a.gap/61,.2,1)*Math.min(1,a.time*2);
  if(a.gap<=0){
    a.result='caught';
    const reason=tr('Zasypala ťa lavína','Caught in the avalanche');
    if(r.hit||r.falling)r.crashReason=reason;
    else crash(reason);
  }else if(r.d>=avalancheEnd){
    a.result='escaped';
    const points=earn(650);
    say(tr('ÚNIK PRED LAVÍNOU','AVALANCHE ESCAPE')+'  +'+num(points),1.25);
    tone(587,.18);tone(880,.32,.11);
  }else if(a.gap<11&&!a.warned){
    a.warned=true;
    tone(220,.25);tone(220,.25,.24);
  }
}
function avalancheDisplay(r){
  const a=r.avalanche;
  if(!a)return '';
  if(r.escape)return a.result?'':tr('LAVÍNA · ','AVALANCHE · ')+Math.ceil(a.gap)+' m';
  if(a.result==='caught'&&a.pressure>0)return tr('LAVÍNA · PÁD','AVALANCHE · CAUGHT');
  if(a.result)return '';
  if(r.d<avalancheStart)return tr('LAVÍNA · ZRÝCHLI','AVALANCHE · SPEED UP');
  return tr('LAVÍNA · ','AVALANCHE · ')+Math.ceil(a.gap)+' m';
}
function avalanchePressure(r){
  return r?.avalanche?.pressure??0;
}

// Prašan dobieha kameru v dvoch vrstvách. Stred ostáva voľný aj na telefóne.
function makeAvalanche(scene){
  let bank,flakes;
  function layer(count,soft){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
    const mat=new T.PointsMaterial({color:soft?0xb3ddff:0xf4fcff,transparent:true,depthWrite:false});
    if(soft){
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=64;
      const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#eff8ff9c');g.addColorStop(1,'#e1efff00');
      ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
      mat.map=new T.CanvasTexture(canvas);
    }
    const cloud=new T.Points(geometry,mat);
    cloud.frustumCulled=false;scene.add(cloud);
    return cloud;
  }
  function billow(cloud,pressure,time,soft){
    cloud.visible=true;
    cloud.position.copy(camera.position);cloud.quaternion.copy(camera.quaternion);
    const p=cloud.geometry.attributes.position,m=camera.projectionMatrix.elements;
    cloud.material.size=(soft?1.26:.047)*Math.min(1.35,camera.aspect);
    cloud.material.opacity=(soft?.46:.92)*pressure;
    for(let i=0;i<p.count;i++){
      const side=i%2?1:-1;
      const seed=i*.618034%1;
      const phase=time*(soft?1.85:3.8)+i*2.7;
      const roll=Math.sin(phase),lift=Math.cos(phase);
      const z=2.86+seed*.92-.87*pressure+.32*roll;
      const x=side*(.965-pressure*(.13+.09*roll));
      const y=-.92+(i*.75488%1)*(.78+.46*pressure)+.17*lift;
      // Rovnaká šírka závoja pri zmene zorného uhla aj orientácie.
      p.setXYZ(i,z*(x+m[8])/m[0],z*(y+m[9])/m[5],-z);
    }
    p.needsUpdate=true;
  }
  return r=>{
    const power=avalanchePressure(r);
    if(!power){
      if(bank)bank.visible=flakes.visible=false;
      return;
    }
    if(!bank){bank=layer(58,true);flakes=layer(98,false)}
    const a=r.avalanche,quiet=reducedMotion.matches;
    billow(bank,quiet?power*.55:power,quiet?0:a.time,true);
    if(quiet)flakes.visible=false;
    else billow(flakes,power,a.time,false);
  };
}
