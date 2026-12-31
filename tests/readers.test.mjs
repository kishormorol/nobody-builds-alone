import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from '../graph.mjs'
function scan(files, ecosystem='auto'){
  const json=async url=>{
    if(url.includes('raw.githubusercontent.com/')){
      const path=url.split('/HEAD/')[1]
      if(Object.hasOwn(files,path))return files[path]
      throw Error('missing')
    }
    if(url.startsWith('https://api.github.com/'))return [{id:12,type:'User',login:'dev'}]
    if(url.startsWith('https://pypi.org/'))return {info:{project_urls:{Documentation:'https://docs.test',Source:'https://github.com/psf/requests'}}}
    if(url.startsWith('https://crates.io/'))return {crate:{repository:'https://github.com/serde-rs/serde'}}
    return {repository:'github:dep/'+url.split('/').at(-2)}
  }
  return build('mine/sample',{json,textFile:json,ecosystem})
}
test('requirements skips options, URLs and comments',async()=>{
  const d=await scan({'requirements.txt':'# skip\n--extra-index-url https://private.org\nrequests[security]==2.31.0\nbad @ https://bad\n'})
  assert.equal(d.direct,1);assert.equal(d.groups[0].slug,'psf/requests')
})
test('explicit Python overrides JS and reads PEP 621',async()=>{
  const d=await scan({'package.json':{dependencies:{one:'*'}},'pyproject.toml':'[project]\ndependencies = ["requests>=2"]'},'python')
  assert.equal(d.groups[0].name,'requests')
})
test('Cargo renames registry crates, omits local and dev dependencies',async()=>{
  const d=await scan({'Cargo.toml':'[dependencies]\nrenamed={package="serde", version="1"}\nlocal={path="../x"}\n[dev-dependencies]\nmock="1"'})
  assert.equal(d.direct,1);assert.equal(d.groups[0].slug,'serde-rs/serde');assert.equal(d.groups[0].name,'serde')
})
test('go.mod handles grouped paths, ignores indirect and replaced modules',async()=>{
  const d=await scan({'go.mod':'require (\n github.com/demo/foo/v2 v2.0.0\n github.com/demo/mock v1.0.0 // indirect\n)\nrequire github.com/demo/bar v1.2.0\nreplace github.com/demo/bar => ../x'})
  assert.equal(d.groups.length,1);assert.equal(d.groups[0].slug,'demo/foo')
})
const js={'package.json':{dependencies:{one:'^1.0.0'}}}
test('pnpm v9 follows resolved dependencies under snapshots',async()=>{
  const d=await scan({...js,'pnpm-lock.yaml':"lockfileVersion: '9.0'\nimporters:\n  .:\n    dependencies:\n      one: {specifier: ^1.0.0, version: 1.1.0}\nsnapshots:\n  one@1.1.0:\n    dependencies: {two: 2.2.2}"})
  assert.equal(d.groups[1].ref,'2.2.2');assert.deepEqual(d.groups[1].path,['one','two'])
})
test('Yarn Classic resolves nested versions',async()=>{
  const d=await scan({...js,'yarn.lock':'# yarn lockfile v1\n\none@^1.0.0:\n  version "1.2.3"\n  dependencies:\n    two "^2"\n\ntwo@^2:\n  version "2.0.1"\n'})
  assert.equal(d.groups[1].ref,'2.0.1')
})
test('Yarn Berry follows npm descriptors',async()=>{
  const d=await scan({...js,'yarn.lock':'__metadata:\n  version: 8\n"one@npm:^1.0.0":\n  version: 1.2.3\n  dependencies:\n    two: "npm:^2"\n"two@npm:^2":\n  version: 2.0.1'})
  assert.equal(d.groups[1].ref,'2.0.1')
})
test('malformed optional lockfile falls back to direct packages',async()=>{
  const d=await scan({...js,'pnpm-lock.yaml':'bad: ['})
  assert.equal(d.locked,false);assert.equal(d.scanned,1);assert.ok(d.warning)
})
