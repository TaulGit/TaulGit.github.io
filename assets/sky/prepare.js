// Start geometry construction and baked lighting while the first frame paints.
// JS workers receive the occlusion data when it arrives, in parallel with mesh assembly.
export async function prepare(city=false) {
  const url=new URL('assembler.js',import.meta.url);
  const lighting=fetch(new URL(city?'../studio/wuhan.bin':'light.bin',import.meta.url))
    .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
  let worker;
  try{
    worker=new Worker(url,{type:'module',name:'Taul · Geometry'});
    return await new Promise((resolve,reject)=>{
      worker.onmessage=e=>e.data.error?reject():resolve(e.data);
      worker.onerror=reject;
      worker.onmessageerror=reject;
      worker.postMessage({city});
      lighting.then(data=>worker?.postMessage({lighting:data}));
    });
  }catch{
    // Hosts blocking workers can still load the same module in the document.
    const {assemble}=await import(url.href);
    return assemble(city,lighting);
  }finally{
    worker?.terminate();worker=null;
  }
}
