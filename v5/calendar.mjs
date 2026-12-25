import {dayNumber} from './game.mjs'
import {boards} from './boards.mjs'
import updates from './updates.json' with {type:'json'}
export const bigbash='https://www.bigbash.com.au/matches'
const clubs='https://www.cricket.com.au/news/4440305/every-squad-updated-lists-big-bash-2026-27-bbl16-ins-and-outs-player-movement-strikers-heat-hurricanes-renegades-stars-scorchers-sixers-thunder'
const teams=[
  ["STR","Adelaide Strikers","#5cbeff","Lachie Bangs|Alex Carey|Mark Chapman|Mackenzie Harvey|Thomas Kelly|Nathan McAndrew|Harry Nielsen|Mitch Perry|Lloyd Pope|Haris Rauf|Jason Sangha|Liam Scott|Harjas Singh|Matt Short|Ben Stokes|Tom Straker|Henry Thornton|Jerrssis Wadia","PWBBBPWPSPBABTAPPT"],
  ["HEA","Brisbane Heat","#35ece5","Tom Balkin|Xavier Bartlett|Max Bryant|Tom Curran|Lachlan Hearne|Bevon Jacobs|Spencer Johnson|Usman Khawaja|Marnus Labuschagne|Matt Kuhnemann|Nathan McSweeney|Michael Neser|Oli Patterson|Jimmy Peirson|Matthew Renshaw|Tim Robinson|Gurinder Sandhu|Callum Vidler|Hugh Weibgen|Jack Wildermuth","PPBABBPBBSBAPWBBPPBA"],
  ["HUR","Hobart Hurricanes","#c196ff","Marcus Bean|Iain Carlisle|Nikhil Chaudhary|Tim David|Nathan Ellis|Cameron Gannon|Nick Hobson|Shai Hope|Rishad Hossain|Ben McDermott|Riley Meredith|Mitch Owen|Will Prestwidge|Billy Stanlake|Tim Ward|Jake Weatherald|Beau Webster|Adam Zampa","PPTBPPBWSWPAPPBBAS"],
  ["REN","Melbourne Renegades","#ff535b","Michael Archer|Jonny Bairstow|Jason Behrendorff|Michael Bracewell|Josh Brown|Harry Dixon|Brendan Doggett|Sam Elliott|Jake Fraser-McGurk|Matt Hennig|Caleb Jewell|Chris Lynn|Ben Manenti|Ollie Peake|Mustafizur Rahman|Tom Rogers|Callum Stow|Will Sutherland","PWPTBBPPBBBBTBPPSA"],
  ["STA","Melbourne Stars","#35dc96","Finn Allen|Austin Anlezark|Liam Blackford|Hilton Cartwright|Sam Harper|Liam Hatcher|Campbell Kellaway|Blake Macdonald|Glenn Maxwell|Todd Murphy|Jamie Overton|Craig Overton|Tom Rogers|Peter Siddle|Matthew Spoors|Mark Steketee|Marcus Stoinis|Mitch Swepson|Paul Walter|Tom Whitney|Mac Wright","BPWBWPBBTSAPBPTPASAPB"],
  ["SCO","Perth Scorchers","#ff852b","Ashton Agar|Mahli Beardman|Cooper Connolly|Brody Couch|Zak Crawley|Joel Curtis|Aneurin Donald|Albert Esterhuysen|Sam Fanning|Aaron Hardie|Calvin Harrison|Mitch Marsh|Will Malajczuk|Lance Morris|Joel Paris|Jhye Richardson|Ashton Turner|Corey Wasley","TPTPBWBPBASABPPPBB"],
  ["SIX","Sydney Sixers","#ff64aa","Sean Abbott|Jafer Chohan|Joel Davies|Ollie Davies|Ben Dwarshuis|Jack Edwards|Bryce Jackson|Chris Jordan|Hayden Kerr|Riley Kingsell|Fergus O'Neill|Josh Philippe|Corey Rocchiccioli|Jake Scott|Tim Seifert|Lachlan Shaw|Jordan Silk|Steve Smith","PSTBPAPPABPWSBWBBB"],
  ["THU","Sydney Thunder","#b6eb46","Wes Agar|Cameron Bancroft|James Bazley|Trent Boult|Sam Billings|Hugo Burdon|Lockie Ferguson|Matt Gilkes|Chris Green|Ryan Hadley|Harry Hoekstra|Sam Konstas|Nic Maddinson|Aidan O'Connor|Will Salzmann|Daniel Sams|Tanveer Sangha|David Warner","PBAPWBPWTPPBBAPASB"],
]
const games=[
  [12,26,"SIX","HEA","SCG","07:05"],
  [13,26,"SCO","STA","Optus Stadium","10:15"],
  [14,27,"THU","REN","ENGIE Stadium","08:15"],
  [15,28,"HEA","STR","The Gabba","08:15"],
  [16,29,"HUR","STA","Ninja Stadium","08:15"],
  [17,30,"SCO","THU","Optus Stadium","08:15"],
  [18,31,"STR","STA","Adelaide Oval","08:15"],
  [19,1,"REN","SIX","MCG","05:00"],
  [20,1,"HEA","HUR","The Gabba","08:15"],
  [21,2,"THU","SCO","ENGIE Stadium","08:15"],
  [22,3,"SIX","STR","Manuka Oval","08:15"],
  [23,4,"STA","REN","MCG","07:05"],
  [24,4,"SCO","HEA","Optus Stadium","10:15"],
  [25,5,"HUR","THU","Ninja Stadium","08:15"],
  [26,6,"STR","REN","Adelaide Oval","08:15"],
  [27,7,"STA","SIX","MCG","08:15"],
  [28,8,"HEA","SCO","The Gabba","08:15"],
  [29,9,"HUR","STR","University of Tasmania Stadium","08:15"],
  [30,10,"SIX","SCO","SCG","03:10"],
  [31,10,"REN","HEA","Junction Oval","08:15"],
  [32,11,"THU","STA","Manuka Oval","08:15"],
  [33,12,"STR","HUR","Adelaide Oval","08:15"],
  [34,13,"SCO","REN","Optus Stadium","08:15"],
  [35,14,"STA","HUR","MCG","08:15"],
  [36,15,"SIX","THU","SCG","08:15"],
  [37,16,"STR","SCO","Adelaide Oval","05:00"],
  [38,16,"REN","STA","MCG","08:15"],
  [39,17,"HUR","SIX","Ninja Stadium","02:40"],
  [40,17,"HEA","THU","The Gabba","09:15"]
]
teams.push(
  ["IND","India","#5daaff","Abhishek Sharma|Vaibhav Sooryavanshi|Tilak Varma|Shreyas Iyer|Axar Patel|Shahbaz Ahmed|Naman Dhir|Shivam Dube|Ishan Kishan|Prabhsimran Singh|Varun Chakaravarthy|Arshdeep Singh|Prince Yadav|Mohammed Siraj|Gurnoor Brar","BBBBTTTAWWSPPPP"],
  ["SL","Sri Lanka","#f6c441","Kusal Mendis|Pathum Nissanka|Lahiru Udara|Sineth Jayawardena|Kamindu Mendis|Chamindu Wickramasinghe|Dasun Shanaka|Janith Liyanage|Vijayakanth Viyaskanth|Tharindu Rathnayake|Maheesh Theekshana|Dushmantha Chameera|Binura Fernando|Nuwan Thushara|Eshan Malinga","WBWBTAAASSSPPPP"],
  ["INDO","India","#5daaff","Shreyas Iyer|Virat Kohli|Rohit Sharma|Ishan Kishan|Ruturaj Gaikwad|Tilak Varma|Kumar Kushagra|Axar Patel|Naman Dhir|Nitish Kumar Reddy|Prasidh Krishna|Arshdeep Singh|Mohammed Siraj|Gurnoor Brar|Kuldeep Yadav","BBBWBBWTTAPPPPS"],
  ["ZIM","Zimbabwe","#fc6262","Sikandar Raza|Brian Bennett|Ryan Burl|Ben Curran|Brad Evans|Innocent Kaia|Wessly Madhevere|Tadiwanashe Marumani|Wellington Masakadza|Ernest Masuku|Blessing Muzarabani|Antum Naqvi|Newman Nyamhuri|Brendan Taylor|Tafadzwa Tsiga","TBTBABTWSPPTPWW"],
  ["SAW","South Africa Women","#4cd2ad","Laura Wolvaardt|Anneke Bosch|Tazmin Brits|Nadine de Klerk|Annerie Dercksen|Sinalo Jafta|Marizanne Kapp|Ayabonga Khaka|Yasmeen Khan|Eliz-Mari Marx|Nonkululeko Mlaba|Seshnie Naidu|Kayla Reyneke|Tumi Sekhukhune|Chloé Tryon|Faye Tunnicliffe","BBBAAWAPBASSTPTW"],
  ["INW","India Women","#5daaff","Smriti Mandhana|Shafali Verma|Jemimah Rodrigues|Harmanpreet Kaur|Niki Prasad|Richa Ghosh|G. Kamalini|Anushka Sharma|Deepti Sharma|Sree Charani|Prema Rawat|Amanjot Kaur|Kranti Gaud|Nandni Sharma|Renuka Singh Thakur|Arundhati Reddy|Sayali Satghare","BBBBBWWTTSSAPPPPA"],
  ["SA","South Africa","#4cd2ad","Temba Bavuma|Marques Ackerman|David Bedingham|Corbin Bosch|Tony de Zorzi|Zubayr Hamza|Simon Harmer|Marco Jansen|Keshav Maharaj|Aiden Markram|Wiaan Mulder|Anrich Nortje|Lhuan-dré Pretorius|Kagiso Rabada|Ryan Rickelton","BBBABBSASBAPWPW"],
  ["ENG","England","#ff6389","Joe Root|Jofra Archer|Gus Atkinson|Sonny Baker|Harry Brook|Brydon Carse|Sam Cook|Jordan Cox|Ben Duckett|Emilio Gay|Dan Lawrence|Liam Patterson-White|Ollie Robinson|Jamie Smith|Asa Tribe","BPPPBPPWBBBTPWB"]
)
const [india,england,women,zim,sl,zimbabwe,wIndia,engTest,saTest]=["https://www.bcci.tv/news/article/fixtures-unveiled-for-team-india-s-international-home-season-2026-27","https://www.ecb.co.uk/news/4455456","https://www.icc-cricket.com/news/south-africa-name-multi-format-squads-for-india-home-series","https://www.bcci.tv/news/article/indias-squad-for-zimbabwe-odi-series-is-announced","https://www.icc-cricket.com/news/sri-lanka-name-white-ball-squads-for-india-tour?appview=true","https://www.icc-cricket.com/tournaments/icc-cricket-world-cup-2027/news/zimbabwe-name-squad-for-odi-series-in-india","https://www.bcci.tv/news/article/indias-womens-squad-for-all-format-tour-of-south-africa-announced","https://www.icc-cricket.com/tournaments/world-test-championship/news/england-reshuffle-squad-on-eve-of-first-south-africa-test","https://www.icc-cricket.com/tournaments/world-test-championship/news/south-africa-name-test-squad-for-england-series?appview=true"]
const role={S:'SPIN',B:'BAT',W:'WK',P:'PACE',A:'AR-P',T:'AR-S'}
const questions={
 STR:['Which Adelaide keeper was named in the Boxing Day Test XI?', 'Alex Carey'],
 HEA:['Which Heat batter made 58 not out in the 2023 ODI World Cup final?', 'Marnus Labuschagne'],
 HUR:['Which Hurricanes leg-spinner dismissed Jasprit Bumrah lbw in the 2023 World Cup final?', 'Adam Zampa'],
 REN:['Which former Brisbane Heat batter joined the Renegades from Adelaide for BBL 16?', 'Chris Lynn'],
 STA:['Which Stars recruit opened for Perth before switching clubs this season?', 'Finn Allen'],
 SCO:['Which Perth all-rounder batted at three for Australia in the 2023 ODI World Cup final?', 'Mitch Marsh'],
 SIX:['Which Sixers batter fell lbw to Bumrah for four in the 2023 World Cup final?', 'Steve Smith'],
 THU:['Which Thunder opener fell to Mohammed Shami for 7 in the 2023 World Cup final?', 'David Warner'],
 IND:['Who was named vice-captain of India’s T20I squad against Sri Lanka?', 'Tilak Varma'],
 SL:['Who was named Sri Lanka captain for both white-ball formats on this tour?', 'Kusal Mendis'],
 INDO:['Which keeper was named India’s ODI vice-captain against Zimbabwe?', 'Ishan Kishan'],
 ZIM:['Who leads Zimbabwe’s ODI squad in India?', 'Sikandar Raza'],
 INW:['Who was named India’s T20I vice-captain for this tour?', 'Shafali Verma'],
 SAW:['Who captains the South African T20I squad against India?', 'Laura Wolvaardt'],
 ENG:['Who replaced the injured Ben McKinney in England’s Test squad?', 'Asa Tribe'],
 SA:['Which batter was named captain of the Proteas Test squad?', 'Temba Bavuma']
}
function roster(row,team){
 return row[3].split('|').map((name,i)=>({id:team*50+i,name,team,role:role[row[4][i]]}))
}
function fixture(id,date,time,a,b,venue,label,format,source,refs=[]){
 const sides=[a,b].map(code=>teams.find(row=>row[0]===code))
 const countries=sides.map(t=>t[1])
 return {id,teams:countries,codes:[a==='INDO'?'IND':a,b],colors:sides.map(t=>t[2]),
   start:date+'T'+time+':00Z',venue,label,format,league:format==='BBL'?'Big Bash League':label,
   players:sides.flatMap(roster),source,refs,questions:[questions[a],questions[b]],
   note:(format==='BBL'?'Season squads':'Series squads')+' • 25 Dec 2026'}
}
const dec=n=>'2026-12-'+n,jan=n=>'2027-01-'+String(n).padStart(2,'0')
const bbl=games.map(([n,d,a,b,v,t])=>n===13?boards[0]:fixture('bbl'+n,d>24?dec(d):jan(d),t,a,b,v,'BBL • Match '+n,'BBL',bigbash,[clubs]))
const [,,flashback]=boards
const scg={...boards[1],id:'scg27',start:'2027-01-03T23:30:00Z',label:'Test • Match 4',league:'Sydney Test',venue:'SCG, Sydney',
  note:'Series squads • 25 Dec 2026',questions:[['Who captained Australia in the published series squad?','Pat Cummins'],['Who led New Zealand in the series squad?','Tom Latham']],
  players:[...boards[1].players,...roster(['','','','Brendan Doggett|Sam Konstas|Michael Neser|Matt Renshaw|Mitchell Starc|Mitch Swepson','PBABPS'],0).map(p=>({...p,id:p.id+11}))]}
const pending=(id,date,time,teams,venue,label,format,source)=>({id,date,start:date+'T'+(time||'12:00')+':00Z',unknownTime:!time,teams,venue,label,format,source,players:[]})
const fixtures=[...bbl,boards[1],scg,
 fixture('pune',dec(27),'13:30','IND','SL','Pune','3rd T20I','T20I',india,[sl]),
 ...[3,6,9].map((d,i)=>fixture('zim'+d,jan(d),'08:30','INDO','ZIM',['Kolkata','Hyderabad','Mumbai'][i],'ODI • Match '+(i+1),'ODI',zim,[zimbabwe])),
 ...[26,29,30].map((d,i)=>fixture('women'+d,dec(d),'16:00','SAW','INW',i?'Potchefstroom':'Benoni','T20I • Match '+(i+1),'T20I',women,[wIndia])),
 ...[dec(26),jan(3)].map((d,i)=>fixture('sa'+i,d,i?'08:30':'08:00','SA','ENG',i?'Cape Town':'Centurion','Test • Match '+(i+2),'Test',england,[engTest,saTest])),
 ...[10,13,15].map((d,i)=>pending('eng'+d,jan(d),i===1?'11:30':'08:00',['South Africa','England'],i?'Bloemfontein':'Paarl','ODI • Match '+(i+1),'ODI',england)),
 pending('nagpur',jan(21),'04:00',['India','Australia'],'Nagpur','1st Test','Test',india),
 ...[19,20,23,26].map((d,i)=>pending('bbl'+(41+i),jan(d),null,[['1st place','2nd place'],['3rd place','4th place'],['Qualifier loser','Knockout winner'],['Qualifier winner','Challenger winner']][i],'Venue TBC','BBL • '+['Qualifier','Knockout','Challenger','Final'][i],'BBL',bigbash))]
// Dated overrides keep published squad announcements separate from season lists.
function apply(f){
 const u=updates[f.id]
 if(!u)return f
 const changed={...f,...u}
 if(u.squads)changed.players=u.squads.flatMap(([names,roles],i)=>roster([0,0,0,names,roles],i))
 return changed
}
export const calendar=fixtures.map(apply).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start))
export const playable=[...calendar.filter(f=>f.players.length),flashback]
export const startDay=b=>dayNumber(Date.parse(b.start))
export const endDay=b=>startDay(b)+(b.format==='Test'?4:0)
export function matchDayBoards(day){
 const current=playable.filter(f=>!f.archive&&startDay(f)<=day&&endDay(f)>=day)
 const upcoming=playable.filter(f=>!f.archive&&startDay(f)>day)
 return [...current,...upcoming]
}
export function featured(day){
 const next=matchDayBoards(day)
 if(!next.length)return playable[day%playable.length]
 const nearest=next.filter(f=>startDay(f)===day)
 if(!nearest.length&&startDay(next[0])<day)return next[0]
 const choices=nearest.length?nearest:next.filter(f=>startDay(f)===startDay(next[0]))
 return choices.find(f=>f.id==='bbl13')||choices.find(f=>f.id.startsWith('bbl'))||choices[0]
}
