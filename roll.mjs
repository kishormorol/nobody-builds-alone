const escapeRoll=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function movie(d,release=d.date){
  const title=escapeRoll(d.repo+' · '+release)
  const rows=[...d.people].sort((a,b)=>a.login.localeCompare(b.login)).map(p=>
    '<li><strong>@'+escapeRoll(p.login)+'</strong><span>'+p.via.map(i=>escapeRoll(d.groups[i].name)).join(' · ')+'</span></li>').join('')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} • Credits</title><style>
*{box-sizing:border-box}body{margin:0;background:#0b0b0e;color:#f7f5f0;font:clamp(14px,2.4vw,24px)/1.5 system-ui;text-align:center}
label{position:fixed;top:12px;right:14px;background:#28272d;color:#ffac89;padding:.55em .9em;border-radius:2em;cursor:pointer;font-size:14px;z-index:2}
input{position:fixed;top:14px;right:24px}input:focus-visible+label{outline:2px solid white}
main{height:100dvh;overflow:hidden;mask-image:linear-gradient(transparent,#000 13%,#000 87%,transparent)}
article{padding:36vh 6vw 60vh;margin:auto;max-width:980px;animation:roll ${Math.ceil(14+d.people.length*.92)}s 1s linear infinite}
h1{font:italic 2em Georgia;color:#ff7857;margin:.4em}h2{overflow-wrap:anywhere}p{color:#c2bfca;font-size:.83em}
ol{padding:0;margin:15vh 0}li{display:grid;grid-template-columns:1fr 1fr;gap:1em;padding:.34em 0;text-align:right;overflow-wrap:anywhere}span{color:#ffad95;text-align:left}
@keyframes roll{to{transform:translateY(-100%)}}
input:checked~main article{animation-play-state:paused}input:checked+label::after{content:'Play'}input:not(:checked)+label::after{content:'Pause'}
@media(prefers-reduced-motion:reduce){main{overflow:auto;mask-image:none}article{animation:none;padding:10vh 6vw}label,input{display:none}}
</style><input type="checkbox" id="pause" aria-label="Pause credits"><label for="pause"></label>
<main><article><h1>Nobody builds alone.</h1><h2>${title}</h2>
<p>${d.people.length} accounts in the histories of ${d.groups.length} upstream repositories<br>Sampled ${escapeRoll(d.date)} · Release authorship is unknown.</p>
<ol>${rows}</ol><h1>Thank you.</h1><p>${title}</p></article></main></html>`
}
