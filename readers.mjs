import {parseToml,parseYaml} from './vendor/parsers.mjs'

export const formats=['auto','javascript','python','rust','go']
const jsName=/^(?:@[a-z0-9._-]+\/)?[a-z0-9][a-z0-9._-]*$/i
const exactVersion=/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/
const asMap=(val)=>val && typeof val==='object' && !Array.isArray(val)?val:{}
const yamlFile=raw=>parseYaml(raw,{maxAliasCount:0,logLevel:'silent',strict:true})
function yarnEntries(raw){
  const entries=new Map()
  function add(key,row){
    for(const k of key.split(/,\s+/))entries.set(k.replaceAll('"','').replace('@npm:','@'),row)
  }
  if(/^__metadata:/m.test(raw)){
    for(const [key,row] of Object.entries(asMap(yamlFile(raw))))add(key,row)
  }else{
    let row, deps=false
    for(const line of raw.split(/\r?\n/)){
      if(/^\S.*:$/.test(line)){
        row={dependencies:Object.create(null)}
        add(line.slice(0,-1),row)
        deps=false
      }else if(row && line.startsWith('  ') && line[2]!==' '){
        deps=line.trim()==='dependencies:'
        if(line.startsWith('  version '))row.version=line.trim().split(/\s+/)[1]?.replaceAll('"','')
      }else if(row && deps){
        const parts=line.trim().replaceAll('"','').split(/\s+/)
        if(parts.length===2)row.dependencies[parts[0]]=parts[1]
      }
    }
  }
  return (name,spec)=>entries.get(name+'@'+spec.replace(/^npm:/,''))
}
function pnpmEntries(raw){
  const doc=yamlFile(raw)
  const direct=doc?.importers?.['.']?.dependencies ?? doc?.dependencies
  if(!direct)throw Error('No root importer')
  return (name,spec,root)=>{
    const entry=root?direct[name]:spec
    const full=String(entry?.version??entry??'')
    const version=full.split('(')[0]
    const key=name+'@'+full
    const row=doc.snapshots?.[key]??doc.packages?.['/'+key]??doc.packages?.['/'+name+'/'+full]
    return {version,dependencies:row?.dependencies}
  }
}
function traverse(root,resolve){
  const result=[],seen=new Set(),q=[{path:[],deps:root}]
  for(const {path,deps} of q){
    for(const [name,spec] of Object.entries(asMap(deps))){
      if(!jsName.test(name)||seen.has(name)||typeof spec!=='string'||/[:/]/.test(spec.replace(/^npm:/,'')))continue
      const item=resolve(name,spec,!path.length)
      const version=item?.version??spec
      if(/^(workspace|file|link|portal):/.test(version))continue
      const row={name,path:[...path,name],ref:exactVersion.test(version)?version:'latest'}
      seen.add(name);result.push(row)
      if(result.length===32)return result
      if(item && row.path.length<4)q.push({path:row.path,deps:item.dependencies})
    }
  }
  if(!result.some(r=>r.ref!=='latest'))throw Error('No locked versions')
  return result
}
function pythonNames(raw,file){
  if(file==='pyproject.toml'){
    const doc=parseToml(raw)
    if(Array.isArray(doc.project?.dependencies))raw=doc.project.dependencies.join('\n')
    else return Object.entries(asMap(doc.tool?.poetry?.dependencies)).filter(([k,v])=>k!=='python' && !v?.path && !v?.git && !v?.source && !v?.url).map(([k])=>k)
  }
  return raw.split(/\r?\n/).map(line=>line.split('#')[0].trim())
    .filter(line=>!/[@/:\\]/.test(line)).map(line=>/^([\w.-]+)(?:\s*\[[^\]]+\])?\s*(?=[;=<>~!(]|$)/.exec(line)?.[1]).filter(Boolean)
}
function cargoNames(raw){
  return Object.entries(asMap(parseToml(raw).dependencies)).filter(([,v])=>
    typeof v==='string'||(v?.version&&!v.path&&!v.git&&!v.registry&&!v.workspace))
    .map(([k,v])=>v.package??k)
}
function goNames(raw){
  let block=''
  const replaced=new Set(),deps=[]
  for(const line of raw.split(/\r?\n/)){
    if(/\/\/\s*indirect/.test(line))continue
    const field=line.split('//')[0].trim().split(/\s+/)
    if(field[0]===')'){block='';continue}
    if(field[1]==='('){block=field[0];continue}
    const op=block||field.shift()
    if(op==='replace')replaced.add(field[0])
    if(op==='require' && /^github\.com\/[\w-]+\/[\w.-]+(?:\/[\w.-]+)*$/.test(field[0]))deps.push(field[0])
  }
  return deps.filter(k=>!replaced.has(k))
}
export async function discover(base,ecosystem,json,textFile,npmRoutes){
  if(!formats.includes(ecosystem))throw Error('Unknown package ecosystem.')
  const missing=async(file,fn)=>{
    try{return await fn(base+file)}catch{return null}
  }
  let empty=false
  if(ecosystem==='auto'||ecosystem==='javascript'){
    const manifest=await missing('package.json',json)
    empty=!!manifest
    if(Object.keys(asMap(manifest?.dependencies)).length){
      const direct=Object.keys(manifest.dependencies).length
      const npm=await missing('package-lock.json',json)
      const js={ecosystem:'javascript',direct,format:'package.json',locked:false}
      if(npm?.packages)return {...js,paths:npmRoutes(manifest,npm),locked:true,format:'package-lock.json'}
      for(const [file,reader] of [['pnpm-lock.yaml',pnpmEntries],['yarn.lock',yarnEntries]]){
        const raw=await missing(file,textFile)
        if(!raw||typeof raw!=='string')continue
        try{return {...js,paths:traverse(manifest.dependencies,reader(raw)),locked:true,format:file}}
        catch{js.warning='Could not parse '+file+'. Using manifest entries.'}
      }
      const paths=npmRoutes(manifest)
      if(paths.length||ecosystem==='javascript')return {...js,paths}
    }
  }
  for(const [kind,file,parse] of [['python','pyproject.toml',pythonNames],['python','requirements.txt',pythonNames],['rust','Cargo.toml',cargoNames],['go','go.mod',goNames]]){
    if(ecosystem!=='auto'&&ecosystem!==kind)continue
    const raw=await missing(file,textFile)
    if(!raw||typeof raw!=='string')continue
    empty=true
    let list
    try{list=parse(raw,file)}catch{throw Error('Could not parse '+file+'. Check the root manifest.')}
    const names=[...new Set(list.filter(n=>typeof n==='string'&&(kind==='go'||/^[\w][\w.-]*$/.test(n))))]
    if(!names.length)continue
    return {ecosystem:kind,format:file,locked:false,direct:names.length,
      paths:names.slice(0,kind==='rust'?10:32).map(name=>({name,path:[name],ref:kind==='go'?'module':'latest'}))}
  }
  throw Error(empty?'No supported runtime dependencies found at the root.':'Could not read a supported root file. Try package.json, pyproject.toml, requirements.txt, Cargo.toml or go.mod in a public repo.')
}
export async function upstream(kind,row,json,source){
  const name=encodeURIComponent(row.name)
  if(kind==='go')return row.name.split('/').slice(1,3).join('/')
  if(kind==='rust'){
    const doc=await json('https://crates.io/api/v1/crates/'+name)
    return source(doc.crate)
  }
  if(kind==='python'){
    const doc=await json('https://pypi.org/pypi/'+name+'/json')
    const urls=Object.entries(asMap(doc.info?.project_urls)).filter(([k])=>/source|repo|code|homepage/i.test(k))
    urls.sort(([a],[b])=>Number(/home/i.test(a))-Number(/home/i.test(b)))
    return [...urls.map(([,v])=>v),doc.info?.home_page].map(repository=>source({repository})).find(Boolean)
  }
  return source(await json('https://registry.npmjs.org/'+name+'/'+row.ref))
}
