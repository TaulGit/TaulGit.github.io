export function shade(geometry,ao){
  const attr=geometry.attributes.color;
  const legacy=ao.length===attr.count;
  if(legacy||ao.length===Math.ceil(attr.count*5/8)){
    for(let i=0;i<attr.count;i++){
      const bit=i*5,offset=bit>>3;
      const shade=legacy?Math.pow(ao[i]/255,1.6):(((ao[offset]|(ao[offset+1]<<8))>>(bit&7))&31)/31;
      const k=.203+.846*shade;
      attr.setXYZ(i,attr.getX(i)*k,attr.getY(i)*k,attr.getZ(i)*(.106+.894*k));
    }
  }
}
