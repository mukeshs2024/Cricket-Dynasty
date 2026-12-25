// Structured reports for the project's private Vercel runtime logs.
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).json({error:'POST only'})
 if(req.headers['sec-fetch-site']==='cross-site'||!/^application\/json\b/i.test(req.headers['content-type']||''))return res.status(403).end()
 if(Number(req.headers['content-length'])>4096)return res.status(413).end()
 const {mode,rating,topic,note}=req.body||{}
 if(!['teams','match','draft','rush'].includes(mode)||![1,2,3,4,5].includes(rating)||
 !['Replay','Squad','Batting','Bowling','Bug','Other'].includes(topic)||typeof note!=='string'||note.length>400)return res.status(400).end()
 console.info('CD_FEEDBACK',JSON.stringify({mode,rating,topic,note:note.replace(/[\x00-\x1f]/g,' ').trim()}))
 return res.status(200).json({ok:true})
}
