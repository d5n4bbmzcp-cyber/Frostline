'use strict';

// Vnútorný oblúk Horskej stanice vedie medzi borovicou a skalou pri 511 m.
// Na výjazde sa obe stopy spájajú pred rampou pri 577 m.
const SHORTCUT={course:5,start:492,end:528,offset:-6,half:1.65};
const shortcutX=d=>piste(SHORTCUT.course,d)+SHORTCUT.offset;

function addShortcut(list,id){
  if(id===SHORTCUT.course){
    for(const d of [495,504]){
      // Rovnaká kolízia aj bonus za tesný prejazd ako pri ostatných skalách.
      list.push({type:'rock',d,offset:-3,x:piste(id,d)-3,done:false});
    }
    list.sort((a,b)=>a.d-b.d);
  }
  return list;
}

function shortcutHint(r){
  if(course!==SHORTCUT.course||r.hit||r.rail)return '';
  if(r.d>=SHORTCUT.start-40&&r.d<SHORTCUT.start)
    return tr('← SKRATKA  ·  TYRKYSOVÁ STOPA','← SHORTCUT  ·  TEAL LINE');
  return '';
}

function shortcutStep(r){
  const {start,end,half}=SHORTCUT;
  if(course!==SHORTCUT.course||r.d<start||r.d>end+1)return;
  // Rozhoduje celý prejazd od prvej dvojice vlajok. Po opustení stopy
  // sa nedá získať odmena iba pretnutím poslednej brány zboku.
  if(r.inShortcut===undefined)r.inShortcut=r.d<start+1;
  if(!r.inShortcut)return;
  if(r.hit||r.falling||r.clearance>1.5||Math.abs(r.x-shortcutX(r.d))>half){
    r.inShortcut=false;return;
  }
  if(r.d<end)return;
  r.inShortcut=false;
  r.boost=Math.max(r.boost,2.5);
  say(tr('SKRATKA','SHORTCUT')+'   +'+num(earn(650)),1);
  tone(660,.21);tone(989,.28,.085);
}

// Značenie patrí do spoločnej geometrie 60 m úseku. Kopíruje presné
// trojmetrové zlomy svahu a nepotrebuje žiadne ďalšie volania WebGL.
function buildShortcut(b,id,s){
  const {start,end,half}=SHORTCUT;
  if(id!==SHORTCUT.course||start<s||start>=s+60)return;
  const ink=0x092e50,teal=0x00b8bc,ice=0xb3faff,lime=0xd4ff46;
  const p=(u,d,y)=>[shortcutX(d)+u,y,-d];
  function band(left,right,a,z,y,color){
    b.quad(p(left,a,y),p(right,a,y),p(right,z,y),p(left,z,y),color);
  }
  for(let d=start;d<end;d+=3){
    band(-half,half,d,d+3,.016,ice);
    for(const sign of [-1,1]){
      band(half*sign,(half-.16)*sign,d,d+3,.021,teal);
      if(d%6===0)band((half-.16)*sign,(half-.27)*sign,d,d+3,.022,ink);
    }
  }
  // Dvojité šípky pri nájazde aj vo vnútri koridoru.
  for(const d of [480,483,486,495,498,513,516,522]){
    for(const sign of [-1,1]){
      const x=1.09*sign;
      b.quad(p(x,d,.03),p(0,d+1,.03),p(0,d+2,.03),p(x,d+1,.03),ink);
      b.quad(p(x,d+.6,.04),p(0,d+1.6,.04),p(0,d+2.35,.04),p(x,d+1.35,.04),d<start?teal:lime);
    }
  }
  for(const d of [start,end]){
    const color=d===start?teal:lime;
    band(-half,half,d-.48,d,.025,ink);
    band(-half,half,d-.32,d-.12,.032,color);
    for(const sign of [-1,1]){
      const flag=(u,y,v=0)=>[(half+u)*sign+shortcutX(d),y,-d+v];
      b.quad(flag(0,-.02),flag(.1,-.02),flag(.1,3.8),flag(0,3.8),ink);
      b.quad(flag(.1,.75),flag(.93,1.32),flag(.93,3.8),flag(.1,3.8),ink);
      b.quad(flag(.1,3.46,.015),flag(.93,3.46,.015),flag(.93,3.8,.015),flag(.1,3.8,.015),color);
      for(const y of [1.48,2.21]){
        for(const u of [.16,.87]){
          b.quad(flag(u,y,.02),flag(.515,y+.38,.02),flag(.515,y+.82,.02),flag(u,y+.44,.02),color);
        }
      }
    }
  }
}
