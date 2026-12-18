// An image, film or address is a transient layer, not a jump to a new section.
// Native dialog.close() keeps the browser's focus restoration and Esc behavior.
let latest,active;
function display(view){
  active=view;
  const {dialog,load}=view;
  dialog.addEventListener('close',()=>{
    if(active!==view||dialog.open)return;
    active=null;
    if(history.state?.preview===view.key)history.back();
  },{once:true});
  dialog.showModal();
  load?.();
}
export function showOverlay(dialog,load){
  if(dialog.open)return;
  latest={dialog,load,key:Date.now()};
  history.pushState({...history.state,preview:latest.key},'');
  display(latest);
}
window.addEventListener('popstate',e=>{
  if(active&&e.state?.preview!==active.key){
    const previous=active;
    active=null;
    previous.dialog.close();
  }
  if(!active&&latest&&e.state?.preview===latest.key)display(latest);
});
