import {pi,tau,cos,sin,rand,pick,group,gem,box,cyl,rod,ball,path,surface} from './shapes.js';

const pineColors=[0x147964,0x339557,0x368656,0x23765b], bark=0x8c5735;
export function pine(parent,x,y,z,size) {
  const g=group(parent,x,y,z,rand(0,tau),rand(-.08,.08),rand(-.08,.08));
  g.scale.setScalar(size);
  cyl(g,bark,0,.27,0,.051,.54,.085,7);
  const base=pick(pineColors);
  for (let i=0;i<3;i++) {
    const r=.343-i*.065,h=.42-i*.014;
    const o=cyl(g,[base,0x3a9d59,0x75b94f][i],0,.428+i*.219,0,.019,h,r,9);
    o.rotation.y=i*.36;
    cyl(g,base,0,.433+i*.219-h/2,0,r,.029,r*.92,9).rotation.y=i*.36;
  }
}
export function shrub(p,x,y,z,r) {
  for(let i=0;i<5;i++) {
    const t=i*2.4, a=i===0?0:r*.56;
    const w=rand(.43,.66)*r;
    gem(p,pick([0x8dcc37,0x57b74e,0x3ba356,0xaddf4a,0x6cb93e]),x+a*cos(t),y+(i===0?r*.5:r*.19),z+a*sin(t),w,w*1.12,w,1);
  }
}
function deciduous(p,x,y,z,h) {
  const g=group(p,x,y,z,rand(0,tau));
  g.scale.setScalar(h);
  cyl(g,bark,0,.38,0,.044,.76,.074,7);
  for(let i=0;i<4;i++) {
    const t=i*2.4,dx=.25*cos(t),dz=.23*sin(t),dy=.54+rand(0,.24);
    rod(g,bark,[0,dy-.25,0],[dx,dy,dz],.034,.02);
    gem(g,pick([0x69b72e,0x88bf2f,0x58a73d]),dx,dy,dz,.25,.31,.27,1);
  }
  gem(g,0xa3ce33,0,.86,0,.319,.406,.314,1);
}
function grass(p,x,y,z,s) {
  const g=group(p,x,y,z,rand(0,tau));
  for(let i=-1;i<=1;i++) {
    rod(g,pick([0x529332,0x88b72a,0xe1eb5f]),[0,0,0],[s*.47*i,s*(i?.68:1.0),s*rand(-.3,.3)],s*.143,.003,4);
  }
}
function flower(p,x,y,z,s,col) {
  const h=s*2.95;
  cyl(p,0x51963d,x,y+h/2,z,.011,h,.011,5);
  const g=group(p,x,y+h,z,rand(-1,1),-.91);
  for(let i=0;i<5;i++) ball(g,col,s*cos(i*tau/5),s*sin(i*tau/5),0,s*.74,s*.74,s*.42,5);
  ball(g,0xffaf10,0,0,.011,.77*s,.77*s,.61*s,7);
}
function contour(t) { return 1+sin(3*t-.5)*.047+sin(7*t+.4)*.035+.023*cos(11*t)+.014*cos(19*t) }
const W=4.64,D=3.54;
export function island(g) {
  // Irregular basalt and sandstone ledges grow narrower towards the bottom.
  const rings=[
    [ .107,.954,0xadce48],[.027,.988,0x8bc343],[-.209,1,0x6cb63b],
    [-.318,.984,0x51913d],[-.438,.959,0xbc854a],[-.69,.94,0xdca362],
    [-.771,.938,0xb97448],[-1.193,.878,0xaa7055],[-1.766,.75,0x885548],
    [-2.125,.621,0x70484a],[-2.67,.41,0x563f44],[-3.32,.138,0x50404c],[-3.63,.003,0x504050]
  ];
  surface(g,0xa6d94b,100,17,(u,v)=>{
    const t=u*tau,r=v*.955*contour(t);
    return [r*cos(t)*W,.107,r*sin(t)*D];
  });
  function ring(a,t) {
    const [y,r]=a;
    const off=Math.min(1,-y+.108);
    const radius=r*contour(t)*(1+(.035*sin(t*8+y)+.02*cos(t*13))*off);
    return [radius*W*cos(t), y+off*(.17*cos(t*6)+.07*sin(t*10)),radius*D*sin(t)];
  }
  for(let j=1;j<rings.length;j++)
    surface(g,rings[j][2],100,1,(u,v)=>ring(rings[j-v],-u*tau));
  for(let i=0;i<58;i++) {
    const t=i*tau/58,r=contour(t)*rand(.88,.95);
    const h=rand(.4,1.1),w=rand(.31,.58);
    const x=cos(t)*W*r,z=sin(t)*D*r;
    const o=gem(g,pick([0xb07456,0xc78450,0xe2a261,0xc28754,0xbc7050]),x,-.46-h*.63,z,w,h,w*.865);
    o.rotation.z=-cos(t)*.34;
    o.rotation.x=sin(t)*.26;
    if(i%2===0) {
      const b=gem(g,pick([0x654c50,0x765252,0x835548,0x8b6058,0x815043]),x*.732,-1.84+rand(-.14,.06),z*.75,w*1.54,rand(.61,1.5),w*1.49);
      b.rotation.set(sin(t)*.5,t,-cos(t)*.47);
    }
    if(i%3===0) gem(g,0x665568,x*.469,-2.58,z*.52,w*1.25,rand(.57,1.24),w*1.279);
  }
  for(let i=0;i<90;i++) {
    const t=i*tau/90, r=contour(t)*rand(.938,.993);
    const x=cos(t)*W*r,z=sin(t)*D*r;
    if (z>2.25&&x>.48&&x<2.4) continue;
    gem(g,pick([0xa8ce36,0x80bc30,0x5aa93d,0x78bf3c]),x,-.19,z,rand(.19,.47),rand(.14,.31),rand(.21,.48),1);
    if(i%4!==0)continue;
    const h=rand(.46,1.77);
    for(let j=0;j<10;j++) {
      const f=j/10;
      const k=1.05-f*.107;
      gem(g,pick([0x4dae3a,0x469b43,0x348749,0x80be31]),x*k+rand(-.08,.08),-.19-f*h,z*k+rand(-.09,.09),.154-f*.074,.202-f*.071,.154-f*.064);
    }
  }
  // Meadow and small clusters of wildflowers.
  for (const [x,z,h] of [[-3.11,-1.68,2.38],[-3.81,-.85,1.72],[-2.33,-2.27,1.97],[-1.93,-2.71,1.25],[1.32,-2.917,1.12],[1.86,-2.45,1.89],[3.928,-.89,1.52],[4.19,-.061,1.04],[3.458,1.2,1.16],[-3.28,1.976,.68]]) pine(g,x,.09,z,h);
  deciduous(g,3.46,.107,-.23,1.39);
  deciduous(g,-3.88,.107,.61,1.17);
  for (const [x,z,r] of [[-4.12,.06,.57],[-3.63,1.26,.41],[-2.96,1.66,.45],[-2.82,2.4,.314],[-3.47,-1.39,.5],[-2.5,-1.07,.6],[2.23,-1.76,.51],[4.03,.74,.43],[3.56,1.62,.39],[2.58,2.29,.383],[1.21,-2.62,.29],[.148,-2.61,.49],[-1.23,2.96,.312],[-.75,3.26,.233]]) shrub(g,x,.107,z,r);
  for(let i=0;i<280;i++){
    const t=rand(0,tau),f=rand(.718,.947)*contour(t);
    const x=W*f*cos(t),z=D*f*sin(t);
    if(z>1.03&&x>.41&&x<2.36||x<-.26&&x>-2.54&&z>1&&z<2.53) continue;
    if(i%7===1) gem(g,pick([0xcfc6aa,0x959d92,0xe7d8b5]),x,.137,z,.143,.126,.124);
    else if(i%7===3) flower(g,x,.129,z,rand(.044,.071),pick([0xfff8d2,0xfffefa,0xff6821,0xffc000]));
    else grass(g,x,.115,z,rand(.097,.252));
  }
  // Hillside stream.
  surface(g,0x32c4de,8,20,(u,v)=>{
    const a=1-v;
    return [1.41+.37*sin(a*3.65)+(u-.33)*(1.125+a*.27),.122,1.13+a*2.09];
  }).scale.y=1;
  for(let i=0;i<26;i++) {
    const a=rand(),x=1.41+.37*sin(a*3.65)+.17+(i%2?1:-1)*(.571+a*.14),z=1.13+a*2.07;
    gem(g,pick([0xe7d89d,0x989982,0x888f85,0xffe1a5]),x,.15,z,.161,.11,.168,0);
  }
  for(let i=0;i<12;i++) {
    const a=rand(.21,.976);
    box(g,0xa8f5ec,1.58+.37*sin(a*3.65)+rand(-.46,.46),.14,1.13+a*2.09,rand(.04,.21),.012,.029);
  }
}
export function fence(g,pts) {
  for(let i=0;i<pts.length;i++) {
    const [x,z]=pts[i];
    box(g,0xa96334,x,.4,z,.127,.659,.13,.013);
    box(g,0xffd399,x,.729,z,.139,.046,.14,.015);
    if(i>0) {
      const [a,b]=pts[i-1];
      for(const h of [.32,.57]) rod(g,0xe49954,[a,h,b],[x,h,z],.059,.059,6);
    }
  }
}

export function outcrop(p,x,y,z,size) {
  const g=group(p,x,y,z);
  g.scale.setScalar(size);
  gem(g,0xa77958,0,-.281,0,.96,.676,.89,1);
  gem(g,0x675669,-.06,-.778,0,.703,.68,.59);
  gem(g,0x8ecc46,0,.055,0,1,.412,.9,1);
  pine(g,.089,.331,-.15,1.33);
  pine(g,-.464,.293,.05,.84);
  shrub(g,.41,.299,.192,.39);
  return g;
}
