import { pi,tau,sin,cos,group,box,cyl,ball,path,rod,surface } from './shapes.js';

const bone=0xfff1ce, sand=0xd7bf9b, ivory=0xfff8df, graphite=0x2a3140, slate=0x474a52, coral=0xff5423;

function frame(g,y,profiles) {
  // Swept rounded rectangle, back to front to inset screen.
  for(let j=1;j<profiles.length;j++) {
    const a=profiles[j-1],b=profiles[j];
    surface(g,b[4],48,1,(u,v)=>{
      const [w,h,z,r]=v?b:a;
      const side=Math.min(3,Math.floor(u*4)),t=(u*4-side);
      const angle=(side+Math.min(1,t*1.5))*pi/2;
      let x=((side===0||side===3)?1:-1)*(w/2-r),dy=(side<2?1:-1)*(h/2-r);
      if(t>2/3) {
        if(side%2===0) x*=1-6*(t-2/3);
        else dy*=1-6*(t-2/3);
      }
      return [x+r*cos(angle),y+dy+r*sin(angle),z];
    });
  }
}
export function computer(world) {
  const g=group(world,0,.12,-.49,-.37);
  box(g,slate,0,.09,0,3.48,.19,2.26,.085,2);
  box(g,sand,0,.22,0,3.68,.24,2.39,.1,2);
  box(g,bone,0,.47,0,3.85,.49,2.51,.14,3);
  box(g,graphite,0,.727,0,3.71,.094,2.47,.04);
  box(g,bone,0,2.22,-.14,3.78,2.99,2.25,.28,4);
  box(g,sand,0,2.26,.66,3.86,3.05,.44,.13,3);
  // Front surround and screen lip.
  box(g,graphite,0,2.263,.902,3.93,3.11,.085,.039);
  frame(g,2.27,[
    [3.81,3.04,.92,.29],[3.99,3.2,.99,.33,bone],[4.03,3.24,1.065,.35,bone],
    [4.03,3.24,1.31,.35,bone],[3.99,3.20,1.4,.34,ivory],[3.89,3.10,1.45,.3,bone],
    [3.52,2.72,1.45,.29,bone],[3.45,2.65,1.425,.3,sand],[3.28,2.48,1.29,.32,0xb8a081],
    [3.24,2.44,1.28,.32,slate],[3.1,2.34,1.23,.32,graphite]
  ]);
  box(g,graphite,0,2.27,1.059,3.29,2.47,.39,.194,3);
  // Feet, disk drive, rainbow badge and power.
  box(g,0xad987e,.75,.446,1.252,1.48,.199,.042,.02);
  box(g,graphite,.75,.46,1.279,1.35,.105,.023,.01);
  box(g,sand,1.68,.44,1.257,.223,.2,.052,.014);
  box(g,coral,1.68,.45,1.29,.176,.129,.065,.023);
  box(g,sand,-1.37,.46,1.264,.59,.27,.03,.01);
  for(let i=0;i<4;i++) box(g,[0xee4a21,0xff9933,0xffd657,0x42b497][i],-1.54+i*.11,.46,1.286,.1,.178,.016).rotation.z=-.32;
  for(let i=0;i<5;i++) box(g,slate,-.87+i*.09,.46,1.262,.042,.138,.018).rotation.z=-.22;
  for(const k of [-1,1]) {
    for(let i=0;i<11;i++) {
      box(g,slate,k*1.893,2.96,-.89+i*.119,.012,.496,.054);
      box(g,sand,k*1.902,2.96,-.86+i*.119,.016,.509,.026);
    }
    for(let i=0;i<6;i++) box(g,slate,k*1.893,1.08,-.9+i*.12,.014,.23,.053);
    for(let i=0;i<2;i++) cyl(g,slate,1.887*k,1.04,.24+i*.18,.041,.02).rotation.z=pi/2;
  }
  // Service panel with sockets on the reverse.
  box(g,sand,0,2.12,-1.264,2.81,1.87,.045,.022);
  box(g,bone,0,2.12,-1.293,2.69,1.75,.025);
  for(let i=0;i<17;i++) box(g,slate,-1.12+i*.14,2.59,-1.31,.06,.5,.02);
  box(g,slate,0,1.66,-1.31,2.4,.51,.04);
  for (let i=0;i<4;i++) {
    box(g,graphite,-.9+i*.6,1.65,-1.343,.48,.213,.065);
    box(g,sand,-.9+i*.6,1.67,-1.379,.33,.062,.024);
  }
  for(let i=0;i<3;i++) box(g,slate,0,3.73,-.5+i*.12,1.92,.02,.067);

  const keys=group(g,.05,.14,2.148,.035,.104);
  box(keys,sand,0,0,0,3.16,.19,1.017,.079,2);
  box(keys,ivory,0,.052,0,3.17,.157,1.04,.075,2);
  box(keys,slate,0,.129,0,2.975,.02,.873);
  for (let j=0;j<4;j++) for(let i=0;i<14;i++) {
    if(j===3&&i>3&&i<10) continue;
    const space=j===3&&i===3;
    const color=i===0&&j===0||i===13&&j===2?coral:i===13||i===0||j===0?sand:ivory;
    const x=(i-6.5)*.21+(space?.63:0),z=(j-1.5)*.214;
    box(keys,color,x,.195,z,space?1.44:.187,.126,.184,.03);
    if(!space) box(keys,slate,x-.025,.26,z-.02,.042,.003,.022);
  }
  path(g,slate,[[-1.37,.16,1.18],[-1.69,.07,1.42],[-1.6,.075,1.68],[-1.35,.11,1.75]],.031);
  // Tiny spiral cable to the mouse.
  path(g,graphite,[[1.87,.26,.42],[2.32,.09,.44],[2.37,.072,1.09],[2.03,.08,1.41],[1.98,.11,1.91]],.032);
  box(g,sand,1.99,.114,2.087,.419,.176,.63,.085,2);
  box(g,bone,1.99,.162,2.087,.433,.225,.621,.101,3);
  box(g,slate,1.99,.276,1.989,.021,.008,.232);
  // Adhesive note with a tiny ink heart.
  const note=group(g,1.67,1.31,1.522,0,0,-.193);
  box(note,0xffda49,0,0,0,.605,.594,.024,.01);
  box(note,0xffef9a,0,.264,.021,.373,.123,.012).rotation.z=.05;
  path(note,coral,[[0,-.13,.021],[-.137,.035,.021],[-.088,.104,.021],[0,.05,.021],[.102,.113,.021],[.136,.033,.021],[0,-.13,.021]],.021,26);
  return g;
}

export function cat(parent) {
  const g=group(parent,.16,3.819,.72,.24);
  const apricot=0xff8d2c, ginger=0xcc4b1c, white=0xffedcc;
  ball(g,apricot,.208,.238,-.04,.766,.392,.429,24);
  for(let i=0;i<3;i++) {
    const x=.22+i*.187;
    path(g,ginger,[[x,.321,.331-i*.026],[x+.022,.496-i*.018,.273-i*.009],[x-.032,.607-i*.021,.024]],.038,9);
  }
  ball(g,white,.029,.125,.292,.32,.143,.174,16);
  const head=group(g,-.443,.307,.25,-.081,0,.077);
  for(const k of [-1,1]) {
    const ear=group(head,k*.252,.285,-.037,0,0,-k*.28);
    cyl(ear,apricot,0,.025,0,.028,.358,.198,3).rotation.y=pi;
    cyl(ear,0xf77864,0,.024,.053,.009,.224,.12,3).rotation.y=pi;
  }
  ball(head,apricot,0,0,0,.432,.349,.351,24);
  for(const k of [-1,1]) {
    ball(head,white,.084*k,-.116,.292,.121,.094,.063,14);
    path(head,graphite,[[k*.088,.03,.337],[k*.155,-.015,.326],[k*.246,.032,.293]],.018,9);
    ball(head,0xfa6b38,k*.252,-.058,.277,.061,.033,.02);
    ball(g,white,-.39+k*.279,.075,.532,.147,.111,.209,14);
  }
  ball(head,0x60392b,0,-.072,.359,.048,.034,.031);
  for(let i=-1;i<=1;i++) ball(head,ginger,i*.088,.27,.172,.03,.061,.047);
  // Curled, striped tail.
  path(g,apricot,[[.77,.28,.091],[.996,.184,.432],[.882,.093,.81],[.861,-.123,1.01],[.912,-.328,1.065],[1.119,-.377,1.12]],.105,26,12);
  ball(g,white,1.106,-.374,1.12,.131,.109,.108,14);
  for (const [x,y,z] of [[.86,-.091,.99],[.88,-.236,1.04]]) cyl(g,ginger,x,y,z,.109,.068,.109,14).rotation.x=-.4;
  return g;
}
