import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
const result=await build({
  entryPoints:['scene.js','assembler.js'],write:false,bundle:true,
  outdir:'../assets/sky',format:'esm',target:'es2020',minify:true,legalComments:'eof'
});
await build({entryPoints:['sights.js'],bundle:true,format:'esm',target:'es2020',minify:true,outfile:'../assets/research/sights.js'});
for(const file of result.outputFiles)
  await writeFile(file.path,file.text.replace(/[ \t]+$/gm,''));
