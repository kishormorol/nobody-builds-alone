import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {generate} from '../scripts/action.mjs'
import {changes} from '../scripts/release.mjs'
import {movie} from '../roll.mjs'
import {build} from '../graph.mjs'

const d=JSON.parse(await readFile(new URL('../data/0.json',import.meta.url)))
test('the first observation establishes a baseline without announcing new contributors',()=>{
  const result=changes(d)
  assert.equal(result.comparable,false)
  assert.deepEqual(result.names,[])
  assert.match(result.markdown,/Initial sample/)
})
test('the weekly report distinguishes new IDs and sources from renames',()=>{
  const previous=changes(d).state
  previous.ids.shift();previous.sources.pop()
  const result=changes(d,previous)
  assert.equal(result.names.length,1)
  assert.equal(result.added.length,1)
  assert.match(result.markdown,/Newly observed/)
  assert.equal(changes({...d,locked:false},previous).comparable,false)
})
test('the weekly report refuses incomplete or degraded samples',()=>{
  for(const patch of [{limited:true},{warning:'fallback'},{groups:d.groups.slice(1)}]){
    assert.throws(()=>changes({...d,...patch}),/Incomplete/)
  }
})
test('a portable release reel escapes titles and includes each account once',()=>{
  const html=movie(d,'demo<script>test</script>')
  assert.match(html,/demo&lt;script&gt;/)
  assert.doesNotMatch(html,/<script>/)
  assert.equal(html.split('<li>').length-1,d.people.length)
})
test('a release revision pins the root manifest and rejects a branch as a SHA',async()=>{
  await assert.rejects(generate('demo/app','auto',build,'main'),/commit SHA/)
  const revision='a'.repeat(40)
  const result=await generate('demo/app','javascript',(repo,options)=>build(repo,{
    ...options,textFile:async()=>null,json:async u=>{
      if(u.includes('raw.githubusercontent.com')){
        if(u.includes('/'+revision+'/package.json'))return {dependencies:{x:'1.0.0'}}
        return null
      }
      if(u.includes('registry.npmjs.org'))return {repository:'github:demo/x'}
      return [{id:1,type:'User',login:'tester'}]
    }
  }),revision)
  assert.equal(result.accounts,1)
})
import {widget} from '../widget.mjs'
test('the living README shows a count only after a comparison',()=>{
  assert.match(widget(d,3),/3 newly observed accounts/)
  assert.doesNotMatch(widget(d),/newly observed/)
})
