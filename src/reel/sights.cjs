const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {writeFileSync,readFileSync}=require('node:fs');
const base=resolve(__dirname,'../../assets');
const folder=resolve(base,'research/places');
(async()=>{
  // Give the local ES modules an origin without needing a running HTTP server.
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage();
    const origin='http://127.0.0.1/';
    await page.route(origin+'**',r=>{
      const path=new URL(r.request().url()).pathname;
      if(path==='/')return r.fulfill({contentType:'text/html',body:'<canvas></canvas>'});
      if(!['/sky/scene.js','/research/sights.js','/research/places.js','/sky/prepare.js'].includes(path))return r.abort();
      return r.fulfill({contentType:'application/javascript',path:resolve(base,path.slice(1))});
    });
    await page.goto(origin);
    const all=await page.evaluate(async()=>{
      const {diorama}=await import('/sky/scene.js');
      const {makeSight}=await import('/research/sights.js');
      const {places}=await import('/research/places.js');
      const model=document.querySelector('canvas');
      window.draw=diorama(model,makeSight,true);
      draw.resize(1424);
      return places.map(p=>p.key);
    });
    for(const key of (process.argv.length>2?process.argv.slice(2).filter(a=>all.includes(a)):all)){
      const light=readFileSync(resolve(folder,key+'.bin')).toString('base64');
      const pictures=await page.evaluate(({key,light})=>{
        draw.load(key,Uint8Array.from(atob(light),c=>c.charCodeAt(0)));
        draw.draw();
        const frame=document.querySelector('canvas');
        return [664,148].map((n,i)=>{
          const image=document.createElement('canvas');
          image.width=image.height=n;
          const ctx=image.getContext('2d');ctx.imageSmoothingQuality='high';
          ctx.drawImage(frame,0,0,n,n);
          return image.toDataURL('image/webp',i ? .78 : .891).split(',')[1];
        });
      },{key,light});
      pictures.forEach((s,i)=>writeFileSync(resolve(folder,key+(i?'-sm':'')+'.webp'),Buffer.from(s,'base64')));
      console.log(key,Math.round(pictures[0].length*.75/1024)+' kB');
    }
  }finally{await browser.close()}
})()
