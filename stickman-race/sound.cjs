// Original synthesized foley. No samples or network requests.
module.exports = function makeSound(seconds=20){
 const rate=48000,n=rate*seconds,out=new Float32Array(n),sin=Math.sin,tau=Math.PI*2;
 let seed=31;
 function hit(at,dur,vol,fn){
   let base=Math.round(at*rate),m=Math.floor(dur*rate),low=0,mid=0,hi=0;
   for(let i=0;i<m;i++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     let white=seed/2147483648-1,t=i/rate,u=i/m;
     low+=.014*(white-low);mid+=.134*(white-mid);hi+=.38*(white-hi);
     let a=fn(t,u,low,mid,hi,white);
     if(base+i>=0&&base+i<n)out[base+i]+=vol*a*Math.min(1,i/60,(m-i)/280);
   }
 }
 function step(at,v,freq){
  hit(at,.24,v,(t,u,l,m,h,w)=>.75*sin(tau*(freq*t+1.1*(1-Math.exp(-t*90))))*Math.exp(-t*30)+
  (m*.71+h*.105)*Math.exp(-t*33)+.088*(w-h)*Math.exp(-t*118));
  hit(at+.048,.095,v*.29,(t,u,l,m,h)=>sin(Math.PI*u)*(h*.35+2*l)*Math.exp(-u*1.4))
 }
 function scrape(at,dur,v){
  hit(at,dur,v,(t,u,l,m,h)=>Math.min(1,u*10,(1-u)*6)*(l*1.54+.16*m+.012*h)*
    (.55+.22*sin(19*t+sin(45*t))+.17*sin(90*t)+.13*sin(207*t)));
 }
 function clip(at,v){
  for(let [dt,hz,vol] of [[0,820,1],[.044,1336,.7],[.05,2560,.35],[.092,1960,.23]])
  hit(at+dt,.3,v*vol*.71,(t,u,l,m,h,w)=>(sin(tau*hz*t)*.61+sin(tau*hz*2.46*t)*.35)*Math.exp(-37*t)+
   (w+h)*Math.exp(-t*137));
 }
 hit(0,seconds,.036,(t,u,l,m)=>Math.min(1,(1-u)*6)*(.68+.25*sin(t*.83))*(1.8*l+.17*m));
 scrape(0,3.26,.105);
 for(let a of [.255,.71,1.156,1.586,2.012,2.45,2.99])step(a,.256,78);
 for(let a of [.26,.75,1.24,1.72,2.06,2.53])step(a+.073,.166,125);
 hit(2.11,1.35,.12,(t,u,l,m,h)=>sin(Math.PI*Math.sqrt(u))*(l*1.29+.4*m+.058*h));
 hit(2.17,.69,.028,(t,u,l,m)=>Math.exp(-5*u)*sin(tau*(837*t+3*Math.exp(-20*t))));
 step(3.64,.23,68);scrape(3.72,.39,.078);scrape(4.36,.64,.19);
 clip(4.973,.15);step(5.03,.18,139);
 step(6.096,.29,76);scrape(6.43,.35,.16);
 hit(7.48,1.41,.063,(t,u,l,m,h)=>(1.6*l+.26*m)*sin(Math.PI*u));
 step(8.93,.354,69);clip(9.064,.1);
 hit(9.07,.77,.12,(t,u)=>sin(tau*(119*t-28*t*t))*Math.exp(-9*u));
 scrape(9.21,2.79,.205);
 for(let a of [9.71,10.105,10.48,10.875,11.25,11.64])step(a,.27+.033*sin(a*6),80+sin(a*8)*5);
 step(12,.27,66);
 for(let j=0;j<10;j++){step(12.07+j*.37,.135+.044*Math.sin(j*4),107+j);step(12.2+j*.325,.235+.023*Math.sin(j*2),74+j*1.9)}
 hit(14.93,1.65,.175,(t,u,l,m,h)=>sin(Math.PI*Math.sqrt(u))*(l*1.29+.39*m+.052*h));
 for(let [i,hz] of [392,494,587,784].entries())hit(14.99+.114*i,1,.074,(t,u)=>Math.exp(-6*u)*sin(tau*hz*t));
 step(16.20,.24,68);scrape(16.96,.47,.137);clip(17.84,.21);
 step(18.79,.34,65);clip(18.91,.08);scrape(18.95,1.05,.205);
 step(19.23,.23,86);step(19.65,.26,87);
 let data=Buffer.alloc(n*2);
 for(let i=0;i<n;i++)data.writeInt16LE(Math.round(Math.min(1,(n-i)/3700)*29480*Math.tanh(out[i]*1.72)),i*2);
 return data
}
