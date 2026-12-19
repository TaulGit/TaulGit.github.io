// Bake Tangyuan's diffuse atlas from the owner's front portrait. Supply the
// original locally; the public repo only needs the map, no EXIF or raw photo.
const sharp=require('sharp'),path=require('node:path');
(async()=>{
  const src=await sharp(process.argv[2]).autoOrient().resize(2752,3669).removeAlpha().raw().toBuffer();
  const w=1024,img=Buffer.alloc(w*w*3);
  const clamp=x=>Math.min(1,Math.max(0,x));
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
    const u=i/w*600,v=j/w*600;
    // Fold the outer margin back onto the pinna. This pads the texture
    // across curved rims without sampling the room in the portrait.
    const offset=Math.abs(u-290),limit=222+15*Math.cos((v-80)*.018);
    const ear=v<237&&offset>132;
    const mapped=ear?290+Math.sign(u-290)*(limit-Math.abs(offset-limit)):u;
    const dx=(mapped-300)/.3,dy=(v-330)/.3;
    const x=Math.round(1460+.948683*dx+.316228*dy),y=Math.round(1550-.316228*dx+.948683*dy);
    const r=Math.hypot((u-289)/241,(v-320)/222);
    const pinnae=Math.abs(u-292);
    const hasEar=v>16&&v<248&&pinnae<230+14*Math.sin((v-16)/119*Math.PI)&&pinnae>Math.max(76,229-(v-19)*1.48);
    const eye=Math.hypot((u-(u<300?207:395))/39,(v-328)/36);
    const iris=clamp((1-eye)*6)*clamp((eye-.56)*9);
    for(let c=0;c<3;c++){
      // Neutralise warm indoor light. Keep the asymmetric blaze and tabby lines.
      const val=(r<1||ear&&v>22&&pinnae>226-1.46*(v-22)||hasEar||v>370&&v<530&&pinnae<193)?src[3*(y*2752+x)+c]:100;
      img[3*(j*w+i)+c]=Math.round(255*clamp(Math.pow(val/255,.91)*[1.08,1.16,1.24][c]+iris*[.25,.178,.06][c]));
    }
  }
  await sharp(img,{raw:{width:w,height:w,channels:3}}).webp({quality:89}).toFile(path.join(__dirname,'../../assets/sky/tangyuan.webp'));
  // Remap the recumbent flank from the sleeping portrait. Each guide is
  // source X, top, bottom. The ends are closed by the white bib / dark rump.
  const flank=await sharp(process.argv[3]).autoOrient().resize(2700).removeAlpha().raw().toBuffer();
  const guides=[[257,404,458],[324,355,464],[398,299,470],[430,289,467],[510,304,482],[611,312,469],[697,337,481],[775,377,458],[832,417,436]];
  const strip=Buffer.alloc(w*w*1.5);
  for(let i=0;i<w;i++)for(let j=0;j<w/2;j++){
    const t=i/w*8,k=Math.floor(t),coord=n=>guides[k][n]+(t-k)*(guides[k+1][n]-guides[k][n]);
    const x=coord(0),y=coord(1)+(coord(2)-coord(1))*j*2/w;
    const offset=3*(Math.round(y*3)*2700+Math.round(x*3));
    const light=(flank[offset]*.36+flank[offset+1]*.47+flank[offset+2]*.17);
    for(let c=0;c<3;c++)strip[(j*w+i)*3+c]=Math.min(255,(light*1.31+9)*[1,1.012,1.054][c]);
  }
  await sharp(strip,{raw:{width:w,height:w/2,channels:3}}).webp({quality:86}).toFile(path.join(__dirname,'../../assets/sky/tabby.webp'));
})();