import { makeModel } from './model.js';
import { makeCity } from './wuhan.js';

export async function assemble(city,lighting){
  const {geometry,anchors}=city?makeCity():makeModel();
  const ao=new Uint8Array(await lighting);
  const attr=geometry.attributes.color;
  const legacy=ao.length===attr.count;
  if(legacy||ao.length===Math.ceil(attr.count*5/8)){
    for(let i=0;i<attr.count;i++){
      const bit=i*5,offset=bit>>3;
      const shade=legacy?Math.pow(ao[i]/255,1.6):(((ao[offset]|(ao[offset+1]<<8))>>(bit&7))&31)/31;
      const k=.203+.846*shade;
      attr.setXYZ(i,attr.getX(i)*k,attr.getY(i)*k,attr.getZ(i)*(.106+.894*k));
    }
  }
  const arrays={index:geometry.index.array};
  for(const [key,value] of Object.entries(geometry.attributes))arrays[key]=value.array;
  return {arrays,anchors};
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
