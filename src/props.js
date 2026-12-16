import { pi,tau,cos,sin,group,gem,cyl,rod,box,ball,path,surface,rand,pick } from './shapes.js';
import { fence } from './terrain.js';

const red=0xff4619, white=0xfff6e1, dark=0x303044, blue=0x2582ed, ink=0x15334b, gold=0xffb217;
export function mailbox(parent) {
  const g=group(parent,2.814,.1,1.72,-.59);
  box(g,0x864522,0,.478,0,.176,.958,.17,.027);
  box(g,0xffc079,0,.729,0,.721,.114,1.071,.042);
  box(g,red,0,1,0,.694,.475,1,.047,2);
  cyl(g,red,0,1.19,0,.35,1,.35,24).rotation.x=pi/2;
  cyl(g,0xc62415,0,1.19,.514,.316,.05,.316,24).rotation.x=pi/2;
  box(g,0xc62415,0,1,.514,.63,.354,.057,.024);
  box(g,ink,0,1.226,.543,.473,.102,.049,.019);
  box(g,white,0,1.201,.64,.372,.026,.371,.012).rotation.x=.222;
  box(g,white,0,.943,.549,.216,.067,.05,.017);
  cyl(g,white,.359,1.07,0,.088,.066).rotation.z=pi/2;
  box(g,gold,.398,1.384,0,.041,.727,.073);
  box(g,red,.4,1.718,.123,.05,.218,.317,.02);
  return g;
}
export function handheld(parent) {
  const g=group(parent,-3.06,.941,.752,.52,-.291,-.11);
  box(g,0x204ea2,0,0,-.052,1.136,1.623,.384,.158,3);
  box(g,blue,0,0,.078,1.108,1.601,.303,.141,3);
  box(g,ink,0,.249,.236,.93,.871,.086,.038,2);
  box(g,0x9ce8cb,0,.249,.285,.756,.627,.021,.01);
  // A pocket-sized pixel mountain.
  for(let i=-4;i<=4;i++) {
    const h=.063*(5-Math.abs(i));
    box(g,0x208672,i*.08,-.049+h/2,.303,.083,h,.013);
    if(Math.abs(i)<2) box(g,white,i*.08,-.049+h-.026,.315,.082,.057,.019);
  }
  box(g,0xffe052,-.213,.391,.307,.128,.121,.022);
  for(let i=0;i<2;i++) box(g,dark,-.264,-.359,.249,i?.377:.129,i?.135:.377,.097,.022);
  for(let i=0;i<2;i++) cyl(g,i?red:gold,.17+i*.18,-.428+i*.13,.259,.093,.12,.093,14).rotation.x=pi/2;
  for(let i=0;i<2;i++) box(g,white,-.041+i*.194,-.61,.247,.147,.044,.048,.019).rotation.z=.31;
  return g;
}
export function windmill(parent) {
  const g=group(parent,2.616,.12,-1.754,-.46);
  cyl(g,white,0,2.078,0,.078,4.176,.154,14);
  cyl(g,0xb9bcc3,0,.195,0,.214,.354,.23,14);
  for(let i=0;i<2;i++) cyl(g,red,0,3.15+i*.215,0,.108,.119,.112,14);
  box(g,white,0,4.157,-.137,.42,.429,.947,.188,3);
  box(g,red,0,4.157,-.53,.424,.434,.078,.038);
  for(let i=0;i<3;i++) box(g,ink,.21,4.166,-.421+i*.074,.021,.148,.026);
  return g;
}
export function blades() {
  const root=group();
  for(let i=0;i<3;i++) {
    const g=group(root,0,0,0,0,0,i*tau/3);
    rod(g,white,[0,.09,0],[.01,.45,0],.047,.089);
    const wing=group(g,.046,.354,.015,-.374,0,-.087);
    for(const [s,e,c] of [[0,.87,white],[.87,1.038,red],[1.038,1.111,white],[1.111,1.25,red]]) {
      const piece=cyl(wing,c,0,(s+e)/2,0,.152-.081*e,e-s,.152-.081*s,10);
      piece.scale.z*=.315;
    }
  }
  ball(root,white,0,0,.074,.211,.211,.261,20);
  ball(root,red,0,0,.224,.176,.176,.192,20);
  return root;
}

export function extras(parent) {
  fence(parent,[[-4.13,-.079],[-4.07,-1.01],[-3.47,-1.91],[-2.6,-2.553],[-1.59,-2.962]]);
  fence(parent,[[1.11,-3.027],[2.11,-2.74],[3.025,-2.271],[3.782,-1.562]]);
  fence(parent,[[-2.828,2.498],[-2.076,2.92],[-1.272,3.246]]);
  fence(parent,[[3.32,2.074],[3.91,1.443],[4.204,.667]]);
  // Planked crossing.
  for(let i=0;i<8;i++) {
    const y=.256+.164*sin(i*pi/7);
    box(parent,i%2?0xd77b32:0xf4a253,1.252+i*.188,y,2.29,.176,.081,.727,.021).rotation.z=.344*cos(i*pi/7);
    for(const k of [-1,1]) cyl(parent,ink,1.252+i*.188,y+.044,2.29+k*.269,.021,.016);
  }
  for(const k of [-1,1]) {
    for(const x of [1.21,2.61]) cyl(parent,0x9c572c,x,.387,2.29+k*.34,.068,.572,.072,8);
    path(parent,0xffd586,[[1.21,.586,2.29+k*.34],[1.928,.481,2.29+k*.34],[2.61,.586,2.29+k*.34]],.024);
  }
  // Back of the island, reading camp.
  const tent=group(parent,-.56,.132,-2.318,pi-.21);
  for(const k of [-1,1]) {
    box(tent,0xff921d,k*.434,.551,0,1.502,.064,1.532,.03).rotation.z=-.905*k;
    for(let j=0;j<2;j++)
      rod(tent,0x854626,[k*.935,0,j*1.49-.742],[-k*.114,1.264,j*1.49-.742],.048);
  }
  box(tent,0xe96724,0,.084,0,1.64,.13,1.337);
  box(tent,white,-.465,.219,-.278,.41,.206,.501,.073,2);
  for(let i=0;i<3;i++) {
    const book=group(parent,.61,.211+i*.148,-2.731,i*.35);
    box(book,0xffeec3,0,0,0,.693,.127,.462);
    for(const k of [-1,1]) box(book,[red,blue,gold][i],0,k*.067,0,.743,.026,.505);
    box(book,[red,blue,gold][i],0,0,-.245,.741,.143,.036);
  }
  const pole=group(parent,-2.09,.1,-1.593);
  cyl(pole,0x854626,0,.969,0,.045,1.962);
  path(pole,dark,[[0,1.851,0],[.659,1.52,-.66],[1.868,1.353,-.723],[3.052,1.41,-.39],[4.66,1.931,-.19]],.013);
  // Small inset paving stones and little orange mushrooms.
  for(let i=0;i<6;i++) {
    const step=cyl(parent,pick([0xf9d593,0xdcc59b,0xf1ddb8]),-.512+i*.264,.138,2.668+.16*sin(i),.186,.068,.184,7);
    step.scale.z*=.728;
  }
  for(const [x,z] of [[-3.94,1.46],[-2.48,1.738],[3.056,.14],[.08,3.115],[3.352,1.98],[-3.822,-1.216]]) {
    cyl(parent,white,x,.24,z,.046,.275,.071);
    ball(parent,red,x,.382,z,.164,.131,.163);
    for(let i=0;i<4;i++) ball(parent,white,x+.096*sin(i*1.54),.478,z+.096*cos(i*1.54),.034);
  }
}
export function balloon() {
  const g=group();
  for(let i=0;i<12;i++) surface(g,i%2===0?0xff4617:0xfff6da,7,26,(u,v)=>{
    const a=(i+u)*tau/12, f=v*pi*.91+.295;
    const r=sin(f)*(.92-.219*cos(f))*(1+.05*sin(u*pi));
    return [r*cos(a),-1.24*cos(f),-r*sin(a)];
  });
  cyl(g,0x954027,0,-1.223,0,.213,.144,.167);
  for(let i=0;i<4;i++) rod(g,dark,[sin(i*pi/2)*.222,-1.204,cos(i*pi/2)*.222],[sin(i*pi/2)*.148,-1.681,cos(i*pi/2)*.148],.011);
  box(g,0xca691d,0,-1.814,0,.361,.293,.361,.048);
  box(g,0x8b4d23,0,-1.673,0,.393,.076,.393,.016);
  return g;
}
