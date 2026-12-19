'use strict';

const RUSH_DURATION=5;

// Odmenu a kolíziu vyhodnoť na tom istom mieste, presne pri prejazde prekážkou.
// Kladné číslo je vôľa od okraja, záporné znamená náraz.
function obstacleGap(e,r,d,x,height){
  const t=clamp((e.d-d)/Math.max(.00001,r.d-d),0,1);
  const pine=e.type==='pine';
  if(mix(height,r.clearance,t)>=(pine?3.86:1.04))return Infinity;
  return Math.abs(mix(x,r.x,t)-e.x)-(pine?1.26:1.24);
}
function nearMiss(r){
  const points=earn(150);
  r.nearMisses++;
  r.boost=Math.max(r.boost,.8);
  chargeRush(r,25);
  say(tr('TESNE!','NEAR MISS!')+'  +'+num(points),.72);
  tone(880,.12);tone(1175,.18,.065);
}
function chargeRush(r,amount){
  if(r.hit||r.falling||r.rushTime>0||r.rush===100)return;
  r.rush=Math.min(100,r.rush+amount);
  if(r.rush===100){
    tone(784,.18,.16);tone(1175,.29,.26);tone(1568,.3,.36);
  }
}
function activateRush(){
  const r=run;
  if(mode!=='ride'||lost||document.hidden||r.hit||r.falling||r.ready>0||r.rush!==100)return;
  r.rush=0;r.rushTime=RUSH_DURATION;r.rushCount++;
  $('rush').blur();
  say(tr('ADRENALÍN','ADRENALINE')+'  ×2',.84);
  tone(196,.23,0,'triangle');tone(392,.23,.055);tone(784,.37,.11);
}
function rushDisplay(r){
  const active=r.rushTime>0,ready=r.rush===100;
  const state=active?'active':ready?'ready':'charging';
  const meter=$('rush');
  // Aktualizácia textu po desatinách, plynulý pohyb výplne cez transform.
  const value=active?Math.ceil(r.rushTime*10):r.rush;
  if(meter.dataset.state===state&&r.meterValue===value)return;
  r.meterValue=value;
  meter.dataset.state=state;
  meter.disabled=!ready;
  const label=tr('Adrenalín','Adrenaline');
  hudText('rushName',active?tr('Body ×2','Score ×2'):label);
  hudText('rushValue',active?decimal(value/10,1)+' s':ready?(touch.enabled?tr('ŠTART','GO'):'SHIFT'):value+'%');
  meter.setAttribute('aria-label',ready?tr('Aktivovať adrenalín','Activate adrenaline'):label+' '+$('rushValue').textContent);
  $('rushFill').style.transform='scaleX('+(active?value/(10*RUSH_DURATION):value/100)+')';
}

// Dva farebné pruhy kopírujú dráhu dosky vrátane skokov. Jeden zdieľaný
// zásobník na celý beh, jeden draw call iba počas aktívneho zrýchlenia.
function makeRushTrail(scene){
  const count=38,history=new Float32Array(count*3);
  const geometry=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(count*12),3);
  positions.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',positions);
  const colors=[],indices=[];
  for(let i=0;i<count;i++){
    for(let side=0;side<2;side++){
      const n=4*i+2*side;
      const color=new T.Color(side?0xd4ff46:0x28edff);
      colors.push(color.r,color.g,color.b,1,1,1);
      if(i)indices.push(n-4,n-3,n,n,n-3,n+1);
    }
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,opacity:.84,depthWrite:false,side:T.DoubleSide
  }));
  mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);
  let head=0,size=0;
  return r=>{
    if(!r||!r.rushTime){
      mesh.visible=false;size=0;return;
    }
    const last=history[head*3+2];
    if(!size||r.d-last>.12){
      head=(head+1)%count;size=Math.min(count,size+1);
    }
    history[head*3]=r.x;history[head*3+1]=r.y+.092;history[head*3+2]=r.d;
    let used=0;
    for(let i=0;i<size;i++){
      const j=((head-i+count)%count)*3;
      const x=history[j],y=history[j+1],d=history[j+2];
      const fade=1-(r.d-d)/6.7;
      if(fade<0)break;
      const w=.115*fade,offset=.58-.23*fade,n=i*4;
      positions.setXYZ(n,x-offset-w,y,-d);positions.setXYZ(n+1,x-offset+w,y,-d);
      positions.setXYZ(n+2,x+offset+w,y,-d);positions.setXYZ(n+3,x+offset-w,y,-d);
      used++;
    }
    positions.needsUpdate=true;
    geometry.setDrawRange(0,Math.max(0,used-1)*12);
    mesh.material.opacity=.86*Math.min(1,r.rushTime*3);
    mesh.visible=used>1;
  };
}

function rushGuide(){
  const controls=touch.enabled?tr('Ťukni na ŠTART','Tap GO'):'Shift';
  return statRow(tr('Adrenalín','Adrenaline'),controls)+
    '<p>'+tr('Prejdi tesne popri strome alebo skale a získaš 150 bodov a krátke zrýchlenie. Adrenalín nabíjajú aj čisté dopady, triky, kruhy, zábradlia a série. Plný ukazovateľ ti dá 5 sekúnd zrýchlenia a dvojnásobné body. Pri páde sa vybije.',
      'Skim past a tree or rock for 150 points and a short boost. Clean landings, tricks, rings, rails and combos also charge adrenaline. Activate a full meter for 5 seconds of extra speed and double points. A crash drains the meter.')+'</p>'+
    '<p>'+tr('V Horskej stanici drž cez obe brány tyrkysovú stopu vľavo. V Ohnivej kaldere a Tichom fjorde sleduj žlté šípky. Ukážu ti cestu okolo balvanov a padajúcich stromov.',
      'At Alpine Station, follow the teal line on the left through both gates. Follow the yellow arrows in Fire Caldera and Silent Fjord to dodge rolling boulders and falling trees.')+'</p>'+
    '<p>'+tr('Na trati Nad oblakmi vyjdi na stenu U-rampy nad tyrkysovú čiaru a vráť sa do stredu. V Polárnej noci sa po výstrahe rozbehni. Číslo v metroch ukazuje náskok pred lavínou.',
      'On Above the Clouds, ride past the teal stripe on the halfpipe wall and carve back to the middle. In Polar Night, speed up at the warning. The distance in meters shows your lead over the avalanche.')+'</p>';
}
