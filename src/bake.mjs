import { pack } from './pack.mjs';
// Bake diffuse sky visibility into one byte per vertex. Orthographic depth
// maps approximate the integral over a cosine-weighted hemisphere.
import { makeModel } from './model.js';
import { vec, tau, sin, cos } from './shapes.js';
import { writeFileSync, mkdirSync } from 'node:fs';
const city=process.argv.includes('--city');
const sight=process.argv.find(s=>s.startsWith('--sight='))?.slice(8);
const geometry=sight
 ?(await import('./sights.js')).makeSight(sight,await import('./shapes.js'))
 :(city?(await import('./wuhan.js')).makeCity():makeModel()).geometry;
const {position,normal}=geometry.attributes;
const count=position.count, indices=geometry.index.array;
for(const [key,data] of Object.entries(geometry.attributes)){
  const value=data.array.findIndex(n=>!Number.isFinite(n));
  if(value>=0)throw Error('Invalid '+key+' at vertex '+Math.floor(value/data.itemSize));
}
console.log(count, 'vertices,',indices.length/3,'triangles');
// The tongue retracts and the eyes close. Baking them as occluders
// would leave dark sockets behind when the pupils close.
const {tongue,eyes}=geometry.userData.parts||{};
const eyeStart=tongue?.[0]??0,eyeEnd=eyes?.[1]??0;
const N=768, total=96, density=sight?105:64;
const x=new Float32Array(count), y=x.slice(),z=x.slice(), depth=new Float32Array(N*N);
const visible=x.slice(), weight=x.slice();
const p=vec(), n=vec();
for(let k=0;k<total;k++) {
  const h=1-2*(k+.5)/total,a=k*tau*.61803398875;
  const w=Math.sqrt(1-h*h);
  const f=vec(w*cos(a),h,w*sin(a)),r=vec(sin(a),0,-cos(a)),u=vec().crossVectors(f,r);
  depth.fill(-1e4);
  for(let i=0;i<count;i++) {
    p.fromBufferAttribute(position,i);
    x[i]=p.dot(r)*density+N/2;
    y[i]=p.dot(u)*density+N/2;
    z[i]=p.dot(f);
  }
  for(let i=0;i<indices.length;i+=3) {
    const j=indices[i],l=indices[i+1],m=indices[i+2];
    if(j>=eyeStart&&j<eyeEnd)continue;
    const x1=x[j],y1=y[j], ax=x[l]-x1,ay=y[l]-y1,bx=x[m]-x1,by=y[m]-y1;
    const d=ax*by-ay*bx;
    if(Math.abs(d)<.00001)continue;
    const minX=Math.ceil(Math.min(x1,x[l],x[m])),maxX=Math.max(x1,x[l],x[m]);
    const minY=Math.ceil(Math.min(y1,y[l],y[m])),maxY=Math.max(y1,y[l],y[m]);
    const az=z[l]-z[j],bz=z[m]-z[j];
    for(let v=minY;v<=maxY;v++)for(let t=minX;t<=maxX;t++) {
      const c=((t-x1)*by-(v-y1)*bx)/d,b=((v-y1)*ax-(t-x1)*ay)/d;
      if(c>=0&&b>=0&&c+b<=1) {
        const at=t+v*N;
        depth[at]=Math.max(depth[at],z[j]+az*c+bz*b);
      }
    }
  }
  for(let i=0;i<count;i++) {
    n.fromBufferAttribute(normal,i);
    const light=n.dot(f);
    if(light<.025)continue;
    const hit=depth[Math.round(x[i]+n.dot(r)*1.2)+N*Math.round(y[i]+n.dot(u)*1.2)];
    const delta=hit-z[i];
    weight[i]+=light;
    visible[i]+=light*(delta<.024?1:Math.min(.58,.295*delta));
  }
}
const out=Uint8Array.from(visible,(v,i)=>Math.round(255*v/(weight[i]||1)));
if(sight)mkdirSync('../assets/research/places',{recursive:true});
writeFileSync(sight?'../assets/research/places/'+sight+'.bin':city?'../assets/studio/wuhan.bin':'../assets/sky/light.bin',pack(out));
