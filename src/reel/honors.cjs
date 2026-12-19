// Use the three owner-approved photographs in order. The second input is
// the new public copy of the certificate, never the full private original.
// Preserve the framing and the pixels supplied by the owner. WebP strips EXIF.
const sharp=require('sharp'),path=require('node:path');
const [talk,cert,summit,...cats]=process.argv.slice(2);
const dest=name=>path.join(__dirname,'../../assets/studio/'+name+'.webp');
async function webPhoto(name,file,width,height){
  const image=sharp(file);
  const info=await image.metadata();
  if(info.width!==width||info.height!==height)
    throw Error('Check the approved source file for '+name);
  await image.autoOrient().webp({quality:89,effort:5}).toFile(dest(name));
}
(async()=>{
  if(!talk||!cert||!summit||(cats.length!==0&&cats.length!==3))
    throw Error('Provide the presentation, public certificate and summit images, optionally followed by all three cat photos.');
  await webPhoto('competition',talk,1280,720);
  await webPhoto('credential',cert,1576,2100);
  await webPhoto('summit',summit,1706,1279);
  for(let i=0;i<cats.length;i++){
    const [left,top,width,height]=[[398,858,2280,2350],[495,1002,2450,2470],[201,233,3300,2300]][i];
    await sharp(cats[i]).autoOrient().extract({left,top,width,height}).resize(920).webp({quality:84}).toFile(dest('tangyuan-'+i));
  }
})();