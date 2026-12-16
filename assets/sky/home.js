const $=(q,el=document)=>el.querySelector(q);
const all=(q,el=document)=>Array.from(el.querySelectorAll(q));
const root=document.documentElement, body=document.body;
const header=$('#header'), menu=$('#menu'), stage=$('#stage'), canvas=$('#world');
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
  if(!worldReady())$('.poster img').src=night?'assets/sky/moon.webp':'assets/sky/island.webp';
  $('meta[name=theme-color]').content=night?'#101d42':'#addaff';
}
paintTheme();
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
const links=all('a[href^="#"]',menu);
const sections=links.map(a=>$(a.hash));
function onScroll(){
  header.classList.toggle('filled',scrollY>38);
  const current=sections.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.31);
  links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
let statusTimer;
function notify(message){
  clearTimeout(statusTimer);$('#status').textContent=message;
  statusTimer=setTimeout(()=>$('#status').textContent='',2400);
}
$('[data-contact]').onclick=e=>{
  if(!dialog.showModal)return;
  e.preventDefault();dialog.showModal();chime(587);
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
    text:'用多 Agent 规划一趟旅行，或跟着剧本完成一段 AI 漫剧创作。',
    links:[['RouteAI 回放','portfolio/routeai.html#recording'],['Doopoo','#doopoo']]},
  game:{name:'星匣游戏创作',en:'02 / Arcade',yaw:.43,pitch:.26,zoom:3.12,target:[-2.83,1,.88],
    text:'从玩法、画面到声音，我把不同题材的创意做成可以在网页里玩的游戏。',
    links:[['实机放映厅','#games'],['去星匣试玩','https://game.virtualoverapp.com/user/46900']]},
  fan:{name:'学术成果',en:'03 / Research',yaw:.64,pitch:.18,zoom:2.05,target:[2.56,3.31,-1.7],
    text:'我关注 NLP、后训练与 AI 应用，研究涉及实体识别、知识图谱和旅游资源分类。',links:[['阅读研究记录','#publications']]},
  mail:{name:'联系我',en:'04 / Mailbox',yaw:-.19,pitch:.18,zoom:3.08,target:[2.77,1.03,1.73]},
  camp:{name:'关于我',en:'05 / Campsite',yaw:2.99,pitch:.22,zoom:2.56,target:[-.51,.91,-2.42],
    text:'我是廖望，也叫 Taul，在杭州电子科技大学读硕士。本科就读于福州大学，专业是信息管理与信息系统。',links:[['关于我','#about'],['实习经历','#experience']]},
  pet:{name:'橘猫的午休',en:'06 / Cat nap',yaw:-.18,pitch:.188,zoom:3.69,target:[-.15,4.19,.41],
    text:'嘘，小家伙正趴在显示器上睡觉。'}
};
let recording,productImage,advanceScreen;
let world,entered=false,spot='',prior,pointer=null,velocity=0,hover='',hoverTime=0;
const goal={yaw:0,pitch:.366,zoom:.956,target:[0,1.013,0]};
function setGoal(settings) {
  if(!world)return;
  const now=world.state.yaw;
  goal.yaw=now+Math.atan2(Math.sin(settings.yaw-now),Math.cos(settings.yaw-now));
  goal.pitch=settings.pitch; goal.zoom=settings.zoom; goal.target=settings.target;
  velocity=0;world.invalidate();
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
function focusOn(key=''){
  const scene=scenes[key];
  spot=key;
  advanceScreen=null;world.state.display=null;
  body.classList.toggle('focused',!!key);
  panel.hidden=!key;setHover('');
  for(const btn of all('.dock button'))btn.setAttribute('aria-pressed',btn.dataset.point===key);
  if(!scene){panel.replaceChildren();reset();return}
  setGoal(scene);
  const actions=scene.links?.map(([text,href])=>
    `<a class="text-link" href="${href}" ${href.startsWith('https')?'target="_blank" rel="noopener noreferrer"':''}>${text}${icon('ArrowUpRight')}</a>`).join('');
  let content=key==='mail'?$('.contact-list',dialog).outerHTML:`<p>${scene.text}</p>${actions||''}`;
  if(key==='pet')content+=`<button class="pill primary" id="pet">${icon('Heart')}摸摸猫</button>`;
  panel.innerHTML=`<div class="entry"><p class="eyebrow">${scene.en}</p><h2>${scene.name}</h2>${content}</div>`;
  panel.scrollTop=0;
  for(const a of all('a[href^="#"]',panel))a.onclick=e=>{
    if(e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    history.replaceState(null,'',a.hash);
    exit();
    $(a.hash)?.scrollIntoView();
  };
  if(key==='pc')showDesktop();
  if(key==='pet')$('#pet').onclick=()=>{
    const [x,y]=world.project('pet');
    hearts(x,y);chime(659);chime(880,.146);
  };
  chime([523,659,740,880,587,784][Object.keys(scenes).indexOf(key)]);
}
function enter(key,fromHistory=false) {
  if(!world)return;
  if(!fromHistory) {
    const hash='#island'+(key?'-'+key:'');
    if(!entered)history.pushState({island:true},'',hash);
    else history.replaceState(history.state,'',hash);
  }
  if(!entered) {
    prior=document.activeElement;
    entered=true;
    body.classList.add('immersed');
    $('.reading').inert=true;header.inert=true;
    tour.hidden=false;
    world.resize();
    $('#exit').focus({preventScroll:true});
  }
  focusOn(key);
}
function exit() {
  if(!entered)return;
  entered=false;
  body.classList.remove('immersed','focused');
  $('.reading').inert=false;header.inert=false;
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
  if(!world)return;
  const match=location.hash.match(/^#island(?:-(pc|game|fan|mail|camp|pet))?$/);
  if(match) enter(match[1]||'',true);
  else if(entered) exit();
}
window.addEventListener('popstate',syncTour);
all('[data-point]').forEach(el=>el.onclick=e=>{
  if(!world||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();enter(el.dataset.point);
});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function frame(state,dt,still) {
  const prev=[state.yaw,state.pitch,state.zoom,state.frame,state.cx,state.cy,...state.target.toArray()];
  const p=still?1:1-Math.exp(-dt*(pointer?26:6.7));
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
  state.pitch=ease(state.pitch,goal.pitch);
  state.yaw=ease(state.yaw,goal.yaw);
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

function bindWorld() {
  canvas.tabIndex=0;
  const local=e=>{const rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top]};
  function pause(paused) {
    world.state.active=!paused;
    body.classList.toggle('paused',paused);
    $('#pause').setAttribute('aria-pressed',paused);
    label($('#pause'),paused?'播放动画':'暂停动画');
    world.invalidate();
  }
  pause(reduce.matches);
  $('#pause').onclick=()=>pause(world.state.active);
  reduce.addEventListener('change',()=>pause(reduce.matches));
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    setHover('');
    pointer={x:e.clientX,y:e.clientY,downX:e.clientX,downY:e.clientY,time:e.timeStamp,moved:false,initialYaw:goal.yaw,initialPitch:goal.pitch};
    velocity=0;
  };
  canvas.onpointermove=e=>{
    if(!e.isPrimary)return;
    const [x,y]=local(e);
    if(pointer) {
      const d=Math.hypot(e.clientX-pointer.downX,e.clientY-pointer.downY);
      if(!pointer.moved&&d<5)return;
      if(!entered&&e.pointerType==='touch'&&!pointer.moved&&Math.abs(e.clientX-pointer.downX)<1.22*Math.abs(e.clientY-pointer.downY))return;
      pointer.moved=true; canvas.classList.add('held');
      const amount=5.14/Math.min(stage.clientWidth,stage.clientHeight);
      const turn=(pointer.x-e.clientX)*amount;
      goal.yaw+=turn;goal.pitch=clamp(goal.pitch+(e.clientY-pointer.y)*amount*.61,-.075,1.05);
      velocity=clamp(800*turn/Math.max(9,e.timeStamp-pointer.time),-2.85,2.85);
      Object.assign(pointer,{x:e.clientX,y:e.clientY,time:e.timeStamp});
      world.invalidate();
    }else if(e.pointerType!=='touch'&&e.timeStamp-hoverTime>47){
      hoverTime=e.timeStamp;
      setHover(world.hit(x,y),x,y);
      world.invalidate();
    }
  };
  const release=()=>{
    canvas.classList.remove('held');
    pointer=null;
  };
  canvas.onpointerup=e=>{
    if(!e.isPrimary||!pointer)return;
    const key=!pointer.moved?world.hit(...local(e)):'';
    if(e.timeStamp-pointer.time>97)velocity=0;
    release();
    if(key==='pc'&&spot==='pc'){advanceScreen?.();return}
    if(key==='pet'&&spot==='pet'){$('#pet')?.click();return}
    if(key)enter(key);
  };
  canvas.onlostpointercapture=release;
  canvas.onpointercancel=()=>{
    if(pointer){goal.yaw=pointer.initialYaw;goal.pitch=pointer.initialPitch;velocity=0}
    release();
  };
  canvas.onpointerleave=()=>{setHover('');world.invalidate()};
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduce.matches||!world.state.active||scrollY>innerHeight)return;
    world.state.x=clamp((e.clientX/innerWidth-.62)*2,-1,1);
    world.state.y=clamp((e.clientY/innerHeight-.44)*2,-1,1);
  },{passive:true});
  canvas.onkeydown=e=>{
    const {key}=e;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter','Home'].includes(key))return;
    e.preventDefault();
    if(key==='ArrowLeft')goal.yaw-=.29;
    if(key==='ArrowRight')goal.yaw+=.29;
    if(key==='ArrowUp')goal.pitch=clamp(goal.pitch+.13,-.075,1.05);
    if(key==='ArrowDown')goal.pitch=clamp(goal.pitch-.13,-.075,1.05);
    if(key==='Home')entered?enter(''):reset();
    if(key==='Enter'||key===' ')enter('pc');
    world.invalidate();
  };
}
document.addEventListener('keydown',e=>{
  if(dialog.open)return;
  if(e.key==='Escape'){
    if(entered)leaveTour();
    else if(header.classList.contains('open')){toggleMenu(false);$('#hamburger').focus()}
    else if(stage.classList.contains('turned'))reset();
  }
  if(entered&&e.key==='Tab'){
    const items=[canvas,...all('a,button',tour)].filter(el=>el.offsetWidth);
    if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
    if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
  }
});
function staticView(){
  if(entered)exit();
  const destinations={pc:'portfolio',game:'games',fan:'publications',mail:'contact',camp:'about',pet:'about'};
  const destination=destinations[location.hash.slice(8)];
  if(destination)$('#'+destination).scrollIntoView();
  body.classList.remove('interactive');stage.classList.remove('ready','turned');
  body.classList.add('static');canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');
  world=null;paintTheme();
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();staticView()});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
try {
  const sceneModule=import('./scene.js');
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
  const {mount}=await sceneModule;
  world=await mount(stage,canvas,frame);
  bindWorld();body.classList.add('interactive');syncTour();
} catch (error) {
  console.warn('3D unavailable. Showing the illustrated home page.',error);
  staticView();
}


// The CRT is a second, spatial interface to the existing project evidence.
async function showDesktop() {
  const desktop=$('.entry',panel);
  desktop.innerHTML=`
    <div class="apps" aria-label="电脑作品">
      <button data-app="route" aria-pressed="true">RouteAI</button>
      <button data-app="film" aria-pressed="false">Doopoo</button>
    </div>
    <div class="program"></div>`;
  const program=$('.program',desktop);
  const descriptions=[
    ['核对需求','武汉一日步行，预算 300 元。用一段离线记录，看看多 Agent 如何规划这一天。'],
    ['并行检索','两个研究分支分别取证，汇总出 6 个候选地点。这里使用固定示例数据。'],
    ['编排行程','从候选地点中选出黄鹤楼、户部巷和昙华林，按已检索的地点编号编排。'],
    ['校验约束','含休息在内共 345 分钟，估算 130 元。票价和路况均为离线示例。'],
    ['人工审核','流程暂停，等用户确认后再从检查点继续。屏幕上是这次示例确认的结果。']
  ];
  let mode='route',step=0;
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
    }else{
      program.innerHTML=`<h2>AI 漫剧平台</h2>
        <p>我参与了从剧本、角色到分镜和时间轴的全栈开发。平台上线后日均 500+ 次调用。</p>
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
  select('route');
}
