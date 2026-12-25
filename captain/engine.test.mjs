import test from 'node:test'
import assert from 'node:assert/strict'
import {games} from './data.mjs'
import {best,cost,check,create,toss,begin,choose,replace,eligible,block,assign,play,verdict,shots,fields,lines} from './engine.mjs'
const xi=(j,me)=>best(games[j],me,100).map(p=>p.id)
function start(bat=true,j=0,me=0){
 const m=create(j,me,xi(j,me))
 toss(m,'Heads',()=>0);begin(m,bat)
 if(bat){choose(m,0);choose(m,1)}
 return m
}
const bat=(m,rng)=>play(m,'Rotate',null,null,rng)
test('all fixtures both ways respect credits and opposing strength',()=>{
 for(const [j,g] of games.entries())for(const i of [0,1]){
  const ps=g.sides[i].players
  assert.ok(ps.every(p=>p.name&&Number.isFinite(p.bat)&&Number.isFinite(p.bowl)))
  assert.equal(check(best(g,i,100)),'')
  assert.ok(cost(best(g,i))>100)
  assert.throws(()=>create(j,i,best(g,i).map(p=>p.id)))
  assert.throws(()=>create(j,i,Array(11).fill(0)))
  assert.deepEqual(create(j,i,xi(j,i)).teams[1-i],best(g,1-i))
 }
})
for(let n=1;n<=6;n++)test('wicket on delivery '+n+' pauses and preserves block',()=>{
 const m=start(),s=m.innings[0]
 if(n>3)bat(m,()=>.12)
 bat(m,()=>s.n===n-1?0:.12)
 assert.equal(s.n,n)
 assert.equal(m.phase,'next')
 assert.throws(()=>bat(m,()=>.1))
 assert.throws(()=>replace(m,0))
 replace(m,2)
 assert.equal(s.bat[0],n===6?1:2)
 assert.equal(block(s),3-n%3)
 assert.equal(bat(m,()=>.1).length,3-n%3)
})
test('odd runs and end-of-over rotate strike',()=>{
 const m=start(),s=m.innings[0]
 bat(m,()=>.55);assert.equal(s.bat[0],1)
 bat(m,()=>.12);assert.equal(s.bat[0],0)
})
test('10 wickets end innings immediately',()=>{
 const m=start()
 for(let i=0;i<10;i++){bat(m,()=>0);if(i<9)replace(m,i+2)}
 assert.equal(m.phase,'break');assert.equal(m.innings[0].n,10)
})
test('bowler denied consecutive overs and a third over',()=>{
 const m=start(false),s=m.innings[0],b=m.teams[m.me].map((p,i)=>p.bowl?i:null).filter(x=>x!==null)
 const set=i=>assign(m,b[i],'Ring','Length')
 for(const i of [0,1,0,1]){
  set(i);assert.throws(()=>set(2))
  for(let j=0;j<2;j++)play(m,null,'Deep','Yorker',()=>.2)
  assert.throws(()=>set(i))
 }
 assert.throws(()=>set(0));set(2);assert.equal(s.overs.length,5)
})
test('first winning ball ends chase',()=>{
 const m=start(false)
 for(let n=0;n<5;n++){
  assign(m,m.teams[0].findIndex((p,i)=>p.bowl&&eligible(m.innings[0],i)),'Ring','Length')
  for(let j=0;j<2;j++)play(m,null,'Ring','Length',()=>.22)
 }
 begin(m);choose(m,0);choose(m,1)
 assert.equal(bat(m,()=>.55).length,1);assert.equal(m.phase,'done')
 assert.equal(verdict(m),'You won by 10 wickets')
})
test('lost toss respects AI decision',()=>{
 const m=create(0,1,xi(0,1));toss(m,'Heads',()=>.9);begin(m,false)
 assert.equal(m.phase,'open');assert.throws(()=>toss(m,'Heads'))
})
test('800 full simulations finish with legal batters and overs',()=>{
 let x=321;const rng=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<800;i++){
  const m=start(i%2===0,(i>>1)%4,(i>>3)%2)
  for(let n=0;m.phase!=='done'&&n<100;n++){
   const s=m.innings.at(-1)
   if(m.phase==='break')begin(m)
   else if(m.phase==='open')choose(m,s.used.length)
   else if(m.phase==='next')replace(m,s.used.length)
   else if(m.phase==='bowl')assign(m,m.teams[m.me].findIndex((p,i)=>p.bowl&&eligible(s,i)),'Attack','Length')
   else play(m,shots[n%3],fields[n%3],lines[n%3],rng)
  }
  assert.equal(m.phase,'done')
  for(const s of m.innings){
   assert.ok(s.n<=30&&s.w<=10)
   assert.equal(s.overs.length,Math.ceil(s.n/6))
   assert.equal(s.log.length,s.n)
   assert.equal(new Set(s.used).size,s.used.length)
   const out=new Set()
   for(const e of s.log){
    assert.ok(!out.has(e.striker));if(e.r==='W')out.add(e.striker)
   }
  }
 }
})

import {pool,slot} from './engine.mjs'
test('two most expensive rival specialists fit each fixture and never play twice',()=>{
 for(const [j,g] of games.entries())for(const i of [0,1]){
 const options=pool(g,i).filter(p=>p.rival).sort((a,b)=>b.cost-a.cost)
 const pair=['Batter','Bowler'].map(k=>options.find(p=>slot(p)===k))
 const xi=best(g,i,100,pair)
 assert.equal(check(xi),'')
 const match=create(j,i,xi.map(p=>p.id))
 for(const p of pair){
 assert.ok(match.teams[i].some(q=>q.name===p.name))
 assert.ok(!match.teams[1-i].some(q=>q.name===p.name))
 }
 const bats=options.filter(p=>p.type==='B')
 if(bats.length>1)assert.match(check([...bats.slice(0,2),...xi.filter(p=>!p.rival)]),/Only one/)
 }
})

test('field adapts to boundary shots and a plan change removes the read',()=>{
 const m=start();play(m,'Big hit',null,null,()=>.95)
 assert.equal(m.innings[0].field,'Deep')
 const b=start(false),s=b.innings[0]
 assign(b,b.teams[0].findIndex(p=>p.bowl),'Ring','Length')
 play(b,null,'Ring','Length',()=>.4);play(b,null,'Ring','Length',()=>.4)
 assert.equal(s.predictable,true)
 assign(b,b.teams[0].findIndex((p,i)=>p.bowl&&eligible(s,i)),'Attack','Length')
 play(b,null,'Attack','Length',()=>.4);assert.equal(s.predictable,false)
})
