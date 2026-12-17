const {chromium}=require('playwright');
const {build}=require('esbuild');
const {resolve}=require('node:path');
const {mkdirSync,writeFileSync}=require('node:fs');
const folder=resolve(__dirname,'../../assets/research');
(async()=>{
  mkdirSync(folder,{recursive:true});
  const source=(await build({entryPoints:[resolve(__dirname,'research.js')],bundle:true,format:'iife',globalName:'Research',write:false,minify:true})).outputFiles[0].text;
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage();
    await page.addScriptTag({content:source});
    await page.evaluate(()=>{window.renderModel=Research.studio()});
    for(const name of ['library','bento']){
      const frame=await page.evaluate(name=>window.renderModel(name),name);
      writeFileSync(resolve(folder,name+'.webp'),Buffer.from(frame,'base64'));
    }
  }finally{await browser.close()}
})()
