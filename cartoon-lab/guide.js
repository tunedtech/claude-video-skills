const $=id=>document.getElementById(id)
const hints=['Preview works without installing anything. Only approve changes you understand.','Check the first jump, the duck and the start of the slide before a long render.','Replace the last line with your character, goal and mistaken assumption.','Check the action against your actual recording. Leave room for the surprise.','Try the Duck button first. For a new story, replace this prompt with your first edit.','Replace this note with your own observation. Keep the original to compare.','Use the project copy you like. Only include your own audio.','Optional. A connected service is only needed if you decide to distribute your work.']
let chosen=0;const notes=prompts.map(q=>q[1])
function choose(n){
 notes[chosen]=$('words').value||notes[chosen];chosen=n
 document.querySelectorAll('nav button').forEach((b,i)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',i===n)})
 $('title').textContent=(n+1)+' · '+prompts[n][0];$('words').value=notes[n];$('hint').textContent=hints[n];$('copy').textContent='Copy prompt'
}
prompts.forEach(([title],i)=>{const b=document.createElement('button');b.innerHTML='<b>0'+(i+1)+'</b>'+title;b.onclick=()=>choose(i);document.querySelector('nav').appendChild(b)})
choose(0)
$('copy').onclick=async()=>{let ta=$('words');try{await navigator.clipboard.writeText(ta.value);$('copy').textContent='Copied'}catch{ta.focus();ta.select();$('copy').textContent='Selected';$('hint').textContent='Use Command + C or Ctrl + C to copy the selected text.'}}
