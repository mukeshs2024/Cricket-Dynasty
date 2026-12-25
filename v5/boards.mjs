// Role tags describe game assignments.
function squad(team, list){
  return list.split('|').map((row,i)=>{
    const [name,role]=row.split(':')
    return {id:team*50+i,team,name,role}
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
   questions:[['Who captained the Indian XI in this final?', 'Rohit Sharma'],['Who kept wicket for Australia in this XI?', 'Josh Inglis']],
   note:'Both playing XIs • 19 Nov 2023',source:'https://www.bcci.tv/matches/092337b2-25ac-47b5-b4b7-d40447f16c4a/india-vs-australia/scorecard',
   players:[
    ...squad(0,'Rohit Sharma:BAT|Shubman Gill:BAT|Virat Kohli:BAT|Shreyas Iyer:BAT|KL Rahul:WK|Ravindra Jadeja:AR-S|Suryakumar Yadav:BAT|Mohammed Shami:PACE|Jasprit Bumrah:PACE|Kuldeep Yadav:SPIN|Mohammed Siraj:PACE'),
    ...squad(1,'David Warner:BAT|Travis Head:BAT|Mitchell Marsh:AR-P|Steve Smith:BAT|Marnus Labuschagne:BAT|Glenn Maxwell:AR-S|Josh Inglis:WK|Mitchell Starc:PACE|Pat Cummins:PACE|Adam Zampa:SPIN|Josh Hazlewood:PACE')
   ]}
]
