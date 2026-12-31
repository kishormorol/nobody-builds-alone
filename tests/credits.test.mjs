import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {creditLink,creditAccount} from '../graph.mjs'
const base='https://example.org/nobody-builds-alone/'
const samples=await Promise.all([0,1,2].map(async i=>JSON.parse(await readFile(new URL('../data/'+i+'.json',import.meta.url)))))
test('the featured account has the illustrated PostCSS path',()=>{
  const d=samples[0], account=creditAccount(d,'19343')
  assert.equal(account.login,'ai')
  assert.ok(account.via.some(i=>d.groups[i].path.join('/')==='next/postcss'))
  assert.equal(d.people.length,501)
  assert.equal(d.direct,3)
})
test('shared credit picks the currently selected matching project first',()=>{
  const url=new URL(creditLink(base,[samples[2],samples[0]],19343))
  assert.equal(url.searchParams.get('repo'),samples[2].repo)
  assert.equal(creditAccount(samples[2],url.searchParams.get('account')).login,'ai')
})
test('cross-project results link to the project containing the match',()=>{
  assert.equal(creditLink(base,[samples[1],samples[0]],19343),base+'?repo=kishormorol%2Fadaptive-ai-scaffold&account=19343')
})
test('stale or malformed IDs cannot select an unrelated contributor',()=>{
  assert.equal(creditLink(base,[],1),null)
  for(const id of [null,'','-19343','019343','19343.0','19343x','Infinity','99999999999999999999'])assert.equal(creditAccount(samples[0],id),undefined)
})
