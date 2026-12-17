// Timeline for the 36-second portfolio film. All shots are local site assets.
import {mount,postcard} from '../../assets/sky/scene.js';
const W=1280,H=720,rate=24;
const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
const c=canvas.getContext('2d',{alpha:false});
const file=name=>new URL('../../assets/'+name,import.meta.url).href;
const T='#122749',blue='#1e61ef',white='#fff',gold='#ffdb88';
const {sin,cos,PI}=Math;
const max=t=>Math.min(1,Math.max(t,0)),ease=t=>.5-.5*cos(PI*max(t)),out=t=>1-(1-max(t))**3;
let jobs=[],hero,city,station,t0;
const frames={},videos={};
function frame(w,h){
 const div=document.createElement('div'),canvas=document.createElement('canvas');
 div.style.cssText='position:fixed;inset:0;width:'+w+'px;height:'+h+'px';div.append(canvas);document.body.append(div);
 return [div,canvas];
}
const [stage,island]=frame(1600,900),[map,wuhan]=frame(980,664);
async function picture(key,path){
 const img=new Image();img.src=file(path);await img.decode();frames[key]=img;
}
export async function ready(){
 const font=await new FontFace('Outfit','url('+file('sky/outfit.woff2')+')',{weight:'100 900'}).load();document.fonts.add(font);
 await Promise.all([picture('day','sky/day.webp'),picture('night','sky/night.webp'),picture('desk','doopoo-platform.jpg'),picture('mail','studio/mail.webp')]);
 for(const id of ['plan','note','report','lane','bead','archive','boundary']){
  const v=document.createElement('video');v.src=file('studio/'+id+'.mp4');v.muted=true;v.playsInline=true;
  await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=no});videos[id]=v;
 }
 window.requestAnimationFrame=f=>{jobs.push(f);return jobs.length};
 hero=await mount(stage,island);city=await postcard(map,wuhan,[]);
 hero.state.active=true;city.update(false,false);
 t0=performance.now()+200;
}
function rect(x,y,w,h,color,r=0){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function line(label,x,y,size,color=T,weight=600,align='left'){
 c.textAlign=align;c.fillStyle=color;c.font=weight+' '+size+'px Outfit,"Microsoft YaHei",sans-serif';c.fillText(label,x,y);
}
function fade(a,fn){
 c.save();c.globalAlpha*=max(a);fn();c.restore();
}
function fadeTitle(label,x,y,size,time,color=T,weight=700){
 const done=out(time/.59);c.save();c.beginPath();c.rect(x-12,y-size*1.14,1150,size*1.39);c.clip();
 fade(done,()=>line(label,x,y+size*(1-done)*1.32,size,color,weight));
 c.restore();
}
function handle(n,color=T,right='TAUL    /    2026'){
 line('0'+n+'     /     SELECTED WORK',72,72,20,color,650);
 line(right,1208,72,19,color,650,'right');
}
function bg(a,b){
 const grad=c.createLinearGradient(0,0,1230,720);grad.addColorStop(0,a);grad.addColorStop(1,b);
 rect(0,0,W,H,grad);
}
function photo(img,x,y,w,h,r){
 c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();c.drawImage(img,x,y,w,h);c.restore();
}
async function seek(id,t){
 const v=videos[id];t=Math.min(v.duration-.046,Math.max(.001,t));
 if(Math.abs(v.currentTime-t)>.00001)await new Promise(ok=>{v.onseeked=ok;v.currentTime=t});
 return v;
}
function drawWorld(n){
 const callbacks=jobs;jobs=[];callbacks.forEach(f=>f(t0+(n+1)*1000/rate));
}
const path=['boundary','lane','bead','archive'];
const scenes=[
 [0,'intro'],[4,'trip'],[10,'phone'],[16,'creation'],[20,'boundary'],[24,'lane'],[27.5,'bead'],[30.5,'archive'],[33.5,'end']
];
export async function paint(n){
 const t=n/rate;
 const which=scenes.findLastIndex(([start])=>t>=start);
 const [start,id]=scenes[which],a=t-start;
 const sea=hero.state;
 const isCity=id==='trip',isIsland=id==='intro'||id==='end';
 sea.active=isIsland;sea.frame=16/9;
 if(id==='end')document.documentElement.dataset.theme='dark';
 if(isCity){
  const j=a<.81?-1:a<2.38?0:a<3.79?1:a<5.34?2:-1;
  city.update(true,true);
  if(j!==station){
   station=j;
  }
  city.tilt(2.13*sin(1.11*a-.76),-.6*cos(t*1.7));
 }else city.update(false,false);
 if(isIsland){
  const night=id==='end',z=out(a/2.41);
  sea.yaw=night?-.09+z*.47:-.64+.86*z;
  sea.pitch=night?.29+z*.098:.231+.167*z;
  sea.zoom=night?.92+z*.13:2.44-1.49*z+.029*sin(t*2);
  sea.target.y=night?1.28:2.65-1.4*z;
  sea.x=sin(t*2.34);sea.y=cos(t*2.34)*.6;sea.mood=night?'love':a<1.43?'happy':'';
  drawWorld(n);
  c.drawImage(frames[night?'night':'day'],0,0,W,H);
  const veil=c.createLinearGradient(0,0,990,0);veil.addColorStop(0,night?'#0a1737bb':'#f2fbffdb');veil.addColorStop(1,'#daeeff00');rect(0,0,W,H,veil);
  const width=night?710:755+191*(1-z);
  const center=night?886:633+251*z;
  c.drawImage(island,center-width*8/9,H/2-width/2+18,width*16/9,width);
  const fg=night?white:T;
  if(!night)fadeTitle('Hi, I’m',83,235,51,a-.79,fg,650);
  fadeTitle('Taul.',75,night?374:381,171,a-(night?0:.94),fg,790);
  fadeTitle(night?'谢谢来访。':'廖望的云上工作室',87,451,38,a-(night?.22:1.21),fg,650);
  fadeTitle(night?'github.com/TaulGit':'AI 产品    /    应用研发    /    网页游戏',87,515,24,a-(night?.39:1.37),fg,500);
  fade(max((a-.7)*3),()=>line(night?'SEE YOU NEXT TIME':'PORTFOLIO   /   2026',88,651,20,night?'#badcff':blue,650));
 }else if(isCity){
  drawWorld(n);
  bg('#fff1cb','#ffbb62');const ink='#5b2b11';
  handle(1,ink,'WUHAN    /    武汉');
  c.save();c.shadowColor='#99431a55';c.shadowBlur=29;c.shadowOffsetY=30;
  c.drawImage(wuhan,441+80*(1-out(a*2)),96,858,581);c.restore();
  fadeTitle('RouteAI',67,213,90,a,ink,740);
  fadeTitle('能暂停的旅行规划',72,273,33,a-.16,ink,630);
  ['黄鹤楼','户部巷','昙华林'].forEach((name,i)=>{
   const color=station===i?'#fff':'#6c3a19',fill=station===i?'#783b17':'#fff4d5';
   fade(out((a-.31-i*.12)/.4),()=>{
    rect(73,333+i*72,329,58,fill,28);
    line('0'+(i+1),94,371+i*72,24,color);
    line(name,151,371+i*72,24,color);
    line([90,60,90][i]+' min',376,371+i*72,22,color,540,'right');
   });
  });
  line('离线示例    /    17 个评测场景通过',76,645,21,ink,540);
 }else if(id==='phone'){
  bg('#e3f6ff','#98cfff');handle(2);
  const step=Math.floor(a/2),v=await seek(['plan','note','report'][step],[2.24,11.63,10.01][step]+(a%2)*[2.32,2.44,3.47][step]);
  for(let i=0;i<55;i++){
   const h=24+Math.abs(100*sin(i*4.01+t*4)+78*cos(i*.42-t*3));
   rect(560+i*13,(720-h)*.5,6,h,'#3176ff76',3);
  }
  fadeTitle('出差助手',68,269,79,a);
  fadeTitle('从出发前，一直跟到回来后。',75,334,29,a-.16,T,520);
  const u=(a%2);
  fadeTitle(['语音提计划','随手记进展','汇总出差报告'][step],76,471,45,u,blue,680);
  for(let i=0;i<3;i++){
   rect(78+i*118,517,105,6,'#99bded',3);
   rect(78+i*118,517,i===step?u*52:i<step?105:0,6,blue,3);
  }
  line('海康威视    /    功能演示',76,645,21,T,540);
  const h=640,w=h*552/1152;
  c.save();c.translate(894+105*(1-out(a/.58)),360);
  c.shadowColor='#1f467d69';c.shadowBlur=45;c.shadowOffsetY=20;
  rect(-w/2-9,-h/2-9,w+18,h+18,'#111726',43);
  c.shadowColor='transparent';photo(v,-w/2,-h/2,w,h,34);
  c.restore();
 }else if(id==='creation'){
  bg('#13102a','#24756a');handle(3,white,'AI VIDEO    /    团队项目');
  c.save();c.translate(920+136*(1-out(a/.7)),345);c.rotate(-.043+.012*a);
  const m=1+.06*ease(a/3.8);
  c.scale(m,m);c.shadowColor='#0b102b9e';c.shadowBlur=38;c.shadowOffsetY=31;
  rect(-330,-188,660,376,'#141927',23);
  const img=frames.desk;c.beginPath();c.roundRect(-330,-188,660,376,23);c.clip();
  c.drawImage(img,70,98,img.width-140,img.height-179,-330,-188,660,376);
  c.restore();
  fadeTitle('Doopoo',66,286,101,a,white,750);
  fadeTitle('AI 漫剧创作平台',74,356,39,a-.17,white,650);
  fadeTitle('多模型路由  /  超时重试  /  故障切换',76,460,24,a-.42,'#cbffac',500);
  ['剧本','角色','资产','分镜','时间轴'].forEach((name,i)=>{
    const p=out((a-.42-i*.45)*2);
    fade(p,()=>{rect(76+i*228,581+21*(1-p),210,65,i%2?'#d6ddff':'#dcffb7',12);line(name,101+i*228,623+21*(1-p),24,T,630)});
  });
 }else{
  const i=path.indexOf(id);
  const tt=[a<2.25?4.68+a*1.17:8.11+(a-2.25)*1.65,a<1.8?a*2.15:4.92+(a-1.8)*2.19,a<1.4?a*5.62:8.24+(a-1.4)*2.48,a<1?a:1.52+(a-1)*1.63][i];
  const v=await seek(id,tt);c.drawImage(v,0,0,W,H);
  const veil=c.createLinearGradient(0,388,0,720);veil.addColorStop(0,'#05113200');veil.addColorStop(1,'#071126e6');rect(0,388,W,332,veil);
  fadeTitle(['界线','花灯里','拼豆魔法屋','编号 007'][i],61,611,58,a*1.65,white,700);
  fadeTitle(['半空换色，找到落点。','开一家拉面店，经营一条街。','拼好 52 颗豆子，唤醒史莱姆。','拼回报废单，找出七处线索。'][i],63,664,25,a*1.6-.18,white,500);
  line('04   /   GAMEPLAY     0'+(i+1),1210,660,20,white,650,'right');
 }
 if(which>0&&a<.36){
  const k=out(a/.36);c.fillStyle=which===8?'#131c3a':'#f6faff';
  c.beginPath();c.moveTo(k*1420,0);c.lineTo(W,0);c.lineTo(W,H);c.lineTo(k*1420-140,H);c.closePath();c.fill();
 }
 if(t>35.63)fade((t-35.63)*1.82,()=>rect(0,0,W,H,'#081532'));
 return canvas.toDataURL('image/jpeg',.947).split(',')[1];
}
