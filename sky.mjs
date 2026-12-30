const tau=Math.PI*2
const colors=['#e47854','#ffd29e','#cc98b5','#a79ada','#9fbabd','#e8cfbf']
const images=new Map()
export function image(who) {
  const key=who.id||who.login
  if(images.has(key)) return images.get(key)
  const img=new Image()
  img.crossOrigin='anonymous'
  img.src=who.id?'https://avatars.githubusercontent.com/u/'+who.id+'?s=96':'https://avatars.githubusercontent.com/'+encodeURIComponent(who.login)+'?s=256'
  images.set(key,img)
  return img
}
const rand=i=>Math.sin(i*123.456+47.11)*954.231%1*.5+.5
const arc=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function face(c,p,x,y,r,photo,ring) {
  c.save()
  c.fillStyle=colors[p.id%6]
  arc(c,x,y,r)
  if(photo?.naturalWidth) {
    c.save();c.clip();c.drawImage(photo,x-r,y-r,2*r,2*r);c.restore()
  }else if(r>10){
    c.fillStyle='#21191b';c.textAlign='center';c.font='bold '+r+'px Arial'
    c.fillText(p.login[0].toUpperCase(),x,y+r*.35)
  }
  if(r>6){c.lineWidth=ring?2.2:1;c.strokeStyle=ring?'#ff916c':'#ffefe877';c.stroke()}
  c.restore()
}
function label(c,x,y,text) {
  c.font='15px Menlo, monospace';c.textAlign='center'
  const w=c.measureText(text).width+24
  x=Math.max(w/2+5,Math.min(795-w/2,x))
  c.fillStyle='#16161bef';c.strokeStyle='#ffffff40';c.lineWidth=1
  c.beginPath();c.roundRect(x-w/2,y-16,w,32,9);c.fill();c.stroke()
  c.fillStyle='#f8ede6';c.fillText(text,x,y+5)
}
export class Sky {
  constructor(canvas){
    this.canvas=canvas
    this.c=canvas.getContext('2d')
    canvas.width=canvas.height=1440
    this.mode='universe'
    this.angle=0;this.t=0;this.hits=[];this.paused=matchMedia('(prefers-reduced-motion: reduce)').matches
    let last=0
    const animate=now=>{
      if(this.data && now-last>(this.paused&&!this.drag?180:40)){
        const dt=Math.min((now-last)/1000,.1)
        if(!this.paused&&!this.drag){this.angle+=dt*.05;this.t+=dt}
        this.draw()
        last=now
      }
      requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }
  set(data){
    this.data=data;this.t=0;this.angle=0;this.hover=null
    const people=[...data.people].sort((a,b)=>rand(a.id)-rand(b.id))
    this.stars=people.map((p,i)=>({p,i,photo:i<72?image(p):null,a:i*2.39996,h:1-2*((i*0.41421356+.5)%1),r:.3+rand(i+3)**.46*.68}))
    this.owner=image({login:data.repo.split('/')[0]})
    this.pixels=null
    this.draw()
  }
  pick(x,y){
    let closest=Infinity,selected
    for(const h of this.hits){
      const d=Math.hypot(x-h.x,y-h.y)
      if(d<Math.max(10,h.r)&&d<closest){closest=d;selected=h.p}
    }
    return selected
  }
  draw(){
    const c=this.c
    c.setTransform(1.8,0,0,1.8,0,0)
    c.clearRect(0,0,800,800)
    this.hits=[]
    const g=c.createRadialGradient(400,380,0,400,380,385)
    g.addColorStop(0,'#822f213d');g.addColorStop(.64,'#b7523015');g.addColorStop(1,'#b7523000')
    c.fillStyle=g;c.fillRect(0,0,800,800)
    for(let i=0;i<530;i++){
      c.fillStyle=i%4?'#ffdbbe62':'#b09fde88'
      arc(c,rand(i*2)*800,rand(i*2+1)*730+10,.5+rand(i*5)*1.1)
    }
    if(this.mode==='universe') this.globe(c)
    if(this.mode==='mosaic') this.mosaic(c)
    if(this.mode==='credits') this.credits(c)
    if(this.mode==='film') this.film(c)
  }
  globe(c,scale=1){
    c.save()
    c.translate(400,382);c.scale(scale,scale);c.translate(-400,-382)
    for(let i=0;i<7;i++){
      c.beginPath();c.ellipse(400,382,305+i*12,98+32*i,i*.69-.48,0,tau)
      c.strokeStyle=i%3?'#f2ceb32e':'#ff825540';c.lineWidth=1
      c.setLineDash(i%2?[2,6]:[]);c.stroke()
    }
    c.setLineDash([])
    const points=this.stars.map(s=>{
      const theta=s.a+this.angle,dx=Math.sqrt(1-s.h*s.h)
      const z=dx*Math.cos(theta),l=315*s.r
      const y=s.h*l, x=dx*Math.sin(theta)*l
      const size=s.i<14?23+rand(s.i)*12:s.i<72?11+rand(s.i)*8:1.6+rand(s.i)*2.7
      return {...s,x:400+x*.91+y*.41,y:382+y*.91-x*.41,z,r:size*(.83+.24*z)}
    })
    c.strokeStyle='#ffb98937';c.lineWidth=.9;c.beginPath()
    for(let i=0;i<Math.min(300,points.length);i++){
      const a=points[i]
      for(let j=i+1;j<Math.min(i+95,points.length);j++){
        const b=points[j]
        if((a.x-b.x)**2+(a.y-b.y)**2<7400){c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)}
      }
    }
    c.stroke()
    const shown=[]
    for(const a of points.sort((a,b)=>b.r-a.r)){
      if(a.r>6 && shown.some(b=>(b.x-a.x)**2+(b.y-a.y)**2<(b.r+a.r+3)**2)) a.r=3
      else if(a.r>6) shown.push(a)
    }
    for(const a of points.reverse()){
      const {x,y,r,p,z,photo}=a
      c.globalAlpha=r>6?.98:.68+.29*z
      if(r>16 || (p.id%11===0 && r<6)){c.shadowColor='#ff7647a0';c.shadowBlur=15}
      face(c,p,x,y,r,photo,this.hover===p || r>24)
      c.shadowBlur=0
      this.hits.push(a)
    }
    c.globalAlpha=1
    for(const [i,test] of [(a)=>a.x<330&&a.y<360,(a)=>a.x>495&&a.y>410].entries()){
      const a=shown.find(test)
      if(a && !this.hover) label(c,a.x+(i?50:-50),a.y+a.r+15,'@'+a.p.login)
    }
    c.restore()
  }
  mosaic(c){
    const n=Math.min(32,Math.ceil(Math.sqrt(this.stars.length))),w=586/n
    if(this.owner.naturalWidth && !this.pixels){
      const off=document.createElement('canvas');off.width=off.height=n
      const ctx=off.getContext('2d');ctx.drawImage(this.owner,0,0,n,n)
      this.pixels=ctx.getImageData(0,0,n,n).data
    }
    for(let i=0;i<n*n;i++){
      const s=this.stars[i%this.stars.length],x=107+(i%n+.5)*w,y=83+(Math.floor(i/n)+.5)*w
      const k=i*4,d=this.pixels
      const img=s.photo
      c.fillStyle=d?'rgb('+d[k]+','+d[k+1]+','+d[k+2]+')':colors[i%6]
      c.fillRect(x-w/2,y-w/2,w-1,w-1)
      if(img?.naturalWidth && s.photo){
        c.globalAlpha=.54;c.drawImage(img,x-w/2,y-w/2,w-1,w-1);c.globalAlpha=1
      }else{
        c.fillStyle='#fff6';c.font='bold '+w*.57+'px Arial';c.textAlign='center';c.fillText(s.p.login[0],x,y+w*.22)
      }
      this.hits.push({x,y,r:w*.7,p:s.p})
    }
    label(c,400,710,'@'+this.data.repo.split('/')[0]+' · '+this.stars.length+' accounts')
  }
  credits(c){
    const total=this.stars.length, start=this.t*1.35
    for(let j=-1;j<12;j++){
      const y=123+(j-start%1)*53
      if(y<94||y>665)continue
      const s=this.stars[(Math.floor(start)+j+total)%total]
      c.globalAlpha=Math.min(1,(y-80)/100,(680-y)/100)
      face(c,s.p,142,y,19,s.photo,false)
      c.font='21px Arial';c.fillStyle='#fff';c.textAlign='left';c.fillText('@'+s.p.login,180,y+7,257)
      c.font='16px monospace';c.fillStyle='#ffac89';c.textAlign='right';c.fillText(this.data.groups[s.p.via[0]].name,680,y+5,215)
      this.hits.push({x:142,y,r:25,p:s.p})
    }
    c.globalAlpha=1
    label(c,400,49,'OPEN SOURCE CREDITS')
  }
  film(c){
    const t=this.t
    if(t>1.35 && t<7) this.globe(c,Math.min(1,.15+(t-1.35)*.42))
    if(t<3.45){
      const r=Math.max(0,132-64*Math.max(t-1.4,0))
      face(c,{login:this.data.repo,id:0},400,382,r,this.owner,true)
    }
    if(t>=7) this.mosaic(c)
  }
}
