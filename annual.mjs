import {project,read,routes} from './graph.mjs'
import {discover} from './readers.mjs'

export async function wrapped(input,year,ecosystem='auto',load=read,now=new Date(),signal){
  const repo=project(input)
  if(!Number.isInteger(year)||year<2008||year>now.getUTCFullYear())throw Error('Choose a year from 2008 through the current year.')
  async function snapshot(until){
    const commits=await load('https://api.github.com/repos/'+repo+'/commits?per_page=1&until='+until,signal)
    if(!Array.isArray(commits))throw Error('Could not read public history.')
    if(!commits.length)return null
    const sha=commits[0].sha
    if(!/^[0-9a-f]{40}$/i.test(sha))throw Error('Missing revision.')
    const base='https://raw.githubusercontent.com/'+repo+'/'+sha+'/'
    // Read the same bounded subset of direct package names at both ends.
    let failure
    async function file(url,plain){
      if(/\/(package-lock.json|pnpm-lock.yaml|yarn.lock)$/.test(url))return null
      try{return await load(url,signal,plain)}
      catch(e){if(e.status!==404)failure=e;throw e}
    }
    const d=await discover(base,ecosystem,u=>file(u,false),u=>file(u,true),routes).catch(e=>{throw failure||e})
    if(failure)throw failure
    return {sha,format:d.format,ecosystem:d.ecosystem,names:d.paths.map(p=>p.name),direct:d.direct}
  }
  const through=year===now.getUTCFullYear()?now.toISOString():year+'-12-31T23:59:59Z'
  const after=await snapshot(through)
  if(!after)throw Error('No public commits through this year. Choose a later year.')
  const before=await snapshot((year-1)+'-12-31T23:59:59Z')
  if(before && before.format!==after.format)throw Error('The root manifest changed formats. Choose the same ecosystem at both dates.')
  const old=before?.names||[]
  const added=after.names.filter(n=>!old.includes(n))
  const gone=old.filter(n=>!after.names.includes(n))
  return {repo,year,through:through.slice(0,10),before,after,added,gone,kept:after.names.length-added.length}
}
