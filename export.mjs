import {image} from './sky.mjs'

function square(size) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const c=canvas.getContext('2d')
  c.fillStyle='#0b0b0e';c.fillRect(0,0,size,size)
  return c
}
export function creditCard(person,project,download){
  const record=project.people.find(p=>p.id===person.id)
  const route=project.groups[record.via[0]]
  const c=square(1080)
  c.textAlign='center'
  const line=(str,y,font,color='#f7f5f0')=>{
    c.fillStyle=color;c.font=font;c.fillText(str,540,y,950)
  }
  line('✳  NOBODY BUILDS ALONE',96,'bold 30px monospace','#ff7857')
  for(let i=0;i<125;i++){
    const a=i*2.4,r=142+(i%24)*5
    c.beginPath();c.arc(540+r*Math.cos(a)*1.5,335+r*Math.sin(a)*.79,2+i%4,0,2*Math.PI)
    c.fillStyle=i%3?'#87513d':'#ecccb5';c.fill()
  }
  c.save();c.beginPath();c.arc(540,330,140,0,2*Math.PI);c.clip()
  c.fillStyle='#622f27';c.fillRect(400,190,280,280)
  const img=image(person)
  if(img.naturalWidth)c.drawImage(img,400,190,280,280)
  else line(person.login[0].toUpperCase(),370,'bold 110px Arial')
  c.restore()
  line('@'+person.login,615,'bold 78px Arial')
  line('Contributed to '+route.slug,685,'38px Arial')
  line(project.repo,820,'bold 45px Arial','#ff997c')
  line('↳ '+route.path.join(' → '),885,'32px monospace')
  line('Upstream repository history  ·  '+project.date,1002,'27px Arial','#bdbcc5')
  download(c.canvas.toDataURL('image/png'),'png')
}
export function videoType(){
  if(!globalThis.MediaRecorder?.isTypeSupported||!globalThis.HTMLCanvasElement?.prototype.captureStream)return
  return ['video/webm;codecs=vp8','video/webm','video/mp4'].find(type=>MediaRecorder.isTypeSupported(type))
}
export async function recordReveal(sky,download,status){
  const mimeType=videoType(),d=sky.data
  const c=square(1080),stream=c.canvas.captureStream(24)
  const chunks=[]
  let timer
  const original={angle:sky.angle,t:sky.t,mode:sky.mode}
  try{
    const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:4100000})
    const result=new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
      recorder.onstop=resolve;recorder.onerror=reject
    })
    recorder.start()
    const start=performance.now()
    sky.mode='film'
    timer=setInterval(()=>{
      if(recorder.state!=='recording')return
      const seconds=(performance.now()-start)/1000
      if(seconds>=12 || sky.data!==d || !document.querySelector('dialog[open]') || document.hidden){
        if(seconds<12)chunks.length=0
        recorder.stop();return
      }
      sky.t=seconds;sky.angle=seconds*.14;sky.draw()
      c.fillStyle='#0b0b0e';c.fillRect(0,0,1080,1080)
      c.drawImage(sky.canvas,90,62,900,900)
      c.textAlign='center';c.fillStyle='#ff7857';c.font='bold 32px Arial'
      c.fillText(d.repo,540,72,990)
      c.fillStyle='#fff';c.font='bold 43px Arial'
      c.fillText(seconds<2?'One project.':seconds<4?d.direct+' direct dependencies.':seconds<7?d.people.length+' sampled accounts.':'Nobody builds alone.',540,952)
      c.fillStyle='#bdbcc5';c.font='25px monospace'
      c.fillText('github.com/kishormorol/nobody-builds-alone',540,1024)
      status.textContent='Recording '+Math.floor(seconds)+' / 12 s · Keep this dialog open.'
    },42)
    await result
    if(performance.now()-start<11900||!chunks.length){status.textContent='Recording cancelled.';return}
    const url=URL.createObjectURL(new Blob(chunks,{type:mimeType}))
    download(url,mimeType.includes('mp4')?'mp4':'webm')
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    status.textContent='Video ready.'
  }finally{
    clearInterval(timer);stream.getTracks().forEach(track=>track.stop())
    if(d===sky.data){Object.assign(sky,original);sky.draw()}
  }
}
