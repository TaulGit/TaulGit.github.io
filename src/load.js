import * as T from 'three';
import { makeModel } from './model.js';

// Use the same cached module in a dedicated worker, transferring typed arrays
// directly. Hosts which disallow workers can construct the scene in-page.
async function generate() {
  const data=fetch(new URL('light.bin',import.meta.url)).then(r=>r.arrayBuffer()).catch(()=>null);
  const {geometry,anchors}=makeModel();
  const ao=new Uint8Array(await data);
  const attr=geometry.attributes.color;
  if(ao.length===attr.count) for(let i=0;i<ao.length;i++) {
    const k=.203+.846*Math.pow(ao[i]/255,1.6);
    attr.setXYZ(i,attr.getX(i)*k,attr.getY(i)*k,attr.getZ(i)*(.106+.894*k));
  }
  return {geometry,anchors};
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope) {
  self.onmessage=async()=>{
    try{
      const {geometry,anchors}=await generate();
      const arrays={index:geometry.index.array};
      for(const [key,value] of Object.entries(geometry.attributes))arrays[key]=value.array;
      self.postMessage({arrays,anchors},Object.values(arrays).map(a=>a.buffer));
    }catch{self.postMessage({error:true})}
  };
}
export async function load() {
  let worker;
  try{
    worker=new Worker(import.meta.url,{type:'module',name:'Taul · Geometry'});
    const {arrays,anchors}=await new Promise((resolve,reject)=>{
      worker.onmessage=e=>e.data.error?reject():resolve(e.data);
      worker.onerror=reject;
      worker.postMessage('build');
    });
    const geometry=new T.BufferGeometry();
    geometry.setIndex(new T.BufferAttribute(arrays.index,1));
    for(const key of ['position','color','normal'])geometry.setAttribute(key,new T.BufferAttribute(arrays[key],3));
    for(const [key,value] of Object.entries(anchors))anchors[key]=new T.Matrix4().fromArray(value.elements);
    return {geometry,anchors};
  }catch{
    return generate();
  }finally{worker?.terminate()}
}
