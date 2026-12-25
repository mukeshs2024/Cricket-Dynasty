import {games} from './data.mjs'
export const dayKey=(now=Date.now())=>Math.floor((now+19800000)/86400000)
export const jobs=['Opening batter','Strike bowler','Middle order','All-rounder','Final over']
export function deal(seed){
 let n=Math.imul(seed,2246822519)>>>0
 const rnd=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
 function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const g=games[Math.floor(rnd()*games.length)]
 const spin=rnd()<.5
 const pool=shuffle(g.sides.flatMap(t=>t.players.map(p=>({...p,t}))))
 const rounds=['BW','PS','BW','AT','PS'].map((types,i)=>{
  const candidates=pool.filter(p=>types.includes(p.type))
  const first=candidates[0]
  const second=candidates.find(p=>p.t!==first.t)||candidates[1]
  const third=candidates.find(p=>p!==first&&p!==second)
  const picks=shuffle([first,second,third])
  for(const p of picks){
   pool.splice(pool.indexOf(p),1)
   p.pitch=p.bowl&&spin===p.spin?5:0
   p.skill=i===3?Math.round((p.bat+p.bowl)/2):i%3===1?p.bowl:p.bat
  }
  return picks
 })
 const floor=rounds.map(a=>Math.min(...a.map(p=>p.cost)))
 const cap=Math.round((floor.reduce((a,b)=>a+b)+rounds.reduce((s,a)=>s+Math.max(...a.map(p=>p.cost)),0))/2)
 const d={g,seed,spin,rounds,floor,cap,picks:[],scan:-1}
 const scores=[]
 function search(path){
  if(path.length===5){scores.push({path,...total(path)});return}
  for(const p of rounds[path.length])if(total(path).spent+p.cost<=cap)search([...path,p])
 }
 search([])
 scores.sort((a,b)=>b.points-a.points)
 d.best=scores[0]
 d.target=scores[Math.floor(scores.length*.18)].points
 return d
}
export function total(path){
 let spent=0,points=0
 const rows=path.map((p,i)=>{
  const link=i>0&&path[i-1].t!==p.t?6:0
  const value=p.skill+p.pitch+link
  spent+=p.cost;points+=value
  return {p,link,value}
 })
 return {rows,spent,points}
}
export function allowed(d,p){
 return d.rounds[d.picks.length]?.includes(p)&&total(d.picks).spent+p.cost+d.floor.slice(d.picks.length+1).reduce((a,b)=>a+b,0)<=d.cap
}
export function select(d,i){
 const p=d.rounds[d.picks.length]?.[i]
 if(!allowed(d,p))return false
 d.picks.push(p)
 return true
}
