import {kit} from './kit.mjs'
import {deal,total,allowed,select,jobs,dayKey} from './rush.mjs'
const button=(action,label,cls='alt',disabled=false)=>`<button class="${cls}" data-a="${action}" ${disabled?'disabled':''}>${label}</button>`
const randomSeed=()=>Math.floor(Math.random()*4294967296)
const daily=()=>Math.imul(dayKey(),2654435761)>>>0
let d,opponent=0
let record={}
try{record=JSON.parse(localStorage.getItem('rush1'))||{}}catch{}
export function start(seed=daily(),score=0){
 d=deal(seed);opponent=score
}
export function entry(){
 const best=record.day===dayKey()?record.best:0
 return `<section class="rushEntry"><small>QUICK PLAY &nbsp; / &nbsp; 5 PICKS &nbsp; / &nbsp; NO TOSS</small>
 <h2>Draft <em>Rush</em></h2><p>Three names per round. One scout. Can you beat ${best?'your '+best+' points':'today’s target'}?</p>
 <div class="actions">${button('daily',best?'Retry daily':'Daily draft →','go')+button('mix','Shuffle squads')}</div></section>`
}
function recap(rows,offset=0){
 return rows.map(({p,link,value},i)=>`<div class="rr">${kit(p.t)}<span>${p.name}<small>${jobs[i+offset]} · ${p.skill} skill${p.pitch?' +5 pitch':''}${link?' +6 link':''}</small></span><b>${value}</b></div>`).join('')
}
export function screen(){
 const {picks,rounds,seed,cap,spin,scan,target}=d
 const {rows,spent,points}=total(picks)
 const n=picks.length,goal=opponent||target
 const title=opponent?'Friend challenge':seed===daily()?'Daily draft':'Shuffle'
 const banner=`<section class="rushEntry"><div class="row"><small>${title} / ${d.g.sides.map(t=>t.code).join(' + ')}</small>${button('reset','Exit','link')}</div>
 <div class="row"><h1>${points} <em>pts</em></h1><div>${opponent?'Rival':'Target'} <b>${goal}</b><br>${cap-spent} cr left</div></div>
 <div class="relay">${jobs.map((j,i)=>`<div class="${i===n?'here':''}">${picks[i]?kit(picks[i].t):'0'+(i+1)}<span>${rows[i]?'+'+rows[i].value:['Open','Bowl','Bat','AR','Death'][i]}</span></div>`).join('')}</div></section>`
 if(n===5){
 const gap=d.best.points-points
 const swap=rows.findIndex(({p},i)=>p!==d.best.path[i])
 const result=opponent&&points===goal?'Level scores':points>=goal?(gap?'Target beaten':'Perfect draft'):(goal-points)+' points short'
 return banner+`<section class="panel"><small>${cap-spent} unused credits · ${record.wins||0} target wins on this device</small><h2>${result}</h2>
 <p>${gap?'Best possible score was '+d.best.points+'. Try '+d.best.path[swap].name+' at '+jobs[swap].toLowerCase()+' in the best combination.':'You found a top combination within the cap.'}</p>
 ${button('sendRush','Challenge a friend →','go')}
 <div class="actions">${button('retry','Same picks')+button('mix','Fresh draft')}</div>
 ${button('feedback','Rate this draft','link')}
 ${recap(rows)}<details><summary>Optimal team · ${d.best.spent} cr</summary>${recap(d.best.rows)}</details></section>`
 }
 const previous=rows.at(-1)
 return banner+`<div class="row"><h2>${jobs[n]}</h2>${button('scan',scan===n?'Revealed':scan<0?'Scout once':'Scout used','alt',scan>=0)}</div>
 <p class="fine">Switch teams between picks for +6. ${spin?'Spin':'Pace'} gets +5. ${n===3?'All-rounders score the average of BAT and BWL.':n===1||n===4?'Bowling rating counts.':'Batting rating counts.'}</p>
 ${rounds[n].map((p,i)=>{
 const link=previous&&previous.p.t!==p.t?6:0
 return button('rushPick:'+i,`${kit(p.t)}<span>${p.name}<small>${p.t.code} · ${p.role} ${link?' +6':''} ${p.pitch?' +5':''}</small></span><b>${scan===n?p.skill+p.pitch+link+' pts<br>':''}${p.cost} cr</b>`,'rr',!allowed(d,p))
 }).join('')}
 <p class="fine">${rounds[n].some(p=>!allowed(d,p))?'Dimmed picks leave too few credits to finish.':'Ratings stay hidden until you pick or scout.'}</p>
 ${previous?`<div class="panel"><small>Last pick · +${previous.value} pts</small>${recap([previous],n-1)}</div>`:''}
 ${button('feedback','Feedback','link')}`
}
export function act(a,i){
 if(a==='daily')start()
 else if(a==='mix')start(randomSeed())
 else if(a==='retry')start(d.seed,opponent)
 else if(a==='scan'&&d.scan<0)d.scan=d.picks.length
 else if(a==='rushPick'&&select(d,i)&&d.picks.length===5){
 const score=total(d.picks).points
 if(score>=d.target)record.wins=(record.wins||0)+1
 if(d.seed===daily()){
 record.best=Math.max(record.day===dayKey()?record.best||0:0,score)
 record.day=dayKey()
 }
 try{localStorage.setItem('rush1',JSON.stringify(record))}catch{}
 }
}
export function challenge(){
 return location.origin+'/play?rush='+d.seed+'&beat='+total(d.picks).points
}
