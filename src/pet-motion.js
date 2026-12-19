import { behavior } from './pet-behavior.js';
import { Euler, Matrix4, Vector2, Vector4 } from 'three';

// Coordinates are in the cat's own frame, so the markings stay on the
// sculpt in profile, from behind and while the island is being rotated.
const palette=`
  varying vec4 vKitten;
  uniform vec4 uKitten;
  float edge(float d){
    float w=max(.0013,fwidth(d)*.59);
    return 1.-smoothstep(-w,w,d);
  }
  float stroke(vec2 p,vec2 a,vec2 b,float w){
    vec2 d=b-a;
    float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);
    return edge(length(p-a-d*t)-w*mix(.66,1.08,t));
  }
  vec3 fur(vec3 p, bool face){
    vec3 milk=vec3(.994,.949,.886), pewter=vec3(.415,.455,.541), stripe=vec3(.072,.086,.137);
    if(face){
      float x=abs(p.x),y=p.y,z=p.z;
      vec2 q=vec2(x,y);
      float front=smoothstep(-.14,.23,z);
      // The white blaze is a little higher on Tangyuan's right. It opens
      // under his eyes to meet a single white patch along the jaw.
      float arch=.303*exp(-pow(abs((p.x-.009)/.159),1.96));
      float blaze=edge(y+.111-(arch+.014*cos(13.*p.x)-.017*p.x)*front);
      vec2 brow=vec2(x+.022*sin(19.*y-3.)+.013*p.x,y+.024*p.x);
      float forehead=stroke(vec2(p.x+.009*sin(17.*y),y),vec2(-.004,.224),vec2(0.,.46),.039);
      forehead=max(forehead,stroke(brow,vec2(.126,.177),vec2(.203,.46),.048));
      vec2 cheek=vec2(x,y+.023*cos(11.3*x));
      float temple=stroke(cheek,vec2(.394,.067),vec2(.622,.174),.039);
      temple=max(temple,stroke(cheek,vec2(.456,-.027),vec2(.594,.025),.032));
      float rear=stroke(q,vec2(.086,.015),vec2(.144,.375),.063);
      rear=max(rear,stroke(q,vec2(.291,.161),vec2(.326,.336),.048));
      float marking=max(temple,mix(rear,forehead,smoothstep(-.19,-.01,z)));
      vec3 coat=mix(mix(pewter,stripe,marking),milk,blaze);
      vec2 blush=(q-vec2(.344,-.141))/vec2(.075,.041);
      float rose=edge(length(blush)-1.)*smoothstep(.18,.25,z);
      return mix(coat,vec3(1.,.32,.323),rose*(.82+.18*uKitten.y));
    }
    vec2 q=p.xy-vec2(.237,.268);
    // Curved saddle bands wrap over the back and break into rounded tips.
    float bars=stroke(vec2(q.x+.04*sin(9.*q.y-.55),q.y),vec2(.008,.107),vec2(.05,.505),.059);
    bars=max(bars,stroke(vec2(q.x+.066*sin(9.*q.y-.11),q.y),vec2(.178,-.056),vec2(.192,.50),.095));
    bars=max(bars,stroke(vec2(q.x-.057*sin(10.*q.y-.8),q.y),vec2(.39,.071),vec2(.493,.452),.077));
    bars=max(bars,stroke(vec2(q.x-.028*cos(q.y*8.),q.y),vec2(.627,.013),vec2(.631,.33),.063));
    float white=edge(q.y+.164-.039*cos(q.x*6.));
    white=max(white,edge(q.x+.095+q.y*.63-.021*cos(q.y*7.)));
    return mix(mix(pewter,stripe,bars),milk,white);
  }
`;

const headDepth=`
  float faceZ(vec2 p){
    float h=p.y/.411;
    vec2 r=vec2(p.x/(.568*(1.-.106*h)),pow(max(0.,1.-pow(abs(h),2.24)),1./2.24));
    return .444*sqrt(max(0.,r.y*r.y-r.x*r.x));
  }
`;

// Only the cat's ranges in the shared island buffer have articulated parts.
// Rest-space matrices let the eyes close along the cheeks, not through them.
export function tangyuanMotion(anchors,parts){
  const pose=new Vector4(),ears=new Vector2(),turn=new Matrix4(),angles=new Euler();
  const rest=anchors.head,act=behavior(),motion=new Vector4(),look=new Vector2();
  const uniforms={
    uAct:{value:motion},uLook:{value:look},uPet:{value:anchors.pet},
    uKitten:{value:pose},uEars:{value:ears},
    uToPet:{value:anchors.pet.clone().invert()},
    uToHead:{value:rest.clone().invert()},uPose:{value:rest.clone()}
  };
  const span=(a,b=a)=>'(gl_VertexID>='+parts[a][0]+' && gl_VertexID<'+parts[b][1]+')';
  function install(shader){
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader=`
      uniform vec4 uKitten;
      uniform vec2 uEars,uLook;
      uniform vec4 uAct;
      uniform mat4 uPet;
      uniform mat4 uToPet,uToHead,uPose;
      varying vec4 vKitten;
      ${headDepth}
    `+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      if${span('face','eyes')}objectNormal=mat3(uPose)*mat3(uToHead)*objectNormal;
    `)
    .replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vKitten=vec4(0.);
      if${span('body','tail')}{
        float nap=uAct.x, reach=uAct.y, wash=uAct.z, lap=uAct.w;
        if${span('face','eyes')}{
          vec3 p=(uToHead*vec4(position,1.)).xyz;
          if${span('face')} vKitten=vec4(p,1.);
          if${span('earL','earR')}{
            float side=sign(p.x);
            float tilt=mix(uEars.x,uEars.y,step(0.,side));
            vec2 origin=vec2(side*.343,.227);
            vec2 d=p.xy-origin;
            p.xy+=vec2(side*d.y,-side*d.x)*tilt*smoothstep(.16,.375,p.y);
          }
          if${span('tongue')}{
            float show=wash*(.09+.91*lap);
            // Roll the tongue forward and down to meet the lifted paw.
            p.x=p.x*show+.013*show;
            p.y=-.155+(p.y+.155)*show;
            p.z=mix(.36,p.z+.099*smoothstep(.146,.26,-p.y)-.026,clamp(show*4.,0.,1.));
          }
          if${span('eyes')}{
            vKitten.w=3.;
            float closed=uKitten.y;
            float x=abs(p.x)-.211;
            float inset=p.z-faceZ(p.xy);
            p.xy+=uLook*(1.-closed);
            p.x-=sign(p.x)*.13*closed*x;
            float arc=.046*(1.-pow(abs(x/.095),2.));
            float lid=mix(-.044+arc,-.019-.84*arc,nap);
            p.y=mix(p.y,lid+.131*(p.y+.025),closed);
            p.z=faceZ(p.xy)+mix(inset,.010+.1*inset,closed);
          }
          transformed=(uPose*vec4(p,1.)).xyz;
        }else{
          vec3 p=(uToPet*vec4(position,1.)).xyz;
          if${span('body')}vKitten=vec4(p,2.);
          if${span('bib','pawR')}vKitten=vec4(p,4.);
          if${span('body','bib')} p.y+=uKitten.x*smoothstep(.046,.677,p.y);
          if${span('body')}{
            float haunch=smoothstep(-.35,.64,p.x);
            p.y+=reach*(.053+.186*haunch)*smoothstep(.0,.415,p.y);
            p.x-=.022*reach;
            p.z+=nap*.025;
          }
          if${span('bib')}{
            p.z+=.092*reach;
            p.y-=.052*reach;
          }
          if${span('pawL','pawR')}{
            float side=p.x>-.42?1.:-1.;
            float toes=smoothstep(.394,.80,p.z);
            p.z+=reach*(.087+.228*toes)+.044*nap;
            p.x+=side*(.074*reach*toes-.035*nap);
            p.y-=reach*(.01+.058*toes);
            if${span('pawR')}{
              // The wrist stays tucked inside the bib as the toes curl in.
              float lift=wash*(.235+.765*toes);
              p.y+=lift*.136-.012*lap;
              p.x-=lift*.16;
              p.z+=lift*.209;
            }
          }
          if${span('tail')}{
            float curl=1.-smoothstep(-.39,.104,p.y);
            p.x+=curl*(uKitten.z-.145*nap+.091*reach);
            p.y+=curl*(uKitten.w+.14*nap+.19*reach)+reach*.139*(1.-smoothstep(.04,.593,p.z));
          }
          transformed=(uPet*vec4(p,1.)).xyz;
        }
      }
    `);
    shader.fragmentShader=palette+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(vKitten.w>.5 && vKitten.w<2.5) diffuseColor.rgb*=fur(vKitten.xyz,vKitten.w<1.5);
      if(vKitten.w>3.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.957,.886),.42);
      else if(vKitten.w>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.029,.016,.029),smoothstep(.39,.93,uKitten.y));
    `).replace('#include <opaque_fragment>',`
      // A soft bounce under the chin keeps the white bib visible at dusk.
      if(vKitten.w>0.5 && gl_FragCoord.x>=uCut){
        float bounce=vKitten.w>3.5?.23:vKitten.w<1.5?.105:.052;
        outgoingLight+=bounce*diffuseColor.rgb*vec3(.95,.92,.89);
      }
      #include <opaque_fragment>
    `);
  }
  let previous=0;
  function update(t,now,state,still){
    const dt=Math.max(0,Math.min(.1,(now-previous)/1000));
    previous=now;
    const {sleep,stretch,lick,lap,lookX,lookY}=act(t,dt,now,state,still);
    motion.set(sleep,stretch,lick,lap);
    const age=state.patAt==null||still?-1:(now-state.patAt)/1000;
    const pat=age>=0&&age<1.55;
    const love=pat?Math.min(1,age/.19,(1.55-age)/.54):0;
    const nod=love*Math.sin(age*5.4);
    const pulse=(s,w)=>Math.exp(-((s/w)**2));
    const blink=still?(state.petSmile?1:0):Math.max(pulse((t%5.83)-3.53,.091),pulse((t%10.44)-7.23,.11));
    const breath=still?0:Math.sin(t*2.08)*.016*(1+.52*sleep);
    const sway=still?0:Math.sin(t*1.63+.48)*(1-.91*sleep);
    const twitch=still?0:pulse(t%7.87-4.28,.18);
    const closed=Math.max(blink,love,Math.min(1,sleep*1.36),Math.min(1,stretch*1.35),Math.min(1,lick*1.48));
    pose.set(breath,closed,.066*sway+.117*nod,.034*sway+love*(.071+.047*Math.sin(10.2*age)));
    ears.set(twitch*.19+love*.14+.18*sleep-.14*stretch, (still?0:.13*pulse(t%7.87-4.44,.168))+love*.16+.25*sleep-.105*stretch);
    look.set(lookX*.033,lookY*.025);
    angles.set(.086*nod+breath*.6-.121*lookY+.231*sleep+.21*stretch+.062*lick+.103*lap,
      .179*lookX+.061*nod-.03*sleep+.265*lick,
      -.15*love+.026*sway-.154*sleep+.11*lick-.035*lap,'YXZ');
    turn.makeRotationFromEuler(angles);
    turn.setPosition(.049*lick-.018*stretch, .009*Math.abs(nod)+breath*.52+.048*lick-.105*sleep-.066*stretch-.018*lap,
      .036*love+.077*sleep+.145*stretch+.019*lap);
    uniforms.uPose.value.multiplyMatrices(rest,turn);
  }
  return {install,update};
}
