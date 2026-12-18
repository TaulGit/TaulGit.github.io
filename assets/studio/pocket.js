import {films,project,movie,poster} from './studio.js';

export function pocket(panel,world,chime){
  const q=s=>panel.querySelector(s);
  const ids=Array.from(document.querySelectorAll('#games [data-film]'),b=>b.dataset.film);
  const video=document.createElement('video');
  video.playsInline=true;video.muted=true;video.loop=true;video.preload='none';
  const projection=document.querySelector('#projection');
  let index=0,active=true,chosen=false;
  const refresh=()=>{
    if(active&&world.state.active&&!projection.open&&!document.hidden&&(chosen||!navigator.connection?.saveData)){
      video.play().catch(()=>{});
    }else video.pause();
    world.invalidate();
  };
  const select=(i,manual=true)=>{
    chosen=manual;index=(i+ids.length)%ids.length;
    const id=ids[index],film=films[id],picture=new Image();
    const previous=world.state.cartridge;
    if(previous)previous.poster.onload=null;
    picture.onload=()=>{if(active)world.invalidate()};
    picture.src=poster(id);
    const url=movie(id);
    video.pause();video.src=url;
    world.state.cartridge={index,video,poster:picture,title:film.name,url};
    q('.game-number').textContent='02 / Arcade　·　0'+(index+1)+' / 04';
    q('.game-name').textContent=film.name;
    q('.game-line').textContent=film.about;
    q('.film-source').href='https://github.com/TaulGit/'+film.repo;
    q('.view-game').setAttribute('aria-label','放大'+film.name+'实机录像');
    if(manual)chime(440+index*82);
    refresh();
  };
  q('.cart-prev').onclick=()=>select(index-1);
  q('.cart-next').onclick=()=>select(index+1);
  q('.view-game').onclick=()=>{video.pause();project(ids[index],video.readyState>=2?video:null)};
  q('a[href="#games"]').addEventListener('click',e=>{
    if(!e.ctrlKey&&!e.metaKey){
      const item=document.querySelector('#games [data-film="'+ids[index]+'"]');
      if(item.getAttribute('aria-pressed')==='false')item.click();
    }
  });
  document.addEventListener('visibilitychange',refresh);
  projection.addEventListener('close',refresh);
  select(0,false);
  return ()=>{
    active=false;video.pause();
    document.removeEventListener('visibilitychange',refresh);
    projection.removeEventListener('close',refresh);
    world.state.cartridge.poster.onload=null;
    world.state.cartridge=null;
    video.removeAttribute('src');video.load();world.invalidate();
  };
}
