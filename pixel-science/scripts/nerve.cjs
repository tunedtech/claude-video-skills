const {sin,cos,abs,min,max,floor,round,PI,sqrt,hypot,pow,exp,TAU,W,H,FPS,clip,mix,smooth,E,S,rng,rgb,pal,blend,black,white,ink,ivory,hot,light,track,cat,at,Pix,type,tag,status}=require('./pixels.cjs')
const {ww,off,mid,still,blood,axonY,tissue,corn,scarlet,gold,epi,regular}=require('./anatomy.cjs')
const trees=[]
for(let i=0;i<7;i++){
  let x=[31,83,141,176,214,250,315][i],R=rng(1489+i*29484),y=226+R()*12
  let tx=x+9*sin(i),b=axonY(tx)
  let root=cat([[x,y],[x+1,y+16],[x-2+R()*7,267],[x+3,279],[tx+2,297],[tx,b-7],[tx+1,b]])
  let twigs=[]
  for(let j=-1;j<=1;j++){
    let X=x+10*j+R()*4,Y=187+R()*24
    if(i===3&&j===1){X=187;Y=197}
    if(i===4&&j===-1){X=201;Y=201}
    let p=cat([[X,Y],[X+4-7*R(),Y+6],[x+j*8+R()*4-2,y-12],[x+sin(j)*2,y-4],[x,y]])
    let [U,V]=at(p,.46)
    twigs.push(p,cat([[U+8*R()-4,V-11],[U+5*R()-2,V-5],[U,V],...p.slice(12)],2))
  }
  trees.push({i,x,y,tx,root,twigs})
}
function sparks(g,x,y,a,t,seed=0){
 if(a<.01)return
 let R=rng(418+seed+floor(t*15))
 g.halo(x,y,24,hot,.47*a);g.halo(x,y,12,ivory,.64*a)
 for(let i=0;i<6;i++){
   let d=i*TAU/6+R(),q=4+R()*10,v=x+cos(d)*a*q,w=y+sin(d)*a*q
   g.seg(x+cos(d)*2,y+sin(d)*2,v,w,hot)
   g.dot(v,w,white)
 }
 g.oval(x,y,a*4.5,a*4.5,hot);g.oval(x,y,a*3,a*3,white)
}
function nerves(g,t,events){
 let imPulse=(i)=>i===3||i===4
 let trunk=Array.from({length:ww},(_,x)=>[x,axonY(x)])
 g.line(trunk,gold[0],3);g.line(trunk,gold[2],2);g.line(trunk,gold[5],1);g.line(trunk,gold[6])
 for(let i=0;i<trunk.length;i+=16)g.seg(i,axonY(i)-1,i+8,axonY(i+8)-1,gold[7])
 for(let {twigs,root,tx,i,y,x} of trees){
   g.line(root,gold[0],2.4);g.line(root,gold[3],1.45);g.line(root,gold[6])
   for(let j=0;j<twigs.length;j++){
     let p=twigs[j]
     g.line(p,gold[0],.8);g.line(p,gold[6])
     if(!(j%2)){g.oval(...p[0],2.25,2.6,gold[0]);g.oval(...p[0],1.35,1.55,gold[5]);g.dot(...p[0],light)}
   }
   if(!imPulse(i))continue
   for(let start of events){
     let age=t-start-(i===3?.04:0)
     if(age<0||age>2.9)continue
     function glow(p,q,r){
       if(q<0||q>1.26)return
       let [X,Y]=at(p,q)
       let path=p.slice(max(0,floor((q-.26)*(p.length-1))),floor(clip(q)*(p.length-1))+1)
       g.line(path,hot,r);g.line(path,white,.7)
       let a=1-E(q,1,1.26)
       g.halo(X,Y,14,hot,.8*a);g.oval(X,Y,3*a,3*a,light);g.oval(X,Y,2*a,2*a,white)
       g.seg(X,Y-a*6,X,Y+a*6,white)
       g.seg(X-a*5,Y,X+a*5,Y,white)
     }
     for(let j=0;j<twigs.length;j+=2){
       let p=twigs[j],q=age/.44
       sparks(g,...p[0],(1-E(age,.1,.43))*(j===(i===3?4:0)?1:.48),t,j)
       glow(p,q,.8)
     }
     glow(root,(age-.44)/.84,1.5)
     glow(trunk.slice(round(tx)),(age-1.28)/1.16,2)
   }
 }
}
function paperProfile(g,t,x,y,tilt){
 let R=rng(781),A=cos(tilt),B=sin(tilt)
 const point=(u,v)=>[x+u*A+v*B,y+u*B-v*A]
 let pth=p=>p.map(([u,v])=>point(u,v)),line=(p,c,r)=>g.line(pth(p),c,r),poly=(p,c)=>g.poly(pth(p),c)
 let c=pal('3e3944 7d8586 a3b2b6 c1ced0 d6e2db ecead8 fbf8eb fffff6')
 // Paper in profile with torn cellulose ends. Ink band travels with the page.
 for(let k=0;k<37;k++){
   let u=R()*27-13.5,v=abs(u)*1.4,dist=R()*9+2
   line([[u,v+6],[u-sign(u)*.6,v+1],[u+4*R()-2,v-dist]],c[2],.8)
 }
 function sign(v){return v<0?-1:1}
 let left=[],right=[]
 for(let i=0;i<74;i++){let v=i*4.5,b=min(1,v/18)*12
  left.push([-b-1-R()*2,v]);right.push([b+R()*2,v])}
 poly([...left,...right.reverse()],c[1]);poly([[0,1],[-12,18],[-12,315],[11,315],[10,18]],c[4])
 poly([[0,3],[-10,21],[-8,312],[6,312],[8,16]],c[6])
 for(let i=0;i<140;i++){
   let u=R()*20-10,v=R()*245+abs(u)*1.5+1,q=R()*21
   line([[u,v],[u+R()*4-1,v+.55*q],[u+1,v+q]],c[R()<.35?7:3+floor(R()*3)],R()<.2?1:0)
 }
 line([[-6,11],[0,1],[6,12]],c[7])
 // Turn the ruled face toward the camera away from the cut.
 let width=v=>max(0,v-38)*.59
 let edge=v=>10+width(v)
 let ruled=[44,88,132,176,220,264,308]
 poly([[8,21],[edge(308),308],[-3,308],[-2,27]],c[5])
 poly([[2,36],[10,40],[edge(308),308],[65,308]],c[6])
 for(let v of ruled){
   line([[-1,v],[edge(v)-2,v+width(v)*.15]],rgb(0x8eb8ce),1)
   if(v>64){
     for(let j=14;j<edge(v)-3;j+=4){
       let h=3+R()*9,dx=R()*2
       line([[j,v+3+j*.145],[j+dx,v+3+h+j*.145]],c[2],1)
     }
   }
 }
 line([[7,44],[9,97],[13,226],[18,301]],rgb(0xd7978d),1)
 line([[-3,52],[-5,307]],c[7],1)
 for(let k=0;k<42;k++){
   let side=k%2?1:-1,u=(R()*10+1)*side,v=abs(u)*1.44+R()*14-3
   line([[u,v+6],[u+side*R()*3,v],[u+R()*6-3,v-R()*6]],c[R()<.5?6:5])
 }
}
function opening(t){
 // Paper tilt and depth are independent. The two faces of the cut recoil as it leaves.
 let tip=track(t,[[1.78,-64],[2.02,-43],[2.43,202],[2.98,-28],[3.39,26],[4.8,154],[5.19,163],[5.95,204],[6.27,203],[7.24,-47]])
 let open=track(t,[[1.78,14],[2.3,16],[2.61,0],[4.96,0],[5.36,6],[5.96,21],[6.37,22],[6.89,13],[7.34,16],[8,13],[11.5,10],[14.3,8],[16.6,6],[17.11,8],[17.45,22],[17.67,15],[18.12,16],[19.27,8],[19.56,20],[19.88,14],[20.65,7],[23.3,6]])
 let press=track(t,[[2.2,0],[2.45,2],[2.61,0],[4.41,0],[5.16,9],[5.45,5],[5.97,4],[6.48,0],[6.66,-3.4],[7.05,0]])
 return {tip,open,press}
}
function section(t){
 let base=new Pix(ww,555),out=new Pix(ww,555),R=rng(1190);base.data.set(still.data)
 const {open,press,tip}=opening(t)
 let btime=t<3?2.7-1.8*(t-1.75):.45+.37*(t-3)+.62*max(0,t-7)
 blood(base,btime)
 let pulses=[1.75,6.04,8.67,9.48,10.24,11.26,12.13,17.47,17.95,19.51,20.15,20.98]
 if(t>2.56)pulses.shift()
 nerves(base,t,pulses)
 // Displace intact cells to either side rather than painting a wedge over them.
 const center=y=>mid+(204-y)*.206+1.3*sin(y*.31)+.5*cos(y*.58)
 const gap=y=>open*clip((207-y)/54)**.7
 const down=x=>press*exp(-(((x-mid-12)/30)**2))
 for(let y=0;y<555;y++){
   if(y<126||y>274){out.data.set(base.data.subarray(y*ww,(y+1)*ww),y*ww);continue}
   for(let x=0;x<ww;x++){
     let v=y-round(down(x)*clip((244-y)/70))
     let a=center(v),dx=x-a,k=gap(v),D=abs(dx),k2=k+max(0,open-8)*.13*clip((255-v)/58)
     let u=x-round((dx>=0?1:-1)*k2*clip(1-(D-k2)/78))
     if(D<k&&v>=149){
       let dy=v-153,d=k-D
       let c=v<152?rgb(0x101c1e):v<157?rgb(0x17191d):v<165?ink:v<184?scarlet[0]:scarlet[1]
       if(d<1.5)c=v<160?corn[0]:tissue[0]
       else if(d<3.2)c=v<164?corn[4]:scarlet[4]
       else if(d<4.3&&dx>0)c=scarlet[3]
       if(v>=195&&(x*29+v*17)%19<3)c=scarlet[4]
       out.dot(x,y,c)
     }else{out.data[y*ww+x]=base.data[clip(round(v),0,554)*ww+clip(u,0,ww-1)]}
   }
 }
 let mt=t<2.78?6.22+(2.43-t)*2.8:t
 if(open>.1){
    let q=E(open,0,7),rand=rng(7372)
    // Broken keratin scales lift along each lip. Skin cells underneath stay linked.
    for(let s of [-1,1]){
     for(let j=0;j<17;j++){
       let v=155+rand()*43,u=center(v)+s*(gap(v)+rand()*3),n=(2+rand()*3)*q
       let h=v+down(u)
       out.oval(u,h,n,n*.8,tissue[1]);out.oval(u,h-1,n*.84,n*.64,v<168?corn[4]:scarlet[4])
       out.dot(u-1,h-2,scarlet[7])
     }
     for(let j=0;j<4;j++){
       let a=center(152)+s*(open+j*3),b=153+down(a),h=b-(10-j*1.6)*q
       let p=[[a+5*s,b+3],[a+2*s,b],[a-2*s,h+sin(t*6)*.65],[a-5*s,h-2]]
       out.path(p,corn[0],1.9);out.path(p,corn[5],.9);out.dot(a-4*s,h-2,corn[7])
     }
    }
    if(mt>5.35){
      for(let i=0;i<49;i++){
       let d=mt-5.36-rand()*.57,k=rand()<.5?-1:1
       if(d<0||d>1.6)continue
       let x=mid+10+(16+rand()*42)*d*k,y=157-(36+rand()*112)*d+110*d*d
       if(y>157)continue
       let c=i%4?corn[5]:epi[1][4],r=.9+rand()*2
       out.oval(x,y,r+1,r,corn[0]);out.oval(x,y-.5,r,.7*r,c)
      }
    }
    let f=E(mt,6.34,8.74),w=3+3*f
    for(let s of [-1,1]){
      let x=center(173)+s*gap(173),y=181+s*6+sin(t*2+s)*1.4
      if(f>.01){
       out.oval(x,y,w*f,w*f*1.13,scarlet[1]);out.oval(x,y-1,.85*w*f,w*f,scarlet[4])
       out.oval(x-2,y-3,.46*w*f,.39*w*f,scarlet[6]);out.dot(x-2,y-4,white)
      }
    }
 }
 if(t<7.34&&t>2.02)paperProfile(out,t,mid+(205-tip)*.248+2*sin(t*3),tip,.27+.06*sin(2*t))
 return out
}
module.exports={section,opening,trees,sparks}
