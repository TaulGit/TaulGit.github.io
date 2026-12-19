import { Color, Float32BufferAttribute } from 'three';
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

// Tangyuan's coat is painted in local coordinates, before the island is batched.
// Local detail for the face is applied in the scene shader.
export function cat(parent) {
  const g=group(parent,.16,3.819,.72,.24);
  const snow=0xfffaf4,silver=0x93969e,pewter=0x70747e,ink=0x333643,black=0x242333;
  function coat(part,paint) {
    // ball() shares its geometry with every other sphere of the same resolution.
    const geo=part.geometry=part.geometry.clone();
    const pos=geo.attributes.position,uv=geo.attributes.uv;
    const rgb=new Float32Array(pos.count*3),tone=new Color();
    // Integrate pigment at the edges of each marking to avoid jagged stripes.
    const shades=new Map(),sample=(x,y,z,u)=>{
      const key=paint(x,y,z,u);
      if(!shades.has(key))shades.set(key,new Color(key));
      return shades.get(key);
    };
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),u=uv?.getX(i);
      if(geo.type==='SphereGeometry'){
        tone.setRGB(0,0,0);
        for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)tone.add(sample(x+a*.028,y+b*.027,z,u));
        tone.multiplyScalar(1/9).toArray(rgb,3*i);
      }else sample(x,y,z,u).toArray(rgb,3*i);
    }
    geo.setAttribute('color',new Float32BufferAttribute(rgb,3));
    return part;
  }
  const torso=coat(ball(g,0xffffff,.206,.273,-.061,.767,.423,.439,92),(x,y,z)=>{
    if(y<-.36+.105*sin(x*7)||x<-.49+.12*y)return snow;
    const r=Math.hypot((x-.38)*1.68,(y-.21)*1.14);
    if(y>.76&&Math.abs(z)<.34+.054*cos(16*x))return ink;
    if(r<.22||r>.41&&r<.68)return ink;
    if(x<.03&&cos(23*x+2.1*y)>.018||x>.68&&sin(x*30-2*y)>.05)return ink;
    return y<.12?silver:pewter;
  });
  const bib=group(g);
  ball(bib,snow,-.286,.224,.229,.525,.338,.311,42);
  // A white bib and two paws folded over the lip of the monitor.
  for(const k of [-1,1]){
    const x=-.391+k*.265;
    // A single continuous forepaw. Three shallow grooves wrap over the toes.
    surface(bib,snow,58,27,(u,v)=>{
      const a=(u-.5)*tau,lat=(v-.5)*pi;
      const t=sin(a)*cos(lat),f=cos(a)*cos(lat),h=sin(lat);
      const pads=Math.exp(-(((Math.abs(t)-.47)/.074)**2))+Math.exp(-((t/.066)**2));
      const seam=pads*Math.max(0,f-.26);
      return [x+.154*t-.027*k*f,.091+.116*h-.018*f-.014*seam,.53+.217*f-.026*seam];
    });
  }
  // Front portrait registered in a 600 unit square. One unit = 1/518 model
  // units. Preserve the different left/right brows and off-centre nose.
  bib.traverse(item=>{item.part='bib'});
  const head=group(g,-.425,.53,.302,-.216,-.051,.15);
  g.userData.head=head;
  const shell=group(head);
  const bell=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
  const relief=(x,y)=>{
    const a=Math.abs(x-.003);
    const r=Math.hypot((a-.182)/.083,(y-.001)/.071);
    const muzzle=Math.abs(x-.018);
    return .055*bell(x-.013,y+.094,.066,.151)      // bridge
      +.065*bell(x-.019,y+.181,.070,.049)           // nose leather
      +.057*bell(muzzle-.078,y+.215,.087,.068)      // whisker pads
      +.053*bell(x-.015,y+.303,.154,.06)            // chin
      +.028*bell(a-.307,y+.028,.123,.138)           // cheekbones
      +.023*bell(a-.207,y-.096,.14,.047)
      +.053*Math.exp(-r*r*1.33)-.012*Math.exp(-((r-1)**2)/.055)
      -.007*bell(muzzle,y+.257,.011,.038);
  };
  function cranium(u,v){
    const a=(u-.5)*tau,h=(v-.5)*pi,level=sin(h);
    const x=-.019+.454*sin(a)*cos(h)*(1-.044*level+.038*Math.cos(5*level));
    const y=.002+.395*level;
    const z=.384*cos(a)*cos(h)+.129*Math.max(0,-level);
    return [x,y,z+relief(x,y)*Math.max(0,Math.min(1,cos(a)*3))];
  }
  const skin=surface(shell,0xffffff,144,92,cranium);
  coat(skin,(x,y,z)=>{
    if(y<-.19||y<.146&&Math.abs(x)<.113-y*.46&&z>0)return snow;
    if(z<.05)return y<-.109?snow:Math.cos(33*x-3*y)>.06?ink:pewter;
    return y<-.126?snow:Math.abs(y+.021)<.034?ink:silver;
  });
  // Hollow, cupped pinnae with thick helices and a second surface at the back.
  for(const k of [-1,1]){
    const pinna=(s,v)=>{
      const width=.172*Math.pow(Math.max(0,1-v),.68)+.006;
      const x=-.015+k*(.252+.189*v+.027*sin(v*pi))+s*width;
      const y=.116+.451*v-.03*s*s*(1-v);
      const z=.103-.006*v+(.082*s*s-.018*Math.cos(s*4.3)-.017)*(1-v)+.035*(1-v)*(1-v);
      return [x,y,z];
    };
    surface(shell,pewter,38,24,(u,v)=>{
      const s=cos(u*tau),p=pinna(s,v);
      p[2]-=Math.max(0,sin(tau*u))*(.066+.114*(1-v))*Math.sqrt(1-v);
      return p;
    });
    // Fine down at the ear rim.
    for(let i=0;i<14;i++){
      const t=.256+.038*i,s=-k*.86;
      const [x,y,z]=pinna(s,t);
      path(head,0xe7dcce,[[x,y,z],[x+.026*k,y+.014,z+.023],[x+.052*k,y+.039-.012*cos(i*7),z+.021]],.0012,4,3);
    }
  }
  // Individually tapered vibrissae. These are real curved surfaces, so they
  // remain readable in profile and in the untextured construction view.
  function whisker(x,y,z,k,l,rise,d){
    surface(head,0xfff6e7,4,11,(s,v)=>{
      const w=.0019*(1-.93*v);
      return [x+k*v*l,y+rise*v-.045*v*v+w*cos(s*tau),z+d*v-.094*v*v+k*w*sin(s*tau)];
    });
  }
  const glints=group(head);
  for(const k of [-1,1]){
    for(let n=0;n<9;n++){
      const f=n/8;
      whisker(.016+k*(.103+.026*sin(n*4)), -.20-.046*f, .372-.016*f,k,.33+.063*cos(n*4.41),.091-.141*f,.068+.041*sin(n*5));
    }
    for(let n=0;n<3;n++)whisker(.198*k,.106+.012*n,.309,k,.14+n*.024,.159-.022*n,.075);
    // Punctate corneal catchlights, above the curved iris.
    const x=k<0?-.18:.184;
    for(const [dx,dy,r] of [[-.016,.029,.0076],[.005,.018,.0036]]){
      const px=x+dx,base=.384*Math.sqrt(1-((px+.021)/.458)**2-((dy-.013)/.407)**2);
      const dot=ball(glints,0xffffff,px,dy,base+relief(px,dy)+.003,r,r,r*.58,9);
      dot.part='glint';
    }
  }
  shell.traverse(item=>{item.part='fur'});
  const tail=coat(path(g,0xffffff,[[.77,.28,.091],[.996,.184,.432],[.882,.093,.81],[.861,-.123,1.01],[.912,-.328,1.065],[1.119,-.377,1.12]],.112,84,20),
    (x,y,z,t)=>t>.879||cos(32*t+sin(21*x+y*15)*.63)>-.22?black:pewter);
  const tip=ball(g,black,1.111,-.375,1.12,.113,.112,.113,18);
  // Overlapping little guard hairs soften the outline of the bib and flanks.
  for(let i=0;i<440;i++){
    const a=2.399963*i, h=Math.asin((i+.5)/220-1),x=sin(a)*cos(h),y=sin(h),z=cos(a)*cos(h);
    if(y<-.46||z<-.18)continue;
    const px=.206+.767*x,py=.273+.423*y,pz=-.061+.439*z;
    const fur=y<-.27||x<-.48?snow:Math.cos(49*a)>0?pewter:ink;
    const len=.017+.014*Math.sin(349*i);
    rod(g,fur,[px,py,pz],[px+.045+len*x,py-.018+len*y,pz+len*z],.00156,.00012,3);
  }
  torso.part='body';
  head.traverse(item=>{if(!item.part)item.part='trim'});
  tail.part='tail';
  tip.part='tail';
  return g;
}
