import {writeFile,rename,mkdtemp,rm,appendFile} from 'node:fs/promises'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build,project,read} from '../graph.mjs'
import {widget} from '../widget.mjs'

async function request(url){
  const headers={'User-Agent':'NobodyBuildsAlone/0.2 (https://github.com/kishormorol/nobody-builds-alone)'}
  if(url.startsWith('https://api.github.com/') && process.env.GH_TOKEN)headers.Authorization='Bearer '+process.env.GH_TOKEN
  const res=await fetch(url,{headers,signal:AbortSignal.timeout(18000)})
  if(!res.ok)throw Object.assign(Error('Request failed: '+res.status),{status:res.status})
  return res.json()
}
export async function generate(input,ecosystem='auto',scan=build){
  const repo=project(input)
  const data=await scan(repo,{ecosystem,json:request,textFile:u=>read(u,undefined,true)})
  if(data.limited)throw Error('GitHub rate limit reached. Keeping the previous SVG.')
  return {repo,accounts:data.people.length,svg:widget(data)}
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const {repo,accounts,svg}=await generate(process.env.CREDIT_REPO||process.env.GITHUB_REPOSITORY||'',process.env.CREDIT_FORMAT||'auto')
  const temp=await mkdtemp(join(process.cwd(),'.credits-'))
  try{
    const src=join(temp,'widget.svg')
    await writeFile(src,svg+'\n',{flag:'wx'})
    await rename(src,'nobody-builds-alone.svg')
  }finally{await rm(temp,{recursive:true,force:true})}
  console.log(repo,accounts,'upstream accounts sampled')
  if(process.env.GITHUB_OUTPUT)await appendFile(process.env.GITHUB_OUTPUT,'accounts='+accounts+'\n')
}
