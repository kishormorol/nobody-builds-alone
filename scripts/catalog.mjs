import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {readFile,writeFile,rename} from 'node:fs/promises'
import {setTimeout as delay} from 'node:timers/promises'
import {build,presets} from '../graph.mjs'
import {targets,pilot} from './targets.mjs'

const file=name=>new URL('../data/'+name+'.json',import.meta.url)
const get=async name=>JSON.parse(await readFile(file(name)))
const examples=await Promise.all(presets.map((_,i)=>get(i)))
const run=promisify(execFile),cache=new Map()
const ua='NobodyBuildsAlone/0.3 (https://github.com/kishormorol/nobody-builds-alone)'
let lastCrate=0
async function request(url,plain){
  if(url.startsWith('https://api.github.com/')){
    try{
      const {stdout}=await run('gh',['api',url.slice(23),'--jq','map({id,login,type})'],{maxBuffer:4000000,timeout:30000})
      return JSON.parse(stdout)
    }catch(e){if(/rate limit|HTTP (403|429)/i.test(e.stderr))throw Object.assign(Error('API rate limit'),{status:429});throw e}
  }
  if(url.startsWith('https://crates.io/')){
    const t=lastCrate=Math.max(Date.now(),lastCrate+1250)
    await delay(Math.max(0,t-Date.now()))
  }
  const res=await fetch(url,{headers:{'User-Agent':ua},signal:AbortSignal.timeout(18000)})
  if(!res.ok)throw Error('HTTP '+res.status)
  const body=await res.text()
  if(body.length>(plain?2500000:8000000))throw Error('Too large')
  return plain?body:JSON.parse(body)
}
function json(url){
  if(!cache.has(url))cache.set(url,request(url,false))
  return cache.get(url)
}
async function collect(list,limit,exclude,baseline=[]){
  let retained=0
  const sets=Object.entries(list).map(([kind,items])=>items.trim().split(/\s+/).filter(Boolean).map(repo=>[repo,kind]))
  const queue=Array.from({length:Math.max(...sets.map(s=>s.length))}).flatMap((_,i)=>sets.map(s=>s[i]).filter(Boolean))
  const out=[]
  for(let i=0;i<queue.length && out.length<limit;i+=2){
    const batch=await Promise.all(queue.slice(i,i+2).map(async ([repo,ecosystem])=>{
      if(exclude.has(repo.toLowerCase()))return
      const old=baseline.find(d=>d.repo===repo)
      try{
        const d=await build(repo,{ecosystem,json,textFile:url=>request(url,true),maxSources:5})
        if(d.limited)throw Error('API rate limit')
        if(old && (d.warning||d.groups.length<Math.min(5,d.found)))throw Error('Incomplete refresh')
        return d
      }catch(e){
        if(/rate limit/i.test(e.message))throw e
        console.log(old?'Retain dated sample':'Skip',repo,e.message)
        if(old){retained++;return old}
      }
    }))
    for(const d of batch.filter(Boolean)){
      if(out.length>=limit)break
      console.log(out.length+1,d.repo,d.people.length)
      out.push(d)
    }
  }
  if(retained>limit/5)throw Error('Too many failed updates. Keeping the previous index.')
  if(out.length<limit)throw Error('Only '+out.length+' usable projects. Keeping the previous data.')
  return out
}
const keys=rows=>new Set(rows.map(d=>d.repo.toLowerCase()))
const prior=await get('catalog').catch(()=>[])
const check=process.argv.includes('--pilot')
const update=process.argv.includes('--refresh')
if(check && !prior.length)throw Error('Build the index first')
const extra=check?prior:await collect(update && prior.length?
  Object.fromEntries(Object.keys(targets).map(kind=>[kind,prior.filter(d=>d.ecosystem===kind).map(d=>d.repo).join(' ')])):targets,95,keys(examples),update?prior:[])
const all=[...examples,...extra]
if(keys(all).size!==all.length)throw Error('Duplicate projects')
if(check){
  const sample=await collect(pilot,20,keys(all))
  const rows=sample.map(d=>{
    const ids=new Set(d.people.map(p=>p.id))
    const matches=all.filter(x=>x.people.some(p=>ids.has(p.id)))
    return {repo:d.repo,date:d.date,accounts:ids.size,matches:matches.length,example:matches[0]?.repo}
  })
  await writeFile(file('pilot'),JSON.stringify(rows,null,2)+'\n')
  console.log('Coverage:',rows.filter(r=>r.matches).length,'of',rows.length)
}else{
  await writeFile(file('catalog-next'),JSON.stringify(extra)+'\n')
  await rename(file('catalog-next'),file('catalog'))
}
console.log('Indexed',all.length,'projects with',new Set(all.flatMap(d=>d.people.map(p=>p.id))).size,'accounts')
