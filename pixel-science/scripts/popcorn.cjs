// Original 12-second pixel study. One world unit is one logical pixel.
// frame(t,true) is the comparison edit with the rupture frames omitted.
const {sin,cos,abs,min,max,floor,round,PI,sqrt,hypot,exp,TAU,W,H,FPS,clip,mix,E,S,rng,rgb,pal,blend,black,white,ink,ivory,hot,light,track,cat,at,Pix,type,tag,status}=require('./pixels.cjs')
const hull=pal('30150e 63241a 97351a bb4916 e67618 ff9f20 ffc130 ffdf62 fff293 fffdda')
const fluff=pal('482318 944121 b2692e d69446 f0b658 f9d389 fde7a8 fff1ca fff9e5 fffff9')
const pan=pal('0b1119 121c29 192b38 2c414b 3d5360 69808a afc6c0 ece3bc')
const bg=new Pix(W,H,pan[1])
const seed=rng(88)
for(let y=0;y<H;y++)bg.rect(0,y,W,1,blend(pan[0],pan[3],.3+.3*sin(y*.015)))
// Night kitchen, copper cookware and a stove with a glossy cast-iron rim.
for(let x=-2;x<272;x+=48){
 bg.rect(x,0,3,170,pan[1]);bg.rect(x+3,0,1,170,pan[3]);
 for(let y=12;y<145;y+=43){bg.rect(x,y,48,3,pan[1]);bg.rect(x+4,y+3,44,1,pan[4])}
}
for(let j=0;j<3;j++){
 const x=10+j*57,y=67+15*sin(1+3*j)
 bg.rect(x,y,39,93,pan[0]);bg.rect(x+2,y,35,90,pan[4]);bg.rect(x+6,y,27,90,pan[2]);bg.rect(x+21,y,9,88,pan[1])
 bg.rect(x-1,y-6,41,9,hull[1]);bg.rect(x,y-6,39,2,hull[4]);bg.rect(x+1,y-4,37,3,hull[2]);bg.rect(x+8,y+23,24,25,pan[5])
}
bg.rect(193,0,5,85,hull[1]);bg.rect(194,0,1,85,hull[6]);for(let r=46;r>0;r--)bg.oval(196,103,r*.76,r,blend(hull[2],hull[6],.5+.45*cos(r*.64)))
bg.oval(196,99,25,39,hull[2]);bg.oval(196,104,24,34,hull[3])
for(let p=0;p<150;p++)bg.rect(seed()*270,seed()*168,3,2,pan[2])
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let k=y-127-(x-135)**2*.00175
 if(k<0)continue
 let m=seed(),c=k<4?6:k<7?4:k<12?3:k<14?1:k<16?4:k<97?1:k<114?2:3
 if(k>15&&k<95&&m<.3)c++;if(k>100&&m<.34)c--
 let col=pan[c];if(k>16&&k<118)col=blend(col,hull[3],.03+k*.0021)
 if(k>12&&k<93&&abs(x-104)<20+k*.23)col=blend(col,pan[5],.08)
 bg.dot(x,y,col)
}
for(let i=0;i<210;i++){
 let x=seed()*270,y=248+seed()*112
 bg.seg(x,y,x+seed()*11,y+seed(),pan[seed()>.7?4:2])
}
for(let i=0;i<38;i++){
 let x=seed()*270,y=248+seed()*98,r=2+seed()*7
 bg.oval(x,y,r,r*.35,pan[1]);bg.seg(x-r*.6,y-1,x,y-1,pan[5]);bg.dot(x+r*.4,y,pan[6])
}
function rim(g){
 for(let x=0;x<270;x++){
 let y=365-(x-145)**2*.0024
 for(let [dy,col] of [[0,pan[0]],[2,pan[5]],[4,pan[7]],[6,pan[4]],[10,pan[3]],[13,pan[1]],[16,pan[2]],[17,pan[0]],[34,pan[1]],[40,pan[0]]])g.rect(x,y+dy,1,164,col)
 if(x>154&&x<214)g.rect(x,y+17,1,81,pan[1])
 if(x>39&&x<45)g.rect(x,y+17,1,110,pan[2])
 }
 g.halo(100,437,187,hull[3],.14)
}
function kernel(cut){
 const g=new Pix(200,220),r=rng(177)
 for(let y=0;y<220;y++)for(let x=0;x<200;x++){
  let yy=(y-107)/96,xx=(x-100+10*yy)/(85-10*yy-21*yy**3),d=hypot(xx,yy)
  if(d>1)continue
  let shade=6.9-2.7*xx-2.5*yy-3.8*d**2+.6*sin(xx*8-yy*2)+.67*r()
  let col=hull[max(1,min(8,floor(shade)))];
  if(xx<-.44&&yy<-.12&&yy>-.63&&d>.66&&d<.81)col=hull[8]
  if((xx+.55)**2+((yy+.54)*1.8)**2<.009)col=white
  if(xx>.5&&d>.87&&d<.955)col=hull[5]
  if(d>.955)col=hull[1];if(d>.98)col=hull[0]
  if(cut&&d<.875)col=fluff[3+floor(clip(.63-xx*.13-yy*.3+r()*.14)*3)]
  g.dot(x,y,col)
 }
 if(cut){
  for(let y=40;y<176;y+=10)for(let x=38+(y%20)*.5;x<170;x+=10){
   let u=x+3*r(),v=y+4*r();if(hypot((u-100+(v-107)*.09)/66,(v-105)/78)>.96)continue
   let rad=3+3*r(),q=3+floor(r()*2);g.oval(u,v,rad,rad+1,fluff[q]);g.oval(u-.4,v-1,rad-1,rad-.4,fluff[q+2]);g.oval(u-1,v-2,1.6,1.15,fluff[8])
  }
  g.blob([[120,177],[144,119],[147,91],[127,103],[103,143],[99,173]],hull[3])
  g.blob([[117,172],[140,121],[144,99],[129,110],[111,141],[101,168]],hull[7])
 }
 g.blob([[69,192],[75,204],[88,209],[102,205],[111,194],[88,197]],hull[1])
 g.line([[72,194],[80,201],[91,204],[105,199]],fluff[5],2)
 return g
}
const raw=kernel(false),section=kernel(true)
function lobes(){
 let f=new Pix(272,275),r=rng(226)
 let blobs=[[100,149,49],[168,115,47],[81,91,41],[125,70,49],[192,151,48],[119,183,49],[179,191,33],[124,122,31],[83,137,26],[155,155,28]]
 for(let [x,y,z] of blobs){
  let bits=[]
  for(let j=0;j<13;j++){let a=j*TAU/13,k=z*(.63+.24*r());bits.push([x+cos(a)*k,y+sin(a)*k,(.19+r()*.24)*z])}
  for(let [dx,dy,k]of [[x,y,z*.94],...bits])f.oval(dx,dy,k+2,k+2,fluff[1])
  for(let [dx,dy,k]of [...bits,[x,y,z*.85]]){
   for(let s=0;s<6;s++){let color=[4,5,6,7,8,9][s]-(dy>180?1:0)
    f.oval(dx-k*.05*s,dy-k*.075*s,k*(1-.1*s),k*(1-.11*s),fluff[color])}
  }
  for(let j=0;j<23;j++){let a=r()*TAU,k=z*r();f.rect(x+k*cos(a),y+k*sin(a),1+3*r(),1+2*r(),fluff[r()<.8?7:5])}
 }
 f.blob([[112,162],[132,173],[143,166],[179,156],[150,190],[121,183],[125,204]],hull[2])
 f.line([[125,168],[140,178],[169,163]],hull[5],3)
 return f
}
const popped=lobes()
function outside(t){
 const g=new Pix();g.data.set(bg.data);
 g.halo(135,256,159,hull[4],.19+.03*sin(t*14));
 for(let [x,y,z,a]of [[16,249,.24,-.7],[244,262,.31,1.1],[203,239,.19,-.5],[66,243,.21,.7],[19,347,.29,.43],[265,351,.3,-1]]){
 g.oval(x+2,y+96*z,94*z,9,pan[1]);g.draw(raw,x,y+sin(21*t+x)*.6,100,107,z,a+.03*sin(19*t+x))
 }
 let u=t-.72,k=u<0?0:E(u,0,.122),h=0,rot=0
 for(let [start,len,peak] of [[0,.92,122],[.92,.36,28],[1.28,.18,7]]){
  let p=S(u,start,start+len);h+=4*peak*p*(1-p);rot+=p*(start?-.25:5.52)
 }
 let x=126+10*k+13*sin(rot),y=273-21*k-h;
 g.oval(x+6,322,62-h*.14,10-h*.036,pan[1]);
 if(k<1)g.draw(raw,x,y+sin(57*t)*min(3,3*t),100,107,.52*(1-.7*k),-.17+sin(41*t)*.046)
 if(k>0)g.draw(popped,x,y,136,136,.64*k,rot)
 let r=rng(15);for(let j=0;j<29;j++){
  let a=-PI*r(),v=80+145*r(),b=x+cos(a)*v*u;if(u>0&&u<.56)g.oval(b,260+v*sin(a)*u-220*u+476*u*u,1.3,1.4,fluff[7])
 }
 rim(g);if(t>2.4){g.halo(100,196,97,ivory,.13);for(let [x,y]of [[44,172],[211,193],[169,117]]){let v=4+3*sin(13*t+x);g.seg(x-v,y,x+v,y,white);g.seg(x,y-v*1.4,x,y+v*1.4,white)}}
 return g
}
const field=new Pix(W,H,rgb(0x08191b));for(let j=0;j<1100;j++)field.dot(seed()*270,seed()*480,rgb(0x0d2325))
const frames=360,marks=[.35,5.85,10.88]
function frame(t,draft=false){
 if(t<1.9)return outside(t)
 if(t>9.17)return outside(1.18+(t-9.17)*.82)
 const g=new Pix();g.data.set(field.data)
 const p=E(t,3.6,6.95),open=E(t,7.02,8.14),push=E(t,7.11,8.16)
 let scale=track(t,[[1.9,2.5],[2.42,1.14],[3.76,1.13],[4.43,1.32],[6.86,1.18],[7.26,1.24],[8.52,.965],[9.16,.91]])
 let x=135+sin(81*t)*p*(1-open)*1.85,y=240-21*push+sin(t*54)*p*1.6
 const real=draft?0:open,zoom=scale*(1+.032*p)
 let a=rng(40);
 g.halo(136,270,207,hull[4],.08+.19*p)
 if(!draft||t<7.62){
 let tmp=new Pix(200,220);tmp.data.set(section.data)
 for(let j=0;j<26;j++){
  let ang=a()*TAU,d=58*sqrt(a()),u=101+d*cos(ang)+5*p*sin(t*6+j),v=109+d*sin(ang)+6*p*cos(t*4+j)
  let b=(2+3*a())*(1+.85*p)
  if(j===0){u=83;v=75;b=8+p*4}
  tmp.oval(u,v,b+1,b+1,blend(rgb(0x235573),hull[2],p))
  tmp.oval(u,v,b,b,blend(rgb(0x40cde6),ivory,p))
  tmp.oval(u-1,v-1,b*.68,b*.69,blend(rgb(0x91eafa),fluff[6],p))
  tmp.oval(u-b*.3,v-b*.33,1.4,1.4,white)
 }
 if(real>0){
 const sides=[new Pix(200,220),new Pix(200,220)]
 for(let j=0;j<tmp.data.length;j++){let u=j%200,v=floor(j/200),m=97+sin(v*.147)*6+cos(v*.301)*3-.12*(v-100);sides[u>m?1:0].data[j]=tmp.data[j]}
 for(let s of [-1,1])g.draw(sides[(s+1)/2],x+s*real*82,y+real*92,100,107,zoom*(1-real*.48),s*(real*.9+.36*push),1-E(t,8.05,8.59))
 }else g.draw(tmp,x,y,100,107,zoom)
 }
 if(!draft&&push>0||draft&&t>=7.62){
 let k=draft?1:push;g.draw(popped,x,y-9*k,136,136,.968*k,.41*sin(k*PI)-.32*k)
 }
 if(t>6.98&&!draft){
 let dt=t-7;for(let j=0;j<96;j++){
 let a1=a()*TAU,v=37+145*a(),sx=132+cos(a1)*v*dt,sy=213+(sin(a1)*v-116)*dt+85*dt*dt
 if(j%3)g.rect(sx,sy,2,3,fluff[5+floor(a()*4)]);else g.halo(sx,sy,11+7*dt,ivory,.32*E(dt,1.49,.5))
 }}
 status(g,t<2.46?'REWIND':'SLOW',t<2.46)
 const label=(lo,hi,name,x0,y0,dx,dy,rev=false)=>tag(g,name,x0,y0,x+dx*zoom,y+dy*zoom,min(E(t,lo,lo+.18),E(t,hi,hi-.12)),rev)
 label(2.48,3.94,'MOISTURE',26,78,-17,-32);label(2.9,4.75,'STARCH',202,382,24,8,true)
 label(4.03,5.41,'HARD SHELL',155,65,63,-47,true)
 if(t>=5.04&&t<=6.96)for(let i=0;i<6;i++){
  let angle=i*TAU/6+.11,m=25+15*E(t,5.04,5.68)+sin(t*13)*4
  let pt=(r,q)=>[x+r*cos(angle)-q*sin(angle),y+r*sin(angle)+q*cos(angle)]
  let line=[pt(20,0),pt(m+23,0),pt(m+14,7),pt(m+23,0),pt(m+14,-7)]
  g.line(line,hull[1],2.4);g.line(line,white,1)
 }
 label(5.43,6.95,'PRESSURE',88,62,-5,-63)
 if(!draft)label(7.14,7.72,'SPLIT',38,80,-10-real*52,-69+real*50)
 label(8.12,9.11,'PUFFED STARCH',132,71,24,-60,true)
 return g
}
module.exports={frame,frames,marks}
