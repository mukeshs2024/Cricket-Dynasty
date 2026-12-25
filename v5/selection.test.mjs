import test from 'node:test'
import assert from 'node:assert/strict'
import {calendar,playable,featured,matchDayBoards,startDay,endDay} from './calendar.mjs'
import {boards} from './boards.mjs'
import {dayNumber,rules,score,valid,invite,readInvite,breakdown,swaps,review} from './game.mjs'
import {readFileSync} from 'node:fs'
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
   assert.ok(g.question&&g.answer,b.id)
   assert.ok(b.players.some(p=>p.name===g.answer),b.id)
   assert.ok(score(g,g.house).total<=100)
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
test('every fixture uses squad choices and the captain clue alone',()=>{
 for(const b of playable){
  assert.ok(b.players.every(p=>Object.keys(p).sort().join(',')==='id,name,role,team'))
  const g=rules(b,20812,'open')
  const t={ids:g.base,c:g.base[0]}
  const out=score(g,t)
  assert.deepEqual(out.rows.map(r=>r.label),['Pace','Spin','Batters','All-rounders','Captain'])
  const r=breakdown(g,t,g.house)
  assert.equal(r.rows.reduce((t,x)=>t+x.delta,0),r.a-r.b)
  assert.ok(r.a>=0&&r.a<=100)
 }
})
test('captain decision worth 20 immediately, including historical squads',()=>{
 const g=rules(boards[2],20812,'open')
 const team={ids:[0,1,2,3,4,5,56,57,58,59,60],c:1}
 const correct=g.board.players.find(p=>p.name===g.answer)
 const copy=structuredClone(team)
 assert.ok(valid(g,team))
 assert.equal(score(g,{...team,c:correct.id}).total-score(g,team).total,20)
 assert.ok(review(g,team).gain>=20)
 assert.deepEqual(team,copy)
})
test('fixtures use only their own squad and stay available across scheduled Test days',()=>{
 const testMatch=calendar.find(b=>b.id==='mcg26')
 assert.equal(endDay(testMatch),startDay(testMatch)+4)
 assert.ok(matchDayBoards(endDay(testMatch)).includes(testMatch))
 assert.ok(!matchDayBoards(endDay(testMatch)+1).includes(testMatch))
 for(const b of matchDayBoards(20812)){
   assert.ok(b.players.length>0)
   assert.ok(b.teams.length===2)
   const g=rules(b,startDay(b),'open')
   assert.ok(!valid(g,{ids:[-1,...g.base.slice(1)],c:g.base[1]}))
 }
})
test('V5 boots and resolves invitations with no network feed',()=>{
 for(const file of ['app.mjs','game.mjs','calendar.mjs','preview.html']){
  const s=readFileSync(new URL(file,import.meta.url),'utf8')
  assert.doesNotMatch(s,/fetch\s*\(|XMLHttpRequest|sportmonks|\/api\/matches|live scores|scorecard challenge/i)
 }
})
