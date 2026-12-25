// Role tags describe game assignments. Runs and wickets only exist on scorecard boards.
function squad(team, list){
  return list.split('|').map((row,i)=>{
    const [name,role,r,w]=row.split(':')
    return {id:team*50+i,team,name,role,...(r==null?{}:{runs:+r,wickets:+w})}
  })
}
export const boards=[
  {id:'bbl13',league:'Big Bash League',label:'BBL • Match 13',format:'T20',venue:'Perth Stadium',start:'2026-12-26T10:15:00Z',
   teams:['Perth Scorchers','Melbourne Stars'],codes:['SCO','STA'],colors:['#ff852b','#35dc96'],
   note:'Both 14-player squads • 25 Dec 2026',source:'https://www.cricket.com.au/news/4627877/perth-scorchers-v-melbourne-stars-big-bash-league-bbl16-match-preview-venue-team-news-how-to-watch-broadcast-get-tickets',
   players:[
    ...squad(0,'Ashton Turner:BAT|Ashton Agar:AR-S|Mahli Beardman:PACE|Cooper Connolly:AR-S|Zak Crawley:BAT|Joel Curtis:WK|Aneurin Donald:BAT|Albert Esterhuysen:PACE|Aaron Hardie:AR-P|Calvin Harrison:SPIN|Will Malajczuk:BAT|Mitch Marsh:AR-P|Lance Morris:PACE|Jhye Richardson:PACE'),
    ...squad(1,'Peter Siddle:PACE|Finn Allen:BAT|Austin Anlezark:PACE|Hilton Cartwright:BAT|Sam Harper:WK|Liam Hatcher:PACE|Blake Macdonald:BAT|Glenn Maxwell:AR-S|Hamish McKenzie:SPIN|Craig Overton:PACE|Jamie Overton:AR-P|Tom Rogers:BAT|Matthew Spoors:AR-S|Mac Wright:BAT')
   ]},
  {id:'mcg26',league:'Boxing Day Test',label:'Test • Match 3',format:'Test',venue:'MCG, Melbourne',start:'2026-12-25T23:30:00Z',
   teams:['Australia','New Zealand'],codes:['AUS','NZ'],colors:['#ffca43','#dde4f0'],
   note:'Australia XI • NZ series squad • 25 Dec 2026',source:'https://www.cricket.com.au/news/4627966/pat-cummins-australia-xi-boxing-day-test-mcg-konstas-weatherald-renshaw-starc-injuries-melbourne-new-zealand-tom-latham',
   players:[
    ...squad(0,'Jake Weatherald:BAT|Travis Head:BAT|Jack Clayton:BAT|Steve Smith:BAT|Cameron Green:AR-P|Josh Inglis:BAT|Alex Carey:WK|Pat Cummins:PACE|Todd Murphy:SPIN|Scott Boland:PACE|Josh Hazlewood:PACE'),
    ...squad(1,"Tom Latham:BAT|Tom Blundell:WK|Devon Conway:BAT|Jacob Duffy:PACE|Matt Fisher:PACE|Dean Foxcroft:AR-S|Matt Henry:PACE|Kyle Jamieson:PACE|Daryl Mitchell:BAT|Henry Nicholls:BAT|Will O'Rourke:PACE|Glenn Phillips:AR-S|Michael Rae:PACE|Rachin Ravindra:AR-S|Nathan Smith:AR-P|Will Young:BAT|Mitchell Santner:AR-S")
   ]},
  {id:'final23',league:'World Cup Final',label:'ODI • Flashback',format:'ODI',venue:'Ahmedabad',start:'2023-11-19T08:30:00Z',
   teams:['India','Australia'],codes:['IND','AUS'],colors:['#5daaff','#ffca43'],archive:true,
   note:'Both playing XIs • Final scorecard',source:'https://www.bcci.tv/matches/092337b2-25ac-47b5-b4b7-d40447f16c4a/india-vs-australia/scorecard',
   players:[
    ...squad(0,'Rohit Sharma:BAT:47:0|Shubman Gill:BAT:4:0|Virat Kohli:BAT:54:0|Shreyas Iyer:BAT:4:0|KL Rahul:WK:66:0|Ravindra Jadeja:AR-S:9:0|Suryakumar Yadav:BAT:18:0|Mohammed Shami:PACE:6:1|Jasprit Bumrah:PACE:1:2|Kuldeep Yadav:SPIN:10:0|Mohammed Siraj:PACE:9:1'),
    ...squad(1,'David Warner:BAT:7:0|Travis Head:BAT:137:0|Mitchell Marsh:AR-P:15:0|Steve Smith:BAT:4:0|Marnus Labuschagne:BAT:58:0|Glenn Maxwell:AR-S:2:1|Josh Inglis:WK:0:0|Mitchell Starc:PACE:0:3|Pat Cummins:PACE:0:2|Adam Zampa:SPIN:0:1|Josh Hazlewood:PACE:0:2')
   ]}
]
