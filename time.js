'use strict';

// Metre brán sú zvolené v medzerách medzi prekážkami. Samotné číslo
// sleduje stopu kryštálov, dvojica určuje vlastný odstup od osi trate.
const raceLines=[
  [90,216,345,474,600,729,855,[990,4]],
  [81,198,309,429,540,651,771,879,996,1107,1221,1335],
  [81,183,336,489,642,795,948,1101,1254,1407,1560,1713],
  [96,240,384,528,672,816,960,1104,1248,1392,1536],
  [117,231,375,504,603,753,906,1050,1164],
  [[105,-4],195,[321,4],414,558,654,795,[939,-4],1032,[1185,4],1281,[1407,-4]],
  [[111,2],[258,-2],390,537,642,789,942,1095,[1248,-2],[1398,4],1497],
  [135,279,375,510,618,741,843,[981,-4],1098,1197,1302,[1437,3],1560,1683],
  [117,[252,-2],[396,4],504,642,[780,1],888,[1008,4],1134,1287,1380]
];
function raceGates(id,events){
  const half=id===0?4:3.5,limit=courses[id].width-half-1.6;
  const gems=events.filter(e=>e.type==='gem');
  let next=0;
  return raceLines[id].map(line=>{
    const [d,offset]=Array.isArray(line)?line:[line];
    const center=piste(id,d);
    // Kryštály aj brány sú zoradené od štartu po cieľ.
    while(next+1<gems.length&&Math.abs(gems[next+1].d-d)<Math.abs(gems[next].d-d))next++;
    const x=offset===undefined?(gems[next]?.x??center):center+offset;
    return {d,x:clamp(x,center-limit,center+limit),half};
  });
}
// Otvorená slalomová brána. Hrany vlajok vymedzujú prejazd aj vo vzduchu.
// Značky sa kreslia spolu s terénom a nepridávajú ďalšie objekty do scény.
function buildRaceGate(b,{x,d,half},index){
  const ink=0x102453,light=0xfffff8,color=index%2?0x00d3fb:0xff4764;
  for(const s of [-1,1]){
    const p=(u,y,t=0)=>[x+s*(half+u),y,-d+t];
    function panel(a,z,l,h,t,c){
      b.quad(p(a,l,t),p(z,l,t),p(z,h,t),p(a,h,t),c);
    }
    panel(0,.18,0,4.4,0,ink);
    for(let i=0;i<3;i++)panel(.02,.16,.18+i*.46,.46+i*.46,.025,light);
    panel(.12,1.48,1.42,4.4,0,ink);
    panel(.18,1.4,1.57,4.28,.025,color);
    panel(0,1.48,4.26,4.48,.04,ink);
    for(const y of [2.26,3.52]){
      for(const sign of [-1,1]){
        b.quad(p(.25,y,.05),p(1.09,y+sign*.55,.05),
          p(1.39,y+sign*.4,.05),p(.81,y,.05),light);
      }
    }
    for(const t of [0,2.4,4.8,7.2]){
      b.quad(p(0,.052,t),p(.29,.052,t),p(.29,.052,t+1.4),p(0,.052,t+1.4),ink);
    }
  }
  const q=(u,t,y)=>[x+half*u,y,-d+t];
  b.quad(q(-1,-.38,.043),q(1,-.38,.043),q(1,.38,.043),q(-1,.38,.043),ink);
  for(let i=-5;i<5;i++){
    const u=i/5;
    b.quad(q(u,-.24,.058),q(u+.19,-.24,.058),q(u+.19,.24,.058),q(u,.24,.058),i%2?light:color);
  }
}

const gatePenalty=3;
const raceTime=hundredths=>bestTime(hundredths/100);
function raceDifference(diff){
  return (diff<0?'−':diff>0?'+':'')+decimal(Math.abs(diff)/100,2)+' s';
}
const timeRide={
  prepare(id,list){this.gates=raceGates(id,list)},
  build(b,s){
    this.gates.forEach((g,i)=>{if(g.d>=s&&g.d<s+60)buildRaceGate(b,g,i)});
  },
  guide:()=>'<p>'+tr('Prejdi pomedzi vlajky v čo najkratšom čase. Šípka ukazuje smer k ďalšej bráne. Keď mieriš medzi tyče, ukazovateľ zozelenie.',
    'Race between the flags as fast as you can. The arrow points to the next gate. The indicator turns green when you line up with the opening.')+'</p><p>'+
    tr('Rozhoduje stred dosky pri prechode cez čiaru. Bránou môžeš aj preletieť. Za každú vynechanú bránu dostaneš 3 sekundy navyše. Medzičasy sa porovnávajú s tvojou najlepšou jazdou na tejto trati.',
    'The center of your board must cross the line between the poles. Jumps count too. Each missed gate adds 3 seconds. Splits compare your time to your best run on this course.')+'</p>',
  format:raceTime,
  begin(r){
    r.splits=[];r.cleared=[];r.missed=0;r.penalty=0;r.splitUntil=0;
    const best=readRide();
    if(!best)return;
    try{
      const data=JSON.parse(localStorage.getItem(rideKey()+'.splits'));
      if(data?.total===best&&Array.isArray(data.times)&&data.times.length===this.gates.length&&
        data.times.every((n,i)=>Number.isSafeInteger(n)&&n>(data.times[i-1]??0)&&n<=best))r.bestSplits=data.times;
    }catch{}
  },
  step(r,old,oldX,dt){
    const i=r.splits.length,g=this.gates[i];
    if(!g||r.d<g.d||r.d<=old)return;
    // Medzi dvoma krokmi sa doska pohne aj priečne. Čas a polohu
    // odčítame na čiare, nezávisle od okamihu vykreslenia snímky.
    const u=clamp((g.d-old)/(r.d-old),0,1);
    const hit=Math.abs(mix(oldX,r.x,u)-g.x)<=g.half+1e-8;
    if(!hit){r.missed++;r.penalty+=gatePenalty}
    const stamp=Math.round((r.seconds-(1-u)*dt+r.penalty)*100);
    r.splits.push(stamp);r.cleared.push(hit);
    const gap=r.bestSplits?raceDifference(stamp-r.bestSplits[i]):raceTime(stamp);
    r.splitText=(hit?'✓  ':'+3 s  ·  ')+(r.bestSplits?'Δ ':'')+gap;
    r.splitGood=hit;
    r.splitUntil=r.seconds+1.2;
    if(hit){tone(784,.14);tone(1047,.15,.07)}
    else tone(185,.26,0,'triangle');
  },
  hud(r,split){
    if(split.hidden)split.hidden=false;
    const i=r.splits.length,g=this.gates[i];
    let text,good;
    if(r.seconds<r.splitUntil){
      text=r.splitText;good=r.splitGood;
    }else if(g){
      const offset=g.x-r.x;
      good=Math.abs(offset)<=g.half+1e-8;
      const arrow=good?'↑':offset>0?'→':'←';
      text=tr('Brána ','Gate ')+(i+1)+'/'+this.gates.length+'   '+arrow+' '+Math.ceil(g.d-r.d)+' m';
    }else{
      good=!r.missed;
      text=tr('Cieľ','Finish')+'   ·   +'+r.penalty+' s';
    }
    if(split.id==='split')split.classList.toggle('ahead',good);
    hudText(split.id,text);
  },
  stats(r){
    return statRow(tr('Čistý čas','Ride time'),bestTime(r.seconds))+
      statRow(tr('Prejdené brány','Gates cleared'),(r.splits.length-r.missed)+' / '+this.gates.length)+
      statRow(tr('Penalizácia','Penalty'),'+'+r.penalty+' s');
  },
  details(r){
    const rows=r.splits.map((stamp,i)=>{
      const hit=r.cleared[i],delta=r.bestSplits?stamp-r.bestSplits[i]:null;
      return '<tr><th scope="row" class="'+(hit?'clean':'late')+'">'+(i+1)+(hit?'  ✓':'  +3 s')+'</th>'+
        '<td>'+raceTime(stamp)+'</td><td class="'+(delta>0?'late':'clean')+'">'+
        (delta===null?'—':raceDifference(delta))+'</td></tr>';
    });
    return '<details id="raceDetails"><summary>'+tr('Medzičasy po bránach','Gate splits')+
      '</summary><table><thead><tr><th>'+tr('Brána','Gate')+'</th><th>'+tr('Čas','Time')+
      '</th><th>'+tr('Rozdiel','Gap')+'</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></details>';
  },
  finish(r){
    const total=Math.round((r.seconds+r.penalty)*100),best=readRide();
    const saved=saveRide(total,true);
    if(saved==='new'){
      // Medzičasy sú voliteľné. Chyba pri ich ukladaní nepoškodí rekord.
      try{localStorage.setItem(rideKey()+'.splits',JSON.stringify({total,times:r.splits}))}catch{}
    }
    const compare=best?statRow(tr('Oproti rekordu','Against best'),raceDifference(total-best)):'';
    resultScreen(saved,raceTime(total),this.stats(r)+compare+statRow(tr('Pády','Crashes'),r.falls)+this.details(r));
  }
};
