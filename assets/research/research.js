// The catalog uses figures from the author's own research files. Images are loaded only on demand.
const catalog={
  atlas:{
    label:'2026 · 《图书馆学研究》第 9 期 · 已发表',
    title:'基于 RoBERTa-BiLSTM-CRF 实体识别模型的知识图谱构建研究',
    sub:'宋艳辉、廖望　·　从景区介绍中提取实体和关系，写入 Neo4j。',
    images:[
      ['capital','北京','故宫博物院和慕田峪长城都连向北京和 5A。'],
      ['relations','山东','两个景区共享「山东」节点，评级和旅游资源类别各不相同。'],
      ['fujian','福建','从景区沿「位于」关系指向福建，可以看到鼓浪屿、武夷山和清源山等景区。']
    ]
  },
  synra:{
    label:'2026 · Information Processing & Management · 在投',
    title:'SynRA-NER · 句法感知与检索增强的实体识别',
    sub:'从一句景点介绍里识别设施与地名。',
    method:[
      ['句法提示','提取词性和依存关系','用 HanLP 分析句子，把词性和依存关系加入提示。'],
      ['检索例句','从标注语料找相似表达','用 FAISS 检索语义相近的例句，作为当前输入的标注参考。'],
      ['识别实体','按类型输出实体','用 LoRA 微调 Qwen3-8B，按约定格式返回实体及类别。']
    ]
  },
  triples:{
    label:'2025 · 中国情报学年会 · 会议录用',
    title:'基于实体识别与关系抽取的科学知识图谱构建研究',
    sub:'中国情报学年会暨情报学与情报工作发展论坛、博士生学术论坛',
    images:[
      ['fujian','地域查询','从福建出发，沿「位于」关系找到景区。图为相关研究的 Neo4j 查询示例。'],
      ['path','关联路径','沿共享属性继续追踪，可以找到同属水域景观或相同评级的景区。']
    ]
  },
  milct:{
    label:'2024 · ICBDDM · 已发表',
    title:'Hierarchical Multi-label Classification Model Research for Scenic Area Tourism Resources',
    sub:'MiLCT 将景区文本和标签层级一起编码，让同一景区可以归入多个类别。',
    images:[
      ['ablation','模块对比','图 4　完整模型的精确率为 62.74%，召回率为 55.88%，F1 为 59.11%。'],
      ['milct','网络结构','图 1　结合 Bi-LSTM、CNN、Transformer 与图卷积网络，提取文本和标签的特征。'],
      ['training','训练曲线','图 3　左图展示准确率变化，右图展示损失变化。']
    ]
  },
  library:{
    label:'2025 · 评价系统与年度报告',
    title:'中国图书馆影响力指数',
    sub:'参与数据库建设、评价系统开发和《数智时代中国图书馆影响力指数报告（2025）》编写。',
    dimensions:[
      ['基础实力','从馆舍面积、人员和经费了解图书馆的服务基础。'],
      ['网站影响力','通过网站评分和资源量看线上服务覆盖面。'],
      ['新媒体影响力','对比微信、微博等平台的传播表现。'],
      ['社会影响力','从网页和新闻中的可见度，观察公众关注。'],
      ['学术影响力','参考成果发表量与被引情况，观察科研传播。']
    ]
  },
  food:{
    label:'2023 · 市场调研与软件开发',
    title:'预制菜生产与前景潜力研究',
    sub:'调研福州消费者，开发数据看板与饮食健康监控系统。《预制菜数智云平台 V1.0》已登记软件著作权，著作权归福州大学。',
    images:[
      ['opinion','舆情热点','从评论中提取高频词，查看消费者如何描述口味、品质和便利性。'],
      ['industry','行业现状','结合企业注册量等历史数据，梳理行业变化。'],
      ['consumer','消费画像','从年龄、收入和职业看问卷样本的构成。'],
      ['purchase','购买行为','对照购买渠道、消费频次和购买意愿。']
    ]
  }
};
const reader=document.querySelector('#reader');
const one=(sel,root=reader)=>root.querySelector(sel);
const stage=one('.study-stage');
const close=one('.close-reader');
const reset=one('.reset-study');
const share=one('.share-study');
const address=one('.study-address');
let hintTimer;
function clearShare(){
  clearTimeout(hintTimer);
  address.hidden=true;
  one('span',share).textContent='';
  one('use',share).setAttribute('href','#i-Copy');
}
share.onclick=async()=>{
  const url=new URL(location.pathname,location.origin);
  const ablation=one('.score-options button[aria-pressed=true]');
  const model=ablation?Array.from(ablation.parentElement.children).indexOf(ablation):0;
  url.hash='study-'+reader.dataset.paper+'-'+(selection+1)+(model?'-'+model:'');
  clearShare();
  try{
    await navigator.clipboard.writeText(url.href);
    one('use',share).setAttribute('href','#i-Check');
    one('span',share).textContent='已复制图解链接';
    hintTimer=setTimeout(clearShare,1800);
  }catch{
    address.value=url.href;
    address.hidden=false;
    address.focus();
    address.select();
  }
};
const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#i-'+id+'"/></svg>';
const template=document.querySelector('#study-links').content;
let selection=0,change,abort,zoomed=false;
const libraryTypes=[['高校','2,919',2919,'#2167e3'],['公共','1,980',1980,'#12ae99'],['专业','390',390,'#f6a22c']];
function report(){
  let offset=0;
  const rings=libraryTypes.map(([,,value,c])=>{
    const percent=100*value/5289;
    const markup='<circle cx="94" cy="94" r="74" pathLength="100" stroke="'+c+'" stroke-dasharray="'+(percent-.42)+' 100" stroke-dashoffset="'+(-offset)+'"/>';
    offset+=percent;
    return markup;
  }).join('');
  return '<div class="report-chart"><svg aria-hidden="true" viewBox="0 0 188 188"><g transform="rotate(-90 94 94)" fill="none" stroke-width="24">'+rings+
    '</g></svg><div><b>5,289</b>家图书馆</div></div><ul class="report-list">'+
    libraryTypes.map(([name,count,,c])=>'<li><i style="--c:'+c+'"></i>'+name+'图书馆 <b>'+count+'</b></li>').join('')+
    '</ul>';
}
const sketches=[
  '<div class="text-strip"><mark>恭王府</mark><span>位于</span><mark>什刹海</mark><span>西南角。</span></div><div class="syntax-arc"><i></i><span>地点关系</span></div>',
  '<div class="similar"><span>标注语料</span><i></i><b>Top-k</b><i></i><span>相似例句</span></div>',
  '<div class="types"><p>恭王府<small>FAC · 设施</small></p><p>什刹海<small>LOC · 地点</small></p></div>'
];
// Table 4, Total rows. Keep the series order and colors of the original figure.
const variants=[
  ['完整模型','#4f81bd',62.74,55.88,59.11],
  ['去掉 GCN','#c0504d',61.13,54.93,58.42],
  ['去掉 Transformer','#9bbb59',65.41,53.49,58.86]
];
function compareModels(notes){
  const names=['精确率','召回率','F1'];
  const toggles=variants.map(([name,tint])=>'<button type="button" style="--tint:'+tint+'">'+name+'</button>');
  notes.innerHTML='<div class="score-options" role="group" aria-label="切换实验模型">'+toggles.join('')+'</div><div class="scores"></div>';
  const buttons=[...notes.querySelectorAll('button')];
  const scores=one('.scores',notes);
  function show(index){
    clearShare();
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
    scores.innerHTML=names.map((name,n)=>{
      const metric=variants[index][n+2];
      const delta=metric-variants[0][n+2];
      const diff=(delta>0?'+':'')+delta.toFixed(2);
      const caption=index?'<span class="gain" title="相对完整模型变化 '+diff+' 个百分点">'+diff+'</span>':'';
      return '<div><b>'+metric.toFixed(2)+'%</b><small>'+name+caption+'</small></div>';
    }).join('');
    if(index)scores.insertAdjacentHTML('beforeend','<small class="comparison-note">与完整模型相比 · 变化单位为百分点</small>');
  }
  buttons.forEach((button,index)=>{button.onclick=()=>show(index)});
  show(0);
}
function openStudy(key,initial,model=0){
  const item=catalog[key];
  const list=item.images||item.method||item.dimensions;
  const tabs=list.map(entry=>item.images?entry[1]:entry[0]);
  const refs=one('[data-cite="'+key+'"]',template);
  reader.dataset.paper=key;
  one('#study-label').textContent=item.label;
  one('#study-title').textContent=item.title;
  one('.study-sub').textContent=item.sub;
  const foot=one('.study-footer');
  foot.replaceChildren(...(refs?[...refs.children].map(node=>node.cloneNode(true)):[]));
  const tabsHTML='<div class="study-tabs" role="group" aria-label="'+(item.dimensions?'切换评价维度':item.method?'切换流程步骤':'切换原图')+'">'+tabs.map(t=>'<button type="button">'+t+'</button>').join('')+'</div>';
  const body=item.images?
    '<div class="figure-viewport"><button class="research-photo" type="button" aria-label="放大原图"><img draggable="false" decoding="async" alt=""></button><span class="image-label">'+icon('Maximize')+' 放大</span></div>':
    item.method?'<div class="method-demo"></div>':'<div class="report-view">'+report()+'</div>';
  const caption='<div class="figure-copy" aria-live="polite"></div>';
  stage.innerHTML=item.dimensions?body+tabsHTML+caption:tabsHTML+body+caption;
  const actions=[...stage.querySelectorAll('.study-tabs button')];
  const photo=one('.research-photo'),viewport=one('.figure-viewport');
  const notes=one('.figure-copy');
  abort=new AbortController();
  const options={signal:abort.signal};
  function zoom(yes=false,event){
    // Preserve the point under the finger when switching out of object-fit: contain.
    const pic=photo&&one('img',photo);
    let x=.5,y=.5;
    if(yes&&event?.detail&&pic.naturalWidth){
      const r=pic.getBoundingClientRect();
      const scale=Math.min(r.width/pic.naturalWidth,r.height/pic.naturalHeight);
      x+=(event.clientX-r.left-r.width/2)/(pic.naturalWidth*scale);
      y+=(event.clientY-r.top-r.height/2)/(pic.naturalHeight*scale);
    }
    zoomed=yes;
    reader.classList.toggle('enlarged',yes);
    if(!photo)return;
    photo.setAttribute('aria-label',yes?'还原原图':'放大原图');
    if(!yes){viewport.scrollTo(0,0);return}
    reader.scrollTop=0;
    const center=()=>{
      if(!zoomed||!viewport.isConnected)return;
      viewport.scrollTo(pic.offsetLeft+pic.offsetWidth*x-viewport.clientWidth/2,pic.offsetTop+pic.offsetHeight*y-viewport.clientHeight/2);
    };
    if(pic.complete)center();else pic.addEventListener('load',center,{once:true});
  }
  change=index=>{
    clearShare();
    zoom();
    selection=(index+list.length)%list.length;
    actions.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selection)));
    const [first,second,last]=list[selection];
    if(photo){
      const pic=one('img',photo);
      pic.alt=second+'。'+last;
      pic.src='assets/research/'+first+'.webp';
      notes.textContent=last;
      if(key==='milct'&&selection===0)compareModels(notes);
    }else if(item.method){
      one('.method-demo').innerHTML='<div class="method-step">'+sketches[selection]+'</div><small>方法示意 · 非实时推理</small>';
      notes.innerHTML='<b>'+second+'</b><span>'+last+'</span>';
    }else notes.textContent=second;
  };
  actions.forEach((button,i)=>{button.onclick=()=>change(i)});
  const scenicSpot=key==='atlas'&&document.querySelector('.places [aria-pressed=true]')?.textContent;
  change(initial??(scenicSpot==='三坊七巷'||scenicSpot==='鼓浪屿'?2:0));
  if(model&&key==='milct'&&selection===0)one('.score-options').children[model]?.click();
  if(photo){
    reset.addEventListener('click',()=>{zoom(false);photo.focus({preventScroll:true})},options);
    let drag,moved=false;
    photo.addEventListener('pointerdown',event=>{
      moved=false;
      if(!zoomed||event.pointerType!=='mouse'||event.button!==0)return;
      drag={left:viewport.scrollLeft,top:viewport.scrollTop,x:event.clientX,y:event.clientY};
      photo.setPointerCapture(event.pointerId);
    });
    photo.addEventListener('pointermove',event=>{
      if(!drag)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(Math.abs(dx)+Math.abs(dy)>5)moved=true;
      if(moved)viewport.scrollTo(drag.left-dx,drag.top-dy);
    });
    photo.addEventListener('lostpointercapture',()=>{drag=null});
    let down,lastTap=-1000;
    photo.onclick=event=>{
      if(event.detail&&performance.now()-lastTap<480)return;
      if(!moved||!event.detail)zoom(!zoomed,event);
      moved=false;
    };
    photo.addEventListener('touchstart',event=>{
      down=event.touches.length===1&&!zoomed?event.touches[0]:null;
    },{passive:true});
    photo.addEventListener('touchcancel',()=>{down=null},{passive:true});
    photo.addEventListener('touchend',event=>{
      if(!down||event.touches.length)return;
      const point=event.changedTouches[0],dx=point.clientX-down.clientX;
      if(Math.abs(dx)>54&&Math.abs(point.clientY-down.clientY)<Math.abs(dx)*.55){
        event.preventDefault();change(selection+(dx<0?1:-1));
      }else if(Math.hypot(dx,point.clientY-down.clientY)<9){
        // Chrome can suppress a synthesized click just after a horizontal swipe.
        event.preventDefault();
        lastTap=performance.now();
        zoom(true,{detail:1,clientX:point.clientX,clientY:point.clientY});
      }
      down=null;
    },{passive:false});
  }
  reader.addEventListener('keydown',event=>{
    if(event.metaKey||event.ctrlKey||event.altKey)return;
    if(event.target.closest('.score-options')&&['ArrowLeft','ArrowRight'].includes(event.key)){
      event.preventDefault();
      const next=event.key==='ArrowLeft'?event.target.previousElementSibling||event.target.parentElement.lastElementChild:event.target.nextElementSibling||event.target.parentElement.firstElementChild;
      next.focus();next.click();return;
    }
    if(zoomed){
      const dir={ArrowLeft:[-80,0],ArrowRight:[80,0],ArrowUp:[0,-80],ArrowDown:[0,80]}[event.key];
      if(dir){event.preventDefault();viewport.scrollBy(...dir)}
      return;
    }
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();change(selection+(event.key==='ArrowRight'?1:-1));actions[selection].focus({preventScroll:true});
  },options);
  reader.addEventListener('cancel',event=>{
    if(zoomed){event.preventDefault();zoom(false);photo.focus({preventScroll:true})}
  },options);
  reader.showModal();
  reader.scrollTop=0;
}
for(const button of document.querySelectorAll('[data-study]')){
  button.addEventListener('click',()=>openStudy(button.dataset.study));
}
close.addEventListener('click',()=>reader.close());
reader.addEventListener('click',event=>{if(event.target===reader)reader.close()});
reader.addEventListener('close',()=>{
  if(reader.open)return;
  abort?.abort();stage.replaceChildren();clearShare();
  if(location.hash.startsWith('#study-')){
    const key=reader.dataset.paper;
    const section=key==='atlas'?'publications':(key==='food'||key==='library')?'projects':'papers';
    history.replaceState(history.state,'','#'+section);
  }
  zoomed=false;change=null;reader.classList.remove('enlarged');
});

// A shared link locates both the figure and the corresponding card underneath.
function openShared(){
  const match=location.hash.match(/^#study-([a-z]+)-([1-9])(?:-([12]))?$/);
  if(!match){if(reader.open)reader.close();return}
  const [,key,slide,model]=match;
  if(!Object.hasOwn(catalog,key))return;
  const item=catalog[key];
  if(Number(slide)>(item.images||item.method||item.dimensions).length)return;
  const button=document.querySelector('[data-study="'+key+'"]');
  if(reader.open){abort.abort();reader.close()}
  button.closest('article,figure').scrollIntoView({block:'center',behavior:'instant'});
  button.focus({preventScroll:true});
  openStudy(key,Number(slide)-1,Number(model)||0);
}
window.addEventListener('hashchange',openShared);
openShared();
