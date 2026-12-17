import * as T from 'three';
import {load} from './load.js';
import {pins,footprints,traveller,boat} from './wuhan.js';
import {vec,cos,sin,clean} from './shapes.js';

// A second diorama, built only when it approaches the viewport.
// Keep the route, shadow map and label projection in the same coordinate system.
export async function postcard(frame,canvas,labels) {
  const {geometry}=await load(true);
  const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!ctx)throw Error('No WebGL2');
  const renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,6,-6,.1,64);
  const key=new T.DirectionalLight(0xffeccf,2.11),hemi=new T.HemisphereLight(0xfff9ff,0xffd2b1,1.91),rim=new T.DirectionalLight(0xeaf8ff,.88);
  key.position.set(-7,11,4);rim.position.set(6,6,-6);
  key.castShadow=true;Object.assign(key.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:1,far:27});
  key.shadow.camera.updateProjectionMatrix();const shadow=frame.clientWidth<500?1024:1536;key.shadow.mapSize.set(shadow,shadow);key.shadow.normalBias=.022;key.shadow.bias=-.00021;
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:12,specular:0x171a1f});
  const model=new T.Mesh(geometry,material);
  model.castShadow=model.receiveShadow=true;
  const ferry=new T.Mesh(boat(),material),walker=new T.Mesh(traveller(),material);
  clean();
  const wake=new T.Mesh(new T.CircleGeometry(.18,14),new T.MeshBasicMaterial({color:0x984209,transparent:true,opacity:.31,depthWrite:false}));
  wake.rotation.x=-Math.PI*.5;wake.scale.y=.69;
  scene.add(key,hemi,rim,model,ferry,walker,wake);
  const trail=new T.CatmullRomCurve3(footprints.map(p=>vec(...p)));
  const nodes=pins.map(p=>vec(...p));
  const offsets=[0,0,1];
  // Locate the gateway by length, not by the number of control points.
  let closest=Infinity;
  for(let i=0;i<=120;i++){
    const d=trail.getPointAt(i/120).distanceTo(vec(...footprints[5]));
    if(d<closest){closest=d;offsets[1]=i/120}
  }
  const to=vec(0,1.045,0),eye=vec(),a=vec(),ndc=vec();
  let w,h,labelSize=30,span=10.83,t=0,prev=0,renderId=0,active=false,motion=false,invalid=true;
  let yaw=.17,pitch=.49,zoom=1,x=0,y=0,focal=0,destination=-1,at=.204,target=.204;
  let from=at,travelTime=1,travel=1;
  function resize(){
    w=frame.clientWidth;h=frame.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2.2,1512/w));
    renderer.setSize(w,h,false);span=Math.max(10.57,7.265*w/h);request();
  }
  function request(){
    invalid=true;
    if(active&&!renderId)renderId=requestAnimationFrame(render);
  }
  function render(now){
    renderId=0;if(!active||!w||!h)return;
    const dt=Math.min(.065,Math.max(.002,(now-prev)/1000));prev=now;
    if(motion)t+=dt;
    const focus=destination!==-1,still=!motion;
    const targetYaw=focus?[.29,-.045,-.28][destination]:.164+.043*sin(t*.49);
    const ease=still?1:1-Math.exp(-dt*4.9);
    const tx=focus?pins[destination][0]*.586:0;
    const mag=focus?(destination===0?1.23:1.304):1;
    yaw+=((targetYaw+x*.121)-yaw)*ease;
    pitch+=((.49+y*.078+(focus?.023:0))-pitch)*ease;
    zoom+=(mag-zoom)*ease;focal+=(tx-focal)*ease;
    if(focus) {
      travel=still?1:Math.min(1,travel+dt/travelTime);
      at=from+(target-from)*(.5-.5*cos(Math.PI*travel));
    }else if(motion)at=.5-.486*cos(t*.433+.912);
    trail.getPointAt(at,walker.position);trail.getTangentAt(at,a);
    const forward=focus?from<=target:sin(t*.433+.912)>0;
    walker.rotation.y=(focus&&travel===1)?.15:Math.atan2(a.x,a.z)+(forward?0:Math.PI);
    walker.position.y=.289+(focus&&travel===1?0:Math.abs(sin(t*9.5))*.063);
    wake.position.copy(walker.position);wake.position.y=.284;
    ferry.position.set(3.625*sin(t*.25+.482),-.096+.013*sin(t*2.7),2.12);
    ferry.rotation.y=Math.PI*.5*(1-Math.tanh(10*cos(t*.25+.482)));ferry.rotation.z=.034*sin(2.6*t);
    to.set(focal,1.045+(focus&&destination===0?.52:focus&&destination===1?-.38:0)*(zoom-1)/.304,0);
    eye.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(18).add(to);
    camera.position.copy(eye);camera.lookAt(to);
    const width=span/zoom;
    Object.assign(camera,{left:-width/2,right:width/2,top:width*h/w/2,bottom:-width*h/w/2});
    camera.updateProjectionMatrix();camera.updateMatrixWorld();renderer.render(scene,camera);
    if(labels.length&&invalid&&labels[0].offsetWidth)labelSize=labels[0].offsetWidth;
    labels.forEach((el,i)=>{
      ndc.copy(nodes[i]).project(camera);
      const margin=labelSize/2+4;
      const left=Math.max(margin,Math.min(w-margin,w*(.5+ndc.x*.5)));
      const top=Math.max(labelSize+7,h*(.5-ndc.y*.5));
      el.style.transform='translate3d('+left.toFixed(1)+'px,'+top.toFixed(1)+'px,0)';
    });
    invalid=false;
    if(motion)renderId=requestAnimationFrame(render);
  }
  const ro=new ResizeObserver(resize);ro.observe(frame);
  canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;request()});
  resize();
  return {
    update(show,animate){
      active=show;motion=animate;
      if(active&&(invalid||motion||!renderId))request();
      if(!active&&renderId){cancelAnimationFrame(renderId);renderId=0}
    },
    tilt(dx,dy){x=dx;y=dy;request()},
    focus(id){
      destination=id;from=at;target=offsets[id]??at;travel=0;
      travelTime=.55+Math.abs(target-at)*1.79;
      if(id===-1)t=(Math.acos(Math.max(-1,Math.min(1,(.5-at)/.486)))-.912)/.433;
      request();
    }
  };
}
