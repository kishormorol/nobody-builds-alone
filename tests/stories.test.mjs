import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {compare,smallWorld,impact,impactById,fingerprint} from '../stories.mjs'
import {presets,project} from '../graph.mjs'

const saved=async name=>JSON.parse(await readFile(new URL('../data/'+name+'.json',import.meta.url)))
const examples=await Promise.all(presets.map((_,i)=>saved(i)))
const [app,express,editor]=examples
const extras=await saved('catalog')

test('Small World traces two different sources for a shared numeric ID',()=>{
  const pair=compare(app,editor)
  assert.equal(pair.matches.length,7)
  assert.equal(pair.bridges,7)
  assert.deepEqual(pair.matches.find(m=>m.p.id===1404810).paths.map(g=>g.slug),['facebook/react','parcel-bundler/watcher'])
})
test('connections exclude self and preserve genuine empty comparisons',()=>{
  assert.throws(()=>compare(express,{...express,repo:express.repo.toUpperCase()}),/different/)
  assert.deepEqual(smallWorld(express,[express,editor]),[])
})
test('a common source alone is distinguished from separate paths',()=>{
  const copy={...app,repo:'other/repo',people:[app.people.find(p=>p.via.length===1)]}
  const pair=compare(app,copy)
  assert.equal(pair.shared.length,10)
  assert.equal(pair.matches.length,1)
  assert.equal(pair.bridges,0)
})
test('impact matches a whole handle, keeps renamed accounts and counts each project once',()=>{
  const rows=[...examples,{...app,repo:'some/project',people:[{id:1404810,login:'changed',via:[0]}]}]
  const result=impact(rows,' @simenB ')
  assert.equal(result.paths.length,4)
  assert.deepEqual(impactById(rows,1404810),result)
  assert.equal(impact(rows,'SimenB987654').paths.length,0)
  assert.throws(()=>impact(rows,'not a username'),/username/)
})
test('a recycled handle does not merge unrelated accounts',()=>{
  assert.throws(()=>impact([app,{people:[{id:99999999,login:'SimenB'}]}],'SimenB'),/different IDs/)
})
test('DNA is independent of account order and accounts for each source membership',()=>{
  const bands=fingerprint(app)
  assert.deepEqual(fingerprint({...app,people:[...app.people].reverse()}),bands)
  assert.equal(bands.flatMap(b=>b.ids).length,app.people.flatMap(p=>p.via).length)
  assert.equal(bands.find(b=>b.name==='postcss').depth,2)
})
test('the index adds at least 95 unique, traceable projects with bounded source lists',()=>{
  const rows=[...examples,...extras]
  assert.ok(extras.length>=95)
  assert.equal(new Set(rows.map(d=>d.repo.toLowerCase())).size,rows.length)
  for(const d of extras){
    assert.equal(project(d.repo),d.repo)
    assert.ok(!d.limited && d.groups.length<=5 && d.people.length>0)
    assert.equal(new Set(d.people.map(p=>p.id)).size,d.people.length)
    for(const p of d.people){
      assert.ok(p.via.length>0)
      for(const i of p.via)assert.equal(project(d.groups[i].slug),d.groups[i].slug)
    }
  }
})
