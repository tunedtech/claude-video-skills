const ink='#131224',snow='#fffbe9'
let c
function set(a){c=a;c.lineCap='round';c.lineJoin='round'}
function paint(f,s=ink,w=3.6){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function egg(x,y,w,h,f,s=ink,d=3.6,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,tau);paint(f,s,d)}
function shape(str,f,s=ink,w=3.6){let p=new Path2D(str);if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}return p}
function line(p,s=ink,w=4.2){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));paint(false,s,w)}
function tr(x,y,r,fn){c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
function grad(x,y,x2,y2,...a){let k=c.createLinearGradient(x,y,x2,y2);a.forEach((v,i)=>k.addColorStop(i/(a.length-1),v));return k}
function sphere(x,y,r,...a){let k=c.createRadialGradient(x,y,r*.08,x,y,r);a.forEach((v,i)=>k.addColorStop(i/(a.length-1),v));return k}
function shell(p,x,y,w,h,scale=310){
 const cv=canvas(Math.round(w*scale),Math.round(h*scale)),tx=texture(cv)
 tx.generateMipmaps=false;tx.minFilter=T.LinearFilter
 let m=new T.MeshBasicMaterial({map:tx,alphaTest:.4,side:T.DoubleSide,fog:true})
 let k=mesh(planeG,m,p,x,y,0,w,h,1,true);k.receiveShadow=false
 return function(cb){
 set(cv.getContext('2d'));c.resetTransform();c.clearRect(0,0,cv.width,cv.height);c.setTransform(cv.width/w/100,0,0,cv.height/h/100,cv.width*(.5-x/w),cv.height*(.5+y/h));cb();tx.needsUpdate=true
 }
}
function pose(t,list){let i=1;while(i<list.length-1&&list[i][0]<t)i++
 let a=list[i-1],b=list[i];let p=ss((t-a[0])/(b[0]-a[0]))
 return a.slice(1).map((v,j)=>mix(v,b[j+1],p))}
function head(t,turn,tilt,blink,look,wow,smile,back,sweat){
 let stripe=grad(-49,-18,47,8,'#5e749a','#222e49','#111427','#434763')
 egg(0,0,50.5,49,sphere(-18,-17,73,'#fffef1','#fff5d7','#e6b9a4','#9a7992'),ink,3.8)
 if(!back){
 c.save();c.beginPath();c.ellipse(0,0,49,47,0,0,tau);c.clip()
 let dx=turn*11
 c.save();c.translate(dx,0)
 shape('M-71 -7 Q-34 -24 0 -17 Q32 -22 69 -10 L73 7 Q45 6 36 15 Q26 28 10 18 Q0 11 -10 18 Q-25 28 -37 14 Q-46 6 -65 7Z',grad(-21,-20,8,22,'#293047','#171627','#0c0b19'),ink,2.5)
 for(let s of [-1,1]){
 let x=s*17
 let by=5-wow*2
 if(blink<.82){
 tr(x,by,-s*(.14*(1-wow)),()=>{
 c.scale(1,max(.15,1-blink))
 egg(0,0,13.2+wow,10.6+wow*4,'#fffefd',null)
 let ex=max(-6.5,min(6.5,look*5)),ey=tilt*4
 egg(ex,ey,5.1-wow*1.1,7-wow*2,ink,null)
 egg(ex-1.2,ey-2.4,1.66,1.65,'white',null)
 })
 }else shape('M'+(x-10)+' 5 q10 -7 20 0',null,'#f5f8ff',3)
 tr(x,-7-wow*6,s*(-.37+.63*wow+.14*smile),()=>{
 shape('M-12 0 Q-2 -5 11 -1',null,ink,5.5)
 shape('M-10 -2 Q-3 -4 4 -3',null,'#58617d',1.25)
 })
 egg(s*29,22,7,2.6,'#eb967465',null)
 }
 if(wow>.52)egg(0,29,4.2*wow+1.5,6*wow,ink,ink,1)
 else if(smile<-.5)shape('M-12 32 Q0 23 12 32 Q0 40 -12 32','#fffef6',ink,2.2)
 else shape('M-10 27 Q0 '+(28+smile*11)+' 12 '+(26-smile*2),null,ink,3.1)
 c.restore();c.restore()
 }else{egg(0,0,49,48,stripe,ink,3.8);shape('M-48 6 Q0 -1 47 6 L45 15 Q0 9 -46 16Z',ink,null)}
 shape('M-50 -19 C-54 -45 -37 -66 -10 -65 Q-6 -70 5 -67 C39 -66 53 -47 50 -21 Q0 -34 -50 -19Z',stripe)
 shape('M-42 -39 Q-30 -58 -12 -58 M-44 -34 L-42 -36',null,'#9eb0ce',2.8)
 for(let i=-3;i<4;i++)shape('M'+i*11+' -34 q'+(-i*2)+' -19 '+(-i*6)+' -25',null,'#080b203d',2.1)
 let cap=shape('M-53 -9 Q-58 -18 -52 -32 Q-5 -45 50 -33 Q57 -21 52 -12 Q0 -21 -53 -9Z',grad(-50,-26,55,-23,'#7589b0','#293b5e','#191e36','#3b4867'),ink,3.6)
 c.save();c.clip(cap);for(let i=-52;i<53;i+=5)line([[i,-40],[i-1.8,-8]],'#040d295e',1.75);c.restore()
 shape('M-46 -29 Q-22 -35 1 -34',null,'#d0ebff8a',1.8)
 if(!back)tr(-29+turn*10,-23,-.13,()=>{shape('M-8 -8 H8 V9 H-8 Z','#ff3b28',ink,1.8);line([[-4,-1],[4,-1]],'#ffd789',2)})
 if(sweat>0&&!back){c.globalAlpha=sweat;let x=turn>0?-43:43;tr(x,2+sin(t*5)*6,-.17,()=>{shape('M0 -9 Q12 8 1 10 Q-10 9 0 -9','#78d9ff',ink,2);egg(-1,5,1.6,2.4,'white',null)});c.globalAlpha=1}
}
function glove(x,y,r=0,s=1,palm=false){
 tr(x,y,r,()=>{c.scale(s,1);egg(0,0,8.6,9.6,grad(-6,-5,7,8,'#566589','#181b32'),ink,2.55)
 egg(-5,-4,4.85,4.9,'#2b334b',ink,1.4)
 shape('M-4 -6 Q0 -10 5 -5',null,'#b0d8ee',1.3)
 if(palm)line([[-4,4],[4,4]],'#090d20',1.4)})
}
function elbow(a,b,d,l){
 let x=b[0]-a[0],y=b[1]-a[1],r=Math.hypot(x,y)||.01,q=sqrt(max(0,l*l-r*r/4))
 return [(a[0]+b[0])/2-d*y*q/r,(a[1]+b[1])/2+d*x*q/r]
}
function limb(a,b,d,l,r=6){
 let e=elbow(a,b,d,l);line([a,e,b],ink,r);line([a,e,b],'#3e3c56',r*.25)
}
function shoe([x,y],r,s){
 tr(x,y,r,()=>{shape('M-6 -4 Q2 -8 10 -4 Q21 0 18 5 L-6 5Z','#222037',ink,2.7);line([[-3,4],[15,4]],'#65819c',1.5)})
}
let thief=group(),body=shell(thief,0,1.6,4.2,4.34,380),pool=shadow(thief,0,0,2.6,1.38,.96),feet=[shadow(thief,0,0,.75,.43,.87),shadow(thief,0,0,.75,.43,.87)]
function stageX(t){
 if(t<=3.1)return -10.9+2.12*t
 if(t<5.27){let p=(t-3.1)/2.17;return -4.328+3.278*(1-(1-p)**1.4)}
 return -1.05
}
function animateThief(t,angle){
 const x=stageX(t),bob=sin(15*t),back=angle>1.63
 thief.position.set(x,0,0);thief.rotation.y=angle
 let jump=cl((t-.29)/1.01),h=4*jump*(1-jump)*99
 let duck=S(1.35,1.79,t)-S(2.44,2.79,t),slide=S(2.68,3.37,t)-S(4.7,5.61,t)
 let bow=S(17.39,17.98,t)-S(18.35,18.9,t),lean=(S(5.67,6.63,t)-S(7.1,7.94,t))+(S(18.72,19.49,t)-S(19.72,20.3,t))
 let flying=S(.26,.55,t)-S(1.09,1.37,t),run=1-S(2.63,3.17,t),shock=S(12.14,12.32,t)-S(16.97,17.49,t)
 let hip=67+h+2.6*bob*run+1.65*sin(t*4)-16*bell(t,.25,.12)-17*bell(t,1.37,.14)-34*duck-48*slide-9*lean-6*bow+11*bell(t,12.31,.115)
 let rot=.155*run-.23*flying+.7*duck-1.195*slide+.185*lean-1.01*bow-.18*shock+.015*sin(t*4)
 let headPos=[sin(rot)*105,-hip-105*cos(rot)]
 let neck=[sin(rot)*58,-hip-58*cos(rot)]
 let hold=S(6.29,7.00,t)-S(19.61,20.16,t)
 let lifted=S(6.97,8.12,t)-S(18.99,19.595,t)
 let lift2=S(8.18,8.92,t)-S(12.04,12.34,t)
 let a=S(12.09,12.42,t)-S(16.93,17.32,t)
 let gemX=.13-lifted*(.437-.008*lift2)+.072*a-.46*bow,gemY=1.737+lifted*(.37+.21*lift2-.23*a+.036*sin(t*4))-.32*bow
 if(settings.prop==="duck")gemX+=.159*lifted
 jewel.position.set(gemX,gemY,.045+.017*lifted)
 gem.rotation.y=.13+t*.38+lifted*.93;gem.rotation.z=.1*lifted*sin(3*t)
 let turn=.8-.52*slide-.73*S(9.69,10.3,t)-.98*S(10.46,10.69,t)+1.71*S(11.1,11.47,t)-.69*S(12.04,12.34,t)+.53*lean-.91*bow
 let look=turn-.65*S(15.5,16.8,t)+.69*S(18.63,19.4,t)-.72*S(19.76,20.14,t)+.64*S(8.15,8.98,t)-.64*S(10.14,10.35,t)
 let eye=max(-1,min(1,-.34*run+.69*lean-.78*slide-.84*lift2+.8*bow+.75*S(19.44,19.79,t)-1*S(19.8,20.25,t)))
 let smile=.26*run-.84*duck-.99*slide+.96*lift2+.8*bow-.9*lean-.74*S(19.61,19.91,t)+1.59*S(20.06,20.38,t)
 let blink=0;for(let b of [1.37,2.75,5.45,7.12,9.55,10.6,11.11,12.12,16.75,17.98,18.52,19.89,20.78])blink+=bell(t,b,.052)
 let leg=[],hand=[]
 for(let j=0;j<2;j++){
 let s=j*2-1,phase=(t*2.71+j*.5+.45)%1
 let reach=phase<.5?19-38*phase*2:-19+38*ss(2*phase-1)
 let heel=phase<.5?0:16*sin((phase-.5)*tau)
 let flat=1-run
 let px=mix(s*13+reach,s*26,flat),py=-5-heel*run
 px=mix(px,s*42+6,flying);py=mix(py,-h-12-(j?0:18),flying)
 px=mix(px,j?81:50,slide);py=mix(py,j?-8:-14,slide)
 py-=9*bell(t,12.31,.115)
 leg.push([px,py])
 feet[j].position.x=px/100;feet[j].material.opacity=.92*cl(1+py/60)
 let hx=neck[0]+s*25-reach*1.2*run,hy=neck[1]+43+8*sin(phase*tau)*run
 hx=mix(hx,s*72,flying);hy=mix(hy,neck[1]+s*6-12,flying)
 hx=mix(hx,j?41:-46,duck);hy=mix(hy,j?-62:-36,duck)
 hx=mix(hx,j?14:-55,slide);hy=mix(hy,j?-61:-8,slide)
 let hx2=j?(gemX-x)*100-(25-11*lifted):-42,hy2=j?-(gemY-.19*lifted)*100:-100+7*sin(5*t)
 if(j&&settings.prop==="duck"){hx2=(gemX-x)*100-27+23*lifted;hy2=-(gemY-.105-.224*lifted)*100}
 if(settings.loose&&j){hx2=92;hy2=-164} hx=mix(hx,hx2,hold);hy=mix(hy,hy2,hold);if(j&&angle>0){hx=cos(angle)*hx-sin(angle)*10}
 if(!j){let wave=S(19.96,20.4,t);hx=mix(hx,-61+5*cos(t*21),wave);hy=mix(hy,-152+8*sin(t*20),wave);hx=mix(hx,-62,a);hy=mix(hy,-130,a);hx=mix(hx,-47,bow);hy=mix(hy,-74,bow)}
 hand.push([hx,hy])
 }
 pool.material.opacity=.92-h*.005
 body(()=>{
 for(let i=0;i<2;i++){let s=i*2-1
 let pt=[s*11,-hip+2];limb(pt,leg[i],-1,32,6.6);shoe(leg[i],.42*flying*s-.63*slide+run*.12*s,1)}
 function arm(i){
 let s=i*2-1
 let pt=[neck[0]+s*13,neck[1]+8+s*14*sin(rot)]
 limb(pt,hand[i],i?1:-1,33,6.38);glove(...hand[i],s*.52,s)}
 arm(1)
 tr(0,-hip,rot,()=>{
 let coat=shape('M-25 2 Q-26 -36 -16 -64 Q0 -75 19 -61 Q26 -24 24 2 Q-1 9 -25 2Z','#faf2d8',ink,4.8)
 c.save();c.clip(coat)
 for(let i=0;i<4;i++)shape('M-30 '+(-15*i-8)+' q30 10 60 -1',null,'#132441',8.1)
 c.fillStyle=grad(-26,0,27,0,'#eb765346','#fffff100','#00053538','#266ec280');c.fillRect(-28,-69,60,85);c.restore()
 shape('M-25 -9 Q0 -2 24 -10 L25 2 Q0 9 -25 3Z','#192138',ink,2)
 if(!back)shape('M-3 -6 H10 V5 H-3 Z','#ffbd47',ink,1.6)
 let f=sin(11*t)*7
 shape('M-14 -56 Q-42 '+(-69+f)+' -69 '+(-55-f)+' l12 6 -3 9 Q-32 '+(-54+f)+' -12 -45Z','#c01d30',ink,2.8)
 shape('M-23 -62 Q0 -51 25 -66 L23 -49 Q0 -39 -24 -52Z',grad(-25,-57,25,-52,'#f42831','#fe5833','#aa1427'),ink,2.7)
 line([[-21,-56],[-9,-52],[8,-53]],'#ff8c48',2)
 })
 arm(0)
 tr(...headPos,rot*.56+.02*bob*run+shock*.11+.095*lean,()=>head(t,turn,eye,blink,look,shock,smile,back,cl(slide+duck+.6*lean+S(16.2,16.66,t))))
 })
 return {headY:-headPos[1]/100,headX:x+cos(angle)*headPos[0]/100,hip,leg,hand}
}
const pupils=[]
function person(x,z,size,id,teacher=false){
 let obj=group(scene,x,0,z);obj.rotation.y=pi
 let draw=shell(obj,0,1.32,2.16,3.06,225);obj.scale.setScalar(size)
 shadow(obj,0,0,2.3,1.3,.83)
 const coat=['#ffb727','#0587c1','#e5314c','#ff7b1b','#3ca976','#8b4dc9','#ffc72d','#00ada1','#f54970','#1a80b0','#e74035','#5663bf'][id%12],skin=['#fff2da','#f7bd83','#b56a48','#ffd3ad','#ffdeba','#ce794b','#fff4e0'][id%7],hair=['#6b2c22','#162041','#331b27','#f09124','#252039','#70391c','#221533'][id%7]
 pupils.push(t=>{
 const k=t-14.44,ph=id*12.31+t*(9+id%4),cheer=cl(k*2+id*.08),joy=max(0,sin(ph))*cheer,clap=abs(sin(t*(8+id%4)+id*5)),cut=id===0||id===4||id===8
 let up=joy*joy*(teacher?2:9)
 draw(()=>{
 c.translate(0,-up)
 for(let s of [-1,1]){line([[s*12,-58],[s*(16+2*joy),-7]],ink,7.4);egg(s*16,-6,11,6,'#feecd2',ink,3.4)}
 let j=sin(ph*.57)*.084
 tr(0,-64,j,()=>{
 shape('M-38 0 Q-50 -62 -29 -70 H30 Q48 -58 40 1Z',teacher?'#972346':id%2?'#ef5630':'#1497a9')
 shape('M-31 13 L-25 -54 Q0 -69 24 -53 L32 13Z',grad(-33,0,29,-15,coat,coat,'#352852'),ink,4)
 shape('M-29 0 Q0 6 30 0 L32 18 H-30Z','#263d61')
 for(let s of [-1,1]){line([[s*18,-53],[s*25,-12]],ink,10);line([[s*18,-53],[s*25,-12]],'#f3bd6b',5.4)}
 shape('M-18 -54 L0 -34 L20 -54','#fff4e2')
 })
 let a=teacher?-.095:.12*sin(ph*.36)
 tr(1,-163+sin(ph)*2,a,()=>{
 if(id%3===0)for(let s of [-1,1])egg(s*45,-19,19,22,hair)
 if(teacher)egg(31,-42,24,25,hair)
 if(id%5===2)for(let i=0;i<9;i++)egg(cos(i*pi/8)*43,-sin(i*pi/8)*45,21,20,hair,ink,3.1)
 egg(0,0,51,50,sphere(-10,-15,84,'#fffeeb',skin,'#9c5552'))
 if(id%3===1){
 shape('M-52 5 Q-63 -43 -26 -44 L-38 -59 Q-13 -53 -10 -51 L-5 -71 L16 -53 L35 -60 L32 -47 Q57 -38 52 3 L40 -14 L28 -29 Q15 -18 -5 -23 L-1 -33 Q-28 -11 -39 -17Z',hair)
 }else{
 shape('M-50 7 Q-68 -51 -4 -56 Q54 -55 52 7 Q42 1 39 -18 Q21 -10 8 -31 Q-8 -12 -39 -14 Q-40 1 -50 7',hair)
 }
 shape('M-36 -29 Q-31 -39 -12 -42',null,'#fff7bf5c',4.5)
 if(id%4===0&&!teacher){shape('M-52 -27 Q-50 -64 1 -64 Q42 -61 48 -27 Q0 -14 -52 -27Z','#ffd735');egg(9,-25,57,8,'#f6a91f',ink,3.3,-.026)}
 for(let s of [-1,1]){
 if(id%4===1||teacher)egg(s*19,4,16.8,15.4,'#ffffff40',ink,3.1)
 if(id%3===1||sin(ph*.32)>.914)shape('M'+(s*19-8)+' 5 q8 -14 16 0',null,ink,4.6)
 else{egg(s*19,2,5.6,10,ink,null);egg(s*19-1,-2,2.1,2.6,'white',null)}
 egg(s*33,17,8,3,'#ee604981',null)
 }
 if(teacher)shape('M-9 29 Q0 22 11 29',null,ink,3.4)
 else{shape('M-14 20 Q0 24 14 19 Q5 '+(51+5*joy)+' -14 20Z','#5e2435',ink,2.6);egg(1,29,5.3,2.34,'#ff6369',null)}
 })
 for(let s of [-1,1]){
 let a=cut?19:teacher?11:(5+26*clap),y=cut?-135:teacher?-93:-95+joy*4
 if(!cut&&!teacher&&(id===3||id===9)){a=69+sin(ph)*5;y=-167+cos(ph)*8}
 line([[s*24,-100],[s*42,-70],[s*a,y]],ink,7.9)
 egg(s*a,y,8,11,skin,ink,2.8,.22*s)
 }
 if(cut){tr(0,-136,cos(ph*.3)*.11,()=>{
 shape('M-15 -25 Q-16 -29 -11 -29 H11 Q15 -29 15 -24 V23 Q15 28 11 28 H-11 Q-15 28 -15 24 Z',id===0?'#e83a3e':'#196399',ink,3.2)
 egg(-5,-17,6.8,6.8,'#18223b','#dbedff',1.4);egg(-6,-18,2.5,2.5,'#a7cefa',null);egg(7,-18,2,2,'#ffdd71',null)
 if(abs(t-15.69)<.08&&id===0)egg(-5,-16,11,11,'white',null)
 })}
 })
 })
}
for(let i=0;i<6;i++)person(-1.2+(i-2.5)*1.035,6.74,.846+(i%3)*.025,i+6)
for(let i=0;i<5;i++)person(-1.2+(i-2)*.829,5.31+(i%2)*.15,.672+(i%2)*.042,[2,1,0,3,4][i])
person(-3.45,5.96,1.13,11,true)
