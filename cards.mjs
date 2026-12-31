import {fingerprint} from './stories.mjs'

const ink='#f7f5f0',accent='#ff805f',muted='#bab6c3'
const spectrum=[accent,'#ffd69a','#edabce','#b6a4ff','#85d6d0']
export function drawDNA(c,d,cx,cy,r){
  const bands=fingerprint(d)
  c.save()
  c.translate(cx,cy)
  c.rotate(-Math.PI/2)
  bands.forEach(({ids,depth,slug},i)=>{
    const step=2*Math.PI/bands.length
    const color=spectrum[i%spectrum.length]
    const phase=Array.from(slug).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)
    c.save()
    c.rotate(i*step)
    for(let j=0;j<depth;j++){
      c.beginPath()
      c.arc(0,0,r*(.29+j*.035),.03,step-.03)
      c.lineWidth=r*.021;c.strokeStyle=color;c.stroke()
    }
    for(const [j,id] of ids.entries()){
      const theta=(j+.5)/ids.length*step
      const length=r*(.52+.45*((id+phase)%101)/100)
      const x=Math.cos(theta),y=Math.sin(theta)
      c.beginPath();c.moveTo(r*.445*x,r*.445*y);c.lineTo(length*x,length*y)
      c.lineWidth=r*.005;c.strokeStyle=color+'60';c.stroke()
      c.beginPath();c.arc(length*x,length*y,r*(.008+(id%5)*.002),0,Math.PI*2)
      c.fillStyle=color;c.fill()
    }
    c.restore()
  })
  c.restore()
}

// The share image doubles as the on-page preview. No remote images required.
export function storyCard(kind,value){
  const canvas=document.createElement('canvas')
  canvas.width=1200;canvas.height=630
  const c=canvas.getContext('2d')
  c.fillStyle='#100f15';c.fillRect(0,0,1200,630)
  const glow=c.createRadialGradient(910,300,0,910,300,470)
  glow.addColorStop(0,'#63373277');glow.addColorStop(1,'#63373200')
  c.fillStyle=glow;c.fillRect(0,0,1200,630)
  function line(s,x,y,size,color=ink,w=1080,font='bold @px Arial'){
    c.font=font.replace('@',size);c.fillStyle=color;c.fillText(s,x,y,w)
  }
  const label=(s,x,y,w)=>line(s,x,y,21,muted,w,'@px monospace')
  const title={dna:'OPEN SOURCE DNA',pair:'SMALL WORLD',impact:'DISCOVER YOUR IMPACT',year:'GITHUB WRAPPED'}[kind]
  line('✳  '+title,60,68,23,accent,740,'bold @px monospace')
  line('Nobody builds alone.',891,68,26,ink,255,'italic @px Georgia')
  c.fillStyle='#ffffff21';c.fillRect(60,99,1080,2);c.fillRect(60,538,1080,2)
  let alt,foot
  if(kind==='dna'){
    const d=value
    drawDNA(c,d,890,320,214)
    line(d.repo,60,196,34,ink,575)
    line(d.people.length.toLocaleString('en-US'),54,365,158,accent,550)
    line('upstream accounts sampled',60,424,36,ink,555)
    label(d.groups.length+' sources  /  '+d.direct+' direct dependencies',60,481,560)
    alt=d.repo+' dependency fingerprint, '+d.people.length+' accounts'
    foot=d.date+' · Each sector represents an upstream repository.'
  }else if(kind==='pair'){
    const {left,right,matches,match}=value
    line(matches.length+' shared '+(matches.length===1?'account':'accounts'),58,211,76,ink,1070)
    for(const [i,d] of [left,right].entries()){
      const y=303+i*142
      line(d.repo,60,y,36,ink,590)
      line(match?'↳ '+match.paths[i].path.join(' → '):d.people.length+' accounts sampled',60,y+44,26,spectrum[i],600)
      if(match){
        c.beginPath();c.moveTo(675,y);c.bezierCurveTo(770,y,718,374,816,374)
        c.strokeStyle=spectrum[i];c.lineWidth=4;c.stroke()
        c.beginPath();c.arc(675,y,7,0,Math.PI*2);c.fillStyle=spectrum[i];c.fill()
      }
    }
    if(match)line('@'+match.p.login,835,386,40,accent,305)
    alt=left.repo+' and '+right.repo+' share '+matches.length+' accounts in upstream samples'
    foot='Upstream history · '+[...new Set([left.date,right.date])].join(' / ')
  }else if(kind==='impact'){
    const {account,paths,upstreams,total}=value
    line('@'+account.login,60,194,62,ink,1040)
    line(String(paths.length),48,390,180,accent,460)
    line('of '+total+' indexed projects',60,448,34,ink,465)
    label(upstreams+' upstream '+(upstreams===1?'repository':'repositories'),60,492,490)
    for(const [{d,groups},i] of paths.slice(0,3).map((row,i)=>[row,i])){
      line(d.repo,585,275+i*98,31,ink,555)
      label('↳ '+groups[0].slug,585,313+i*98,555)
    }
    alt='@'+account.login+' appears upstream of '+paths.length+' of '+total+' projects'
    foot='Based on sampled upstream contributor lists.'
  }else{
    const {year,repo,added,gone,kept,through,before,after}=value
    line(String(year),56,231,118,accent)
    line(repo,61,295,45,ink,1040)
    for(const [i,[n,s]] of [[added.length,before?'entered sample':'in first sample'],[kept,'in both'],[gone.length,'left sample']].entries()){
      line(String(n),60+i*370,435,90,spectrum[i])
      label(s,64+i*370,486,345)
    }
    alt=year+' direct dependency review for '+repo
    foot=after.format+' · Sampled direct names through '+through
  }
  line(foot,60,591,20,muted,620,'@px Arial')
  label('github.com/kishormorol/nobody-builds-alone',677,591,463)
  canvas.setAttribute('aria-label',alt);canvas.setAttribute('role','img')
  canvas.className='storyCard'
  return canvas
}
