'use strict';

// Každý úsek má vlastný generátor, aby sa kulisy nezmenili pri návrate.
// Statické objekty patria do rovnakej geometrie ako svah. Vlak s koľajami
// kopíruje zákruty, veže, balóny a domy majú vodorovné podlažia.
function trailScenery(b,id,s){
  if(id<4)return;
  const c=courses[id], W=c.width, rng=randomStream(771+id*9893+s*37);
  const sides=[-1,1], snow=0xfffaff, ink=0x20324b, gold=0xffbc41;
  const here=d=>d>=s&&d<s+60;
  const edge=(a,d,m)=>piste(id,d)+a*(W+m);
  function frame(x,d,follow=false){
    const base=follow?0:hill(id,d), offset=follow?x-piste(id,d):0;
    const p=follow?(u,y,z)=>[piste(id,d-z)+offset+u,y,z-d]
                  :(u,y,z)=>[x+u,base+y-hill(id,d-z),z-d];
    function box(u,y,z,w,h,l,front,side=front,cap=front){
      // Na oba rezy stačia dve vzorky výšky alebo stredovej čiary.
      const lo=p(u-w/2,y-h/2,z-l/2), hi=p(u-w/2,y-h/2,z+l/2);
      const right=v=>[v[0]+w,v[1],v[2]], up=v=>[v[0],v[1]+h,v[2]];
      const a=right(lo), f=right(hi), A=up(a), F=up(f), L=up(lo), H=up(hi);
      b.quad(lo,a,A,L,front);
      b.quad(hi,f,F,H,front);
      b.quad(lo,hi,H,L,side);
      b.quad(a,f,F,A,side);
      b.quad(L,A,F,H,cap);
      b.quad(lo,a,f,hi,side);
    }
    // Profil z prstencov [výška, polomer, odtieň pásu, posun, hĺbka].
    function rings(rows,n=8){
      let prev;
      for(const [h,r,color,dx=0,depth=r] of rows){
        const ring=[];
        for(let i=0;i<n;i++)ring.push(p(dx+r*Math.cos(i*TAU/n),h,depth*Math.sin(i*TAU/n)));
        if(prev)for(let i=0;i<n;i++){
          const j=(i+1)%n, tint=Array.isArray(color)?color[i%color.length]:color;
          if(!r)b.tri(prev[i],prev[j],ring[0],tint);
          else b.quad(prev[i],prev[j],ring[j],ring[i],tint);
        }
        prev=ring;
      }
    }
    return {p,box,rings};
  }

  if(id===4){
    const ice=[0x92eef8,0x4abde0,0x2870ab,0x539dcd,0x276d9e,0x2a88bc];
    for(const a of sides){
      for(let d=s;d<s+60;d+=8){
        const h=12+8*Math.sin(.033*d+a)+rng()*13, r=5+rng()*3;
        const {rings}=frame(edge(a,d,9+r),d,true);
        rings([[-2,r],[h*.6,r*1.3,ice],[h,r*.91,ice,a*2],[h+1,r*.8,0xc0f4ff,a*2],[h+2,0,snow,a*2]],6);
        for(let i=0;i<3;i++){
          const z=d+i*2.7, h=2+rng()*(i===1?10:4), w=.45+h*.12;
          const crystal=frame(edge(a,z,1.9+w+rng()*2),z,true);
          crystal.rings([[-.7,w],[h*.76,w*.77,ice,a*h*.16],
            [h,0,[0xffffff,0x99ecff,0xd3fbff],a*h*.21]],6);
        }
      }
    }
    for(const d of [46,306,522,562,852,1128,1188,1248].filter(here)){
      const {p}=frame(piste(id,d),d,true);
      // Spodná hrana mosta aj cencúle zostávajú nad voľným profilom skoku.
      function rib(i){
        const t=i/8, x=t*(W+7), h=20-3.8*t*t+.48*Math.cos(i*2);
        return [p(x,h,2.5),p(x,h+2.9+rng()*1.8,3.8),p(x,h+5.8,2),
                p(x,h+5.3,-3),p(x,h,-2.5)];
      }
      let last=rib(-8);
      for(let i=-7;i<=8;i++){
        const next=rib(i);
        for(let k=0;k<5;k++){
          const j=(k+1)%5;
          b.quad(last[k],next[k],next[j],last[j],
            [0x58c7ec,0xb7f3ff,snow,0x357cb2,0x2c629a][k],
            [0x389ace,0x8be4f3,0xe5faff,0x569fcb,0x3b80af][k]);
        }
        const x=(i-.5)*(W+7)/8, y=(last[0][1]+next[0][1])/2;
        b.tri(p(x-.57,y+.55,2.46),p(x+.57,y+.55,2.46),p(x,y-.8-rng(),2),0x92efff);
        last=next;
      }
      for(const a of sides){
        frame(edge(a,d,7),d,true).rings([[-2,5],[14,4.6,ice],[22,5,ice],[25,0,0xc6faff]],6);
      }
    }
  }

  if(id===5){
    const a=s%240<120?1:-1, red=0xce3034, dark=0x932039, cream=0xffecba;
    for(let d=s;d<s+60;d+=6){
      const {box}=frame(edge(a,d+3,6.8),d+3,true);
      box(0,.1,0,6,.86,6,ink,0x675266,0x806679);
      for(let z=-2;z<3;z+=2)box(0,.585,z,3.5,.1,.33,ink,ink,0x513f55);
      for(const k of sides)box(k*1.15,.66,0,.16,.22,6,ink,ink,0xa89b9c);
      if(d%12===0){
        tree(b,edge(-a,d,4),0,-d,5+rng()*5,c,rng);
        tree(b,edge(-a,d,12),0,-d,9+rng()*7,c,rng);
      }
    }
    if(s%120===0)for(let d=s+22;d<s+60;d+=14){
      const {box}=frame(edge(a,d,6.8),d,true);
      box(0,1.12,0,3.1,.75,12,ink);
      box(0,2.97,0,4,3.25,13.4,red,dark);
      box(0,2.07,0,4.04,.28,13.43,cream);
      box(0,3.44,0,4.05,1.38,13.44,ink);
      for(let i=-2;i<=2;i++)box(0,3.47,2.46*i,4.08,1.15,1.94,ink,cream);
      box(0,4.67,0,4.25,.36,13.59,red,dark,snow);
      box(0,4.95,0,3.9,.26,13.3,snow,0xf7cbcc);
      for(const k of sides){
        box(k*1.28,1.84,6.77,.57,.45,.16,0xffffed);
        box(k*1.42,3.45,6.77,.14,1.42,.14,red);
        for(const z of [-4.6,-3.3,3.3,4.6])box(k*1.38,1.06,z,.5,.75,.9,ink,0x445369);
      }
    }
    else if(s>=0){
      const {box,p}=frame(edge(a,s+30,3.3),s+30,true);
      // Krátke diely kopírujú oblúk. Jedna dlhá hrana by v zákrute
      // preťala kraj zjazdovky, hoci oba jej konce ležia mimo trate.
      for(let z=-15;z<=15;z+=6){
        box(0,.54,z,2.9,1.56,6,ink,0x605468,cream);
        box(0,7.11,z,4.1,.5,6,red,dark,snow);
      }
      for(let i=-2;i<=2;i++){
        box(0,4.1,i*8,.37,6,.45,ink);
        box(0,6.51,i*8,3.7,.3,.38,gold);
      }
      const clock=(i,r)=>p(r*Math.cos(i*TAU/12),5+r*Math.sin(i*TAU/12),16.6);
      for(let i=0;i<12;i++){
        b.tri(clock(i,1.58),clock(i+1,1.58),clock(i,0),cream);
        b.quad(clock(i,1.58),clock(i+1,1.58),clock(i+1,1.78),clock(i,1.78),ink);
      }
      box(0,5.62,16.67,.16,1.28,.1,ink);
      box(.44,5,16.67,1,.16,.1,ink);
    }
    for(const d of [48,350,702,1018,1410].filter(here)){
      const {box,p}=frame(piste(id,d),d,true);
      for(const k of sides){
        box(k*(W+1),8,0,.47,17,.6,ink);
        box(k*8,15.92,0,2.2,3.6,1,ink);
        box(k*8,15.31,.53,1.22,1.22,.13,0x4bfcb5);
        box(k*8,16.82,.53,1.22,1.22,.13,0x523648);
      }
      for(const h of [15.2,16.86])box(0,h,0,2*W+3,.22,.46,ink);
      for(let i=-7;i<7;i++){
        const h=i%2?15.2:16.86, H=32.06-h;
        b.quad(p(i*2,h,0),p(i*2+.28,h,0),p(i*2+2.28,H,0),p(i*2+2,H,0),ink);
      }
    }
  }

  if(id===6){
    for(const a of sides){
      for(let d=s;d<s+60;d+=12){
        const r=6+rng()*10, h=-1-rng()*7;
        frame(edge(a,d,9+r+rng()*11),d).rings([
          [h-10,0],[h-3,r,0xaccfe8],[h,r*.8,0xe0f3ff],[h+3,0,snow]],7);
      }
      for(let d=s;d<s+60;d+=30){
        const {box,p}=frame(edge(a,d,1.3),d,true);
        box(0,2,0,.13,4.7,.14,ink);
        const point=(i,k)=>p(i*a,4-.17*i+k*(.57-i*.06),i*.25);
        for(let i=0;i<5;i++){
          b.quad(point(i,-1),point(i+1,-1),point(i+1,1),point(i,1),i%2?snow:0xff6a24);
        }
      }
    }
    const balloons=[42,254,473,652,823,1040,1152,1308,1472,1550,1600];
    balloons.forEach((d,i)=>{
      if(!here(d))return;
      const a=i%2?-1:1, {rings,box}=frame(edge(a,d,9+rng()*11),d);
      const h=i%3===0?2:6+rng()*9;
      const col=[0xf45239,0x267dc7,0xd73069][i%3];
      const stripe=[col,gold,col,snow], shade=[col,0xf3932b,col,0xffd9a8];
      rings([[h+2.6,1.35],[h+5,3.54,shade],[h+8.64,5.6,stripe],
        [h+11,5.46,stripe],[h+13,4.7,stripe],[h+14.9,2.4,stripe],[h+15.2,0,col]],16);
      box(0,h,0,2,1.5,2,0xbe6944,0x653c42,ink);
      box(0,h+.66,0,2.13,.25,2.13,gold);
      for(const k of sides)for(const j of sides)box(k*.92,h+1.6,j*.92,.096,2.21,.096,ink);
      box(0,h+2.45,0,1.92,.31,1.9,ink);
    });
  }

  if(id===7){
    const basalt=[0x72475a,0x432d4b,0x241d37,0x3c2b45,0x362238,0x654054];
    for(const a of sides){
      for(let d=s;d<s+60;d+=5){
        const h=7+Math.sin(d*.025+a)*6+rng()*16;
        const {rings}=frame(edge(a,d,12+rng()*3),d,true);
        rings([[-2,5],[h*.46,5,basalt],[h*.46+.42,5,0xff5d19],
          [h,4.2,basalt],[h+.51,3.95,0xf9c6be],[h+.77,0,snow]],6);
        const k=1+rng()*3.7;
        frame(edge(a,d,4.6+rng()),d,true).rings([
          [-1,2.3],[k,2.16,basalt],[k+.38,1.91,0x936074],[k+.72,0,0xffc2a8]],6);
      }
      let prev;
      for(let z=s;z<=s+60;z++){
        const x=edge(a,z,1.4+.32*Math.sin(z*.6));
        const row=[0,.29,.56,.98].map(m=>[x+a*m,.085,-z]);
        if(prev){
          b.quad(prev[0],prev[1],row[1],row[0],0xff401e,0xff6921);
          b.quad(prev[1],prev[2],row[2],row[1],0xffdc4d);
          b.quad(prev[2],prev[3],row[3],row[2],0xff6921,0xff401e);
        }
        prev=row;
      }
      for(const d of [36,396,756,1056,1356,1596,1716,1776].filter(here)){
        const {rings,p}=frame(edge(a,d,7),d,true);
        rings([[-1,4],[5,3.6,basalt],[5.6,3.6,0xff5c19],[7,2.6,basalt],[7.2,0,gold]],6);
        for(let i=-3;i<=3;i++){
          const h=(d>1700?28:20)-Math.abs(i)*3+rng()*4;
          const q=(x,y)=>p(x+i*.53+i*(y-7)*.046,y,i*.41);
          b.tri(q(-1,7),q(1,7),q(.5,h),i%2?0xff4924:0xffa01b);
          b.tri(q(-.45,7.3),q(.45,7.3),p(i*.81,h*.72,i*.41+.82),0xffdf55);
          for(let j=0;j<4;j++){
            const t=7+rng()*(h-5);
            b.tri(q(1.6,t),q(1.94,t+.6),q(1.41,t+1.04),j%2?gold:0xff3d17);
          }
        }
      }
    }
  }

  if(id===8){
    const red=0xe03b38, wine=0x9b2b3d;
    const towers=[46,666,1530];
    for(const d of towers.filter(here)){
      const a=d===666?-1:1, {rings,box}=frame(edge(a,d,11),d);
      const white=[snow,0xfff0d7,0xd4d7e8,0x9cb6cf], stripe=[red,red,wine,wine];
      rings([[-28,9],[.1,8,0x495877],[1,6,snow],[1.2,0,snow]]);
      rings([[1,4],[5,3.55,stripe],[9,3.11,white],[13,2.7,stripe],
        [17,2.38,white],[17.4,3.15,ink],[18,3.15,ink],[18.1,2.03,ink],
        [21,2.03,[0xffffd9,0xffdb77]],[21.4,2.75,ink],[23.58,0,stripe]],12);
      for(let i=0;i<8;i++){
        const t=i*TAU/8;
        box(2*Math.cos(t),19.6,2*Math.sin(t),.19,3.21,.19,ink);
      }
      box(0,23.72,0,.19,2,.19,ink);
      for(let i=0;i<4;i++)box(0,3+i*4,3.79-i*.41,1.04,1.9,.45,ink);
    }
    for(const a of sides){
      for(let d=s+12;d<s+60;d+=30){
        if(towers.some(z=>Math.abs(d-z)<17&&a===(z===666?-1:1)))continue;
        const type=(Math.floor(d/30)+(a===1?0:2)+4)%4;
        const {rings,p,box}=frame(edge(a,d,type===2?18:11),d);
        if(type===2){
          rings([[-6,1,0,0,4],[-1,2,ink,0,7],[-.37,2.22,red,0,7.14],[-.35,0,0xd39352]]);
          box(0,4.5,0,.16,10,.16,ink);
          b.tri(p(0,9,0),p(0,.15,0),p(-a*4,.42,3.45),snow);
          b.tri(p(0,7,0),p(0,.12,0),p(a*3,.16,-3.39),gold);
          continue;
        }
        rings([[-25,8],[.08,7,0x455572],[.88,6.6,0xb6d5e1],[1,0,snow]]);
        if(type===3){
          for(let j=-1;j<2;j++)tree(b,edge(a,d,11+j*2.9),.67,-d,7+rng()*5,c,rng);
          continue;
        }
        const wall=type===1?red:0xffa044;
        box(0,2.15,0,6.11,4.25,8,wall,type===1?wine:0xa95332);
        box(0,2.15,4.08,1.72,3,.22,ink);
        box(0,3,0,6.23,1.47,6.6,ink,0xffeea2);
        for(let i=-3;i<=3;i+=2)box(0,3,i,6.32,1.55,.29,snow);
        for(const k of sides){
          b.tri(p(-3.05,4.25,k*4),p(3.05,4.25,k*4),p(0,6.97,k*4),wall);
          b.quad(p(k*3.7,3.9,4.45),p(k*3.7,3.9,-4.45),p(0,7.14,-4.45),p(0,7.14,4.45),k<0?snow:0xc2d8ea);
          box(k*3.02,2.48,4,.23,3.5,.23,snow);
        }
        box(1.78,6.28,1,.92,3,.87,ink);
      }
    }
  }
}
