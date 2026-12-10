// The web release loads illustrations on demand. The offline edition embeds them.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read=p=>readFileSync(path.join(root,p),'utf8');
const data=(p,mime)=>'data:'+mime+';base64,'+readFileSync(path.join(root,p)).toString('base64');
const scripts=[];
for(const moduleName of ['units-a','units-b','projects','project-art','test-bench','place-support','engine','models','workshop','profiles','cloud-config','cloud','pupil-sync','pupil-qr','pupil-transfer','pupil-ui','main']){
  const api=[];
  const code=read('src/'+moduleName+'.js')
    .replace(/^import\s+\{([^}]+)\}\s+from\s+['"]\.\/([\w-]+)\.js['"];?\s*$/gm,(_,names,dependency)=>'const {'+names+'} = modules["'+dependency+'"];')
    .replace(/^export (async function|function|const|class) (\w+)/gm,(_,kind,name)=>{api.push(name);return kind+' '+name;});
  scripts.push('modules["'+moduleName+'"]=(()=>{\n'+code+'\nreturn {'+api.join(',')+'};\n})();');
}
const assets={};
for(const name of ['field-map',...Array.from({length:6},(_,i)=>'unit-'+(i+1))])assets[name]=data('public/art/'+name+'.svg','image/svg+xml');
const offline = process.argv[2] === '--offline';
for (const project of ['car','space','drill','plane','undersea','rail']) {
  for (const view of ['hero','cutaway','elevation','test','prototype','trial','detail-a','detail-b']) {
    const file = 'public/art/manual/'+project+'/'+view+'.webp';
    const contents = readFileSync(path.join(root,file));
    assets['manual-'+project+'-'+view] = offline
      ? 'data:image/webp;base64,'+contents.toString('base64')
      : file;
  }
}
const css=read('src/style.css').replace('FONT_REGULAR',data('public/fonts/dm-regular.ttf','font/ttf')).replace('FONT_BOLD',data('public/fonts/dm-bold.ttf','font/ttf'))+'\n'+['models','project-art','workshop','task-flow','test-bench','place-support','pupil-ui','profile-dialog'].map(name=>read('src/'+name+'.css')).join('\n');
const license=read('public/vendor/LICENSE-Vue.txt')+'\n'+read('public/fonts/OFL.txt')+'\n'+read('public/vendor/LICENSE-QR.txt');
const safeScript=s=>s.replace(/<\/script/gi,'<\\/script');
const html='<!doctype html>\n<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fieldwork Maths</title><meta name="description" content="A Year 7 mathematics field guide with six engineering projects, interactive models and hands-on challenges."><meta name="theme-color" content="#243e32"><link rel="icon" href="'+assets['unit-1']+'"><style>'+css+'</style></head><body><div id="app"></div><noscript>Enable JavaScript to use the interactive maths models and save practice progress.</noscript><script id="interface" type="text/x-template">'+read('src/interface.html')+'</script><script>'+safeScript(read('public/vendor/vue-3.5.13.global.prod.js'))+'</script><script>\n"use strict";\nconst FIELD_ASSETS='+JSON.stringify(assets)+';\nconst modules=Object.create(null);\n'+safeScript(scripts.join('\n'))+'\n</script>\n<!-- Third-party licences\n'+license.replaceAll('--','—')+'\n-->\n</body></html>';
const output = offline
  ? path.resolve(process.argv[3] || path.join(root,'dist','Fieldwork_Maths.html'))
  : path.join(root,'index.html');
mkdirSync(path.dirname(output), {recursive:true});
writeFileSync(output,html);
console.log('Built '+output+' ('+Buffer.byteLength(html)+' bytes).');
