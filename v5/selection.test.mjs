import test from 'node:test'
import assert from 'node:assert/strict'
import {calendar,playable,featured} from './calendar.mjs'
import {boards} from './boards.mjs'
import {dayNumber,rules,score,valid,invite,readInvite,breakdown,swaps} from './game.mjs'
import {fixtures,parseFixture} from '../api/matches.mjs'
test('IST rollover, calendar and fixture IDs',()=>{
 const d=Date.parse('2026-12-25T18:30Z')
 assert.equal(dayNumber(d-1)+1,dayNumber(d))
 assert.ok(featured(dayNumber(d)).players.length)
 assert.equal(new Set(calendar.map(b=>b.id)).size,calendar.length)
 for(let n=12;n<=44;n++)assert.ok(calendar.some(b=>b.id==='bbl'+n))
 for(const b of calendar){
  assert.ok(Number.isFinite(Date.parse(b.start)))
  for(const url of [b.source,...b.refs||[]])assert.equal(new URL(url).protocol,'https:')
 }
})
test('all playable squads have roles, questions, and legal seeded teams for 33 days',()=>{
 for(const b of playable){
  assert.equal(new Set(b.players.map(p=>p.id)).size,b.players.length)
  assert.ok(b.players.every(p=>p.name&&p.role),b.id)
  for(let d=20812;d<=20844;d++){
   const g=rules(b,d)
   assert.ok(valid(g,g.house),b.id)
   assert.ok(valid(g,{ids:g.base,c:g.base[0]}))
   if(!g.cards){
    assert.ok(g.question&&g.answer,b.id)
    assert.ok(b.players.some(p=>p.name===g.answer),b.id)
    assert.ok(score(g,g.house).total<=100)
   }
  }
 }
})
test('cross-day challenges replay only valid picks and recompute scores',()=>{
 const game=rules(boards[0],20812)
 const team={ids:game.base,c:game.base[1]}
 assert.deepEqual(readInvite(invite(game,team),boards).host,team)
 const r=readInvite(invite(game,team,game.house),boards)
 assert.deepEqual(r.reply,game.house)
 assert.deepEqual(r.g.base,game.base)
 assert.equal(swaps(game,team.ids),0)
 assert.throws(()=>readInvite('#xi=oops',boards))
 assert.throws(()=>readInvite(invite(game,team),[{...boards[0],players:boards[0].players.slice(1)}]))
 assert.throws(()=>invite(game,{ids:Array(11).fill(0),c:0}))
 assert.throws(()=>invite(game,{ids:team.ids,c:999}))
 const changed={ids:game.base.map((x,i)=>i<4?boards[0].players.filter(p=>!game.base.includes(p.id))[i].id:x),c:game.base[4]}
 assert.equal(swaps(game,changed.ids),4)
 assert.ok(!valid(game,changed))
})
test('scorecard uses runs, wickets and captain with exact difference contributions',()=>{
 const g=rules(boards[2],20812,'open')
 const team={ids:[0,1,2,3,4,5,51,57,58,59,60],c:51}
 assert.ok(valid(g,team))
 assert.equal(score(g,team).total,47+4+54+4+66+9+274+60+40+20+40)
 const r=breakdown(g,team,g.house)
 assert.equal(r.rows.reduce((t,x)=>t+x.delta,0),r.a-r.b)
})
test('provider requires two full lineups and separates multiple innings',async()=>{
 const f={id:100,localteam:{id:1,name:'A'},visitorteam:{id:2,name:'B'},status:'2nd Innings',starting_at:'2026-12-26T07:05Z',
  lineup:Array.from({length:22},(_,i)=>({id:i+1,fullname:'Player '+i,lineup:{team_id:1+Math.floor(i/11),wicketkeeper:i%11===0},position:{name:i%11<6?'Batsman':'Bowler'}})),
  batting:[{player_id:1,score:19},{player_id:1,score:2}],bowling:[{player_id:1,wickets:3}],runs:[{team_id:1,score:80,wickets:2,overs:11}]}
 assert.equal(parseFixture({...f,lineup:[]}).ready,false)
 assert.equal(parseFixture({...f,batting:[]}).ready,false)
 const actual=parseFixture(f)
 assert.ok(actual.ready&&actual.live)
 assert.equal(actual.players[0].runs,21)
 assert.equal(actual.players[0].wickets,3)
 assert.ok(rules(actual,20812).cards)
 assert.equal((await fixtures(null)).state,'curated')
 const res=await fixtures('test-only',async url=>{
  assert.ok(url.searchParams.has('filter[starts_between]'))
  return {ok:true,json:async()=>({data:[f]})}
 },Date.parse(f.starting_at))
 assert.deepEqual(res.matches,[actual])
 assert.ok(!JSON.stringify(res).includes('test-only'))
 await assert.rejects(()=>fixtures('x',async()=>({ok:false})))
})
import {review} from './game.mjs'
test('one-change review finds an actual improvement and never edits the saved side',()=>{
 const g=rules(boards[2],20812,'open')
 const team={ids:[0,1,2,3,4,5,51,57,58,59,60],c:1}
 const copy=structuredClone(team)
 assert.equal(review(g,team).gain,133)
 assert.deepEqual(team,copy)
})
