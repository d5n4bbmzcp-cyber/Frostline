'use strict';

// Súradnice zlomov určujú smer trate. Medzi vrcholmi oblúkov sa smer
// mení plynulo, na rovinkách pred skokmi zostáva miesto na nájazd.
function trailPath(points){
  return d=>{
    if(d<=0)return 0;
    for(let i=1;i<points.length;i++){
      const [end,x]=points[i];
      if(d>end)continue;
      const [start,prev]=points[i-1],t=(d-start)/(end-start);
      return mix(prev,x,t*t*(3-2*t));
    }
    return points[points.length-1][1];
  };
}
const ridgeJumps=[62,224,406,554,718,858,1028,1194,1350,1518];
const craterJumps=[54,300,532,762,922,1122,1392,1584,1704];
// Terén pod odrazom klesá do širokej priehlbiny. Na dne je sklon
// opäť nulový, spätná strana sa dvíha až po pristátí.
function bowls(d,lips,depth,span){
  for(const lip of lips){
    const t=(d-lip)/span;
    if(t>=0&&t<1)return depth*(Math.cos(TAU*t)-1)/2;
  }
  return 0;
}
courses.push(
  {name:'Ľadová tiesňava',level:'Technická',length:1260,width:10,speed:25,
   sky:['#184387','#3dc6ed','#d3fffd'],fog:0xbfeef7,snow:0xd9fbff,shade:0x669cca,
   tree:0x105578,sun:'#f3ffff',ambient:0xbfefff,light:0xe1fcff,
   medals:[4500,11500,23000],pull:6.4,airPull:3.6,grip:.91,
   path:trailPath([[0,0],[90,0],[174,9],[265,-5],[351,5],[434,-8],[524,6],[615,-6],
     [700,6],[776,-3],[878,10],[976,-5],[1062,7],[1145,-4],[1212,0]]),
   height:d=>.58*Math.sin(d*.076)-.63*Math.sin(d*.035),layout:iceSlalom},
  {name:'Horská stanica',level:'Park',length:1440,width:13,speed:26,
   sky:['#4c396c','#ee7762','#ffdc91'],fog:0xffd5a5,snow:0xffeed9,shade:0xb6aacb,
   tree:0x344463,sun:'#fff5b0',ambient:0xffd5e0,light:0xffc383,
   medals:[6000,16000,32000],pull:6.7,airPull:3.85,grip:1.04,
   path:trailPath([[0,0],[174,0],[303,12],[433,12],[611,-7],[758,-7],
     [884,5],[1005,5],[1134,-8],[1236,-8],[1345,0]]),
   height:d=>.48*Math.sin(d*.025)+.22*Math.sin(d*.061),layout:railStation},
  {name:'Nad oblakmi',level:'Veľké skoky',length:1620,width:15,speed:30,
   sky:['#184ba5','#4ea7ed','#fff0ad'],fog:0xfff1d0,snow:0xf5f9ff,shade:0x99b9e8,
   tree:0x1f5171,sun:'#fff4bf',ambient:0xfdf7ff,light:0xffe6ab,
   medals:[7500,20500,40000],pull:7.6,airPull:4.55,grip:.98,
   path:trailPath([[0,0],[120,0],[299,-15],[461,5],[607,16],[789,-7],[936,-14],
     [1100,9],[1250,15],[1420,-7],[1555,0]]),
   height:d=>.53*Math.sin(.024*d)+bowls(d,ridgeJumps,3.8,124),layout:cloudRidge},
  {name:'Ohnivá kaldera',level:'Expertná',length:1800,width:11,speed:31,
   sky:['#201637','#923658','#ff8944'],fog:0xe49786,snow:0xffebdc,shade:0xb1819c,
   tree:0x462e50,sun:'#ffb762',ambient:0xffb0b0,light:0xff994c,
   medals:[6500,17000,35000],pull:8.6,airPull:4.8,grip:1,
   path:trailPath([[0,0],[90,0],[180,-11],[308,10],[371,10],[457,-2],[570,-12],
     [686,8],[819,-6],[938,7],[1035,-9],[1162,-2],[1257,12],[1381,-7],
     [1460,-7],[1575,9],[1648,9],[1760,0]]),
   height:d=>.81*Math.sin(.056*d)-.47*Math.sin(.091*d)+bowls(d,craterJumps,3.1,97),layout:crater},
  {name:'Tichý fjord',level:'Stredná',length:1560,width:12,speed:27,
   sky:['#3b5f9d','#ee9eb1','#ffe4c5'],fog:0xffe6d6,snow:0xeaf7ff,shade:0x87b8d5,
   tree:0x154457,sun:'#fffbe6',ambient:0xffe7fb,light:0xffdac0,
   medals:[5000,13500,28000],pull:6.9,airPull:4,grip:.94,
   path:trailPath([[0,0],[93,0],[243,15],[385,0],[510,-10],[659,10],[814,19],
     [946,0],[1084,-13],[1215,-3],[1345,12],[1462,-3],[1540,0]]),
   height:d=>.46*Math.sin(.031*d)+.8*Math.sin(.014*d)-.27*Math.sin(.052*d),layout:fjord}
);

// Kladná poloha je vpravo od osi trate. Kryštály značia stopu, nie
// náhodný rozptyl. Pri rozdvojení sa séria nepreruší voľbou druhej koľaje.
function generateTrail(id){
  const c=courses[id],list=[],center=d=>piste(id,d);
  function put(type,d,x,extra){
    list.push({type,d,x,offset:x-center(d),done:false,...extra});
  }
  function line(d,x,dx=0){
    for(const delta of [-26,-19,-12])put('gem',d+delta,x+delta*dx);
  }
  function jump(d,lane){
    const x=center(d)+lane;
    line(d,x);
    put('ramp',d,x);
    const y=4.5+hill(id,d)+14*slope(id,d)-hill(id,d+14);
    put('ring',d+14,x,{center:clamp(y,3.7,5.75)});
  }
  function rail(d,lane,length,exit=lane,guide=true){
    const start=d-RAIL.lead,end=d+length;
    const x=center(start)+lane,slopeX=(center(end)+exit-x)/(end-start);
    if(guide)line(d,x+RAIL.lead*slopeX,slopeX);
    put('rail',d,x+RAIL.lead*slopeX,{end,slopeX});
  }
  function gate(d,lane,rocks=[],pines=[]){
    for(const delta of [-17,-10,-3])put('gem',d+delta,center(d+delta)+lane);
    for(const x of rocks)put('rock',d,center(d)+x);
    for(const x of pines)put('pine',d,center(d)+x);
  }
  c.layout({jump,rail,gate});
  return list.sort((a,b)=>a.d-b.d);
}

function iceSlalom({jump,rail,gate}){
  jump(55,0);
  gate(139,3,[-2,8],[-7]);gate(193,-2,[3],[-7,8]);
  gate(250,3,[-3],[-8,8]);jump(307,-1);
  gate(390,-3,[2,7],[-8]);rail(451,-1,18,1);
  // Dvojitý oblúk pod ľadovými klenbami.
  gate(520,3,[-7,-1],[8]);gate(568,-3,[2],[-8,7]);
  gate(617,2,[-2,7],[-7]);jump(687,0);
  gate(777,-3,[1],[-8,7]);jump(855,-1);
  gate(940,2,[-2,7],[-7]);rail(996,2,19,-1);
  gate(1070,-2,[3],[-7,8]);gate(1126,2,[-7,-2],[7]);
  jump(1184,0);
}
function railStation({jump,rail,gate}){
  function fork(d,length){
    rail(d,-4,length,-2,false);rail(d,4,length,2,false);
  }
  rail(49,0,23);fork(132,28);
  gate(211,0,[-9,9],[-5,5]);jump(273,1);
  fork(361,26);rail(433,-2,19,1);
  gate(511,3,[-3,9],[-9]);jump(577,-2);
  // Tri koľaje za sebou, posledná umožňuje návrat do stredu.
  rail(673,0,24,-3);rail(742,-3,21,0);rail(813,0,22,3);
  gate(887,2,[-3,9],[-9]);fork(955,31);
  gate(1046,-2,[4],[-8,9]);jump(1117,0);
  fork(1216,24);rail(1300,0,22);jump(1367,0);
}
function cloudRidge({jump,rail,gate}){
  const lanes=[0,-4,4,0,-3,3,0,4,-3,0];
  ridgeJumps.forEach((d,i)=>jump(d,lanes[i]));
  gate(162,-3,[3,10],[-11]);rail(326,0,22,2);
  gate(496,3,[-4],[-11,11]);gate(656,-2,[5,12],[-10]);
  gate(804,0,[-7,7]);gate(957,2,[-4],[-11,11]);
  rail(1122,1,18,-1);gate(1288,-2,[-10,5],[11]);
  // Posledný prelet pomedzi balóny, pod nimi dlhá rovinka.
  gate(1451,1,[-5,7],[-12,12]);gate(1606,0,[-8,8]);
}
function crater({jump,rail,gate}){
  const lanes=[0,-2,2,1,-1,2,0,-2,0];
  craterJumps.forEach((d,i)=>jump(d,lanes[i]));
  gate(155,-3,[2,8],[-9]);gate(220,3,[-8,-2],[9]);
  gate(391,2,[-8,-3,8]);rail(455,-1,20,1);
  gate(635,-3,[-9,2,8]);gate(697,2,[-8,-2],[8]);
  gate(858,-1,[-8,5]);gate(1020,-3,[1,7],[-9]);
  // Úzky prejazd medzi čadičovými ostrohami.
  gate(1213,2,[-8,-2,8]);gate(1265,-2,[-8,3,9]);gate(1317,2,[-9,-3,8]);
  gate(1490,0,[-5,5],[-9,9]);
}
function fjord({jump,rail,gate}){
  jump(52,0);gate(136,3,[-2],[-9,9]);rail(204,3,23,-1);
  gate(279,-2,[3,9],[-9]);jump(353,-3);
  gate(455,-3,[2,8],[-9]);gate(521,2,[-8,-3],[9]);
  // Na polceste vedie línia okolo druhého majáka cez dve móla.
  rail(590,1,22,3);rail(666,3,24,0);jump(748,0);
  gate(839,-3,[-9,3],[9]);gate(901,2,[-3],[-9,9]);
  jump(980,2);gate(1080,-1,[4],[-8,9]);rail(1156,-2,25,1);
  gate(1232,3,[-2,9],[-9]);jump(1312,-1);
  gate(1410,-3,[3,9],[-9]);jump(1480,0);
}
