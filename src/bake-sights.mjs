import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const keys=['xihu','lanes','isle','qiandao','wuzhen','wuyi','tiantai','tulou'];
const list=process.argv.slice(2);
const selected=list.length?keys.filter(k=>list.includes(k)):keys;
if(!selected.length)throw new Error('Choose a valid landscape: '+keys.join(', '));
const node=(...args)=>execFileSync(process.execPath,args,{cwd,stdio:'inherit'});
for(const key of selected){
  console.log('Baking',key);
  node('bake.mjs','--sight='+key);
}
node('build.mjs');
node('reel/sights.cjs',...selected);
