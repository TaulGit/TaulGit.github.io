import * as T from 'three';
import { load } from './load.js';
import { sin,cos,reset,group,vec,merge,gem,rand,clean } from './shapes.js';
import { balloon,blades } from './props.js';
import { outcrop } from './terrain.js';
import { terminal,waterfall,lights,handheldScreen } from './animation.js';

export async function mount(stage,canvas,onFrame=()=>{},prepared,signal) {
  const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!ctx) throw Error('WebGL2 unavailable');
  const model=load(false,prepared);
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
  const mobile=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<850;
  const shadowSize=mobile?1024:2048;
  sun.shadow.mapSize.set(shadowSize,shadowSize);
  sun.shadow.bias=-.00022;
  sun.shadow.normalBias=.021;
  scene.add(sun,hemi,rim);
  const {geometry,anchors,parts}=await model;
  if(signal?.aborted){renderer.dispose();return}
  reset();
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x1a1c22});
  const mist={value:new T.Color(0xb2ddff)};
  // One mesh, one draw. Compare a neutral modelling material with the finished island.
  const cut={value:0},catMotion={value:new T.Vector3()};
  // Only these contiguous vertex ranges move. Keep the one-draw island intact.
  const range=name=>'gl_VertexID>='+parts[name][0]+' && gl_VertexID<'+parts[name][1];
  const blink={value:0},mapReady={value:0};
  const coatReady={value:0};
  const coatMap={value:new T.TextureLoader().load(new URL('tabby.webp',import.meta.url).href,texture=>{
    if(signal?.aborted){texture.dispose();return}
    texture.colorSpace=T.SRGBColorSpace;
    coatReady.value=1;request();
  },undefined,()=>{})};
  const map={value:new T.TextureLoader().load(new URL('tangyuan.webp',import.meta.url).href,texture=>{
    if(signal?.aborted){texture.dispose();return}
    texture.colorSpace=T.SRGBColorSpace;
    mapReady.value=1;request();
  },undefined,()=>{})};
  material.onBeforeCompile=shader=>{
    shader.uniforms.mist=mist;shader.uniforms.uCut=cut;
    if(anchors.head&&parts?.fur&&parts?.body&&parts?.tail){
      const local={value:anchors.head.clone().invert()};
      shader.uniforms.uFlank={value:anchors.pet.clone().invert()};
      shader.uniforms.uFurMap=coatMap;
      shader.uniforms.uFurReady=coatReady;
      shader.uniforms.uNap=catMotion;
      shader.uniforms.uFace=map;
      shader.uniforms.uReady=mapReady;
      shader.uniforms.uLocal=local;
      shader.uniforms.uBlink=blink;
      shader.vertexShader='uniform vec3 uNap; uniform mat4 uLocal; uniform mat4 uFlank; uniform float uBlink; varying vec3 vFace;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vFace=vec3(0.,0.,-1.);
        if(${range('body')}){
          vec3 localPet=(uFlank*vec4(position,1.)).xyz;
          vFace=vec3((localPet.xy-vec2(.206,.273))/vec2(1.534,.846)+.5,-2.);
          transformed.y+=uNap.x*smoothstep(3.88,4.4,position.y);
        }
        if(gl_VertexID>=${parts.fur[0]} && gl_VertexID<${Math.max(parts.trim[1],parts.glint[1])}){
          vec3 p=(uLocal*vec4(position,1.)).xyz;
          if(${range('fur')}) vFace=p;
          float close=uBlink*max(0.,1.-length(vec2(abs(p.x)-.182,p.y)*vec2(9.,8.)));
          transformed+=vec3(uNap.y*.014,uNap.x*.45+uNap.y*(.027+p.z*.12),-uNap.y*.12*p.y);
          if(p.z>.20) transformed.z-=.059*close;
          if(${range('glint')})transformed.z-=.23*uBlink;
        }
        if(${range('bib')}) vFace=vec3((uFlank*vec4(position,1.)).xy,-4.);
        if(${range('tail')}){
          vFace=vec3((uFlank*vec4(position,1.)).xy,-3.);
          float curl=1.-smoothstep(3.34,4.08,position.y);
          transformed.x+=curl*uNap.z;
          transformed.y+=curl*uNap.y*.05;
        }`);
      shader.fragmentShader='uniform sampler2D uFace; uniform sampler2D uFurMap; uniform float uFurReady; uniform float uBlink; uniform float uReady; varying vec3 vFace;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(vFace.z< -2.5 && uFurReady>.5){
          vec2 source=vFace.z< -3.5?vec2(.45,.57)+vec2(.48,.93)*vFace.xy:vec2(.11,.55)+vec2(.37,.54)*vFace.xy;
          vec3 grain=texture2D(uFurMap,source).rgb;
          if(vFace.z< -3.5)diffuseColor.rgb*=.894+.44*grain;
          else diffuseColor.rgb=mix(diffuseColor.rgb,grain,.29)*(.84+.59*grain);
        }else if(vFace.z< -1.5 && uFurReady>.5){
          vec3 fur=texture2D(uFurMap,vFace.xy).rgb;
          float bib=1.-smoothstep(.18,.36,vFace.x-.058*vFace.y);
          diffuseColor.rgb=mix(fur,vec3(.966,.94,.89),max(bib,1.-smoothstep(.035,.31,vFace.y)));
        }
        if(vFace.z>-.6 && uFurReady>.5){
          vec2 crown=vec2(.49+.52*vFace.x,.55+.57*vFace.y);
          vec3 mantle=texture2D(uFurMap,crown).rgb;
          vec3 back=mix(mantle*.91+vec3(.034,.031,.027),vec3(.905,.881,.826),1.-smoothstep(-.197,-.107,vFace.y));
          diffuseColor.rgb=mix(diffuseColor.rgb,back,(1.-smoothstep(.048,.151,vFace.z))*.92);
        }
        if(vFace.z>-.01 && uReady>.5){
          vec2 uv=vec2(.5,.45)+vFace.xy*(518./600.);
          vec2 e=vec2(abs(vFace.x-.002)-.182,vFace.y-.003);
          float radius=length(e*vec2(9.6,11.9));
          float line=e.y-.021*(e.x*10.)*(e.x*10.);
          float lid=uBlink*(1.-smoothstep(.86,1.28,radius));
          vec2 st=uv;
          st.y+=smoothstep(.0,.8,lid)*sign(line)*.083*(1.-smoothstep(.14,1.23,radius));
          vec3 pigment=texture2D(uFace,st).rgb;
          pigment=mix(pigment,vec3(.027,.021,.017),smoothstep(.3,.95,lid)*(1.-smoothstep(.002,.012,abs(line))));
          pigment*=1.-.155*(1.-smoothstep(.79,1.17,radius))*smoothstep(.007,.06,e.y);
          float front=smoothstep(.001,.135,vFace.z+.041*smoothstep(.23,.32,vFace.y));
          diffuseColor.rgb=mix(diffuseColor.rgb,pigment*1.115,front);
        }`);
    }
    shader.vertexShader='varying float height;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n height=(modelMatrix*vec4(transformed,1.)).y;');
    shader.fragmentShader='varying float height; uniform vec3 mist; uniform float uCut;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        if(gl_FragCoord.x<uCut){
          float tone=sqrt(max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));
          diffuseColor.rgb=vec3(.57,.65,.76)*(.69+.31*tone);
        }`)
      .replace('#include <opaque_fragment>',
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
  const reel=handheldScreen(root,anchors.game);
  // Screen graphics, water and lamps only exist on the finished side of the cut.
  root.traverse(item=>{
    if(!item.isMesh||item.material===material)return;
    item.material.onBeforeCompile=shader=>{
      shader.uniforms.uCut=cut;
      shader.fragmentShader='uniform float uCut;\n'+shader.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,m=>m+' if(gl_FragCoord.x<uCut) discard;');
    };
  });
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
  let quality=1,slow=0,animId=0;
  // The atlas owns a second context. Don't render the island under any modal.
  let covered=!!document.querySelector('dialog[open]');
  const coverObserver=new MutationObserver(()=>{
    covered=!!document.querySelector('dialog[open]');
    if(!covered){last=performance.now();request()}
  });
  for(const modal of document.querySelectorAll('dialog')){
    coverObserver.observe(modal,{attributes:true,attributeFilter:['open']});
  }
  function request(){
    dirty=true;
    if(ready&&!animId&&view&&!covered&&!document.hidden)animId=requestAnimationFrame(draw);
  }
  const setSize=()=>{
    W=stage.clientWidth; H=stage.clientHeight;
    aspect=W/H;
    if(!W||!H)return;
    const cap=mobile?1480:2200;
    const ratio=Math.min(cap/Math.max(W,H),Math.max(W<550?1.8:1.27,devicePixelRatio),2)*quality;
    renderer.setDrawingBufferSize(W,H,ratio);
    request();
  };
  const ob=new ResizeObserver(setSize);ob.observe(stage);setSize();
  const inView=new IntersectionObserver(([e])=>{view=e.isIntersecting;last=performance.now();if(view)request()});
  inView.observe(stage);
  document.addEventListener('visibilitychange',()=>{last=performance.now();request()},{signal});
  const theme=new MutationObserver(request);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  signal?.addEventListener('abort',()=>{
    ready=false;view=false;
    cancelAnimationFrame(animId);
    ob.disconnect();inView.disconnect();theme.disconnect();coverObserver.disconnect();
    coatMap.value.dispose();map.value.dispose();renderer.dispose();
  },{once:true});
  const color=new T.Color();
  const mix=(c,a,b,f)=>c.set(a).lerp(color.set(b),f);
  function draw(now) {
    animId=0;
    if(!view||!W||!H||covered||document.hidden)return;
    const dt=Math.max(0,Math.min(.084,(now-last)/1000));
    if(!dirty&&dt<1/(mobile?38:68)){animId=requestAnimationFrame(draw);return}
    if(ready&&elapsed>1&&mobile&&quality>.72&&!still()){
      slow=Math.max(0,slow+(dt>.048?1:-.5));
      if(slow>15){quality=Math.max(.72,quality-.14);slow=0;setSize()}
    }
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
    if(!dirty&&ready&&isStill&&!changed&&f===dark&&f===state.lastTheme)return;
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
    const pet=state.patAt==null||isStill?0:Math.max(0,1-(now-state.patAt)/1300);
    const happy=pet*Math.sin((1-pet)*Math.PI*2.4);
    const phase=(t+1.1)%5.8;
    blink.value=isStill?0:Math.max(Math.exp(-(((phase-.18)/.087)**2)),Math.min(1,pet*2,(1-pet)*7));
    catMotion.value.set(.014*sin(t*2.14),happy,.039*sin(t*1.67)+happy*.196);
    rotor.rotation.z=.47-t*.608;
    for(const [i,item] of flotsam.entries()) item.m.position.y=item.y+.118*sin(t*.62+i*4);
    drift.position.y=.127*sin(t*.85);
    // The balloon stays above the skyline as the island turns.
    air.position.set(-4.397+.258*sin(t*.3),2.93+.167*sin(t*.69),-2.97).applyAxisAngle(vec(0,1,0),a);
    air.rotation.set(-.14*sin(t*.51),t*.106,.092*sin(t*.63));
    root.position.y=.063*sin(t*.815);
    paint(t,state.x,state.y,state.mood,state.display);reel(state.cartridge);flow(t,f);illuminate(t,f);
    cut.value=(state.split||0)*canvas.width;
    renderer.render(scene,camera);
    if(!stage.classList.contains('ready')){ready=true;stage.classList.add('ready')}
    if(!isStill&&!animId)animId=requestAnimationFrame(draw);
  }
  await renderer.compileAsync(scene,camera);
  if(signal?.aborted)return;
  // The island may finish loading while a deep link is already below it.
  if(view&&!covered&&!document.hidden)draw(performance.now());
  else ready=true;
  const ray=new T.Raycaster();
  return {
    state, anchors:anchors3D, resize:setSize, invalidate:request,
    triangles:geometry.index.count/3,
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
export {diorama} from './diorama.js';
