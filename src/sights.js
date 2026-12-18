// Eight original, small-scale landscape studies, not measured reconstructions.
// Offline lighting, poster generation and live rendering use exactly the same geometry.
export function makeSight(key,kit){
  const {reset,group,merge,clean,box:solid,ball,gem,cyl,rod,path,surface,rand,pick,pi,tau,sin,cos}=kit;
  // A bevel under a screen pixel needlessly repeats hundreds of vertices
  // per window. Keep full rounding for the large, visible silhouettes.
  const box=(p,c,x,y,z,w,h,d,r=0)=>solid(p,c,x,y,z,w,h,d,r<.024?0:r);
  reset();
  const root=group();
  const cream=0xfff1c9,chalk=0xfffae9,gold=0xffba37,wood=0x974020,dark=0x552f2a,
        roof=0x214257,slate=0x355771,red=0xe44222,copper=0xff762c,sea=0x1bc6d3,
        pine=0x087161,ivy=0x2eae58,lime=0x94d434,grass=0x8bd241,stone=0xc5b6a4;
  const bushes=[pine,ivy,0x68ba2d,lime,0xc7db3f],leaves=[0x0a9462,0x42bc48,0xa6d629,0xfac13c];
  function disk(c,y,r,h,b=r,p=root,n=72){
    return cyl(p,c,0,y,0,r,h,b,n);
  }
  function pedestal(land=false){
    disk(0x144568,-.6,2.73,.13,2.57);
    disk(0xfadb8c,-.501,2.83,.074,2.72);
    disk(land?0xc77c45:0x147cbf,-.34,2.94,.265,2.82);
    disk(land?0xf2b462:0x20abc8,-.17,3,.115,2.94);
    disk(land?grass:sea,-.055,3,.115);
    if(land)return;
    for(let i=0;i<43;i++){
      const a=rand(0,tau),r=rand(.5,2.87),x=r*cos(a),z=r*sin(a);
      ball(root,pick([0x8af2ed,0x039cc1,0x5de2df]),x,.008,z,rand(.049,.186),.009,rand(.019,.036),6);
    }
    for(let i=0;i<14;i++){
      const a=i*.449;
      const line=[];
      for(let k=0;k<4;k++)line.push([2.932*cos(a+.066*k),.011,2.932*sin(a+.066*k)]);
      path(root,0x9af6ef,line,.012,6,4);
    }
  }
  function grove(x,z,w,d,y=.16){
    const g=group(root,x,0,z);
    ball(g,0xffd589,0,0,0,w*1.08,.205,d*1.085,22);
    ball(g,grass,0,.045,0,w,.21,d,20);
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      if(i%3===0)gem(g,stone,w*.997*cos(a),.073,d*.979*sin(a),.171,.112,.137);
      else ball(g,pick(bushes),w*.875*cos(a),y,d*.844*sin(a),rand(.12,.222),rand(.115,.214),rand(.127,.224),8);
    }
    return g;
  }
  function tree(x,y,z,k=1,tint=pick(leaves)){
    const g=group(root,x,y,z);g.scale.setScalar(k);
    cyl(g,wood,0,.335,0,.068,.75,.108,7);
    ball(g,tint,.02,.984,0,.368,.52,.349,12);
    for(const s of [-1,1]){
      rod(g,wood,[0,.36,0],[s*.219,.72,.036],.06,.045,6);
      ball(g,tint,s*.212,.83,.045,.266,.31,.27);
    }
  }
  function willow(x,y,z,k){
    const g=group(root,x,y,z);g.scale.setScalar(k);
    path(g,wood,[[0,0,0],[-.103,.416,0],[.039,.935,.119],[.146,1.29,.046]],.076,11);
    for(let i=0;i<15;i++){
      const a=i*2.395,t=rand(.33,.701),dx=t*cos(a),dz=t*sin(a),h=rand(1.25,1.54);
      const c=pick([0x46b445,0x9ed531,0x65cf38]);
      rod(g,wood,[.082,1.016,.053],[.084+.606*dx,h,.583*dz],.047,.019);
      ball(g,c,.084+.643*dx,h,.65*dz,.188,.173,.183,8);
      path(g,c,[[.084+dx*.626,h+.122,.64*dz],[.083+dx*.914,h+.025,.94*dz],[.106+dx,h-.241,dz],[.074+dx,h-rand(.67,1.039),dz]],.032,9,4);
    }
  }
  function palm(x,y,z,k,sign){
    const g=group(root,x,y,z,sign*.42);g.scale.setScalar(k);
    path(g,wood,[[0,0,0],[sign*.113,.519,0],[sign*.175,1.09,0],[.15*sign,1.517,.082]],.078,12);
    for(let j=0;j<9;j++){
      const s=group(g,sign*.151,1.505,.081,tau*j/9);
      const dx=rand(.634,.88),height=rand(.113,.331);
      const c=pick([0x31b854,0x0d9b58,0x72c92c]);
      for(let side of [-1,1]){
        const leaf=surface(s,c,9,3,(u,v)=>{
          const t=side===1?v:1-v;
          return [side*.155*sin(pi*u)*t,height*sin(pi*u)-.174*u*u-.075*t*sin(pi*u),u*dx];
        });
        leaf.rotation.x=j%2?-.17:.083;
      }
    }
    for(let j=0;j<3;j++)ball(g,0xe98a20,sign*.147+.109*cos(j*tau/3),1.481,.112+.105*sin(j*tau/3),.082);
  }
  function fir(x,y,z,k=1){
    const g=group(root,x,y,z);g.scale.setScalar(k);
    cyl(g,wood,0,.24,0,.068,.55,.095,8);
    for(let i=0;i<3;i++)cyl(g,[pine,0x16ad74,0x88d731][i],0,.69+i*.36,0,.025,.86,.434-i*.075,10);
  }
  function ledge(g,c,x,z,w,h,d){
    box(g,c,x,h*.5,z,w,h,d,.042);
    box(g,cream,x,h,z,w+.02,.046,d+.02,.015);
  }
  function lantern(g,x,y,z,k=1){
    const o=group(g,x,y,z);o.scale.setScalar(k);
    cyl(o,gold,0,.123,0,.055,.045);
    ball(o,0xff3e19,0,0,0,.135,.124,.135);
    cyl(o,gold,0,-.156,0,.028,.112);
  }
  function sampan(x,z,k,angle,sail=false){
    const g=group(root,x,.02,z,angle);
    g.scale.setScalar(k);
    ball(g,sail?chalk:wood,0,.098,0,.757,.18,.297,15);
    ball(g,sail?gold:dark,0,.195,0,.671,.071,.274,15);
    if(sail){
      cyl(g,0xe89838,0,.721,0,.026,1.17);
      for(const sign of [-1,1]){
        const p=group(g,.048*sign,.36,0);
        surface(p,sign===1?cream:copper,8,8,(u,v)=>[sign*.55*(1-v)*u,.91*v,.207*(1-v)*sin(u*pi)]);
        surface(p,sign===1?cream:copper,8,8,(u,v)=>[sign*.55*(1-v)*(1-u),.91*v,.207*(1-v)*sin(u*pi)]);
      }
      box(g,red,.113,1.214,0,.24,.135,.028,.012);
    }else{
      ball(g,roof,.074,.234,0,.391,.329,.257,14);
      for(let i=-1;i<=1;i++)path(g,0xdbb277,[[i*.143+.08,.234,.246],[i*.143+.08,.483,.17],[i*.143+.08,.55,0],[i*.143+.08,.483,-.17],[i*.143+.08,.234,-.246]],.016,10);
      rod(g,wood,[-.56,.31,0],[-.956,.011,.45],.026);
    }
    for(const s of [-1,1])ball(g,0xd3ffff,.01,.003,s*.364,.518,.014,.021,7);
  }
  function arch(x,z,k,a){
    const g=group(root,x,0,z,a);g.scale.setScalar(k);
    for(let s of [-1,1]){
      box(g,stone,s*.99,.234,0,.59,.49,.557,.05);
      box(g,chalk,s*1.14,.49,0,.47,.12,.583,.03);
    }
    for(let i=-7;i<=7;i++){
      const b=i*.163,c=cos(b),s=sin(b);
      const p=group(g,.991*s,.933*c,0,0,0,-b);
      box(p,i%2?0xe8d9be:0xfdebc7,0,-.082,0,.179,.253,.565,.019);
      box(p,cream,0,.042,0,.188,.054,.663,.011);
      for(const r of [-1,1]){
        if(i%2===0){
          cyl(p,stone,0,.214,r*.26,.031,.284);
          ball(p,cream,0,.357,r*.26,.05);
        }
        box(p,cream,0,.295,r*.26,.235,.04,.056,.01);
      }
    }
  }
  function pagoda(x,z,k){
    const g=group(root,x,.216,z,.2);g.scale.setScalar(k);
    disk(cream,.104,.879,.209,.96,g,8);
    for(let i=0;i<5;i++){
      const y=.224+i*.531,w=.964-i*.07;
      const f=group(g,0,y,0);f.scale.set(w,1,w);
      disk(0xfaaf3e,.06,.775,.128,.786,f,8).rotation.y=pi/8;
      disk(0xc44514,.254,.632,.313,.641,f,8).rotation.y=pi/8;
      for(let j=0;j<8;j++){
        const s=group(f,0,0,0,j*pi/4);
        for(const h of [-1,0,1]){
          box(s,0x712825,h*.153,.253,.59,.083,.213,.027);
          box(s,gold,h*.153,.23,.61,.014,.193,.013);
        }
        for(const h of [-1,1])cyl(s,red,h*.242,.25,.59,.025,.369);
        box(s,cream,0,.147,.709,.615,.051,.054,.013);
      }
      disk(0x87372c,.457,.586,.144,.952,f,8).rotation.y=pi/8;
      disk(0xffac30,.492,.597,.158,.953,f,8).rotation.y=pi/8;
      for(let j=0;j<8;j++){
        const v=group(f,0,0,0,pi/8+j*pi/4);
        rod(v,gold,[0,.429,.79],[0,.547,1.027],.065,.022);
        ball(v,0xf45924,0,.385,.981,.037);
      }
    }
    disk(0xde681e,2.96,.106,.37,.56,g,8);
    disk(gold,3.398,.021,.63,.127,g,12);
    for(let i=0;i<3;i++)ball(g,gold,0,3.196+i*.16,0,.11-i*.018);
  }
  function lake(){
    pedestal();
    grove(.66,-.79,1.69,1.31);grove(-1.45,-.64,1.01,1.16);
    pagoda(.749,-.83,.944);
    for(const [x,z,k] of [[-1.76,-.91,.98],[-1.322,-1.348,1.12],[-.55,-1.247,.817],[1.65,-1.05,.784],[1.94,-.41,.57]])fir(x,.155,z,k);
    tree(-2.12,.123,-.14,.616,0xed7c4c);willow(1.591,.107,.081,.747);
    arch(-1.21,.52,.76,-.345);
    for(const [x,z,k] of [[-.788,1.793,.862],[.295,1.028,.688],[1.07,1.949,.874]]){
      const g=group(root,x,0,z);g.scale.setScalar(k);
      disk(0xded0aa,.088,.242,.185,.32,g,12);
      ball(g,stone,0,.342,0,.211,.23,.211);
      for(let m=0;m<5;m++)ball(g,dark,.19*sin(m*tau/5),.355,.19*cos(m*tau/5),.043,.056,.043);
      disk(cream,.556,.113,.106,.25,g);
      ball(g,cream,0,.69,0,.093,.122,.093);
      for(let m=0;m<4;m++)ball(g,0x8efaff,.39*sin(m*pi/2),.018,.39*cos(m*pi/2),.108,.012,.106,6);
    }
    sampan(1.964,.873,.621,-.61);
  }
  function home(x,z,ang,k,h,merchant=false){
    const g=group(root,x,.236,z,ang);
    g.scale.setScalar(k);
    const front=.567, tile=merchant?0x2a4858:slate;
    box(g,merchant?0x975432:chalk,0,h/2,0,1.46,h,1.114,.037);
    box(g,stone,0,.07,0,1.492,.14,1.153,.031);
    for(let s of [-1,1]){
      for(let i=0;i<2;i++){
        const floor=i*1.05;
        if(floor>h-.42)break;
        for(const side of [-1,1]){
          const o=group(g,s*.488,floor+.55,side*front,side<0?pi:0);
          box(o,wood,0,0,0,.339,.446,.054,.008);
          box(o,merchant?0xffcb61:dark,0,0,.038,.262,.352,.047);
          for(let b=-1;b<=1;b++)box(o,merchant?dark:wood,b*.074,0,.078,.018,.35,.02);
          box(o,wood,0,0,.074,.29,.028,.019);
          box(o,tile,0,.273,.04,.425,.052,.138,.012);
        }
      }
      const o=group(g,0,h+.217,s*.322,0,s*.553);
      box(o,tile,0,0,0,1.65,.125,.844,.023);
      for(let j=-7;j<=7;j++)box(o,roof,j*.109,.067,0,.042,.053,.837,.015);
      const wing=group(g,s*.761,0,0,s*pi/2);
      box(wing,0x776962,0,.063,0,1.112,.134,.053);
      if(merchant){
        for(let l=0;l<(h>1.8?2:1);l++){
          box(wing,dark,0,.55+1.02*l,.009,.714,.542,.06,.009);
          box(wing,0xffb252,0,.55+1.02*l,.046,.618,.422,.036);
          for(let m=-2;m<=2;m++)box(wing,wood,m*.117,.55+1.02*l,.073,.036,.483,.025);
          box(wing,dark,0,.581+1.02*l,.066,.664,.043,.022);
          box(wing,tile,0,.877+1.02*l,.016,.859,.078,.241,.013);
        }
      }else{
        const p=group(wing,0,h*.603,.033,0,pi/2);
        disk(roof,0,.248,.061,.248,p,12);
        disk(0xf8c076,.035,.202,.06,.202,p,12);
        for(let m=-1;m<=1;m++)for(let n=0;n<2;n++){
          const r=group(p,0,0,0,n*pi/2);
          box(r,wood,m*.103,.085,0,.024,.021,m===0?.432:.362);
        }
        for(let s of [-1,1]){
          box(wing,stone,s*.465,h*.48,.019,.032,h*.804,.042,.013);
          box(wing,wood,s*.444,h+.031,.102,.048,.042,.26,.009);
          lantern(wing,s*.444,h-.101,.172,.611);
        }
      }
      if(!merchant){
        // Horse-head firewalls at the gable ends.
        for(let j=-1;j<=1;j++){
          const v=1-Math.abs(j),peak=h+.423+v*.302;
          box(g,chalk,s*.7,peak*.5,j*.4,.112,peak,.406,.024);
          box(g,0x192e46,s*.7,peak,j*.4,.178,.085,.437,.022);
        }
        for(let m of [-1,1])rod(g,roof,[s*.7,h+.42,.50*m],[s*.7,h+.527,.658*m],.051,.032);
      }
    }
    box(g,tile,0,h+.468,0,1.66,.122,.138,.049);
    box(g,dark,0,.438,.582,.472,.878,.058,.017);
    for(const s of [-1,1]){
      box(g,wood,s*.108,.4,.62,.199,.75,.032,.009);
      ball(g,gold,s*.043,.387,.649,.024);
      lantern(g,s*.548,h-.135,.706,.835);
    }
    box(g,0x171c26,0,h-.142,.63,.52,.171,.038,.012);
    for(let i=-1;i<=1;i++)box(g,gold,i*.135,h-.134,.653,.063,.068,.006);
    if(merchant){
      box(g,0xb96227,0,1.014,.671,1.66,.118,.44,.026);
      box(g,dark,0,1.32,.851,1.68,.06,.075,.016);
      for(let i=-5;i<=5;i++)box(g,0x753716,i*.144,1.133,.851,.044,.319,.044);
    }
  }
  function alley(){
    pedestal(true);
    disk(0xdbac73,.041,2.93,.102);
    disk(0xf0cc92,.11,2.84,.069);
    for(let i=-7;i<=7;i++)for(let j=-1;j<=1;j++){
      const c=pick([0xcbc1b2,0xe3d5c0,0xece2c9]);
      box(root,c,j*.395,.168,i*.33,.388,.097,.319,.018);
    }
    for(let s of [-1,1]){
      for(let i=-1;i<=1;i++){
        const k=i===0?1.12:.937;
        home(s*1.371,1.602*i,-s*pi/2,k,1.016+.096*i*s);
        for(let j=0;j<3;j++)box(root,0xc3b5a6,s*(.62+j*.38),.163,i*1.573,.424,.192,1.531,.017);
      }
      for(let i=-3;i<=3;i++){
        const z=i*.68,x=Math.sqrt(7.4-z*z);
        ball(root,pick(bushes),s*x,.222,z,.287,.326,.413);
      }
      tree(s*2.205,.117,-.874,.877);
      tree(s*2.18,.175,.77,.698,lime);
      box(root,0x778a89,s*.475,.47,1.983,.114,.617,.114,.021);
      ball(root,cream,s*.475,.834,1.983,.104);
    }
    for(let i=-1;i<=1;i++){
      path(root,dark,[[-.784,1.534,1.281*i],[0,1.427,1.255*i],[.784,1.534,1.281*i]],.011,9);
      for(let j=-1;j<=1;j++)lantern(root,j*.365,1.304,1.257*i,.821);
    }
    home(0,-2.14,0,.748,1.008);
    // An old banyan with two broad groups of leaves framing the entrance.
    for(const s of [-1,1]){
      rod(root,wood,[.609,.083,2.006],[.528,1.242,2.001],.094,.055);
      rod(root,wood,[.529,1.052,2.005],[.514+s*.322,1.45,2.011],.061,.046);
      ball(root,ivy,.476+s*.263,1.544,2.016,.358,.35,.304,14);
      ball(root,lime,.471+s*.253,1.707,2.012,.283,.256,.254,12);
    }
    for(const [x,z] of [[-.644,2.29],[-1.093,2.081],[1.215,2.076]])tree(x,.17,z,.486);
  }
  function canal(){
    pedestal();
    for(let s of [-1,1]){
      box(root,stone,s*1.584,.146,0,1.393,.35,3.783,.066);
      for(let i=-1;i<=1;i++)home(1.62*s,1.221*i,-s*pi/2,.816,(s===1&&i===0||s===-1&&i===-1)?2.072:1.055,i<1);
      for(let j=-4;j<=4;j++){
        box(root,0xdfd5c2,s*.923,.275,j*.394,.32,.134,.382,.028);
        cyl(root,wood,.78*s,.215,j*.394,.035,.358);
      }
      tree(s*2.327,.105,.72,.838,s<0?lime:ivy);
      tree(s*2.271,.079,-.778,.659);
      for(let i=0;i<3;i++)ball(root,pick(bushes),s*(2.326+i*.16),.087,.29-i*.362,.348,.359,.533);
    }
    arch(0,-1.728,.69,.055);
    arch(0,1.169,.885,0);sampan(-.189,1.951,.718,1.191);
    sampan(.02,-1.299,.629,1.901);
    for(let s of [-1,1])for(let j=0;j<3;j++)box(root,wood,s*1.433,.287-j*.079,s*(1.961+j*.141),.616,.081,.16,.019);
  }
  function villa(){
    pedestal();
    grove(-.234,-.274,2.529,1.916);
    const g=group(root,-.25,.177,-.466,.188);
    const brick=0xc7502d;
    ledge(g,0xffd591,0,0,2.713,.237,1.845);
    box(g,brick,0,1,0,2.422,1.583,1.446,.061);
    for(let i=0;i<3;i++)box(g,cream,0,.286+.766*i,0,2.602,.096,1.708,.024);
    for(let i=0;i<2;i++)for(let j=0;j<4;j++){
      const side=group(g,0,.322+i*.76,0,j*pi/2);
      const n=j%2?3:5,front=j%2?1.21:.718;
      for(let m=0;m<n;m++){
        const x=(m-(n-1)/2)*.496;
        box(side,roof,x,.228,front,.317,.47,.055);
        ball(side,roof,x,.44,front,.16,.164,.044);
        box(side,0xffae47,x,.247,front+.04,.03,.495,.025);
        box(side,cream,x,.355,front+.054,.312,.036,.016);
        const arc=[];
        for(let l=0;l<=8;l++)arc.push([x+.19*cos(l*pi/8),.434+.186*sin(l*pi/8),front+.063]);
        path(side,cream,arc,.03,8,5);
      }
      for(let m=0;m<=n;m++){
        const x=(m-n/2)*.496;
        cyl(side,cream,x,.344,front+.123,.039,.689,.05,8);
        box(side,0xffcc7b,x,.05,front+.123,.114,.098,.126,.016);
      }
    }
    disk(cream,1.937,.895,.219,1.017,g,8).rotation.y=pi/8;
    disk(0xffb46d,2.214,.802,.377,.812,g,8).rotation.y=pi/8;
    for(let j=0;j<8;j++){
      const face=group(g,0,2.193,0,j*pi/4);
      box(face,roof,0,0,.755,.332,.231,.041,.01);
      for(let s=-1;s<=1;s++)box(face,cream,s*.177,0,.784,.037,.317,.023,.006);
    }
    disk(cream,2.413,.935,.077,.924,g,8);
    surface(g,red,40,16,(u,v)=>[.918*sin(tau*u)*cos(pi*v/2),2.44+.709*sin(pi*v/2),.918*cos(tau*u)*cos(pi*v/2)]);
    // The dome springs from the octagonal drum.
    for(let j=0;j<8;j++){
      const rib=group(g,0,2.44,0,j*pi/4);
      path(rib,0xff8843,Array.from({length:9},(_,u)=>[0,.708*sin(u*pi/16),.918*cos(u*pi/16)]),.019,9,5);
    }
    disk(cream,3.192,.136,.183,.146,g,8);
    disk(0xba4128,3.374,.022,.203,.188,g,8);
    for(let j=0;j<5;j++)box(g,cream,0,.103-j*.047,1.016+j*.106,.844+j*.042,.09,.153,.018);
    for(let s of [-1,1]){
      palm(1.604*s,.147,.304,1.144,s);tree(2.082*s,.149,-.35,.804,lime);
      fir(s*1.583,.095,-1.385,.793);
      tree(s*1.271,.144,1.055,.529,0xf1bd32);
    }
    sampan(1.11,1.917,.743,-.88,true);
  }
  function roundHouse(){
    pedestal(true);
    disk(0xe0b975,.053,2.164,.136);
    const g=group(root,0,.12,0,.197);
    function ring(radius,h,count,inside=false){
      const len=tau*radius/count;
      for(let j=0;j<count;j++){
        const a=(j+.5)*tau/count;
        const p=group(g,0,0,0,a);
        const door=!inside&&(j===0||j===count-1);
        const c=j%3===0?0xeaa75b:0xf3b86e;
        box(p,inside?wood:c,0,h*.5,radius,len*1.01,h,inside?.227:.405,.017);
        const z=radius+(inside?.139:.214);
        if(!inside){
          box(p,0x956145,0,.105,z-.019,len*1.026,.21,.079,.011);
          for(let r=0;r<2;r++)box(p,dark,0,h-.287-r*.27,z,.097,.135,.034,.011);
          if(door){
            const side=j===0?-1:1;
            box(p,dark,0,.431,z,len*.99,.862,.035,.02);
            box(p,wood,0,.42,z+.033,len*.899,.736,.033,.014);
            box(p,gold,side*.129,.405,z+.058,.061,.045,.025,.006);
            box(p,roof,0,.969,z+.041,len*1.49,.115,.295,.021);
            lantern(p,-side*.182,.71,z+.153,.753);
          }
        }
        for(let r=0;r<(inside?1:3);r++){
          const z0=radius-(inside?.138:.265);
          box(p,dark,0,.267+r*.45,z0,len*.624,.326,.071,.012);
          box(p,0xe87836,0,.175+r*.45,z0-.05,len*.93,.072,.103,.014);
          box(p,wood,len*.429,h/2,z0-.1,.033,h,.051);
        }
      }
      for(const s of [-1,1]){
        for(let j=0;j<5;j++){
          const r=radius+s*.104*j;
          const strip=surface(g,j%2?0x26485c:0x34536c,64,1,(u,v)=>{
            const a=tau*u,rr=r+s*.105*(s>0?1-v:v);
            return [rr*sin(a),h+.286-.64*Math.abs(rr-radius),rr*cos(a)];
          });
          strip.position.y=.02;
        }
      }
      for(let j=0;j<count;j++){
        const p=group(g,0,h,0,j*tau/count);
        rod(p,roof,[0,.31,radius],[0,.015,radius+.534],.027,.044);
        rod(p,roof,[0,.31,radius],[0,.015,radius-.531],.024,.039);
      }
    }
    ring(1.91,1.605,32);ring(.863,.556,16,true);
    disk(0x9a5c37,.141,.28,.25,.301,g,12);
    disk(0x2c898a,.273,.196,.036,.214,g,12);
    for(let i=0;i<19;i++){
      const a=.621+i*(tau-1.268)/18,x=2.629*sin(a),z=2.629*cos(a);
      if(i%3===0)tree(x,.013,z,rand(.403,.607),i%2?ivy:lime);
      else ball(root,pick(bushes),x,.118,z,.229,.185,.226);
    }
    for(let i=0;i<4;i++)box(g,stone,0,.053,2.229+.185*i,.953,.122,.176,.024);
  }
  function archipelago(){
    pedestal();
    const islands=[
      [-.51,-1.44,1.05,.74,.701],[-1.814,-.653,.727,.773,.486],
      [.94,-.997,.791,.599,.63],[1.957,-.242,.576,.916,.438],
      [-.59,.28,.962,.568,.478],[.376,.563,.411,.396,.301],
      [-1.815,1.122,.545,.358,.277],[1.589,1.399,.793,.34,.33],
      [-.518,1.82,.637,.371,.403],[-.137,2.31,.321,.212,.239]
    ];
    for(const [x,z,w,d,h] of islands){
      const g=group(root,x,0,z,rand(-.277,.273));
      ball(g,cream,0,-.026,0,w*1.059,h*.532,d*1.065,18);
      ball(g,pick([0x3fbb65,0x79ce54]),0,.025,0,w,h,d,16);
      for(let i=0;i<19;i++){
        const a=i*2.43,t=Math.sqrt((i+.41)/19);
        ball(g,pick([pine,ivy,0x97d04a,0x07996d]),t*w*cos(a)*.837,h*Math.sqrt(1-t*t)*.897+.038,d*t*sin(a)*.837,w*.219,h*rand(.24,.563),d*.219,8);
      }
    }
    for(let i=0;i<5;i++)fir(-.56+.382*i,.34,-1.242,.668-.055*i);
    for(let i=0;i<2;i++)sampan(.713-.589*i,1.612-.305*i,.693-i*.213,-.943,true);
    // A tiny tethered sightseeing balloon above the main island.
    const g=group(root,-1.123,2.708,.224);
    box(g,wood,0,-.83,0,.323,.22,.268,.025);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      const color=i%2?red:cream;
      surface(g,color,6,15,(u,v)=>{
        const r=(.654+.02*sin(pi*u))*(.204+.816*(1-Math.pow(Math.abs(v-.623)/(v>.623?.38:.825),2)))**.55;
        const t=a+u*tau/10;
        return [r*sin(t),1.328*v-.509,r*cos(t)];
      });
      if(i%2)rod(g,wood,[.122*sin(a),-.787,.11*cos(a)],[.345*sin(a),-.419,.345*cos(a)],.013);
    }
    ball(g,red,0,.807,0,.323,.114,.323);
    disk(gold,-.529,.253,.128,.149,g);
  }
  function peak(x,z,r,h,jade=false){
    const g=group(root,x,.035,z,rand(0,pi));
    const colors=jade?[0x406668,0x647c72,0x90a19a]:[0x9c4e38,0xc26540,0xe0844b];
    const n=11;
    const profile=Array.from({length:n},()=>rand(.81,1.106));
    for(let layer=0;layer<5;layer++){
      const y=layer*h*.183;
      const shape=[[1,.9],[.923,.822],[.824,.792],[.805,.738],[.742,.602]][layer];
      const wall=surface(g,colors[[0,1,2,1,2][layer]],n,1,(u,v)=>{
        const a=u*tau;
        const radius=r*profile[Math.round(u*n)%n]*shape[v];
        return [radius*sin(a),y+v*h*.184,radius*cos(a)*.816];
      });
      wall.position.x=layer*r*.016;
      const face=(angle,f)=>{
        const u=n*angle/tau,i=Math.floor(u),q=u-i;
        const k=r*(shape[0]*(1-f)+shape[1]*f);
        const at=(j,trig)=>k*profile[j%n]*trig(tau*j/n);
        return [wall.position.x+at(i,sin)*(1-q)+at(i+1,sin)*q,.816*(at(i,cos)*(1-q)+at(i+1,cos)*q)];
      };
      for(let v=0;v<=2;v++){
        const [x,z]=face(layer*.873+v*1.928,.41);
        const c=jade?0x789590:0xe5965f;
        gem(g,c,x,y+h*.078,z,r*.068,h*.071,r*.058);
      }
      if(layer===1||layer===3)for(let j=0;j<8;j++){
        const a=tau*j/8;
        if(rand()<.44)continue;
        const [x,z]=face(a,0);
        ball(g,layer===1?pine:ivy,x,y,z,.161*r,.125,.159*r,7);
      }
    }
    ball(g,jade?pine:ivy,.06*r,h*.91,0,r*.702,h*.109,r*.585,13);
    for(let i=0;i<12;i++){
      const a=i*2.4;
      ball(g,pick(bushes),.49*r*cos(a)+.087*r,h*.954,.407*r*sin(a),r*.217,r*.226,r*.213,8);
    }
  }
  function hills(falls=false){
    pedestal();
    const rocks=falls?[
      [-1.076,-.716,1.143,2.86],[1.14,-.57,1.044,2.46],
      [-1.911,.439,.778,1.778],[1.927,.392,.655,1.454],[.321,-1.774,.934,3.346]
    ]:[
      [-1.347,-.433,1.084,2.108],[-.868,-1.451,.922,2.961],[.479,-1.437,.917,3.27],
      [1.675,-.493,.696,2.466],[1.333,.314,.535,1.86],[-2.005,.572,.594,1.531]
    ];
    for(const rock of rocks)peak(...rock,falls);
    for(let i=0;i<36;i++){
      const a=.103+pi*i/34;
      const x=2.308*cos(a),z=-2.174*sin(a)+.42;
      ball(root,pick(bushes),x,.104,z,.337,rand(.219,.467),.312,8);
    }
    for(let i=0;i<4;i++)fir(-1.88+.277*i,.091,.796,.62-i*.059);
    if(falls){
      const g=group(root,0,0,-.317);
      for(let i=-1;i<=1;i++)gem(g,0x768379,i*.51,2.113,0,.849,.203,.478);
      for(let j=0;j<7;j++)ball(g,pick(bushes),-.841+.278*j,2.222,.186,.182,.117,.191);
      for(let i=-4;i<=4;i++){
        const x=i*.093,h=2.74-.053*Math.abs(i),c=pick([0x9dffff,0x24cef2,0x8ad9f4,0xe9ffff]);
        path(g,c,[[x,h,-1.049],[x,h-.341,-.805],[x,h*.485,-.308],[x,1.082,.417],[x*.834,.23,.613],[x*1.354,.015,.987]],rand(.057,.083),12,6);
      }
      for(let j=0;j<19;j++)ball(root,0xd6ffff,rand(-.645,.675),rand(.047,.21),rand(.332,.983),.109,.12,.157,7);
      arch(-.107,1.738,.802,-.196);
      for(let s of [-1,1]){grove(s*1.35,1.503,.504,.438);tree(s*1.384,.113,1.558,.73,lime)}
    }else{
      const g=group(root,.362,.085,1.678,-.457);
      for(let i=-3;i<=3;i++)cyl(g,i%2?0xf8bd5d:0xd38c3c,0,.015,.112*i,.059,1.946,.059,8).rotation.z=pi/2;
      for(const s of [-1,1])box(g,wood,s*.683,.104,0,.061,.064,.855);
      for(let j=0;j<2;j++){
        box(g,wood,.152+j*.362,.234,0,.084,.336,.486,.018);
        box(g,0xffbc48,.072+j*.362,.277,0,.256,.093,.523,.024);
      }
      const figure=group(g,-.564,.125,0);
      disk(cream,.202,.125,.4,.137,figure,10);ball(figure,0xe99563,0,.547,0,.15);
      disk(0xf5a436,.73,.043,.184,.291,figure,12);
      rod(figure,wood,[-.64,-.246,.385],[.354,1.052,.326],.022);
    }
  }
  const models={xihu:lake,lanes:alley,isle:villa,wuyi:()=>hills(),tulou:roundHouse,
    tiantai:()=>hills(true),qiandao:archipelago,wuzhen:canal};
  models[key]();
  const geometry=merge(root);
  clean();
  return geometry;
}
