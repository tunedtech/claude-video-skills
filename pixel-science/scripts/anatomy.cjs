const {sin,cos,abs,min,max,floor,round,PI,sqrt,hypot,pow,exp,TAU,W,H,FPS,clip,mix,smooth,E,S,rng,rgb,pal,blend,black,white,ink,ivory,hot,light,track,cat,at,Pix,type,tag,status}=require('./pixels.cjs')
const tissue=pal('432033 733243 924456 b06470 c77b80 d5898a da9793 ebb0a0 f6c9b0')
const corn=pal('753741 9e5444 be7857 d99863 dfaa77 f5c98a ffdcac ffeabc')
const scarlet=pal('451329 671827 891f30 a72d3b c84142 e65b50 fb8570 ffa987 ffd2b1')
const gold=pal('542130 913e31 be6526 f39e35 ffc442 f9dc6a fff6a2 fffbd1')
const fat=pal('9c5556 bd6f58 dc9252 f3af51 ffcd69 ffdf91 fff1b5')
const epi=[pal('793348 a85666 ca737c e39291 ffbcaa ffdbc3'),pal('8b3952 b95669 dd7a87 f59c9c ffbcb4 ffddd3'),pal('923a53 b54f66 d86a81 e98092 f6a3aa fbc1b3'),pal('7c2b48 9c3b56 bb5067 d86279 e6818a f5a096'),pal('66213c 882544 9f3354 b84966 d05a77 e5838d')]
const ww=388,off=58,mid=193
function regular(x,y,rx,ry,n,ph,R,noise=.13){let p=[];for(let k=0;k<n;k++){let a=TAU*k/n+ph,rad=1+(R()-.5)*noise;p.push([x+cos(a)*rx*rad,y+sin(a)*ry*rad])}return p}
function baseY(x){return 231+4*sin((x-14)*.13)+3*sin(x*.057)+1.6*cos(x*.33)}
function topY(x){return 153+sin(x*.115)*1.25+1.2*sin(x*.06)}
function veinY(x){return 365+5*cos(x*.027)+2*sin(.053*x)}
function axonY(x){return 320+5*sin(x*.035+.67)+2*cos(.075*x)}
function mat(){
 let g=new Pix(ww,555,rgb(0x101c1e)),R=rng(944)
 g.rect(0,0,ww,100,rgb(0x0c1719))
 for(let i=0;i<200;i++){let x=R()*ww,y=R()*380+105;g.dot(x,y,rgb(0x162326))}
 g.rect(0,160,ww,325,tissue[4])
 for(let i=0;i<560;i++){
    let x=R()*ww,y=R()*201+211,d=R()*18+5,e=R()*21-10
    let p=cat([[x-d,y-e],[x-.55*d,y-2],[x,y+1],[x+.5*d,y+e*.5+3*R()],[x+d,y+e]])
    g.line(p,blend(tissue[4],R()<.6?tissue[7]:tissue[2],R()*.47+.16),R()>.7?1.5:1)
    if(i%9===1){g.line(p.slice(5,13),tissue[3],1);g.line(p.slice(7,11),tissue[2])}
 }
 // Deep tissue. Fat lobules have irregular outlines with a lit upper left edge.
 g.rect(0,409,ww,148,tissue[3])
 for(let r=0;r<6;r++)for(let i=-1;i<14;i++){
   let x=i*32+(r%2)*16+R()*5,y=421+r*23+R()*6
   let p=regular(x,y,18,15,8,R(),R,.32)
   let f=q=>p.map(([a,b])=>[x+(a-x)*q,y+(b-y)*q])
   g.poly(p,fat[1]);g.poly(f(.87),fat[2]);g.poly(f(.79).map(([x,y])=>[x-1,y-1]),fat[i%2?3:4]);g.oval(x-5,y-5,7,3.5,fat[5]);g.seg(x-9,y-6,x-4,y-7,fat[6],1)
 }
 for(let x=0;x<ww;x++) {let v=395+sin(x*.036)*3;g.rect(x,v,1,12,tissue[4]);g.rect(x,v+7,1,4,tissue[2]);g.rect(x,v+5,1,2,tissue[6])}
 // Small capillary loops, branching from two larger supply vessels.
 function tube(p,w){
   let a=cat(p)
   g.line(a,scarlet[0],w+1);g.line(a,scarlet[2],w)
   g.line(a.map(([x,y])=>[x-1,y-.5]),scarlet[3],max(0,w-1.6))
   g.line(a.map(([x,y])=>[x-1.3,y-.9]),scarlet[5],0)
   for(let i=2;i<a.length;i+=4)g.dot(a[i][0]-1,a[i][1],scarlet[7])
 }
 let p=Array.from({length:18},(_,i)=>[i*24,282+sin(i*1.1)*6+sin(i*3)*2])
 tube(p,3.4)
 for(let x=15;x<400;x+=67){
   tube([[x,279+6*sin(x/20)],[x+R()*7,262],[x+4,234],[x+9,227],[x+14,235],[x+17,261],[x+24,283+5*sin((x+24)/21)]],2.8)
   if(x%2){tube([[x+23,281],[x+15,306],[x+21,327],[x+30,348],[x+31,367]],4.3)}
   else{tube([[x+2,281],[x+4,303],[x-6,321],[x-9,345],[x-5,365]],3.5)}
 }
 for(let x=0;x<ww;x++){let v=veinY(x),d=16+sin(.12*x)+.85*sin(.3*x)
   let section=[[d+6,0],[d+4,4],[d+2,7],[d,2],[d-2,1],[d-4,0]]
   for(let [h,c] of section)g.rect(x,v-h,1,2*h,scarlet[c])
   for(let i=0;i<2;i++)g.dot(x,v+(i?1:-1)*(R()*(d-6)),scarlet[1])
 }
 for(let i=0;i<110;i++){
   let x=R()*ww,y=veinY(x)+(R()<.5?-1:1)*(17+R()*2)
   g.seg(x,y,x+R()*6,y,scarlet[R()<.4?4:8])
 }
 // Sweat ducts.
 for(let [x,y] of [[114,342],[276,341]]){
   let duct=cat([[x,165],[x+5,178],[x-4,206],[x+1,241],[x-4,261],[x,287],[x-3,311],[x,y-10]])
   for(let k=0;k<70;k++){let a=k*.39;duct.push([x+14*cos(a)*sin(a*.71),y-9+10*sin(a)])}
   g.line(duct,tissue[1],5.3);g.line(duct,corn[2],4.1);g.line(duct,corn[5],3.2);g.line(duct,corn[1],1)
   for(let i=1;i<duct.length;i+=2){let [u,v]=duct[i];g.rect(u+1,v,2,2,corn[2]);g.seg(u-3,v,u-2,v+1,corn[7])}
 }
 // Receptor bodies and a branching touch-sensitive ending.
 for(let [x,y] of [[148,300],[309,311],[48,315],[232,309]]){
   g.path([[x,y],[x,y+11],[x+6,axonY(x+6)]],gold[0],1.7);g.path([[x,y],[x,y+11],[x+6,axonY(x+6)]],gold[5],.8)
   g.oval(x,y,8,11,tissue[1]);g.oval(x,y,7,10,corn[3]);g.oval(x-1,y-1,5,8,corn[6])
   for(let v=-5;v<=6;v+=3)g.seg(x-4,y+v,x+3,y+v-2,corn[2])
   g.seg(x-4,y-5,x-4,y-1,ivory,1)
 }
 // Polygonal cells in a staggered lattice. Lighter flattened cells flank the surface.
 for(let x=0;x<ww;x++)g.rect(x,topY(x)+1,1,baseY(x)-topY(x),epi[4][0])
 for(let r=4;r>=0;r--){
   for(let i=-1;i<31;i++){
     let x=i*13.8+(r%2)*7+R()*2.5,base=baseY(x)
     let y=[172,182.7,194.3,207,base-9][r]+sin(x*.12)*1.3+R()*2
     let rx=7.85+R()*1.45,ry=[6.2,7.35,8.55,8.9,10.1][r]+R()*1.1
     let p=regular(x,y,rx,ry,8,.31+R()*.44,R,.34),c=epi[r],j=R()<.29
     let f=(q,dx=0,dy=0)=>p.map(([a,b])=>[x+dx+(a-x)*q,y+dy+(b-y)*q])
     g.poly(p,c[0]);g.poly(f(.92),c[j?1:2]);g.poly(f(.8,-.6,-1),c[j?2:3]);g.poly(f(.66,-.7,-1),c[j?3:4])
     let n=x+(R()-.5)*4,l=y+(R()-.5)*2
     g.oval(n,l,2.7,ry*.34,c[2]);g.oval(n+.6,l+.7,1.7,ry*.24,c[1]);g.dot(n-1,l-1,c[4])
     g.seg(x-4,y-ry*.55,x-1,y-ry*.7,c[5],.5);g.dot(x+4,y-1,c[3])
   }
 }
 for(let x=0;x<ww;x++)g.rect(x,topY(x),1,15,corn[0])
 for(let r=2;r>=0;r--)for(let i=-1;i<=21;i++){
   let x=i*20+R()*5+10*(r%2),y=topY(x)+r*4.4+2
   let p=regular(x,y,13,3.1,8,.4,R,.28)
   g.poly(p,corn[1]);g.poly(p.map(([u,v])=>[u,v-1]),corn[R()>.45?4:3])
   g.seg(x-8,y-1.5,x+6,y-1,corn[r?5:6],.8);g.seg(x-7,y-2,x-3,y-2,corn[7])
 }
 for(let x of [114,276]){
   let p=cat([[x,235],[x-3,206],[x+2,201],[x-2,194],[x+4,188],[x,179],[x+1,171],[x-3,162],[x+4,154]])
   g.line(p,tissue[1],3.2);g.line(p,corn[4],2);g.line(p,corn[1],.9);g.oval(x+4,154,4,2,corn[1])
 }
 return g
}
const still=mat()
function blood(g,t){
 const R=rng(33)
 for(let i=0;i<93;i++){
   let a=R()*TAU,p=R()*ww,off=R()*20-10
   let x=(p+ww*10+(36+11*cos(a)+8*(1-abs(off)*.1))*t+1.85*sin(t*7+a))%ww,y=veinY(x)+off+1.3*sin(a+t*3)
   if(i%14===0){
     let P=regular(x,y,5,5,11,a+t,R,.42)
     g.poly(P,scarlet[2]);g.oval(x,y,4.7,4.7,rgb(0xe9bfb4));g.oval(x,y,3.4,3.6,ivory)
     g.oval(x+1,y-.8,2,1.8,rgb(0xbc7794));g.oval(x-.5,y+1,2.3,1.4,rgb(0xd392a0));g.dot(x-2,y-2,white)
   }else{
     let A=2.8+R()*1.9,B=1.4+abs(sin(a+1.9*t))*1.7
     g.oval(x,y,A+.8,B+.8,scarlet[0]);g.oval(x,y,A,B,scarlet[4]);g.oval(x,y-1,A*.8,B*.64,scarlet[6]);g.oval(x+.3,y,A*.52,B*.46,scarlet[2]);g.seg(x-A*.6,y-B*.65,x,y-B*.7,scarlet[8])
   }
 }
}
module.exports={ww,off,mid,still,blood,axonY,tissue,corn,scarlet,gold,epi,regular}
