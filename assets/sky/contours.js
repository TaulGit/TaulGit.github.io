// A topographic echo of the island. Only draw during interaction and easing.
// Leave the hero, touch scrolling and reading at rest to the compositor.
const canvas=document.querySelector('#contours');
const root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const mouse=matchMedia('(hover:hover) and (pointer:fine)');
let ctx,frame=0,w=0,h=0,x=0,y=0,tx=0,ty=0,power=0,aim=0,last=0,phase=0;
const {sin,cos,PI}=Math;
function schedule(){
  if(!frame&&!document.hidden&&scrollY>0&& !document.querySelector('dialog[open]'))frame=requestAnimationFrame(render);
}
function render(now){
  frame=0;
  if(scrollY<1||document.hidden)return;
  if(!ctx){ctx=canvas.getContext('2d');if(!ctx)return}
  const compact=innerWidth<800,move=mouse.matches&&!still.matches&&!document.body.classList.contains('paused');
  if(w!==innerWidth||h!==innerHeight){
    w=innerWidth;h=innerHeight;
    const ratio=Math.min(1.5,devicePixelRatio,1900/Math.max(w,h));
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
    x=tx=w/2;y=ty=h/2;
  }
  const amount=1-Math.exp(-Math.min(45,now-last)/78);
  last=now;
  const target=move?scrollY*.00041:0;
  phase+=amount*(target-phase);
  power+=amount*((move?aim:0)-power);
  x+=amount*(tx-x);y+=amount*(ty-y);
  ctx.clearRect(0,0,w,h);
  const dark=root.dataset.theme==='dark';
  function haze(a,b,r,rgb,alpha){
    const wash=ctx.createRadialGradient(a,b,0,a,b,r);
    wash.addColorStop(0,'rgba('+rgb+','+alpha+')');wash.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=wash;ctx.fillRect(a-r,b-r,r*2,r*2);
  }
  const unit=Math.max(225,Math.min(580,w*.34));
  if(power>.01)haze(x,y,unit*.74,dark?'92,155,255':'52,167,255',power*.125);
  for(let n=0;n<3;n++){
    const side=n===1?-1:1;
    const cx=(side===1?0:w)-side*unit*.19,cy=h*(n===0?.058:n===1?.44:.967)+unit*.135*sin(phase+n*3);
    const c=n===1?'100,154,255':n===2?'83,201,188':'103,178,253';
    haze(cx,cy,unit*1.5,c,dark?.17:.21);
    const count=compact?10:17,coords=[];
    for(let j=0;j<=94;j++){
      const a=PI*(j/94-.5),r=(1+.18*sin(3*a+phase*.44+n)+.1*cos(5*a-n+phase*.32)+.036*sin(8*a+n));
      coords.push([side*unit*r*cos(a),unit*r*.78*sin(a)]);
    }
    for(let i=0;i<count;i++){
      const edge=i/count,scale=.235+.792*edge;
      ctx.beginPath();
      for(let j=0;j<coords.length;j++){
        const pt=coords[j],a=cx+pt[0]*scale,b=cy+pt[1]*scale,dx=a-x,dy=b-y;
        const pull=power*.47*Math.exp(-(dx*dx+dy*dy)/27800);
        const px=a+dx*pull,py=b+dy*pull;
        ctx.lineTo(px,py);
        if(i%5===2&&j===(i*29+31+n*9)%61+17){
          ctx.save();
          ctx.fillStyle=dark?'#9dd7ff80':'#427de971';
          ctx.translate(px,py);
          const k=2.4+pull*5;
          const star=new Path2D();
          star.moveTo(0,-k*1.46);star.quadraticCurveTo(0,0,k,0);star.quadraticCurveTo(0,0,0,k*1.46);star.quadraticCurveTo(0,0,-k,0);star.quadraticCurveTo(0,0,0,-k*1.46);
          ctx.fill(star);ctx.restore();
        }
      }
      ctx.lineWidth=i%5===2?1.12:.82;
      ctx.strokeStyle='rgba('+(dark?'137,198,255':'52,132,211')+','+((compact?.104:.15)*(1-edge**2))+')';
      ctx.stroke();
    }
  }
  if(Math.abs(phase-target)>.003||Math.abs(power-(move?aim:0))>.008||power>.01&&Math.abs(x-tx)+Math.abs(y-ty)>.45)schedule();
}
window.addEventListener('pointermove',e=>{
  if(!scrollY||!mouse.matches||still.matches||e.pointerType==='touch')return;
  tx=e.clientX;ty=e.clientY;aim=1;schedule();
},{passive:true});
document.addEventListener('pointerleave',()=>{aim=0;schedule()});
for(const key of ['resize','scroll','pageshow'])window.addEventListener(key,schedule,{passive:true});
for(const media of [mouse,still])media.addEventListener('change',schedule);
document.addEventListener('visibilitychange',schedule);
document.addEventListener('close',schedule,true);
new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['data-theme']});
schedule();
