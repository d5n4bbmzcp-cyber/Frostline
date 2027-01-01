'use strict';
// Farby vzoriek v garáži zodpovedajú bunde, nohaviciam a doplnkom.
const OUTFITS=[
  {name:'Plameň', colors:['#ff6027','#197e86','#c9ff36']},
  {name:'Ľadovec',colors:['#2075ed','#103568','#68ffff']},
  {name:'Neón',   colors:['#f92d93','#361556','#37ffbd']},
  {name:'Rys',    colors:['#ffa812','#402633','#ff6f24']},
  {name:'Búrka',  colors:['#5433bc','#111a3c','#e4ff29']},
  {name:'Kitsune',colors:['#f7f4df','#ad1634','#ffbf30']}
];
// Vrch dosky, bočná hrana, sklznica.
const BOARDS=[
  {name:'Limeta',colors:['#c9ff36','#101c37','#04b8ab']},
  {name:'Ľad',   colors:['#55edff','#0d4282','#f8feff']},
  {name:'Pulz',  colors:['#411982','#fa267f','#44ffcc']},
  {name:'Pazúr', colors:['#ff9b0a','#20142a','#fff3c8']},
  {name:'Blesk', colors:['#191547','#45d1ff','#ebff26']},
  {name:'Úsvit', colors:['#fff4e2','#e82038','#ffc54a']}
];

// Značky, uši a potlač sú poskladané z malých farebných plôch.
// Každá potlač pridá iba jedno vykreslenie, aj keď má viac farieb.
function riderArt(parent,draw){
  const points=[],colors=[];
  const color=new T.Color();
  function face(paint,...corners){
    color.set(paint);
    for(let i=2;i<corners.length;i++){
      points.push(...corners[0],...corners[i-1],...corners[i]);
      for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);
    }
  }
  draw(face);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  parent.add(mesh);
  return mesh;
}

function boardPrint(board,id){
  const [top,side,base]=BOARDS[id].colors;
  return riderArt(board,face=>{
    for(const dir of [-1,1]){
      for(const bottom of [false,true]){
        // Súradnice na oboch zahnutých koncoch sa otáčajú spolu s doskou.
        function point([x,z]){
          const y=bottom?-.054:.054;
          if(x<.73)return [dir*x,y,z];
          const h=bottom?-.05:.064, t=x-.73;
          return [dir*(.73+t*Math.cos(.29)-h*Math.sin(.29)),h*Math.cos(.29)+t*Math.sin(.29),z];
        }
        const paint=(color,...coords)=>face(color,...coords.map(point));
        const accent=bottom?top:base;
        if(id===1){
          for(const x of [.02,.51,.76]){
            for(const sign of [-1,1]){
              paint(side,[x,0],[x+.07,sign*.15],[x+.133,sign*.15],[x+.062,0]);
              paint(accent,[x+.07,0],[x+.14,sign*.124],[x+.18,sign*.12],[x+.12,0]);
            }
          }
        }else if(id===2){
          for(const z of [-.165,.165]){
            paint(side,[0,z],[.719,z],[.719,z*.73],[0,z*.73]);
          }
          for(const x of [.55,.785]){
            paint(accent,[x,-.12],[x+.077,.12],[x+.133,.12],[x+.056,-.12]);
          }
          paint(side,[0,-.115],[.15,0],[0,.115]);
        }else if(id===3){
          for(const x of [.04,.535,.76,.846]){
            paint(side,[x,-.15],[x+.077,-.15],[x+.09,.112]);
            paint(side,[x+.067,.148],[x+.008,.148],[x+.012,-.02]);
          }
        }else if(id===4){
          for(const x of [.01,.513,.757]){
            paint(accent,[x,-.15],[x+.11,-.15],[x+.14,.034],[x+.065,.034]);
            paint(accent,[x+.049,-.03],[x+.184,-.03],[x+.183,.15]);
          }
        }else if(id===5){
          paint(side,[0,-.194],[.71,-.194],[.71,-.159],[0,-.159]);
          paint(side,[0,.194],[.71,.194],[.71,.159],[0,.159]);
          for(const [x,r] of [[.618,.093],[.86,.096]]){
            const rim=a=>[x+Math.cos(a)*r,Math.sin(a)*r];
            for(let i=0;i<16;i++)paint(side,[x,0],rim(i*TAU/16),rim((i+1)*TAU/16));
          }
        }
      }
    }
  });
}

function riderGear(id,head,body,arms){
  const [jacket,pants,accent]=OUTFITS[id].colors;
  const hat=node(head), pack=node(body,0,.353,.449), cuffs=arms.map(arm=>node(arm));
  const ink=0x101c37, white=0xffffff;
  if(id===1){
    // Ľadová čiapka so svetlým lemom.
    pipe(hat,accent,[0,.16,0],[0,.19,0],.28,.275,18);
    for(let i=0;i<3;i++)box(pack,white,0,0,0,.025,.173,.013,true).rotation.z=i*Math.PI/3;
  }else if(id===2){
    // Šilt a dvojfarebná anténa.
    ball(hat,pants,0,.115,-.24,.257,.027,.173);
    pipe(hat,ink,[.237,.07,0],[.26,.396,.059],.026,.018);
    ball(hat,accent,.26,.4,.059,.046,.046,.046,true);
    for(const sign of [-1,1]){
      box(pack,accent,sign*.042,0,0,.067,.067,.012,true).rotation.z=Math.PI/4;
    }
  }else if(id===3||id===5){
    // Dve vrstvy ucha pridávajú objem pri pohľade spredu i zozadu.
    const fox=id===5;
    const fur=fox?jacket:pants,inner=fox?0xe42a35:accent;
    riderArt(hat,face=>{
      for(const s of [-1,1]){
        const a=[s*.037,.263,-.104], b=[s*.265,.164,-.098],
          rear=[s*.178,.208,.182], point=[s*.281,fox?.553:.484,-.018];
        face(fur,a,b,point);face(fur,b,rear,point);face(fur,rear,a,point);
        face(inner,[s*.102,.277,-.108],[s*.238,.237,-.095],[s*.253,fox?.46:.407,-.051]);
        face(inner,[s*.165,.281,.13],[s*.221,.245,.097],[s*.266,fox?.451:.404,.05]);
        if(!fox)face(ink,point,[s*.245,.419,-.018],[s*.303,.566,-.018]);
        else face(accent,[s*.265,.178,-.094],[s*.266,.178,.035],[s*.283,.534,-.013]);
      }
    });
    if(fox){
      pipe(hat,accent,[0,.09,0],[0,.117,0],.288,.285,18);
      box(pack,accent,0,.065,0,.23,.023,.013,true);
      box(pack,accent,0,.013,0,.18,.015,.013,true);
      for(const s of [-1,1]){
        box(pack,accent,s*.052,-.014,0,.022,.15,.014,true).rotation.z=s*.07;
        ball(hat,inner,s*.218,.146,.169,.04,.04,.04);
      }
    }else{
      ball(pack,accent,0,-.02,0,.06,.044,.015,true);
      for(const x of [-1,0,1])ball(pack,accent,x*.061,.072-.022*x*x,0,.023,.03,.015,true);
      for(let i=0;i<2;i++){
        const s=i*2-1;
        for(const x of [.135,.229])pipe(cuffs[i],pants,[s*x,-x*.39,.01],[s*(x+.045),-(x+.045)*.39,.01],.145,.14);
      }
    }
  }else if(id===4){
    // Hrebeň prilby a blesk na batohu.
    riderArt(hat,face=>{
      for(let i=0;i<4;i++){
        const z=-.128+i*.09, h=.48-.021*i;
        const tip=[0,h,z+.151], a=[-.057,h-.167,z], b=[.057,h-.167,z], c=[0,h-.19,z+.116];
        face(accent,a,b,tip);face(accent,b,c,tip);face(0x43ccff,c,a,tip);
      }
    });
    riderArt(pack,face=>{
      face(accent,[.022,.094,0],[-.075,-.006,0],[.003,-.006,0],[.066,.094,0]);
      face(accent,[-.013,.028,0],[.075,.028,0],[-.025,-.093,0]);
    });
  }
  return [hat,pack,...cuffs];
}

// Samostatné kĺby pre dosku, kolená, pás, ramená a hlavu.
function makeRider(parent) {
  const root=node(parent), spin=node(root), body=node(spin,0,.68,0);
  const ink=0x101c37, red=0xff4121, orange=0xff6027, gold=0xffad27,
    lime=0xc9ff36, teal=0x197e86, dark=0x103850, white=0xf9fcff;
  const board=node(spin,0,.085,0), originalStripes=[];
  for(const side of [-1,1]){
    const end=node(board,side*.73,0,0);
    end.rotation.z=side*.29;
    ball(end,ink,side*.095,0,0,.235,.047,.21);
    ball(end,lime,side*.1,.024,0,.23,.036,.209);
    for(let i=0;i<2;i++){
      const strip=box(end,ink,side*(.06+i*.088),.059,0,.045,.009,.32);
      strip.rotation.y=-.3;
      originalStripes.push(strip);
    }
  }
  box(board,ink,0,0,0,1.52,.083,.414);
  box(board,lime,0,.041,0,1.5,.018,.414);
  box(board,0x04b8ab,0,-.044,0,1.44,.012,.4);
  const legs=[], arms=[];
  for(const side of [-1,1]){
    const foot=node(spin,side*.36,.16,0);
    foot.rotation.y=-side*.24;
    box(foot,ink,0,0,0,.226,.08,.42);
    ball(foot,ink,0,.072,-.037,.116,.127,.225);
    box(foot,white,0,.094,-.08,.24,.055,.15);
    box(foot,orange,0,.13,.115,.235,.195,.065);
    pipe(foot,ink,[0,.09,0],[0,.25,0],.123,.133);
    const shin=pipe(spin,teal,[0,0,0],[0,1,0],.152,.144);
    const knee=ball(spin,teal,0,0,0,.144,.158,.15);
    const thigh=pipe(spin,dark,[0,0,0],[0,1,0],.151,.167);
    legs.push({shin,knee,thigh,ankle:new T.Vector3(side*.36,.35,0)});
    const arm=node(body,side*.251,.481,0);
    ball(arm,orange,0,0,0,.146,.153,.156);
    pipe(arm,orange,[0,0,0],[side*.33,-.13,.022],.149,.124);
    ball(arm,red,side*.33,-.13,.022,.126,.13,.126);
    pipe(arm,red,[side*.33,-.13,.022],[side*.585,-.195,-.14],.13,.106);
    pipe(arm,white,[side*.365,-.139,.001],[side*.436,-.157,-.04],.132,.125);
    pipe(arm,ink,[side*.57,-.19,-.13],[side*.63,-.207,-.166],.106,.094);
    ball(arm,ink,side*.69,-.22,-.211,.128,.088,.09);
    ball(arm,ink,side*.645,-.19,-.277,.06,.062,.059);
    arms.push(arm);
  }
  ball(body,dark,0,.038,0,.33,.173,.221);
  pipe(body,red,[0,.015,0],[0,.35,0],.326,.297,14);
  ball(body,orange,0,.406,0,.369,.283,.277);
  ball(body,red,0,.613,.077,.306,.16,.265);
  pipe(body,ink,[0,.58,0],[0,.74,0],.235,.197);
  for (const x of [-.183,.183]){
    box(body,ink,x,.468,.185,.066,.33,.124).rotation.x=-.48;
    box(body,ink,x,.187,.241,.059,.24,.087).rotation.x=.44;
  }
  ball(body,ink,0,.34,.279,.24,.314,.146);
  box(body,dark,0,.34,.316,.376,.465,.128);
  ball(body,teal,0,.322,.38,.194,.217,.063);
  box(body,ink,0,.23,.43,.32,.045,.033);
  const logo=node(body);
  for(const s of [-1,1]) box(logo,lime,s*.035,.35,.444,.033,.112,.014,true).rotation.z=s*.58;
  const head=node(body,0,.873,-.043);
  ball(head,ink,0,0,0,.261,.248,.251);
  ball(head,ink,0,.019,-.144,.279,.155,.209);
  ball(head,0x0ccbe9,0,.028,-.166,.27,.12,.204,true);
  ball(head,0xb7fbff,.023,.069,-.195,.239,.045,.177,true);
  pipe(head,white,[0,.014,0],[0,.102,0],.267,.257,16);
  ball(head,gold,0,.166,0,.258,.213,.256);
  pipe(head,orange,[0,.081,0],[0,.191,0],.285,.272,18);
  const pom=ball(head,white,-.044,.387,.019,.106,.106,.106);
  for(const x of [-.243,.243]){
    ball(head,ink,x,0,.007,.063,.115,.105);
    ball(head,lime,x*1.14,.001,.005,.041,.087,.078);
  }
  const scarf=node(body,0,.677,.174);
  pipe(body,lime,[0,.624,0],[0,.723,0],.271,.248,14);
  const tails=[];
  let pivot=scarf;
  for(let i=0;i<7;i++){
    const flap=node(pivot,0,0,i===0?0:.126);
    box(flap,i===5?ink:lime,0,0,.064,.125,.028,.138);
    tails.push(flap);pivot=flap;
  }

  // Materiály zdieľajú aj stromy, lanovka a ďalší jazdci. Vymieňame
  // odkaz na materiál len na konkrétnom diele, nemeníme jeho farbu.
  function collect(groups){
    const parts=[];
    for(const group of groups)group.traverse(mesh=>{
      if(mesh.isMesh)parts.push({mesh,original:mesh.material,color:mesh.material.color.getHex()});
    });
    return colors=>{
      for(const {mesh,original,color} of parts){
        const tint=colors?.[color];
        mesh.material=tint===undefined?original:material(tint,!!original.isMeshBasicMaterial);
      }
    };
  }
  const dress=collect(spin.children.filter(obj=>obj!==board)),wax=collect([board]);
  // Nové diely pridávame až pri prvom výbere. Pri návrate k štýlu
  // opäť použijeme pôvodnú geometriu.
  const gear=[],prints=[];
  let worn=0,ridden=0;
  function setStyle(outfitIndex=0,boardIndex=0){
    const suit=Number.isInteger(outfitIndex)&&OUTFITS[outfitIndex]?outfitIndex:0;
    const deck=Number.isInteger(boardIndex)&&BOARDS[boardIndex]?boardIndex:0;
    if(worn!==suit){
      for(const part of gear[worn]??[])part.visible=false;
      worn=suit;
      logo.visible=!suit;
      pom.visible=suit<=1;
      if(!suit)dress();
      else{
        const [jacket,pants,accent]=OUTFITS[suit].colors;
        // Spodná časť bundy, čiapka, kolená a batoh, sklo okuliarov.
        const [hem,cap,panels,visor]=[
          null,
          [0x1042a4,white,0x184f9f,0x50caff],
          [0xa01e86,pants,0x742599,0x40ffcc],
          [0xe06b11,jacket,0x512d35,0xff9500],
          [0x32217a,pants,0x232254,0xddf224],
          [0xe32334,jacket,0x7d112a,0xff9621]
        ][suit];
        dress({[orange]:jacket,[red]:hem,[gold]:cap,[dark]:pants,[teal]:panels,[lime]:accent,
          [white]:suit===5?0xc61431:white,[0x0ccbe9]:visor});
        gear[suit]??=riderGear(suit,head,body,arms);
        for(const part of gear[suit])part.visible=true;
      }
    }
    if(ridden!==deck){
      if(prints[ridden])prints[ridden].visible=false;
      ridden=deck;
      for(const part of originalStripes)part.visible=!deck;
      if(!deck)wax();
      else{
        const [top,side,base]=BOARDS[deck].colors;
        wax({[lime]:top,[ink]:side,[0x04b8ab]:base});
        prints[deck]??=boardPrint(board,deck);
        prints[deck].visible=true;
      }
    }
  }
  const vertical=new T.Vector3(0,1,0), v=new T.Vector3(), hip=new T.Vector3();
  function link(mesh,a,b){
    mesh.position.copy(a).lerp(b,.5);
    v.subVectors(b,a);
    mesh.scale.y=v.length();
    mesh.quaternion.setFromUnitVectors(vertical,v.normalize());
  }
  return {root,head,setStyle,pose(t,lean,air,angle,grab,crash,menu,duck,state){
    const landing=menu?0:state.compress;
    const brake=menu?0:state.brake;
    const bounce=Math.sin(t*5)*(menu?.021:.008);
    const bend=clamp(grab+duck*.71+.31*brake+crash*.82,0,1);
    const bank=menu?0:state.bank;
    const slide=menu||air?0:clamp((state.boardYaw-.91)*3.6,0,1)*(1-brake);
    // Špička je na kladnej osi X. Pri nízkom odraze sa doska nakloní
    // len natoľko, aby druhý koniec zostal nad snehom.
    const request=state?.grabReach??0;
    const reach=request*Math.min(1,air*1.6)*(1-crash);
    const tuck=Math.abs(reach),side=Math.sign(reach);
    const middle=Math.max(0,grab-Math.abs(request));
    spin.rotation.order='YZX';
    // Pozdĺžna os dosky je lokálna os X. Pri položení na hranu
    // sa jej stred zdvíha, takže hrana zostáva v kontakte so snehom.
    // Vytočenie dosky odkryje držaný koniec. Pred dosadnutím sa
    // vracia do smeru jazdy a nepridáva otočku do skóre.
    spin.rotation.y=menu?.58-lean*.59:Math.PI/2-state.boardYaw+angle-.65*reach;
    spin.rotation.z=(air*.18*(1-tuck)+middle*.42+.67*reach)*(1-crash);
    spin.rotation.x=mix(bank-air*.23+grab*.24,1.56,crash)-.33*tuck;
    const lift=.207*Math.abs(Math.sin(bank))-.031*Math.cos(bank);
    spin.position.y=mix(grab*.12+(menu?0:lift),.22,crash)+.065*tuck;
    body.rotation.y=menu?-.85:-.76+state.boardYaw*.25;
    body.rotation.z=-lean*(menu?.43:.19+.18*slide)-.11*air+.04*Math.sin(t*2);
    body.rotation.x=-.18-bend*.42-.28*landing-.14*air-bank*.58;
    body.position.y=.69+bounce-.125*bend-.136*landing-.045*air;
    body.position.x=.064*lean;
    body.position.z=-.064*bank+.05*landing;
    if(tuck){
      body.rotation.x=mix(body.rotation.x,-.68,tuck);
      body.rotation.y=mix(body.rotation.y,-.2*side,tuck);
      body.rotation.z=mix(body.rotation.z,-.33*side,tuck);
      body.position.x=mix(body.position.x,.14*side,tuck);
      body.position.y=mix(body.position.y,.5,tuck);
      body.position.z=mix(body.position.z,.04,tuck);
    }
    for(let j=0;j<2;j++){
      const s=j===0?-1:1;
      const {ankle,knee,shin,thigh}=legs[j];
      hip.set(body.position.x+s*.18,body.position.y+.02,body.position.z);
      // Kolená smerujú pri pokrčení von a dopredu. Spoje zostávajú v
      // topánkach aj pri prudkom dopade a pri zmene hrany.
      const flex=clamp(landing+bend+.19*air,0,1);
      knee.position.set(s*(.408+.052*flex)+.044*lean,
        .514-.076*flex,-.137-.067*flex-.044*bank);
      const holding=s===side;
      if(tuck){
        // Predklon nad viazanie pritiahne jedno koleno, druhé sa vystrie.
        const k=knee.position;
        k.x=mix(k.x,s*(holding?.48:.245),tuck);
        k.y=mix(k.y,holding?.513:.535,tuck);
        k.z=mix(k.z,holding?-.255:-.235,tuck);
      }
      link(shin,ankle,knee.position);
      link(thigh,knee.position,hip);
      const z=-.1*s+lean*.35+.09*Math.sin(t*3+j)+air*s*.44-.35*s*(landing+duck)+slide*s*.64+.37*s*crash;
      // Na konci pohybu je dlaň priamo nad ohybom dosky (±0,965 m).
      // Voľná ruka vyvažuje náklon na opačnú stranu.
      arms[j].rotation.set(holding?.045*tuck:0,
        mix(s*.15+.31*lean,side*(holding?.275:.55),tuck),
        mix(z,side*(holding?-.278:-.45),tuck)-(j?1.57:0)*middle);
    }
    head.rotation.y=(menu?-1.49:-.82+state.boardYaw*.55)+.12*lean+.09*Math.sin(t*2);
    head.rotation.x=.12+bend*.28+.18*landing;
    head.rotation.y=mix(head.rotation.y,-.93+.26*side,tuck);
    scarf.rotation.y=.84+.26*Math.sin(t*3);
    for(let i=0;i<tails.length;i++) tails[i].rotation.x=.131*Math.sin(t*10-i*1.04)-.02;
  }};
}

// Stopa sa drží na snehu aj po prejazde zákrutou.
function makeTracks(scene) {
  const max=192, data=new Float32Array(max*18);
  const geo=new T.BufferGeometry(), attr=new T.BufferAttribute(data,3);
  geo.setAttribute('position',attr);
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x688fcc,transparent:true,opacity:.27,side:T.DoubleSide}));
  mesh.frustumCulled=false;scene.add(mesh);
  // Dvojice vrcholov zapisujeme rovno do GPU zásobníka, bez dočasných polí.
  attr.setUsage(T.DynamicDrawUsage);
  let index=0,prevD=-Infinity,prevL,prevR,prevYL,prevYR;
  return (x,d,ground,reset,width=.11)=>{
    if(reset){data.fill(0);prevD=-Infinity;attr.needsUpdate=true;return}
    if(!ground){prevD=-Infinity;return}
    if(d-prevD<.19)return;
    const left=x-width,right=x+width,base=hill(course,d)+.039;
    const yl=base+pipeHeight(course,d,left),yr=base+pipeHeight(course,d,right);
    if(prevD!==-Infinity){
      const i=index*6;
      attr.setXYZ(i,prevL,prevYL,-prevD);
      attr.setXYZ(i+1,prevR,prevYR,-prevD);
      attr.setXYZ(i+2,right,yr,-d);
      attr.setXYZ(i+3,prevL,prevYL,-prevD);
      attr.setXYZ(i+4,right,yr,-d);
      attr.setXYZ(i+5,left,yl,-d);
      index=(index+1)%max;attr.needsUpdate=true;
    }
    prevL=left;prevR=right;prevYL=yl;prevYR=yr;prevD=d;
  };
}

function makePowder(scene){
  const n=360, data=new Float32Array(n*3).fill(-500), geo=new T.BufferGeometry();
  const attr=new T.BufferAttribute(data,3);geo.setAttribute('position',attr);
  const mat=new T.PointsMaterial({color:0xffffff,size:.078,transparent:true,opacity:.88});
  const cloud=new T.Points(geo,mat);cloud.frustumCulled=false;scene.add(cloud);
  // Pevný zásobník: pri náraze netreba naraz vytvoriť stovky objektov.
  const particles=Array.from({length:n},()=>({x:0,y:0,z:0,age:1,vx:0,vy:0,vz:0}));
  let cursor=0;
  return (dt,x,d,amount,lean,burst,y=0)=>{
    const count=Math.floor(amount*dt*240+Math.random())+burst;
    for(let i=0;i<count;i++){
      const dir=lean>0?-1:1;
      const p=particles[cursor];
      p.x=x+(Math.random()-.5)*.76;p.y=y+.076;p.z=-d;p.age=0;
      p.vx=(Math.random()-.5)*(burst>150?7:4)+dir*Math.abs(lean)*3;
      p.vy=Math.random()*(burst?6:3.3);
      p.vz=Math.random()*4+1;
      cursor=(cursor+1)%n;
    }
    let changed=count>0;
    for(let i=0;i<n;i++){
      const p=particles[i];
      if(p.age>.85)continue;
      changed=true;
      p.age+=dt;
      p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;p.vy-=dt*11;
      if(p.age>.85||p.y<hill(course,-p.z)+pipeHeight(course,-p.z,p.x)){p.age=1;p.y=-500}
      attr.setXYZ(i,p.x,p.y,p.z);
    }
    if(changed)attr.needsUpdate=true;
  };
}
