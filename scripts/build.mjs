import {build,transform} from 'esbuild';
import {createHash} from 'node:crypto';
import {copyFile, mkdir, readFile, readdir, writeFile, mkdtemp, rm, rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const dir=await mkdtemp('.build-');
try {
  await mkdir(dir+'/static');
  await mkdir(dir+'/assets/audio',{recursive:true});
  const html=await readFile('src/index.html','utf8');
  const linkPattern=/<link rel="stylesheet" href="\.\/([^"]+)"\s*\/>/g;
  const links=[...html.matchAll(linkPattern)];
  if(!links.length || !html.includes('src="./main.js"'))throw Error('Missing entry points in src/index.html');

  // Keep both bundles one level below the HTML so ../assets also works on a Pages subpath.
  const options={target:['safari15','chrome96','firefox100'],minify:true,charset:'utf8'};
  const js=await build({...options,entryPoints:['src/main.js'],bundle:true,write:false,format:'esm'});
  const sources=await Promise.all(links.map(([,file])=>readFile('src/'+file,'utf8')));
  const css=await transform(sources.join('\n'),{...options,loader:'css'});
  async function bundle(body,ext){
    const hash=createHash('sha256').update(body).digest('hex').slice(0,12);
    const path='static/room-'+hash+'.'+ext;
    await writeFile(dir+'/'+path,body);
    return './'+path;
  }
  const stylesheet=await bundle(css.code,'css');
  const script=await bundle(js.outputFiles[0].contents,'js');
  const page=html.replace(linkPattern,(link,file,offset)=>offset===links[0].index
    ? '<link rel="stylesheet" href="'+stylesheet+'"/>' : '')
    .replace(/^[ \t]+\n/gm,'')
    .replace('src="./main.js"','src="'+script+'"');
  await writeFile(dir+'/index.html',page);
  for(const [folder,ext] of [['assets','.svg'],['assets/audio','.wav']]){
    for (const name of await readdir('src/'+folder)){
      if(name.endsWith(ext))await copyFile('src/'+folder+'/'+name,dir+'/'+folder+'/'+name);
    }
  }
  await writeFile(dir+'/.nojekyll','');
  await rm('dist',{recursive:true,force:true});
  await rename(dir,'dist');
  console.log('dist/',script,stylesheet);
} finally {
  await rm(dir,{recursive:true,force:true});
}
