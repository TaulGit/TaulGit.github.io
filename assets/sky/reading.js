// Shared motion and media treatment for project and essay pages.
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const permitted=()=>!quiet.matches&&!navigator.connection?.saveData;
const progress=document.createElement('div');
progress.className='read-progress';progress.ariaHidden='true';document.body.append(progress);
function updateProgress(){
 const max=document.documentElement.scrollHeight-innerHeight;
 progress.style.transform='scaleX('+(max>0?Math.min(scrollY/max,1):0)+')';
}
addEventListener('scroll',updateProgress,{passive:true});addEventListener('resize',updateProgress);updateProgress();
function watch(element,cb){
 if(!('IntersectionObserver' in window)){cb(true);return}
 const observer=new IntersectionObserver(([ev])=>cb(ev.isIntersecting,observer));
 observer.observe(element);
}
for(const block of document.querySelectorAll('.work-card,.featured,.case-section,.hero,.answer > h2,.answer > article,.case-study,.index-hero,.case-hero,.case-cover,.case-image,.answer>div')){
 watch(block,(show,observer)=>{if(show){block.classList.add('read-in');observer?.disconnect()}});
}
const media=[];
for(const video of document.querySelectorAll('video[data-preview]')){
 let onScreen=false;
 if(video.dataset.preview==='plan'){
  video.defaultPlaybackRate=2;video.playbackRate=2;
 }
 function refresh(){
  if(permitted()&&!document.hidden&&onScreen){
    if(!video.src)video.src=new URL('../studio/'+video.dataset.preview+'.mp4',import.meta.url);
    video.play().catch(()=>{});
  }else video.pause();
 }
 media.push(refresh);
 watch(video,show=>{onScreen=show;refresh()});
}
for(const el of document.querySelectorAll('.city-card')){
 let onScreen=false,loading=false,city;
 const update=()=>city?.update(!document.hidden&&onScreen,permitted());
 media.push(update);
 watch(el,async show=>{
  onScreen=show;
  if(show&&!loading&&permitted()){
   loading=true;
   try{
    const {postcard}=await import('./scene.js');
    const canvas=el.querySelector('canvas');
    city=await postcard(el,canvas,[]);
    el.classList.add('city-ready');
    canvas.addEventListener('webglcontextlost',()=>el.classList.remove('city-ready'));
    canvas.addEventListener('webglcontextrestored',()=>el.classList.add('city-ready'));
   }catch{/* The matching pre-render remains visible. */}
  }
  update();
 });
 el.addEventListener('pointermove',ev=>{
  if(!city||ev.pointerType!=='mouse'||!permitted())return;
  const r=el.getBoundingClientRect();
  city.tilt(3*((ev.clientX-r.x)/r.width-.5),(ev.clientY-r.y)/r.height-.5);
 });
 el.addEventListener('pointerleave',()=>city?.tilt(0,0));
}
document.addEventListener('visibilitychange',()=>media.forEach(fn=>fn()));
quiet.addEventListener('change',()=>media.forEach(fn=>fn()));
