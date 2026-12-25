const brain=require("./signal.cjs")
const {sin,cos,abs,min,max,floor,round,PI,sqrt,hypot,pow,exp,TAU,W,H,FPS,clip,mix,smooth,E,S,rng,rgb,pal,blend,black,white,ink,ivory,hot,light,track,cat,at,Pix,type,tag,status}=require('./pixels.cjs')
const {surface,typing,closeUp}=require('./hand.cjs')
const {section,opening,trees}=require('./nerve.cjs')
const {axonY}=require('./anatomy.cjs')
const end=800/30
function rewind(g,t,f){
 let R=rng(floor(t*40)*707)
 for(let k=0;k<14;k++){
   let y=floor(R()*H),j=round(R()*15-8)
   let start=y*W
   if(k<4){
     for(let h=0;h<6;h++)g.data.copyWithin(start+h*W+12,start+h*W+12+j,start+(h+1)*W-13+j)
   }
   for(let x=0;x<W;x++)if(R()<(k<3?.58:.09))g.data[start+x]=blend(g.data[start+x],R()<.56?white:black,f*.48*R())
 }
 status(g,'REWIND',true)
}
function frame(t){
  if(t<1.84)return surface(t)
  if(t>=12.27&&t<14.3)return brain(t)
  if(t>=14.3&&t<16.7)return typing(t)
  if(t>=22.7&&t<25.17)return closeUp(t)
  if(t>=25.17){
    let q=S(t,25.17,end),g=q<.5?closeUp(24.8-q*3.2):surface(1.31*(1-E(q,.5,1)))
    if(q<.94)rewind(g,t,E(q,0,.1)*E(q,.96,.8));return g
  }
  let g=new Pix(W,H,rgb(0x0c1719))
  let z=track(t,[[1.8,2.35],[2.41,1.04],[2.95,1.02],[4.65,1.09],[6.3,1.15],[6.9,1.1],[7.85,1.67],[9.8,1.72],[10.65,1.32],[12.2,1.25],[13.5,1.46],[14.27,1.73],[16.7,1.97],[17.38,1.17],[19.08,1.25],[19.68,1.62],[20.57,1.67],[21.88,1.02],[22.24,1.03],[22.71,3.6]])
  let cx=track(t,[[1.84,195],[3.05,191],[5.15,199],[7,198],[8.8,190],[10.4,194],[12.41,198],[13.62,265],[14.33,292],[16.65,196],[18.5,191],[20,198],[21.84,192],[22.73,193]])
  let cy=track(t,[[1.84,194],[2.35,239],[5.25,229],[7.15,234],[8.19,208],[9.7,207],[10.98,244],[11.75,261],[12.09,262],[13.0,284],[14.3,319],[16.62,192],[17.43,233],[19.12,231],[19.66,214],[20.66,228],[21.71,241],[22.2,241],[22.72,181]])
  let jig=sin(t*71)*E(t,5.71,5.91)*E(t,6.22,5.93)*2+sin(t*102)*E(t,17.37,17.45)*E(t,17.69,17.45)*2
  const project=(x,y)=>[135+(x-cx)*z,240+(y-cy)*z+jig]
  g.draw(section(t),135,240+jig,cx,cy,z)
  let {tip,open,press}=opening(t)
  function follow(start,stop,name,x,y,u,v,right=false){
   if(t<=start||t>=stop)return
   let f=min(S(t,start,start+.24),S(t,stop,stop-.1))
   tag(g,name,x,y,...project(u,v),f,right)
  }
  if(t<3.05){if(t>=1.99)rewind(g,t,E(t,1.99,2.18)*E(t,3.07,2.9))}
  else if(t<7.22||t>16.76&&t<20.22)status(g,'SLOW')
  else if(t<14.21||t>20.2&&t<22.32)status(g,'PLAY')
  follow(3.39,5.31,'PAPER EDGE',31,84,193+(205-tip)*.248+2*sin(t*3),tip-2)
  follow(5.54,7.37,'SHALLOW CUT',35,80,203-open,161+press)
  follow(7.66,9.82,'NERVE ENDINGS',28,73,183,198)
  if(t>9.95&&t<12.01){
    const k=clip((t-10.67)/.84),p=at(trees[4].root,k)
    follow(9.95,12.01,'PAIN SIGNAL',153,72,p[0]+(1-k)*2,p[1],true)
  }
  follow(16.86,19.05,'SKIN STRETCHES',30,78,202-open,155)
  if(t>17.09&&t<18.8||t>19.22&&t<19.85){
   let f=E(open,6,21)
   for(let side of [-1,1]){
    let [x,y]=project(203+side*(22+open),141)
    let u=x+side*(9+15*f)
    g.seg(x,y,u,y,black,1);g.seg(x,y,u,y,ivory);g.line([[u-side*5,y-4],[u,y],[u-side*5,y+4]],ivory,1)
   }
  }
  follow(19.25,20.56,'CUT REOPENS',153,75,199+open,169,true)
  follow(20.64,22.16,'ANOTHER STING',36,74,181,200)
  return g
}
module.exports={frame}
