import {project} from '../graph.mjs'

export function changes(d,previous){
  const state={
    repo:project(d.repo),format:d.format||'package.json',locked:d.locked,date:d.date,
    sources:d.groups.map(g=>project(g.slug)).sort(),
    ids:d.people.map(p=>p.id).sort((a,b)=>a-b)
  }
  const usable=!d.warning&&!d.limited && d.groups.length===Math.min(10,d.found)
  if(!usable)throw Error('Incomplete source sample. Keeping previous credits.')
  const comparable=!!previous && state.repo===previous.repo && state.format===previous.format &&
    state.locked===previous.locked && Array.isArray(previous.ids) && Array.isArray(previous.sources)
  const ids=new Set(comparable?previous.ids:state.ids)
  const sources=new Set((comparable?previous.sources:state.sources).map(s=>s.toLowerCase()))
  const names=d.people.filter(p=>!ids.has(p.id)).map(p=>p.login)
  const added=state.sources.filter(s=>!sources.has(s.toLowerCase()))
  const lines=['### Upstream credits for `'+state.repo+'`','',
    state.ids.length+' accounts sampled across '+state.sources.length+' upstream repositories on '+d.date+'.','']
  if(!comparable)lines.push('Initial sample for this manifest and resolution mode.')
  else{
    lines.push('Newly observed since the previous sample ('+previous.date+')','',
      '- '+added.length+' upstream repositories'+(added.length?' including '+added.map(s=>'`'+s+'`').join(', '):''),
      '- '+names.length+' accounts'+(names.length?' including '+names.slice(0,12).map(n=>'`@'+n+'`').join(', '):'')+(names.length>12?' and '+(names.length-12)+' others':''))
  }
  lines.push('','Samples can change as the first page of contributors shifts. These credits describe upstream history. Release authorship is unknown.','')
  return {state,markdown:lines.join('\n'),names,added,comparable}
}
