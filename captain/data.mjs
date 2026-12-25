// Primary skill ratings are design values. A signed number records a published
// performance anchor (positive = runs, negative = wickets) in this format.
function side(code,name,base,trim,ink,roster,stats={}){
 const players=roster.split('|').map((entry,id)=>{
   const [name,details]=entry.split('/'),type=details[0]
   const [skill,second]=details.slice(1).split(',').map(Number)
   const specialist='PS'.includes(type),all='AT'.includes(type),stat=stats[name]||0
   const bat=Math.min(99,(specialist?second:skill)+(stat>0?Math.min(5,Math.ceil(stat/100)):0))
   const bowl=Math.min(99,(specialist?skill:all?second:0)+(stat<0?Math.min(5,Math.ceil(-stat/5)):0))
   const role=({W:'Keeper',B:'Batter',A:'Pace AR',T:'Spin AR',S:'Spin',P:'Pace'})[type]
   return {id,name,role,type,bat,bowl,stat,spin:type==='S'||type==='T',value:Math.max(bat,bowl)+Math.min(bat,bowl)*0.18}
 })
 const order=[...players].sort((a,b)=>b.value-a.value)
 order.forEach((p,i)=>p.cost=i<2?12:i<4?11:i<6?10:i<7?9:i<9?8:7)
 return {code,name,base,trim,ink,players}
}
const india=(r,s)=>side('IND','India','#1769e0','#ff882d','#fff',r,s)
const rated=[
 {format:'BBL',name:'Big Bash • Match 12',venue:'SCG, Sydney',date:'26 Dec 2026 · 12:35 pm IST',basis:'BBL 15 club leaders',pitch:'Spin grip',spin:6,
 sides:[
 side('SIX','Sydney Sixers','#ff4099','#080b14','#110b18',"Sean Abbott/P86,54|Jafer Chohan/S75,23|Joel Davies/T72,74|Ollie Davies/B79|Ben Dwarshuis/P85,48|Jack Edwards/A75,82|Bryce Jackson/P72,23|Chris Jordan/P83,43|Hayden Kerr/A72,76|Riley Kingsell/B70|Fergus O'Neill/P80,32|Josh Philippe/W85|Corey Rocchiccioli/S76,32|Jake Scott/B70|Tim Seifert/W88|Lachlan Shaw/B72|Jordan Silk/B80|Steve Smith/B90",{'Jack Edwards':-19,'Steve Smith':299}),
 side('HEA','Brisbane Heat','#26d4dd','#101629','#041735',"Tom Balkin/P71,25|Xavier Bartlett/P85,47|Max Bryant/B84|Tom Curran/A77,81|Lachlan Hearne/B71|Bevon Jacobs/B81|Spencer Johnson/P88,24|Usman Khawaja/B83|Marnus Labuschagne/B84|Matt Kuhnemann/S83,23|Nathan McSweeney/B79|Michael Neser/A82,62|Oli Patterson/P72,29|Jimmy Peirson/W79|Matthew Renshaw/B84|Tim Robinson/B80|Gurinder Sandhu/P76,28|Callum Vidler/P74,20|Hugh Weibgen/B73|Jack Wildermuth/A72,76",{'Matthew Renshaw':324,'Xavier Bartlett':-15})]},
 {format:'T20I',name:'Third T20I',venue:'Pune',date:'27 Dec 2026 · 7 pm IST',basis:'Selected Dec 2026 series performances',pitch:'Quick outfield',spin:0,
 sides:[india('Abhishek Sharma/B94|Vaibhav Sooryavanshi/B89|Tilak Varma/B87|Shreyas Iyer/B84|Axar Patel/T79,85|Shahbaz Ahmed/T72,77|Naman Dhir/T79,63|Shivam Dube/A86,67|Ishan Kishan/W88|Prabhsimran Singh/W79|Varun Chakaravarthy/S92,19|Arshdeep Singh/P90,26|Prince Yadav/P76,25|Mohammed Siraj/P84,22|Gurnoor Brar/P74,22',{'Ishan Kishan':82,'Axar Patel':-4}),
 side('SL','Sri Lanka','#15419e','#ffd13c','#fff','Kusal Mendis/W89|Pathum Nissanka/B94|Lahiru Udara/W76|Sineth Jayawardena/B75|Kamindu Mendis/T85,65|Chamindu Wickramasinghe/A76,71|Dasun Shanaka/A82,72|Janith Liyanage/A77,66|Vijayakanth Viyaskanth/S76,21|Tharindu Rathnayake/S79,32|Maheesh Theekshana/S89,25|Dushmantha Chameera/P84,28|Binura Fernando/P78,22|Nuwan Thushara/P82,23|Eshan Malinga/P80,20',{'Kamindu Mendis':36})]}
]

import {dates,squads} from './schedule.mjs'
const elite=/Cummins|Starc|Hazlewood|Head$|Steve Smith|Joe Root|Brook$|Rabada|Jansen|Bavuma|Mandhana|Wolvaardt|Kohli|Rohit Sharma|Raza$|Henry$|Ravindra$|Maxwell|Marsh$|Finn Allen|Stoinis|Zampa|Amelia Kerr|Deepti Sharma/
function team(key,format){
 const [name,code,color,players]=squads[key]
 const known=rated.find(g=>g.format===format)?.sides.find(t=>t.code===code)
 if(known)return known
 const kit=format==='Test'?['#f7f5ec',color,'#132545']:code==='IND'||code==='INW'?['#1769e0','#ff882d','#fff']:[color,'#081223','#fff']
 // Editorial tiers with deterministic variation for unranked squad members.
 const roster=players.map(([n,r],i)=>{
  const skill=elite.test(n)?93:84-i%7*2
  return n+'/'+r+skill+('PS'.includes(r)?','+(22+i%6*5):'AT'.includes(r)?','+(skill-8+i%5):'')
 }).join('|')
 return side(code,name,...kit,roster)
}
export const games=dates.map(([id,iso,venue,name,format,a,b])=>{
 const start=Date.parse(iso),spin=format==='Test'?-6:venue==='SCG'?6:0
 const date=new Date(start).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+' IST'
 return {id,start,venue,name,format,date,spin,pitch:spin<0?'Seam movement':spin?'Spin grip':format==='T20I'?'Quick outfield':'Even bounce',
 sides:[team(a,format),team(b,format)]}
})
// No scores are collected. Limit Tests to daily sessions, excluding nights.
export function active(g,now=Date.now()){
 const hours=(now-g.start)/3600000
 return hours>=0&&(g.format==='Test'?hours<120&&hours%24<7.5:hours<(g.format==='ODI'?9:4))
}
export const live=(now=Date.now())=>games.filter(g=>active(g,now))
export const practice=(now=Date.now())=>games.find(g=>g.start>now)??games[0]

