import {games} from './data.mjs'
export const cost=ps=>ps.reduce((a,p)=>a+p.cost,0)
export const slot=p=>p.type==='B'?'Batter':'PS'.includes(p.type)?'Bowler':null
export const pool=(g,i)=>g.sides[i].players.concat(g.sides[1-i].players.filter(slot).map(p=>({...p,id:p.id+100,rival:true})))
export function check(ps,budget=100){
 if(ps.length!==11||new Set(ps.map(p=>p.id)).size!==11)return 'Pick 11 different players'
 const guests=ps.filter(p=>p.rival)
 if(guests.some(p=>!slot(p))||new Set(guests.map(slot)).size!==guests.length)return 'Only one rival batter and one bowler'
 if(cost(ps)>budget)return 'Over budget by '+(cost(ps)-budget)
 if(!ps.some(p=>p.type==='W'))return 'Include a keeper'
 if(ps.filter(p=>p.bowl).length<5)return 'Need 5 bowling options'
 if(ps.filter(p=>!'PS'.includes(p.type)).length<6)return 'Need 6 batting options'
 return ''
}
const bowling=(p,g)=>p.bowl?p.bowl+(p.spin?g.spin:-g.spin):0
export function strength(ps,g){
 const batting=ps.map(p=>p.bat).sort((a,b)=>b-a)
 const attack=ps.map(p=>bowling(p,g)).sort((a,b)=>b-a)
 const sum=(xs,n)=>xs.slice(0,n).reduce((a,b)=>a+b,0)
 return (sum(batting,6)+sum(attack,5)+.12*sum(batting,11)+.08*sum(attack,11))/13.2
}
const cache=new Map()
const cacheKey=(g,i,budget,guests=[])=>[g.format,g.spin,g.sides[i].code,g.sides[i].players.length,budget,guests.length?g.id:'',...guests.map(p=>p.id)].join(':')
export function best(g,side,budget=Infinity,guests=[]){
 const key=cacheKey(g,side,budget,guests)
 if(cache.has(key))return cache.get(key)
 const pool=g.sides[side].players.filter(p=>budget!==Infinity||!guests.some(r=>r.id===100+p.id))
 let top=-1,xi
 const picks=budget===Infinity?[]:[...guests]
 // Rank once per draft. Bit masks let mobile devices evaluate XI combinations
 // without allocating and sorting two new arrays for every candidate.
 const all=pool.concat(picks)
 const rank=skill=>all.map((p,i)=>({bit:1<<i,v:skill(p)})).sort((a,b)=>b.v-a.v)
 const bats=rank(p=>p.bat),arms=rank(p=>bowling(p,g))
 function score(order,n,mask){
  let total=0
  for(const item of order)if(mask&item.bit){
   total+=item.v
   if(!--n)break
  }
  return total
 }
 const flags=all.map(p=>[+(p.type==='W'),+!!p.bowl,+!('PS'.includes(p.type)),12*p.bat+8*bowling(p,g)])
 function visit(start,spent,mask,wk,armsCount,batsCount,depth){
   const need=11-picks.length
   if(spent+7*need>budget)return
   if(!need){
     if(!wk||armsCount<5||batsCount<6)return
     const v=100*(score(bats,6,mask)+score(arms,5,mask))+depth
     if(v>top){top=v;xi=[...picks]}
     return
   }
   for(let i=start;i<=pool.length-need;i++){
    const f=flags[i]
    picks.push(pool[i]);visit(i+1,spent+pool[i].cost,mask|1<<i,wk+f[0],armsCount+f[1],batsCount+f[2],depth+f[3]);picks.pop()
   }
 }
 const sum=k=>flags.slice(pool.length).reduce((n,f)=>n+f[k],0)
 visit(0,cost(picks),((1<<picks.length)-1)<<pool.length,sum(0),sum(1),sum(2),sum(3))
 if(!xi)throw Error('No eligible XI')
 xi.sort((a,b)=>b.bat-a.bat)
 cache.set(key,xi)
 return xi
}
export function prime(lineups){
 lineups.forEach((sides,j)=>sides.forEach((pair,i)=>pair.forEach((ids,b)=>{
  const g=games[j]
  cache.set(cacheKey(g,i,b?100:Infinity),ids.map(n=>g.sides[i].players[n]))
 })))
}
export function create(index,me,ids){
 const g=games[index],options=pool(g,me),xi=ids.map(i=>options.find(p=>p.id===i))
 if(xi.some(p=>!p)||check(xi))throw Error('Invalid XI')
 const teams=[]
 teams[me]=xi;teams[1-me]=best(g,1-me,Infinity,xi.filter(p=>p.rival))
 return {fixture:g.id,index,me,teams,innings:[],phase:'toss'}
}
export function toss(m,call,rng=Math.random){
 if(m.phase!=='toss')throw Error('Toss already taken')
 m.coin=rng()<.5?'Heads':'Tails';m.won=m.coin===call
 m.phase='choice'
 if(!m.won)m.aiBats=rng()<.5
}
export function begin(m,bat){
 if(m.phase!=='choice'&&m.phase!=='break')throw Error('Wrong phase')
 const first=m.innings[0]
 const side=first?1-first.side:(!m.won? (m.aiBats?1-m.me:m.me):bat?m.me:1-m.me)
 const s={side,runs:0,w:0,n:0,bat:[],used:[],log:[],overs:[],bowler:null,field:'Ring',line:'Length',target:first?first.runs+1:null}
 m.innings.push(s)
 if(side===m.me)m.phase='open'
 else{enter(s,0);enter(s,1);m.phase='bowl'}
}
function enter(s,i){s.used.push(i);s.bat.push(i)}
export function choose(m,i){
 const s=m.innings.at(-1)
 if(!['open','next'].includes(m.phase)||!Number.isInteger(i)||i<0||i>10||s.used.includes(i))throw Error('Invalid batter')
 enter(s,i)
 if(s.bat.length===2)ready(m)
}
export const eligible=(s,i)=>s.overs.at(-1)!==i&&s.overs.filter(x=>x===i).length<2
export const block=s=>3-s.n%3
export const fields=['Attack','Ring','Deep']
export const lines=['Length','Yorker','Change-up']
export const shots=['Rotate','Find gap','Big hit']
export function assign(m,i,field,line){
 const s=m.innings.at(-1)
 if(m.phase!=='bowl'||!m.teams[1-s.side][i]?.bowl||!eligible(s,i)||!fields.includes(field)||!lines.includes(line))throw Error('Illegal bowling change')
 s.bowler=i;s.overs.push(i);s.field=field;s.line=line;m.phase='play'
}
function ready(m){
 const s=m.innings.at(-1)
 if(s.side!==m.me){m.phase=s.n%6?'play':'bowl';return}
 if(s.n%6===0){
  const g=games[m.index],ps=m.teams[1-s.side]
  const i=ps.map((p,i)=>i).filter(i=>ps[i].bowl&&eligible(s,i)).sort((i,j)=>bowling(ps[j],g)-bowling(ps[i],g))[0]
  s.overs.push(i);s.bowler=i
  s.field=s.n>=18?'Deep':s.n===0?'Attack':'Ring'
  s.line=ps[i].spin?'Change-up':s.n>=18?'Yorker':'Length'
 }
 s.read=''
 if(s.n>=3&&s.n%3===0){
  const recent=s.log.slice(-3)
  if(recent.every(e=>e.plan===recent[0].plan)){
   const plan=recent[0].plan
   s.field=['Ring','Attack','Deep'][plan]
   s.line=['Length','Change-up','Yorker'][plan]
   s.read=['Ring closes on singles. Try the gap.','Catchers come in. A boundary is on.','Rope protected. Singles are open.'][plan]
  }
 }
 m.phase='play'
}
// Outcome weights for W, dot, 1, 2, 3, 4 and 6. All deliveries are legal.
export function resolve(m,shot,rng){
 const s=m.innings.at(-1),g=games[m.index],p=m.teams[s.side][s.bat[0]],q=m.teams[1-s.side][s.bowler]
 const diff=(p.bat-bowling(q,g)+(s.predictable?12:0))/100
 const a=[[3,24,51,15,1,5,1],[6,29,25,14,1,21,4],[15,39,10,4,0,10,22]][shot]
 const f=s.field,l=s.line
 a[0]*=(1-diff*.8)*(f==='Attack'?1.52:f==='Deep'?.84:1)*(l==='Change-up'&&shot===2?1.35:1)
 a[1]*=(1-diff*.52)*(f==='Ring'?1.27:f==='Deep'?.8:1)*(l==='Length'?1.12:1)
 a[2]*=(f==='Deep'?1.45:f==='Ring'?.67:1)*(l==='Yorker'?1.17:1)
 a[3]*=l==='Change-up'?1.18:1
 for(const i of [5,6])a[i]*=Math.max(.28,1+diff*1.35)*(f==='Deep'?.59:f==='Attack'?1.28:1)*(l==='Yorker'?(i===6?.7:1.12):1)*(g.format==='T20I'?1.12:1)
 let roll=rng()*a.reduce((x,y)=>x+y,0)
 for(let i=0;i<a.length;i++)if((roll-=a[i])<0)return ['W',0,1,2,3,4,6][i]
 return 6
}
export function play(m,shot,field,line,rng=Math.random){
 const s=m.innings.at(-1)
 if(m.phase!=='play')throw Error('Decision required')
 if(s.side===m.me){
  if(!shots.includes(shot))throw Error('Choose a shot')
 }else{
  if(!fields.includes(field)||!lines.includes(line))throw Error('Choose tactics')
  s.field=field;s.line=line
 }
 const events=[],count=block(s)
 for(let i=0;i<count;i++){
  const pressure=s.target?(s.target-s.runs)/(30-s.n):1.6
  const plan=s.side===m.me?shots.indexOf(shot):pressure>2.1||s.n>=24&&pressure>1.4?2:pressure<1.2||s.field==='Deep'&&pressure<1.5?0:1
  const predictable=s.side!==m.me&&s.log.length>=3&&s.log.slice(-3).every(e=>e.field===s.field&&e.line===s.line)
  s.predictable=predictable
  const r=resolve(m,plan,rng),e={striker:s.bat[0],bowler:s.bowler,r,plan,field:s.field,line:s.line}
  s.log.push(e);events.push(e);s.n++
  if(r==='W'){s.w++;s.bat.shift()}
  else{s.runs+=r;if(r%2)s.bat.reverse()}
  if(s.n===30||s.w===10||s.target&&s.runs>=s.target){
   m.phase=s.target?'done':'break'
   break
  }
  if(r==='W'){
   if(s.side===m.me){m.phase='next';break}
   enter(s,s.used.length)
   s.bat.reverse()
  }
  if(s.n%6===0)s.bat.reverse()
  if(i===count-1)ready(m)
 }
 return events
}
// On a wicket the incoming batter takes the striker's end before any over change.
export function replace(m,i){
 if(m.phase!=='next')throw Error('No wicket')
 const s=m.innings.at(-1)
 choose(m,i)
 if(s.n%6)s.bat.reverse()
}
export function verdict(m){
 const [a,b]=m.innings
 if(m.phase!=='done')return ''
 if(a.runs===b.runs)return 'Match tied'
 const chasing=b.runs>a.runs
 const won=(chasing?b.side:a.side)===m.me
 const n=chasing?10-b.w:a.runs-b.runs
 return (won?'You won':'You lost')+' by '+n+(chasing?' wicket':' run')+(n===1?'':'s')
}



