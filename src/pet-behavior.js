// All action clocks advance with the island, so going offscreen doesn't skip
// a pose. The production film and poster renderer opt out of random actions.
const length={sleep:9.8,stretch:3.85,lick:4.85};
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const pulse=(t,w)=>Math.exp(-((t/w)**2));
const range=(a,b)=>a+Math.random()*(b-a);

export function behavior(){
  let next=range(5.3,8),bag=[],kind='',start=0,end=0,manual=false,last='';
  let patAt,paused=false,focused=false,follow=0;
  const pose={sleep:0,stretch:0,lick:0,lap:0,lookX:0,lookY:0};
  function begin(name,t,chosen,state){
    kind=name;manual=chosen;start=t;
    end=t+(length[name]||0)+(name==='sleep'&&!chosen?range(-1,3):0);
    if(name)last=name;
    state.onTrick?.(name);
  }
  function finish(t,state){
    begin('',t,false,state);
    next=t+(state.petFocus?range(4,7):range(7,12));
  }
  function choose(){
    if(!bag.length)bag=['sleep','stretch','lick'];
    const choices=bag.filter(x=>x!==last);
    const name=choices[Math.floor(range(0,choices.length))]||bag[0];
    bag.splice(bag.indexOf(name),1);
    return name;
  }
  return (t,dt,now,state,still)=>{
    const close=state.proximity||0;
    const attentive=close>.18&&now-state.mouseAt<2600;
    if(focused!==!!state.petFocus||paused!==still){
      focused=!!state.petFocus;paused=still;
      if(kind)finish(t,state);
      next=t+(focused?range(4.2,6.3):range(6,10));
    }
    if(state.trick){
      const name=state.trick;
      state.trick=null;
      if(kind===name)finish(t,state);
      else if(length[name])begin(name,t,true,state);
    }
    if(state.patAt!=null&&patAt!==state.patAt){
      patAt=state.patAt;
      finish(t,state);
    }
    if(!still){
      if(kind&&!manual&&attentive&&now-state.mouseAt<480)finish(t,state);
      if(kind&&t>=end){
        if(kind==='sleep'&&!manual&&!attentive){
          bag=bag.filter(x=>x!=='stretch');
          begin('stretch',t,false,state);
        }else finish(t,state);
      }
      if(!kind&&state.autoPet&&!attentive&&t>=next)begin(choose(),t,false,state);
    }
    const age=t-start;
    const fade=still?1:smooth(age/(kind==='sleep'?1.22:.62))*smooth((end-t)/.79);
    const ease=still?1:1-Math.exp(-dt*12);
    for(const name of ['sleep','stretch','lick']){
      pose[name]+=((name===kind?fade:0)-pose[name])*ease;
      if(pose[name]<.0001)pose[name]=0;
    }
    const strokes=kind!=='lick'?0:still?1:Math.max(pulse(age-1.18,.18),pulse(age-1.91,.18),pulse(age-2.67,.18),pulse(age-3.48,.18));
    pose.lap+=((kind==='lick'?strokes*fade:0)-pose.lap)*(still?1:1-Math.exp(-dt*25));
    const attention=still?0:close*(1-Math.min(1,pose.sleep+pose.stretch+pose.lick));
    follow+=(attention-follow)*ease;
    const move=still?1:1-Math.exp(-dt*10.5);
    pose.lookX+=((state.lookX||0)*follow-pose.lookX)*move;
    pose.lookY+=((state.lookY||0)*follow-pose.lookY)*move;
    if(still)pose.lookX=pose.lookY=follow=0;
    return pose;
  };
}
