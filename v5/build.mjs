// Reuse the site's own embedded fonts and artwork, without duplicating the original in Git.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
const v4=readFileSync('index.html','utf8')
mkdirSync('dist/v5',{recursive:true})
const assets=[...v4.matchAll(/data:font\/ttf;base64,([\w+/=]+)/g)].slice(0,3)
assets.push(v4.match(/data:image\/jpeg;base64,([\w+/=]+)/))
;['sport.ttf','inter.ttf','bold.ttf','stadium.jpg'].forEach((file,i)=>writeFileSync('dist/v5/'+file,Buffer.from(assets[i][1],'base64')))
writeFileSync('dist/classic.html',v4)
for(const file of ['chase.html','preview.html','calendar.mjs','updates.json','game.mjs','boards.mjs','solo-engine.mjs','app.mjs','style.css'])copyFileSync('v5/'+file,'dist/v5/'+file)
copyFileSync('v5/preview.html','dist/index.html')
