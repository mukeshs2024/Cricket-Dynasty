import {live} from './data.mjs'
import {kit} from './kit.mjs'
const css=document.createElement('style')
css.textContent=`#five{position:relative;border:1px solid #37527c;border-radius:18px;overflow:hidden;margin-bottom:18px;background:linear-gradient(95deg,#0b1d3d 32%,#082043b8 74%,#010d23d1),url(/captain/stadium.jpg) center 66%/cover}
#five a{display:flex;align-items:center;justify-content:space-between;padding:19px 4% 25px;color:white;text-decoration:none;gap:10px}
#five strong{font:normal clamp(28px,4.6vw,58px)/1 sport;text-transform:uppercase;display:block;margin:6px 0}
#five small{font:bold 11px inter;color:#c0fc38;letter-spacing:1.4px}
#five span{font:14px inter;color:#d0e4ff}
#five b{background:#c0fc38;color:#081422;padding:13px 22px;border-radius:10px}
#five .kit{width:clamp(65px,11vw,132px);filter:drop-shadow(0 10px 7px #03091690);transform:rotate(-9deg)}
#five .kit+.kit{margin-left:-18px;transform:rotate(9deg)}
#five .strip{display:flex;align-items:center;animation:ent .45s ease}
@keyframes ent{from{opacity:0;transform:translateX(24px)}}
#five .ctrl{display:flex;align-items:center;position:absolute;bottom:0;right:3%;gap:1px}
#five .ctrl button{width:32px;height:30px;font-size:12px}
#five .ctrl i{display:block;height:4px;border-radius:3px;background:#627393}
#five .ctrl .current{background:#c0fc38}
@media(max-width:680px){#five a{padding:14px 12px 11px;display:block}#five .strip{position:absolute;right:4%;top:23%}#five b{display:inline-block;padding:8px 15px;font-size:13px;margin-top:10px}#five span{font-size:11px}#five small{font-size:10px}#five .kit{width:16vw}#five .ctrl{bottom:8px}#five strong{font-size:7vw}}
`
document.head.append(css)
let games=live(),active,idx=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(){
 if(!games.length){
 active.querySelector('a').href='/play?practice=1'
 active.querySelector('a').innerHTML='<div><small>CAPTAIN FIVE · PRACTICE</small><strong>Raid the <em>rivals</em></strong><span>Draft a rival batter and bowler.</span></div><b>Practice →</b>'
 return
 }
 const g=games[idx], [a,b]=g.sides
 active.querySelector('a').href='/play?game='+g.id
 active.querySelector('a').innerHTML=`<div><small>NEW · CAPTAIN FIVE</small><strong>${a.code} <em>v</em> ${b.code} · ${g.format}</strong><span>Pick your XI. Captain both innings.</span></div><div class="strip">${kit(a)+kit(b)}</div><b>Play 5 overs →</b>`
 active.querySelectorAll('i').forEach((i,j)=>i.classList.toggle('current',j===idx))
 active.querySelector('.ctrl button:last-child').textContent=paused?'▶':'Ⅱ'
}
function insert(){
 const hero=document.querySelector('main .hero')
 if(!hero||document.getElementById('five'))return
 active=document.createElement('section');active.id='five'
 active.innerHTML='<a></a><div class="ctrl">'+games.map(g=>'<button aria-label="Show '+g.format+'"><i></i></button>').join('')+'<button aria-label="Pause or resume fixtures"></button></div>'
 active.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i===games.length)paused=!paused;else{idx=i;paused=true}draw()})
 active.querySelector('.ctrl').hidden=games.length<2;if(games.length<2)active.querySelector('.ctrl').style.display='none';const links=document.createElement('div')
 links.style.cssText='display:flex;justify-content:space-between;margin:0 0 14px;font:bold 14px inter'
 links.innerHTML='<a style="color:#c0fc38" href="/play?rush='+((Math.imul(Math.floor((Date.now()+19800000)/86400000),2654435761)>>>0))+'">Daily Draft Rush →</a><a style="color:white" href="/play?feedback=1">Feedback</a>'
 document.getElementById('fiveLinks')?.remove();links.id='fiveLinks'
 hero.before(active,links);draw()
}
insert()
new MutationObserver(insert).observe(document.body,{subtree:true,childList:true})
setInterval(()=>{if(games.length>1&&!paused&&active?.isConnected&&!document.hidden&&!active.matches(':hover,:focus-within')){idx=(idx+1)%games.length;draw()}},6000)

function refresh(){
 const now=live()
 if(now.length!==games.length||now.some((g,i)=>g!==games[i])){
 games=now;idx=0;active?.remove();insert()
 }
}
setInterval(refresh,15000)
document.addEventListener('visibilitychange',refresh)


