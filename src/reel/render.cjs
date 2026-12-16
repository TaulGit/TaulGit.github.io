// Run with Node from the site root, a local static server, Playwright and FFmpeg.
const {chromium}=require('playwright');
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const {mkdtempSync,writeFileSync,existsSync,unlinkSync,rmdirSync}=require('node:fs');
const {resolve,join}=require('node:path');
const work=process.env.REEL_TMP||mkdtempSync(join(require('node:os').tmpdir(),'taul-'));
const origin=process.env.SITE_URL||'http://127.0.0.1:8000';
const ffmpeg=process.env.FFMPEG||'ffmpeg';
const audio=join(work,'score.wav'),test=process.argv.includes('--preview');
if(!test&&!existsSync(audio))execFileSync('python',[join(__dirname,'score.py'),audio]);
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-timer-throttling']});
 let encoder;
 try{
  const p=await b.newPage({viewport:{width:1280,height:900}});
  p.on('pageerror',e=>console.log(e.message.slice(0,155)));
  p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});
  await p.route('**/studio-reel',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><link rel="icon" href="data:,"><body></body></html>'}));
  await p.goto(origin+'/studio-reel');
  await p.evaluate(async()=>{window.clip=await import('/src/reel/cut.js');await clip.ready()});
  const frames=test?[0,25,66,91,110,130,167,206,230,267,315,367,402,465,524,546,555,595,648,700,760,796,848]:Array.from({length:864},(_,i)=>i);
  if(!test){
    encoder=spawn(ffmpeg,['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-i',audio,'-c:v','libx264','-preset','medium','-crf','21','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','aac','-b:a','144k','-movflags','+faststart','-metadata','title=Taul · 云上工作室','-shortest',resolve(__dirname,'../../assets/studio/taul.mp4')],{stdio:['pipe','ignore','inherit']});
  }
  for(const n of frames){
   const bytes=Buffer.from(await p.evaluate(n=>clip.paint(n),n),'base64');
   if(test)writeFileSync(join(work,'reel'+String(n).padStart(3,'0')+'.jpg'),bytes);
   else if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain');
   if(n%120===0)console.log('frame',n);
  }
  if(encoder){const done=once(encoder,'exit');encoder.stdin.end();if((await done)[0])throw Error('FFmpeg error')}
  if(!process.env.REEL_TMP&&!test){unlinkSync(audio);rmdirSync(work)}
  else console.log(work);
 }finally{encoder?.stdin?.end();await b.close()}
})()
