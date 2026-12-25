import {calendar,playable,featured,bigbash,matchDayBoards,endDay} from './calendar.mjs'
import {dayNumber,rules,score,review,valid,reason,swaps,breakdown,invite,readInvite} from './game.mjs'
const $=id=>document.getElementById(id)
const main=$('main')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(action,txt,cls='',off=false)=>`<button class="${cls}" data-do="${action}" ${off?'disabled':''}>${txt}</button>`
const link=(url,txt)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${txt} ↗</a>`
const fmt=(t,opts={day:'numeric',month:'short'})=>new Date(t).toLocaleString('en-IN',{...opts,timeZone:'Asia/Kolkata'})
const clock=t=>fmt(t,{hour:'numeric',minute:'2-digit',hour12:true})
const when=b=>fmt(b.start)+(b.unknownTime?' · Time TBC':' · '+clock(b.start)+' IST')
const day=b=>dayNumber(Date.parse(b.start))
const badge=(c,label)=>`<svg class="shirt" aria-hidden="true" viewBox="0 0 60 56"><path fill="${c}" d="M20 3q10 10 20 0l11 4 8 14-10 6-3-4v29H14V23l-3 4-10-6L9 7z"/><path fill="#030f2540" d="M14 29l32-15v9L14 38zm0 13 32-15v4L14 46zM1 21l9-4 3 6-2 4zm58 0-9-4-3 6 2 4z"/><path stroke="#061321" fill="none" stroke-width="3" d="M20 4q10 15 20 0"/><text x="30" y="34" font-size="10" text-anchor="middle" font-weight="bold" fill="#061422">${esc(label)}</text></svg>`
let today=dayNumber(),screen='home',filter='All',past=false,g,team,rival,returned,cut=null,role='All',historyLog=[]
try{historyLog=JSON.parse(localStorage.getItem('cd5.log')||'[]');if(!Array.isArray(historyLog))historyLog=[]}catch{}
const find=id=>playable.find(b=>b.id===id)
const notice=msg=>{$('toast').textContent=msg;clearTimeout(notice.timer);notice.timer=setTimeout(()=>$('toast').textContent='',3600)}
function modal(content){$('details').innerHTML=content;$('modal').showModal()}
function top(){window.scrollTo(0,0)}
function tab(name){screen=name;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.do===name))}
const source=b=>[b.source,...b.refs||[]].filter(Boolean).map((s,i)=>link(s,i?'Squads '+i:'Source')).join(' &nbsp; ')
const squadLabel=b=>b.note.startsWith('Australia XI')?'AUS XI + NZ squad':b.note.split(' • ')[0]
const matchTime=b=>fmt(b.start,{weekday:'short',day:'numeric',month:'short'})+' · '+(b.unknownTime?'Time TBC':clock(b.start)+' IST')
function card(b){
 return `<article class="card"><div class="row"><small>${esc(b.label)}</small><span>${day(b)===today?'Today':fmt(b.start)}</span></div>
 ${b.teams.map((name,i)=>`<div class="side">${badge(b.colors[i],b.codes[i])}${esc(name)}</div>`).join('')}
 <p class="kickoff">${b.unknownTime?'Time TBC':clock(b.start)+' IST'} · ${esc(b.venue)}</p>
 <p>${esc(squadLabel(b))} · ${b.players.length} players</p>
 <div class="row">${btn('squads:'+b.id,'View squads','secondary')+btn('open:'+b.id,'Build XI →','plain')}</div></article>`
}
const roleNames={BAT:'Batter',WK:'Keeper',PACE:'Pace',SPIN:'Spin','AR-P':'Pace all-rounder','AR-S':'Spin all-rounder'}
function matchDetails(b){
 const lists=b.teams.map((name,i)=>{
  const players=b.players.filter(p=>p.team===i)
  return `<section><div class="side">${badge(b.colors[i],b.codes[i])}${esc(name)} <small>${players.length}</small></div>
  <ul>${players.map(p=>`<li>${esc(p.name)}<span>${esc(roleNames[p.role]||p.role)}</span></li>`).join('')}</ul></section>`
 })
 modal(`<div class="sheet"><small>${esc(b.label)} · ${esc(b.venue)}</small>
 <h2>${matchTime(b)}</h2><p>${esc(b.note)} · ${source(b)}</p>
 <div class="sides">${lists.join('')}</div>
 <div class="actions">${btn('three:'+b.id,'Play 3 swaps','outline')+btn('open:'+b.id,'Build XI →','primary')}</div></div>`)
 $('modal').scrollTop=0
}
function home(){
 g=null;tab('home');today=dayNumber();const b=featured(today)
 const next=matchDayBoards(today)
 const games=next.length?next.slice(0,3):playable.slice(-3)
 main.innerHTML=`<section class="hero"><div class="eyebrow"><i></i> DAILY XI &nbsp; / &nbsp; ${esc(b.codes.join(' v '))}</div>
 <h1>THREE SWAPS.<br><em>BEAT THE XI.</em></h1>
 <p><strong>${esc(b.teams.join(' v '))}</strong><br>${matchTime(b)} · ${esc(b.venue)}</p>
 <div class="actions">${btn('three:'+b.id,'Play daily XI &nbsp; →','primary')+btn('friend:'+b.id,'Challenge a friend','outline')}</div></section>
 <div class="row section"><h2>${next.length?'Match room':'Past squads'}</h2>${btn('calendar','All fixtures →','plain')}</div>
 <div class="cards">${games.map(card).join('')}</div>`
}
function calendarView(){
 tab('calendar')
 const events=(past?[find('final23'),...calendar]:calendar).filter(b=>(past||endDay(b)>=today)&&(filter==='All'||(filter==='BBL'?b.id.startsWith('bbl'):b.format===filter)))
 main.innerHTML=`<div class="row section"><h2>Match calendar</h2>${btn('past',past?'Upcoming only':'Include past','plain')}</div>
 <p>All times in IST. Season and series squads may include players who miss the match. ${link(bigbash,'Official BBL fixtures')}</p>
 <div class="filters">${['All','BBL','T20I','ODI','Test'].map(x=>btn('filter:'+x,x,filter===x?'active':'')).join('')}</div>
 ${events.map((b,i)=>`${!i||day(events[i-1])!==day(b)?'<h3>'+fmt(b.start,{weekday:'short',day:'numeric',month:'short',year:'numeric'})+'</h3>':''}
 <div class="match"><div><small>${esc(b.label)} · ${b.unknownTime?'Time TBC':clock(b.start)+' IST'} · ${esc(b.venue)}</small><b>${b.teams.map(esc).join(' v ')}</b>
 <span>${esc(b.note||'Squads pending')} · ${source(b)}</span></div>${b.players.length?`<div class="actions">${btn('squads:'+b.id,'View squads','plain')+btn('open:'+b.id,'Build XI','outline')+btn('three:'+b.id,'3 swaps →','primary')}</div>`:''}</div>`).join('')||'<p>No upcoming fixtures in this filter. Include past matches to replay.</p>'}`
}
function start(game,host=null,reply=null){
 g=game;rival=host;returned=reply;role='All';cut=null
 team=reply||{ids:g.mode==='three'?[...g.base]:[],c:null}
 if(reply)result(false)
 else draft()
 top()
}
function draft(){
 tab('draft')
 const b=g.board,ids=team.ids,limited=g.mode==='three',n=swaps(g,ids)
 const picks=ids.map(id=>b.players.find(p=>p.id===id))
 const sc=score(g,team)
 const message=reason(b,ids)||(!ids.includes(team.c)?'Name your captain with C':'Ready to lock')
 function player(p,inXI){
  const blocked=limited&&n>=3&&!g.base.includes(p.id)
  return `<div class="player ${cut===p.id?'out':''}">
  <button data-do="${inXI?'drop':'add'}:${p.id}" ${!inXI&&blocked?'disabled':''}>
  ${badge(b.colors[p.team],b.codes[p.team])}<span>${esc(p.name)}<small>${esc(p.role)} · ${esc(b.codes[p.team])}</small></span>
  <strong>${inXI?cut===p.id?'Undo':limited?'⇄':'−':'+'}</strong></button>
  ${inXI?btn('cap:'+p.id,'C','cap '+(team.c===p.id?'active':'')).replace('<button ', '<button aria-label="Make '+esc(p.name)+' captain" aria-pressed="'+(team.c===p.id)+'" '):''}</div>`
 }
 const incoming=b.players.filter(p=>!ids.includes(p.id)&&(role==='All'||p.role.startsWith(role)))
 main.innerHTML=`<div class="row section"><h2>${b.codes.map(esc).join(' v ')}</h2>${btn('reset','Reset XI','plain')}</div>
 <p>${esc(b.teams.join(" v "))} · ${when(b)} · ${esc(b.venue)}<br>${esc(b.note)} · ${source(b)}</p>
 <section class="brief"><small>${rival?'BLIND DUEL':limited?'THREE SWAPS':'OPEN DRAFT'} / ${g.title+' • game scenario'}</small>
 <h3>${esc(g.question)}</h3>
 <div>${'Give the right player the C for 20 points. Each role target is worth up to 20.'}</div>
 <div class="goals">${sc.rows.slice(0,4).map(r=>`<span class="${r.n>=r.need?'met':''}">${r.label} <b>${r.n}/${r.need}</b></span>`).join('')}</div>
 </section>
 <p>${limited?'Tap a player in your XI, then a replacement.':'Tap + to add a player.'} Max 7 per side · 1+ keeper · 3+ batters including keepers · 3+ specialist bowlers. AR counts separately.</p>
 <div class="draft"><section id="picked"><h3>Your XI <em>${ids.length}/11</em></h3>
 ${picks.map(p=>player(p,true)).join('')||'<p>Your XI starts empty. Choose from the squad below.</p>'}</section>
 <section id="pool"><h3>${cut==null?'Available players':'Replace '+esc(picks.find(p=>p.id===cut)?.name)}</h3>
 <div class="filters">${['All','WK','BAT','AR','PACE','SPIN'].map(x=>btn('role:'+x,x,role===x?'active':'')).join('')}</div>
 ${incoming.map(p=>player(p,false)).join('')||'<p>No players in this role.</p>'}</section></div>
 <div class="lock"><div><small>${limited?n+'/3 swaps':ids.length+'/11 picked'} · ${rival?'Friend XI':'House XI'}</small><b>${message}</b></div>${btn('lock','Lock XI →','primary',!valid(g,team))}</div>`
}
function result(save=true){
 tab('result')
 const opponent=rival||g.house,b=g.board
 const {a,b:other,rows}=breakdown(g,team,opponent)
 const delta=a-other,verdict=delta===0?'Level scores':(delta>0?'You lead by ':'Behind by ')+Math.abs(delta)
 const rivalName=rival?'Friend':'House'
 const tip=review(g,team)
 const diff=rows.find(r=>r.delta!==0)
 const lineup=t=>t.ids.map(id=>esc(b.players.find(p=>p.id===id).name)+(id===t.c?' (C)':'')).join(', ')
 if(save){
   historyLog.unshift({match:b.codes.join(' v '),when:Date.now(),a,other,rivalName})
   historyLog=historyLog.slice(0,50)
   try{localStorage.setItem('cd5.log',JSON.stringify(historyLog))}catch{}
 }
 main.innerHTML=`<section class="summary"><small>${b.codes.map(esc).join(' v ')} • SELECTION REPORT</small>
 <h2>${verdict}</h2><h1>${a} <em>–</em> ${other}</h1>
 <b>You &nbsp; / &nbsp; ${rivalName}</b>
 <p>${diff?'Biggest difference · '+esc(diff.label)+' ('+(diff.delta>0?'+':'')+diff.delta+' for you)':'Every contribution cancelled out.'}</p>
 <div class="actions">${btn('share',rival?'Send result back ↗':'Challenge a friend ↗','primary')+btn('retry','Edit XI','outline')+btn('pass','Pass device','outline')}</div></section>
 <section class="brief">${'Captain answer · <b>'+esc(g.answer)+'</b> · '+esc(g.question)}
 <p>${source(b)}</p>
 <div class="tip"><small>One change</small><br>${tip?esc(tip.change)+' for <b>+'+tip.gain+' points</b>.':'No single legal swap or captain change improves your score.'}</div>
 <table><thead><tr><th>Target</th><th>You</th><th>${rivalName}</th><th>Gap</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.label)}</td><td>${r.you}</td><td>${r.rival}</td><td class="${r.delta>0?'met':''}">${r.delta>0?'+':''}${r.delta}</td></tr>`).join('')}</tbody></table>
 <details><summary>Compare both XIs</summary><p>You · ${lineup(team)}</p><p>${rivalName} · ${lineup(opponent)}</p></details></section>`
 top()
}
function share(){
 const hash=invite(g,team,rival||undefined)
 const url=location.origin+'/'+hash
 modal(`<h2>${rival?'Share the result':'Your friend is up'}</h2><p>${rival?'Send this link back to show both XIs.':'Your picks stay hidden in the game until your friend locks their XI.'} Casual play. Links contain picks and can be inspected.</p><input aria-label="Challenge link" readonly id="url" value="${esc(url)}">${btn('copy','Copy link','primary')}`)
}
function record(){
 tab('record')
 main.innerHTML=`<h2 class="section">My record</h2><p>Last 50 locks on this device, including retries.</p>
 ${historyLog.map(r=>`<div class="match"><div><small>${fmt(r.when)} · vs ${esc(r.rivalName)}</small><b>${esc(r.match)}</b></div><strong>${esc(r.a)} – ${esc(r.other)}</strong></div>`).join('')||'<p>Lock your first XI to see your results.</p>'}${btn('home','Back to play →','primary')}`
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-do]');if(!button)return
 const [action,param]=button.dataset.do.split(':'),id=Number(param)
 if(['home','calendar','record','open','three','friend','pass'].includes(action)){
   history.replaceState(null,'',location.pathname);top()
 }
 switch(action){
 case 'home':home();return
 case 'calendar':history.replaceState(null,'',location.pathname+'#fixtures');today=dayNumber();calendarView();return
 case 'record':record();return
 case 'filter':filter=param;calendarView();return
 case 'past':past=!past;calendarView();return
 case 'feedback':modal(`<h2>Give feedback</h2><p>What did you enjoy? Which rule or pick felt unfair? Feedback opens a public GitHub issue and requires a GitHub account. Leave private details out.</p>${link('https://github.com/mukeshs2024/Cricket-Dynasty/issues/new?title=V5%20feedback&body='+encodeURIComponent('Mode or fixture — '+(g?.board.codes.join(' v ')||screen)+'\nWhat worked — \nWhat I would change — '),'Write feedback')}`);return
 case 'help':modal('<h2>How to play</h2><p>Everyone gets the same daily XI until midnight in India. Swap up to three names or build from scratch in Fixtures. Tap C to name a captain.</p><p>Each role earns 20 × filled slots / target, rounded and capped at 20. Your captain clue adds 20. WK means keeper. AR means all-rounder. Pace and spin targets count specialist bowlers only. Roles and pitch scenarios are game choices.</p><p>Lock your XI to compare with the house, then send a blind challenge to a friend.</p>');return
 case 'squads':matchDetails(find(param));return
 case 'friend':case 'three':case 'open':
   if($('modal').open)$('modal').close()
   try{start(rules(find(param),dayNumber(),action==='open'?'open':'three'))}catch{notice('A complete lineup is unavailable. Try another fixture.');return}
   if(action==='friend')notice('Lock your XI first, then copy the challenge link.')
   return
 case 'share':share();return
 case 'copy':
   $('url').select()
   try{await navigator.clipboard.writeText($('url').value);button.textContent='Copied ✓'}catch{button.textContent='Select and copy above'}return
 case 'pass':start(g,team);return
 case 'retry':cut=null;draft();top();return
 case 'reset':start(g,rival);return
 case 'lock':if(valid(g,team))result();return
 case 'role':role=param;draft();return
 case 'cap':team.c=id;cut=null;draft();return
 case 'drop':
   if(g.mode==='three'){
    cut=cut===id?null:id;role='All';draft()
    if(cut!==null&&innerWidth<=650)$('pool').scrollIntoView({block:'start'})
   }else{team.ids=team.ids.filter(x=>x!==id);if(team.c===id)team.c=null;draft()}
   return
 case 'add':
   if(g.mode==='open'){
    if(team.ids.length===11){notice('Remove a player first');return}
    team.ids.push(id)
   }else{
    if(cut===null){notice('Choose who to replace in your XI first');$('picked').scrollIntoView();return}
    team.ids[team.ids.indexOf(cut)]=id
    if(cut===team.c)team.c=null
    cut=null
   }
   draft()
   if(innerWidth<=650&&(g.mode==='three'||team.ids.length===11))$('picked').scrollIntoView()
 }
})
function checkDay(){
 if(today!==dayNumber()&&(screen==='home'||screen==='calendar')){
  today=dayNumber();screen==='home'?home():calendarView()
 }
}
function boot(){
 const hash=location.hash
 if(hash==='#fixtures')calendarView()
 else if(hash.startsWith('#xi=')){
   try{
    const duel=readInvite(hash,playable)
    start(duel.g,duel.host,duel.reply)
   }catch{home();notice('Link invalid or squad changed. Ask for a new challenge.')}
 }else home()
}
boot()
window.addEventListener('hashchange',boot)
function midnight(){
 const now=Date.now()
 setTimeout(()=>{checkDay();midnight()},(dayNumber(now)+1)*86400000-19800000-now+100)
}
midnight()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkDay()})
