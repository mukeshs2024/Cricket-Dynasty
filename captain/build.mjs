import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {games} from './data.mjs'
import {best} from './engine.mjs'
const v=readFileSync('index.html','utf8')
mkdirSync('dist/captain',{recursive:true})
const media=[...v.matchAll(/data:font\/ttf;base64,([\w+/=]+)/g)].slice(0,3)
media.push(v.match(/data:image\/jpeg;base64,([\w+/=]+)/))
;['sport.ttf','inter.ttf','bold.ttf','stadium.jpg'].forEach((name,i)=>writeFileSync('dist/captain/'+name,Buffer.from(media[i][1],'base64')))
for(const name of ['app.mjs','rush.mjs','rush-ui.mjs','feedback.mjs','schedule.mjs','data.mjs','engine.mjs','kit.mjs','style.css','banner.mjs'])copyFileSync('captain/'+name,'dist/captain/'+name)
writeFileSync('dist/captain/lineups.mjs','export default '+JSON.stringify(games.map(g=>g.sides.map((_,i)=>[Infinity,100].map(n=>best(g,i,n).map(p=>p.id))))))
copyFileSync('captain/play.html','dist/play.html')
writeFileSync('dist/index.html',v.replace('</html>','<script type="module" src="/captain/banner.mjs"></script></html>'))
