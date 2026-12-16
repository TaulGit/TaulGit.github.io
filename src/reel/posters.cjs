const {chromium}=require('playwright');
const {build}=require('esbuild');
const {resolve}=require('node:path');
const {writeFileSync}=require('node:fs');
const source=process.env.SITE_URL||'http://127.0.0.1:8000';
const out=resolve(__dirname,'../../assets/studio');

(async()=>{
  const script=(await build({entryPoints:[resolve(__dirname,'../mail.js')],write:false,bundle:true,globalName:'Mail',format:'iife',minify:true})).outputFiles[0].text;
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:980}});
    await page.route('**/posters',route=>route.fulfill({contentType:'text/html',body:'<style>body{margin:0}main,canvas{width:1440px;height:980px}</style><main><canvas></canvas></main>'}));
    await page.goto(source+'/posters');
    await page.addScriptTag({content:script});
    const mail=await page.evaluate(()=>{
      const canvas=document.createElement('canvas');Mail.paint(canvas);
      const preview=document.createElement('canvas');preview.width=780;preview.height=740;
      preview.getContext('2d').drawImage(canvas,0,0,780,740);
      return preview.toDataURL('image/webp',.92).split(',')[1];
    });
    writeFileSync(resolve(out,'mail.webp'),Buffer.from(mail,'base64'));
    const city=await page.evaluate(async()=>{
      const {postcard}=await import('/assets/sky/scene.js');
      const canvas=document.querySelector('canvas');
      const obj=await postcard(document.querySelector('main'),canvas,[]);
      return new Promise(done=>{obj.update(true,false);requestAnimationFrame(()=>done(canvas.toDataURL('image/webp',.89).split(',')[1]))});
    });
    writeFileSync(resolve(out,'wuhan.webp'),Buffer.from(city,'base64'));
  }finally{await browser.close()}
})()
