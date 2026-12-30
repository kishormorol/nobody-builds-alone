import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build,project,source,routes,combine,presets} from '../graph.mjs'

const user={type:'User',login:'mina',id:17}
const pkg={dependencies:{one:'^1',two:'1.2.3'}}
const lock={packages:{
  'node_modules/one':{version:'1.1.0',dependencies:{three:'~1',two:'^2'}},
  'node_modules/three':{version:'1.0.1',dependencies:{one:'^1'}},
  'node_modules/two':{version:'1.2.3'}
}}
test('recognizes a public GitHub URL and slug',()=>{
  assert.equal(project(' https://github.com/Org/x.js.git/ '),'Org/x.js')
  assert.equal(project('me/name_1'),'me/name_1')
})
test('rejects credentials, extra paths and other hosts',()=>{
  for(const v of ['github.com/a/b','owner/.','../repo','a/b/c','a/b?token=x','https://evil.test/user/repo','file:///a','https://user:secret@github.com/a/b'])assert.throws(()=>project(v))
})
test('resolves npm repository URLs only for GitHub',()=>{
  assert.equal(source({repository:{url:'git+https://github.com/a/b.git'}}),'a/b')
  assert.equal(source({repository:'git@github.com:a/c.git'}),'a/c')
  assert.equal(source({repository:'https://unrelated.test/github.com/a/b'}),undefined)
  assert.equal(source({repository:'https://github.com/a/..'}),undefined)
})
test('follows shortest runtime paths without cycles and enforces scan cap',()=>{
  const out=routes(pkg,lock)
  assert.deepEqual(out.map(a=>a.path),[['one'],['two'],['one','three']])
  assert.equal(out[2].ref,'1.0.1')
  assert.equal(routes(pkg,lock,1).length,1)
})
test('nested package versions take precedence over hoisted versions',()=>{
  const nested=structuredClone(lock)
  nested.packages['node_modules/one/node_modules/three']={version:'2.0.0'}
  assert.equal(routes(pkg,nested)[2].ref,'2.0.0')
})
test('without lock, distinguishes latest metadata and exact versions',()=>{
  assert.deepEqual(routes(pkg).map(r=>r.ref),['latest','1.2.3'])
})
test('skips local, external registry and development dependencies',()=>{
  const manifest={dependencies:{...pkg.dependencies,'@org/a':'file:../b',b:'workspace:*'},devDependencies:{c:'*'}}
  assert.deepEqual(routes(manifest,{packages:{'node_modules/one':{resolved:'https://example.com/p'}}}).map(r=>r.name),['two'])
})
test('deduplicates by ID and filters typical bots',()=>{
  const out=combine([{users:[user,{...user,id:18,type:'Bot'},{...user,id:19,login:'test-bot'}]},{users:[{...user,login:'renamed'}]}])
  assert.deepEqual(out,[{login:'mina',id:17,via:[0,1]}])
})
test('handles missing project and no dependencies',async()=>{
  await assert.rejects(build('a/b',{json:async()=>{throw Error()}}),/package.json/)
  await assert.rejects(build('a/b',{json:async()=>({})}),/No supported/)
})
test('deduplicates upstream repos and uses metadata fallback without lock',async()=>{
  let calls=0
  const d=await build('me/test',{json:async url=>{
    if(url.endsWith('/package.json'))return pkg
    if(url.endsWith('lock.json'))throw Error()
    if(url.startsWith('https://registry.npmjs.org/'))return {repository:'github:org/project'}
    calls++
    return [user]
  }})
  assert.equal(calls,1);assert.equal(d.locked,false);assert.equal(d.people.length,1)
})
test('gives a meaningful rate limit failure',async()=>{
  await assert.rejects(build('me/test',{json:async url=>{
    if(url.includes('raw.githubusercontent'))return pkg
    if(url.includes('registry.npmjs.org'))return {repository:'github:org/project'}
    throw Object.assign(Error(),{status:429})
  }}),/rate limit/)
})
test('saved samples have distinct accounts and traceable sources',async()=>{
  for(const [i,repo] of presets.entries()){
    const d=JSON.parse(await readFile(new URL('../data/'+i+'.json',import.meta.url)))
    assert.equal(d.repo,repo)
    assert.ok(d.people.length>0)
    assert.equal(new Set(d.people.map(p=>p.id)).size,d.people.length)
    for(const p of d.people)for(const n of p.via)assert.equal(project(d.groups[n].slug),d.groups[n].slug)
  }
})
import {widget} from '../widget.mjs'
test('share widget is self-contained and rejects unsafe names',()=>{
  const d={repo:'dev/project',people:[user],groups:[{}]}
  assert.match(widget(d),/dev\/project/)
  assert.doesNotMatch(widget(d),/<script|href=/)
  assert.throws(()=>widget({...d,repo:'dev/<script>'}))
})
