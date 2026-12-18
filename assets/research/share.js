// Both galleries share a specific view, independent of the page's scroll position.
export function shareLink(button,address,getHash){
  let timer,token=0;
  const icon=button.querySelector('use'),message=button.querySelector('span');
  function clear(){
    token++;clearTimeout(timer);
    address.hidden=true;message.textContent='';
    icon.setAttribute('href','#i-Copy');
  }
  button.onclick=async()=>{
    clear();
    const request=token;
    const url=new URL(location.pathname,location.origin);
    url.hash=getHash();
    try{
      await navigator.clipboard.writeText(url.href);
      if(token!==request)return;
      icon.setAttribute('href','#i-Check');
      message.textContent='链接已复制';
      timer=setTimeout(clear,1600);
    }catch{
      if(token!==request)return;
      address.value=url.href;address.hidden=false;
      address.focus();address.select();
    }
  };
  return clear;
}

// One browser history entry per visit. An ordinary Back returns to the opener.
// A shared URL has no opener, so its close button locates the relevant section.
export function viewRoute(prefix,hash){
  const owns=()=>location.hash.startsWith('#'+prefix+'-');
  let opener;
  function sync(){
    const url='#'+hash();
    if(owns()&&location.hash!==url)history.replaceState(history.state,'',url);
  }
  function begin(button){
    opener=button;
    if(owns())sync();
    else history.pushState({gallery:prefix},'','#'+hash());
  }
  function ensureVisible(){
    if(!opener?.isConnected||document.querySelector('dialog[open]'))return;
    const rect=opener.getBoundingClientRect(),header=document.querySelector('#header').getBoundingClientRect();
    if(rect.bottom<header.bottom+8||rect.top>innerHeight-20){
      opener.scrollIntoView({block:'center',behavior:'instant'});
    }
  }
  function finish(section){
    if(owns()){
      if(history.state?.gallery===prefix){
        window.addEventListener('popstate',()=>requestAnimationFrame(ensureVisible),{once:true});
        history.back();
      }else{
        history.replaceState(history.state,'','#'+section);
        document.getElementById(section).scrollIntoView({block:'start',behavior:'instant'});
      }
    }else if(!/^#(?:study|atlas|island)-/.test(location.hash)){
      // A rotation while a dialog was open may have moved its original card.
      requestAnimationFrame(ensureVisible);
    }
  }
  return {begin,sync,finish};
}
