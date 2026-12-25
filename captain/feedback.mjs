export function feedback(modal,mode){
 modal(`<small>Cricket Dynasty / Feedback</small><h2>Would you play again?</h2>
 <form id="review">
 <div class="actions">${[1,2,3,4,5].map(i=>`<label><input required type="radio" name="rating" value="${i}"><span>${i}</span></label>`).join('')}</div>
 <div class="row"><small>Never</small><small>Definitely</small></div>
 <label>Topic<select name="topic">${['Replay','Squad','Batting','Bowling','Bug','Other'].map(t=>'<option>'+t+'</option>').join('')}</select></label>
 <label>What should change?<textarea maxlength="400" name="note" placeholder="What felt repetitive or went wrong?" rows="4"></textarea></label>
 <p class="fine">Your rating, comment and current mode go to the game team’s temporary server logs. Leave out personal details.</p>
 <button class="go" type="submit">Send feedback</button><p role="status"></p>
 <a href="https://github.com/mukeshs2024/Cricket-Dynasty/issues/new" target="_blank" rel="noopener">File a public issue on GitHub instead ↗</a></form>`)
 const form=document.getElementById('review')
 form.onsubmit=async e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(form))
 const btn=form.querySelector('button'),status=form.querySelector('[role=status]')
 btn.disabled=true;status.textContent='Sending…'
 try{
 const response=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,rating:+data.rating,mode})})
 if(!response.ok||!(await response.json()).ok)throw Error()
 form.innerHTML='<p role="status">Feedback received. Thank you!</p><button type="button" class="go" data-a="close">Back to game</button>'
 }catch{btn.disabled=false;status.textContent='Could not send. Retry or use the public GitHub link.'}
 }
}
