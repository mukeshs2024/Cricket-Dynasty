import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dayKey,deal,select,total,allowed} from './rush.mjs'
import {act,start,screen} from './rush-ui.mjs'
import feedback from '../api/feedback.mjs'
test('IST reset and shared deals',()=>{
 const midnight=Date.parse('2026-12-25T18:30:00Z')
 assert.equal(dayKey(midnight),dayKey(midnight-1)+1)
 assert.deepEqual(deal(4252),deal(4252))
})
test('500 deals have reachable targets, distinct cards and no budget traps',()=>{
 const fixtures=new Set()
 for(let i=0;i<500;i++){
 const d=deal(i);fixtures.add(d.g.id)
 assert.equal(new Set(d.rounds.flat().map(p=>p.t.code+'-'+p.id)).size,15)
 assert.ok(d.target<=d.best.points)
 assert.ok(d.best.spent<=d.cap)
 for(const r of d.rounds){
 const choices=r.filter(p=>allowed(d,p))
 const priciest=choices.sort((a,b)=>b.cost-a.cost)[0]
 assert.ok(select(d,r.indexOf(priciest)))
 }
 assert.ok(total(d.picks).spent<=d.cap)
 assert.equal(select(d,0),false)
 }
 assert.equal(fixtures.size,40)
})
test('scout consumed once, results and replay available',()=>{
 start(41,425);act('scan')
 assert.match(screen(),/Revealed/)
 for(let i=0;i<5;i++){
 const hit=screen().match(/data-a="rushPick:(\d)" >/);assert.ok(hit)
 act('rushPick',Number(hit[1]))
 if(!i){act('scan');assert.match(screen(),/Scout used/)}
 }
 assert.match(screen(),/Optimal team/)
 act('retry')
 assert.match(screen(),/Scout once/)
})
test('feedback validates requests and logs only approved fields',t=>{
 const log=t.mock.method(console,'info',()=>{})
 const res={setHeader(){},status(s){this.code=s;return this},end(){},json(){}}
 const req={method:'POST',headers:{'content-type':'application/json'},body:{mode:'rush',rating:4,topic:'Replay',note:'fun',ignore:'secret'}}
 feedback(req,res);assert.equal(res.code,200)
 assert.ok(!log.mock.calls[0].arguments[1].includes('secret'))
 req.body.rating=6;feedback(req,res);assert.equal(res.code,400)
 req.headers['sec-fetch-site']='cross-site';feedback(req,res);assert.equal(res.code,403)
 assert.equal(log.mock.calls.length,1)
})
