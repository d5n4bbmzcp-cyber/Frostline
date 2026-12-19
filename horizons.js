'use strict';

// Panorámy vzniknú iba pri výbere trate. Priehľadná hmla spája kresbu
// s posledným 3D úsekom a najdôležitejší motív zostane aj vo výreze na výšku.
function drawHorizon(g,id,c,rnd){
  const W=g.canvas.width,H=g.canvas.height;
  const fog='#'+c.fog.toString(16).padStart(6,'0');
  const poly=(color,...points)=>{
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();g.fillStyle=color;g.fill();
  };
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const disc=(color,x,y,r)=>{
    g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill();
  };
  function haze(color,start,end){
    const fill=g.createLinearGradient(0,start,0,end);
    fill.addColorStop(0,color+'00');fill.addColorStop(1,color);
    rect(fill,0,start,W,H-start);
  }
  function halo(color,x,y,r){
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
    rect(light,x-r,y-r,2*r,2*r);
  }
  function sun(x,y,r,color){
    halo(color,x,y,r*4.5);disc(c.sun,x,y,r);
  }
  function ribbons(color,count,top,bottom){
    for(let i=0;i<count;i++){
      const x=rnd()*(W+350)-350,y=top+rnd()*(bottom-top),w=60+rnd()*320,h=2+rnd()*7;
      poly(color,[x,y],[x+w*.48,y-h],[x+w*.74,y-.6*h],[x+w,y],[x+w*.21,y+2]);
      rect(color,x+w*.42,y+5,.33*w,2);
    }
  }
  function birds(x,y,size,color){
    for(const [a,b,k] of [[0,0,1],[29,-21,.79],[54,-29,.68],[-29,11,.62],[-51,27,.56]]){
      const u=x+a,v=y+b,s=k*size;
      poly(color,[u-s,v-s*.4],[u-.44*s,v-.4*s],[u,v],[u+.5*s,v-.56*s],
        [u+s,v-s*.66],[u+.4*s,v-.28*s],[u,v+s*.27],[u-.57*s,v-.24*s]);
    }
  }
  // Rozlámaná silueta so zasneženým hrebeňom a dvomi rôzne osvetlenými stenami.
  function peak(x,y,w,h,base,shade,snow,ice){
    const at=(a,b)=>[x+w*a,y+h*b];
    poly(base,at(-1,1),at(-.68,.58),at(-.52,.62),at(-.17,.16),at(0,0),
      at(.29,.27),at(.36,.23),at(.72,.76),at(1,1));
    poly(shade,at(0,0),at(.29,.27),at(.36,.23),at(.72,.76),at(1,1),at(-.26,1),at(.07,.59),at(-.04,.5));
    poly(shade,at(-.68,.58),at(-.52,.62),at(-.17,.16),at(-.57,.96),at(-.56,.74));
    poly(snow,at(-.52,.62),at(-.17,.16),at(0,0),at(-.04,.5),at(-.08,.32),
      at(-.26,.59),at(-.15,.29),at(-.35,.48),at(-.24,.32));
    poly(ice,at(0,0),at(.29,.27),at(.36,.23),at(.58,.56),at(.35,.34),at(.36,.5),
      at(.12,.22),at(.08,.27),at(-.04,.5));
    poly(ice,at(-.86,.81),at(-.68,.58),at(-.52,.62),at(-.71,.66));
  }
  function range(y,colors){
    for(let x=-70;x<W+260;x+=134+100*rnd()){
      const top=y+85*rnd();
      peak(x,top,160+rnd()*170,490-top,...colors);
    }
  }

  function glacier(){
    sun(1226,137,47,'#9bffff');
    ribbons('#cdffff4c',27,18,216);
    range(143,['#84c9eb','#4798cc','#d0f9ff','#a2e3ff']);
    haze('#acfaff',175,340);
    // Odlesky slnka na hranách priesvitných ľadových ihiel.
    function needle(x,y,w,lean){
      const u=x+lean,h=470-y,s=x<1226?1:-1;
      const a=[u,y],b=[x-s*w,y+h*.34],d=[x+s*w*.87,y+h*.23],m=[x+s*w*.08,y+h*.15];
      const l=[x-w*s*1.35,470],r=[x+w*s*1.16,470],f=[x-s*w*.24,470];
      poly('#2388c4',a,b,l,r,d);
      poly('#1667ae',b,m,f,l);
      poly('#53c6ef',a,m,b);
      poly('#89f8ff',m,d,r,f);
      poly('#2bb2df',m,[x+s*w*.26,y+h*.64],r,f);
      poly('#dcffff',a,d,m);
      poly('#e2ffff',a,[u-s*5,y+35],b);
      poly('#ddffff',m,[m[0]+s*w*.084,m[1]+13],f);
      poly('#8aebff66',b,[x+s*w*.1,y+h*.45],f);
      for(let j=0;j<4;j++){
        const k=.44+j*.1;
        poly('#cdfcff77',[x-w*s,y+h*k],[x,y+h*k+19],[x-w*s*.7,y+h*k+10]);
      }
    }
    for(const s of [-1,1]){
      for(let i=0;i<11;i++){
        const x=1226+s*(154+i*120);
        needle(x,122+rnd()*100,95+rnd()*54,48*s);
      }
      for(const [offset,y,w] of [[265,53,92],[449,112,111],[618,15,139],[765,73,80],[935,11,166],[176,174,66],[384,149,106]]){
        needle(1226+s*offset,y+rnd()*24,w,-s*(19+rnd()*34));
      }
    }
    for(const [x,y,k] of [[1004,119,13],[1412,200,9],[1513,70,7],[744,211,12],[1766,143,10]]){
      halo('#efffffad',x,y,k*2);
      poly('#ffffff',[x-k,y],[x-1.6,y-2],[x,y-k*1.6],[x+2,y-2],[x+k,y],[x+1.6,y+2],[x,y+k*1.6],[x-1.6,y+2]);
    }
    birds(1150,201,10,'#235381');
  }

  function railway(){
    sun(1260,161,75,'#ffa852');
    ribbons('#ffdeb365',31,13,215);
    range(120,['#b16272','#74466d','#ffd1a0','#ec9683']);
    peak(1610,64,345,430,'#ac5160','#453961','#ffd4a2','#f08475');
    peak(817,85,397,430,'#a94e57','#4b345f','#ffbe95','#ef7665');
    haze('#ffc780',142,355);
    // Viadukt na vysokých oblúkoch s ozubeným okrajom kamenného muriva.
    g.save();g.translate(0,248);g.rotate(-.033);
    for(let x=-80;x<W+100;x+=117){
      rect('#563455',x,0,18,241);
      rect('#a45b62',x,0,4,241);
      rect('#713956',x-4,38,26,6);
      g.beginPath();g.moveTo(x+8,0);g.lineTo(x+126,0);g.lineTo(x+126,77);
      g.bezierCurveTo(x+117,1,x+18,1,x+8,77);
      g.closePath();g.fillStyle='#563455';g.fill();
      rect('#d57560',x,4,117,6);
      for(let j=0;j<7;j++)rect('#673554',x+j*17,-9,2,9);
    }
    rect('#4a2a4d',0,-2,W+40,5);rect('#733651',0,-11,W+40,2);
    rect('#ffecba',0,-13,W+40,2);
    // Červené vozne so zlatými odleskami v oknách a parná lokomotíva.
    for(let j=0;j<5;j++){
      const x=959+j*73;
      rect('#57233f',x+3,-40,69,25);rect('#d43b39',x+3,-39,65,21);
      rect('#ffe5ac',x,-43,73,5);
      for(let i=0;i<6;i++)rect(i%3?'#ffe285':'#713451',x+7+10*i,-34,7,9);
      disc('#412345',x+12,-14,5);disc('#412345',x+59,-14,5);
    }
    rect('#392944',1325,-50,27,34);rect('#ffe7b0',1322,-53,33,4);
    rect('#ffb230',1331,-45,15,13);rect('#36233f',1352,-39,44,21);
    rect('#36233f',1373,-55,10,19);rect('#301d39',1370,-58,16,6);
    for(let i=0;i<4;i++){disc('#321f3a',1335+i*17,-18,8);disc('#ec5839',1335+i*17,-18,4)}
    for(let i=0;i<14;i++)disc('#fff1cdba',1379-i*9, -64-3*i+rnd()*5,5+i*.88);
    g.restore();
    for(const x of [362,664,1888,2108])peak(x,147+rnd()*55,382,345,'#693454','#40244d','#fbaf6a','#af5766');
  }

  function clouds(){
    sun(1068,173,54,'#fff6b8');
    ribbons('#ffffec52',19,14,168);
    range(184,['#ab9eb2','#7584a9','#fff1be','#ffca90']);
    // Prúžky hmly medzi vrstvami oblakov.
    for(let k=0;k<3;k++){
      const y=243+k*50;
      rect(['#ffdb98','#fff1cc','#ffe7ab'][k],0,y,W,205);
      for(let x=-50;x<W+160;x+=44+rnd()*70){
        const r=31+rnd()*64,v=y-rnd()*17;
        g.fillStyle=['#ffe19f','#fff7db','#ffefc2'][k];
        g.beginPath();g.ellipse(x,v,r,r*(.27+rnd()*.45),0,0,TAU);g.fill();
        poly('#f6b99673',[x-r,v],[x+r*.7,v+1],[x+r*.27,v+19],[x-r*.35,v+11]);
      }
      ribbons('#ffffffb0',24,y,y+17);
    }
    // Panely balóna obopínajú rovnaký profil, aby pruhy sledovali jeho objem.
    function balloon(x,y,r,a,b,d){
      g.save();g.translate(x,y);g.scale(r,r);
      const levels=[[-1,.32],[-.83,.72],[-.42,.97],[0,1],[.5,.82],[1,.45],[1.27,.23]];
      const pt=(i,j)=>[Math.sin(i*Math.PI/8)*levels[j][1],levels[j][0]];
      for(let i=-4;i<4;i++){
        for(let j=0;j<6;j++){
          const tile=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
          poly(j===3?(i%2?a:b):(i%2?b:a),...tile);
          if(i>0||j>3)poly(i>=2?'#39234e54':'#3e2d4830',...tile);
        }
      }
      rect(d,-.235,1.25,.47,.12);
      for(const s of [-1,1])poly(d,[s*.22,1.34],[s*.14,1.56],[s*.12,1.56],[s*.19,1.34]);
      rect(d,-.15,1.56,.3,.2);rect('#ffc25e',-.15,1.56,.3,.04);
      g.restore();
    }
    balloon(700,107,49,'#ffb937','#ff7141','#613555');
    balloon(1500,128,24,'#45e2d8','#11629a','#172e56');
    balloon(988,164,29,'#ffe664','#ef6650','#44395d');
    balloon(1338,109,66,'#ff4a38','#fff4ba','#482656');
    balloon(1771,201,33,'#f95889','#9f296a','#402058');
    birds(1166,102,11,'#19456d');
  }

  function caldera(){
    for(let i=0;i<230;i++)rect('#ffd7c7b0',rnd()*W,rnd()*176,1+rnd()*2,1.7);
    sun(944,119,40,'#fe6744');
    ribbons('#f77b5c42',30,20,167);
    range(127,['#86445c','#4b2b51','#fd976e','#af5775']);
    haze('#f66b46',180,354);
    // Rozštiepený kráter a oblak popola podsvietený lávou.
    const cx=1226;
    for(let i=0;i<21;i++){
      const x=cx+i*11+rnd()*67-32,y=120-i*7;
      disc('#40244093',x,y,25+rnd()*19+i*.93);
    }
    halo('#ff3d13',cx,121,173);halo('#ffcd56',cx,127,99);
    for(let i=0;i<75;i++){
      const x=cx+(rnd()-.5)*340,y=11+rnd()*116;
      poly(i%2?'#ff8140':'#ffce57',[x,y],[x+3,y+1],[x+2,y+7]);
    }
    poly('#382241',[564,498],[913,244],[1075,147],[1110,92],[1168,108],[1211,137],
      [1277,121],[1326,75],[1362,135],[1522,237],[1742,485]);
    for(const s of [-1,1]){
      for(let i=0;i<9;i++){
        const x=cx+s*(44+i*19),y=127+Math.abs(i-4)*15;
        const u=x+s*(133+rnd()*240);
        poly(i%2?'#522c51':'#7a3452',[x,y],[u,440],[u+s*(33+rnd()*55),448]);
      }
      for(let j=0;j<4;j++){
        let x=cx+s*(rnd()*68),y=137-rnd()*15,w=4+rnd()*6;
        for(let i=0;i<9;i++){
          const a=x+s*(rnd()*54-10),b=y+12+rnd()*24;
          poly('#ff4015',[x-w,y],[x+w,y],[a+w,b],[a-w,b]);
          poly('#ffce56',[x-w*.4,y],[x+w*.4,y],[a+w*.35,b],[a-w*.35,b]);
          x=a;y=b;w*=.92;
        }
      }
    }
    for(const x of [165,530,809,1720,1950,2180])
      peak(x,65+rnd()*137,366,415,'#412645','#241c38','#ff7861','#7f445e');
  }

  function fjord(){
    sun(1140,172,67,'#ffcb94');
    ribbons('#ffeedd80',27,34,214);
    range(132,['#9b85ad','#6c6290','#ffd2bf','#c799ac']);
    haze('#ffd6bf',134,257);
    rect('#9fb4d3',0,238,W,290);
    halo('#ffcfac',1140,262,182);
    for(let i=0;i<100;i++){
      const x=1140+(rnd()-.5)*183,y=240+rnd()*103;
      rect('#fff6ca99',x,y,6+38*rnd(),1.5+rnd()*2);
    }
    for(const x of [60,390,681,1610,1800,2110]){
      const h=87+158*rnd();
      peak(x,293-h,265,h,'#66749b','#364470','#ffcbcf','#a79ebb');
      poly('#7782aa',[x-254,293],[x+254,293],[x+12,422]);
      rect('#e8dbeb',x-260,293,522,6);
    }
    ribbons('#fff3ef9c',44,250,366);
    // Skalnatý ostrov so svetelným kužeľom, strážnicou a majákom.
    g.save();g.translate(1338,252);
    poly('#4c5274',[-172,28],[-130,11],[-54,-8],[-22,-32],[79,-12],[101,7],[171,28]);
    poly('#f9e3eb',[-130,11],[-54,-8],[-22,-32],[79,-12],[3,-13],[-29,2],[-50,-3]);
    rect('#423556',35,-42,58,32);rect('#ffe6d0',35,-42,39,32);
    poly('#e04840',[28,-38],[47,-61],[82,-61],[100,-38]);
    rect('#fceff5',46,-62,38,4);rect('#62344e',47,-30,10,20);
    rect('#ffe985',74,-30,10,9);
    poly('#fff7e2',[-31,-24],[-15,-151],[15,-151],[31,-24]);
    poly('#e33a41',[-23,-84],[-19,-116],[19,-116],[23,-84]);
    poly('#67395366',[5,-150],[15,-150],[31,-24],[9,-24]);
    rect('#263251',-24,-152,48,8);rect('#223257',-15,-179,30,27);
    rect('#ffcf5d',-11,-176,22,20);
    poly('#ce313a',[-23,-178],[0,-198],[23,-178]);
    rect('#243050',-1,-210,2,14);
    poly('#fff1b462',[-4,-171],[-344,-137],[-344,-69],[-4,-162]);
    halo('#ffde82',-5,-166,48);disc('#fffbe5',-5,-166,6);
    g.restore();
    birds(1035,107,17,'#483c63');
  }

  g.save();
  [glacier,railway,clouds,caldera,fjord][id-4]();
  haze(fog,237,433);
  g.restore();
}
