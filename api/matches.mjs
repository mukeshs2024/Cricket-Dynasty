// Sportmonks Cricket API v2. Token stays in this function, never in static assets.
const array=a=>Array.isArray(a)?a:[]
const str=s=>String(s??'').trim().slice(0,90)
const num=x=>Number.isSafeInteger(+x)&&+x>=0?+x:0
const iso=ms=>new Date(ms).toISOString().slice(0,10)
function role(p){
  const position=str(p.position?.name)
  if(p.lineup?.wicketkeeper||/keeper/i.test(position))return 'WK'
  const spin=/spin|break|orthodox|chinaman|googly/i.test(p.bowlingstyle)
  if(/round/i.test(position))return spin?'AR-S':'AR-P'
  if(/bowl/i.test(position))return spin?'SPIN':p.bowlingstyle?'PACE':'BOWL'
  if(/bat/i.test(position))return 'BAT'
  return 'OTHER'
}
export function parseFixture(f){
  const teams=[f.localteam,f.visitorteam]
  const start=Date.parse(f.starting_at)
  if(!num(f.id)||!Number.isFinite(start)||teams.some(t=>!t?.name||!num(t.id)))return
  const ids=teams.map(t=>+t.id),codes=teams.map(t=>str(t.code||t.name).slice(0,5))
  const players=[]
  for(const p of array(f.lineup)){
    const team=ids.indexOf(+p.lineup?.team_id)
    if(team<0||!p.fullname||!num(p.id)||players.some(x=>x.id===+p.id)||p.lineup?.substitution)continue
    const sum=(a,field)=>array(a).reduce((s,item)=>s+(+item.player_id===+p.id?num(item[field]):0),0)
    players.push({name:str(p.fullname),id:+p.id,role:role(p),team,runs:sum(f.batting,'score'),wickets:sum(f.bowling,'wickets')})
  }
  players.sort((a,b)=>a.id-b.id)
  const status=str(f.status)||'Status pending'
  const final=/^(finished|completed|ft|draw|tie|tied|result)$/i.test(status)
  const live=!final&&/innings|in progress|^live$|break|lunch|tea\b|stumps|rain delay/i.test(status)
  const scores=array(f.runs).filter(r=>ids.includes(+r.team_id)).map(r=>codes[ids.indexOf(+r.team_id)]+' '+num(r.score)+'/'+num(r.wickets)+' ('+str(r.overs)+')').join('  ·  ')
  const complete=[0,1].every(t=>players.filter(p=>p.team===t).length===11)
  const data=Array.isArray(f.batting)&&Array.isArray(f.bowling)&&f.batting.length>0&&f.bowling.length>0
  return {id:'sm'+f.id,provider:true,league:str(f.league?.name||f.type||'Cricket'),format:str(f.type),
    teams:teams.map(t=>str(t.name)),codes,colors:['#62aeff','#ffad53'],start:new Date(start).toISOString(),
    label:str(f.type)+' • '+status,venue:str(f.venue?.name),note:'Sportmonks • Match lineups',status,
    scores,live,final,players:complete?players:[],ready:complete&&data&&(live||final)}
}
export async function fixtures(token,request=fetch,now=Date.now()){
  if(!token)return {state:'curated',matches:[]}
  const signal=AbortSignal.timeout(9000)
  const found=new Map()
  for(let page=1;page<=5;page++){
    const url=new URL('https://cricket.sportmonks.com/api/v2.0/fixtures')
    url.search=new URLSearchParams({api_token:token,include:'localteam,visitorteam,league,venue,lineup,runs,batting,bowling',
      'filter[starts_between]':iso(now-5*86400000)+','+iso(now+2*86400000),page:String(page)})
    const res=await request(url,{signal})
    if(!res.ok)throw Error('Feed unavailable')
    const json=await res.json()
    if(!Array.isArray(json.data))throw Error('Invalid feed')
    for(const f of json.data){
      const b=parseFixture(f)
      if(b&&(b.live||Date.parse(b.start)>now-86400000)&&!/abandon|cancel|postpon/i.test(b.status))found.set(b.id,b)
    }
    if(!json.links?.next&&!(json.meta?.last_page>page))break
  }
  return {state:'connected',asOf:new Date(now).toISOString(),matches:[...found.values()].sort((a,b)=>Number(b.live)-Number(a.live)||a.start.localeCompare(b.start))}
}
export default async function handler(req,res){
  if(req.method!=='GET')return res.status(405).end()
  res.setHeader('Cache-Control','public, max-age=15, s-maxage=120, stale-while-revalidate=30')
  try{return res.status(200).json(await fixtures(process.env.SPORTMONKS_API_TOKEN))}
  catch{return res.status(503).json({state:'unavailable',matches:[]})}
}
