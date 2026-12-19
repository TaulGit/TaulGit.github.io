import * as T from 'three';
import { prepare } from '../assets/sky/prepare.js';

export async function load(city=false,prepared){
  const {arrays,anchors,parts}=await (prepared||prepare(city));
  const geometry=new T.BufferGeometry();
  geometry.setIndex(new T.BufferAttribute(arrays.index,1));
  for(const key of ['position','color','normal'])geometry.setAttribute(key,new T.BufferAttribute(arrays[key],3));
  for(const [key,value] of Object.entries(anchors))anchors[key]=new T.Matrix4().fromArray(value.elements);
  return {geometry,anchors,parts};
}
