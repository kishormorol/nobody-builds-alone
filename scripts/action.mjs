import {writeFile,readFile,rename,mkdtemp,rm,appendFile} from 'node:fs/promises'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build,project,read} from '../graph.mjs'
import {widget} from '../widget.mjs'
import {movie} from '../roll.mjs'
import {changes} from './release.mjs'

async function request(url){
  const headers={'User-Agent':'NobodyBuildsAlone/0.3 (https://github.com/kishormorol/nobody-builds-alone)'}
  if(url.startsWith('https://api.github.com/') && process.env.GH_TOKEN)headers.Authorization='Bearer '+process.env.GH_TOKEN
  const res=await fetch(url,{headers,signal:AbortSignal.timeout(18000)})
  if(!res.ok)throw Object.assign(Error('Request failed: '+res.status),{status:res.status})
  return res.json()
}
export async function generate(input,ecosystem='auto',scan=build,revision=''){
  const repo=project(input)
  if(revision&&!/^[a-f0-9]{40}$/i.test(revision))throw Error('Use a full commit SHA for revision.')
  const data=await scan(repo,{ecosystem,revision:revision||'HEAD',json:request,textFile:u=>read(u,undefined,true)})
  if(data.limited)throw Error('GitHub rate limit reached. Keeping the previous SVG.')
  return {repo,accounts:data.people.length,svg:widget(data),data}
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const env=process.env
  const {repo,accounts,svg,data}=await generate(env.CREDIT_REPO||env.GITHUB_REPOSITORY||'',env.CREDIT_FORMAT||'auto',build,env.CREDIT_REVISION)
  const files={'nobody-builds-alone.svg':svg+'\n'}
  if(env.CREDIT_HISTORY==='true'){
    const state='nobody-builds-alone.json'
    const previous=await readFile(state,'utf8').then(JSON.parse).catch(e=>{if(e.code!=='ENOENT')throw e})
    const delta=changes(data,previous)
    if(delta.comparable)files['nobody-builds-alone.svg']=widget(data,delta.names.length)+'\n'
    files[state]=JSON.stringify(delta.state)+'\n'
    files['nobody-builds-alone.md']=delta.markdown
    console.log(delta.names.length,'newly observed accounts')
  }
  if(env.CREDIT_RELEASE)files['nobody-builds-alone.html']=movie(data,env.CREDIT_RELEASE)
  const temp=await mkdtemp(join(process.cwd(),'.credits-'))
  try{
    for(const [name,value] of Object.entries(files))await writeFile(join(temp,name),value,{flag:'wx'})
    for(const name of Object.keys(files))await rename(join(temp,name),name)
  }finally{await rm(temp,{recursive:true,force:true})}
  console.log(repo,accounts,'upstream accounts sampled')
  if(env.GITHUB_OUTPUT)await appendFile(env.GITHUB_OUTPUT,'accounts='+accounts+'\n')
}
