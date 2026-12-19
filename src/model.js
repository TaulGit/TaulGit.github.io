import { group, merge, reset, clean } from './shapes.js';
import { island } from './terrain.js';
import { mailbox, handheld, windmill, extras } from './props.js';
import { computer } from './computer.js';
import { cat } from './tangyuan.js';

export function makeModel() {
  reset();
  const root=group();
  island(root);
  const pc=computer(root),pet=cat(pc),fan=windmill(root),mail=mailbox(root),game=handheld(root);
  extras(root);
  const geometry=merge(root);
  const anchors={};
  for (const [key,item] of Object.entries({pc,pet,head:pet.userData.head,fan,mail,game}))
    anchors[key]=item.matrixWorld.clone();
  clean();
  return {geometry,anchors};
}
