import {places,types} from './places.js';
import {shareLink,viewRoute} from './share.js';

const room=document.querySelector('#atlas-room'),panel=document.querySelector('.atlas');
const item=q=>room.querySelector(q);
const plot=panel.querySelector('.network');
const tabs=[...panel.querySelectorAll('.places button')];
const preview=plot.querySelector('.landmark'),picture=preview.querySelector('img');
const edges=[...plot.querySelectorAll('.facet')];
const label=(place,key)=>key==='region'?place.province:key==='grade'?place.rating:types[key];
const path=(p,sm=false)=>'assets/research/places/'+p.key+(sm?'-sm':'')+'.webp';
const two=value=>String(value).padStart(2,'0');
let first=places[0],current=first,relation='BBA',session=0,viewer;
const hash=()=>'atlas-'+current.key+'-'+relation;
const route=viewRoute('atlas',hash);
const clearLink=shareLink(item('.room-share'),item('.room-address'),hash);
const target=item('.globe');
const hero=item('.specimen img');
const controls=item('.facets');
const neighbors=item('.neighbors');

function showPreview(p){
  first=p;
  tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(places[i]===p)));
  panel.querySelector('.sample').textContent=p.full;
  preview.setAttribute('aria-label','查看'+p.name+' 3D 模型');
  preview.querySelector('b').textContent=p.name;
  picture.dataset.src=picture.src=path(p);
  ['region','grade',...p.tags.slice(0,2)].forEach((key,i)=>{
    edges[i].dataset.explore=key;
    edges[i].querySelector('strong').textContent=label(p,key);
  });
}
tabs.forEach((button,i)=>button.onclick=()=>showPreview(places[i]));
// Decoration stays separate from real relations.
function stars(){
  const layer=plot.querySelector('.starmap'),stars=[];
  let seed=312;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  for(let i=0;i<87;i++){
    const a=rand()*6.283,r=139+rand()*233;
    stars.push([Math.round(300+r*Math.cos(a)),Math.round(207+r*.75*Math.sin(a))]);
  }
  const lines=[];
  layer.innerHTML=stars.map(([x,y],i)=>{
    for(let j=0;j<i;j++){
      const [a,b]=stars[j];
      if((x-a)**2+(y-b)**2<3100)lines.push('M'+a+' '+b+'L'+x+' '+y);
    }
    return '<circle cx="'+x+'" cy="'+y+'" r="'+(1+rand()*1.56).toFixed(1)+'"/>';
  }).join('')+'<path d="'+lines.join('')+'"/>';
}
if('IntersectionObserver' in window){
  const obs=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){obs.disconnect();stars()}
  },{rootMargin:'220px'});
  obs.observe(plot);
}else stars();

function linked(p,key){
  return places.filter(other=>other!==p&&(key==='region'?other.province===p.province:
    key==='grade'?other.rating===p.rating:other.tags.includes(key)));
}
function setRelation(key){
  clearLink();
  relation=key;
  const matches=linked(current,key);
  for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.code===key));
  const description=key==='region'?'同在'+current.province:key==='grade'?'同为 '+current.rating+' 景区':'同属「'+types[key]+'」';
  item('.match-note').textContent=description+' · 另有 '+matches.length+' 处';
  neighbors.replaceChildren();
  for(const place of matches){
    const button=document.createElement('button');
    button.type='button';button.dataset.dest=place.key;
    button.innerHTML='<img alt="" width="64" height="64" src="'+path(place,true)+'"><span><b>'+place.name+'</b><small>'+place.province+' · '+place.rating+'</small></span><svg class="icon" aria-hidden="true"><use href="#i-ArrowUpRight"/></svg>';
    button.onclick=()=>{select(place,key);item('.facets [aria-pressed="true"]').focus({preventScroll:true})};
    neighbors.append(button);
  }
  neighbors.scrollTop=0;
  route.sync();
}
function select(place,key){
  current=place;
  room.dataset.location=place.key;
  item('.sight-counter').textContent=two(1+places.indexOf(place))+' / '+two(places.length);
  item('#sight-name').textContent=place.name;
  item('.sight-full').textContent=place.full;
  hero.alt=place.caption;
  hero.src=path(place);
  target.classList.remove('rendered');
  controls.replaceChildren();
  const codes=[...place.tags,'region','grade'];
  for(const code of codes){
    const btn=document.createElement('button');
    btn.type='button';btn.dataset.code=code;
    btn.textContent=label(place,code);
    btn.onclick=()=>setRelation(code);
    controls.append(btn);
  }
  setRelation(codes.includes(key)?key:place.tags[0]);
  item('.pathfinder').scrollTop=0;
  room.scrollTop=0;
  viewer?.show(place);
}
function walk(delta){
  const next=places[(places.indexOf(current)+delta+places.length)%places.length];
  select(next);
}
async function open(place,key,button=panel.querySelector('.start-sights')){
  const token=++session;
  if(!room.open)room.showModal();
  select(place,key||(place.key==='xihu'?'BBA':''));
  route.begin(button);
  if(viewer)return;
  target.classList.remove('flat');
  try{
    const {createViewer}=await import('./viewer.js');
    if(!room.open||session!==token)return;
    viewer=createViewer(target);
    viewer.show(current);
  }catch{target.classList.add('flat')}
}
panel.querySelectorAll('[data-explore]').forEach(b=>b.onclick=()=>open(first,b.dataset.explore,b));
document.addEventListener('click',e=>{
  const link=e.target.closest('[data-wander]');
  if(link)open(places[0],'BBA',link);
});
item('.room-close').onclick=()=>room.close();
item('.prev-sight').onclick=()=>walk(-1);
item('.next-sight').onclick=()=>walk(1);
room.addEventListener('click',e=>{if(e.target===room)room.close()});
room.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();
  const dir=e.key==='ArrowLeft'?-1:1;
  if(e.target.parentElement===controls){
    const next=controls.children[([...controls.children].indexOf(e.target)+dir+controls.childElementCount)%controls.childElementCount];
    next.focus();next.click();
  }else walk(dir);
});
room.addEventListener('close',()=>{
  if(room.open)return;
  session++;viewer?.dispose();viewer=null;clearLink();
  target.classList.remove('flat','rendered');
  route.finish('publications');
});
function shared(){
  const m=location.hash.match(/^#atlas-([a-z]+)(?:-([a-zA-Z]+))?$/);
  if(!m){if(room.open)room.close();return}
  const p=places.find(p=>p.key===m[1]);
  if(!p)return;
  if(document.body.classList.contains('immersed')&&document.querySelector('[data-wander]')){
    open(p,m[2],document.querySelector('[data-wander]'));return;
  }
  panel.scrollIntoView({block:'center',behavior:'instant'});
  if(tabs[places.indexOf(p)])showPreview(p);
  panel.querySelector('.start-sights').focus({preventScroll:true});open(p,m[2]);
}
window.addEventListener('hashchange',shared);
shared();
