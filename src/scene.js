import * as T from 'three';
import { load } from './load.js';
import { sin,cos,reset,group,vec,merge,gem,rand,clean } from './shapes.js';
import { balloon,blades } from './props.js';
import { outcrop } from './terrain.js';
import { terminal,waterfall,lights } from './animation.js';

export async function mount(stage,canvas,onFrame=()=>{}) {
  const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!ctx) throw Error('WebGL2 unavailable');
  const model=load();
  const renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene(), root=group(scene),camera=new T.OrthographicCamera(-6,6,6,-6,.1,80);
  const sun=new T.DirectionalLight(0xffefd4,2.32),hemi=new T.HemisphereLight(0xfffaff,0xffddd6,1.83),rim=new T.DirectionalLight(0xfff3d8,1.14);
  sun.position.set(-7,10,5);
  rim.position.set(3,4,-7);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{top:6.3,bottom:-6.3,left:-6.3,right:6.3,near:1,far:29});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00022;
  sun.shadow.normalBias=.021;
  scene.add(sun,hemi,rim);
  const {geometry,anchors}=await model;
  reset();
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x1a1c22});
  const mist={value:new T.Color(0xb2ddff)};
  material.onBeforeCompile=shader=>{
    shader.uniforms.mist=mist;
    shader.vertexShader='varying float height;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n height=(modelMatrix*vec4(transformed,1.)).y;');
    shader.fragmentShader='varying float height; uniform vec3 mist;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight=mix(outgoingLight,mist,.174*(1.-smoothstep(-4.35,-.64,height)));\n#include <opaque_fragment>');
  };
  const solid=new T.Mesh(geometry,material);
  solid.castShadow=solid.receiveShadow=true;
  root.add(solid);
  const rotor=new T.Mesh(merge(blades()),material);
  rotor.position.set(0,4.157,.36);
  rotor.applyMatrix4(anchors.fan);
  rotor.rotation.reorder('YXZ');
  root.add(rotor);
  const paint=terminal(root,anchors.pc),flow=waterfall(root),illuminate=lights(root);
  const air=new T.Mesh(merge(balloon()),material);
  air.scale.setScalar(.392);
  scene.add(air);
  const flotsam=[];
  for(const [x,y,z,s] of [[-4.96,-1.68,1.33,.433],[5.33,-.722,-1.75,.399],[-4.915,.91,-3.72,.231]]) {
    const m=new T.Mesh(merge(outcrop(null,0,0,0,1)),material);
    m.scale.setScalar(s);
    m.position.set(x,y,z);
    root.add(m);
    flotsam.push({m,y});
  }
  const rocks=group();
  for(let i=0;i<25;i++){
    const a=i*2.4, r=rand(.047,.196), f=rand(.78,1.101);
    gem(rocks,[0xa36a46,0x77454c,0x876256,0xaa6e56][i%4],4.76*f*sin(a),rand(-2.45,-.918),3.47*f*cos(a),r,r*1.12,r);
  }
  const drift=new T.Mesh(merge(rocks),material);root.add(drift);
  clean();
  const anchors3D={
    pc:vec(0,2.31,1.54).applyMatrix4(anchors.pc),
    pet:vec(-.4,.27,.34).applyMatrix4(anchors.pet),
    game:vec(0,.12,.27).applyMatrix4(anchors.game),
    mail:vec(0,1.18,.54).applyMatrix4(anchors.mail),
    fan:vec(0,4.16,.51).applyMatrix4(anchors.fan),
    camp:vec(-.46,.91,-2.95)
  };
  const state={yaw:0,pitch:.366,zoom:.956,target:vec(0,1.013,0),night:0,cx:.5,cy:.5,frame:1,x:0,y:0,mood:'',active:true};
  let W,H,aspect,ready=false,view=true,elapsed=0,last=performance.now(),dirty=true;

  const still=()=>!state.active||stage.dataset.freeze==='yes';
  const setSize=()=>{
    W=stage.clientWidth; H=stage.clientHeight;
    aspect=W/H;
    if(!W||!H)return;
    renderer.setPixelRatio(Math.min(2048/Math.max(W,H),Math.max(W<550?1.8:1.27,devicePixelRatio),2));
    renderer.setSize(W,H,false);
    dirty=true;
  };
  const ob=new ResizeObserver(setSize);ob.observe(stage);setSize();
  new IntersectionObserver(([e])=>{view=e.isIntersecting;last=performance.now();dirty=true}).observe(stage);
  const color=new T.Color();
  const mix=(c,a,b,f)=>c.set(a).lerp(color.set(b),f);
  function draw(now) {
    requestAnimationFrame(draw);
    if(!view||!W||!H||document.hidden)return;
    const dt=Math.min(.084,(now-last)/1000);
    if(!dirty && dt<1/53)return;
    last=now;
    const isStill=still();
    const dark=document.documentElement.dataset.theme==='dark'?1:0;
    if(!isStill&&state.active) elapsed+=dt;
    const t=elapsed;
    if(!ready||isStill||Math.abs(state.night-dark)<.002) state.night=dark;
    else state.night+=(dark-state.night)*(1-Math.exp(-dt*7.9));
    const f=state.night;
    mix(mist.value,0xb2ddff,0x5164be,f);
    const changed=onFrame(state,dt,isStill);
    if(!dirty&&ready&&(!state.active||isStill)&&!changed&&f===dark&&f===state.lastTheme)return;
    state.lastTheme=f;
    dirty=false;
    mix(hemi.color,0xc8e5ff,0x8aa1ff,f);mix(hemi.groundColor,0xefddff,0xb68eeb,f);
    mix(sun.color,0xffeedb,0x9abaff,f);mix(rim.color,0xfff5de,0x96caff,f);
    hemi.intensity=1.8-.46*f;sun.intensity=2.68-.83*f;rim.intensity=1.26+1.17*f;
    const a=state.yaw,b=state.pitch;
    camera.position.set(sin(a)*cos(b)*22,sin(b)*22,cos(a)*cos(b)*22).add(state.target);
    camera.lookAt(state.target);
    const span=12.2*state.frame/state.zoom;
    camera.top=span*state.cy/aspect;camera.bottom=camera.top-span/aspect;
    camera.left=-span*state.cx;camera.right=camera.left+span;
    camera.zoom=1;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    rotor.rotation.z=.47-t*.608;
    for(const [i,item] of flotsam.entries()) item.m.position.y=item.y+.118*sin(t*.62+i*4);
    drift.position.y=.127*sin(t*.85);
    // The balloon stays above the skyline as the island turns.
    air.position.set(-4.397+.258*sin(t*.3),2.93+.167*sin(t*.69),-2.97).applyAxisAngle(vec(0,1,0),a);
    air.rotation.set(-.14*sin(t*.51),t*.106,.092*sin(t*.63));
    root.position.y=.063*sin(t*.815);
    paint(t,state.x,state.y,state.mood,state.display);flow(t,f);illuminate(t,f);
    renderer.render(scene,camera);
    if(!ready){ready=true;stage.classList.add('ready')}
  }
  await renderer.compileAsync(scene,camera);
  draw(performance.now());
  const ray=new T.Raycaster();
  return {
    state, anchors:anchors3D, resize:setSize, invalidate(){dirty=true},
    project(id) {
      const p=anchors3D[id].clone().add(root.position).project(camera);
      return [(1+p.x)*W/2,(1-p.y)*H/2,p.z];
    },
    hit(x,y) {
      ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),camera);
      let hit;
      const threshold={pet:.81,game:.96,mail:.843,fan:1.59,pc:2.03,camp:1.09};
      for(const id of ['pet','mail','game','fan','camp','pc']) {
        const pos=anchors3D[id].clone().add(root.position);
        if(ray.ray.distanceToPoint(pos)>threshold[id])continue;
        if(hit===undefined) hit=ray.intersectObject(solid,false)[0]||null;
        if(!hit||hit.distance>pos.distanceTo(ray.ray.origin)-threshold[id])return id;
      }
      return '';
    }
  };
}
export {postcard} from './postcard.js';
