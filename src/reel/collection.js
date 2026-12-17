// Studio-lit desk miniatures, baked to transparent WebP. No client-side WebGL budget.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const pi=Math.PI;
export function setup(){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const env=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.028);
  function render(id) {
    const key=id.endsWith('-key'),w=key?216:460,h=key?200:352;
    renderer.setSize(3*w,3*h,false);
    const scene=new T.Scene(),r=key?1.18:1.84;
    const camera=new T.OrthographicCamera(-r*w/h,r*w/h,r,-r,.1,40);
    camera.position.set(0,key?7.7:2.65,10);
    camera.lookAt(0,0,0);
    scene.environment=env.texture;
    scene.environmentIntensity=.9;
    const sun=new T.DirectionalLight(0xfff0d4,2.2);
    sun.position.set(-4,6,4);sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012;sun.shadow.radius=4;
    const rim=new T.DirectionalLight(0xcadeff,2.3);
    rim.position.set(4,3,-4);
    scene.add(sun,rim,new T.HemisphereLight(0xfff9fc,0xffdbc8,.57));
    const root=new T.Group();
    scene.add(root);
    const paint=(color,metalness=.04,roughness=.3)=>new T.MeshStandardMaterial({color,metalness,roughness});
    const honey=paint(0xffa20e,.46,.26),gold=paint(0xffc637,.58,.21),light=paint(0xffdf6b,.45,.25);
    const navy=paint(0x172d78,.14),blue=paint(0x1655de),aqua=paint(0x55dfdb),rose=paint(0xff406a);
    const white=paint(0xfffeed),cream=paint(0xffedc0),purple=paint(0x7e69fa);
    function mesh(parent,geo,material,x=0,y=0,z=0){
      const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);
      obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj;
    }
    const block=(p,m,x,y,z,sx,sy,sz,b=.08)=>mesh(p,new RoundedBoxGeometry(sx,sy,sz,6,b),m,x,y,z);
    const orb=(p,m,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,32,22),m,x,y,z);
    const disk=(p,m,y,r,h,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,72),m,0,y,0);
    const line=(p,m,coords,r=.055)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(c=>new T.Vector3(...c))),48,r,12,false),m);
    function shape(p,m,path,d,b,x,y,z) {
      const geo=new T.ExtrudeGeometry(path,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:6,curveSegments:28});
      return mesh(p,geo,m,x,y,z);
    }
    function star(p,m,x,y,z,s,n=5){
      const path=new T.Shape();
      for(let i=0;i<2*n;i++){
        const a=pi*i/n,l=s*(i%2===0?.87:n===4?.345:.5);
        path[i?'lineTo':'moveTo'](Math.sin(a)*l,Math.cos(a)*l);
      }
      path.closePath();
      return shape(p,m,path,s*.14,s*.105,x,y,z);
    }
    if(id==='cup'){
      root.rotation.z=-.105;root.rotation.y=-.24;root.position.y=-.045;
      block(root,navy,0,-1.19,0,1.5,.55,1.12,.13);
      block(root,blue,0,-1.44,0,1.64,.18,1.22,.086);
      block(root,gold,0,-1.178,.564,.88,.246,.044,.022);
      for(let sign of [-1,1])orb(root,honey,.348*sign,-1.177,.585,.037);
      disk(root,honey,-.9,.55,.099);disk(root,gold,-.765,.23,.23,.49);
      disk(root,honey,-.56,.185,.22,.157);
      disk(root,light,-.495,.27,.092);
      const profile=[[0,-.47],[.25,-.47],[.43,-.38],[.64,-.19],[.79,.04],[.92,.37],[.98,.71],[.99,1.17],[.96,1.22],[.89,1.20],[.88,.76],[.76,.29],[.52,-.056],[.19,-.25],[0,-.26]];
      mesh(root,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),128),gold);
      for(let sign of [-1,1]){
        line(root,honey,[[.91,1.0],[1.40,1.05],[1.525,.89],[1.414,.381],[1.16,.111],[.692,-.022]].map(([x,y])=>[x*sign,y,0]),.091);
        orb(root,light,1.49*sign,.657,0,.106);
      }
      mesh(root,new T.TorusGeometry(.972,.081,20,88),light,0,1.19,0).rotation.x=pi/2;
      const medal=orb(root,honey,0,.501,.901,.492);medal.scale.z=.21;
      const badge=star(root,light,0,.495,1.003,.383);badge.rotation.x=-.086;
    }else if(id==='cap'){
      root.rotation.y=.5;root.rotation.z=-.18;
      for(let j=0;j<2;j++){
        const book=new T.Group();root.add(book);
        book.position.set(0,-1.325+j*.466,.08);book.rotation.y=-.18-j*.32;
        const cover=[rose,blue][j];
        block(book,cream,0,0,0,2.42,.32,1.66,.075);
        for(let sign of [-1,1])block(book,cover,0,.173*sign,0,2.59,.112,1.77,.055);
        block(book,cover,-1.208,0,0,.233,.442,1.76,.106);
      }
      disk(root,navy,-.027,1.01,.77,.799);
      disk(root,gold,-.27,.872,.099,.846);
      block(root,blue,0,.449,0,2.68,.231,2.68,.108);
      block(root,navy,0,.431,0,2.674,.135,2.674,.072);
      line(root,gold,[[0,.611,0],[.443,.635,.63],[.77,.557,1.338],[.781,.022,1.43],[.84,-.235,1.516]],.048);
      orb(root,light,.831,-.224,1.504,.144);
      const tassel=disk(root,honey,-.491,.084,.441,.202);tassel.position.x=.831;tassel.position.z=1.512;
      orb(root,light,0,.594,0,.166);
      root.position.y=.18;root.scale.setScalar(.968);
    }else if(id==='heart'){
      root.rotation.set(.24,-.34,-.12);
      const path=new T.Shape();
      path.moveTo(0,-1.33);path.bezierCurveTo(-.21,-1.218,-1.42,-.42,-1.42,.433);
      path.bezierCurveTo(-1.42,1.32,-.53,1.588,0,.841);
      path.bezierCurveTo(.53,1.588,1.42,1.32,1.42,.433);path.bezierCurveTo(1.42,-.42,.21,-1.218,0,-1.33);
      shape(root,rose,path,.138,.295,0,.024,-.068);
      for(let x of [-.428,.428])orb(root,navy,x,.195,.344,.091).scale.y=1.55;
      line(root,navy,[[-.21,.051,.38],[0,-.105,.386],[.21,.051,.38]],.059);
      for(let x of [-.664,.664]){
        const blush=orb(root,paint(0xff958c),x,-.055,.35,.18);blush.scale.set(1,.51,.236);
      }
      root.scale.setScalar(.9);
    }else{
      const body={ai:blue,code:navy,data:purple,art:paint(0xf87024)}[id.split('-')[0]];
      const side=body.clone();side.color.multiplyScalar(.61);
      root.rotation.y=-.24;
      block(root,side,0,-.19,0,1.81,.5,1.78,.21);
      block(root,body,0,.082,0,1.797,.55,1.775,.24);
      const logo=new T.Group();logo.position.set(0,.385,.018);logo.rotation.x=-pi/2;root.add(logo);
      if(id==='ai-key'){
        star(logo,white,-.09,-.04,0,.536,4);
        star(logo,light,.375,.341,0,.183,4);
      }else if(id==='code-key'){
        for(let s of [-1,1]){
          for(let v of [-1,1])block(logo,white,s*.416,.13*v,0,.36,.119,.107,.053).rotation.z=-s*v*.842;
        }
        block(logo,aqua,0,0,0,.12,.871,.128,.06).rotation.z=-.3;
      }else if(id==='data-key'){
        [.42,.905,.656].forEach((size,i)=>block(logo,[cream,white,aqua][i],(i-1)*.352,-.46+size/2,0,.211,size,.168,.07));
      }else{
        line(logo,white,[[-.564,-.238,0],[-.184,.397,0],[0,-.25,0],[.284,.14,0],[.534,.015,0]],.087);
        orb(logo,light,.378,-.356,.01,.145);
      }
    }
    if(!key){
      const c=star(scene,light,-1.63,.512,.4,.341,4);c.rotation.set(.11,-.47,.24);
      star(scene,gold,1.48,-.655,.67,.242,4).rotation.z=-.29;
      star(scene,white,.99,1.323,.07,.193,4);
      for(const [x,y,m] of [[-1.36,-.87,aqua],[-.99,1.22,rose],[1.797,.628,aqua],[1.035,-1.23,rose]]){
        block(scene,m,x,y,.07,.137,.284,.099,.047).rotation.set(.34,.22,x*y);
      }
      orb(scene,light,-1.245,-.5,.823,.065);orb(scene,white,1.952,-.242,.323,.062);
    }
    renderer.render(scene,camera);
    const frame=document.createElement('canvas');
    frame.width=w;frame.height=h;
    const ctx=frame.getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(renderer.domElement,0,0,w,h);
    const data=frame.toDataURL('image/webp',.95).split(',')[1];
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    return data;
  }
  return render;
}
