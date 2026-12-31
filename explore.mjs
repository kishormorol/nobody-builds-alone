import {compare,smallWorld,impact,impactById,fingerprint} from './stories.mjs'
import {wrapped} from './annual.mjs'
import {storyCard} from './cards.mjs'
import {movie} from './roll.mjs'
import {project,read} from './graph.mjs'

export function explorer({$,text,button,link,base,url,download,resolveProject,standalone}){
  let d,index,peers,task,panel
  const output=$('storyOutput'),work=$('work')
  const jump=id=>$(id).scrollIntoView({block:'start'})
  const note=s=>text('p',s,'note')
  const historyNote='These paths reflect sampled upstream history. They don’t establish who worked on the app or wrote code in a particular release.'
  const year=$('yearInput')
  year.value=year.max=new Date().getUTCFullYear()
  function address(fields){
    const dest=new URL(url())
    for(const [key,value] of Object.entries(fields))dest.searchParams.set(key,value)
    return dest.href
  }
  function share(box,kind,value,href){
    const card=storyCard(kind,value)
    const actions=text('div','','actions')
    const feedback=text('div','','note')
    feedback.setAttribute('role','status')
    const fallback=text('input','','copy')
    fallback.readOnly=true;fallback.hidden=true;fallback.value=href
    fallback.setAttribute('aria-label','Share link')
    const copy=async()=>{
      try{await navigator.clipboard.writeText(href);feedback.textContent='Link copied.'}
      catch{fallback.hidden=false;fallback.select();feedback.textContent='Copy the selected link.'}
    }
    actions.append(button('Save card',()=>download(card.toDataURL('image/png'),'png',kind),'primary'),button('Copy link',copy))
    if(navigator.share)actions.append(button('Share…',()=>navigator.share({title:'Nobody Builds Alone',url:href}).catch(()=>{})))
    const more=text('a',kind==='impact'?'Find your own paths ↑':'Explore your own repo ↑','jump')
    more.href=base
    actions.append(more)
    box.append(card,actions,feedback,fallback)
  }
  function columns(target){
    const visual=text('div','','visual'),info=text('div','','explain')
    target.replaceChildren(visual,info)
    return [visual,info]
  }
  function groupLink(g){
    return link(g.slug+'/graphs/contributors',g.path.join(' → ')+'  ↗ '+g.slug)
  }
  function path(info,x,groups){
    const row=text('div','','path')
    const a=text('a',x.repo+' ↗')
    const dest=new URL(base);dest.searchParams.set('repo',x.repo)
    if(x.selected)dest.searchParams.set('format',x.selected)
    a.href=dest.href
    row.append(a,text('small',x.date))
    for(const g of groups)row.append(groupLink(g))
    info.append(row)
  }
  function pair(result,id){
    const {left,right,matches,shared}=result
    const match=matches.find(m=>m.p.id===id)||matches[0]
    const [visual,info]=columns(output)
    const fields={compare:right.repo}
    if(match)fields.via=match.p.id
    share(visual,'pair',{...result,match},address(fields))
    info.append(text('h3',left.people.length+' and '+right.people.length+' accounts sampled'))
    info.append(note(shared.length+' shared upstream repositories · '+result.bridges+' accounts linked through different sources.'+(right.limited||left.limited?' GitHub limited this comparison.':'')))
    if(id && match?.p.id!==id)info.append(note('The linked account is missing from this comparison. Showing the current sample.'))
    if(match){
      const label=text('label','Trace a shared account')
      const picker=text('select','')
      picker.id='sharedPerson'
      for(const m of matches){
        const item=text('option','@'+m.p.login+(m.distinct?' · different sources':''))
        item.value=m.p.id;picker.append(item)
      }
      picker.value=match.p.id
      picker.onchange=()=>{pair(result,Number(picker.value));$('sharedPerson').focus({preventScroll:true})}
      label.append(picker);info.append(label)
      path(info,left,[match.paths[0]]);path(info,right,[match.paths[1]])
      info.append(link(match.p.login,'View @'+match.p.login+' on GitHub ↗'))
    }else info.append(note('No shared accounts in these samples. Other contributors may fall outside the first page.'))
    if(shared.length){
      const details=text('details','')
      details.append(text('summary','Shared repositories'),...shared.map(g=>link(g.slug)))
      info.append(details)
    }
    info.append(note(historyNote))
  }
  function dna(){
    const [visual,info]=columns(output)
    share(visual,'dna',d,address({view:'dna'}))
    info.append(text('h3',d.repo))
    for(const band of fingerprint(d)){
      const row=link(band.slug,band.name+' ↗')
      row.className='band';row.append(text('span',band.ids.length+' accounts'))
      info.append(row)
    }
    info.append(note('A person can appear in several sectors. The total counts each ID once.'))
  }
  function suggest(){
    const box=$('suggestions')
    box.replaceChildren()
    for(const row of peers.slice(0,6)){
      box.append(button(row.right.repo.split('/')[1]+' · '+row.matches.length,()=>{
        $('peer').value=row.right.repo
        compareWith(row.right.repo)
      },'chip'))
    }
    const rest=peers.slice(6)
    if(rest.length){
      const select=text('select','')
      select.setAttribute('aria-label','More comparisons')
      select.append(text('option','More matches…'))
      for(const row of rest){
        const option=text('option',row.right.repo+' · '+row.matches.length)
        option.value=row.right.repo;select.append(option)
      }
      select.onchange=()=>{if(select.selectedIndex)compareWith(select.value)}
      box.append(select)
    }
    $('overlap').textContent=peers.length?d.repo+' connects to '+peers.length+' other indexed projects. Try a match below or enter any supported public repo.':'No overlap found in these saved samples. Compare with another public project.'
    if(peers.length){
      $('peer').value=peers[0].right.repo
      pair(peers[0])
    }
    else output.append(note('Try tracing an individual path in the contributor list below.'))
  }
  function begin(message=''){
    task?.abort();task=new AbortController()
    work.textContent=message
    output.replaceChildren()
    return task.signal
  }
  async function compareWith(input,id){
    const signal=begin('Comparing public samples…')
    try{
      const name=project(input)
      if(name.toLowerCase()===d.repo.toLowerCase())throw Error('Pick a different project to compare.')
      const right=await resolveProject(name,'auto',signal,s=>{if(!signal.aborted)work.textContent=s})
      if(signal.aborted)return
      $('peer').value=right.repo
      pair(compare(d,right),id)
      work.textContent=''
    }catch(e){if(!signal.aborted)work.textContent=e.message}
  }
  async function review(){
    const signal=begin('Reading dated public manifests…')
    try{
      const data=await wrapped(d.repo,Number(year.value),d.selected||d.ecosystem||'javascript',read,new Date(),AbortSignal.any([signal,AbortSignal.timeout(40000)]))
      if(signal.aborted)return
      const [visual,info]=columns(output)
      share(visual,'year',data,address({year:data.year}))
      info.append(text('h3',d.repo+' · '+data.year))
      for(const [entry,title] of [[data.before,'Before January'],[data.after,'Through '+data.through]]){
        if(entry)info.append(link(d.repo+'/blob/'+entry.sha+'/'+entry.format,title+' · '+entry.names.length+' names ↗'))
        else info.append(note('No prior commits found. Showing the first year’s closing sample.'))
      }
      for(const [title,items] of [[data.before?'Entered sample':'First sample',data.added],['Left sample',data.gone]]){
        if(items.length)info.append(text('h4',title),note(items.join(', ')))
      }
      if(data.before&&!data.added.length&&!data.gone.length)info.append(note('The sampled names stayed the same.'))
      info.append(note('Two default-branch snapshots, up to 32 direct package names each (10 for Rust). Reordering can change the sample. Version changes and contributor activity are excluded.'))
      work.textContent=''
    }catch(e){if(!signal.aborted)work.textContent='Could not compare this year. '+e.message+' Try a different year or check GitHub access.'}
  }
  function reel(){
    begin()
    const html=movie(d,$('release').value.trim()||d.date)
    const frame=text('iframe','')
    frame.title='Rolling credits for '+d.repo;frame.setAttribute('sandbox','')
    frame.srcdoc=html
    const actions=text('div','','actions')
    const docs=link('kishormorol/nobody-builds-alone/blob/main/ACTION.md','Automate with GitHub Actions ↗')
    actions.append(button('Save HTML reel',()=>{
      const href=URL.createObjectURL(new Blob([html],{type:'text/html'}))
      download(href,'html','credits')
      setTimeout(()=>URL.revokeObjectURL(href),60000)
    },'primary'),docs)
    output.append(frame,actions)
  }
  function show(kind){
    panel=kind
    begin()
    for(const b of document.querySelectorAll('[data-panel]')){
      const on=b.dataset.panel===kind
      b.setAttribute('aria-pressed',on);$(b.dataset.panel).hidden=!on
    }
    if(kind==='dna')dna()
    if(kind==='world')suggest()
  }
  function reach(term,id){
    const box=$('impactOutput'),status=$('impactStatus')
    box.replaceChildren();status.textContent=''
    try{
      const result=id?impactById(index,id):impact(index,term)
      const {paths,account}=result
      if(!account){status.textContent='No match in the index. This account may be outside the sampled projects or the first 100 records.';return}
      $('handleQuery').value=account.login
      const [visual,info]=columns(box)
      const dest=new URL(base);dest.searchParams.set('impact',account.id)
      share(visual,'impact',result,dest.href)
      info.append(text('h3','@'+account.login+' · '+paths.length+' project'+(paths.length===1?'':'s')),note(historyNote))
      for(const row of paths)path(info,row.d,row.groups)
    }catch(e){status.textContent=e.message}
  }
  for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>show(b.dataset.panel)
  for(const b of document.querySelectorAll('[data-who]'))b.onclick=()=>reach(b.dataset.who)
  $('compare').onsubmit=e=>{e.preventDefault();compareWith($('peer').value)}
  $('lookup').onsubmit=e=>{e.preventDefault();reach($('handleQuery').value)}
  $('annual').onsubmit=e=>{e.preventDefault();review()}
  $('premiere').onsubmit=e=>{e.preventDefault();reel()}
  $('worldJump').onclick=()=>{if(panel!=='world')show('world');jump('discover')}
  $('impactJump').onclick=()=>{jump('impact');$('handleQuery').focus({preventScroll:true})}
  return {
    reset(selected,rows){
      d=selected;index=rows
      const total=new Set(index.flatMap(x=>x.people.map(p=>p.id))).size
      $('scope').textContent='Explore '+d.repo
      $('reach').textContent='Search '+total.toLocaleString('en-US')+' unique accounts upstream of '+index.length+' indexed projects. Enter an exact username to find the paths.'+(index.length<=6?(standalone?' Offline preview includes six examples.':' Full index unavailable. Showing saved examples.'):'')
      $('repos').replaceChildren(...index.map(x=>text('option',x.repo)))
      $('peer').value='';$('release').value=''
      $('impactOutput').replaceChildren();$('impactStatus').textContent='';$('handleQuery').value=''
      peers=smallWorld(d,index)
      show('world')
      $('worldJump').textContent=peers.length?'Explore '+peers.length+' connections ↓':'Compare repos ↓'
    },
    route(params){
      if(params.has('impact')){
        const token=params.get('impact')
        if(/^[1-9]\d*$/.test(token))reach('',Number(token))
        else $('impactStatus').textContent='Invalid account ID.'
        jump('impact')
      }else if(params.has('compare')){
        compareWith(params.get('compare'),Number(params.get('via')))
        jump('discover')
      }else if(params.get('view')==='dna'){show('dna');jump('discover')}
      else if(params.has('year')){show('year');year.value=params.get('year');review();jump('discover')}
      else if(params.get('view')==='movie'){show('movie');reel();jump('discover')}
    }
  }
}
