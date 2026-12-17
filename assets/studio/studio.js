const one=(sel,inEl=document)=>inEl.querySelector(sel);
const many=(sel,inEl=document)=>Array.from(inEl.querySelectorAll(sel));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const automatic=()=>!motion.matches&&!document.body.classList.contains('paused')&&!navigator.connection?.saveData;
const onPage=()=>!document.hidden&&!document.body.classList.contains('immersed')&&!one('dialog[open]');
const sources=new Set();
const refresh=()=>sources.forEach(run=>run());
function watch(el,fn,{rootMargin='0px',threshold=0}={}){
  if(!('IntersectionObserver' in window)){fn(true);return}
  const observer=new IntersectionObserver(entries=>{
    for(const event of entries)fn(event.isIntersecting&&event.intersectionRatio>=threshold,observer);
  },{rootMargin,threshold});
  observer.observe(el);
}
function toggle(buttons,active){
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(active===i)));
}
for(const el of many('.enter')){
  watch(el,shown=>{
    if(shown)el.classList.add('visible');
    el.classList.toggle('dormant',!shown);
  },{rootMargin:'6% 0px'});
}
motion.addEventListener('change',refresh);
document.addEventListener('visibilitychange',refresh);
const changes=new MutationObserver(refresh);
changes.observe(document.body,{attributes:true,attributeFilter:['class']});
for(const dialog of many('dialog')){
  changes.observe(dialog,{attributes:true,attributeFilter:['open']});
}
for(const id of ['lightbox','projection']){
  const modal=one('#'+id);
  one('button',modal).onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
}
for(const button of many('.portrait button[aria-haspopup=dialog]'))button.onclick=()=>{
  const modal=one('#lightbox'),img=one('img',modal),source=one('img',button);
  const formal=button.classList.contains('id-photo');
  modal.classList.remove('desk-fullscreen');
  modal.setAttribute('aria-label',formal?'廖望的证件照':'Taul 的头像');
  img.classList.remove('zoom');img.onclick=null;
  img.src=formal?'assets/studio/taul.webp':source.src;img.alt=source.alt;
  one('p',modal).textContent=formal?'廖望 · Taul':'Taul';
  modal.showModal();
};
for(const group of many('[data-switch]')){
  const buttons=many('button[aria-controls]',group);
  const panels=buttons.map(btn=>document.getElementById(btn.getAttribute('aria-controls')));
  function switchTo(i){
    toggle(buttons,i);
    panels.forEach((panel,index)=>{panel.hidden=index!==i});
  }
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>switchTo(i));
    button.addEventListener('keydown',event=>{
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
      event.preventDefault();
      const next=(i+(event.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;
      buttons[next].focus();switchTo(next);
    });
  });
}
for(const media of many('[data-src],[data-poster]')){
  watch(media,(near,observer)=>{
    if(!near)return;
    observer?.disconnect();
    if(media.dataset.src)media.src=media.dataset.src;
    else if(!media.poster&&!media.src)media.poster=media.dataset.poster;
  },{rootMargin:'380px 0px'});
}

// Movement of camera, boat and walker stops as soon as this section leaves view.
function wuhan(){
  const el=one('.miniature'),canvas=one('canvas',el),pinGroup=one('.pins',el);
  const pins=many('button',pinGroup),tabs=many('.itinerary button'),note=one('#stop-note');
  const notes=[note.textContent,'黄鹤楼 · 停留 90 分钟 · 步行约 20 分钟到户部巷','户部巷 · 停留 60 分钟 · 步行约 25 分钟到昙华林','昙华林 · 停留 90 分钟 · 行程最后一站'];
  let visible=false,world,loading=false,choice=-1;
  const refreshMap=()=>world?.update(visible&&onPage(),automatic());
  sources.add(refreshMap);
  function choose(i){
    choice=i;
    el.classList.toggle('looking',i>=0);
    toggle(pins,i);toggle(tabs,i+1);note.textContent=notes[i+1];
    world?.focus(i);
  }
  tabs.forEach((b,i)=>b.onclick=()=>choose(i-1));
  pins.forEach((b,i)=>b.onclick=()=>choose(choice===i?-1:i));
  watch(el,async show=>{
    visible=show;
    if(!world&&show&&!loading){
      loading=true;
      try{
        const {postcard}=await import('../sky/scene.js');
        world=await postcard(el,canvas,pins);
        if(choice>=0)world.focus(choice);
        el.classList.add('loaded');pinGroup.hidden=false;
      }catch{
        // A pre-render of the very same model and the stop selector remain usable.
        canvas.hidden=true;
      }
    }
    refreshMap();
  },{rootMargin:'110px 0px'});
  // Keep vertical swipes native, allow light orbiting on the miniature.
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{
    if(!world||!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:el.clientWidth};
    canvas.classList.add('held');
  });
  canvas.addEventListener('lostpointercapture',()=>{
    drag=null;canvas.classList.remove('held');world?.tilt(0,0);
  });
  el.addEventListener('pointermove',e=>{
    if(drag&&drag.id===e.pointerId){
      const x=Math.max(-2.8,Math.min(2.8,(e.clientX-drag.x)*7/drag.w));
      const y=Math.max(-1.2,Math.min(1.2,(e.clientY-drag.y)*3/drag.w));
      world.tilt(x,y);return;
    }
    if(!world||e.pointerType!=='mouse'||!automatic())return;
    const r=el.getBoundingClientRect();
    world.tilt((e.clientX-r.x)/r.width*2-1,(e.clientY-r.y)/r.height*2-1);
  });
  el.addEventListener('pointerleave',()=>world?.tilt(0,0));
  canvas.addEventListener('webglcontextlost',()=>{el.classList.remove('loaded');pinGroup.hidden=true});
  canvas.addEventListener('webglcontextrestored',()=>{el.classList.add('loaded');pinGroup.hidden=false});
}
wuhan();

const films={
  plan:{name:'出差前 · 语音交互示意',about:'把一句话里的日期、目的地和任务拆成逐日计划。'},
  note:{name:'出差中 · 随手记进展',about:'口述客户现场的进展，整理为待办和新机会。'},
  report:{name:'出差后 · 汇总出差报告',about:'汇总一周出差记录，生成可复查的出差报告。'},
  boundary:{name:'界线',repo:'boundary-game',about:one('.cinema-notes p').textContent},
  lane:{name:'花灯里',repo:'huadeng-lane',about:'俯瞰街区，经营拉面店。切到第一人称，逛逛自己的街。'},
  bead:{name:'拼豆魔法屋',repo:'BeadBound',about:'铺豆、熨烫，让 52 颗拼豆变成星星史莱姆。'},
  archive:{name:'编号 007',repo:'archive-007-last-handover',about:'拼回报废单，在夜班档案室里找齐七处线索。'},
  taul:{name:'Taul · 作品短片',about:'云上工作室 · AI 应用与独立游戏'}
};
const base=new URL('./',import.meta.url);
const movie=id=>new URL(id+'.mp4',base).href;
const poster=id=>new URL(id+'.webp',base).href;
const projector=one('#projection'),big=one('video',projector);
let returnPlayer=null;
// Media loading resets playbackRate to defaultPlaybackRate, including on iOS.
function setRate(video,rate){
  video.defaultPlaybackRate=rate;
  video.playbackRate=rate;
}
function project(id,player=null){
  const f=films[id];returnPlayer=player;
  projector.classList.toggle('portrait-film',!f.repo&&id!=='taul');
  one('strong',projector).textContent=f.name;
  one('p',projector).textContent=(id==='taul'?'':f.repo?'实机录像 · ':'功能演示 · ')+f.about;
  big.setAttribute('aria-label',f.name);
  if(id!=='taul')big.poster=poster(id);else big.removeAttribute('poster');
  setRate(big,player?.defaultPlaybackRate||1);
  big.src=movie(id);
  if(player)big.currentTime=player.currentTime;
  projector.showModal();
  big.play().catch(()=>{});
}
projector.addEventListener('close',()=>{
  if(returnPlayer&&returnPlayer.readyState>0)returnPlayer.currentTime=big.ended?0:big.currentTime;
  returnPlayer=null;big.pause();big.removeAttribute('src');big.load();refresh();
});
for(const link of many('[data-reel]'))link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();project('taul');
};
function player(el){
  const video=one('video',el),bar=one('input',el),control=one('.playback',el);
  const options=many('[data-film]',el),cinema=one('.cinema-notes',el);
  let index=0,id=options[index].dataset.film,preference=null,visible=false,seeking=false;
  const mode=()=>{
    const playing=!video.paused&&!video.ended;
    el.classList.toggle('playing',playing);
    const action=playing?'暂停':'播放';
    control.title=action;control.setAttribute('aria-label',action+films[id].name);
  };
  const progress=()=>{
    const percent=video.duration?video.currentTime/video.duration:0;
    el.style.setProperty('--progress',String(percent));
    if(!seeking)bar.value=percent*100;
  };
  const rateButton=one('.speed',el);
  if(rateButton){
    const updateRate=fast=>{
      setRate(video,fast?2:1);
      const action=fast?'切换到原速':'切换到 2 倍速';
      rateButton.textContent=fast?'2×':'1×';
      rateButton.title=action;
      rateButton.setAttribute('aria-label','当前 '+(fast?'2 倍速':'原速')+'，'+action);
    };
    updateRate(true);
    rateButton.onclick=()=>updateRate(video.defaultPlaybackRate!==2);
  }
  function playIfNeeded(){
    if(visible&&onPage()&&(preference??automatic())){
      if(video.src!==movie(id)){video.src=movie(id);if(id==='plan')video.currentTime=1}
      if(video.paused)video.play().catch(mode);
    }else video.pause();
  }
  function select(n,direct=true){
    index=n;id=options[index].dataset.film;
    const f=films[id];video.pause();el.dataset.active=id;
    video.setAttribute('aria-label',f.name+(f.repo?' · 游戏实机录像':' · 功能演示'));
    if(cinema){
      one('p',cinema).textContent=f.about;
      one('a',cinema).href='https://github.com/TaulGit/'+f.repo;
    }
    toggle(options,n);
    video.poster=poster(id);video.src=movie(id);
    if(direct){preference=true;visible=true}
    el.style.setProperty('--progress',0);bar.value=0;mode();playIfNeeded();
  }
  const flip=()=>{
    preference=video.paused;
    if(preference)visible=true;
    playIfNeeded();
  };
  video.addEventListener('play',mode);video.addEventListener('pause',mode);
  video.addEventListener('timeupdate',progress);
  video.addEventListener('ended',()=>{
    if(!cinema&&automatic()&&preference===null)select((index+1)%options.length,false);
    else if(automatic()&&cinema&&preference===null){video.currentTime=0;playIfNeeded()}
    else{preference=false;mode()}
  });
  options.forEach((btn,i)=>btn.addEventListener('click',()=>select(i)));
  control.onclick=flip;video.onclick=flip;
  bar.oninput=()=>{
    seeking=true;
    const fraction=bar.value/100;
    el.style.setProperty('--progress',String(fraction));
    const set=()=>{if(video.duration)video.currentTime=bar.value/100*video.duration};
    if(video.readyState)set();
    else{if(!video.src)video.src=movie(id);video.preload='metadata';video.onloadedmetadata=set}
  };
  bar.onchange=()=>{seeking=false;progress()};
  one('.bigger',el).onclick=()=>project(id,video);
  sources.add(playIfNeeded);mode();
  watch(video,show=>{visible=show;playIfNeeded()},{threshold:rateButton ? .46 : .23});
}
many('[data-player]').forEach(player);

// An illustrative failover trace. No model requests or production endpoints.
function routing(){
  const frame=one('.screen-stage'),modes=many('.modes button',frame),ui=one('.router',frame);
  const stages=[
    ['请求中','待命','分发到首选模型，等待结果。'],
    ['超时 · 重试','待命','等待后重试，逐次延长间隔。'],
    ['重试失败','请求中','达到重试上限，改用备用模型。'],
    ['暂不可用','已返回','备用模型返回结果，创作流程继续。']
  ];
  let timer;
  function step(i){
    clearTimeout(timer);
    ui.dataset.step=i;
    one('.model-a b',ui).textContent=stages[i][0];
    one('.model-b b',ui).textContent=stages[i][1];
    one('.sim-message',ui).textContent=stages[i][2];
    if(i<3)timer=setTimeout(()=>step(i+1),[1490,2400,1910][i]);
  }
  function show(sim){
    clearTimeout(timer);ui.hidden=!sim;
    frame.classList.toggle('running',sim);
    toggle(modes,+sim);
    if(sim)step(0);
  }
  modes.forEach((b,i)=>b.onclick=()=>show(i===1));
  one('.rerun').onclick=()=>step(0);
  const original=one('.workspace>img',frame);
  function enlarge(){
    const modal=one('#lightbox'),img=one('img',modal);
    modal.setAttribute('aria-label','Doopoo 创作界面');
    modal.classList.add('desk-fullscreen');img.classList.remove('zoom');
    img.src=original.src;img.alt=original.alt;
    img.onclick=()=>img.classList.toggle('zoom');
    one('p',modal).textContent='Doopoo · 点击图片缩放';
    modal.showModal();
  }
  one('.pop-desk',frame).onclick=enlarge;original.onclick=enlarge;
  if(matchMedia('(max-width:873px)').matches){
    show(true);clearTimeout(timer);
    let seen=false;
    watch(frame,visible=>{
      if(!visible||seen||ui.hidden)return;
      seen=true;step(automatic()?0:3);
    },{threshold:.36});
  }
}
routing();

// Small, literal samples. Display names are shortened, classification codes
// dropped. The decorative background is separate from the four actual links.
function graph(){
  const samples=[
    ['杭州西湖风景名胜区','浙江','5A','水域景观','游憩湖区'],
    ['福州市三坊七巷历史文化街区景区','福建','5A','建筑与设施','文化活动场所'],
    ['厦门市鼓浪屿旅游区','福建','5A','人文活动','人文景观综合体']
  ];
  const buttons=many('.places button'),graph=one('.network');
  for(const [i,b] of buttons.entries())b.onclick=()=>{
    const [name,...nodes]=samples[i],short=b.textContent;
    toggle(buttons,i);
    one('.sample').textContent=name+' · 选取 4 条关系';
    one('#graph-title').textContent=name+'，位于'+nodes[0]+'，评级 '+nodes[1]+'，属于'+nodes.slice(2).join('和');
    one('#node-name').textContent=short;
    many('.branch .value').forEach((text,n)=>{
      text.textContent=nodes[n];
      text.style.fontSize=nodes[n].length>5?'13px':nodes[n].length>4?'16px':'';
    });
    graph.classList.remove('pop');graph.getBoundingClientRect();graph.classList.add('pop');
  };
  const field=one('.starmap');
  field.setAttribute('aria-hidden','true');
  let seed=341;
  const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const make=(name,attrs)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    field.append(node);
  };
  const pts=[];
  for(let i=0;i<79;i++){
    const angle=random()*Math.PI*2;
    const r=130+random()*181;
    const x=Math.round(260+r*Math.cos(angle)),y=Math.round(166+r*.71*Math.sin(angle));
    for(const p of pts)if(Math.hypot(x-p.x,y-p.y)<61)make('path',{d:'M'+x+' '+y+'L'+p.x+' '+p.y});
    pts.push({x,y});
    make('circle',{cx:x,cy:y,r:random()*2.5+.77});
  }
}
watch(one('.atlas'),(near,observer)=>{
  if(near){observer?.disconnect();graph()}
},{rootMargin:'320px'});
