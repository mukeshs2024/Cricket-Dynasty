import * as rush from './rush-ui.mjs'
import {feedback} from './feedback.mjs'
import {games,live,practice} from './data.mjs'
import {kit} from './kit.mjs'
import lineups from './lineups.mjs'
import {assign,slot,pool,prime,best,cost,check,create,toss,begin,choose,replace,eligible,block,fields,lines,shots,play,verdict} from './engine.mjs'
prime(lineups)
const $=id=>document.getElementById(id),root=$('root'),dialog=document.querySelector('dialog')
const key='captain5.2'
const params=new URLSearchParams(location.search)
let training=params.has('practice'),index=games.findIndex(g=>g.id===params.get('game')),me=0,page='teams',ids=[],filter='All',m=null,pick=null,field='Ring',line='Length',saved
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
const game=()=>games[index],side=(i=me)=>game().sides[i],current=()=>m.innings.at(-1)
const btn=(a,label,cls='',disabled=false)=>`<button data-a="${a}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`
const tag=t=>`<small>${t}</small>`
const head=(k,h)=>`${tag(k)}<h1>${h}</h1>`
const row=(a,b)=>`<div class="row">${a}${b}</div>`
const over=n=>Math.floor(n/6)+'.'+n%6
const last=p=>p.name.split(' ').at(-1)
const modal=html=>{$('info').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
function notify(txt){$('note').textContent=txt;clearTimeout(notify.t);notify.t=setTimeout(()=>$('note').textContent='',3000)}
function save(){
 if(!m)return
 saved=JSON.parse(JSON.stringify(m))
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
}
const picks=()=>pool(game(),me).filter(p=>ids.includes(p.id))
const guests=()=>picks().filter(p=>p.rival)
function teams(){
 const list=live()
 if(list.length)training=false
 const g=training?practice():list.find(f=>f===game())||list[0]
 index=games.indexOf(g)
 const resume=saved&&saved.phase!=='done'&&games[saved.index]?.id===saved.fixture
 const intro=rush.entry()+`<div class="hero">${head('Solo  /  5 overs per side','Captain <em>Five.</em>')}<p>100 credits. Two rival picks.<br>Turn their best players against them.</p></div>
 ${resume?btn('resume','Resume your match · '+games[saved.index].sides[saved.me].name+' →','resume'):''}`
 if(!g)return intro+`<section class="panel">${head('Match centre','No active fixtures')}<p>Only scheduled playing windows appear here. The list refreshes automatically.</p>${btn('practice','Play a practice match →','go')}</section>`
 return intro+tag(training?'Practice only · simulated':"Scheduled playing window · IST")+
 `<div class="fixtureList">${list.length>1?list.map(f=>btn('game:'+games.indexOf(f),f.sides.map(t=>t.code).join(' v ')+' · '+f.format,f===g?'sel':'')).join(''):''}</div>
 <h2>${training?g.format+' practice':g.name}</h2><p>${g.venue} · ${training?'Choose your side':g.date+(g.format==='Test'?' start':'')}</p>
 <div class="teams">${g.sides.map((s,i)=>btn('side:'+i,`${kit(s)}<strong>${s.name}</strong><span>Captain ${s.code} →</span>`,'team')).join('')}</div>
 <p class="fine">${g.format==='BBL'?'Club':'Series'} squads · ${g.pitch} · Five-over simulation. Scheduled windows can differ from actual play.</p>`
}
function stats(p){return `<span class="skills">BAT <b>${p.bat}</b> &nbsp; BWL <b>${p.bowl||'–'}</b></span>`}
function person(p,t,sub=''){
 return `${kit(t)}<span class="person">${p.name}<small>${p.role}${sub?' · '+sub:''}</small></span>`
}
function roster(ps,t){
 return ps.map(p=>`<div class="player">${person(p,t,p.stat?Math.abs(p.stat)+(p.stat>0?' runs':' wkts'):'')}${stats(p)}</div>`).join('')
}
function scout(){
 const g=game(),opp=side(1-me)
 modal(head('Computer • no credit limit',opp.name)+`<p>Highest rated legal combination for ${g.pitch.toLowerCase()}. The model weighs the best six bats, best five bowling options and squad depth.</p>${roster(best(g,1-me,Infinity,guests()),opp)}<p>BAT and BWL are game ratings. Recruited players are excluded. Ratings are game estimates with selected performance bonuses.</p>`)
}
function draft(){
 const t=side(),ps=picks(),money=100-cost(ps),reason=check(ps)
 const rivals=guests()
 const players=pool(game(),me).filter(p=>filter==='Rivals'?p.rival:filter==='Picked'?ids.includes(p.id):!p.rival&&(filter==='All'||(filter==='Bowl'?'PS'.includes(p.type):filter==='AR'?'AT'.includes(p.type):p.role===filter)))
 return `${row(tag('Your XI / '+game().format),btn('scout','Scout '+side(1-me).code+' ↗','link'))}
 <h1>${t.name}</h1>
 <div class="budget">${row(`<strong>${ids.length} / 11</strong>`,`<strong>${money} credits left</strong>`)}
 <div class="meter">${Array.from({length:11},(_,i)=>`<i class="${i<ids.length?'on':''}"></i>`).join('')}</div>
 ${row('1+ keeper · 6+ batting · 5+ bowling',btn('clear','Clear','link'))}</div>
 <div class="raid">${row(tag('Rival draft · optional'),btn('filter:'+(filter==='Rivals'?'All':'Rivals'),filter==='Rivals'?'← Home squad':'Recruit →','link'))}
 <div class="actions">${['Batter','Bowler'].map(k=>{
 const r=rivals.find(p=>slot(p)===k)
 return r?btn('pick:'+r.id,last(r)+' ×','signed'):btn('filter:Rivals','+ '+k)
 }).join('')}</div><p>Take them out of the opposing XI. Auto XI keeps your rival picks and rebuilds the rest.</p></div>
 <div class="tabs small">${['All','Keeper','Batter','AR','Bowl','Picked'].map(x=>btn('filter:'+x,x,x===filter?'sel':'')).join('')}</div>
 <div class="list">${players.map(p=>{
  const on=ids.includes(p.id)
  return btn('pick:'+p.id,person(p,p.rival?side(1-me):t,p.rival?side(1-me).code:'')+stats(p)+`<b class="price">${p.cost} cr</b><i>${on?'✓':'+'}</i>`,'player '+(on?'picked':''),!on&&!p.rival&&(ids.length===11||p.cost>money))
 }).join('')||'<p>No selections here yet.</p>'}</div>
 <div class="dock">${btn('auto','Auto XI','alt')+btn('confirm',ids.length===11?(reason||'Lock XI & toss →'):'Choose '+(11-ids.length)+' more','go',!!reason)}</div>`
}
function matchHeader(){
 return `<div class="versus">${kit(side())}<div>${tag(game().format+' / '+game().venue)}<h2>${side().code} v ${side(1-me).code}</h2>${tag('You captain '+side().code)}</div>${kit(side(1-me))}</div>`
}
function coin(){
 const start=m.phase==='toss'
 return `${matchHeader()}<section class="panel center"><div class="coin">${start?'XI':m.coin[0]}</div>
 ${head(start?'Call the coin':m.coin+' / '+(m.won?'You won the toss':'They won the toss'),start?'The toss':m.won?'Your decision':side(1-me).code+' chose to '+(m.aiBats?'bat':'bowl'))}
 <p>${game().pitch} · ${game().spin<0?'Pace gets a boost':game().spin>0?'Spinners get a boost':game().format==='T20I'?'More boundary chances':'No bowling bonus'}</p>
 <div class="actions">${start?btn('call:Heads','Heads','go')+btn('call:Tails','Tails','alt'):m.won?btn('first:bat','Bat first','go')+btn('first:bowl','Bowl first','alt'):btn('first:auto','Start innings →','go')}</div></section>
 ${btn('squads','View both XIs','link')}`
}
const marker=(r,i)=>`<span class="ball ${r==='W'?'out':r>=4?'four':''}">${r??'·'}</span>`
function scorebar(s){
 const mine=s.side===me
 const start=Math.max(0,Math.floor((s.n-Number(['done','break'].includes(m.phase)))/6)*6)
 const target=s.target?Math.max(0,s.target-s.runs):null
 return `<section class="board">${row(tag('Innings '+m.innings.length+' / '+(mine?'You bat':'You bowl')),btn('card','Scorecard ↗','link'))}
 <div class="score">${kit(side(s.side))}<h1>${side(s.side).code} ${s.runs}/${s.w}</h1><b>${over(s.n)} / 5 ov</b></div>
 <div class="row"><div class="balls">${Array.from({length:6},(_,i)=>marker(s.log[start+i]?.r)).join('')}</div>${tag('Over '+(start/6+1))}</div>
 <p>${target===null?(30-s.n)+' balls left · '+game().pitch:side(s.side).code+' need '+target+' from '+(30-s.n)+' · Target '+s.target}</p></section>`
}
function batters(s){
 const opening=m.phase==='open'
 return `<h2>${opening?'Choose '+(s.used.length?'non-striker':'striker'):'Wicket! Send in a batter'}</h2>
 <p>${opening?'Pick two openers in order.':'Next shot covers '+block(s)+' ball'+(block(s)===1?'':'s')+'. '+(s.n%6?'The new batter takes strike.':'Strike changes for the new over.')}</p>
 ${opening&&s.used.length?btn('undo','↶ Change '+m.teams[me][s.used[0]].name,'link'):''}
 ${m.teams[me].map((p,i)=>s.used.includes(i)?'':btn('bat:'+i,person(p,side())+stats(p),'player')).join('')}`
}
const placements=[
 [[28,25],[54,24],[72,34],[34,45],[68,47],[26,62],[46,74],[68,65],[85,53]],
 [[20,33],[42,26],[68,28],[75,50],[25,50],[30,70],[49,80],[71,69],[87,38]],
 [[18,22],[50,9],[78,22],[91,51],[13,60],[32,86],[73,83],[30,42],[63,62]]]
function plan(s){
 const i=fields.indexOf(field)
 const repeated=s.log.length>=3&&s.log.slice(-3).every(e=>e.field===field&&e.line===line)
 return `${repeated?'<p class="read">They’ve read the plan. Change field or line to deny their +12 batting boost.</p>':''}<div class="plan"><svg aria-label="${field} field" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#0b5344" stroke="#79be90"/><circle cx="50" cy="50" r="29" fill="#116451" stroke="#b0efc1" stroke-dasharray="2 3"/><path fill="#eac997" d="M46 36h8v28h-8z"/><circle cx="50" cy="32" r="2.5" fill="#fff"/><circle cx="50" cy="65" r="2.5" fill="#fff"/>${placements[i].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#c0fc38" stroke="#063c34"/>`).join('')}</svg>
 <div>${tag('Field placement')}<div class="tabs small">${fields.map(f=>btn('field:'+f,f,field===f?'sel':'')).join('')}</div>
 <p>${['Hunt wickets. More boundary gaps.','Squeeze singles and force dots.','Guard the rope. Concede singles.'][i]}</p></div></div>
 ${tag('Bowling plan')}<div class="tabs">${lines.map(l=>btn('line:'+l,l,l===line?'sel':'')).join('')}</div>
 <p class="fine">${['More dot balls','Limit sixes, risk a driven four','Tempt a big hit, risk doubles'][lines.indexOf(line)]}</p>`
}
function bowlers(s){
 return `<h2>Over ${s.n/6+1} · Choose a bowler</h2><p>Max two overs each. No consecutive overs.</p>
 ${m.teams[me].map((p,i)=>!p.bowl?'':btn('bowler:'+i,person(p,side(),s.overs.at(-1)===i?'Last over':s.overs.filter(x=>x===i).length+'/2 ov')+'<b>BWL '+p.bowl+'</b>','player '+(pick===i?'picked':''),!eligible(s,i))).join('')}
 ${plan(s)}<div class="dock">${btn('deliver',pick===null?'Select a bowler':'Bowl first 3 balls →','go',pick===null)}</div>`
}
function atCrease(s){
 const mine=s.side===me,bat=m.teams[s.side],bowler=m.teams[1-s.side][s.bowler]
 return `<section class="panel">${s.bat.map((i,j)=>{
 const balls=s.log.filter(e=>e.striker===i)
 return row((j?'':'<em>◆ </em>')+bat[i].name,'<b>'+balls.reduce((n,e)=>n+(+e.r||0),0)+' ('+balls.length+')</b>')
 }).join('')}<hr>${row(bowler.name,tag(bowler.role+' · '+bowler.bowl))}</section>
 ${mine?`<p>${s.field} field · ${s.line} · ${game().pitch}</p>
 ${s.read?'<p class="read">'+s.read+'</p>':''}
 <h2>Play ${block(s)} ball${block(s)===1?'':'s'}</h2>
 <div class="shots">${shots.map((a,i)=>btn('shot:'+a,`<strong>${a}</strong><span>${['Low risk','Balanced','High risk'][i]}</span>`)).join('')}</div>`:
 plan(s)+'<div class="dock">'+btn('deliver','Bowl next '+block(s)+' balls →','go')+'</div>'}`
}
function report(){
 return m.innings.map(s=>`<h2>${side(s.side).name} · ${s.runs}/${s.w}</h2><p>${over(s.n)} overs</p>${s.used.map(i=>{
 const a=s.log.filter(e=>e.striker===i)
 return row(m.teams[s.side][i].name+(a.some(e=>e.r==='W')?'':' *'),a.reduce((n,e)=>n+(Number(e.r)||0),0)+' ('+a.length+')')
 }).join('')}<hr>${[...new Set(s.overs)].map(i=>{
 const a=s.log.filter(e=>e.bowler===i)
 return row(m.teams[1-s.side][i].name,over(a.length)+' ov · '+a.filter(e=>e.r==='W').length+'/'+a.reduce((n,e)=>n+(Number(e.r)||0),0))
 }).join('')}<hr>${s.overs.map((i,j)=>row('Over '+(j+1),'<div class="balls">'+s.log.slice(j*6,j*6+6).map(e=>marker(e.r)).join('')+'</div>')).join('')}`).join('')
}
function match(){
 if(!m.innings.length)return coin()
 const s=current(),last3=s.log.slice(s.n-(s.recent||0))
 if(m.phase==='done')return `${matchHeader()}<section class="panel center">${head('Full time',verdict(m))}<p>${m.innings.map(x=>side(x.side).code+' '+x.runs+'/'+x.w+' ('+over(x.n)+')').join(' · ')}</p><div class="actions">${btn('again','Rematch','go')+btn('redraft','Change XI','alt')}</div><div class="actions">${btn('reset','Fixtures','link')+btn('mix','Draft Rush','link')+btn('feedback','Rate match','link')}</div></section>${report()}`
 if(m.phase==='break')return scorebar(s)+`<section class="panel">${head('Innings break','Target '+(s.runs+1))}<p>${side(1-s.side).name} need ${s.runs+1} from 30 balls.</p>${btn('second',s.side===me?'Set the field →':'Pick openers →','go')}</section>`
 return scorebar(s)+(last3.length?`<div class="ticker" role="status">${last(m.teams[1-s.side][last3[0].bowler])} → ${last3.map(e=>last(m.teams[s.side][e.striker])+' '+(e.r==='W'?'OUT':e.r)).join(' · ')}</div>`:'')+
 (m.phase==='bowl'?bowlers(s):m.phase==='play'?atCrease(s):batters(s))
}
function draw(scroll=true){
 root.innerHTML=page==='rush'?rush.screen():page==='teams'?teams():page==='draft'?draft():match()
 if(scroll)scrollTo(0,0)
}
function proceed(){
 m=create(index,me,ids);page='match';pick=null;field='Ring';line='Length';save();draw()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el||el.disabled)return
 const [a,x]=el.dataset.a.split(':'),i=Number(x)
 let scroll=true,events
 switch(a){
 case 'feedback':return feedback(modal,page)
 case 'close':dialog.close();return
 case 'daily':case 'mix':case 'rushPick':case 'scan':case 'retry':
 page='rush';rush.act(a,i);break
 case 'sendRush':{
 const url=rush.challenge()
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>notify('Challenge link copied'),()=>modal('<p class="wrap">'+url+'</p>'))
 else modal('<p class="wrap">'+url+'</p>')
 return
 }
 case 'help':if(page==='rush')return modal(head('Quick play','Draft Rush')+'<p>Pick five players within the credit cap. BAT scores for batters, BWL for bowlers, and their rounded average for the all-rounder. Each switch between teams adds six points. Bowlers and all-rounders who suit the pitch get five extra.</p><p>Scout reveals one round. The daily draft changes at midnight IST. Challenge links carry your score and picks on offer. These are friendly, unranked challenges.</p>')
 return modal(head('Rules','Captain Five')+`<p>Pick 11 within 100 credits, including a keeper, six batting options and five bowling options. All-rounders count for both. The computer selects the highest rated valid XI without a budget limit.</p><p>All formats use 30 legal balls per side. No extras. A tie stands. Every batter can bat once. Each bowler can bowl two non-consecutive overs.</p><p>One shot choice lasts to the next three-ball boundary or wicket. Odd runs and over changes swap strike. Each half-over you can move the field and switch bowling plans. Decisions shift probabilities. Every ball is simulated independently.</p><p>BAT and BWL are game ratings with selected historical bonuses. These are simulated matches. New games replace the saved match on this device.</p>`)
 case 'practice':training=true;break
 case 'reset':training=false;page='teams';m=null;break
 case 'resume':m=JSON.parse(JSON.stringify(saved));index=m.index;me=m.me;ids=m.teams[me].map(p=>p.id);page='match';pick=null;field=current()?.field||'Ring';line=current()?.line||'Length';break
 case 'game':index=i;scroll=false;break
 case 'side':me=i;page='draft';ids=[];filter='All';break
 case 'scout':return scout()
 case 'filter':filter=x;scroll=false;break
 case 'clear':ids=[];filter='All';break
 case 'pick':{
 const p=pool(game(),me).find(p=>p.id===i)
 if(ids.includes(i))ids=ids.filter(id=>id!==i)
 else if(p.rival){
 const keep=guests().filter(q=>slot(q)!==slot(p)).concat(p)
 const trial=picks().filter(q=>!q.rival).concat(keep)
 if(trial.length>11||cost(trial)>100||trial.length===11&&check(trial)){
 return modal('<h2>Rebuild your XI?</h2><p>Bring in '+p.name+' and automatically rebalance your home picks within budget.</p>'+btn('rebuild:'+i,'Recruit & rebuild','go'))
 }
 ids=trial.map(q=>q.id)
 }else ids.push(i)
 scroll=false;break
 }
 case 'rebuild':case 'auto':{
 let keep=guests()
 if(a==='rebuild'){
 dialog.close()
 const p=pool(game(),me).find(p=>p.id===i)
 keep=keep.filter(q=>slot(q)!==slot(p)).concat(p)
 }
 try{ids=best(game(),me,100,keep).map(p=>p.id)}catch{return notify('Try a lower-cost rival combination')}
 filter='Picked';break
 }
 case 'redraft':page='draft';m=null;filter='Picked';break
 case 'confirm':case 'again':
 if(saved&&saved.phase!=='done')return modal('<h2>Replace saved match?</h2><p>Your current match will be replaced.</p>'+btn('replace','Start new match','go'))
 return proceed()
 case 'replace':dialog.close();return proceed()
 case 'squads':return modal([me,1-me].map(j=>'<h2>'+side(j).name+'</h2>'+roster(m.teams[j],side(j))).join(''))
 case 'card':return modal(report())
 case 'call':toss(m,x);break
 case 'first':case 'second':begin(m,x==='bat');pick=null;break
 case 'undo':current().used=[];current().bat=[];break
 case 'bat':m.phase==='next'?replace(m,i):choose(m,i);break
 case 'bowler':pick=i;draw(false);root.querySelector('.plan')?.scrollIntoView({block:'center'});return
 case 'field':field=x;scroll=false;break
 case 'line':line=x;scroll=false;break
 case 'deliver':
 if(m.phase==='bowl'){assign(m,pick,field,line);pick=null}
 events=play(m,null,field,line);break
 case 'shot':events=play(m,x);break
 default:return
 }
 if(events)current().recent=events.length
 if(page==='match')save()
 draw(scroll)
})
const seed=params.get('rush'),beat=Number(params.get('beat'))
if(seed!==null&&/^\d{1,10}$/.test(seed)&&+seed<=4294967295){
 page='rush';rush.start(+seed,Number.isInteger(beat)&&beat>0&&beat<=600?beat:0)
}
if(params.has('feedback'))feedback(modal,page)
draw()

function refresh(){if(page==='teams'&&!dialog.open)draw(false)}
setInterval(refresh,30000)
document.addEventListener('visibilitychange',refresh)



