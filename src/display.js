// Render the site's offline trace on the CRT without starting any model or map requests.
export function drawDisplay(c,display) {
  if(display.image) {
    c.fillStyle='#e8eeff';c.fillRect(0,0,768,564);
    const h=display.image.height/display.image.width*768;
    if(h>880){
      c.fillStyle='#d8ebff';c.fillRect(0,0,768,564);
      c.fillStyle='#163663';c.textAlign='left';c.font='bold 61px "Microsoft YaHei",sans-serif';
      c.fillText('出差助手',57,216);
      c.font='32px "Microsoft YaHei",sans-serif';
      c.fillText('计划  ·  进展  ·  报告',60,287);
      c.drawImage(display.image,430,22,520*768/h,520);
    }else c.drawImage(display.image,0,(564-h)/2,768,h);
    return;
  }
  const {record,step}=display;
  const {brief,validation,pois,draft}=record;
  const stops=draft.stops.map(s=>pois.find(p=>p.id===s.poi_id));
  const cyan='#73f9fe', amber='#ffd876', light='#f1fcff';
  function label(text,x,y,size,color=light,align='left'){
    c.font='600 '+size+'px Outfit, "Microsoft YaHei", sans-serif';
    c.fillStyle=color;c.textAlign=align;
    c.fillText(text,x,y);
  }
  function dot(x,y,r,color) {
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  c.fillStyle='#13334c';c.fillRect(0,0,768,564);
  c.fillStyle='#1f435e';
  for(let x=0;x<768;x+=34)for(let y=0;y<565;y+=34)c.fillRect(x,y,3,3);
  c.fillStyle='#091e32';c.fillRect(0,0,768,100);
  dot(60,57,10,cyan);
  label('RouteAI',89,71,45,cyan);
  label('离线示例   0'+(step+1)+' / 05',705,69,32,light,'right');
  if(step===0){
    label(brief.city+' · 一日步行',384,221,69,light,'center');
    label(brief.start_time+' – '+brief.end_time+'   /   ¥ '+brief.budget_max,384,307,48,amber,'center');
    label(brief.preferences.join('   +   '),384,404,43,cyan,'center');
  }else if(step===1){
    for(let i=0;i<record.research_results.length;i++) {
      const col=208+i*347;
      label('Agent 0'+(i+1),col,180,35,i?amber:cyan,'center');
      record.research_results[i].pois.forEach((p,j)=>label(p.name,col,265+74*j,39,light,'center'));
    }
  }else if(step===2){
    // Coordinates are taken directly from the fixture, projected into a local diagram.
    const px=stops.map(p=>p.longitude),py=stops.map(p=>p.latitude);
    const normalize=(arr,i)=>(arr[i]-Math.min(...arr))/(Math.max(...arr)-Math.min(...arr)||1);
    const points=stops.map((p,i)=>[129+357*normalize(px,i),392-204*normalize(py,i)]);
    c.strokeStyle=cyan;c.lineWidth=7;c.setLineDash([14,9]);
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);
    for(const [i,[x,y]] of points.entries()) {
      dot(x,y,34,'#142036');dot(x,y,27,amber);
      label(i+1,x,y+13,35,'#112437','center');
      label(stops[i].name,i===1?x:x+43,i===1?y+87:y+14,41,light,i===1?'center':'left');
    }
  }else{
    label(step===3?'估算校验':'示例已确认',384,225,64,cyan,'center');
    label(validation.duration_minutes+' 分钟   /   约 ¥ '+validation.cost_estimate,384,322,49,amber,'center');
    label(stops.map(p=>p.name).join(' → '),384,406,36,light,'center');
  }
  for(let i=0;i<5;i++){
    c.fillStyle=i<=step?cyan:'#45647c';
    c.beginPath();c.roundRect(80+i*124,481,108,12,6);c.fill();
  }
}
