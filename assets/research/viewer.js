// Load geometry and WebGL only when a visitor opens a scene.
export function createViewer(stage){
  const el=q=>stage.querySelector(q);
  const frame=el('.scene-frame'),canvas=document.createElement('canvas');
  const hint=el('.orbit-hint span');
  const abort=new AbortController(),pointers=new Map();
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const still=()=>motion.matches||document.body.classList.contains('paused');
  const cap=(n,min,max)=>Math.min(max,Math.max(min,n));
  const on=(el,event,fn,options)=>el.addEventListener(event,fn,{...options,signal:abort.signal});
  let world,request,pending=0,raf=0,last=0,ready=false,disabled=false;
  let yaw=0,turn=0,pitch=0,lift=0,scale=1,zoom=1,step=0,pinch=0;
  const enabled=()=>!disabled&&ready&&!abort.signal.aborted;
  canvas.tabIndex=-1;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-describedby','orbit-hint');
  frame.replaceChildren(canvas);

  function draw(t){
    raf=0;
    if(!enabled())return;
    const dt=cap((t-last)/1000,.001,.06);
    last=t;
    const k=still()?1:1-Math.exp(-dt*(pointers.size?39:12));
    if(!pointers.size&&!still()&&Math.abs(step)>.014){
      turn+=step*dt;
      step*=Math.exp(-dt*6.6);
    }
    yaw+=(turn-yaw)*k;pitch+=(lift-pitch)*k;scale+=(zoom-scale)*k;
    world.draw(yaw,pitch,scale);
    if(Math.abs(yaw-turn)+Math.abs(lift-pitch)+Math.abs(zoom-scale)>.0004)refresh();
  }
  function refresh(){
    if(!raf&&enabled())raf=requestAnimationFrame(draw);
  }
  function size(){
    if(!world)return;
    const px=Math.ceil(frame.clientWidth*devicePixelRatio);
    world.resize(cap(px,460,1152));refresh();
  }
  function magnify(value){
    zoom=cap(value,.77,1.64);
    el('.nearer').disabled=zoom>=1.64;el('.further').disabled=zoom<=.77;
    refresh();
  }
  function reset(){turn=lift=step=0;magnify(1)}
  function distance(){
    const [a,b]=pointers.values();
    return Math.max(9,Math.hypot(a.x-b.x,a.y-b.y));
  }
  on(canvas,'pointerdown',e=>{
    if(!enabled()||e.button!==0||pointers.size>=2)return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});
    canvas.setPointerCapture(e.pointerId);
    if(pointers.size===2)pinch=zoom/distance();
    step=0;canvas.classList.add('grabbing');
  });
  on(canvas,'pointermove',e=>{
    const p=pointers.get(e.pointerId);
    if(!p||!enabled())return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y,dt=Math.max(9,e.timeStamp-p.t);
    p.x=e.clientX;p.y=e.clientY;p.t=e.timeStamp;
    if(pointers.size===2){magnify(pinch*distance());return}
    const delta=-dx*5.1/frame.clientWidth;
    turn+=delta;
    lift=cap(lift+dy*2.62/frame.clientWidth,-.47,.776);
    step=cap(.5*step+.5*delta*1000/dt,-4.7,4.7);
    refresh();
  });
  const release=e=>{
    const point=pointers.get(e.pointerId);
    if(!point)return;
    if(e.timeStamp-point.t>93||pointers.size>1)step=0;
    pointers.delete(e.pointerId);
    if(!pointers.size)canvas.classList.remove('grabbing');
    refresh();
  };
  for(const type of ['pointercancel','pointerup','lostpointercapture'])on(canvas,type,release);
  on(canvas,'wheel',e=>{
    if(!enabled()||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    magnify(zoom*Math.exp(-cap(e.deltaY,-127,127)*.00173));
  },{passive:false});
  on(canvas,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const action={ArrowLeft:()=>turn-=.285,ArrowRight:()=>turn+=.285,
      ArrowUp:()=>lift=Math.min(.77,lift+.145),ArrowDown:()=>lift=Math.max(-.47,lift-.145),
      '+':()=>magnify(zoom*1.16),'=':()=>magnify(zoom*1.16),'-':()=>magnify(zoom/1.16),Home:reset,'0':reset}[e.key];
    if(action){step=0;action();e.preventDefault();refresh()}
  });
  on(el('.nearer'),'click',()=>magnify(zoom*1.18));
  on(el('.further'),'click',()=>magnify(zoom/1.18));
  on(el('.home-view'),'click',reset);
  on(canvas,'dblclick',reset);
  function fallback(){
    ready=false;disabled=true;stage.classList.remove('rendered');
    canvas.tabIndex=-1;stage.classList.add('flat');
    hint.textContent='模型预览';
  }
  on(canvas,'webglcontextlost',fallback);
  const resize=new ResizeObserver(size);
  resize.observe(frame);
  async function show(place){
    const id=++pending;
    if(disabled)return;
    ready=false;pointers.clear();canvas.classList.remove('grabbing');
    stage.classList.remove('rendered');
    request?.abort();request=new AbortController();
    const signal=request.signal;
    hint.textContent='载入模型…';
    canvas.setAttribute('aria-label',place.name+'微缩模型，方向键旋转，加减键缩放，Home 复位');
    try{
      if(!world&&!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return fallback();
      const [{diorama},{makeSight},light]=await Promise.all([
        import('../sky/scene.js'),import('./sights.js'),
        fetch(new URL('places/'+place.key+'.bin',import.meta.url),{signal})
          .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
      ]);
      if(pending!==id||signal.aborted)return;
      if(!world){
        world=diorama(canvas,makeSight);
        size();
      }
      world.load(place.key,light);
      ready=true;last=performance.now();
      yaw=still()?0:-.29;pitch=still()?0:.065;scale=still()?1:.97;
      reset();
      world.draw(yaw,pitch,scale);
      canvas.tabIndex=0;
      stage.classList.add('rendered');
      hint.textContent='拖动旋转';
    }catch{
      if(id===pending&&!signal.aborted)fallback();
    }
  }
  function dispose(){
    pending++;ready=false;abort.abort();request?.abort();
    resize.disconnect();cancelAnimationFrame(raf);
    world?.dispose();frame.replaceChildren();
    hint.textContent='拖动旋转';
  }
  return {show,dispose};
}
