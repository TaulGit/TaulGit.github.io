// Small original desk models. Bake them once, so the research cards need no live WebGL.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const pi=Math.PI,{cos,sin}=Math;
export function studio(){
  const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=.96;
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  const env=new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(),.03);
  return function render(name){
    const W=1024,H=752;
    gl.setSize(W*2,H*2,false);
    const scene=new T.Scene();
    scene.environment=env.texture;
    scene.environmentIntensity=.62;
    const light=new T.DirectionalLight(0xfff2d3,2.09);
    light.position.set(-4,8,5);light.castShadow=true;
    Object.assign(light.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.4,far:25});
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.mapSize.set(4096,4096);light.shadow.normalBias=.009;
    light.shadow.bias=-.00002;
    const rim=new T.DirectionalLight(0xffe4bf,1.76);
    rim.position.set(3.8,4,-5);
    scene.add(light,rim,new T.HemisphereLight(0xe9f6ff,0xffd0b4,.93));
    const colors=new Map();
    let seed=2031;
    const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
    function paint(color,metal=.015,rough=.56){
      const tag=[color,metal,rough].join('/');
      if(!colors.has(tag))colors.set(tag,new T.MeshStandardMaterial({color,metalness:metal,roughness:rough}));
      return colors.get(tag);
    }
    function group(p,x=0,y=0,z=0){
      const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;
    }
    function mesh(p,geo,c,x,y,z){
      const m=new T.Mesh(geo,c.isMaterial?c:paint(c));m.position.set(x,y,z);
      m.castShadow=true;m.receiveShadow=true;p.add(m);return m;
    }
    const box=(p,c,x,y,z,w,h,d,r=.05)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,3,Math.min(w/2,h/2,d/2,r)):new T.BoxGeometry(w,h,d),c,x,y,z);
    const ball=(p,c,x,y,z,w,h=w,d=w)=>{
      const m=mesh(p,new T.SphereGeometry(1,20,14),c,x,y,z);m.scale.set(w,h,d);return m;
    };
    const cylinder=(p,c,x,y,z,r,h,r2=r,n=40)=>mesh(p,new T.CylinderGeometry(r,r2,h,n),c,x,y,z);
    function beam(p,c,a,b,r,r2=r,n=16){
      const low=new T.Vector3(...a),high=new T.Vector3(...b),m=low.clone().lerp(high,.5);
      const obj=cylinder(p,c,...m.toArray(),r,low.distanceTo(high),r2,n);
      obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),high.sub(low).normalize());return obj;
    }
    const torus=(p,c,x,y,z,r,t)=>mesh(p,new T.TorusGeometry(r,t,12,42),c,x,y,z);
    const wire=(p,c,pts,r)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(x=>new T.Vector3(...x))),32,r,9,false),c,0,0,0);
    const root=group(scene);
    const gold=paint(0xf5ab27,.51,.3),glass=paint(0x22506a,.18,.22),ivory=0xffebc3,cream=0xfff5d9;
    const wood=0x964324,teal=0x08777c,dark=0x17304a;
    const tree=(x,z,s,pine=false)=>{
      const g=group(root,x,.03,z);g.scale.setScalar(s);
      cylinder(g,wood,0,.49,0,.093,.97,.13);
      if(pine){
        for(let i=0;i<3;i++)cylinder(g,[0x176d54,0x2d9f5e,0x83c043][i],0,1+i*.385,0,.01,1.28-i*.08,.62-i*.10,10);
      }else{
        const leaf=[0x3a9a44,0x6eb63f,0x99cf45,0xc8dc46,0x77b537];
        for(let i=0;i<6;i++){
          const a=i*2*pi/6;
          ball(g,leaf[i%5],.314*cos(a),1.1+.18*rand(),.3*sin(a),.34,.45,.34);
        }
        ball(g,0x98d143,.02,1.6,0,.478,.49,.466);
      }
    };
    function library(){
      // Midnight blue book spines form the plinth of the model.
      const book=(x,y,z,w,h,d,c,yaw)=>{
        const g=group(root,x,y,z);g.rotation.y=yaw;
        box(g,0xf9d69c,0,0,0,w-.21,h-.09,d-.23,.068);
        for(const s of [-1,1])box(g,c,0,s*h*.5,0,w,.094,d,.046);
        box(g,c,-w*.5+.11,0,0,.232,h+.089,d,.076);
        for(let k=0;k<3;k++)box(g,0xe2b677,.032,(k-1)*.058,d*.5-.108,w-.38,.009,.012);
        for(let s of [-1,1])box(g,gold,-w*.5+.092,0,s*d*.33,.243,h+.098,.094,.045);
        box(g,0xee7041,1.49,.061,d*.5,.33,.03,.46,.01);
      };
      book(.01,-.593,0,6.58,.39,4.27,0x19375f,-.041);
      book(0,-.18,0,6.27,.265,4.13,teal,.045);
      box(root,0x85af37,0,.025,0,6.11,.128,3.96,.11);
      const g=group(root,0,.06,-.32);
      box(g,0xd58e54,0,.29,0,4.82,.43,2.32,.065);
      box(g,ivory,0,.46,0,4.95,.156,2.38);
      box(g,0xf3bc78,0,1.30,0,4.54,1.65,2.1);
      // Front glazing, columns, side and rear windows.
      for(let i=-3;i<=3;i++){
        const x=i*.596;
        box(g,glass,x,1.26,1.058,.515,1.325,.066,.025);
        for(let j=0;j<4;j++){
          box(g,[0x78cfe4,0xffb848,0x338ca6,0x59bfe2][(i+j+12)%4],x,.831+j*.271,1.096,.404,.221,.015,.005);
        }
        box(g,0x174c70,x,1.267,1.12,.03,1.25,.031);
      }
      for(const s of [-1,1]){
        for(let i=0;i<4;i++){
          const x=s*2.28,z=-.78+.52*i;
          box(g,0xffdba1,x,1.311,z,.059,1.365,.448);
          box(g,glass,x+s*.035,1.31,z,.062,1.26,.39);
          for(let k=0;k<3;k++)box(g,i%2===0?0x3ba9c4:0xffbb51,x+s*.078,.928+k*.38,z,.032,.306,.311);
        }
        for(let j=0;j<3;j++)box(g,cream,s*2.281,.73+.505*j,.98,.193,.211,.222);
      }
      for(let i=0;i<6;i++){
        const x=(i-2.5)*.837;
        cylinder(g,cream,x,1.25,1.234,.118,1.44,.15,16);
        for(const y of [.596,1.938]){
          box(g,ivory,x,y,1.234,.381,.146,.382,.032);
          cylinder(g,0xf6c684,x,y+(y>1?-.086:.086),1.234,.167,.065);
        }
      }
      for(let k=0;k<5;k++)box(g,k%2?0xffdc9c:cream,0,.103+k*.09,1.8-k*.135,2.17-k*.052,.114+k*.03,.37,.023);
      box(g,0xbd7346,0,2.005,0,4.92,.196,2.70);
      box(g,cream,0,2.123,0,5.11,.161,2.86);
      box(g,0xffd6a0,0,2.265,0,4.83,.179,2.49);
      function roof(z,y,w,h,d,c){
        const shape=new T.Shape();
        shape.moveTo(-w,0);shape.lineTo(0,h);shape.lineTo(w,0);shape.closePath();
        mesh(g,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),c,0,y,z);
      }
      roof(-1.273,2.313,2.39,.913,2.66,ivory);
      roof(1.392,2.36,1.937,.724,.039,0xf2ab61);
      for(const s of [-1,1]){
        const a=s*.379;
        box(g,teal,s*1.27,2.819,0,2.85,.178,3.044,.049).rotation.z=-a;
        box(g,0x123e59,s*1.27,2.718,1.50,2.85,.11,.098,.032).rotation.z=-a;
        for(let i=-7;i<=7;i++)box(g,0x229391,s*1.268,2.911,i*.19,2.83,.05,.046,.022).rotation.z=-a;
      }
      beam(g,0x0a595d,[0,3.369,-1.585],[0,3.369,1.585],.099);
      box(g,cream,0,2.311,1.41,5.32,.105,.212);
      // Small working face of the clock.
      for(const [c,z,r] of [[gold,1.456,.357],[cream,1.531,.278]]){
        cylinder(g,c,0,2.712,z,r,.102).rotation.x=pi/2;
      }
      for(let j=0;j<12;j++)ball(g,0x875533,.226*cos(j*pi/6),2.712+.226*sin(j*pi/6),1.595,.013);
      beam(g,dark,[0,2.712,1.604],[-.113,2.814,1.604],.024);
      beam(g,dark,[0,2.712,1.609],[.098,2.877,1.609],.021);
      ball(g,wood,0,2.712,1.62,.035);
      tree(-2.564,-1.06,1.2,true);tree(2.58,-1.217,1.32,true);
      tree(-2.61,.518,.916);tree(2.489,.858,.835);
      for(const s of [-1,1]){
        for(let i=0;i<10;i++)ball(root,i%2?0x91ce43:0x54a632,s*(1.365+rand()*1.33),.15+rand()*.094,1.1+.5*rand(),.211,.208,.206);
        for(let i=0;i<11;i++)ball(root,i%3===0?0xffea51:0xff8442,s*(1.3+rand()*1.3),.468,1.25+.41*rand(),.065);
        const lamp=group(root,1.28*s,0,1.547);
        cylinder(lamp,dark,0,.536,0,.038,.836,.059);
        cylinder(lamp,0x183953,0,.892,0,.176,.095);
        cylinder(lamp,0xffc45a,0,1.076,0,.141,.29,.099,8);
        cylinder(lamp,teal,0,1.272,0,.048,.153,.202,8);
        ball(lamp,gold,0,1.373,0,.049);
      }
    }

    function bento(){
      const tray=group(root,0,0,0);
      const red=paint(0xc63224,.045,.28),rim=paint(0x631f1c,.06,.32);
      box(tray,0xb76329,0,-.641,0,6.23,.247,4.64,.124);
      box(tray,0xf9c669,0,-.523,0,6.23,.156,4.64,.078);
      const inner=group(tray,0,.012,-.17);
      box(inner,red,0,-.235,0,5.69,.464,3.66,.22);
      box(inner,rim,0,-.027,0,5.54,.278,3.54,.125);
      const bar=(x,z,w,d)=>{
        box(inner,red,x,.166,z,w,.652,d,.104);
        box(inner,rim,x,.484,z,w+.011,.077,d+.017,.038);
      };
      bar(0,-1.764,5.664,.154);bar(0,1.764,5.664,.154);
      bar(2.767,0,.166,3.56);bar(-2.767,0,.166,3.56);bar(.297,0,.137,3.49);bar(1.548,-.278,2.27,.127);
      // Rice, with individually placed grains and sesame.
      const rice=group(inner,-1.211,.22,0);
      box(rice,0xfff5dd,0,.072,0,2.757,.516,3.166,.223);
      ball(rice,0xe7ca99,0,.308,0,1.28,.386,1.413);
      for(let j=0;j<285;j++){
        const x=(rand()-.5)*2.627,z=(rand()-.5)*3.044;
        const y=.31+.35*Math.sqrt(Math.max(0,1-(x/1.31)**2-(z/1.43)**2));
        ball(rice,j%5?0xfff6df:0xedcd9e,x,y,z,.057,.063,.129).rotation.y=rand()*pi;
        if(j%8===0)ball(rice,j%16?dark:0x324428,x,.065+y,z,.03,.03,.062).rotation.y=rand()*pi;
      }
      const egg=group(rice,-.051,.794,.076);egg.rotation.set(.059,.241,.115);
      ball(egg,cream,0,0,0,1.091,.138,1.097);
      for(let i=0;i<10;i++){
        const a=i*pi*.2;
        ball(egg,0xfffcf2,.833*cos(a),0,.837*sin(a),.31+rand()*.058,.111,.307+rand()*.064);
      }
      ball(egg,paint(0xf98b06,.01,.235),-.089,.117,.016,.61,.384,.579);
      ball(egg,0xffde5e,-.239,.438,.114,.114,.033,.056);
      function broccoli(x,z,size){
        const g=group(inner,x,.16,z);g.scale.setScalar(size);
        cylinder(g,0x94c345,0,.25,0,.096,.56,.141);
        for(let i=0;i<6;i++){
          const a=pi*i/3;
          ball(g,i%2===0?0x438529:0x5aa42c,.231*cos(a),.51,.231*sin(a),.226,.261,.209);
        }
        ball(g,0x80b835,0,.69,0,.269);
        for(let i=0;i<10;i++){
          const a=pi*i*.2;
          ball(g,i%3===0?0x91cf34:0x5eaa28,.273*cos(a),.756,.273*sin(a),.071+rand()*.025);
        }
      }
      broccoli(.98,-1.178,1.21);broccoli(1.743,-1.275,1.045);broccoli(2.255,-.968,.817);
      function tomato(x,y,z,r){
        const g=group(inner,x,y,z);g.scale.setScalar(r);
        ball(g,paint(0xeb2c11,0,.31),0,0,0,1,.955,1);
        for(let i=0;i<5;i++){
          const a=i*pi*.4;
          ball(g,0x4d952a,cos(a)*.274,.95,sin(a)*.274,.451,.089,.143).rotation.y=-a;
        }
        cylinder(g,0x2d752b,0,1,0,.088,.245);
      }
      tomato(1.48,.574,-.778,.354);tomato(2.289,.834,-1.18,.385);
      const fish=group(inner,1.514,.532,.721);fish.rotation.y=.23;
      box(fish,0x35404e,0,-.137,0,2.053,.345,1.202,.16);
      box(fish,0xff8452,0,.114,0,2.031,.434,1.19,.185);
      for(let i=-2;i<=2;i++)wire(fish,0xffdcaa,[[i*.325-.11,.296,-.49],[i*.325+.087,.333,-.231],[i*.325+.02,.338,.065],[i*.325-.14,.338,.38],[i*.325-.13,.146,.6]],.035);
      const lemon=group(inner,.923,.886,.98);lemon.rotation.z=.271;
      cylinder(lemon,0xfdc715,0,0,0,.435,.145);
      cylinder(lemon,0xfff1b7,0,.072,0,.386,.042);
      cylinder(lemon,0xffc82b,0,.102,0,.324,.026);
      for(let k=0;k<4;k++)box(lemon,0xfff1b2,0,.122,0,.678,.013,.024).rotation.y=pi*k/4;
      // A pair of lacquered chopsticks on a ceramic rest.
      for(let x of [-1.731,1.685])box(tray,0xf7efe0,x,-.308,1.99,.37,.256,.542,.128);
      for(let sign of [-1,1]){
        const z=1.966+.124*sign;
        beam(tray,wood,[-2.83,-.1,z],[2.89,-.1,z],.091,.052);
        beam(tray,dark,[1.15,-.1,z],[2.905,-.1,z],.098,.087);
        for(const k of [1.276,1.436,2.727])beam(tray,gold,[k,-.1,z],[k+.061,-.1,z],.104);
      }
      const note=group(tray,-2.551,-.477,.274);
      box(note,0xffe8bc,0,0,0,1.415,.082,3.244,.1);
      for(let i=-1;i<=1;i++)box(note,0xec7d5a,-.546+.116*i,.042,0,.042,.035,3.102,.014);
    }
    if(name==='library')library();else bento();
    const cam=new T.OrthographicCamera(-4,4,3,-3,.1,60);
    const angle=name==='library'?[5,5.24,12]:[4.75,10.7,9.76];
    cam.position.set(...angle).multiplyScalar(1.5);cam.lookAt(0,0,0);cam.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    const bounds=new T.Box3();
    const v=new T.Vector3(),matrix=new T.Matrix4();
    root.traverse(node=>{
      if(!node.geometry)return;
      matrix.multiplyMatrices(cam.matrixWorldInverse,node.matrixWorld);
      const pos=node.geometry.attributes.position;
      for(let k=0;k<pos.count;k++)bounds.expandByPoint(v.fromBufferAttribute(pos,k).applyMatrix4(matrix));
    });
    const size=bounds.getSize(v).clone(),center=bounds.getCenter(v),r=Math.max(size.y*.5,size.x*H/(2*W))*1.035;
    cam.top=center.y+r;cam.bottom=center.y-r;cam.left=center.x-r*W/H;cam.right=center.x+r*W/H;cam.updateProjectionMatrix();
    gl.render(scene,cam);
    const out=document.createElement('canvas');out.width=W;out.height=H;
    const ctx=out.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(gl.domElement,0,0,W,H);
    const bytes=out.toDataURL('image/webp',.92).split(',')[1];
    scene.traverse(m=>m.geometry?.dispose());
    for(const m of colors.values())m.dispose();
    light.shadow.dispose();
    return bytes;
  }
}
