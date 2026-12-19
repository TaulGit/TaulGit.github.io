import { shade } from './occlusion.js';
import { makeModel } from './model.js';
import { makeCity } from './wuhan.js';

export async function assemble(city,lighting){
  const {geometry,anchors}=city?makeCity():makeModel();
  const ao=new Uint8Array(await lighting);
  shade(geometry,ao);
  const arrays={index:geometry.index.array};
  for(const [key,value] of Object.entries(geometry.attributes))arrays[key]=value.array;
  return {arrays,anchors,parts:geometry.userData.parts};
}

if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope) {
  let finishLighting;
  self.onmessage=async({data})=>{
    if('lighting' in data){finishLighting(data.lighting);return}
    try{
      const result=await assemble(data.city,new Promise(resolve=>{finishLighting=resolve}));
      self.postMessage(result,Object.values(result.arrays).map(a=>a.buffer));
    }catch{self.postMessage({error:true})}
  };
}
