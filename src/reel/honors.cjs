// Only publish flattened extracts. No original photo, metadata, hidden layers
// or reversible blur. Arguments: sticker, talk, diploma, summit, then 3 cats.
const sharp=require('sharp'),path=require('node:path');
const [sticker,talk,cert,summit,...cats]=process.argv.slice(2);
const dest=name=>path.join(__dirname,'../../assets/studio/'+name+'.webp');
async function printPhoto(name,file,w,h,crop,masks) {
  const {data,info}=await sharp(file).autoOrient().removeAlpha().raw().toBuffer({resolveWithObject:true});
  if(info.width!==w||info.height!==h||info.channels!==3)throw Error('Unexpected dimensions: '+name);
  const badges=[];
  for(const [x,y,width,height] of masks){
    // Erase the entire bounding rectangle BEFORE any filtering or resizing.
    for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){
      const p=(j*w+i)*3,band=Math.floor((i+j)/16)%2;
      data[p]=216+band*12;data[p+1]=231+band*8;data[p+2]=253;
    }
    const size=Math.floor(Math.min(width,height)*(height>400?.91:1.54));
    badges.push({input:await sharp(sticker).resize(size,size,{fit:'contain',background:'#0000'}).png().toBuffer(),
      left:Math.round(x+(width-size)/2),top:Math.round(y+(height-size)/2)});
  }
  const [left,top,width,height]=crop;
  const flat=await sharp(data,{raw:{width:w,height:h,channels:3}}).composite(badges).png().toBuffer();
  await sharp(flat).extract({left,top,width,height}).resize({width:1080,withoutEnlargement:true}).webp({quality:88}).toFile(dest(name));
}
(async()=>{
  await printPhoto('competition',talk,1280,720,[72,289,941,431],[[187,448,49,60],[226,497,39,48],[300,489,47,57]]);
  await printPhoto('credential',cert,1279,1706,[10,471,1160,1040],[[608,810,386,537]]);
  // No crowd or badges in this crop.
  await printPhoto('summit',summit,1706,1279,[0,49,1660,505],[[1290,354,244,272]]);
  for(let i=0;i<cats.length;i++){
    const [left,top,width,height]=[[398,858,2280,2350],[495,1002,2450,2470],[201,233,3300,2300]][i];
    await sharp(cats[i]).autoOrient().extract({left,top,width,height}).resize(920).webp({quality:84}).toFile(dest('tangyuan-'+i));
  }
})();