import test from 'node:test'
import assert from 'node:assert/strict'
import {wrapped} from '../annual.mjs'

const now=new Date('2026-07-05T01:02:03Z')
function review({old=['a','b'],latest=['b','c'],year=2026}={}){
  return wrapped('demo/app',year,'javascript',async url=>{
    const past=url.includes('until=2025')||url.includes('a'.repeat(40))
    const names=past?old:latest
    if(url.includes('/commits?'))return names?[{sha:(past?'a':'b').repeat(40)}]:[]
    if(!url.endsWith('package.json'))throw Error('Unexpected request')
    return {dependencies:Object.fromEntries(names.map(n=>[n,'^1.0.0']))}
  },now)
}
test('Wrapped compares direct names through the date of a partial year',async()=>{
  const d=await review()
  assert.equal(d.through,'2026-07-05')
  assert.deepEqual([d.added,d.gone,d.kept],[['c'],['a'],1])
})
test('a first-year snapshot has no fabricated prior revision',async()=>{
  const d=await review({old:null})
  assert.equal(d.before,null)
  assert.deepEqual(d.added,['b','c'])
})
test('Wrapped rejects a future year, an empty history and unreadable manifests',async()=>{
  await assert.rejects(review({year:2027}),/year/)
  await assert.rejects(review({latest:null}),/No public commits/)
  await assert.rejects(wrapped('demo/app',2026,'javascript',async u=>{
    if(u.includes('commits?'))return [{sha:'a'.repeat(40)}]
    throw Error('offline')
  },now),/offline/)
})
test('Wrapped caps a large manifest at the same 32 names',async()=>{
  const d=await review({latest:Array.from({length:34},(_,i)=>'name'+i)})
  assert.equal(d.after.names.length,32)
  assert.equal(d.after.direct,34)
})
