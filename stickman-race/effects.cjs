// Original procedural sound effects. Times are seconds from the first frame.
module.exports=function makeEffects(){
 const hz=48000,n=16*hz,a=new Float32Array(n),tau=Math.PI*2
 let r=91207
 function hit(at,duration,volume,fn){
  const off=Math.round(at*hz),L=Math.floor(hz*duration);let low=0,mid=0,hi=0;
  for(let i=0;i<L&&off+i<n;i++){
   r=(Math.imul(1664525,r)+1013904223)>>>0;let noise=r/2147483648-1
   low+=.015*(noise-low);mid+=.19*(noise-mid);hi+=.57*(noise-hi)
   let v=fn(i/hz,i/L,noise,low,mid,hi)
   if(i+off>=0)a[i+off]+=v*volume*Math.min(1,i/50,(L-i)/420)
  }
 }
 function bounce(at,v=.25,h=102){
  hit(at,.28,v,(t,u,w,l,m)=>Math.exp(-t*28)*(Math.sin(tau*(h*t+.37*(1-Math.exp(-t*95))))*.74+m*.63+l*1.93)+Math.exp(-t*101)*.24*w)
  hit(at+.002,.135,v*.40,(t,u)=>Math.exp(-t*33)*Math.sin(tau*t*226))
  hit(at+.001,.18,v*.25,(t,u,w,l,m)=>Math.exp(-t*56)*(m*2.9+Math.sin(tau*t*358)))
 }
 function shoe(at,v=.15,squeak=0){
  bounce(at+.03,v*.68,71)
  hit(at,.115,v*1.5,(t,u,w,l,m)=>Math.sin(Math.PI*u)**2*(.31*m+l*2.3))
  if(squeak)hit(at+.02,.121,v*.7,(t,u,w,l,m)=>Math.sin(u*Math.PI)**2*(m+.62*Math.sin(tau*(t*squeak+2.7*Math.sin(56*t)+.38*Math.sin(120*t)))))
 }
 function rim(at,v=.12){
  for(let [f,fv] of [[397,.36],[581,.20],[837,.175],[1479,.09],[2347,.073]])hit(at,.56,v*fv,(t,u)=>Math.exp(-t*(9+f/300))*Math.sin(tau*t*f))
  bounce(at,v,142)
 }
 function net(at,v=.26){
  hit(at-.012,.216,v,(t,u,w,l,m,h)=>Math.sin(Math.pow(u,.81)*Math.PI)**1.4*(m*.42+h*.12+2.33*l)*(.81+.24*Math.cos(133*t)))
  for(let i of [0,1,2,3])hit(at+.023+i*.031,.024,v*.36,(t,u,w,l,m)=>Math.sin(u*Math.PI)*(m-l))
  hit(at+.038,.12,v*.74,(t,u,w,l,m)=>Math.exp(-t*33)*(1.03*l+m+.35*Math.sin(tau*172*t)))
 }
 function fly(at,v=.07){hit(at,.27,v,(t,u,w,l,m)=>Math.sin(u*Math.PI)*(m*.21+l*1.7))}
 function chord(at){for(let [i,f] of [349,440,523,698].entries())hit(at+i*.086,1.09,.053,(t,u)=>Math.exp(-u*4.9)*Math.sin(tau*f*t))}
 hit(0,16,.076,(t,u,w,l,m)=>Math.min(t*6,1,(16-t)*6)*(l*.53+m*.016+.018*Math.sin(t*339))*(.62+.12*Math.sin(t*1.74)))
 for(const t of [1.2,3.6,6,1.5,4.9,13.2,13.5]){
   shoe(t-.14,.078,t===1.2||t===4.9||t===13.5?1183:0);fly(t,.057);bounce(t+.35,.085,77)
 }
 for(const t of [1.82,4.22,6.62]){net(t,.168);bounce(t+.465,.18);bounce(t+.76,.075,161)}
 for(const [t,z] of [[2.35,3.15],[5.85,6.719]]){rim(t,.21);bounce(z,.235);bounce(z+.297,.094,162)}
 for(const t of [3.91,4.24,9.33,9.57,9.82,10.02,10.25,10.46,10.68])shoe(t,.124,[3.91,9.33,10.46].includes(t)?1030:0)
 hit(7.99,1.14,.033,(t,u,w,l,m)=>Math.sin(u*Math.PI)*(3*l+.26*m))
 for(let i=0;i<3;i++)hit(10.83+.65*i,.29,.068,(t,u)=>Math.sin(tau*(i==2?599:399)*t)*Math.exp(-u*6))
 bounce(14.37,.25,96);net(14.4,.255);chord(14.51);
 for(const [t,v] of [[14.775,.22],[14.95,.119],[15.228,.088],[15.362,.06],[15.426,.028],[15.475,.16],[15.811,.085],[15.972,.05]])bounce(t,v,118)
 
 // Early court reflections followed by a diffuse decay.
 const dry=a.slice()
 for(const [delay,gain] of [[.017,.122],[.031,.097],[.053,.096],[.079,.078],[.095,.066],[.116,.042]]){
  const off=Math.round(delay*hz);let q=0
  for(let i=off;i<n;i++){q+=.43*(dry[i-off]-q);a[i]+=gain*q}
 }
 for(const delay of [1693,1861,2131,2311,2477,2677,2897]){
   const buf=new Float32Array(delay);let q=0
   for(let i=0;i<n;i++){let j=i%delay;q+=.48*(buf[j]-q);buf[j]=dry[i]+q*.49;a[i]+=q*.061}
 }
 let out=Buffer.alloc(n*2)
 for(let i=0;i<n;i++)out.writeInt16LE(Math.round(29500*Math.min(1,(n-i)/5900)*Math.tanh(a[i]*1.65)),i*2)
 return out
}
