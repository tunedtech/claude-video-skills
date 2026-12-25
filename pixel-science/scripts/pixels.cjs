// Pixel stage. Positive y is down. Output pixels are RGBA on little-endian machines.
const {sin,cos,abs,min,max,floor,round,PI,sqrt,hypot,pow,exp}=Math, TAU=PI*2
const W=270,H=480,FPS=30,clip=(v,a=0,b=1)=>max(a,min(b,v)), mix=(a,b,k)=>a+(b-a)*k
const smooth=v=>(v=clip(v),v*v*(3-2*v)), E=(t,a,b)=>smooth((t-a)/(b-a)), S=(t,a,b)=>clip((t-a)/(b-a))
function rng(seed=91){let i=seed;return()=>((i=Math.imul(i,1664525)+1013904223)>>>0)/4294967296}
let rand=rng()
function rgb(hex){return (0xff000000|((hex&255)<<16)|(hex&65280)|(hex>>>16))>>>0}
const pal=s=>s.split(' ').map(v=>rgb(parseInt(v,16)))
function blend(a,b,q){let p=1-q;return (0xff000000|(((a&255)*p+(b&255)*q)|0)|(((a>>8&255)*p+(b>>8&255)*q)<<8)|(((a>>16&255)*p+(b>>16&255)*q)<<16))>>>0}
const [black,white,ink,ivory,hot,light]=pal('080e14 fffdf6 361623 fff0cb ffd05a fffacc')
function track(t,keys){for(let i=1;i<keys.length;i++)if(t<keys[i][0])return mix(keys[i-1][1],keys[i][1],E(t,keys[i-1][0],keys[i][0]));return keys.at(-1)[1]}
function cat(p,l=6){let a=[];for(let j=0;j<p.length-1;j++){let b=p[max(0,j-1)],c=p[j],d=p[j+1],e=p[min(j+2,p.length-1)];for(let i=0;i<l;i++){let u=i/l;a.push([0,1].map(k=>c[k]+.5*u*(d[k]-b[k]+u*(2*b[k]-5*c[k]+4*d[k]-e[k]+u*(3*(c[k]-d[k])+e[k]-b[k])))))}}return [...a,p.at(-1)]}
function at(p,q){let i=clip(q)*(p.length-1),j=floor(i),k=min(j+1,p.length-1);return [mix(p[j][0],p[k][0],i-j),mix(p[j][1],p[k][1],i-j)]}
class Pix{
 constructor(w=W,h=H,c=0){this.w=w;this.h=h;this.data=new Uint32Array(w*h);if(c)this.data.fill(c)}
 dot(x,y,c){x=round(x);y=round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.data[y*this.w+x]=c}
 get(x,y){x=round(x);y=round(y);return x>=0&&y>=0&&x<this.w&&y<this.h?this.data[y*this.w+x]:0}
 rect(x,y,w,h,c){let a=max(0,round(x)),b=min(this.w,round(x+w));if(a>=b)return;for(let j=max(0,round(y)),v=min(this.h,round(y+h));j<v;j++)this.data.fill(c,j*this.w+a,j*this.w+b)}
 oval(x,y,rx,ry,c){for(let j=max(0,Math.ceil(y-ry));j<=min(this.h-1,y+ry);j++){let n=rx*sqrt(max(0,1-((j-y)/ry)**2)),a=max(0,Math.ceil(x-n)),b=min(this.w-1,floor(x+n));if(b>=a)this.data.fill(c,j*this.w+a,j*this.w+b+1)}}
 seg(x,y,u,v,c,r=0){let d=Math.ceil(max(abs(u-x),abs(v-y)))||1;for(let i=0;i<=d;i++){let a=round(mix(x,u,i/d)),b=round(mix(y,v,i/d));if(!r)this.dot(a,b,c);else if(r<=1)this.rect(a,b,2,2,c);else this.oval(a,b,r,r,c)}}
 line(p,c,r=0){for(let i=1;i<p.length;i++)this.seg(...p[i-1],...p[i],c,r)}
 path(p,c,r=0){this.line(cat(p),c,r)}
 poly(p,c){let a=this.h,b=0;for(let v of p){a=min(a,v[1]);b=max(b,v[1])}for(let y=max(0,Math.ceil(a));y<=min(b,this.h-1);y++){let xs=[];for(let i=0,j=p.length-1;i<p.length;j=i++){let [X,Y]=p[i],[u,v]=p[j];if((Y<=y&&v>y)||(Y>y&&v<=y))xs.push(round(X+(y-Y)*(u-X)/(v-Y)))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)this.rect(xs[i],y,xs[i+1]-xs[i],1,c)}}
 blob(p,c){this.poly(cat([p.at(-1),...p,p[0],p[1]],5).slice(5,-5),c)}
 // Transform a sprite around its local pivot. Sample pixels with nearest-neighbor.
 draw(s,x,y,ox=0,oy=0,z=1,r=0,opacity=1){
 const a=cos(r)/z,b=sin(r)/z,w=s.w,h=s.h,D=this.data,src=s.data,sw=this.w
 for(let j=0;j<this.h;j++){
   let u=ox-a*x+b*(j-y),v=oy+b*x+a*(j-y),k=j*sw
   for(let i=0;i<sw;i++,k++,u+=a,v-=b){let U=floor(u+.5),V=floor(v+.5);if(U>=0&&V>=0&&U<w&&V<h){let c=src[V*w+U];if(c)D[k]=opacity>=1?c:blend(D[k],c,opacity)}}
 }}
 halo(x,y,r,c,q){if(q<.001)return;for(let j=max(0,floor(y-r));j<min(this.h,y+r);j++)for(let i=max(0,floor(x-r));i<min(this.w,x+r);i++){let k=1-((i-x)**2+(j-y)**2)/(r*r);if(k>0)this.data[j*this.w+i]=blend(this.data[j*this.w+i],c,k*k*q)}}
}
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?-.!:+/'
const codes=['0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f','1f10101e101010','0f10101311110f','1111111f111111','0e04040404040e','0702020212120c','11121418141211','1010101010101f','111b1515111111','11191513111111','0e11111111110e','1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404','1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404','1f01020408101f','0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e','0e110102040004','0000001f000000','00000000000606','04040404040004','00060000000600','0004041f040400','01010204081010']
function type(g,str,x,y,c=white,sc=1,shade=1){if(shade){for(let [i,j] of [[0,1],[1,1],[-1,1],[1,0],[-1,0],[0,-1]])type(g,str,x+i,y+j,black,sc,0)}
 for(let a of str){let code=codes[letters.indexOf(a)];if(code){for(let i=0;i<7;i++){let b=parseInt(code.slice(i*2,i*2+2),16);for(let j=0;j<5;j++)if(b&(16>>j))g.rect(x+j*sc,y+i*sc,sc,sc,c)}}x+=6*sc}}
function tag(g,name,x,y,u,v,f=1,right=false){if(f<=0)return
 let x0=right?x+4:x+name.length*6-6, y0=y+11
 const p=[[x0,y0],[x0,y0+min(abs(v-y0)*.3,20)],[u,v]]
 let q=clip(f*1.35),[a,b]=at(p,q),line=[...p.slice(0,floor(q*2)+1),[a,b]]
 g.line(line.map(([X,Y])=>[X+1,Y+1]),black);g.line(line,white)
 if(q>=.99){g.rect(u-2,v-2,5,5,black);g.rect(u-1,v-1,3,3,white)}
 type(g,name.slice(0,Math.ceil(f*name.length)),x,y)
}
function status(g,name,rev=false){let x=15,y=33;for(let j=0;j<(rev?2:1);j++){let d=x+6*j;g.poly(rev?[[d+6,y],[d,y+4],[d+6,y+9]]:[[d,y],[d+6,y+4],[d,y+9]],white)}type(g,name,x+(rev?16:10),y+1)}
module.exports={sin,cos,abs,min,max,floor,round,PI,sqrt,hypot,pow,exp,TAU,W,H,FPS,clip,mix,smooth,E,S,rng,rgb,pal,blend,black,white,ink,ivory,hot,light,track,cat,at,Pix,type,tag,status}
