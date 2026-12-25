// Run after node captain/build.mjs. Drive the built app's delegated click handler.
import test from 'node:test'
import assert from 'node:assert/strict'
import {games,live,active} from './data.mjs'
test('scheduled windows open and close, including overnight breaks',()=>{
 for(const g of games){
 assert.ok(!active(g,g.start-1))
 assert.ok(active(g,g.start))
 assert.ok(!active(g,g.start+3600000*(g.format==='Test'?103.5:g.format==='ODI'?9:4)))
 if(g.format==='Test'){
 assert.ok(!active(g,g.start+8*3600000))
 assert.ok(active(g,g.start+24*3600000))
 }
 }
 assert.deepEqual(live(games[0].start-1),[])
})
test('play both innings in both orders via rendered buttons with rival draft',async t=>{
 let click,save,refresh,now=games[0].start-1
 const root={querySelector:()=>null},dialog={showModal(){this.open=true},close(){this.open=false}},info={}
 Object.assign(globalThis,{document:{getElementById:id=>id==='info'?info:root,querySelector:()=>dialog,
 addEventListener:(k,f)=>{if(k==='click')click=f;else refresh=f}},location:{search:''},
 localStorage:{getItem:()=>null,setItem:(k,v)=>save=JSON.parse(v)},scrollTo:()=>{}})
 t.mock.method(Date,'now',()=>now)
 t.mock.method(globalThis,'setInterval',()=>0)
 let rand=.18
 t.mock.method(Math,'random',()=>rand)
 await import('../dist/captain/app.mjs')
 function hit(action){
 const html=dialog.open?info.innerHTML:root.innerHTML
 const options=[...html.matchAll(/<button data-a="([^"]+)"[^>]*>/g)].filter(m=>!m[0].includes('disabled'))
 const key=options.find(m=>action.endsWith(':')?m[1].startsWith(action):m[1]===action)?.[1]
 assert.ok(key,'Missing '+action+' in '+options.map(m=>m[1]))
 click({target:{closest:()=>({dataset:{a:key}})}})
 }
 assert.match(root.innerHTML,/No active/)
 hit('practice')
 for(const side of [0,1]){
 hit('side:'+side)
 hit('filter:Rivals')
 const opp=games[0].sides[1-side].players
 const pair=['B','P'].map(type=>opp.find(p=>p.type===type))
 for(const p of pair)hit('pick:'+(p.id+100))
 hit('auto');hit('confirm')
 for(const p of pair){
 assert.ok(save.teams[side].some(q=>p.name===q.name))
 assert.ok(!save.teams[1-side].some(q=>q.name===p.name))
 }
 hit('call:Heads');hit(side?'first:bowl':'first:bat')
 for(let i=0;save.phase!=='done'&&i<80;i++){
 const s=save.innings.at(-1)
 switch(save.phase){
 case 'open':case 'next':hit('bat:');break
 case 'break':hit('second');break
 case 'bowl':hit('bowler:');hit('field:Deep');hit('line:Yorker');hit('deliver');break
 case 'play':
 if(s.side===side){rand=s.n===0?0:.18;hit('shot:Rotate');rand=.18}
 else hit('deliver')
 break
 default:assert.fail(save.phase)
 }
 }
 assert.equal(save.phase,'done')
 assert.equal(save.innings[0].n,30)
 const chase=save.innings[1]
 assert.ok(chase.n===30||chase.runs>=chase.target||chase.w===10)
 assert.match(root.innerHTML,/Full time/)
 now=games[0].start
 hit('reset')
 }
 now=games.at(-1).start+86400000;refresh()
 assert.match(root.innerHTML,/No active/)
})
