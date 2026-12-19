import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const pi = Math.PI, tau = pi * 2, { cos, sin } = Math;
export const vec = (x,y,z) => new T.Vector3(x,y,z);
let seed;
export function reset() { seed = 3361 }
export function rand(a=0,b=1) {
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
  return a + (seed / 4294967296) * (b-a);
}
export const pick = list => list[Math.floor(rand(0,list.length))];
export const group = (parent,x=0,y=0,z=0,ry=0,rx=0,rz=0) => {
  const g = new T.Group();
  g.position.set(x,y,z);
  g.rotation.set(rx,ry,rz,'YXZ');
  parent?.add(g);
  return g;
};
const shapes = new Map();
function cached(id,fn) {
  if (!shapes.has(id)) shapes.set(id,fn());
  return shapes.get(id);
}
export function add(parent,geo,color,x=0,y=0,z=0) {
  const o=new T.Object3D();
  o.position.set(x,y,z);
  o.geometry=geo;
  o.tint=color;
  parent.add(o);
  return o;
}
export function box(p,c,x,y,z,w,h,d,r=0,n=1) {
  if (!r) {
    const o=add(p,cached('box',()=>new T.BoxGeometry()),c,x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  return add(p,cached([w,h,d,r,n].join(),()=>new RoundedBoxGeometry(w,h,d,n,r)),c,x,y,z);
}
export function ball(p,c,x,y,z,w,h=w,d=w,n=10) {
  const o=add(p,cached('sphere'+n,()=>new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.69)))),c,x,y,z);
  o.scale.set(w,h,d);
  return o;
}
export function gem(p,c,x,y,z,w,h=w,d=w,n=0) {
  const o=add(p,cached('d'+n,()=>new T.DodecahedronGeometry(1,n)),c,x,y,z);
  o.scale.set(w,h,d);
  o.rotation.set(rand(-.4,.4),rand(0,tau),rand(-.4,.4));
  return o;
}
export function cyl(p,c,x,y,z,r,h,r2=r,n=12) {
  const o=add(p,cached('c'+[r2/r,n],()=>new T.CylinderGeometry(1,r2/r,1,n)),c,x,y,z);
  o.scale.set(r,h,r);
  return o;
}
export function rod(p,c,a,b,r,s=r,n=8) {
  const A=vec(...a),B=vec(...b),M=A.clone().lerp(B,.5);
  const o=cyl(p,c,M.x,M.y,M.z,s,A.distanceTo(B),r,n);
  o.quaternion.setFromUnitVectors(vec(0,1,0),B.sub(A).normalize());
  return o;
}
export function path(p,c,points,r=.02,n=20,sides=6) {
  return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),n,r,sides),c);
}
export function surface(p,c,n,m,fn) {
  const v=[], i=[];
  for(let j=0;j<=m;j++) for(let k=0;k<=n;k++) {
    v.push(...fn(k/n,j/m));
    const a=j*(n+1)+k;
    if (j<m && k<n) i.push(a,a+1,a+n+1,a+n+1,a+1,a+n+2);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setIndex(i);
  g.computeVertexNormals();
  return add(p,g,c);
}
// Collapse a miniature into one draw call. Bake and browser visit identical vertices.
export function merge(root) {
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(), matrix=new T.Matrix4(), normalMatrix=new T.Matrix3();
  const xyz=vec(),norm=vec(),color=new T.Color(), baked=new T.Color();
  const pos=[], normals=[], colors=[], indices=[],parts={};
  root.traverse(o=>{
    if(!o.geometry) return;
    matrix.multiplyMatrices(inverse,o.matrixWorld);
    normalMatrix.getNormalMatrix(matrix);
    const {position:v,normal:n,color:vc}=o.geometry.attributes, a=pos.length/3;
    if(o.part){
      const range=parts[o.part]??=[a,a];
      range[1]=a+v.count;
    }
    const index=o.geometry.index?.array;
    if(index) for(let k=0;k<index.length;k++) indices.push(index[k]+a);
    else for(let k=0;k<v.count;k++) indices.push(k+a);
    color.set(o.tint);
    for(let i=0;i<v.count;i++) {
      xyz.fromBufferAttribute(v,i).applyMatrix4(matrix);
      norm.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix);
      pos.push(xyz.x,xyz.y,xyz.z);
      normals.push(norm.x,norm.y,norm.z);
      baked.copy(color);
      if(vc) baked.multiply(new T.Color().fromBufferAttribute(vc,i));
      colors.push(baked.r,baked.g,baked.b);
    }
  });
  const geo=new T.BufferGeometry();
  for(const [name,data] of [['position',pos],['normal',normals],['color',colors]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geo.setIndex(indices);
  geo.userData.parts=parts;
  return geo;
}
export function clean() { shapes.clear() }
