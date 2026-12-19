import { drawDisplay } from './display.js';
import * as T from 'three';
import { pi, cos, sin, group, vec, rand, ball, merge } from './shapes.js';

export function terminal(root,pc) {
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=564;
  const ctx=canvas.getContext('2d');
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(3.194,2.38,38,26);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i)/1.597,y=pos.getY(i)/1.19;
    pos.setZ(i,.172*(1-x*x)*(1-y*y));
  }
  const screen=new T.Mesh(geo,new T.MeshBasicMaterial({map,alphaTest:.3}));
  screen.position.set(0,2.27,1.287);
  screen.applyMatrix4(pc);
  root.add(screen);
  let previous='';
  return function paint(t,dx,dy,mood,display) {
    const blink=t%5>4.77||t%5>4.338&&t%5<4.441;
    const px=Math.round(dx*35),py=Math.round(dy*20);
    const key=display?'demo'+(display.image?display.image.src:display.step):[px,py,blink,mood].join();
    if(previous===key)return;
    previous=key;
    const c=ctx;
    c.save();
    c.clearRect(0,0,768,564);
    c.beginPath();c.roundRect(0,0,768,564,79);c.clip();
    const back=c.createRadialGradient(337,244,1,363,289,427);
    back.addColorStop(0,'#164661'); back.addColorStop(.78,'#0c2338'); back.addColorStop(1,'#081828');
    c.fillStyle=back;c.fillRect(0,0,768,564);
    if(display) drawDisplay(c,display);
    else {
    c.save();c.translate(384+px,260+py);
    c.fillStyle='#88faff';c.strokeStyle=c.fillStyle;
    c.shadowBlur=25;c.shadowColor='#28eaff';
    for(const s of [-1,1]) {
      const x=s*143;
      if(mood==='love') {
        c.fillStyle='#ff6b77';c.shadowColor='#ff4757';
        c.beginPath();c.moveTo(x,27);c.bezierCurveTo(x-122,-63,x-32,-111,x,-68);
        c.bezierCurveTo(x+32,-111,x+122,-63,x,27);c.fill();
      } else if(mood==='happy') {
        c.lineWidth=28;c.lineCap='round';
        c.beginPath();c.moveTo(x-37,1);c.quadraticCurveTo(x,-85,x+37,1);c.stroke();
      } else {
        c.beginPath();c.roundRect(x-28,blink?-16:-83,56,blink?19:123,28);c.fill();
      }
    }
    c.shadowColor='#31edff';c.strokeStyle='#8effff';c.lineWidth=22;c.lineCap='round';
    c.beginPath();c.moveTo(-62,63);c.bezierCurveTo(-39,117,39,117,62,63);c.stroke();
    c.shadowColor='#ff6177'; c.fillStyle='#ff8997';
    for(const s of [-1,1]) {
      c.beginPath();c.ellipse(s*195,67,36,16,0,0,pi*2);c.fill();
    }
    c.restore();
    }
    c.fillStyle='#b9ebff0d';for(let i=0;i<564;i+=6)c.fillRect(0,i,768,2);
    const gloss=c.createLinearGradient(0,0,0,310);gloss.addColorStop(0,'#d7f8ff37');gloss.addColorStop(1,'#b9fbff00');
    c.fillStyle=gloss;c.beginPath();c.moveTo(0,0);c.lineTo(768,0);c.quadraticCurveTo(169,53,0,321);c.fill();
    c.fillStyle='#ffffff45';c.beginPath();c.roundRect(48,43,116,13,6);c.fill();
    c.restore();
    map.needsUpdate=true;
  };
}

export function waterfall(root) {
  const geometry=new T.PlaneGeometry(1,1,28,44);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++) {
    const u=p.getX(i),v=.5-p.getY(i);
    const y=.144-v*v*4.993;
    const z=2.999+.744*(1-Math.exp(-v*6))+.439*v;
    p.setXYZ(i,1.449+u*1.284*(1-.14*v),y,z+.031*cos(u*29)+.017*sin(u*51));
  }
  const uniforms={time:{value:0},night:{value:0}};
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 flow;
      void main(){flow=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 flow; uniform float time,night;
      float noise(float x){return fract(sin(x*14.171)*43758.53);}
      void main(){
        float x=flow.x, y=flow.y;
        float i=floor(x*23.);
        float line=noise(i);
        float speed=time*.86;
        float alpha=smoothstep(.16+line*.27,.69+line*.16,y);
        float a=fract(y*2.7+speed+line*18.);
        float light=.34*line+.34*smoothstep(.74,1.,a)+.28*pow(sin(x*32.),4.);
        vec3 col=mix(vec3(.006,.49,.84),vec3(.6,1.,1.),light);
        col=mix(col,vec3(.89,1.,1.),smoothstep(.851+line*.137,.99,y));
        gl_FragColor=vec4(col*mix(vec3(1.),vec3(.34,.39,.72),night),alpha*.95);
        #include <colorspace_fragment>
      }`});
  const stream=new T.Mesh(geometry,mat);root.add(stream);
  const foam=group();
  for(let i=0;i<32;i++) {
    const r=rand(.027,.105);
    ball(foam,0xf2ffff,1.436+rand(-.65,.65),rand(.093,.159),rand(3.045,3.331),r,r*.62,r,6);
  }
  root.add(new T.Mesh(merge(foam),new T.MeshLambertMaterial({vertexColors:true})));
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xe1ffff,transparent:true,opacity:.76}),46);
  drops.frustumCulled=false;
  root.add(drops);
  const m=new T.Matrix4();
  return (t,night)=>{
    uniforms.time.value=t;uniforms.night.value=night;
    for(let i=0;i<46;i++){
      const f=(t*.72+i*.719)%1,r=.035*(1-f);
      m.makeScale(r,r*(2+f*6),r);
      m.setPosition(1.43+.72*cos(i*13.8),.16-4.62*f*f,3.33+f*(.99+.36*sin(i)));
      drops.setMatrixAt(i,m);
    }
    drops.instanceMatrix.needsUpdate=true;
  };
}
export function lights(root) {
  const bulb=new T.InstancedMesh(new T.SphereGeometry(.054,8,6),new T.MeshBasicMaterial({color:0xffe099}),12);
  const wire=new T.CatmullRomCurve3([[0,1.851,0],[.659,1.52,-.66],[1.868,1.353,-.723],[3.052,1.41,-.39],[4.66,1.931,-.19]].map(v=>vec(...v)));
  for(let i=0;i<12;i++) bulb.setMatrixAt(i,new T.Matrix4().setPosition(wire.getPointAt((i+.5)/12).add(vec(-2.09,.034,-1.593))));
  bulb.frustumCulled=false;root.add(bulb);
  const lamp=new T.PointLight(0xff9325,0,5,2);
  lamp.position.set(-.6,.64,-3.23);
  const glow=new T.PointLight(0x21eeff,0,4.3,2);
  glow.position.set(-.76,1.56,1.31);
  const beacon=new T.PointLight(0xff6322,0,4,2);
  beacon.position.set(3.2,1.85,2.56);
  root.add(lamp,glow,beacon);
  return (t,night)=>{
    lamp.intensity=(5+sin(t*5)*.4)*night;
    glow.intensity=.12+1.61*night;
    beacon.intensity=night*3.59;
  };
}

// Reuse a single small texture across the handheld's four real recordings.
// The mountain underneath remains part of the original scene outside the tour.
export function handheldScreen(root,anchor){
  let screen,map,ctx,previous,frame;
  return function update(source){
    if(!source){
      if(screen)screen.visible=false;
      previous=null;
      return;
    }
    if(!screen){
      const canvas=document.createElement('canvas');
      canvas.width=540;canvas.height=448;
      ctx=canvas.getContext('2d',{alpha:false});
      map=new T.CanvasTexture(canvas);
      map.colorSpace=T.SRGBColorSpace;
      map.generateMipmaps=false;
      map.minFilter=T.LinearFilter;
      screen=new T.Mesh(new T.PlaneGeometry(.773,.638),new T.MeshBasicMaterial({map}));
      screen.position.set(0,.249,.334);screen.applyMatrix4(anchor);root.add(screen);
    }
    const v=source.video;
    const use=v.readyState>=2&&v.currentSrc===source.url;
    const tick=use?Math.floor(v.currentTime*24):source.poster.naturalWidth?-1:-2;
    if(previous===source&&tick===frame)return;
    previous=source;frame=tick;screen.visible=true;
    ctx.fillStyle='#091831';ctx.fillRect(0,0,540,448);
    const image=use?v:source.poster;
    if(tick!==-2)ctx.drawImage(image,0,64,540,304);
    ctx.fillStyle='#7cffdb';
    ctx.beginPath();ctx.arc(32,31,10,0,Math.PI*2);ctx.fill();
    ctx.textAlign='left';ctx.font='700 30px monospace';ctx.fillText('TAUL',57,42);
    ctx.fillStyle='#ade8ff';ctx.textAlign='right';ctx.fillText('0'+(source.index+1)+' / 04',520,42);
    ctx.fillStyle='#fff';ctx.textAlign='center';
    ctx.font='bold 44px "Microsoft YaHei",sans-serif';ctx.fillText(source.title,270,425);
    if(use&&v.duration){
      ctx.fillStyle='#66ffe5';ctx.fillRect(0,368,540*v.currentTime/v.duration,6);
    }
    map.needsUpdate=true;
  };
}
