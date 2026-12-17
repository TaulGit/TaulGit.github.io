const {chromium}=require('playwright');
const {build}=require('esbuild');
const {resolve}=require('node:path');
const {writeFileSync}=require('node:fs');
const out=resolve(__dirname,'../../assets/studio');
(async()=>{
  const script=(await build({entryPoints:[resolve(__dirname,'collection.js')],write:false,bundle:true,globalName:'Desk',format:'iife',minify:true})).outputFiles[0].text;
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage();
    await page.addScriptTag({content:script});
    await page.evaluate(()=>{window.shoot=Desk.setup()});
    for(const id of ['cup','cap','heart','ai-key','code-key','data-key','art-key']){
      const bytes=await page.evaluate(id=>window.shoot(id),id);
      writeFileSync(resolve(out,id+'.webp'),Buffer.from(bytes,'base64'));
    }
  }finally{await browser.close()}
})();
