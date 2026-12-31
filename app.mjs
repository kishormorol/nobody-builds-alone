import {explorer} from './explore.mjs'
import {creditCard,recordReveal,videoType} from './export.mjs'
import {formats} from './readers.mjs'
import {widget} from './widget.mjs'
import {build,presets,project,creditAccount,creditLink,read} from './graph.mjs'
import {Sky,image} from './sky.mjs'
const $=id=>document.getElementById(id)
const text=(tag,s,cls='')=>{const el=document.createElement(tag);el.textContent=s;el.className=cls;return el}
function link(path,title=path){
  const a=text('a',title);a.href='https://github.com/'+path;a.target='_blank';a.rel='noopener';return a
}
function button(s,fn,cls='outline'){const b=text('button',s,cls);b.onclick=fn;return b}
const sky=new Sky($('sky')),memory=new Map(), snapshots=presets.map((_,i)=>fetch('data/'+i+'.json').then(r=>r.json()).catch(()=>null))
let data,index=[],examples=[],limit=20,controller,rolling,active=false
const standalone=location.protocol==='file:' || location.pathname.endsWith('/launch/preview.html')
const base=standalone?'https://kishormorol.github.io/nobody-builds-alone/':new URL('./',location.href).href
const url=()=>base+'?repo='+encodeURIComponent(data.repo)+(data.selected?'&format='+data.selected:'')
const discovery=explorer({$,text,button,link,base,url,download,resolveProject,standalone})
function modal(...nodes){
  $('body').replaceChildren(...nodes);$('dialog').showModal()
  const old=sky.paused;sky.paused=true
  const openedAt=location.href
  $('dialog').onclose=()=>{
    sky.paused=old
    $('body').querySelector('video')?.pause()
    if(!standalone && active && data && openedAt===location.href && new URLSearchParams(location.search).has('account')){
      history.replaceState(null,'',url())
    }
  }
}
$('story').onclick=()=>{
  const video=document.createElement('video')
  video.src='launch/reveal.mp4'
  video.muted=true;video.playsInline=true;video.controls=true
  video.setAttribute('aria-label','One avatar opens into hundreds of portraits, then becomes a mosaic.')
  const more=link('','Download or share the video ↗')
  more.href='https://kishormorol.github.io/nobody-builds-alone/launch/'
  modal(text('h2','One project, 501 accounts'),video,text('p','This example samples ten upstream repositories. Their contributors form the project owner’s portrait.'),more)
  video.play().catch(()=>{video.controls=true})
}
$('findMobile').onclick=$('find').onclick=()=>{
  $('all').checked=true
  list()
  $('people').scrollIntoView({block:'start'})
  $('person').focus({preventScroll:true})
}
$('method').onclick=()=>modal($('about').content.cloneNode(true))
$('close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===$('dialog')) {
  const r=e.target.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) e.target.close()
}}
function photo(p) {
  const node=text('div',p.login[0].toUpperCase(),'face'),img=image(p)
  function paint(){node.textContent='';node.style.backgroundImage='url("'+img.src+'")'}
  if(img.naturalWidth)paint()
  else img.addEventListener('load',paint,{once:true})
  return node
}
const projects=()=>[...new Set([data,...index,...memory.values()].filter(Boolean))]
function detail(p){
  const hd=text('div','','identity');hd.append(photo(p),link(p.login,'@'+p.login+' ↗'))
  const address=creditLink(base,projects(),p.id)
  const feedback=text('span','','note')
  feedback.setAttribute('role','status')
  const actions=text('div','','actions')
  const fallback=text('input','','copy')
  fallback.hidden=true;fallback.readOnly=true;fallback.value=address
  fallback.setAttribute('aria-label','Direct link to this contributor')
  actions.append(button('Copy credit link',async()=>{
    try{await navigator.clipboard.writeText(address);feedback.textContent='Copied'}
    catch{fallback.hidden=false;fallback.select();feedback.textContent='Copy the selected link'}
  },'primary'),feedback)
  const target=projects().find(d=>d.people.some(a=>a.id===p.id))
  actions.append(button('Save contributor card',()=>creditCard(p,target,download)))
  const nodes=[hd,text('h2','Follow the connection'),actions,fallback]
  for(const d of projects()){
    const person=d.people.find(a=>a.id===p.id)
    if(!person)continue
    for(const i of person.via){
      const g=d.groups[i],line=text('div','','path')
      line.append(link(d.repo),text('div','↳ '+g.path.join(' → ')),link(g.slug+'/graphs/contributors','↳ '+g.slug+' ↗'))
      nodes.push(line)
    }
  }
  nodes.push(text('p','GitHub lists this account in the upstream project’s contributors. The path doesn’t identify who wrote the code in an installed version.','note'))
  modal(...nodes)
}
function list(reset=true){
  if(!data)return
  if(reset)limit=20
  const term=$('person').value.trim().toLowerCase().replace(/^@/,'')
  const byId=new Map()
  for(const d of $('all').checked?projects():[data]){
    for(const p of d.people)if(p.login.toLowerCase().includes(term)&&!byId.has(p.id))byId.set(p.id,{p,d})
  }
  const results=[...byId.values()].sort((a,b)=>Number(b.p.login.toLowerCase()===term)-Number(a.p.login.toLowerCase()===term))
  $('matches').textContent=results.length+' matching '+(results.length===1?'account':'accounts')+' · '+($('all').checked?'All loaded projects':data.repo)
  $('list').replaceChildren()
  if(!results.length)$('list').append(text('p','No match in this sample. The account may be outside the first page of contributors.'))
  for(const {p,d} of results.slice(0,limit)){
    const b=button('',()=>detail(p),'person'),name=text('span','@'+p.login)
    name.append(text('small',d.groups[p.via[0]].name+(p.via.length>1?' +'+(p.via.length-1):'')))
    b.append(photo(p),name);$('list').append(b)
  }
  $('more').hidden=results.length<=limit
}
$('more').onclick=()=>{limit+=20;list(false)}
$('person').oninput=()=>list();$('all').onchange=()=>list()
function pause(state){
  sky.paused=state;$('pause').textContent=state?'▶':'Ⅱ'
  $('pause').setAttribute('aria-label',state?'Resume motion':'Pause motion')
}
pause(sky.paused)
$('pause').onclick=()=>pause(!sky.paused)
function view(name){
  clearInterval(rolling)
  sky.mode=name;sky.t=0;sky.hover=null
  $('caption').hidden=name!=='film';$('tip').hidden=true
  for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===name)
  if(name==='film'){
    pause(false)
    $('caption').textContent='One project.'
    rolling=setInterval(()=>{
      if(sky.t>10){view('universe');return}
      $('caption').textContent=sky.t<1.5?'One project.':sky.t<4?data.direct+' direct dependencies.':sky.t<7?data.people.length+' accounts in the sample.':'Nobody builds alone.'
    },80)
  }
  if(name==='mosaic'||name==='film'){
    const batch=sky.stars
    // Fetch extra avatars only after the visitor asks to see the mosaic.
    let i=72
    async function load(){
      while(batch===sky.stars && i<batch.length && ['mosaic','film'].includes(sky.mode)){
        const s=batch[i++];s.photo=image(s.p)
        await s.photo.decode().catch(()=>{})
      }
    }
    for(let j=0;j<5;j++)load()
  }
  sky.draw()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>view(b.dataset.view)
$('film').onclick=()=>{view('film');$('sky').scrollIntoView({block:'center'})}
function traceExample(d){
  const group=d.groups.find(g=>g.name==='postcss') || d.groups.reduce((a,b)=>a.path.length>=b.path.length?a:b)
  const groupIndex=d.groups.indexOf(group)
  const people=d.people.filter(person=>person.via.includes(groupIndex))
  const person=people.find(p=>p.login==='ai') || people[0]
  $('trace').hidden=!person
  if(!person)return
  $('handle').textContent='@'+person.login
  const trail=$('examplePath')
  trail.replaceChildren()
  const route=[d.repo.split('/')[1],...group.path,'@'+person.login]
  route.forEach((name,i)=>{
    if(i)trail.append(text('span','→','arrow'))
    const item=text('span',name,'step')
    if(i===route.length-1)item.prepend(photo(person))
    trail.append(item)
  })
  trail.append(text('span','View credits ↗','linkText'))
  trail.onclick=()=>detail(person)
}
function render(d,isResult){
  data=d;active=isResult
  $('story').hidden=isResult||standalone
  traceExample(d)
  discovery.reset(d,index)
  sky.set(d);view('universe')
  $('home').hidden=$('start').hidden=isResult;$('result').hidden=!isResult
  $('repo').textContent=d.repo
  $('total').textContent=$('count').textContent=d.people.length
  $('upstream').textContent=d.groups.length
  $('summary').textContent='Sampled across '+d.groups.length+' upstream repositories linked to '+d.repo.split('/')[1]+'. Explore the credits to see how they connect.'+(d.limited?' GitHub limited this sample.':'')
  $('tag').textContent=isResult?'Selected project':'Featured project'
  $('featured').href='https://github.com/'+d.repo
  $('featured').textContent=d.repo+' ↗'
  const format=d.format || (d.locked?'npm lockfile where available':'package.json')
  $('coverage').textContent=(d.warning?d.warning+' ':'')+d.date+' · '+d.direct+' direct dependencies. Checked '+d.scanned+' package names using '+format+'. Sampled '+d.groups.length+' of '+d.found+' linked repositories, up to 100 records each. Accounts may include automation. See How it works for limits.'
  $('sources').replaceChildren(...d.groups.map(g=>link(g.slug,g.path.join(' → ')+'  ↗ '+g.slug+(g.ref==='latest'?' (latest metadata)':' @ '+g.ref))))
  $('person').value='';$('all').checked=false;list()
  document.title=isResult?d.repo+' • Nobody Builds Alone':'Nobody Builds Alone • Open source credits'
}
async function resolveProject(input,ecosystem,signal,progress){
  const name=project(input),key=name.toLowerCase()+'|'+ecosystem
  const sample=ecosystem==='auto' && (index.length?index:await ready).find(x=>x.repo.toLowerCase()===name.toLowerCase())
  const d=memory.get(key) || sample || await build(name,{
    ecosystem,progress,signal,
    json:u=>read(u,AbortSignal.any([signal,AbortSignal.timeout(14000)])),
    textFile:u=>read(u,AbortSignal.any([signal,AbortSignal.timeout(14000)]),true)
  })
  signal.throwIfAborted()
  if(ecosystem!=='auto')d.selected=ecosystem
  memory.set(key,d)
  return d
}
async function openProject(input,save=true,account=null,ecosystem='auto',params){
  if(active && data){render(data,false)}
  controller?.abort()
  const current=controller=new AbortController()
  const message=s=>{if(!current.signal.aborted)$('message').textContent=s}
  $('go').disabled=true
  try{
    const d=await resolveProject(input,ecosystem,current.signal,message)
    if(current.signal.aborted)return
    message('');render(d,true)
    if(params)discovery.route(params)
    if(save && !standalone)history.pushState(null,'',url())
    if(account){
      const person=creditAccount(d,account)
      if(person)detail(person)
      else $('summary').append(' The linked account is no longer in this sample.')
    }else if(!matchMedia('(prefers-reduced-motion: reduce)').matches && !sky.paused)view('film')
  }catch(e){message(e.message)}
  finally{if(!current.signal.aborted)$('go').disabled=false}
}
function home(){
  controller?.abort();$('go').disabled=false;$('message').textContent=''
  if(index.length)render(index[0],false)
}
$('back').onclick=()=>{if(!standalone)history.pushState(null,'',base);home();$('query').select();$('query').focus()}
$('search').onsubmit=e=>{e.preventDefault();openProject($('query').value,true,null,$('format').value)}
for(const b of document.querySelectorAll('[data-demo]'))b.onclick=()=>openProject(presets[b.dataset.demo])
function route(){
  if($('dialog').open)$('dialog').close()
  home()
  const params=new URLSearchParams(location.search)
  const name=params.get('repo')
  $('format').value=formats.includes(params.get('format'))?params.get('format'):'auto'
  if(name){$('query').value=name;openProject(name,false,params.get('account'),$('format').value,params)}
  else if(data)discovery.route(params)
}
window.onpopstate=route
const canvas=$('sky')
function hit(e){
  const r=canvas.getBoundingClientRect()
  return sky.pick((e.clientX-r.left)*800/r.width,(e.clientY-r.top)*800/r.height)
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);sky.drag=[e.clientX,sky.angle,e.clientY]}
canvas.onpointermove=e=>{
  if(sky.drag && sky.mode==='universe')sky.angle=sky.drag[1]+(e.clientX-sky.drag[0])*.008
  const p=sky.hover=sky.drag?null:hit(e)
  $('tip').hidden=!p
  if(p){
    $('tip').textContent='@'+p.login
    $('tip').style.left=Math.min(e.offsetX+10,canvas.clientWidth-$('tip').offsetWidth)+'px'
    $('tip').style.top=Math.max(0,e.offsetY-40)+'px'
  }
}
canvas.onpointerup=e=>{
  const d=sky.drag;sky.drag=null
  if(d&&Math.hypot(e.clientX-d[0],e.clientY-d[2])<7 && hit(e) && sky.mode!=='film')detail(hit(e))
}
canvas.onpointercancel=()=>{sky.drag=null}
canvas.onpointerleave=()=>{sky.hover=null;$('tip').hidden=true}
function download(href,ext,stem='nobody-builds-alone'){
  const a=document.createElement('a');a.href=href;a.download=stem+'.'+ext;a.click()
}
function poster(){
  const out=document.createElement('canvas');out.width=1200;out.height=630
  const c=out.getContext('2d')
  c.fillStyle='#0b0b0e';c.fillRect(0,0,1200,630)
  const old=sky.mode
  sky.mode=old==='mosaic'?'mosaic':'universe';sky.draw()
  c.drawImage(canvas,530,-10,670,670);sky.mode=old;sky.draw()
  c.fillStyle='#ff7857';c.font='bold 20px monospace';c.fillText('✳  OPEN SOURCE CREDITS',64,91)
  c.fillStyle='#f7f5f0';c.font='bold 84px Arial';c.fillText('Nobody',60,213);c.fillText('builds',60,302)
  c.font='italic 90px Georgia';c.fillStyle='#ff7857';c.fillText('alone.',322,302,225)
  c.fillStyle='#f7f5f0';c.font='bold 25px Arial';c.fillText(data.repo,64,403,470)
  c.font='21px Arial';c.fillText(data.people.length+' accounts sampled across '+data.groups.length+' upstream repos',64,445,475)
  c.fillStyle='#aaaab4';c.font='16px monospace';c.fillText('github.com/kishormorol/nobody-builds-alone',64,555)
  download(out.toDataURL('image/png'),'png')
}
$('share').onclick=()=>{
  const input=text('input','','copy');input.readOnly=true;input.value=url();input.setAttribute('aria-label','Share text')
  const actions=text('div','','actions')
  const copy=async value=>{
    input.value=value;input.select()
    try{await navigator.clipboard.writeText(value);feedback.textContent='Copied to clipboard.'}
    catch{feedback.textContent='Select and copy the text above.'}
  }
  const feedback=text('p','','note')
  const badge='[![Open source credits](https://img.shields.io/badge/upstream%20accounts%20sampled-'+data.people.length+'-ff7857?style=flat-square)]('+url()+')'
  actions.append(button('Copy link',()=>copy(url()),'primary'),button('Save poster',poster),button('Copy README badge',()=>copy(badge)))
  actions.append(button('Save animated widget',()=>{
    download('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(widget(data)),'svg')
    copy('[![Nobody builds alone](./nobody-builds-alone.svg)]('+url()+')')
    feedback.textContent='Add the SVG beside your README and paste the Markdown above.'
  }))
  if(videoType()){
    const videoButton=button('Save 12s video',async()=>{
      const buttons=[...actions.querySelectorAll('button')]
      buttons.forEach(b=>b.disabled=true)
      try{await recordReveal(sky,download,feedback)}
      catch{feedback.textContent='Recording unavailable in this browser. Try Save poster.'}
      finally{buttons.forEach(b=>b.disabled=false)}
    })
    actions.append(videoButton)
  }
  if(navigator.share)actions.append(button('Share…',()=>navigator.share({title:document.title,url:url()}).catch(()=>{})))
  const social=text('div','','actions')
  const msg='I found '+data.people.length+' contributor accounts across '+data.groups.length+' upstream repos behind '+data.repo+'. Explore the open-source credits ↓'
  const post=encodeURIComponent(msg+' '+url())
  for(const [name,href] of [['Bluesky','https://bsky.app/intent/compose?text='+post],['X','https://twitter.com/intent/tweet?text='+post],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(url())]]){
    const a=link('',name+' ↗');a.href=href;social.append(a)
  }
  modal(text('h2','Share the credits'),text('p','Choose Mosaic before sharing to save a portrait. The README badge captures today’s sample count. A live search can change over time.'),input,actions,feedback,social)
}
const catalog=standalone?[]:fetch('data/catalog.json',{signal:AbortSignal.timeout(9000)}).then(r=>r.json()).catch(()=>[])
const ready=Promise.all([Promise.all(snapshots),catalog]).then(([samples,extra])=>{
  examples=samples.filter(Boolean)
  return [...examples,...(Array.isArray(extra)?extra:[])]
})
index=await ready
if(!active&&!controller)route()
else if(active){discovery.reset(data,index);list()}
