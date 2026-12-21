'use strict';
// Všetky vzdialenosti sú v metroch. Zjazd smeruje po zápornej osi Z.
const T = THREE;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a,b,t) => a+(b-a)*t;
const TAU = Math.PI*2;
function randomStream(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}
const courses = [
  {name:'Slnečné sedlo', level:'Ľahká', length:1050, width:12, speed:24,gap:64,
   medals:[3000,7000,14000],ambient:0xfffaff,light:0xffedd5,
   sky:['#208fd6','#81d6fa','#fff5dc'], fog:0xd9edff, snow:0xe9f5ff, shade:0xa6c8ea,
   peaks:['#f5fcff','#99c3e3','#6393c3','#4076a4'], tree:0x155367, sun:'#fffce4'},
  {name:'Ružový žľab', level:'Stredná', length:1450, width:10, speed:27,gap:57,
   medals:[4000,9500,18000],ambient:0xffc7d7,light:0xffac69,
   sky:['#6654ac','#fb8a9b','#ffde93'], fog:0xffdbc9, snow:0xffe6e5, shade:0xb0a5d6,
   peaks:['#ffebc4','#d894a8','#9c6c9e','#633e83'], tree:0x373057, sun:'#fff4b5'},
  {name:'Polárna noc', level:'Ťažká', length:1850, width:9, speed:31,gap:51,
   medals:[5000,12000,22000],ambient:0x8dbdff,light:0xb7eaff,
   sky:['#070c3b','#144582','#63c7d0'], fog:0x61b6cb, snow:0x9dc6ec, shade:0x5474ad,
   peaks:['#9ae6ff','#4576ac','#254686','#152658'], tree:0x092044, sun:'#edffff'},
  {name:'Snehový chrám', level:'Športová', length:1680, width:13, speed:27,gap:72,
   medals:[6000,16000,32000],ambient:0xffe6ef,light:0xffd0a6,
   sky:['#398daa','#9cd8d7','#ffd2b3'], fog:0xffdfce, snow:0xfff6f1, shade:0x9dbbd2,
   peaks:['#fff6dd','#ffc8ae','#588aa3','#2a506e'], tree:0x124b58, sun:'#fff8d1'}
];

function drawSky(id) {
  const canvas = document.getElementById('sky');
  const w = canvas.width = 2240, h = canvas.height = 1260;
  const g = canvas.getContext('2d'), c = courses[id], rnd = randomStream(219+id);
  const grad = g.createLinearGradient(0,0,0,470);
  c.sky.forEach((v,i)=>grad.addColorStop(i/2,v));
  g.fillStyle=grad; g.fillRect(0,0,w,h);
  if(c.path){drawHorizon(g,id,c,rnd);return}
  function polygon(fill,...points){
    g.beginPath(); points.forEach(([x,y])=>g.lineTo(x,y));
    g.closePath(); g.fillStyle=fill; g.fill();
  }
  if(id===3){
    drawTempleSky(g,c,rnd,polygon);
    return;
  }
  if(id===2) {
    for(let i=0;i<1200;i++){
      g.fillStyle='rgba(225,255,255,'+rnd()+')';
      g.fillRect(rnd()*w,rnd()*380,rnd()*3,2);
    }
    for(let k=0;k<2;k++) for(let i=0;i<w;i++){
      const y=142+42*k+Math.sin(i*.009+k)*23+Math.sin(i*.004+k)*65;
      const v=g.createLinearGradient(i,y-160-rnd()*60,i,y+15);
      v.addColorStop(0,'#2bfec500');v.addColorStop(.8,k?'#b090ff55':'#5bfec8aa');
      v.addColorStop(1,'#2affeb00');g.fillStyle=v;g.fillRect(i,y-230,1,245);
    }
  } else {
    for(let i=0;i<26;i++){
      const x=rnd()*w,y=rnd()*240+25,b=70+rnd()*320;
      polygon('#ffffff38',[x,y],[x+b*.54,y-5],[x+b*.63,y-10],[x+b,y],[x+b*.16,y+3]);
    }
  }
  const sx = id===1?1380:1330, sy=id===1?209:132;
  const glow=g.createRadialGradient(sx,sy,30,sx,sy,245);
  glow.addColorStop(0,c.sun+'cc');glow.addColorStop(1,c.sun+'00');
  g.fillStyle=glow;g.fillRect(0,0,w,500);
  g.fillStyle=c.sun;g.beginPath();g.arc(sx,sy,id===2?34:49,0,TAU);g.fill();

  // Každý hrebeň sa delí na osvetlenú stranu a tiene so snehovými rebrami.
  function mountain(x,y,size) {
    const [light,mid,shadow,dark]=c.peaks;
    for (const sign of [-1,1]) {
      const n=13, lit=(sign<0)===(x>sx);
      let prev=[x,y], foot=[x+size*.18,510];
      for (let j=1;j<=n;j++) {
        const f=j/n;
        const p=[x+sign*f*size,y+f*(510-y)+(rnd()-.54)*size*.079];
        const q=[x+sign*(f*.88+.31)*size+(rnd()-.5)*size*.17,540];
        const r=[mix(p[0],q[0],.37)+size*(rnd()-.4)*.08,mix(p[1],q[1],.33+rnd()*.3)];
        polygon(lit?light:shadow,prev,p,q,foot);
        polygon(lit?mid:dark,prev,r,foot);
        if(rnd()<.6) polygon(lit?light:mid,p,[p[0]-sign*size*.03,p[1]+18],r);
        if(rnd()<.55) polygon(lit?shadow:mid,prev,[prev[0]+sign*9,prev[1]+22],foot);
        prev=p;foot=q;
      }
    }
  }
  for(let i=0;i<14;i++) mountain(i*180,170+rnd()*112,410);
  const distant=g.createLinearGradient(0,90,0,320);
  distant.addColorStop(0,c.sky[2]+'00');distant.addColorStop(1,c.sky[2]+'67');
  g.fillStyle=distant;g.fillRect(0,0,w,520);
  // Znovu nakreslená obloha nad vzdialeným pásmom by prekryla slnko,
  // preto vzdialené štíty zjemní iba postupná hmla.
  mountain(200,88,620);mountain(640,214,508);mountain(1040,151,471);
  mountain(2070,56,660);mountain(1720,191,425);
  const haze=g.createLinearGradient(0,190,0,454);
  const fog='#'+c.fog.toString(16).padStart(6,'0');
  haze.addColorStop(0,fog+'00');haze.addColorStop(1,fog);
  g.fillStyle=haze;g.fillRect(0,0,w,h);
  for(let k=0;k<3;k++){
    const points=[[0,520]];
    for(let x=0;x<=w;x+=7) {
      const y=374+k*32-140*Math.pow(Math.abs(x-w*.55)/1250,1.6)+Math.sin(x*.009+k*2)*24;
      points.push([x,y-rnd()*(4+k*3)]);
    }
    polygon(c.peaks[3]+'55',...points,[w,520]);
  }
  const horizon=g.createLinearGradient(0,345,0,452);
  horizon.addColorStop(0,fog+'00');horizon.addColorStop(1,fog);
  g.fillStyle=horizon;g.fillRect(0,0,w,h);
}

// Panoráma sopky nad rannou hmlou. Mraky pred aj za vrcholom
// sú súčasťou oblohy a nepridávajú objekty do vykresľovanej scény.
function drawTempleSky(g,c,rnd,poly){
  const haze=g.createLinearGradient(0,0,0,440);
  ['#4295af','#93d0d5','#ffbd9e','#ffe3cc'].forEach((col,i)=>haze.addColorStop(i/3,col));
  g.fillStyle=haze;g.fillRect(0,0,2240,1260);
  const x=1460,y=158;
  const glow=g.createRadialGradient(x,y,66,x,y,330);
  glow.addColorStop(0,'#ffd899ed');glow.addColorStop(1,'#ffb98800');
  g.fillStyle=glow;g.fillRect(0,0,2240,480);
  g.fillStyle=c.sun;g.beginPath();g.arc(x,y,76,0,TAU);g.fill();
  function cloud(u,v,w,tint){
    g.fillStyle=tint;
    for(let j=0;j<3;j++){
      const a=w*(.36+rnd()*.64);
      g.beginPath();g.roundRect(u-a*.5+rnd()*.07*w,v+j*7,a,7,4);g.fill();
    }
  }
  for(let i=0;i<17;i++)cloud(rnd()*2240,15+rnd()*220,115+rnd()*330,'#fffada60');
  cloud(1524,181,300,'#ffe9c9b0');
  // Snehové jazyky na viacfarebných svahoch.
  const summit=1202, top=82;
  const lip=[[summit-66,top+7],[summit-30,top],[summit-8,top+8],
    [summit+19,top+6],[summit+44,top+1],[summit+58,top+5]];
  const ridge=[...lip];
  for(const s of [-1,1]){
    const side=Array.from({length:10},(_,i)=>{
      const u=(i+1)/10;
      return [summit+s*(64+593*u),top+6+370*(1-(1-u)**1.62)+rnd()*6];
    });
    if(s<0)ridge.unshift(...side.reverse());else ridge.push(...side);
  }
  g.save();
  poly(c.peaks[2],...ridge,[1850,520],[540,520]);g.clip();
  const rays=[];
  for(let i=0;i<=36;i++){
    const q=(i-18)/18;
    const a=[summit+q*93,top-5],b=[summit+q*760,470];
    const at=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
    rays.push({a,b,k:at(.18+rnd()*.21+.13*Math.abs(q)),m:at(.39+.26*rnd())});
  }
  for(let i=1;i<rays.length;i++){
    const l=rays[i-1],r=rays[i],lit=i>19;
    poly(lit?'#f09979':'#537e9f',l.a,r.a,r.b,l.b);
    poly(lit?'#d57f76':'#3e5b85',l.k,r.m,l.b);
    poly(lit?'#fff5df':'#ccedec',l.a,r.a,r.k,l.k);
    poly(lit?'#ffd3b0':'#91bdce',l.a,l.k,r.k);
    if(i%3===0)poly(lit?'#ffd8b4':'#99b3ce',l.k,r.k,r.m);
  }
  g.restore();
  for(let i=0;i<7;i++)cloud(790+rnd()*900,201+rnd()*110,120+rnd()*308,'#fff8dd77');
  // Tri pásma lesnatých kopcov a kŕdeľ v diaľke.
  for(let j=0;j<3;j++){
    const p=[[0,540]];
    for(let u=0;u<=2240;u+=8){
      const v=336+j*48-Math.abs(1160-u)*.117+Math.sin(j*4+u*.013)*22+Math.cos(u*.006-j)*20;
      p.push([u,v-rnd()*(j*6+5)]);
    }
    poly(['#a58093','#6b7b92','#325e75'][j],...p,[2240,540]);
  }
  const mist=g.createLinearGradient(0,210,0,422);
  mist.addColorStop(0,'#ffcfb000');mist.addColorStop(1,'#ffdfce');
  g.fillStyle=mist;g.fillRect(0,210,2240,1050);
  for(const [a,b,r] of [[884,108,16],[920,92,12],[955,89,9],[864,134,9],[825,142,7]]){
    poly('#274964',[a-r,b-r*.33],[a-r*.35,b-r*.3],[a,b],[a+r*.38,b-r*.5],
      [a+r,b-r*.58],[a+r*.36,b-r*.29],[a,b+r*.29]);
  }
}

const palette=new Map();
function material(color,flat=false) {
  const key=color+':'+flat;
  if(!palette.has(key)) palette.set(key,flat?new T.MeshBasicMaterial({color}):
    new T.MeshStandardMaterial({color,roughness:.83,flatShading:true}));
  return palette.get(key);
}
const cube=new T.BoxGeometry(1,1,1), globe=new T.SphereGeometry(1,14,10);
// Tieto geometrie používajú viaceré úseky svahu naraz.
const sharedGeometry=new Set([cube,globe]);
function keepGeometry(geometry){
  sharedGeometry.add(geometry);
  return geometry;
}
function node(parent,x=0,y=0,z=0){
  const n=new T.Group();parent.add(n);n.position.set(x,y,z);return n;
}
function shape(parent,geo,col,x,y,z,sx=1,sy=1,sz=1,flat=false){
  const obj=new T.Mesh(geo,material(col,flat));
  obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);parent.add(obj);return obj;
}
function box(parent,col,x,y,z,sx,sy,sz,flat=false){
  return shape(parent,cube,col,x,y,z,sx,sy,sz,flat);
}
function ball(parent,col,x,y,z,sx,sy,sz,flat=false){
  return shape(parent,globe,col,x,y,z,sx,sy,sz,flat);
}
function pipe(parent,col,from,to,r1,r2=r1,sides=10) {
  const a=new T.Vector3(...from), b=new T.Vector3(...to), mid=a.clone().lerp(b,.5);
  const geo=new T.CylinderGeometry(r2,r1,a.distanceTo(b),sides);
  const m=shape(parent,geo,col,mid.x,mid.y,mid.z);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
  return m;
}

// Zoskupenie statických trojuholníkov obmedzí počet volaní WebGL aj v hustom lese.
const terrainPaint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
palette.set('terrain',terrainPaint);
let batchPaint=terrainPaint;
const triangleTint=new T.Color();
class Batch {
  constructor(){this.xyz=[];this.rgb=[]}
  tri(a,b,c,color){
    this.xyz.push(...a,...b,...c);
    const v=color.isColor?color:triangleTint.set(color);
    for(let i=0;i<3;i++) this.rgb.push(v.r,v.g,v.b);
  }
  quad(a,b,c,d,col,other=col){this.tri(a,b,c,col);this.tri(a,c,d,other)}
  mesh(parent,id){
    for(let i=1;i<this.xyz.length;i+=3)this.xyz[i]+=hill(id,-this.xyz[i+1]);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    const obj=new T.Mesh(geo,batchPaint);
    parent.add(obj);return obj;
  }
  oval(x,y,z,a,b,col,lean=0){
    const point=t=>[x+a*Math.cos(t)+lean*Math.sin(t),y,z+b*Math.sin(t)];
    for(let i=0;i<12;i++) this.tri([x,y,z],point(i*TAU/12),point((i+1)*TAU/12),col);
  }
}

function tree(batch,x,y,z,h,c,rng){
  const n=7, base=rng()*TAU;
  const tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
  const trunk=0x342f40;
  batch.quad([x-h*.035,y-.1,z],[x+h*.035,y-.1,z],[x+h*.018,y+h*.52,z],[x-h*.018,y+h*.52,z],trunk);
  for(let j=0;j<4;j++) {
    const r=h*(.225-j*.036),bottom=y+h*(.12+j*.184), top=bottom+h*(.46-j*.03);
    const edges=[], snow=[];
    for(let k=0;k<n;k++){
      const angle=k/n*TAU+base+j, dx=Math.cos(angle)*r, dz=Math.sin(angle)*r;
      const v=rng()*.065*h;
      edges.push([x+dx,bottom+v,z+dz]);
      snow.push([x+dx*.96,bottom+v*.78+h*.063,z+dz*.96]);
    }
    for(let k=0;k<n;k++){
      const m=(k+1)%n, light=.5+.46*Math.cos(k/n*TAU+base+j+2.6);
      batch.tri(edges[k],edges[m],[x,top-h*.085,z],tint(c.tree,0x33768b,light*.4));
      batch.tri(snow[k],snow[m],[x,top,z],tint(c.shade,c.snow,light));
    }
  }
}
function rock(batch,x,z,r,c){
  const edge=[];
  for(let i=0;i<7;i++) edge.push([x+r*Math.cos(i*TAU/7),-.06,z+r*Math.sin(i*TAU/7)*.81]);
  for(let i=0;i<7;i++){
    const a=edge[i],b=edge[(i+1)%7],top=[x+r*.17,r*1.15,z];
    const snow=p=>[mix(p[0],top[0],.28),r*(.3+.16*Math.cos(p[0])),mix(p[2],z,.28)];
    batch.quad(a,b,snow(b),snow(a),i<3?0x405773:0x65738b);
    batch.tri(snow(a),snow(b),top,i<2?c.shade:c.snow);
  }
}
function piste(id,d){
  if(courses[id].path)return courses[id].path(d);
  if(id===3){
    const z=Math.max(0,d-76), fade=clamp(z/90,0,1);
    return fade*fade*(3-2*fade)*(8*Math.sin(.015*z)+4*Math.sin(.025*z));
  }
  return Math.sin(d*.015)*8 + Math.sin(d*.029)*3 + id*5*Math.sin(d*.019);
}

// Statické stavby používajú jeden spoločný Batch so zvyškom úseku.
// Odčítanie profilu terénu zachová vodorovné strechy aj na strmom svahu.
function templeStructure(b,x,d,turn=0){
  const y=hill(3,d),cos=Math.cos(turn),sin=Math.sin(turn);
  const point=(u,h,v)=>{
    const z=-d+cos*v-sin*u;
    return [x+cos*u+sin*v,y+h-hill(3,-z),z];
  };
  function block(u,h,v,w,H,D,front,side=front,cap=front){
    const p=(a,k,l)=>point(u+a*w/2,h+k*H/2,v+l*D/2);
    for(const s of [-1,1]){
      b.quad(p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),front);
      b.quad(p(s,-1,-1),p(s,-1,1),p(s,1,1),p(s,1,-1),side);
    }
    b.quad(p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1),cap);
    b.quad(p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1),side);
  }
  // Vyhnuté okraje striech s dvojitou rímsou a vrstvou čerstvého snehu.
  function roof(h,r){
    const ring=(w,H)=>[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
      .map(([a,k])=>point(a*w*r,h+r*(H+.115*Math.abs(a*k)*w),k*w*r));
    const levels=[ring(.43,.39),ring(.72,.19),ring(1,.08),ring(1,.018),ring(.88,-.08)];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      b.tri(point(0,h+.66*r,0),levels[0][i],levels[0][j],0xfff1de);
      for(let k=0;k<4;k++){
        const col=k===3?0x163446:k===2?0xa73e32:i<4?0xfef1de:0xbaceda;
        b.quad(levels[k][i],levels[k][j],levels[k+1][j],levels[k+1][i],col);
      }
      b.tri(point(0,h-.08*r,0),levels[4][i],levels[4][j],0x29354a);
    }
  }
  return {point,block,roof};
}

function templePagoda(b,x,d,turn){
  const {block,roof}=templeStructure(b,x,d,turn);
  const red=0xc43d2c, ink=0x20354a;
  block(0,.15,0,10,3.8,10,0x405e71,ink,0xe6f4f4);
  for(let i=0;i<4;i++){
    const r=6.7-i*.78, y=2+i*3.7;
    block(0,y+1.5,0,r,3.6,r,red,0x862732);
    block(0,y+1.52,0,r+.12,1.66,r+.12,0xffcb78,0xf39757);
    for(const dir of [-1,1]){
      for(const q of [-1,-.5,0,.5,1]){
        block(q*r*.5,y+1.45,dir*r*.51,.23,3.1,.22,red,ink);
        block(dir*r*.51,y+1.45,q*r*.5,.23,3.1,.22,0x993636,ink);
      }
      block(0,y+2.56,dir*r*.55,r*1.21,.22,.38,ink);
    }
    block(0,y+.34,0,r*1.18,.39,r*1.18,ink);
    roof(y+3.1,r*.84);
  }
  block(0,19.65,0,.22,4,.22,0xf2bc59);
  for(let j=0;j<5;j++)block(0,18.55+j*.49,0,1.27-j*.21,.19,1.27-j*.21,0x233d4a);
}

function templeLantern(b,x,d){
  const {block,roof}=templeStructure(b,x,d,.21);
  block(0,1,0,.2,2.2,.2,0xce402f,0x7d2a35);
  block(0,.23,0,.51,.59,.51,0x25394a);
  block(0,1.98,0,.75,.13,.75,0x153950);
  block(0,2.37,0,.54,.67,.54,0xffdc86,0xf38447);
  for(const a of [-1,1])block(a*.27,2.37,.27,.055,.68,.055,0x512939);
  roof(2.74,.56);
}

function torii(b,d){
  const x=piste(3,d), {point,block}=templeStructure(b,x,d);
  const ink=0x132e40, vermilion=0xe94526, dark=0x90263a;
  for(const a of [-1,1]){
    block(a*14,7,0,1.22,15.2,1.18,vermilion,dark);
    block(a*14,1,0,1.5,2.6,1.58,ink,0x0d1f38);
    block(a*14,2.35,0,1.56,.19,1.61,0xffb147);
    block(a*14,13.83,0,1.65,.31,1.76,ink);
    block(a*14,13.46,0,1.4,.46,1.52,dark);
    b.oval(x+a*14+1,.023,-d+.54,2.5,1.08,0xb7c5d6);
  }
  block(0,11.38,0,33,.8,.82,vermilion,dark);
  block(0,12.58,0,2.53,2.87,.91,vermilion,dark);
  block(0,12.57,.48,1.66,2.15,.22,0xf6be58);
  block(0,12.57,.62,1.42,1.88,.16,ink);
  b.tri(point(-.55,12.23,.72),point(.55,12.23,.72),point(0,13.12,.72),0xfac752);
  for(let i=-9;i<9;i++){
    const p=(j,y,z)=>point(j*2.08,y+.95*(j/9)**6,z);
    for(const [low,high,col] of [[14,14.88,vermilion],[14.88,15.55,ink],[15.55,15.83,0xfff3e8]]){
      b.quad(p(i,low,.97),p(i+1,low,.97),p(i+1,high,.97),p(i,high,.97),col);
    }
    b.quad(p(i,14,.97),p(i+1,14,.97),p(i+1,14,-.97),p(i,14,-.97),dark);
  }
}

// Ružové koruny z nízkopolygónových zhlukov konárov, kvetov a snehu.
function blossom(b,x,d,rng){
  const {point,block}=templeStructure(b,x,d);
  const h=3.3+rng()*2;
  block(0,h*.46,0,.48,h*1.15,.56,0x492c3b,0x332139);
  for(let i=0;i<7;i++){
    const q=i*TAU/6, a=i===6?0:Math.cos(q)*2.1, z=i===6?0:Math.sin(q)*1.76;
    const y=h+(i===6?1.67:rng()*.87), r=1.53+rng()*.94;
    b.quad(point(-.17,h*.49,0),point(.17,h*.49,0),point(a+.12,y,z),point(a-.12,y,z),0x492c3b);
    const edge=(j,w,H)=>point(a+Math.cos(j*TAU/7)*r*w,y+r*H,z+Math.sin(j*TAU/7)*r*w);
    for(let j=0;j<7;j++){
      const A=edge(j,1,-.05),B=edge(j+1,1,-.05);
      const C=edge(j+1,.68,.39),D=edge(j,.68,.39);
      b.tri(A,B,point(a,y-r*.61,z),j<2?0xb54861:0xd75470);
      b.quad(A,B,C,D,j<2?0xf68691:0xff9f9b,0xffb3a5);
      b.tri(C,D,point(a,y+r*.59,z),j%3?0xffece2:0xffcfca);
    }
  }
}

function createSection(parent,id,s) {
  const c=courses[id], rng=randomStream(7531+id*705+s*41), b=new Batch();
  const snow=new T.Color(c.snow), shade=new T.Color(c.shade);
  const tone=f=>snow.clone().lerp(shade,f);
  const W=c.width, center=d=>piste(id,d);
  for(let d=s;d<s+60;d+=3){
    const x=center(d), xx=center(d+3);
    const lane=(a,e,y,f,g=f)=>b.quad([x+a,y,-d],[x+e,y,-d],[xx+e,y,-d-3],[xx+a,y,-d-3],tone(f),tone(g));
    lane(-W,W,0,rng()*.052,rng()*.052);
    for(const dir of [-1,1]){
      const near=W*dir;
      if(c.path){
        const drop=id===6?5:id===8?2.5:0;
        lane(near,near+dir*3,0,.17,.22);
        const point=(u,y,t)=>[center(t)+dir*(W+u),y,-t];
        b.quad(point(3,0,d),point(6,-drop,d),point(6,-drop,d+3),point(3,0,d+3),tone(.75),tone(.58));
        const water=id===8;
        const tint=water?(d%12===0?0x739ab8:0x6792af):id===6?0xfffcf4:tone(.34);
        b.quad(point(6,-drop,d),point(65,-drop,d),point(65,-drop,d+3),point(6,-drop,d+3),tint,water?0x79a3bf:tint);
      }else lane(near,near+dir*22,0,.12+rng()*.09,.16);
      lane(near-dir*.2,near+dir*.2,.011,.44);
      if(d%9===0) lane(near-dir*.59,near-dir*.41,.012,.82);
      if(!c.path){
        const rim=(a,t)=>[center(t)+dir*a,.08*(a-W-3)*(2+Math.sin(t*.09)+Math.cos(t*.17)), -t];
        const p=[x+dir*(W+3),0,-d],q=[xx+dir*(W+3),0,-d-3];
        b.quad(p,q,rim(W+26,d+3),rim(W+26,d),tone(.25+rng()*.6),tone(.18+rng()*.55));
        if(id===3){
          const phase=(d%288+288)%288;
          const pagoda=dir===1?54:195;
          if(phase===pagoda)templePagoda(b,x+dir*22,d,-dir*.31);
          if(Math.abs(phase-pagoda)>13&&Math.abs(phase-114)>6&&d%9===0){
            const tx=x+dir*(W+2+rng()*4);
            b.oval(tx+.74,.018,-d+.87,2.93,1.48,tone(.6),1.11);
            if(d%45===0)blossom(b,tx,d,rng);
            else tree(b,tx,0,-d,3+rng()*4.6,c,rng);
            tree(b,x+dir*(W+11+rng()*7),0,-d,6+rng()*6,c,rng);
          }
          if(d%18===9)templeLantern(b,x+dir*(W+.21),d);
          if(dir===1&&phase===114&&d<c.length)torii(b,d);
        }else if(d%6===0){
          const tx=x+dir*(W+1+rng()*4), h=3+rng()*6;
          b.oval(tx+1.5,.018,-d+.7,h*.34,h*.18,tone(.65),h*.26);
          tree(b,tx,0,-d,h,c,rng);
          tree(b,x+dir*(W+7+rng()*14),0,-d-rng()*3,7+rng()*11,c,rng);
        }
        if(id!==3&&d%24===0){
          const x1=x+near;
          b.quad([x1-.065,0,-d],[x1+.065,0,-d],[x1+.065,1.7,-d],[x1-.065,1.7,-d],0x293f68);
          b.tri([x1,1.72,-d],[x1-dir*.94,1.43,-d],[x1,.98,-d],0xff5033);
        }
      }
      // Jemné stopy po ratraku a starších oblúkoch.
      for(let j=0;j<6;j++){
        const a=dir*(j*1.77+1.6)+Math.sin(d*.06+j)*.58;
        const e=dir*(j*1.77+1.6)+Math.sin((d+3)*.06+j)*.58;
        b.quad([x+a,.008,-d],[x+a+.04,.008,-d],[xx+e+.04,.008,-d-3],[xx+e,.008,-d-3],tone(.2));
      }
    }
    for(let i=0;i<20;i++){
      const u=x+(rng()-.5)*W*2,v=-d-rng()*3;
      b.tri([u,.012,v],[u+.04+rng()*.13,.012,v],[u+.14,.012,v-.1-rng()*.64],tone(rng()*.31));
    }
  }
  if(c.path)trailScenery(b,id,s);
  b.mesh(parent,id);
}

// Osem častí gondoly sa vždy hýbe spolu. Farby uložíme priamo ku
// každému vrcholu a rovnakú geometriu použijeme pre všetky kabíny.
let cabinModel;
function makeCabin(){
  const vertices=[],colors=[],indices=[],v=new T.Vector3(),tint=new T.Color();
  function part(color,x,y,z,w,h,depth){
    const first=vertices.length/3,positions=cube.attributes.position;
    tint.set(color);
    for(let i=0;i<positions.count;i++){
      v.fromBufferAttribute(positions,i);
      vertices.push(x+v.x*w,y+v.y*h,z+v.z*depth);
      colors.push(tint.r,tint.g,tint.b);
    }
    for(const n of cube.index.array)indices.push(first+n);
  }
  part(0x192f44,0,1.8,0,.1,1.9,.12);
  part(0xe73932,0,-.55,0,2.4,.78,1.82);
  part(0x153557,0,.24,0,2.32,1,1.76);
  part(0xff5030,0,.84,0,2.47,.24,1.93);
  for(const x of [-1.12,0,1.12])part(0xff5338,x,.25,0,.11,1,1.81);
  part(0x9ed6fa,0,.46,.9,2.24,.11,.015);
  const geo=keepGeometry(new T.BufferGeometry());
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const paint=new T.MeshStandardMaterial({roughness:.83,flatShading:true,vertexColors:true});
  palette.set('cabin',paint);
  return new T.Mesh(geo,paint);
}

// Lanovka vedie naprieč svahom.
function lift(parent,id,d){
  if(id===3||courses[id].path)return null;
  const liftRoot=node(parent,piste(id,d),hill(id,d),-d);
  liftRoot.rotation.y=.36;
  for(const x of [-18,18]){
    box(liftRoot,0x365079,x,6,0,.43,12,.43);
    box(liftRoot,0x1b3555,x,12,0,.65,.38,3.8);
  }
  const cabins=[];
  for(const side of [-1,1]){
    box(liftRoot,0x243b51,0,12,side*1.5,83,.062,.062);
    for(let i=0;i<3;i++){
      cabinModel??=makeCabin();
      const car=cabinModel.clone();
      liftRoot.add(car);car.position.set(0,9.3,side*1.5);
      cabins.push({car,side,offset:24*i});
    }
  }
  return time=>{for(const {car,side,offset} of cabins) car.position.x=side*((time*2.7+offset)%72-36)};
}
function disposeGroup(root){
  const permanent=new Set(palette.values());
  root.traverse(o=>{
    if(o.geometry&&!sharedGeometry.has(o.geometry))o.geometry.dispose();
    if(o.material && !permanent.has(o.material)){
      o.material.map?.dispose();
      o.material.dispose();
    }
  });
  root.removeFromParent();
}
