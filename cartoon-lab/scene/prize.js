// A second articulated prop attaches to the same root, so pickup, bow and return stay in sync.
const duck=group(jewel)
const butter=new T.MeshStandardMaterial({color:0xffc212,roughness:.23,emissive:0xefa000,emissiveIntensity:.34})
const wing=new T.MeshStandardMaterial({color:0xffa306,roughness:.4,emissive:0xed6700,emissiveIntensity:.29})
const tangerine=new T.MeshStandardMaterial({color:0xff4806,roughness:.28,emissive:0xfd4d00,emissiveIntensity:.31})
ball(duck,.013,-.112,0,.325,.199,.224,butter)
ball(duck,-.115,.121,.02,.20,.204,.19,butter)
ball(duck,.268,-.015,0,.111,.071,.109,butter).rotation.z=.78
for(let s of [-1,1]){
 ball(duck,.087,-.105,s*.19,.176,.11,.05,wing).rotation.z=.24
 ball(duck,-.216,.168,s*.145,.036,.042,.035,jet)
 ball(duck,-.228,.18,s*.173,.012,.012,.01,ivory)
}
ball(duck,-.302,.072,.018,.118,.043,.128,tangerine)
ball(duck,-.308,.108,.018,.122,.04,.126,tangerine)
duck.scale.setScalar(.87)
function redraw(t){
 setup(t)
 const isDuck=settings.prop==='duck'
 duck.visible=isDuck;gem.visible=!isDuck;duck.rotation.y=.29+.35*sin(t*2);duck.rotation.z=.068*cos(t*5)
 aura.material.color.set(isDuck?0xffb101:0x00dbff);point.color.set(isDuck?0xffc030:0x00dfff)
 for(const laser of lasers)laser.getObjectByName('front').visible=!!settings.post
 mirrorSwitch.value=settings.reflection?1:0
 if(settings.mode==='orbit'){
  const a=settings.angle*pi/180,x=stageX(t)
  const q=t<5.1?x:x+.38
  view(q+sin(a)*5.2,2.42,cos(a)*5.2,q,t<1.44?1.75:1.32,0,46)
 }
 if(settings.solo){thief.visible=false;for(let l of lasers)l.visible=false}
 drawScene()
 ctx.drawImage(R.domElement,0,0)
 if(!settings.solo)accent(t)
}
window.frame=t=>{redraw(t);return out.toDataURL('image/jpeg',.965).split(',')[1]}
