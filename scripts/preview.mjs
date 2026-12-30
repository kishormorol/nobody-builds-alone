// Create a one-file preview with the three examples. No build step is needed for Pages.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const get=p=>readFile(new URL('../'+p,import.meta.url),'utf8')
const scripts=await Promise.all(['graph','sky','widget','app'].map(name=>get(name+'.mjs')))
const data=await Promise.all([0,1,2].map(i=>get('data/'+i+'.json')))
const js=scripts.join('\n').replace(/^import .*$/gm,'').replace(/^export /gm,'')
  .replace(/snapshots=presets.map\(.*$/m,()=> 'snapshots=['+data.join(',')+'].map(item=>Promise.resolve(item))')
const out=(await get('index.html')).replace('<link rel="stylesheet" href="style.css">','<style>'+await get('style.css')+'</style>')
  .replaceAll('mark.svg','data:image/svg+xml,'+encodeURIComponent(await get('mark.svg')))
  .replace('<script type="module" src="app.mjs"></script>',()=>'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('class="brand" href="./"','class="brand" href="preview.html"')
await mkdir('launch',{recursive:true})
await writeFile('launch/preview.html',out)
