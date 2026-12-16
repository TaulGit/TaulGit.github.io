// Static three-quarter view for the contact section. Reuses the opening model.
import * as T from 'three';
import { reset,group,merge,box,gem,ball,cyl,rod,rand,pick,pi,cos,sin } from './shapes.js';
import {mailbox} from './props.js';

export function paint(canvas){
  reset();
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(1160,1100,false);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1.48,1.48,1.403,-1.403,.1,40);
  cam.position.set(0,3.92,8);cam.lookAt(0,.71,0);
  const g=group();
  const mail=mailbox(g);mail.position.set(.09,.011,-.1);mail.rotation.y=-.632;
  for(let i=0;i<13;i++) {
    const a=i*pi*2/13;
    const c=pick([0xb07543,0x88513c,0x935631,0x9e6542,0xd4934a]);
    gem(g,c,cos(a)*.78,-.21,.622*sin(a),.284,rand(.18,.412),.297);
    gem(g,pick([0x66ae17,0x69bc2d,0x9ace16]),.854*cos(a),-.033,.666*sin(a),.295,.13,.212);
  }
  cyl(g,0x97cc2c,0,-.099,0,.964,.257,.844,15);
  cyl(g,0xa9d936,0,.018,0,.796,.067,.856,15);
  for(let i=0;i<21;i++) {
    const x=rand(-.9,.91),z=rand(.206,.64);
    if(Math.abs(x)<.315||x*x+z*z>.86)continue;
    const h=rand(.088,.312);gem(g,pick([0x318f34,0x80ad11,0x81c825]),x,h*.445,z,.117,h*.67,.128);
    if(i%3===2){
      for(let j=0;j<5;j++)ball(g,0xfffcdf,x+.048*cos(j*1.257),h+.058+.048*sin(j*1.257),z,.035);
      ball(g,0xffaa19,x,h+.062,z+.014,.036);
    }
  }
  for(const [x,z,h] of [[-.69,-.148,.71],[.771,-.287,.921],[-.39,-.53,.578]]) {
    cyl(g,0x92562b,x,h*.314,z,.058,h*.621);
    gem(g,0x358532,x,h*.682,z,.238,.279,.213);
    gem(g,0x7abe29,x,h*.86,z,.186,.237,.193);
  }
  const e=group(g,-.886,1.73,.351,.24,-.223,-.268);
  box(e,0xfff9d9,0,0,0,.551,.355,.081,.031);
  for(const sign of [-1,1]) {
    rod(e,0xe99e59,[.244*sign,.133,.045],[0,-.059,.046],.012);
    rod(e,0xe99e59,[.237*sign,-.146,.045],[.086*sign,.007,.046],.009);
  }
  ball(e,0xf04724,0,-.056,.062,.054,.054,.019);
  const solid=new T.Mesh(merge(g),new T.MeshPhongMaterial({vertexColors:true,shininess:22,specular:0x1d1a1a}));
  solid.receiveShadow=solid.castShadow=true;
  const sun=new T.DirectionalLight(0xffe9bf,2.5);sun.position.set(-6,9,4);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-2,right:2,top:2.2,bottom:-2,near:1,far:21});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.008;
  const rim=new T.DirectionalLight(0xfff3df,1.33);rim.position.set(4,3,-4);
  scene.add(solid,sun,rim,new T.HemisphereLight(0xfffdff,0xffebd9,1.47));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.render(scene,cam);
}
