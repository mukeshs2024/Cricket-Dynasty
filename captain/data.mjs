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
 order.forEach((p,i)=>p.cost=i<2?12:i<5?10:i<8?9:i<11?8:7)
 return {code,name,base,trim,ink,players}
}
const india=(r,s)=>side('IND','India','#1769e0','#ff882d','#fff',r,s)
const aus=(r,s)=>side('AUS','Australia','#ffcf27','#075743','#07382e',r,s)
export const games=[
 {format:'ODI',name:'World Cup final',venue:'Ahmedabad',date:'19 Nov 2023',basis:'2023 World Cup totals',pitch:'Even bounce',spin:0,
 sides:[
 india('Rohit Sharma/B90|Shubman Gill/B86|Virat Kohli/B94|Shreyas Iyer/B84|KL Rahul/W86|Ravindra Jadeja/T76,86|Shardul Thakur/A61,73|Jasprit Bumrah/P94,25|Mohammed Siraj/P86,22|Kuldeep Yadav/S89,31|Mohammed Shami/P91,34|Ravichandran Ashwin/S81,54|Ishan Kishan/W78|Prasidh Krishna/P73,18|Suryakumar Yadav/B80',{'Virat Kohli':765,'Rohit Sharma':597,'Shreyas Iyer':530,'KL Rahul':452,'Mohammed Shami':-24,'Jasprit Bumrah':-20,'Ravindra Jadeja':-16}),
 aus('Pat Cummins/P88,59|Steve Smith/B87|Alex Carey/W76|Josh Inglis/W81|Sean Abbott/P74,49|Cameron Green/A77,74|Josh Hazlewood/P88,22|Travis Head/B94|Marnus Labuschagne/B83|Mitchell Marsh/A85,65|Glenn Maxwell/T93,74|Marcus Stoinis/A79,71|David Warner/B89|Adam Zampa/S88,30|Mitchell Starc/P91,48',{'David Warner':535,'Mitchell Marsh':441,'Adam Zampa':-23,'Josh Hazlewood':-16})]},
 {format:'Test',name:'World Test final',venue:'The Oval',date:'7 Jun 2023',basis:'2021–23 WTC cycle',pitch:'Seam movement',spin:-7,
 sides:[
 side('IND','India','#f9fbff','#1257d7','#123c94','Rohit Sharma/B88|Ravichandran Ashwin/S90,64|KS Bharat/W71|Shubman Gill/B81|Ravindra Jadeja/T80,90|Virat Kohli/B93|Ishan Kishan/W73|Cheteshwar Pujara/B84|Axar Patel/T70,82|Ajinkya Rahane/B82|Mohammed Shami/P90,36|Mohammed Siraj/P87,21|Shardul Thakur/A60,78|Jaydev Unadkat/P72,38|Umesh Yadav/P77,37',{'Ravichandran Ashwin':-61}),
 side('AUS','Australia','#fffdf2','#116044','#104331','Pat Cummins/P95,52|Scott Boland/P88,25|Alex Carey/W83|Cameron Green/A80,77|Marcus Harris/B71|Michael Neser/P78,50|Travis Head/B93|Usman Khawaja/B91|Marnus Labuschagne/B90|Nathan Lyon/S88,32|Josh Inglis/W72|Todd Murphy/S77,24|Steve Smith/B96|Mitchell Starc/P89,49|David Warner/B82',{'Usman Khawaja':1608,'Marnus Labuschagne':1509,'Nathan Lyon':-83})]},
 {format:'BBL',name:'Big Bash • Match 12',venue:'SCG, Sydney',date:'26 Dec 2026 · 12:35 pm IST',basis:'BBL 15 club leaders',pitch:'Spin grip',spin:6,
 sides:[
 side('SIX','Sydney Sixers','#ff4099','#080b14','#110b18',"Sean Abbott/P86,54|Jafer Chohan/S75,23|Joel Davies/T72,74|Ollie Davies/B79|Ben Dwarshuis/P85,48|Jack Edwards/A75,82|Bryce Jackson/P72,23|Chris Jordan/P83,43|Hayden Kerr/A72,76|Riley Kingsell/B70|Fergus O'Neill/P80,32|Josh Philippe/W85|Corey Rocchiccioli/S76,32|Jake Scott/B70|Tim Seifert/W88|Lachlan Shaw/B72|Jordan Silk/B80|Steve Smith/B90",{'Jack Edwards':-19,'Steve Smith':299}),
 side('HEA','Brisbane Heat','#26d4dd','#101629','#041735',"Tom Balkin/P71,25|Xavier Bartlett/P85,47|Max Bryant/B84|Tom Curran/A77,81|Lachlan Hearne/B71|Bevon Jacobs/B81|Spencer Johnson/P88,24|Usman Khawaja/B83|Marnus Labuschagne/B84|Matt Kuhnemann/S83,23|Nathan McSweeney/B79|Michael Neser/A82,62|Oli Patterson/P72,29|Jimmy Peirson/W79|Matthew Renshaw/B84|Tim Robinson/B80|Gurinder Sandhu/P76,28|Callum Vidler/P74,20|Hugh Weibgen/B73|Jack Wildermuth/A72,76",{'Matthew Renshaw':324,'Xavier Bartlett':-15})]},
 {format:'T20I',name:'Third T20I',venue:'Pune',date:'27 Dec 2026 · 7 pm IST',basis:'Selected Dec 2026 series performances',pitch:'Quick outfield',spin:0,
 sides:[india('Abhishek Sharma/B94|Vaibhav Sooryavanshi/B89|Tilak Varma/B87|Shreyas Iyer/B84|Axar Patel/T79,85|Shahbaz Ahmed/T72,77|Naman Dhir/T79,63|Shivam Dube/A86,67|Ishan Kishan/W88|Prabhsimran Singh/W79|Varun Chakaravarthy/S92,19|Arshdeep Singh/P90,26|Prince Yadav/P76,25|Mohammed Siraj/P84,22|Gurnoor Brar/P74,22',{'Ishan Kishan':82,'Axar Patel':-4}),
 side('SL','Sri Lanka','#15419e','#ffd13c','#fff','Kusal Mendis/W89|Pathum Nissanka/B94|Lahiru Udara/W76|Sineth Jayawardena/B75|Kamindu Mendis/T85,65|Chamindu Wickramasinghe/A76,71|Dasun Shanaka/A82,72|Janith Liyanage/A77,66|Vijayakanth Viyaskanth/S76,21|Tharindu Rathnayake/S79,32|Maheesh Theekshana/S89,25|Dushmantha Chameera/P84,28|Binura Fernando/P78,22|Nuwan Thushara/P82,23|Eshan Malinga/P80,20',{'Kamindu Mendis':36})]}
]
