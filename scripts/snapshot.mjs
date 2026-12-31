import {build,presets,read} from '../graph.mjs'
import {execFileSync} from 'node:child_process'
import {writeFile} from 'node:fs/promises'
const cache=new Map()
async function json(url) {
  if(!url.startsWith('https://api.github.com/')) return read(url)
  if(!cache.has(url)) cache.set(url, JSON.parse(execFileSync('gh',['api',url.slice(23)],{encoding:'utf8',maxBuffer:4e6})))
  return cache.get(url)
}
for (const [i,repo] of presets.entries()) {
  const d=await build(repo,{json,textFile:u=>read(u,undefined,true),progress:console.log})
  console.log(repo,d.people.length,d.groups.map(g=>g.slug))
  await writeFile(new URL('../data/'+i+'.json',import.meta.url),JSON.stringify(d)+'\n')
}
