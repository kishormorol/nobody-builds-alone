import test from 'node:test'
import assert from 'node:assert/strict'
import {generate} from '../scripts/action.mjs'
import {readFile} from 'node:fs/promises'
const fixture=JSON.parse(await readFile(new URL('../data/0.json',import.meta.url)))
test('action renders a fixed widget from a successful sample',async()=>{
 const result=await generate('kishormorol/adaptive-ai-scaffold','auto',async()=>fixture)
 assert.match(result.svg,/501 accounts/)
 assert.equal(result.repo,fixture.repo)
})
test('action refuses to publish partial rate-limited results',async()=>{
 await assert.rejects(generate(fixture.repo,'auto',async()=>({...fixture,limited:true})),/limit/)
})
test('action rejects non-project input',async()=>{
 await assert.rejects(generate('bad/path/more','auto',async()=>fixture),/owner/)
})
