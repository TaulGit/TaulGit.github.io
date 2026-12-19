import { CatmullRomCurve3, Color, Float32BufferAttribute } from 'three';
import { pi, tau, cos, sin, vec, group, surface, path, ball } from './shapes.js';

// A palm-sized silver tabby. The white blaze, ears and eyes can all be read
// from the overview. No photograph or baked light is needed for the markings.
const milk=0xfff9ee, grey=0x98a4ba, dark=0x444a61, ink=0x382538;
const sides=[-1,1];
const tag=(node,key)=>node.traverse(child=>{if(child.geometry)child.part=key});

// Vertex paint on a parametrised grid, in the same order as surface().
function tint(mesh,n,m,paint){
  const rgb=new Float32Array((n+1)*(m+1)*3),color=new Color();
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    paint(color,i/n,j/m,j);
    color.toArray(rgb,(j*(n+1)+i)*3);
  }
  mesh.geometry.setAttribute('color',new Float32BufferAttribute(rgb,3));
  return mesh;
}

// A soft square outline, wider just below the eyes. Match the surface
// explicitly for tiny inlaid features, even around the cheek curvature.
const width=.568,height=.411,depth=.444;
function radius(v){return Math.pow(Math.max(0,1-Math.abs(v)**2.24),1/2.24)}
function faceAt(x,y){
  const v=y/height,r=radius(v);
  return depth*Math.sqrt(Math.max(0,r*r-(x/(width*(1-.106*v)))**2));
}
function skull(head){
  const shell=surface(head,0xffffff,76,48,(u,v)=>{
    const angle=(u-.5)*tau,h=sin((v-.5)*pi),r=radius(h);
    return [width*sin(angle)*r*(1-.106*h),height*h,depth*cos(angle)*r];
  });
  shell.part='face';
}

// Closed contours with a succession of bevels. The pinna curves into a
// pink bowl, with a broad, continuous rolled edge around the soft tip.
function cushion(parent,k,outline,cx,cy,sections,n){
  const loop=new CatmullRomCurve3(outline.map(([x,y])=>vec(x,y,0)),true);
  const ring=Array.from({length:n+1},(_,i)=>loop.getPointAt(k===1?i/n:1-i/n));
  const m=sections.length-1;
  const mesh=surface(parent,0xffffff,n,m,(u,v)=>{
    const [scale,z]=sections[Math.round(v*m)],pt=ring[Math.round(u*n)];
    return [k*(cx+scale*(pt.x-cx)),cy+scale*(pt.y-cy),z];
  });
  return tint(mesh,n,m,(c,u,v,i)=>c.set(sections[i][2]));
}
function ear(head,k){
  const outer=0x6d7891;
  const piece=cushion(head,k,[
    [.173,.264],[.261,.144],[.465,.139],[.514,.215],[.493,.442],
    [.467,.539],[.419,.575],[.349,.549],[.238,.434]
  ],.367,.328,[
    [0,-.139,outer],[.68,-.112,outer],[.90,-.064,outer],[.983,-.025,outer],
    [1,.025,outer],[.979,.082,outer],[.895,.127,grey],[.804,.141,grey],
    [.719,.14,grey],[.665,.134,0xe295a0],[.58,.125,0xffadb1],
    [.28,.105,0xffc0bd],[0,.101,0xffc9ba]
  ],56);
  piece.part=k<0?'earL':'earR';
}

function eyes(head){
  const pair=group(head);
  for(const k of sides){
    const cx=k*.211,cy=-.025,rx=.095,ry=.105;
    const dome=(x,y)=>faceAt(x,y)+.009+.048*Math.sqrt(Math.max(0,1-((x-cx)/rx)**2-((y-cy)/ry)**2));
    const iris=surface(pair,0xffffff,52,18,(u,v)=>{
      const r=cos(v*pi/2),x=cx+rx*r*cos(tau*u),y=cy+ry*r*sin(tau*u);
      return [x,y,dome(x,y)];
    });
    const coffee=new Color(0x301e29),amber=new Color(0xf3ad56),honey=new Color(0xffdb83);
    tint(iris,52,18,(c,u,v)=>{
      const r=cos(v*pi/2),y=sin(tau*u)*r;
      const gold=Math.min(1,Math.max(0,(r-.53)*4))*Math.max(0,.19-y);
      c.copy(coffee).lerp(amber,Math.min(.96,gold*gold)).lerp(honey,Math.max(0,-y-.67));
      if(r>.91)c.lerp(coffee,Math.min(1,(r-.91)*17));
    });
    // A softbox and two small reflections. Both eyes share one light source.
    for(const [dx,dy,r] of [[-.029,.04,.025],[.029,.007,.011],[-.018,-.073,.006]]){
      const x=cx+dx,y=cy+dy;
      ball(pair,0xfffff9,x,y,dome(x,y)+.001,r,r,.64*r,14);
    }
  }
  tag(pair,'eyes');
}

function expression(head){
  const muzzle=group(head);
  const nose=cushion(muzzle,1,[
    [0,-.130],[-.039,-.098],[-.032,-.078],[0,-.074],[.032,-.078],[.039,-.098]
  ].reverse(),0,-.098,[
    [0,.412,0xc55267],[.86,.427,0xca5669],[1,.439,0xe77077],
    [.93,.45,0xff878a],[.64,.457,0xff9693],[0,.459,0xff908c]
  ],26);
  nose.position.z=.001;
  ball(muzzle,0xffd4cb,-.014,-.087,.457,.009,.0047,.003,10);
  const mark=(points,thickness,tone=ink)=>{
    const line=points.map(([x,y])=>[x,y,faceAt(x,y)+.005]);
    path(muzzle,tone,line,thickness,15,8);
    for(const p of [line[0],line.at(-1)])ball(muzzle,tone,...p,thickness,thickness,thickness,8);
  };
  mark([[0,-.115],[0,-.132],[0,-.15]],.008);
  for(const k of sides){
    mark([[0,-.147],[.025*k,-.17],[.057*k,-.175],[.084*k,-.158]],.0094);
    // Rounded whiskers, gently tapered at the outer tips.
    for(let i=0;i<2;i++){
      const pts=[[.37,-.146-i*.043,.285],[.49,-.143-i*.071,.310],[.61-i*.021,-.117-i*.107,.309]];
      const line=pts.map(([x,y,z])=>[k*x,y,z]);
      path(muzzle,0x59475a,line,.0078,10,6);
      ball(muzzle,0x59475a,...line.at(-1),.0079,.0079,.0079,7);
    }
  }
  tag(muzzle,'muzzle');
}

// A shallow groove down the centre and a rounded pink tip. In the rest
// pose the entire tongue sits behind the muzzle.
function tongue(head){
  const mesh=surface(head,0xffffff,28,14,(u,v)=>{
    const a=(u-.5)*tau,t=sin((v-.5)*pi),r=Math.sqrt(Math.max(0,1-t*t));
    const x=sin(a)*r,z=cos(a)*r;
    return [x*.042,-.207+t*.066,.444+.017*z-.004*Math.exp(-x*x*60)*Math.max(0,z)-.019*t*t];
  });
  const root=new Color(0xc44469);
  tint(mesh,28,14,(c,u,v)=>c.set(0xff8997).lerp(root,v*v*.84));
  mesh.part='tongue';
}

function paw(g,k){
  const x=-.42+k*.284;
  surface(g,milk,68,26,(u,v)=>{
    const a=(u-.5)*tau,h=sin((v-.5)*pi),r=radius(h),t=sin(a)*r,f=cos(a)*r;
    const toes=Math.exp(-(((Math.abs(t)-.32)/.079)**2))*Math.max(0,f-.30);
    return [x+.165*t-k*.012*f,.147+.119*h-.018*f-.014*toes,.602+.197*f-.035*toes];
  }).part=k<0?'pawL':'pawR';
}

function curledTail(g){
  const tail=group(g);
  const points=[[.60,.267,-.08],[.949,.20,.147],[1.015,.186,.528],[.981,.179,.813],[.938,.034,.995],
    [.908,-.218,1.09],[1.005,-.40,1.143],[1.205,-.419,1.16],[1.306,-.334,1.157]];
  const tube=path(tail,0xffffff,points,.116,108,22);
  const band=new Color(dark),base=new Color(grey);
  // TubeGeometry indexes its 23-vertex rings around the centreline.
  tint(tube,22,108,(c,u,v)=>{
    const f=sin((v+.004*sin(u*tau))*pi*11.7);
    c.copy(base).lerp(band,v>.87?1:Math.min(1,Math.max(0,f*8+.47)));
  });
  ball(tail,dark,...points.at(-1),.116,.116,.116,22);
  tag(tail,'tail');
}

export function cat(parent){
  const g=group(parent,.16,3.819,.72,.24);
  const loaf=group(g);
  ball(loaf,0xffffff,.237,.268,-.045,.782,.443,.473,48);
  tag(loaf,'body');
  const bib=ball(g,milk,-.214,.225,.25,.596,.333,.352,42);
  bib.part='bib';
  for(const k of sides)paw(g,k);
  const head=group(g,-.416,.553,.31,-.081,-.125,.066);
  g.userData.head=head;
  skull(head);
  for(const k of sides)ear(head,k);
  expression(head);
  tongue(head);
  eyes(head);
  curledTail(g);
  return g;
}