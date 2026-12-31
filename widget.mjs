import {project} from './graph.mjs'
// A self-contained SVG. The animation does not need scripts or external images.
export function widget(data,newCount) {
  const delta=Number.isSafeInteger(newCount)&&newCount>=0?
    '<text x="160" y="134" fill="#ff997c" font-size="13">'+newCount+' newly observed account'+(newCount===1?'':'s')+' since the previous sample</text>':''
  const repo=project(data.repo),count=data.people.length
  const colors=['#ff7857','#d6ac97','#a99fef','#ffe0b7']
  const dots=data.people.slice(0,90).map(({id},i)=>{
    const a=i*2.39996,r=5+Math.sqrt(i)*5.7
    return '<circle cx="'+(r*Math.cos(a)).toFixed(1)+'" cy="'+(r*Math.sin(a)).toFixed(1)+'" r="'+(i%5===0?3:1.5)+'" fill="'+colors[id%4]+'"/>'
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="150" viewBox="0 0 540 150" role="img" aria-labelledby="title">
<title id="title">${repo} · ${count} sampled contributor accounts</title>
<rect width="540" height="150" rx="18" fill="#101014"/>
<style>@keyframes orbit{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:no-preference){.points{animation:orbit 70s linear infinite}}</style>
<g transform="translate(76 75)"><ellipse rx="72" ry="26" stroke="#874839" fill="none" transform="rotate(-32)"/><g class="points">${dots}</g></g>
<g font-family="Arial,sans-serif" fill="#f7f5f0"><text x="160" y="45" font-size="24" font-weight="bold">Nobody builds <tspan fill="#ff7857" font-style="italic" font-family="Georgia,serif">alone.</tspan></text>
<text x="160" y="80" font-size="16">${count} accounts sampled across ${data.groups.length} upstream repos</text>
<text x="160" y="111" fill="#c0bec6" font-size="13">${repo.length>47?repo.slice(0,44)+'…':repo} ↗</text>${delta}</g></svg>`
}
