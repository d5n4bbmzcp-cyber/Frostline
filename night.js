'use strict';

// Jedna nočná verzia materiálu pre sneh, prekážky, zábradlia aj stromy.
// Svetlo sa vyhodnotí na povrchu v súradniciach scény, aj na rotujúcom balvane.
const lampOrigin=new T.Vector3(),lampAxis=new T.Vector3();
const lampBoost={value:0};
const moonlit=terrainPaint.clone();
moonlit.onBeforeCompile=shader=>{
  shader.uniforms.lampOrigin={value:lampOrigin};
  shader.uniforms.lampAxis={value:lampAxis};
  shader.uniforms.lampBoost=lampBoost;
  shader.vertexShader='varying vec3 nightPoint;\n'+shader.vertexShader.replace(
    '#include <project_vertex>',`#include <project_vertex>
    nightPoint=(modelMatrix*vec4(transformed,1.0)).xyz;`);
  shader.fragmentShader=`varying vec3 nightPoint;
    uniform vec3 lampOrigin;
    uniform vec3 lampAxis;
    uniform float lampBoost;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 ray=nightPoint-lampOrigin;
    float forward=dot(ray,lampAxis);
    float radius=1.1+max(0.0,forward)*(0.42+lampBoost*0.08);
    float side2=max(dot(ray,ray)-forward*forward,0.0);
    float edge=side2/(radius*radius);
    float cone=1.0-smoothstep(0.04,1.0,edge);
    float reach=48.0+lampBoost*20.0;
    float falloff=1.0-smoothstep(7.0,reach,forward);
    float beam=cone*falloff*smoothstep(-1.0,2.0,forward);
    float spill=1.0-smoothstep(0.0,34.0,dot(ray,ray));
    vec3 ice=vec3(0.038,0.082,0.195)+spill*vec3(0.10,0.14,0.16);
    vec3 glow=mix(vec3(0.98,0.87,0.59),vec3(0.68,1.0,1.1),lampBoost);
    outgoingLight=outgoingLight*(ice+glow*beam)
      +vec3(0.003,0.006,0.023)+beam*vec3(0.018,0.026,0.033);
    #include <opaque_fragment>`);
};
palette.set('night',moonlit);

let headlamp;
function setNight(active){
  if(active&&!headlamp){
    headlamp=node(rider.head,0,.165,0);
    // Reflexný pás je viditeľný aj zozadu. Šošovka sedí nad okuliarmi.
    pipe(headlamp,0x10182f,[0,-.041,0],[0,.041,0],.299,.297,20);
    pipe(headlamp,0x67efff,[0,-.008,0],[0,.008,0],.301,.301,20).material=material(0x67efff,true);
    box(headlamp,0x132344,0,0,-.304,.244,.157,.115);
    box(headlamp,0x94f8ff,0,0,-.366,.19,.101,.017,true);
    box(headlamp,0xfffee1,0,0,-.379,.14,.073,.018,true);
  }
  if(headlamp)headlamp.visible=active;
  batchPaint=active?moonlit:terrainPaint;
  const c=courses[course];
  scene.fog=active?new T.Fog(0x162952,16,73):new T.Fog(c.fog,31,153);
  hemi.color.set(active?0x88aaff:c.ambient);
  sun.color.set(active?0xffdabd:c.light);
  sun.intensity=active?1.52:2.4;
  snow.material.color.set(active?0x91c6fa:0xffffff);
  if(active)nightSky(course);else drawSky(course);
}
function aimLamp(r,preview){
  const d=preview?0:r.d;
  const power=preview?0:r.beamPower;
  headlamp.localToWorld(lampOrigin.set(0,0,-.38));
  // Stabilizácia horizontu pri salte. Sklon lúča sleduje profil snehu.
  lampOrigin.y=Math.max(lampOrigin.y,hill(course,d)+.64);
  const ahead=15+power*5;
  lampAxis.set(preview?0:r.lampTurn,(hill(course,d+ahead)-lampOrigin.y)/ahead,-1).normalize();
  lampBoost.value=power;
  scene.fog.near=16+power*9;
  scene.fog.far=73+power*20;
}

function nightSky(id){
  const canvas=$('sky'),w=canvas.width=2240,h=canvas.height=1260;
  const g=canvas.getContext('2d'),rng=randomStream(1209+id*57);
  const sky=g.createLinearGradient(0,0,0,490);
  sky.addColorStop(0,'#03092b');sky.addColorStop(.52,'#172a65');sky.addColorStop(1,'#365990');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<870;i++){
    const x=rng()*w,y=rng()*389,r=1+rng()*2;
    g.fillStyle='rgba(224,251,255,'+(.34+rng()*.66)+')';
    g.fillRect(x,y,r,r);
    if(i%35===0){g.fillRect(x-4,y,10,1);g.fillRect(x,y-4,1,10)}
  }
  const hues=['#39fcd9','#ffa6ef','#67f6ae','#e594fd','#4ddfff','#ffc0ae','#74deff','#ff997f','#62ffec'];
  // Dve stuhy polárnej žiary sa kreslia iba pri načítaní trate.
  g.globalCompositeOperation='lighter';
  for(let band=0;band<2;band++){
    const color=band?'#776cff':hues[id];
    for(let x=0;x<w;x+=3){
      const t=x*.006+id*.82+band*.47;
      const y=188+band*67+62*Math.sin(t)+42*Math.cos(t*1.78)+13*Math.cos(t*3);
      const grad=g.createLinearGradient(x,y-151-rng()*70,x,y+19);
      grad.addColorStop(0,color+'00');grad.addColorStop(.82,color+'44');grad.addColorStop(1,color+'00');
      g.fillStyle=grad;g.fillRect(x,0,3,436);
    }
  }
  g.globalCompositeOperation='source-over';
  const mx=1330,my=127,halo=g.createRadialGradient(mx,my,28,mx,my,160);
  halo.addColorStop(0,'#a2edff68');halo.addColorStop(1,'#96bcff00');
  g.fillStyle=halo;g.fillRect(mx-161,my-161,322,322);
  g.fillStyle='#edfeff';g.beginPath();g.arc(mx,my,38,0,TAU);g.fill();
  g.fillStyle='#cae3fc';
  for(const [x,y,r] of [[-13,12,8],[6,22,4],[12,-11,6],[-8,-17,3]]){
    g.beginPath();g.arc(mx+x,my+y,r,0,TAU);g.fill();
  }
  for(let layer=0;layer<3;layer++){
    const base=483+layer*32;
    for(let x=-100;x<w+180;x+=151){
      const y=188+rng()*128+layer*65;
      g.beginPath();g.moveTo(x-244,base);g.lineTo(x,y);g.lineTo(x+217,base);
      g.fillStyle=['#354b86','#233664','#14264e'][layer];g.fill();
      g.beginPath();g.moveTo(x,y);g.lineTo(x-41,y+(base-y)*.34);
      g.lineTo(x-43,y+(base-y)*.26);g.lineTo(x-116,y+(base-y)*.59);
      g.lineTo(x-244,base);g.closePath();
      g.fillStyle=['#7993cc','#415992','#253e6e'][layer];g.fill();
    }
  }
  const fog=g.createLinearGradient(0,282,0,481);
  fog.addColorStop(0,'#16295200');fog.addColorStop(1,'#162952');
  g.fillStyle=fog;g.fillRect(0,282,w,h);
}

// Vyššia odrazivosť než na snehu udrží okraj trate čitateľný aj mimo lúča.
const reflector=new T.Color().setRGB(.32,8,4);
const nightRide={
  guide:()=>'<p>'+tr('Čelovka sleduje tvoje oblúky. V tme sa drž medzi reflexnými značkami a pred ostrými zákrutami pribrzdi. Základné svetlo nikdy nezhasne.',
    'Your headlamp follows your turns. Stay between the reflective markers and brake before tight bends. The basic beam always stays on.')+'</p><p>'+
    tr('Kryštál alebo kruh zosilní svetlo na 5 sekúnd. Ďalší obnoví odpočet. Za každý celý meter so zosilneným svetlom získaš v cieli 2 body navyše.',
    'Collect a crystal or fly through a ring for 5 seconds of brighter light. Each pickup restarts the timer. Every full meter under high beam adds 2 points at the finish.')+'</p>',
  build(b,s){
    for(let d=s+12;d<s+60&&d<courses[course].length;d+=24){
      if(d<0)continue;
      for(const side of [-1,1]){
        const x=piste(course,d)+side*(courses[course].width+.36);
        const p=(u,y,z=0)=>[x+side*u,y,z-d];
        b.quad(p(0,0),p(.18,0),p(.18,1.43),p(0,1.43),0x0b2448);
        b.quad(p(-.07,.95,.03),p(.25,.95,.03),p(.25,1.44,.03),p(-.07,1.44,.03),0xe2ffff);
        b.quad(p(-.07,1.05,.04),p(.25,1.05,.04),p(.25,1.2,.04),p(-.07,1.2,.04),reflector);
      }
    }
  },
  begin(r){
    r.beamUntil=0;r.beamPower=0;r.litMeters=0;r.lampTurn=0;r.lights=0;
  },
  step(r,old,oldX,dt){
    const powered=r.beamUntil>r.seconds-dt;
    if(powered){
      const part=clamp((r.beamUntil-r.seconds+dt)/dt,0,1);
      r.litMeters+=Math.max(0,Math.min(courses[course].length,r.d,old+(r.d-old)*part)-old);
    }
    if(r.gems+r.rings!==r.lights){
      r.lights=r.gems+r.rings;r.beamUntil=r.seconds+5;
    }
    // Pri nabití sa svetlo rozjasní plynulo, bez záblesku alebo skoku hmly.
    const gain=clamp((r.beamUntil-r.seconds)*1.6,0,1);
    r.beamPower=ease(r.beamPower,gain,7,dt);
    const line=(piste(course,r.d+16)-piste(course,r.d))/16;
    const turn=clamp(.42*line+.38*r.dx/Math.max(8,r.vd)+.12*r.edge,-.44,.44);
    r.lampTurn=ease(r.lampTurn,turn,8,dt);
  },
  hud(r,split){
    if(split.hidden)split.hidden=false;
    const left=Math.max(0,Math.ceil(10*(r.beamUntil-r.seconds)));
    split.classList.toggle('ahead',left>0);
    hudText('split',left?tr('Diaľkové  ','High beam  ')+decimal(left/10,1)+' s':
      tr('Čelovka  ·  Zbieraj kryštály','Headlamp  ·  Collect crystals'));
  },
  stats(r){
    return statRow(tr('So silným svetlom','High beam'),num(r.litMeters)+' m')+
      statRow(tr('Svetelný bonus','Light bonus'),'+'+num(2*Math.floor(r.litMeters)))+
      statRow(tr('Čas','Time'),bestTime(r.seconds));
  },
  finish(r){
    r.score+=2*Math.floor(r.litMeters);
    resultScreen(saveRide(r.score),num(r.score)+tr(' bodov',' points'),this.stats(r)+
      statRow(tr('Kryštály','Crystals'),r.gems+' / '+r.maxGems)+statRow(tr('Pády','Crashes'),r.falls));
  }
};
