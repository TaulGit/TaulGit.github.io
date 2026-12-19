// Snapshot the same interactive geometry for first paint, no-WebGL, and sharing.
const {chromium}=require('playwright'),sharp=require('sharp'),path=require('node:path');
const origin=process.env.SITE_URL||'http://127.0.0.1:8000';
const out=name=>path.join(__dirname,'../../assets/sky/'+name);
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:1320,height:1320},reducedMotion:'reduce'});
  p.on('pageerror',e=>console.error(e.message.slice(0,120)));
  await p.route('**/sky-export',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0}main,canvas{display:block;width:1320px;height:1320px}</style><main data-freeze="yes"><canvas></canvas></main>'}));
  await p.goto(origin+'/sky-export');
  await p.evaluate(async()=>{const {mount}=await import('/assets/sky/scene.js');window.hero=await mount(document.querySelector('main'),document.querySelector('canvas'))});
  for(const name of ['island','moon']){
   await p.evaluate(name=>{document.documentElement.dataset.theme=name==='moon'?'dark':'light';hero.invalidate()},name);
   await p.waitForLoadState('networkidle');
   await p.waitForTimeout(350);
   const img=await p.screenshot({omitBackground:true});
   const {channels}=await sharp(img).stats();
   if(channels[3]?.max!==255||channels[3].min!==0)throw Error('Missing alpha');
   for(const width of [1320,720])await sharp(img).resize(width).webp({quality:width===1320?88:84}).toFile(out(name+(width===1320?'':'-small')+'.webp'));
  }
  await p.setViewportSize({width:1600,height:840});
  await p.goto(origin,{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#stage.ready');
  await p.addStyleTag({content:'#header,.controls,.spots,.cta,.scroll,.hero-content a,.hero-content button,.tour,.view{display:none!important}.hero{height:840px!important;min-height:840px!important;--cy:49%!important;--size:810px!important}'});
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(800);
  await sharp(await p.locator('.hero').screenshot()).resize(1600,840).jpeg({quality:89,mozjpeg:true}).toFile(out('share.jpg'));
 }finally{await b.close()}
})();