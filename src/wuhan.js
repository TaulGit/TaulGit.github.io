// A fold-out, three-stop souvenir of the offline Wuhan fixture. Not to scale.
import { reset, rand, pick, group, add, box, ball, gem, cyl, rod, path, surface, merge, clean, vec, pi, tau, sin, cos } from './shapes.js';
import * as T from 'three';

const umber=0x80321b, vermilion=0xe64615, ochre=0xf99b15, gold=0xffca3a, cream=0xfff1c8,
  slate=0x305365, pine=0x16786b, mint=0x42bc88, white=0xfffcde, coral=0xff8461, blue=0x3896e2;
export const footprints=[
 [-2.52,.12,.691],[-2.46,.12,.863],[-2.15,.12,.966],[-1.25,.12,1.07],[-.85,.12,1.47],
 [-.2,.12,1.52],[.44,.12,1.47],[1.13,.12,1.49],[1.63,.12,1.28],[1.74,.12,.83],[2.45,.12,.43],[2.61,.12,-.1]
];
export const pins=[[-2.52,.22,.691],[-.2,.22,1.52],[2.61,.22,-.1]];

function pagoda(g){
  const base=group(g,-2.5,.07,-.9,.32);
  const pillar=(c,y,r,h,sides=8)=>cyl(base,c,0,y,0,r,h,r,sides).rotation.y=pi/8;
  pillar(0xe4b280,.13,1.14,.26);pillar(cream,.236,1.16,.13);
  for(let i=0;i<5;i++) {
    const k=1-i*.085, y=.29+i*.537;
    pillar(umber,y+.01,k*.994,.085);
    pillar(0xffcc6b,y+.062,k*.97,.04);
    pillar(0xe56918,y+.251,k*.756,.38);
    for(let j=0;j<8;j++){
      const side=group(base,0,y,0,j*pi/4);
      for(let a=-1;a<=1;a++){
        const x=a*k*.157;
        box(side,0x713522,x,.226,k*.702,k*.129,.222,.026);
        box(side,0xffc740,x,.253,k*.722,k*.014,.135,.016);
      }
      box(side,gold,0,.367,k*.7,k*.6,.023,.062);
      for(const sign of [-1,1])cyl(side,vermilion,k*.294*sign,.244,k*.705,k*.04,.385);
      for(let a=-2;a<=2;a++)box(side,vermilion,a*k*.142,.13,k*.891,.022,.122,.022);
      box(side,0xbb310e,0,.184,k*.89,k*.755,.036,.046);
      const corner=group(side,0,0,0,pi/8);
      ball(corner,gold,0,.446,k*1.198,.043,.058,.043,6);
      rod(corner,0xffdd75,[0,.395,k*1.198],[0,.32,k*1.198],.008);
      ball(corner,0xf24715,0,.297,k*1.198,.028,.039,.028,6);
    }
    // Tiled octagonal roofs, concave profiles and lifted corner ridges.
    const roof=(t,v,dy=0)=> {
      const u=t*8, l=Math.floor(u), a=Math.abs(u-l-.5)*2;
      const r=k*(1.192-(i===4?1.14:.55)*v);
      const p=(l+.5)*pi/4,q=(l+1.5)*pi/4;
      return [r*(sin(p)*(1-(u-l))+sin(q)*(u-l)),
       y+.398+dy+Math.pow(a,2.5)*.144*(1-v)+(i===4?.62:.203)*v*v,
       r*(cos(p)*(1-(u-l))+cos(q)*(u-l))];
    };
    surface(base,0xd9550a,48,1,(t,v)=>roof(t,0,(v-1)*.068));
    surface(base,i===4?0xff9c08:0xf9a211,48,4,roof);
    for(let j=0;j<8;j++){
      path(base,0xffd44e,[0,.33,.72,1].map(s=>roof(j/8,s,.016)),.023,6,4);
      for(let a=1;a<4;a++)rod(base,0xffbc2a,roof((j+a/4)/8,0,.006),roof((j+a/4)/8,.59,-.022),.012);
    }
    if(!i) {
      box(base,umber,0,.567,.762,.355,.18,.066,.022);
      for(let j=-1;j<=1;j++)box(base,gold,.093*j,.562,.804,.061,.082,.02);
    }
  }
  cyl(base,umber,0,3.568,0,.035,.36,.075);
  for(let j=0;j<3;j++)ball(base,gold,0,3.443+j*.105,0,.12-j*.022,.058,.12-j*.022);
  for(let i=0;i<4;i++)box(base,0xf8e5c9,0,.033+i*.068,1.3-i*.086,.74,.09,.207,.019);
}
function bell(p,x,y,z,scale=1) {
  const g=group(p,x,y,z);g.scale.setScalar(scale);
  cyl(g,umber,0,0,0,.013,.29);
  ball(g,0xf22b0c,0,-.12,0,.112,.134,.112,8);
  cyl(g,gold,0,-.252,0,.048,.038);
  cyl(g,0xff9a0c,0,-.305,0,.02,.093);
}
function street(g){
  const gate=group(g,-.19,.054,1.035,.038);
  for(const s of [-1,1]){
    cyl(gate,vermilion,s*.446,.58,0,.055,1.16);
    box(gate,cream,s*.448,.088,0,.177,.172,.23,.02);
    for(const y of [.2,.74,.98])cyl(gate,gold,s*.446,y,0,.068,.042);
    bell(gate,s*.586,.926,.016,.82);
    box(gate,slate,s*.232,1.229,0,.6,.077,.43,.022).rotation.z=-s*.285;
    box(gate,0x3d8194,s*.514,1.158,0,.386,.08,.438,.017).rotation.z=s*.167;
  }
  box(gate,vermilion,0,.962,0,1.279,.19,.145);
  box(gate,gold,0,1.063,0,1.33,.046,.175);
  box(gate,0x472626,0,1.024,.086,.536,.238,.082,.018);
  for(let j=-1;j<=1;j++)box(gate,0xffd573,j*.137,1.029,.129,.071,.122,.02);
  for(let i=0;i<2;i++) for(const side of [-1,1]){
    const shop=group(g,-.08+side*(.775+i*.042),.062,.361-i*.816,-side*.29);
    box(shop,i?0xffda9a:cream,0,.45,0,.83,.9,.68,.028);
    box(shop,umber,0,.514,.349,.71,.509,.042);
    box(shop,0xffb847,0,.437,.376,.636,.246,.032);
    for(const s of [-1,1])box(shop,vermilion,.34*s,.406,.367,.051,.8,.052);
    box(shop,0xb9542b,0,.284,.426,.794,.093,.21,.015);
    for(let j=-2;j<=2;j++){
      box(shop,j%2===0?i?0xdc4a16:pine:white,.159*j,.718,.486,.16,.07,.328,.01).rotation.x=.216;
      box(shop,j%2===0?i?0xf51e12:pine:cream,.159*j,.63,.632,.156,.127,.033,.016);
    }
    for(const s of [-1,1]){
      const r=box(shop,slate,0,.971,.202*s,1.04,.089,.505,.025);r.rotation.x=s*.484;
      for(let j=-4;j<=4;j++)rod(shop,0x458297,[.112*j,1.09,.017*s],[.112*j,.88,.408*s],.018,.02,6);
    }
    box(shop,0x224c67,0,1.109,0,1.114,.077,.084,.031);
    bell(shop,-side*.364,.885,.501,.724);
  }
}
function villa(g,x,y,z,angle,wall,roof){
  const b=group(g,x,.069,z,angle);
  const w=.96;
  box(b,wall,0,y/2,0,w,y,.9,.044);
  for(const s of [-1,1]){
    box(b,roof,s*.263,y+.206,0,.818,.144,1.075,.033).rotation.z=-s*.705;
    box(b,white,s*.483,y*.47,.421,.089,y,.125);
  }
  const cap=cyl(b,wall,0,y,.024,.522,.835,.522,3);cap.rotation.x=pi*.5;
  box(b,0xdd5b2b,.251,y+.503,-.226,.186,.517,.182);
  box(b,cream,.253,y+.761,-.226,.215,.057,.231);
  for(let i=0;i<2;i++)for(let k=-1;k<=1;k++){
    const x=k*.287,h=y*(.253+.461*i);
    box(b,cream,x,h,.452,.2,.359,.079,.022);
    box(b,0x225878,x,h,.496,.14,.284,.015,.007);
    box(b,white,x,h,.51,.022,.28,.018);
    box(b,white,x,h+.033,.51,.145,.019,.018);
  }
  for(const s of [-1,1])for(let i=-1;i<=1;i++)box(b,0x236a87,s*.481,y*.614,i*.243,.015,.359,.141);
  box(b,white,0,y*.5,.47,1.056,.064,.103);
  ball(b,0x2b5a78,0,y+.129,.451,.092,.092,.02);
}
function arts(g){
  villa(g,2.17,1.096,-1.067,-.48,0xffbc66,0xd94519);
  villa(g,3.673,1.005,-1.3,-.39,0xf99152,0xdd4537);
  const c=group(g,2.945,.06,-.69,-.273);
  box(c,0xc95534,0,.905,0,.741,1.81,.744,.035);
  for(const h of [.146,.997,1.836])box(c,cream,0,h,0,.837,.086,.83,.015);
  for(const s of [-1,1])for(const t of [-1,1])box(c,0xffcd83,s*.342,.93,t*.342,.07,1.821,.072);
  for(let i=0;i<4;i++){
    const face=group(c,0,0,0,i*pi*.5);
    box(face,0x193b57,0,.402,.385,.28,.533,.041,.019);
    ball(face,0x193b57,0,.666,.384,.141,.14,.02);
    const plate=cyl(face,cream,0,1.415,.382,.248,.052,.248,20);plate.rotation.x=pi*.5;
    rod(face,umber,[0,1.41,.419],[0,1.595,.419],.02);
    rod(face,umber,[0,1.41,.419],[.096,1.383,.419],.025);
  }
  cyl(c,pine,0,2.239,0,.037,.8,.68,4).rotation.y=pi*.25;
  cyl(c,gold,0,2.687,0,.024,.299);
  ball(c,gold,0,2.647,0,.064);
  box(c,coral,.151,2.779,0,.287,.135,.025,.01);
}
function blossom(g,x,z,h,pink=false){
  const tree=group(g,x,.04,z);
  tree.scale.setScalar(h);
  cyl(tree,0x72371f,0,.366,0,.045,.72,.076,7);
  const a=pink?[0xff809d,0xffb9be,0xfc91aa,0xffb6a5,0xffd3b3]:[0x268647,0x90bf24,0x82b536,0x6bae25,0xaad63e];
  for(let i=0;i<5;i++) {
    const x=.254*cos(i*2.4),z=.187*sin(i*2.4);
    const pt=[x,.493+i*.094,z];
    rod(tree,umber,[0,.271,0],pt,.035,.018,5);
    gem(tree,a[i],...pt,.31,.274,.302);
  }
}
function landmass(g) {
  // A little double-layered river atlas, with a folded paper rim.
  box(g,0x25728e,0,-.49,0,9.08,.325,5.38,.154,2);
  box(g,0xf4bd65,0,-.389,0,9.136,.078,5.424,.038);
  box(g,0x26bfcf,0,-.245,0,9.094,.274,5.378,.124,2);
  box(g,0x75e6de,0,-.146,-.469,8.834,.114,4.25,.044,2);
  box(g,0xe5a461,0,-.048,-.52,8.588,.171,4.259,.077,2);
  box(g,0xffe8a9,0,.008,-.52,8.588,.118,4.259,.058);
  box(g,0xa3d23d,0,.052,-1.121,8.433,.089,2.892,.044);
  for(let i=0;i<6;i++){
    const x=-3.71+i*1.41;
    box(g,0xfcd686,x,.061,1.193,1.396,.024,.674);
    box(g,0xffeaa2,x,.078,1.193,1.36,.015,.607);
    for(let j=0;j<4;j++)box(g,0xf99e3e,x+(j-1.5)*.332,.008,1.602,.308,.213,.06,.013);
  }
  for(let i=0;i<18;i++){
    const x=-4.112+i*.48;
    cyl(g,umber,x,.09,1.651,.042,.437,.045,7);
    cyl(g,cream,x,.323,1.651,.048,.052);
    if(i&&Math.abs(x)>.75)path(g,umber,[[x-.48,.239,1.651],[x-.24,.167,1.651],[x,.239,1.651]],.012,5,4);
  }
  for(let i=0;i<49;i++){
    const x=rand(-4.35,4.35);
    const z=rand(1.715,2.5);
    box(g,pick([0x67f4f8,0xe4ffff,0x6ae3e1]),x,-.103,z,rand(.052,.254),.009,rand(.019,.038));
  }
  for(let i=0;i<13;i++) {
    const x=i*.639-3.81,z=rand(-2.28,-2.04);
    const h=rand(.55,1.17);
    gem(g,0x198e75,x,.122,z,.575,h*.63,.312);
    blossom(g,x,z,h,i%3===1);
  }
  for(const [x,z,h,pink] of [
    [-3.82,-1.31,1.05],[-3.77,-.47,.99,1],[-3.89,.366,.638],
    [-1.414,-1.04,1.247,1],[-1.439,.316,.76],[-1.603,.574,.441,1],
    [.38,-1.451,1.452,1],[1.363,-1.24,1],[1.31,.336,1.067,1],
    [2.096,.171,.569],[3.873,-.361,.988,1],[3.52,.224,.773],[3.998,.61,.636,1]
  ])blossom(g,x,z,h,pink);
  for(let i=0;i<115;i++){
    const x=rand(-4.123,4.123),z=rand(-2.339,.49);
    if(Math.abs(x)<1.18||Math.abs(x-2.593)<.58||Math.abs(x+2.5)<.775) continue;
    const w=rand(.073,.24);
    gem(g,pick([pine,mint,0x85c138,0xaac626]),x,.126,z,w,w*1.11,w);
    if(i%3===1) ball(g,cream,x,.099+w,z,w*.288);
  }
  // A single thread ties the three landmarks together, including the bends.
  path(g,white,footprints,.101,64,8);
  const spline=new T.CatmullRomCurve3(footprints.map(p=>vec(...p)));
  for(let i=0;i<30;i++){
    const pt=t=>spline.getPointAt(t).add(vec(0,.093,0)).toArray();
    rod(g,vermilion,pt(i/30),pt((i+.559)/30),.039);
  }
  for(let i of [0,5,11]){
    const [x,,z]=footprints[i];
    cyl(g,white,x,.188,z,.247,.081,.247,24);
    cyl(g,vermilion,x,.244,z,.179,.057,.179,24);
    cyl(g,gold,x,.276,z,.076,.032);
  }
}
export function boat(){
  const g=group();
  box(g,0x126489,0,.025,0,1.19,.171,.421,.081,2);
  box(g,white,0,.137,0,1.231,.172,.461,.084);
  box(g,vermilion,0,.092,0,1.246,.053,.474,.018);
  box(g,white,0,.32,0,.847,.23,.371,.044);
  for(let j=-2;j<=2;j++)for(const s of [-1,1])box(g,blue,j*.157,.335,s*.18,.122,.12,.024,.011);
  box(g,0xf97728,0,.442,0,.892,.064,.425,.024);
  cyl(g,umber,-.147,.537,0,.077,.174);
  cyl(g,gold,-.147,.59,0,.081,.057);
  rod(g,white,[.277,.43,0],[.277,.817,0],.012);
  box(g,coral,.183,.763,0,.191,.11,.028,.012);
  for(let i=0;i<3;i++)for(let s of [-1,1])ball(g,white,-.482-i*.18,0,s*(.19+.064*i),.144,.037,.058,6);
  return merge(g);
}
export function traveller(){
  const g=group();
  const legs=0x30527c;
  for(let s of [-1,1]){
    cyl(g,legs,.071*s,.087,s*.042,.05,.147);
    ball(g,white,.079*s,.026,s*.04+.032,.061,.047,.092,6);
    ball(g,ochre,.134*s,.239,0,.046,.091,.052,6);
  }
  ball(g,gold,0,.225,0,.137,.154,.124);
  box(g,0xf44f29,0,.256,-.125,.219,.235,.145,.055);
  ball(g,0xffc292,0,.445,0,.16,.167,.163);
  for(let s of [-1,1])ball(g,umber,s*.054,.443,.148,.012,.02,.011,6);
  ball(g,0x3277c3,0,.557,0,.169,.124,.166);
  ball(g,blue,0,.534,.121,.159,.018,.138);
  return merge(g);
}
export function makeCity(){
  reset();
  const g=group();
  landmass(g);
  pagoda(g); street(g); arts(g);
  const geometry=merge(g); clean();
  return {geometry,anchors:{}};
}
