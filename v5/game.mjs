export const dayNumber=(now=Date.now())=>Math.floor((now+19800000)/86400000)
export function daily(boards,d){return boards[(d+2)%boards.length]}
export function seed(s){
  let x=17
  for(const c of s) x=(Math.imul(31,x)+c.charCodeAt(0))>>>0
  return x
}
export function fingerprint(b){
  return seed(JSON.stringify([b.questions,b.players.map(p=>[p.id,p.team,p.role,p.name])])).toString(36)
}
const clues={
  bbl13:[
    ["Which former Scorchers opener just joined the Stars squad after an ILT20 Player of the Tournament award?",'Finn Allen'],
    ["Who leads the Stars for this trip to Perth?",'Peter Siddle'],
    ["Which young quick came into the Stars squad alongside Finn Allen?",'Austin Anlezark'],
    ["Who was named Scorchers captain for this fixture?",'Ashton Turner']
  ],
  mcg26:[
    ["Which Australian off-spinner was recalled for Boxing Day?",'Todd Murphy'],
    ["Who was named as Australia's keeper in the Boxing Day XI?",'Alex Carey'],
    ["Who captained New Zealand in the published series squad?",'Tom Latham'],
    ["Which recalled opening batter partners Travis Head in this XI?",'Jake Weatherald']
  ]
}
export function rules(board,day,mode='three'){
  const k=seed(board.id+'-'+day)
  const data=(board.questions||clues[board.id])?.filter(([,name])=>board.players.some(p=>p.name===name))
  const [question,answer]=data?.[(Math.floor(day/3)+3)%data.length]||[]
  const cards=board.archive||!!board.provider
  const kind=(Math.floor(day/3)+seed(board.id))%3
  const [title,pace,spin,bat,ar]=[
    ['Green seamer',4,1,3,2],['Turning track',2,2,3,3],['Batting paradise',2,1,4,3]
  ][kind]
  const spinSlots=Math.min(spin,board.players.filter(p=>p.role==='SPIN').length)
  const goals=[['Pace',pace+spin-spinSlots,'PACE'],['Spin',spinSlots,'SPIN'],['Batters',bat,'BAT'],['All-rounders',ar,'AR']]
  const mix=board.players.slice()
  let x=k
  function random(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}
  let base,house
  for(let t=0;t<140;t++){
    for(let i=mix.length-1;i>0;i--){
      const j=random(i+1),a=mix[i];mix[i]=mix[j];mix[j]=a
    }
    const ids=mix.slice(0,11).map(p=>p.id)
    if(!reason(board,ids)){
      base=ids
      if(cards||(!mix.slice(0,11).some(p=>p.name===answer)&&tactical(board,ids,goals).total<=64))break
    }
  }
  if(!base)throw Error('Balanced XI unavailable')
  const puzzle={board,day,mode,base,goals,answer,question,title,cards}
  // The house plays with the same restrictions. Try legal changes without peeking at match figures.
  house={ids:base,c:base[0]}
  for(let t=0;t<18;t++){
    const ids=base.slice()
    for(let i=0;i<3;i++){
      const pool=mix.filter(p=>!ids.includes(p.id))
      if(pool.length)ids[random(11)]=pool[random(pool.length)].id
    }
    const candidate={ids,c:ids[random(11)]}
    if(reason(board,ids))continue
    if(cards){house=candidate;break}
    if(score(puzzle,candidate).total>score(puzzle,house).total)house=candidate
  }
  return {...puzzle,house}
}
export function reason(b,ids){
  const picks=b.players.filter(p=>ids.includes(p.id))
  if(ids.length!==11||picks.length!==11)return 'Pick 11 different players'
  if([0,1].some(i=>picks.filter(p=>p.team===i).length>7))return 'Max 7 from one side'
  if(!picks.some(p=>p.role==='WK'))return 'Pick a keeper'
  if(picks.filter(p=>p.role==='BAT'||p.role==='WK').length<3)return 'Pick 3 batters including keepers'
  if(picks.filter(p=>['PACE','SPIN','BOWL'].includes(p.role)).length<3)return 'Pick 3 specialist bowlers'
  return ''
}
export const swaps=(g,ids)=>ids.filter(id=>!g.base.includes(id)).length
export function valid(g,t){
  return !!t&&Array.isArray(t.ids)&&!reason(g.board,t.ids)&&t.ids.includes(t.c)&&(g.mode==='open'||swaps(g,t.ids)<=3)
}
export function tactical(b,ids,goals){
  const picks=b.players.filter(p=>ids.includes(p.id))
  const rows=goals.map(([label,need,role])=>{
    const n=picks.filter(p=>p.role.startsWith(role)).length
    return {label,need,n,pts:Math.round(20*Math.min(need?n/need:1,1))}
  })
  return {rows,total:rows.reduce((s,r)=>s+r.pts,0)}
}
export function score(g,t){
  const picks=g.board.players.filter(p=>t.ids.includes(p.id))
  const cap=picks.find(p=>p.id===t.c)
  if(!g.cards){
    const {rows,total}=tactical(g.board,t.ids,g.goals)
    const bonus=cap?.name===g.answer?20:0
    return {total:total+bonus,rows:[...rows,{label:'Captain',pts:bonus}]}
  }
  const rows=picks.map(p=>({label:p.name,pts:(p.runs+20*p.wickets)*(p.id===t.c?2:1),id:p.id}))
  return {rows,total:rows.reduce((s,r)=>s+r.pts,0)}
}
export function breakdown(g,you,rival){
  const a=score(g,you),b=score(g,rival)
  const keys=[...new Set([...a.rows,...b.rows].map(r=>r.id??r.label))]
  const rows=keys.map(key=>{
    const x=a.rows.find(r=>(r.id??r.label)===key),y=b.rows.find(r=>(r.id??r.label)===key)
    return {label:(x||y).label,you:x?.pts||0,rival:y?.pts||0,delta:(x?.pts||0)-(y?.pts||0)}
  }).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))
  return {a:a.total,b:b.total,rows}
}
export function invite(g,team,reply){
  if(!valid(g,team)||(reply&&!valid(g,reply)))throw Error('Invalid XI')
  const pick=t=>[t.c,...t.ids]
  return '#xi='+btoa(JSON.stringify([1,g.board.id,fingerprint(g.board),g.day,g.mode,pick(team),reply?pick(reply):null])).replaceAll('=','')
}
export function readInvite(hash,boards){
  if(!hash.startsWith('#xi=')||hash.length>1100)throw Error('Invalid challenge')
  const [v,id,fp,d,m,a,b]=JSON.parse(atob(hash.slice(4)))
  const board=boards.find(x=>x.id===id)
  if(!board||fingerprint(board)!==fp)throw Error('Squad changed or unavailable')
  if(v!==1||!Number.isInteger(d)||d<18000||d>50000||!['open','three'].includes(m))throw Error('Invalid rules')
  const g=rules(board,d,m)
  const unpack=r=>{
    if(!Array.isArray(r))throw Error('Invalid picks')
    const t={ids:r.slice(1),c:r[0]}
    if(!valid(g,t))throw Error('Invalid picks')
    return t
  }
  return {g,host:unpack(a),reply:b===null?null:unpack(b)}
}

// Explore only one legal decision, preserving the original challenge limit.
export function review(g,team){
 const before=score(g,team).total
 let best=null
 const name=id=>g.board.players.find(p=>p.id===id).name
 function consider(candidate,change){
   if(!valid(g,candidate))return
   const gain=score(g,candidate).total-before
   if(gain>(best?.gain||0))best={gain,change}
 }
 for(const p of g.board.players){
   if(team.ids.includes(p.id)){
     if(p.id!==team.c)consider({...team,c:p.id},'Make '+p.name+' captain')
     continue
   }
   for(const old of team.ids){
     const ids=team.ids.map(id=>id===old?p.id:id)
     const transfer=old===team.c
     consider({ids,c:transfer?p.id:team.c},'Swap '+name(old)+' for '+p.name+(transfer?' and transfer the C':''))
   }
 }
 return best
}
