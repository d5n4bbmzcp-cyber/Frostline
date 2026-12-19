'use strict';

const languageKey='frostline.lang.v1';
let language='sk';
try{if(localStorage.getItem(languageKey)==='en')language='en'}catch{}
const tr=(sk,en)=>language==='en'?en:sk;
const numberFormats={sk:new Intl.NumberFormat('sk-SK'),en:new Intl.NumberFormat('en-US')};
const num=n=>numberFormats[language].format(Math.floor(n));
const decimal=(n,digits)=>n.toFixed(digits).replace('.',tr(',','.'));

// Pôvodné názvy ostávajú v dátach tratí, výbavy a výziev.
const englishLabels={
  'Slnečné sedlo':'Sunlit Pass','Ružový žľab':'Rose Gully','Polárna noc':'Polar Night',
  'Snehový chrám':'Snow Temple','Ľadová tiesňava':'Ice Gorge','Horská stanica':'Alpine Station',
  'Nad oblakmi':'Above the Clouds','Ohnivá kaldera':'Fire Caldera','Tichý fjord':'Silent Fjord',
  'Ľahká':'Easy','Stredná':'Intermediate','Ťažká':'Hard','Športová':'Advanced',
  'Technická':'Technical','Veľké skoky':'Big Air','Expertná':'Expert',
  'Bronz':'Bronze','Striebro':'Silver','Zlato':'Gold',
  'Plameň':'Flame','Ľadovec':'Glacier','Neón':'Neon','Rys':'Lynx','Búrka':'Storm',
  'Limeta':'Lime','Ľad':'Ice','Pulz':'Pulse','Pazúr':'Claw','Blesk':'Lightning','Úsvit':'Dawn',
  'Nazbieraj 15 kryštálov':'Collect 15 crystals',
  'Preleť cez dva kruhy':'Fly through two rings',
  'Urob salto a dopadni na dosku':'Land a flip',
  'Predveď otočku o 720° s grabom':'Land a 720° spin with a grab',
  'Dokonči 8 trikov':'Land 8 tricks',
  'Získaj 9 500 bodov':'Score 9,500 points',
  'Preleť cez tri kruhy':'Fly through three rings',
  'Nazbieraj 30 kryštálov':'Collect 30 crystals',
  'Dojazdi do 90 sekúnd':'Finish in 90 seconds or less',
  'Preleť cez päť kruhov':'Fly through five rings',
  'Spoj salto a otočku v jednom skoku':'Combine a flip and a spin in one jump',
  'Zvládni štyri skoky so saltom':'Land four flips',
  'Nazbieraj 28 kryštálov v tiesňave':'Collect 28 crystals in the gorge',
  'Prejdi slalom bez pádu':'Finish the slalom without crashing',
  'Prejdi 60 m po zábradliach':'Slide 60 m on rails',
  'Dokonči štyri jazdy po zábradlí':'Complete four rail slides',
  'Predveď 12 trikov':'Land 12 tricks',
  'Zvládni šesť čistých dopadov':'Make six clean landings',
  'Preleť cez sedem kruhov':'Fly through seven rings',
  'Urob päť sált':'Land five flips',
  'Prejdi kalderu do 75 sekúnd':'Finish the caldera in 75 seconds or less',
  'Nazbieraj 32 kryštálov':'Collect 32 crystals',
  'Dokonči dve jazdy po zábradlí':'Complete two rail slides',
  'Preleť cez štyri kruhy':'Fly through four rings',
  'Nedotočené salto':'Incomplete flip','Nedotočená otočka':'Incomplete spin','Doska naprieč':'Board sideways'
};
const labelFor=name=>language==='en'?(englishLabels[name]??name):name;

// Meníme len text, aby zostali zachované ikony, klávesy a obsluha tlačidiel.
const localizeMarkup=(()=>{
  const bindings=[];
  function bind(node,en){
    const sk=node.nodeValue;
    bindings.push(()=>{node.nodeValue=tr(sk,en)});
  }
  for(const element of document.querySelectorAll('[data-en]')){
    const text=Array.from(element.childNodes).find(n=>n.nodeType===Node.TEXT_NODE&&n.data.trim());
    bind(text,element.dataset.en);
  }
  for(const element of document.querySelectorAll('[data-en-label]')){
    bind(element.getAttributeNode('aria-label'),element.dataset.enLabel);
  }
  for(const element of document.querySelectorAll('[data-en-title]')){
    bind(element.getAttributeNode('title'),element.dataset.enTitle);
  }
  return ()=>{
    document.documentElement.lang=language;
    for(const apply of bindings)apply();
  };
})();
localizeMarkup();
