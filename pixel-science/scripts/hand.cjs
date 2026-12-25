const {sin,cos,abs,min,max,floor,round,PI,sqrt,hypot,pow,exp,TAU,W,H,FPS,clip,mix,smooth,E,S,rng,rgb,pal,blend,black,white,ink,ivory,hot,light,track,cat,at,Pix,type,tag,status}=require('./pixels.cjs')
function desk(){
 let g=new Pix(380,600),R=rng(620),woods=pal('452030 573035 7c4036 914f36 a36544 b5744a d29459 edb976 663938')
 g.data.fill(rgb(0x162325))
 for(let k=0;k<7;k++){
   let y=105+88*k
   g.rect(0,y,380,88,woods[0]);g.rect(0,y+2,380,84,woods[3+k%2])
   for(let i=0;i<160;i++){
     let x=R()*435-80,v=y+3+R()*78,l=R()*80+4
     let c=woods[2+floor(5*R())]
     g.poly([[x,v],[x+l*.64,v-1],[x+l,v+R()*2],[x+l*.24,v+1+R()*2]],blend(woods[3+k%2],c,.51))
   }
   for(let k=0;k<5;k++){let x=R()*380,v=y+10+64*R();g.oval(x,v,19,4,woods[4]);g.oval(x,v,14,3,woods[2]);g.oval(x-4,v-1,10,2,woods[3])}
   g.seg(0,y+2,380,y+2,woods[6]);g.seg(0,y+85,380,y+85,woods[1])
 }
 // An old green clothbound book and a bookmark.
 const cover=pal('15252a 183236 245154 34706a 499082 72bb97 d99f4c f5cb75 683449 b65041')
 g.poly([[0,0],[226,0],[190,156],[0,114]],woods[1])
 g.poly([[0,0],[213,0],[182,144],[0,103]],cover[0])
 g.poly([[0,0],[210,0],[180,138],[0,99]],cover[3])
 for(let i=0;i<17;i++)g.seg(0,95-i,179+i*.18,134-i,woods[[4,5,6,6,5,7,7][i%7]])
 g.poly([[99,100],[116,104],[104,155],[97,146],[86,150]],cover[8])
 g.poly([[100,100],[113,104],[103,149],[97,142],[89,145]],cover[9])
 g.poly([[0,0],[218,0],[186,120],[0,78]],cover[0])
 g.poly([[0,0],[214,0],[184,115],[0,74]],cover[2])
 g.line([[0,71],[183,113],[212,0]],cover[4],1);g.line([[0,56],[171,95],[194,0]],cover[6])
 g.line([[0,52],[168,90],[190,0]],cover[3]);g.line([[127,85],[145,78],[149,91],[163,77],[175,79],[169,63],[182,58]],cover[6])
 for(let i=0;i<g.data.length;i++){let x=i%380,y=i/380|0,k=.08+.25*(x/380)+.25*clip((y-310)/260)+.35*clip((157-y)/100)
 g.data[i]=blend(g.data[i],rgb(0x151321),Math.round(k*13+(x+y)%2*.33)/13)}
 return g
}
const wood=desk()
function makeFinger(){
 let g=new Pix(230,545),R=rng(128)
 let skin=pal('35151d 6a2624 92362d ad4c37 c35c40 d97550 ed9263 f8ad79 ffc592 ffdaa8 ffe8c0 fff6db')
 let nail=pal('7a2f31 ab5150 c77664 d78275 e59d8f f1b2a2 f7c2ae ffd5bc ffe6cc fff4df fffbf1')
 const p=[[24,540],[23,449],[21,366],[19,304],[24,238],[20,191],[21,120],[26,82],[34,62],[47,40],[68,24],[94,17],[119,19],[142,29],[162,47],[176,71],[182,96],[182,131],[175,176],[179,218],[183,263],[181,284],[184,310],[183,357],[179,412],[193,543]]
 g.blob(p,skin[0])
 const silhouette=new Uint32Array(g.data)
 const bumps=(x,y)=>sin(.13*x+.07*y)+.66*sin(.07*x-.31*y)+.35*sin(.83*x+.46*y)
 for(let y=15;y<545;y++)for(let x=0;x<230;x++){
   let i=y*230+x;if(!silhouette[i]||!silhouette[i-2]||!silhouette[i+2]||!silhouette[i-460])continue
   let d=abs(x-71+sin(y*.03)*6)/107 + max(0,(110-y)/125)**2*.5
   let k=clip(9.6-6.5*pow(d,1.68)+bumps(x,y)*.2+.4*sin(y*.041)+.14*(R()-.5),2,10)
   if(x<50)k-=1.8*clip((48-x)/30)**2
   if(!silhouette[i+1150]||!silhouette[i-1150]||!silhouette[i-4]||!silhouette[i+4])k-=1.6
   g.data[i]=skin[floor(k)]
 }
 let area=(p,c)=>g.blob(p,skin[c]),line=(p,c,b=0)=>g.path(p,skin[c],b)
 // Side folds, subtle pads and the reflected light from the desktop.
 area([[119,29],[155,49],[171,79],[175,116],[168,158],[161,139],[164,88],[147,52]],6)
 area([[150,90],[155,93],[155,123],[144,150],[117,171],[100,172],[129,158]],7)
 area([[53,170],[74,183],[108,181],[92,197],[86,217],[54,209],[39,198]],9)
 area([[35,135],[42,152],[37,174],[35,191],[30,182]],10)
 area([[51,308],[71,325],[101,323],[90,375],[67,410],[42,411],[37,357]],9)
 area([[46,323],[54,321],[53,368],[42,400]],10)
 area([[165,323],[179,298],[174,362],[174,397],[164,385]],4)
 line([[124,28],[146,37],[164,59],[170,71]],7,1)
 line([[157,54],[163,65],[164,73]],9,1)
 line([[167,91],[166,116],[159,145]],8)
 line([[178,114],[172,165],[173,181]],5)
 for(let j=0;j<25;j++){
   let x=39+R()*111,y=185+R()*242
   let v=g.get(x,y);g.seg(x,y,x+R()*4,y+1,blend(v,j%3?skin[10]:skin[4],.24))
 }
 for(let [x,y,w] of [[34,225,65],[60,235,94],[36,252,123],[30,260,83],[60,275,70],[117,279,44],[33,289,105],[44,303,67],[108,310,39]]){
   let a=[[x,y],[x+w*.28,y+3],[x+w*.53,y+2],[x+w*.77,y+4],[x+w,y-1]]
   line(a.map(([u,v])=>[u,v+3]),x>90?7:9,1);line(a,x>90?4:6,1)
   line(a.slice(1,3),x>90?3:5)
 }
 // Nail bed and skin framing the cuticle.
 const shape=[[44,61],[51,46],[76,30],[108,27],[128,33],[143,48],[148,71],[144,116],[135,141],[122,154],[94,162],[67,158],[50,146],[42,119]]
 g.blob(shape.map(([x,y])=>[x+(x-95)*.1,y+7]),skin[6])
 g.blob(shape.map(([x,y])=>[x+(x-95)*.06,y+3]),skin[4])
 g.blob(shape,nail[0])
 g.blob(shape.map(([x,y])=>[x-(x-95)*.045,y-(y-95)*.032]),nail[4])
 const n=(p,c)=>g.blob(p,nail[c])
 n([[45,61],[59,43],[81,32],[108,29],[129,36],[141,49],[144,62],[125,56],[100,49],[74,52],[58,61],[47,84]],8)
 n([[45,82],[59,54],[81,40],[109,44],[133,62],[130,93],[116,133],[101,149],[64,146],[48,130]],6)
 n([[62,64],[76,44],[91,42],[121,56],[126,81],[112,96],[85,92],[67,121],[54,119]],7)
 n([[52,49],[77,31],[113,30],[130,38],[141,52],[128,47],[105,43],[82,41],[65,45]],9)
 n([[57,144],[69,136],[92,136],[109,145],[114,153],[93,159],[73,156]],8)
 n([[143,58],[146,87],[137,130],[119,151],[128,111]],3)
 n([[53,93],[59,65],[73,51],[75,64],[68,91],[63,109],[57,115]],9)
 n([[57,81],[65,60],[70,58],[67,77],[62,85],[56,103]],10)
 n([[85,34],[98,31],[119,34],[99,37]],10)
 g.path([[40,84],[37,126],[48,155],[67,166],[93,170],[121,161]],skin[9],1)
 line([[29,92],[28,130],[31,148]],10,1)
 line([[68,30],[82,24],[102,22]],11,1)
 line([[139,141],[132,153],[116,161]],4)
 return g
}
const digit=makeFinger()
function sheet(){
 let g=new Pix(430,580),R=rng(222),c=pal('493035 998883 b4baba d7d8cd e9e9d9 f8f5e3 fffdee 7f989e 8babb9 a9c6cd d8968a')
 g.poly([[4,0],[430,0],[430,580],[24,580],[8,523],[0,475],[2,300]],c[0])
 g.poly([[6,0],[430,0],[430,577],[24,577],[12,530],[3,476]],c[2])
 g.poly([[8,0],[430,0],[430,574],[29,574],[20,533],[5,480]],c[4])
 g.poly([[8,0],[430,0],[430,574],[63,574],[31,463]],c[5])
 for(let i=0;i<21;i++){
   let y=31+i*25;g.seg(9,y,425,y,c[9]); if(i<19){for(let x=54;x<350;){let w=R()*30+13
   for(let u=x;u<x+w-4;u+=3+R()*2){let v=2+R()*6;g.seg(u,y-3,u+R()*3,y-v-3,c[7],1)}
   x+=w+5}}
 }
 g.seg(44,0,44,551,c[10]);g.seg(46,0,46,552,c[10])
 g.poly([[5,464],[8,514],[28,577],[111,577],[54,538]],c[3])
 g.poly([[5,464],[9,511],[32,576],[77,576],[45,531]],c[6]);g.seg(6,464,77,575,c[2],1)
 g.seg(6,0,4,467,c[6],1)
 return g
}
const page=sheet(),px=161,py=51
function surface(t){
 let g=new Pix(W,H,black)
 let z=track(t,[[0,1],[.51,1.06],[1.18,1.12],[1.56,1.14],[1.87,5.3]])
 let jerk=track(t,[[.55,0],[.69,1],[.83,.5],[1.04,.66],[1.4,.31],[1.76,.01]])
 let x=155+7*E(t,0,.55)-23*jerk, y=159+10*jerk+13*E(t,.5,1.64)
 g.draw(wood,135,240,190,268,1+(z-1)*.16,-.02)
 let a=.32+.045*E(t,0,.6)-.14*jerk
 function X(u,v){let i=u-px,j=v-py;return [x+z*(i*cos(a)-j*sin(a)),y+z*(i*sin(a)+j*cos(a))]}
 g.draw(digit,x+13,y+21,px,py,z,a,.24);g.draw(digit,x,y,px,py,z,a)
 let cut=E(t,.435,.575),wound=cat([[149,37],[155,44],[157,54],[160,62],[165,68]],10).slice(0,1+round(40*cut)).map(p=>X(...p))
 if(cut>0){g.line(wound.map(([u,v])=>[u-2*z,v+z]),rgb(0xffebc1),z);g.line(wound,rgb(0x992f2a),z*1.3);g.line(wound,rgb(0x651323))}
 if(t>.61){
 let [u,v]=X(159,56),n=E(t,.61,1.42)*z
 if(n>.05){g.oval(u,v+3*n,3.3*n,n*5,rgb(0x82132b));g.oval(u,v+3*n,n*2.55,n*3.7,rgb(0xd22a2c));g.oval(u-n,v+n,n,n*1.6,rgb(0xff9380));g.dot(u-n,v+n,white)}
 }
 let d=track(t,[[0,28],[.31,11],[.465,-7],[.55,-11],[.71,28],[1.09,197],[1.6,332]])
 let travel=-89+187*t+112*E(t,.5,1)
 let angle=-.45+.095*sin(t*7)
 let u=159+z*(d*cos(angle)-travel*sin(angle)),v=158+z*(d*sin(angle)+travel*cos(angle))
 g.draw(page,u-4,v+4,0,495,z,angle,.15);g.draw(page,u,v,0,495,z,angle)
 if(t>.49&&t<.84){
   let q=S(t,.49,.84)
   for(let j of [0,1,2,3,4]){let r=-1.52+.43*j, d=8+q*49, d2=d+(1-q)*14;g.seg(x+cos(r)*d,y+sin(r)*d,x+cos(r)*d2,y+sin(r)*d2,ivory,q<.48?1:0)}
 }
 return g
}
module.exports={surface,wood,digit,page}
function keyboard(){
 let g=new Pix(430,500),R=rng(139)
 g.draw(wood,216,250,191,284,1.2,0)
 g.rect(0,255,430,210,rgb(0x211b26))
 g.rect(0,363,430,60,rgb(0x3e4251));g.rect(0,378,430,26,rgb(0x545667))
 g.rect(0,420,430,3,rgb(0x25222d))
 for(let i=0;i<350;i++)g.dot(R()*430,380+R()*19,rgb(0x626475))
 return g
}
const keys=keyboard()
function cap(g,x,y,active=false){
 let c=pal(active?'1a1827 263145 354562 537286 678da3 9dbeca d6ebeb':'211a2a 372e42 49445a 605e76 7b748c 978fa1 b7acb1')
 const p=(a,k)=>g.poly(a.map(([u,v])=>[x+u,y+v]),c[k])
 p([[-67,58],[-57,7],[-51,0],[51,0],[56,6],[65,58],[62,62],[-62,62]],0)
 p([[-64,57],[-55,10],[53,7],[62,57]],1)
 p([[-63,54],[-55,8],[32,8],[46,56],[-58,56]],2)
 p([[-60,50],[-55,7],[-42,10],[-53,53]],3)
 p([[-55,8],[-49,2],[-10,5],[12,5],[50,2],[54,8],[39,30],[-45,30]],3)
 p([[-54,9],[-49,2],[-14,5],[12,5],[50,2],[40,24],[-44,24]],4)
 p([[-51,5],[-48,2],[-16,5],[14,5],[49,2],[47,6],[9,9],[-20,9]],5)
 g.seg(x-47,y+3,x-22,y+6,c[6],1)
 g.seg(x-50,y+5,x-43,y+23,c[5],1);g.seg(x-44,y+27,x+37,y+27,c[6])
 g.seg(x+39,y+27,x+47,y+50,c[1],1)
 if(active){g.seg(x-18,y+15,x-18,y+20,ivory,1);g.seg(x-18,y+20,x+17,y+20,ivory,1);g.seg(x+17,y+15,x+17,y+20,ivory,1)}
}
function typing(t){
 let g=new Pix(),k=track(t,[[14.27,-63],[14.71,-15],[14.81,0],[14.95,19],[15.09,0],[15.36,-29],[15.72,0],[15.82,19],[15.97,0],[16.2,-7],[16.31,0],[16.44,18],[16.71,13]])
 let ty=266+k,x=148+(k<0?-k*.26:0),a=-2.48+k*.0024
 let z=track(t,[[14.3,1.06],[15.3,1],[16.28,1.14],[16.72,3.8]])
 let X=(u,v)=>[x+cos(a)*(u-95)-sin(a)*(v-17),ty+sin(a)*(u-95)+cos(a)*(v-17)]
 g.draw(keys,-50,0)
 cap(g,1,271);cap(g,269,271);cap(g,135,271+max(0,k),true)
 g.draw(digit,x+8,ty+4,95,17,1,a,.32);g.draw(digit,x,ty,95,17,1,a)
 const slit=[[149,37],[155,44],[157,54],[160,62],[165,68]].map(p=>X(...p))
 g.path(slit,rgb(0x861e2c),k>10?1.7:1)
 let [u,v]=X(156,54),flare=clip(k/18)
 g.halo(u,v,42,rgb(0xff482b),.62*flare)
 if(flare>0){
  for(let j=0;j<5;j++){
   let angle=PI*.7+j*.39,d=16+flare*10,r=6+flare*15
   g.seg(u+cos(angle)*d,v+sin(angle)*d,u+cos(angle)*(d+r),v+sin(angle)*(d+r),ivory,1)
  }
 }
 let f=new Pix(W,H,black);f.draw(g,135,228,135-E(t,16.28,16.72)*(135-u),228-E(t,16.28,16.72)*(228-v),z)
 return f
}
const tape=(()=>{
 let b=new Pix(230,100),col=pal('56232a 934736 b76542 d48854 e9a965 f4c181 ffd49d ffe5b6'),R=rng(572)
 b.blob([[11,25],[29,14],[115,9],[204,11],[218,20],[219,76],[207,84],[43,86],[13,77]],col[0])
 b.blob([[13,26],[29,16],[115,11],[204,13],[216,20],[217,75],[204,82],[45,83],[15,75]],col[3])
 b.blob([[16,24],[34,15],[106,13],[183,12],[187,72],[172,79],[42,81],[17,73]],col[4])
 b.blob([[27,21],[72,15],[111,14],[108,69],[88,76],[51,77],[26,65]],col[5])
 for(let i=0;i<14;i++)for(let j=0;j<6;j++){
  let x=26+i*13.8+(j%2)*5,y=24+j*10+.001*(x-130)**2*.53
  if(x>112&&x<165)continue
  if(y<77){b.oval(x,y+1,2.5,2.5,col[6]);b.oval(x,y,2,2,col[x>160?1:2]);b.dot(x,y,col[1])}
 }
 b.path([[14,27],[34,17],[78,15],[164,13],[212,17]],col[7],1)
 b.path([[17,74],[43,81],[131,82],[203,81],[216,75]],col[2],1)
 b.rect(119,19,45,55,col[3]);b.rect(120,19,43,53,col[5])
 for(let j=0;j<18;j++)for(let i=0;i<14;i++)b.dot(121+i*3,20+j*3,col[(i+j)%2?4:6])
 const red=rgb(0xc94835)
 let stamp=['011101110','111111111','111111111','111111111','011111110','001111100','000111000','000010000']
 stamp.forEach((row,j)=>[...row].forEach((bit,i)=>{if(+bit)b.rect(128+3*i,34+3*j,3,3,j>5?col[1]:red)}));b.rect(131,37,6,3,ivory)
 return b
})()
function closeUp(t){
 let g=new Pix(W,H,black)
 let h=E(t,22.7,23.09),z=track(t,[[22.7,4.8],[23.11,1.14],[24.95,1.03],[25.26,1.08]])
 let x=153+10*h,y=163+8*h,a=.34
 g.draw(wood,135,240,190,268,1+(z-1)*.16,-.02)
 g.draw(digit,x+13,y+21,px,py,z,a,.24);g.draw(digit,x,y,px,py,z,a)
 let X=(u,v)=>[x+z*((u-px)*cos(a)-(v-py)*sin(a)),y+z*((u-px)*sin(a)+(v-py)*cos(a))]
 let slit=[[149,37],[155,44],[157,54],[160,62],[165,68]].map(p=>X(...p))
 g.path(slit,rgb(0x932332),z*1.3)
 if(t<23.38)return g
 let k=E(t,23.38,24.06),b=E(t,23.91,24.29),A=a-.42*(1-k)
 let [u,v]=X(118,75),m=u+355*(1-k)
 // The dressing wraps around the fingertip. Clip the back side as it rounds the pad.
 let tmp=new Pix()
 tmp.draw(tape,m,v-60*(1-k),141,46,z,A)
 for(let i=0;i<tmp.data.length;i++){
   let X=i%W,Y=floor(i/W),dx=X-x,dy=Y-y
   let sx=(dx*cos(a)+dy*sin(a))/z+px,sy=(-dx*sin(a)+dy*cos(a))/z+py
   if(tmp.data[i]&&((sx<140+100*(1-b)&&sx>29*b-50*(1-b))||digit.get(sx-2,sy+1)))g.data[i]=blend(tmp.data[i],rgb(0x6c2d27),clip((sx-138)/52)*.5*b)
 }
 if(t>24.14&&t<24.86){
   for(let i=0;i<3;i++){let x=[59,195,218][i],y=[92,119,199][i],e=S(t-i*.1,24.14,24.62),r=sin(e*PI)*11
   if(r>.9)g.poly([[x,y-r],[x+2,y-2],[x+r*.8,y],[x+2,y+2],[x,y+r],[x-2,y+2],[x-r*.8,y],[x-2,y-2]],white)}
 }
 return g
}
module.exports={surface,typing,closeUp}
