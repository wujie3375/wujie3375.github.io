import {mkdir,cp,readFile,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {jsDir,vendorDir,buildDir} from './paths.mjs';
import {buildWebAnimations,entries} from './build-web.mjs';

await buildWebAnimations();
await mkdir(buildDir,{recursive:true});
await cp(vendorDir,path.join(buildDir,'vendor','three'),{recursive:true});
await cp(path.join(jsDir,'dist'),path.join(buildDir,'dist'),{recursive:true});
await cp(path.join(jsDir,'shader-loader.js'),path.join(buildDir,'shader-loader.js'));

// 首个演示页在导出根目录，其他页面保留各自的子目录。
for(const entry of entries){
  const rootPage=entry==='moving-sources';
  const folder=rootPage?'agn-triple':entry;
  const source=path.join(jsDir,folder),target=path.join(buildDir,folder);
  await mkdir(target,{recursive:true});
  await cp(path.join(source,'src'),path.join(target,'src'),{recursive:true});
  await cp(path.join(source,'style.css'),path.join(target,'style.css'));
  let html=await readFile(path.join(source,'index.html'),'utf8');
  if(rootPage)html=html.replace('href="./style.css"','href="./agn-triple/style.css"');
  html=html.replace('src="./src/standalone.js"',`src="${rootPage?'.':'..'}/dist/${entry}.js"`);
  await writeFile(path.join(rootPage?buildDir:target,'index.html'),html);
}

// 覆盖旧导出时仅清理明确退役的源码文件。
for(const file of ['modified-gravity/src/animation/chirpDriver.js',
  'gw-backgrounds/src/shaders/galaxyBulge.vert','gw-backgrounds/src/shaders/galaxyBulge.frag']){
  await rm(path.join(buildDir,file),{force:true});
}
console.log('Static build exported to '+path.resolve(buildDir));
