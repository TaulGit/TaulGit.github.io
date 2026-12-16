import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
const result = await build({
  entryPoints: ['scene.js'], write: false, bundle: true,
  format: 'esm', target: 'es2020', minify: true, legalComments: 'eof'
});
const source = result.outputFiles[0].text.replace(/[ \t]+$/gm, '');
await writeFile('../assets/sky/scene.js', source);
