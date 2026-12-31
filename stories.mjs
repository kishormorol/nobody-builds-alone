const slugKey=g=>g.slug.toLowerCase()
export function compare(left,right){
  if(left.repo.toLowerCase()===right.repo.toLowerCase())throw Error('Pick a different project to compare.')
  const ids=new Map(right.people.map(p=>[p.id,p]))
  const matches=[]
  for(const p of left.people){
    const other=ids.get(p.id)
    if(!other)continue
    const pairs=p.via.flatMap(a=>other.via.map(b=>[left.groups[a],right.groups[b]]))
    const distinct=pairs.find(([a,b])=>slugKey(a)!==slugKey(b))
    matches.push({p,paths:distinct||pairs[0],distinct:!!distinct})
  }
  matches.sort((a,b)=>Number(b.distinct)-Number(a.distinct)||a.p.id-b.p.id)
  const shared=left.groups.filter(a=>right.groups.some(b=>slugKey(a)===slugKey(b)))
  return {left,right,shared,matches,bridges:matches.filter(m=>m.distinct).length}
}
export function smallWorld(d,index){
  return index.filter(x=>x.repo.toLowerCase()!==d.repo.toLowerCase()).map(x=>compare(d,x))
    .filter(x=>x.matches.length||x.shared.length)
    .sort((a,b)=>b.bridges-a.bridges||b.matches.length-a.matches.length)
}
export function impact(index,term){
  const query=term.trim().replace(/^@/,'').toLowerCase()
  if(!/^[a-z\d-]{1,39}$/.test(query))throw Error('Enter a GitHub username, such as SimenB.')
  const ids=new Set(index.flatMap(d=>d.people.filter(p=>p.login.toLowerCase()===query).map(p=>p.id)))
  if(ids.size>1)throw Error('This handle maps to different IDs across samples. Open each project to verify the account.')
  return impactById(index,[...ids][0])
}
export function impactById(index,id){
  const paths=[],upstreams=new Set()
  let account
  for(const d of index){
    const p=d.people.find(person=>person.id===id)
    if(!p)continue
    account??=p
    const groups=p.via.map(i=>d.groups[i])
    for(const g of groups)upstreams.add(slugKey(g))
    paths.push({d,groups})
  }
  return {account,paths,upstreams:upstreams.size,total:index.length}
}
// Equal angles for repositories, radial bands for sampled accounts and depth.
export function fingerprint(d){
  return d.groups.map((g,i)=>({
    slug:g.slug,name:g.name,depth:g.path.length,
    ids:d.people.filter(p=>p.via.includes(i)).map(p=>p.id).sort((a,b)=>a-b)
  })).sort((a,b)=>slugKey(a)<slugKey(b)?-1:slugKey(a)>slugKey(b)?1:0)
}
