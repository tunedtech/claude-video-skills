if(!labQuery.has('render')){
 let playing=false,origin=0
 function preview(){
  const at=Number($('time').value)
  redraw(at);$('seconds').textContent=at.toFixed(2)+' s'
  for(let key of ['diamond','duck','movie','orbit'])$(key).classList.toggle('active',[settings.prop,settings.mode].includes(key))
  $('angleRow').hidden=settings.mode!=='orbit';$('deg').textContent=settings.angle+'°'
 }
 function pause(){playing=false;$('play').textContent='▶ Play'}
 function update(){if(!playing)return;const pos=(performance.now()-origin)/1000;$('time').value=pos;preview();if(pos>=21.17)pause();else requestAnimationFrame(update)}
 $('play').onclick=()=>{if(playing){pause();return}playing=true;let at=+$('time').value;origin=performance.now()-(at>21.1?0:at)*1000;$('play').textContent='Pause';requestAnimationFrame(update)}
 $('time').oninput=()=>{pause();preview()}
 for(let key of ['movie','orbit','diamond','duck'])$(key).onclick=()=>{settings[['movie','orbit'].includes(key)?'mode':'prop']=key;preview()}
 $('angle').oninput=()=>{settings.angle=+$('angle').value;preview()}
 $('mirror').onchange=()=>{settings.reflection=$('mirror').checked;preview()}
 $('mirror').checked=settings.reflection
 preview();$('status').hidden=true
}
