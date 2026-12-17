// Quantize the lighting contribution, not geometric visibility. One 5-bit sample per vertex.
export function pack(samples){
  const bytes=new Uint8Array(Math.ceil(samples.length*5/8));
  samples.forEach((sample,i)=>{
    const bit=i*5,offset=bit>>3;
    const shade=Math.round(31*Math.pow(sample/255,1.6))<<(bit&7);
    bytes[offset]|=shade&255;
    if(shiftCrossesByte(bit))bytes[offset+1]|=shade>>>8;
  });
  return bytes;
}
function shiftCrossesByte(bit){return (bit&7)>3}
