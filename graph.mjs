import {discover,upstream} from './readers.mjs'
export const presets = ['kishormorol/adaptive-ai-scaffold','expressjs/express','microsoft/vscode','psf/requests','BurntSushi/ripgrep','cli/cli']
const valid = /^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i
export function project(input) {
  const name = input.trim().replace(/^https?:\/\/(www\.)?github\.com\//i,'').replace(/\/$/,'').replace(/\.git$/i,'')
  if(!valid.test(name) || /^\.+$/.test(name.split('/')[1])) throw Error('Enter owner/repo or a public GitHub repository URL.')
  return name
}
export function source(info) {
  const value = info?.repository?.url ?? info?.repository ?? ''
  const match = typeof value==='string' && value.match(/^(?:(?:git\+)?(?:https?|git|ssh):\/\/(?:git@)?github\.com[/:]|git@github\.com:|github:)([^/#?]+\/[^/#?]+)\/?(?:#.*)?$/i)
  if(!match) return
  try { return project(match[1]) } catch { return }
}
export function routes(manifest, lock, limit=32) {
  const out=[], seen=new Set(), queue=[{deps:manifest.dependencies,path:[],dir:''}]
  for(const {deps,path,dir} of queue) {
    for (const [name,spec] of Object.entries(deps??{})) {
      if(!/^(?:@[a-z0-9._-]+\/)?[a-z0-9][a-z0-9._-]*$/i.test(name) || seen.has(name) || typeof spec!=='string' || /:|\/|^file|^workspace/.test(spec)) continue
      let base=dir, key
      while(true){
        key=base+'node_modules/'+name
        if(lock?.packages?.[key] || !base) break
        base=base.slice(0,base.lastIndexOf('node_modules/'))
      }
      const entry=lock?.packages?.[key]
      // Only send public registry package names to npm.
      if(entry?.link || (entry?.resolved && !entry.resolved.startsWith('https://registry.npmjs.org/'))) continue
      const version=entry?.version || spec
      const ref=/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)?version:'latest'
      const route={name,ref,path:path.concat(name)}
      seen.add(name)
      out.push(route)
      if(out.length>=limit) return out
      if(entry && path.length<3) queue.push({deps:entry.dependencies,dir:key+'/',path:route.path})
    }
  }
  return out
}
export function combine(groups) {
  const map=new Map()
  groups.forEach(({users},i)=> {
    for(const {id,login,type} of users) {
      if(type!=='User' || !Number.isSafeInteger(id) || id<=0 || !/^[a-z\d-]+$/i.test(login) || /(?:^|-)bot$|\[bot\]$/i.test(login)) continue
      if(!map.has(id)) map.set(id,{id,login,via:[]})
      map.get(id).via.push(i)
    }
  })
  return [...map.values()]
}
export async function read(url,signal,plain=false) {
  const res=await fetch(url,{signal:signal??AbortSignal.timeout(15000),credentials:'omit',referrerPolicy:'no-referrer'})
  if(!res.ok) throw Object.assign(Error('Request failed ('+res.status+')'),{status:res.status})
  if(Number(res.headers.get('content-length'))>8000000) throw Error('File too large')
  if(!plain)return res.json()
  const raw=await res.text()
  if(raw.length>2500000)throw Error('Manifest too large')
  return raw
}
async function pool(items, count, job) {
  let next=0
  const results=[]
  await Promise.all(Array.from({length:Math.min(count,items.length)},async()=>{
    while(next<items.length) { const i=next++; results[i]=await job(items[i]) }
  }))
  return results
}
export async function build(input,{json=read,textFile=json===read?u=>read(u,signal,true):async()=>null,ecosystem="auto",progress=()=>{},maxSources=10,signal,revision="HEAD"}={}) {
  const repo=project(input)
  if(revision!=='HEAD'&&!/^[a-f0-9]{40}$/i.test(revision))throw Error('Invalid revision.')
  const base='https://raw.githubusercontent.com/'+repo+'/'+revision+'/'
  progress('Reading the public project manifest…')
  const {paths,...metadata}=await discover(base,ecosystem,json,textFile,routes)
  if(!paths.length)throw Error('No supported public runtime dependencies found.')
  progress('Tracing '+paths.length+' packages from '+metadata.format+'…')
  const rust=metadata.ecosystem==='rust'
  const found=await pool(paths,rust?1:5,async row=>{
    signal?.throwIfAborted()
    try {
      if(rust && row!==paths[0])await new Promise(resolve=>setTimeout(resolve,1100))
      const slug=await upstream(metadata.ecosystem,row,json,source)
      if(slug && slug.toLowerCase()!==repo.toLowerCase()) return {...row,slug:project(slug)}
    } catch {}
  })
  const unique=found.filter((r,i)=>r && found.findIndex(x=>x?.slug.toLowerCase()===r.slug.toLowerCase())===i)
  let limited=false, done=0
  const groups=(await pool(unique.slice(0,maxSources),2,async row=>{
    signal?.throwIfAborted()
    if(limited) return
    progress('Looking up contributors · '+(++done)+' / '+Math.min(maxSources,unique.length))
    try {
      const users=await json('https://api.github.com/repos/'+row.slug+'/contributors?per_page=100')
      if(Array.isArray(users) && users.length) return {...row,users}
    } catch (e) { if([403,429].includes(e.status)) limited=true }
  })).filter(Boolean)
  const people=combine(groups)
  if(!people.length) throw Error(limited?'GitHub rate limit reached. Try a saved example or return later.':'No contributor data found. Check your connection or try a saved example.')
  return {repo,date:new Date().toISOString().slice(0,10),scanned:paths.length,found:unique.length,
    ...metadata,limited,
    groups:groups.map(({users,...row})=>row),people}
}

// Share the project that contains the account, even after a cross-project search.
// GitHub account IDs survive username changes.
export function creditLink(base, projects, id) {
  const match=projects.find(d=>d.people.some(p=>p.id===id))
  if(!match || !Number.isSafeInteger(id) || id<1) return null
  const url=new URL(base)
  url.search=new URLSearchParams({repo:match.repo,account:String(id)})
  if(match.selected)url.searchParams.set("format",match.selected)
  return url.href
}
export function creditAccount(data, token) {
  if(!/^[1-9]\d*$/.test(token)) return
  return data.people.find(p=>String(p.id)===token)
}
