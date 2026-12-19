import { prepare } from './prepare.js?v=ty3';
import { showOverlay } from './overlays.js';
const revision=new URL(import.meta.url).search;
const $=(q,el=document)=>el.querySelector(q);
const all=(q,el=document)=>Array.from(el.querySelectorAll(q));
const root=document.documentElement, body=document.body;
const header=$('#header'), menu=$('#menu'), stage=$('#stage'), canvas=$('#world');
const canvasLabel=canvas.getAttribute('aria-label');
const dialog=$('#letter'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
const icon=name=>`<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const save=(key,value)=>{try{localStorage.setItem('liao-wang-'+key,value)}catch{}};
const load=key=>{try{return localStorage.getItem('liao-wang-'+key)}catch{return null}};
function label(el,name) {
  el.setAttribute('aria-label',name);
  el.title=name;
}
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function tick(){ $('#clock').textContent=clock.format(new Date()) }
tick(); setInterval(tick,1000);
function worldReady(){return stage.classList.contains('ready')}
function paintTheme() {
  const night=root.dataset.theme==='dark';
  for(const el of [$('#theme'),$('#light')]) label(el,night?'切换至白天':'切换至夜晚');
  if(night)body.classList.add('has-night');
  if(!worldReady()&&!root.classList.contains('off-island')){
    const base=night?'assets/sky/moon':'assets/sky/island';
    $('.poster source').srcset=base+'-small.webp'+revision;
    $('.poster img').src=base+'.webp'+revision;
  }
  $('meta[name=theme-color]').content=night?'#101d42':'#addaff';
}
paintTheme();
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
function syncTheme(){
  const next=load('theme')||(systemTheme.matches?'dark':'light');
  if(root.dataset.theme!==next){root.dataset.theme=next;paintTheme()}
}
systemTheme.addEventListener('change',syncTheme);
window.addEventListener('storage',syncTheme);
window.addEventListener('pageshow',syncTheme);
for(const button of [$('#theme'),$('#light')]) button.onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  save('theme',root.dataset.theme);paintTheme();
  chime(root.dataset.theme==='dark'?392:659);
};
function toggleMenu(open) {
  header.classList.toggle('open',open);
  $('#hamburger').setAttribute('aria-expanded',open);
  label($('#hamburger'),open?'收起导航':'打开导航');
}
$('#hamburger').setAttribute('aria-controls','menu');
toggleMenu(false);
$('#hamburger').onclick=()=>toggleMenu(!header.classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.target.closest('#hamburger'))toggleMenu(false);
});
header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))toggleMenu(false)});
// Resolve skipped sections before the browser computes an in-page destination.
// Otherwise the first jump can use placeholder heights that change en route.
function measureSections(){
  root.classList.remove('opening');
  root.classList.add('restore-position');
}
document.addEventListener('click',event=>{
  if(event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
  const link=event.target.closest('a[href^="#"]');
  if(link&&!link.matches('[data-point],[data-contact]'))measureSections();
},true);
const links=all('a[href^="#"]',menu);
const sections=links.map(a=>$(a.hash));
let activeSection=0;
function onScroll(){
  const limit=innerHeight*.31;
  const current=scrollY<limit?0:sections.findLastIndex(el=>el.getBoundingClientRect().top<limit);
  header.classList.toggle('filled',scrollY>38);
  if(activeSection===current)return;
  activeSection=current;
  links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('pageshow',onScroll);
let statusTimer;
function notify(message){
  clearTimeout(statusTimer);$('#status').textContent=message;
  statusTimer=setTimeout(()=>$('#status').textContent='',2400);
}
$('[data-contact]').onclick=e=>{
  if(!dialog.showModal)return;
  e.preventDefault();showOverlay(dialog);chime(587);
};
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.addEventListener('click',async e=>{
  const button=e.target.closest('.copy');
  if(!button)return;
  const address=$('a[href^="mailto:"]',button.parentElement).textContent.trim();
  try {
    await navigator.clipboard.writeText(address);
    button.classList.add('done');label(button,'邮箱已复制');
    setTimeout(()=>{button.classList.remove('done');label(button,'复制邮箱')},1800);
  } catch {
    const r=new Range();r.selectNodeContents($('a',button.parentElement));
    getSelection().removeAllRanges();getSelection().addRange(r);
    if(!dialog.open)notify('邮箱已选中，请复制');
  }
});
const like=$('#like');
let liked=load('liked')==='true';
function paintLike() {
  like.setAttribute('aria-pressed',liked);
  $('span',like).textContent=liked?'已喜欢':'喜欢';
}
paintLike();
function hearts(x,y) {
  if(reduce.matches)return;
  for(let i=0;i<5;i++){
    const el=document.createElement('span');el.className='heart-pop';el.textContent='♥';
    el.style.cssText=`left:${x-10}px;top:${y-15}px;--drift:${(i-2)*27}px;animation-delay:${i*.069}s`;
    body.append(el);setTimeout(()=>el.remove(),2100);
  }
}
let smileTimer;
function petTangyuan(){
  const session=world,state=session.state;
  clearTimeout(smileTimer);
  state.trick=null;
  state.patAt=performance.now();
  state.petSmile=true;
  session.invalidate();
  smileTimer=setTimeout(()=>{
    state.petSmile=false;
    if(world===session)session.invalidate();
  },1550);
  chime(659);chime(880,.146);
  all('.pet-spark').forEach(el=>el.remove());
  if(reduce.matches||!state.active)return;
  const [x,y]=session.project('purr'),box=canvas.getBoundingClientRect();
  const lift=Math.min(78,Math.max(30,y-36));
  for(const [dx,size,delay,glyph] of [[-42,17,125,'♥'],[0,26,0,'♥'],[36,20,220,'♥'],[-63,15,260,'✦'],[58,16,80,'✦']]){
    const spark=document.createElement('span');
    spark.className='heart-pop pet-spark';
    spark.setAttribute('aria-hidden','true');
    spark.textContent=glyph;
    Object.assign(spark.style,{left:box.left+x+dx*.53+'px',top:box.top+y+'px',fontSize:size+'px',animationDelay:delay+'ms'});
    if(glyph==='✦')spark.style.color='#ffbe47';
    spark.style.setProperty('--dx',dx+'px');
    spark.style.setProperty('--dy',-lift*(size+20)/46+'px');
    body.append(spark);setTimeout(()=>spark.remove(),1580);
  }
}
like.onclick=e=>{
  liked=!liked;save('liked',String(liked));paintLike();
  if(liked){const b=e.currentTarget.getBoundingClientRect();hearts(b.x+b.width/2,b.y);chime(784)}
};

// Opt-in soundscape, synthesized locally. No audio is created until requested.
let audio,bus,sounding=false,sequence;
function chime(hz=523,at=0,volume=.066,length=.8) {
  if(!sounding||document.hidden)return;
  const start=audio.currentTime+at;
  const osc=audio.createOscillator(),env=audio.createGain();
  osc.frequency.value=hz;
  env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(volume,start+.046);
  env.gain.exponentialRampToValueAtTime(.0001,start+length);
  osc.connect(env).connect(bus);osc.start(start);osc.stop(start+length+.03);
}
function wind(){
  const b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate);
  const data=b.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=audio.createGain();
  filter.type='lowpass';filter.frequency.value=580;env.gain.value=.065;
  const swell=audio.createOscillator(),depth=audio.createGain();
  swell.frequency.value=.093;depth.gain.value=167;
  swell.connect(depth).connect(filter.frequency);swell.start();
  noise.buffer=b;noise.loop=true;noise.connect(filter).connect(env).connect(bus);noise.start();
}
function ambience(){
  const notes=[293.66,369.99,440,554.37,659.26,740,880];
  const n=Math.floor(Math.random()*4);
  chime(notes[n],0,.035,4.1);chime(notes[n+2],.71,.028,3.3);
  chime(notes[n+3],1.53,.016,2.9);
}
$('#audio').setAttribute('aria-pressed','false');
$('#audio').onclick=async()=>{
  try {
    if(!audio){
      audio=new AudioContext();bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination);wind();
    }
    await audio.resume();
    sounding=!sounding;
    $('#audio').setAttribute('aria-pressed',sounding);
    label($('#audio'),sounding?'关闭环境音':'开启环境音');
    bus.gain.setTargetAtTime(sounding?.82:0,audio.currentTime,.09);
    if(sounding){ambience();sequence=setInterval(ambience,8200)}
    else{clearInterval(sequence);setTimeout(()=>{if(!sounding)audio.suspend()},680)}
  }catch{notify('此浏览器暂时无法播放环境音')}
};
function syncAmbience(){
  if(audio&&sounding)(document.hidden||document.querySelector('#projection[open]'))?audio.suspend():audio.resume().catch(()=>{});
}
document.addEventListener('visibilitychange',syncAmbience);
new MutationObserver(syncAmbience).observe($('#projection'),{attributes:true,attributeFilter:['open']});

const tour=$('.tour'), panel=$('.tour-card'), hint=$('.hint');
const wide=()=>matchMedia('(min-width:781px) and (min-aspect-ratio: 11/10), (min-width:1201px), (max-height:570px) and (orientation:landscape)').matches;
const scenes={
  pc:{name:'AI 作品集',en:'01 / Desktop',yaw:-.34,pitch:.18,zoom:2.29,target:[-.38,2.43,.42],
    text:'从漫剧创作到出差和旅行规划。',
    links:[['Doopoo','#doopoo'],['出差助手','#assistant'],['RouteAI 回放','portfolio/routeai.html#recording']]},
  game:{name:'游戏放映厅',en:'02 / Arcade',yaw:.443,pitch:.25,zoom:4.65,target:[-3.023,1.031,.82],
    text:'从《界线》开始，看看我做的四款游戏。',
    links:[['实机放映厅','#games'],['去星匣试玩','https://game.virtualoverapp.com/user/46900']]},
  fan:{name:'学术成果',en:'03 / Research',yaw:.64,pitch:.18,zoom:2.05,target:[2.56,3.31,-1.7],
    text:'转动微缩景区，找找它们的共同点。',links:[['学术成果','#publications']]},
  mail:{name:'联系我',en:'04 / Mailbox',yaw:-.19,pitch:.18,zoom:3.08,target:[2.77,1.03,1.73]},
  camp:{name:'关于我',en:'05 / Campsite',yaw:2.99,pitch:.22,zoom:2.56,target:[-.51,.91,-2.42],
    text:'廖望，福州大学本科，杭州电子科技大学硕士在读。',links:[['关于我','#about'],['实习经历','#experience']]},
  pet:{name:'汤圆',en:'06 / Tangyuan',yaw:-.18,pitch:.188,zoom:3.99,target:[.018,4.32,.41],
    text:'美短起司小男孩'}
};
let recording,productImage,advanceScreen,stopPocket;
let world,entered=false,spot='',prior,pointer=null,velocity=0,hover='',hoverTime=0;
const goal={yaw:0,pitch:.366,zoom:.956,target:[0,1.013,0]};
const fingers=new Map();
let pinch=null;
const zoomIn=$('#zoom-in'),zoomOut=$('#zoom-out');
function zoomTo(value){
  if(!world||!entered)return;
  const base=spot?scenes[spot].zoom:1;
  const lo=spot?base*.72:.76,hi=spot==='pet'?9.25:spot?base*1.43:2.6;
  goal.zoom=clamp(value,lo,hi);
  zoomIn.disabled=goal.zoom>=hi;
  zoomOut.disabled=goal.zoom<=lo;
  tour.classList.add('handled');
  world.invalidate();
}
zoomIn.onclick=()=>zoomTo(goal.zoom*1.18);
zoomOut.onclick=()=>zoomTo(goal.zoom/1.18);
$('.zoom-note span').textContent=matchMedia('(pointer:coarse)').matches?'双指缩放':'滚轮缩放';
function setGoal(settings) {
  if(!world)return;
  const now=world.state.yaw;
  goal.yaw=now+Math.atan2(Math.sin(settings.yaw-now),Math.cos(settings.yaw-now));
  goal.pitch=settings.pitch; goal.zoom=settings.zoom; goal.target=settings.target;
  velocity=0;zoomIn.disabled=false;zoomOut.disabled=false;world.invalidate();
}
function reset(){
  setGoal({yaw:0,pitch:.366,zoom:.956,target:[0,1.013,0]});
  setHover('');
}
function setHover(name,x,y){
  hover=name;
  hint.textContent=hover&&hover!==spot?scenes[hover].name:'';
  canvas.classList.toggle('over',!!hover);
  if(hover){hint.style.left=clamp(x,66,stage.clientWidth-66)+'px';hint.style.top=y+'px'}
}
const build=$('.build-view'),split=$('input',build),seam=$('.seam',build);
let comparing=false,loadOnDemand;
function compareAt(value){
  const percent=Math.round(clamp(value,0,100));
  split.value=percent;
  seam.hidden=(percent===0||percent===100)&&!seam.matches(':active');
  split.setAttribute('aria-valuetext','白模 '+percent+'%，成品 '+(100-percent)+'%');
  $('.hero').style.setProperty('--cut',percent+'%');
  world.state.split=comparing?percent/100:0;world.invalidate();
}
function showBuild(on){
  comparing=on;
  build.hidden=!on;
  tour.classList.toggle('comparing',on);
  $('.hero').classList.toggle('modelling',on);
  if(on)$('.model-credit span',build).textContent='主体 '+world.triangles.toLocaleString('en-US')+' 个三角面';
  compareAt(on?46:0);
}
split.oninput=()=>compareAt(+split.value);
for(const b of all('[data-split]'))b.onclick=()=>compareAt(+b.dataset.split);
$('.done-build').onclick=()=>{enter('');$('#wide').focus({preventScroll:true})};
function slide(e){
  const box=stage.getBoundingClientRect();
  compareAt(100*(e.clientX-box.left)/box.width);
}
seam.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  seam.setPointerCapture(e.pointerId);slide(e);
};
seam.onpointermove=e=>{if(seam.hasPointerCapture(e.pointerId))slide(e)};
seam.onlostpointercapture=()=>{if(comparing)compareAt(+split.value)};
for(const link of all('[data-model]'))link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();
  if(body.classList.contains('static')){$('#top').scrollIntoView();return}
  if(world)enter('build',false,link.matches('a'));
  else{
    if(location.hash!=='#island-build')history.pushState({island:true,profile:true},'','#island-build');
    notify('正在载入浮岛…');loadOnDemand?.();
  }
};
function focusOn(key=''){
  showBuild(key==='build');
  if(comparing)key='';
  stopPocket?.();stopPocket=null;
  const scene=scenes[key];
  spot=key;
  world.state.petFocus=key==='pet';
  world.state.onTrick=null;
  canvas.setAttribute('aria-label',key==='pet'?'拖动旋转汤圆，方向键调整视角，回车或空格摸摸汤圆':canvasLabel);
  advanceScreen=null;world.state.display=null;
  body.classList.toggle('focused',!!key);
  panel.hidden=!key;setHover('');
  for(const btn of all('.dock button'))btn.setAttribute('aria-pressed',btn.dataset.point===key);
  if(!scene){panel.replaceChildren();reset();return}
  setGoal(scene);
  const actions=scene.links?.map(([text,href])=>
    `<a class="text-link" href="${href}" ${href.startsWith('https')?'target="_blank" rel="noopener noreferrer"':''}>${text}${icon('ArrowUpRight')}</a>`).join('');
  let content=key==='mail'?$('.contact-list',dialog).outerHTML:`<p>${scene.text}</p>${actions||''}`;
  panel.innerHTML=`<div class="entry"><p class="eyebrow">${scene.en}</p><h2>${scene.name}</h2>${content}</div>`;
  const entry=$('.entry',panel);
  if(key==='pet'){
    entry.classList.add('pet-card');
    const album=['蹲坐','抬头','午睡'];
    entry.innerHTML=`
      <div class="pet-bio"><p class="eyebrow">06 / Tangyuan</p><h2>汤圆</h2><p>美短起司小男孩</p></div>
      <div class="cat-prints">${album.map((name,i)=>`<button type="button" aria-haspopup="dialog" aria-label="看汤圆的照片，${name}"><img src="assets/studio/tangyuan-${i}.webp" alt="汤圆 · ${name}" width="108" height="108"></button>`).join('')}</div>
      <div class="pet-tricks" role="group" aria-label="汤圆的小动作">
        <button type="button" data-trick="sleep" aria-pressed="false">打个盹</button>
        <button type="button" data-trick="stretch" aria-pressed="false">伸懒腰</button>
        <button type="button" data-trick="lick" aria-pressed="false">舔爪子</button>
      </div>
      <div class="pet-controls"><button class="pill primary" id="pet">${icon('Heart')}摸摸汤圆</button>
      <button class="text-link" id="close-up" type="button" aria-pressed="false">看正脸 ${icon('ArrowUpRight')}</button></div>`;
    for(const button of all('.cat-prints button',entry)){
      button.onclick=()=>{
        const source=$('img',button);
        showKitten(source.src,source.alt);
      };
    }
    const tricks=all('[data-trick]',entry);
    world.state.onTrick=name=>{
      for(const b of tricks)b.setAttribute('aria-pressed',String(b.dataset.trick===name));
    };
    for(const b of tricks)b.onclick=()=>{
      world.state.trick=b.dataset.trick;
      world.state.patAt=null;world.state.petSmile=false;world.invalidate();
    };
    const close=$('#close-up',entry);
    close.onclick=()=>{
      const near=close.getAttribute('aria-pressed')==='false';
      close.setAttribute('aria-pressed',String(near));
      close.innerHTML=near?icon('ArrowLeft')+' 看全身':'看正脸 '+icon('ArrowUpRight');
      setGoal(near?{yaw:-.211,pitch:.125,zoom:6.66,target:[-.564,4.574,.493]}:scene);
    };
  }
  if(key==='fan'){
    const link=$('a',entry);
    link.insertAdjacentHTML('beforebegin','<button type="button" class="pill primary enter-graph" data-wander aria-haspopup="dialog">'+icon('Rotate3d')+' 3D 漫游</button>');
  }
  if(key==='game'){
    entry.innerHTML=`<p class="eyebrow game-number">02 / Arcade</p>
      <h2 class="game-name">界线</h2>
      <p class="game-line">点按掌机，切换游戏。</p>
      <div class="cart-pad">
        <button type="button" class="cart-prev round" aria-label="上一款游戏">${icon('ArrowLeft')}</button>
        <button type="button" class="view-game pill primary">${icon('Play')} 放大录像</button>
        <button type="button" class="cart-next round" aria-label="下一款游戏">${icon('ArrowLeft')}</button>
      </div>
      <div class="shelf-links"><a class="text-link" href="#games">放映厅 ${icon('ArrowUpRight')}</a>
      <a class="text-link film-source" target="_blank" rel="noopener noreferrer" href="https://github.com/TaulGit/boundary-game">源码 ${icon('ArrowUpRight')}</a>
      <a class="text-link" target="_blank" rel="noopener noreferrer" href="https://game.virtualoverapp.com/user/46900">试玩 ${icon('ArrowUpRight')}</a></div>`;
    import('../studio/pocket.js').then(({pocket})=>{
      if(entry.isConnected&&spot==='game')stopPocket=pocket(entry,world,chime);
    }).catch(()=>{if(entry.isConnected){$('.cart-pad',entry).hidden=true;$('.game-line',entry).textContent='打开放映厅，观看四款游戏的实录。'}});
  }
  panel.scrollTop=0;
  for(const a of all('a[href^="#"]',panel))a.onclick=e=>{
    if(e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    history.replaceState(null,'',a.hash);
    exit();
    $(a.hash)?.scrollIntoView();
  };
  if(key==='pc')showDesktop();
  if(key==='pet')$('#pet').onclick=petTangyuan;
  chime([523,659,740,880,587,784][Object.keys(scenes).indexOf(key)]);
}
function enter(key,fromHistory=false,profile=false) {
  if(!world)return;
  if(!fromHistory) {
    const hash='#island'+(key?'-'+key:'');
    if(!entered)history.pushState({island:true,profile},'',hash);
    else history.replaceState(history.state,'',hash);
  }
  if(!entered) {
    prior=document.activeElement;
    entered=true;
    body.classList.add('immersed');
    $('.reading').inert=true;header.inert=true;
    tour.hidden=false;tour.classList.remove('handled');
    world.resize();
    $('#exit').focus({preventScroll:true});
  }
  $('#exit').lastChild.textContent=history.state?.profile?'返回介绍':'返回主页';
  focusOn(key);
  if(comparing){
    notify('');
    if(!fromHistory)split.focus({preventScroll:true});
  }
}
function exit() {
  if(!entered)return;
  showBuild(false);
  stopPocket?.();stopPocket=null;
  entered=false;pinch=null;pointer=null;fingers.clear();canvas.classList.remove('held');
  body.classList.remove('immersed','focused');
  canvas.setAttribute('aria-label',canvasLabel);
  $('.reading').inert=false;header.inert=false;
  world.state.petFocus=false;world.state.onTrick=null;
  tour.hidden=true;spot='';world.state.display=null;advanceScreen=null;panel.replaceChildren();reset();
  Object.assign(world.state,{frame:1,cx:.5,cy:.5,zoom:.956,yaw:0,pitch:.366});
  world.state.target.set(...goal.target);goal.yaw=0;world.resize();
  const back=prior&&prior!==body?prior:$('#expand');
  if(back.isConnected)back.focus({preventScroll:true});
}
$('#expand').onclick=()=>enter('');
$('#exit').onclick=leaveTour;
$('#reset').onclick=reset;
// Browsers can suppress the synthetic click immediately after a touch fling.
$('#reset').onpointerup=e=>{if(e.pointerType==='touch')reset()};
$('#wide').onclick=()=>enter('');
function leaveTour(){
  if(history.state?.island){history.back();return}
  history.replaceState(null,'','#top');exit();
}
function syncTour() {
  if(!world){if(body.classList.contains('static'))staticPet();return}
  const match=location.hash.match(/^#island(?:-(pc|game|fan|mail|camp|pet|build))?$/);
  if(entered&&((match&&(match[1]||'')===(comparing?'build':spot))||(history.state?.gallery==='atlas'&&spot==='fan')))return;
  if(match) enter(match[1]||'',true);
  else if(entered) exit();
}
window.addEventListener('popstate',syncTour);
window.addEventListener('hashchange',syncTour);
all('[data-point]').forEach(el=>el.onclick=e=>{
  if(!world||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();enter(el.dataset.point);
});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function frame(state,dt,still) {
  const prev=[state.yaw,state.pitch,state.zoom,state.frame,state.cx,state.cy,...state.target.toArray()];
  const p=still?1:1-Math.exp(-dt*(pinch?37:pointer?28:7.7));
  if(!pointer&&Math.abs(velocity)>.014&&!still&&state.active) {
    goal.yaw+=velocity*dt;
    velocity*=Math.exp(-dt*5);
  }
  const ease=(a,b)=>Math.abs(b-a)<.00015?b:a+(b-a)*p;
  const desktop=wide(),w=stage.clientWidth,h=stage.clientHeight;
  const size=entered?spot?desktop?Math.min(w*.71,h):Math.min(w*1.01,h*.49):Math.min(w*1.072,h*.963):w;
  state.cx=ease(state.cx,entered&&spot&&desktop?(h<=570?.29:.336):.5);
  state.cy=ease(state.cy,entered?spot&&!desktop?.324:.481:.5);
  state.frame=ease(state.frame,w/size);
  const parallax=!entered&&!pointer&&!still&&Math.abs(goal.yaw)<.001&&goal.pitch===.366;
  state.pitch=ease(state.pitch,goal.pitch+(parallax?state.y*.016:0));
  state.yaw=ease(state.yaw,goal.yaw+(parallax?state.x*.029:0));
  state.zoom=ease(state.zoom,goal.zoom);
  state.target.x=ease(state.target.x,goal.target[0]);
  state.target.y=ease(state.target.y,goal.target[1]);
  state.target.z=ease(state.target.z,goal.target[2]);
  const turn=Math.abs(Math.sin(state.yaw/2))>.019||Math.abs(state.pitch-.366)>.034;
  if(stage.classList.contains('turned')!==turn)stage.classList.toggle('turned',turn);
  state.mood=spot==='pet'||hover==='pet'?'love':hover==='pc'?'happy':'';
  const next=[state.yaw,state.pitch,state.zoom,state.frame,state.cx,state.cy,...state.target.toArray()];
  return next.some((v,i)=>v!==prev[i]);
}

let islandSession;
function bindWorld(signal) {
  world.state.autoPet=true;
  canvas.tabIndex=0;
  signal.addEventListener('abort',()=>{
    $('#pause').onclick=null;
    canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null;
    canvas.onlostpointercapture=canvas.onpointerleave=canvas.onkeydown=null;
    release();fingers.clear();pinch=null;velocity=0;setHover('');
  },{once:true});
  const local=e=>{const rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top]};
  function pause(paused) {
    world.state.active=!paused;
    world.state.cursor=null;
    body.classList.toggle('paused',paused);
    $('#pause').setAttribute('aria-pressed',paused);
    label($('#pause'),paused?'播放动画':'暂停动画');
    world.invalidate();
  }
  pause(reduce.matches);
  $('#pause').onclick=()=>pause(world.state.active);
  reduce.addEventListener('change',()=>pause(reduce.matches),{signal});
  const gap=()=>{
    const [a,b]=Array.from(fingers.values());
    return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y));
  };
  function release(){
    canvas.classList.remove('held');
    pointer=null;
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||(!e.isPrimary&&(!entered||e.pointerType!=='touch')))return;
    if(e.pointerType==='touch'){
      if(fingers.size===2)return;
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    }
    canvas.setPointerCapture(e.pointerId);
    setHover('');velocity=0;
    if(entered&&fingers.size===2){
      release();pinch={start:gap(),zoom:goal.zoom};return;
    }
    if(e.isPrimary)pointer={id:e.pointerId,x:e.clientX,y:e.clientY,downX:e.clientX,downY:e.clientY,time:e.timeStamp,moved:false,initialYaw:goal.yaw,initialPitch:goal.pitch};
  };
  canvas.onpointermove=e=>{
    const finger=fingers.get(e.pointerId);
    if(finger){finger.x=e.clientX;finger.y=e.clientY}
    if(pinch){
      if(finger&&fingers.size===2)zoomTo(pinch.zoom*gap()/pinch.start);
      return;
    }
    if(!e.isPrimary)return;
    if(pointer&&pointer.id===e.pointerId){
      const dx=e.clientX-pointer.downX,dy=e.clientY-pointer.downY;
      const touch=e.pointerType==='touch';
      if(!pointer.moved&&Math.hypot(dx,dy)<(touch?7:4))return;
      if(!entered&&touch&&!pointer.moved&&Math.abs(dx)<1.18*Math.abs(dy))return;
      if(!pointer.moved){canvas.classList.add('held');setHover('')}
      pointer.moved=true;
      const amount=(touch?4.44:4.96)/Math.min(stage.clientWidth,stage.clientHeight)/Math.sqrt(Math.max(1,goal.zoom/1.65));
      const turn=(pointer.x-e.clientX)*amount;
      goal.yaw+=turn;
      goal.pitch=clamp(goal.pitch+(e.clientY-pointer.y)*amount*(touch&&!entered?.38:.63),-.075,1.05);
      const speed=clamp(900*turn/Math.max(7,e.timeStamp-pointer.time),-3.35,3.35);
      velocity=velocity*.36+speed*.64;
      Object.assign(pointer,{x:e.clientX,y:e.clientY,time:e.timeStamp});
      world.invalidate();
    }else if(e.pointerType!=='touch'&&e.timeStamp-hoverTime>47){
      const [x,y]=local(e);hoverTime=e.timeStamp;
      if(!comparing)setHover(world.hit(x,y),x,y);
      world.invalidate();
    }
  };
  const finish=e=>{
    fingers.delete(e.pointerId);
    if(fingers.size<2)pinch=null;
    if(!pointer||e.pointerId!==pointer.id)return;
    const tapped=e.type==='pointerup'&&!pointer.moved&&Math.hypot(e.clientX-pointer.downX,e.clientY-pointer.downY)<8;
    const key=tapped&&!comparing?world.hit(...local(e)):'';
    if(e.type!=='pointerup'){
      if(!entered){goal.yaw=pointer.initialYaw;goal.pitch=pointer.initialPitch}
      velocity=0;
    }else if(e.timeStamp-pointer.time>84)velocity=0;
    release();world.invalidate();
    if(key==='pc'&&spot==='pc'){advanceScreen?.();return}
    if(key==='game'&&spot==='game'){$('.cart-next',panel)?.click();return}
    if(key==='pet'&&spot==='pet'){$('#pet')?.click();return}
    if(key)enter(key);
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish;
  canvas.addEventListener('wheel',e=>{
    if(!entered||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    zoomTo(goal.zoom*Math.exp(-clamp(pixels,-130,130)*.00164));
  },{passive:false,signal});
  const relax=()=>{world.state.cursor=null;setHover('');world.invalidate()};
  canvas.onpointerleave=relax;
  window.addEventListener('blur',relax,{signal});
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduce.matches||!world.state.active||(!entered&&scrollY>innerHeight))return;
    if(e.target===canvas&&!pointer&&!comparing){
      const [x,y]=local(e);
      world.state.cursor={x,y};
      world.state.mouseAt=performance.now();
    }else world.state.cursor=null;
    const center=spot==='pet'?world.state.cx:.62;
    world.state.x=clamp((e.clientX/innerWidth-center)*2,-1,1);
    world.state.y=clamp((e.clientY/innerHeight-.44)*2,-1,1);
  },{passive:true,signal});
  canvas.onkeydown=e=>{
    const {key}=e;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter','Home'].includes(key))return;
    e.preventDefault();
    if(key==='ArrowLeft')goal.yaw-=.29;
    if(key==='ArrowRight')goal.yaw+=.29;
    if(key==='ArrowUp')goal.pitch=clamp(goal.pitch+.13,-.075,1.05);
    if(key==='ArrowDown')goal.pitch=clamp(goal.pitch-.13,-.075,1.05);
    if(key==='Home')entered?enter(''):reset();
    if((key==='Enter'||key===' ')&&!e.repeat){
      if(spot==='pet')petTangyuan();else enter('pc');
    }
    world.invalidate();
  };
}
document.addEventListener('keydown',e=>{
  if($('dialog[open]'))return;
  if(entered&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['+','=','-','_','0'].includes(e.key)){
    e.preventDefault();
    if(e.key==='0')enter('');
    else zoomTo(goal.zoom*(['+','='].includes(e.key)?1.18:1/1.18));
    return;
  }
  if(e.key==='Escape'){
    if(entered)leaveTour();
    else if(header.classList.contains('open')){toggleMenu(false);$('#hamburger').focus()}
    else if(stage.classList.contains('turned'))reset();
  }
  if(entered&&e.key==='Tab'){
    const items=[canvas,...all('a,input,button:not(:disabled)',tour)].filter(el=>el.offsetWidth);
    if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
    if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
  }
});
function showKitten(src,alt){
  const modal=$('#lightbox'),img=$('img',modal);
  modal.classList.remove('desk-fullscreen');
  modal.setAttribute('aria-label',alt);
  img.classList.remove('zoom');img.onclick=null;
  img.src=src;img.alt=alt;
  $('p',modal).textContent=alt;
  showOverlay(modal);
}
function staticPet(){
  if(location.hash!=='#island-pet'||$('dialog[open]'))return;
  // A direct link should still show Tangyuan when WebGL is unavailable.
  history.replaceState(null,'','#top');
  showKitten('assets/sky/kitten.webp'+revision,'汤圆 · 美短起司小男孩');
  history.replaceState(history.state,'','#island-pet');
}
function staticView(){
  if(entered)exit();
  islandSession?.abort();
  const destinations={build:'top',pc:'portfolio',game:'games',fan:'publications',mail:'contact',camp:'about',pet:'top'};
  const destination=destinations[location.hash.slice(8)];
  if(destination){measureSections();$('#'+destination).scrollIntoView()}
  body.classList.remove('interactive');stage.classList.remove('ready','turned');
  body.classList.add('static');canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');
  world=null;paintTheme();staticPet();
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();staticView()});
canvas.addEventListener('webglcontextrestored',()=>startIsland());
async function startIsland(){
  islandSession=new AbortController();
  const {signal}=islandSession;
  if(root.classList.contains('off-island')){
    root.classList.remove('off-island');
    paintTheme();
  }
  try {
    if(!('WebGL2RenderingContext' in window))return staticView();
    const sceneModule=import('./scene.js'+revision);
    const prepared=prepare();
    // The poster and ordinary anchor links stay usable if WebGL is absent.
    prepared.catch(()=>{});
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    const {mount}=await sceneModule;
    if(signal.aborted)return;
    const instance=await mount(stage,canvas,frame,prepared,signal);
    if(signal.aborted)return;
    world=instance;
    body.classList.remove('static');canvas.removeAttribute('aria-hidden');
    bindWorld(signal);body.classList.add('interactive');syncTour();
  } catch (error) {
    if(signal.aborted)return;
    console.warn('3D unavailable. Showing the illustrated home page.',error);
    staticView();
  }
}
if(root.classList.contains('off-island')&&'IntersectionObserver' in window){
  // Avoid a transient intersection before the browser restores the anchor.
  let started=false;
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting)start();
  },{rootMargin:'450px 0px'});
  function start(){
    if(started)return;
    started=true;observer.disconnect();
    window.removeEventListener('hashchange',onHash);
    startIsland();
  }
  function onHash(){
    if(/^#(?:island(?:-.*)?|top|main-content)$/.test(location.hash))start();
  }
  loadOnDemand=start;
  window.addEventListener('hashchange',onHash);
  window.addEventListener('pageshow',()=>{
    if(!started)observer.observe(stage);
  },{once:true});
}else startIsland();


// The CRT is a second, spatial interface to the existing project evidence.
async function showDesktop() {
  const desktop=$('.entry',panel);
  desktop.innerHTML=`
    <div class="apps" aria-label="电脑作品">
      <button data-app="film" aria-pressed="true">Doopoo</button>
      <button data-app="trip" aria-pressed="false">出差助手</button>
      <button data-app="route" aria-pressed="false">RouteAI</button>
    </div>
    <div class="program"></div>`;
  const program=$('.program',desktop);
  const descriptions=[
    ['核对需求','武汉一日步行，预算 300 元。用一段离线记录，看看多 Agent 如何规划这一天。'],
    ['并行检索','两个分支并行检索，找到 6 个候选地点。'],
    ['编排行程','选出黄鹤楼、户部巷、昙华林，按顺序串成路线。'],
    ['校验约束','含休息共 345 分钟，预计 130 元。'],
    ['人工审核','暂停等用户确认，再从检查点继续。']
  ];
  let mode='film',step=0;
  const current=key=>desktop.isConnected&&mode===key;
  async function select(key) {
    mode=key;
    advanceScreen=null;
    world.state.display=null;
    world.invalidate();
    for(const button of all('[data-app]',desktop))button.setAttribute('aria-pressed',String(button.dataset.app===key));
    if(key==='route') {
      program.innerHTML=`<h2></h2><p class="explain"></p>
        <div class="stepper"><button class="prev" aria-label="上一步">${icon('ArrowLeft')}</button>
          <button class="next pill primary">下一步</button>
          <a class="text-link" href="portfolio/routeai.html">完整案例 ${icon('ArrowUpRight')}</a>
        </div>`;
      const prev=$('.prev',program),next=$('.next',program);
      prev.disabled=next.disabled=true;
      $('h2',program).textContent='载入离线记录…';
      try {
        recording??=await fetch('assets/routeai-demo.json').then(r=>r.json());
        if(!current(key))return;
        const draw=()=>{
          world.state.display={record:recording,step};world.invalidate();
          $('h2',program).textContent='0'+(step+1)+'  '+descriptions[step][0];
          $('.explain',program).textContent=descriptions[step][1];
          prev.disabled=step===0;next.disabled=false;
          next.innerHTML=step===4?'再看一次':('下一步 '+icon('ArrowUpRight'));
        };
        prev.onclick=()=>{if(step>0)step--;draw()};
        advanceScreen=next.onclick=()=>{step=(step+1)%5;draw();chime(440+step*66)};
        draw();
      }catch{
        if(current(key))$('h2',program).textContent='离线记录未能载入';
      }
    }else if(key==='trip'){
      program.innerHTML=`<h2>出差助手</h2>
        <p>出发前说计划，出差时记进展。回程一键整理成报告。</p>
        <a class="text-link" href="#assistant">看三段演示 ${icon('ArrowUpRight')}</a>`;
      $('a',program).onclick=e=>{
        if(e.metaKey||e.ctrlKey)return;
        e.preventDefault();
        history.replaceState(null,'','#assistant');
        exit();
        $('#assistant').scrollIntoView();
      };
      const screen=new Image();
      screen.src='assets/studio/plan.webp';
      try{
        await screen.decode();
        if(current(key)){world.state.display={image:screen};world.invalidate()}
      }catch{ /* Keep the direct link available. */ }
    }else{
      program.innerHTML=`<h2>Doopoo · AI 漫剧平台</h2>
        <p>参与漫剧创作平台全栈开发，上线后日均调用 500+ 次。</p>
        <a class="text-link" href="https://doopoo.ai/" target="_blank" rel="noopener noreferrer">访问产品 ${icon('ArrowUpRight')}</a>
        <a class="text-link" href="#doopoo">项目介绍 ${icon('ArrowUpRight')}</a>`;
      $('a[href="#doopoo"]',program).onclick=e=>{
        if(e.metaKey||e.ctrlKey)return;
        e.preventDefault();
        history.replaceState(null,'','#doopoo');
        exit();
        $('#doopoo').scrollIntoView();
      };
      if(!productImage){
        productImage=new Image();productImage.src='assets/doopoo-platform.jpg';
      }
      try{
        await productImage.decode();
        if(current(key)){world.state.display={image:productImage};world.invalidate()}
      }catch{ /* The project links stay available without the screenshot. */ }
    }
  }
  all('[data-app]',desktop).forEach(button=>button.onclick=()=>select(button.dataset.app));
  select('film');
}
