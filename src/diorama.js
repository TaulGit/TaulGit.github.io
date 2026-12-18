import * as T from 'three';
import { reset,group,merge,clean,box,ball,gem,cyl,rod,path,surface,rand,pick,pi,tau,sin,cos } from './shapes.js';
import { shade } from './occlusion.js';

// Only the selected miniature is resident. Camera movement needs no shadow rebuild.
const kit={reset,group,merge,clean,box,ball,gem,cyl,rod,path,surface,rand,pick,pi,tau,sin,cos};
const views={
  xihu:[.31,.466],lanes:[.382,.59],isle:[.237,.45],wuyi:[.332,.457],
  qiandao:[.42,.673],tulou:[.461,.61],wuzhen:[.423,.534],tiantai:[.204,.474]
};
export function diorama(canvas,build,print=false){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:print,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const camera=new T.OrthographicCamera(-4,4,4,-4,.1,62);
  const scene=new T.Scene();
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x172227});
  const sun=new T.DirectionalLight(0xffeed2,2.45);
  sun.position.set(-5,8,4);
  Object.assign(sun.shadow.camera,{top:4.5,bottom:-4.5,left:-4.5,right:4.5,near:2,far:19});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00024;
  sun.shadow.normalBias=.014;
  sun.castShadow=true;
  const resolution=print?2048:1024;
  sun.shadow.mapSize.set(resolution,resolution);
  const rim=new T.DirectionalLight(0xe1f4ff,1.6);
  rim.position.set(4,4,-6);
  scene.add(sun,rim,new T.HemisphereLight(0xfffaff,0xffddcc,1.84));
  let mesh,y0=0,yaw=0,pitch=0;
  function load(key,bytes){
    const geo=build(key,kit);
    shade(geo,new Uint8Array(bytes));
    if(mesh){scene.remove(mesh);mesh.geometry.dispose()}
    mesh=new T.Mesh(geo,material);
    mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
    renderer.shadowMap.needsUpdate=true;
    [yaw,pitch]=views[key];
    // Frame the current landmark at the same apparent scale as its neighbours.
    let lo=Infinity,hi=-Infinity;
    const v=geo.attributes.position.array,a=-sin(yaw)*sin(pitch),b=cos(pitch),c=-cos(yaw)*sin(pitch);
    for(let k=0;k<v.length;k+=3){
      const h=v[k]*a+v[k+1]*b+v[k+2]*c;
      lo=Math.min(lo,h);hi=Math.max(hi,h);
    }
    y0=(hi+lo)/(2*b);
  }
  function draw(turn=0,lift=0,zoom=1){
    if(!mesh)return;
    const a=yaw+turn,b=Math.min(1.315,Math.max(.088,pitch+lift));
    camera.position.set(17*sin(a)*cos(b),y0+17*sin(b),17*cos(a)*cos(b));
    camera.lookAt(0,y0,0);
    const span=3.317/zoom;
    Object.assign(camera,{left:-span,right:span,top:span,bottom:-span});
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  return {load,draw,resize(size){renderer.setSize(size,size,false)},
    dispose(){
      mesh?.geometry.dispose();material.dispose();sun.shadow.dispose();
      renderer.dispose();renderer.forceContextLoss();
    }
  };
}
