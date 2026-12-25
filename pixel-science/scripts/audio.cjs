// Original twelve-bar miniature, 108 BPM. Synthesis only.
const {sin,cos,exp,PI,pow,abs,max,min,sqrt,floor}=Math
const {rng,clip,E,mix}=require('./pixels.cjs'),r=rng(5249)
const sr=48000,N=1280000,B=60/108
const L=new Float32Array(N),R=new Float32Array(N),music=[new Float32Array(N),new Float32Array(N)]
const freq=n=>440*2**((n-69)/12)
const f=(p,shape)=>{let x=p-floor(p)
 if(shape==='tri')return 1-abs(x*4-2)
 if(shape==='pulse')return x<.28?.72:-.28
 if(shape==='round')return .72*sin(p*6.283185)+.19*sin(p*12.56637)+.09*sin(p*18.84956)
 return sin(6.283185*p)
}
function synth(start,d,volume,fn,pan=0,group=null){
 let a=Math.round(start*sr),n=Math.round(d*sr),l=volume*sqrt(1-pan),rr=volume*sqrt(1+pan),left=group?music[0]:L,right=group?music[1]:R
 for(let i=0;i<n;i++){let v=fn(i/sr,i/n,i)*min(1,(n-i)/90,i/22),j=(a+i+N)%N;left[j]+=l*v;right[j]+=rr*v}
}
function blip(s,d,lo,hi,v,shape='tri',pos=0,decay=3,group=null,attack=.002){
 let p=0
 synth(s,d,v,(t,u,i)=>{p+=lo*pow(hi/lo,u)/sr;return f(p,shape)*min(1,t/attack)*exp(-decay*u)*min(1,(1-u)*7)},pos,group)
}
function noise(s,d,lo,hi,v,p=0,shape=(u)=>sin(u*PI)**2,group=null){
 let l=0,h=0,A=1-exp(-6.28*hi/sr),D=1-exp(-6.28*lo/sr)
 synth(s,d,v,(t,u)=>{let a=r()*2-1;l+=A*(a-l);h+=D*(a-h);return (l-h)*shape(u)},p,group)
}
function knock(s,d,low,v,group=null){
 synth(s,d,v,(t,u)=>sin(PI*2*(low*t+1.97*(1-exp(-t*71))))*exp(-u*5.2),0,group)
}
let bars=[
 [45,52,[60,64,69,71]],[41,48,[60,64,67,69]],[38,45,[60,65,69,72]],[40,47,[59,64,68,74]],
 [45,52,[60,64,67,71]],[43,50,[59,62,67,69]],[41,48,[60,64,67,69]],[40,47,[59,64,68,74]],
 [38,45,[60,65,69,72]],[43,50,[59,62,67,71]],[48,43,[59,64,67,72]],[40,47,[59,64,68,71]]]
const melody=[
 [76,0,81,0,0,79,76,0],[72,0,0,76,0,0,0,0],[0,69,72,0,77,0,76,0],[71,0,68,0,0,0,0,0],
 [76,0,0,72,0,76,79,0],[0,0,74,0,0,71,72,0],[69,72,0,76,0,0,0,0],[0,0,0,0,0,0,71,0],
 [0,69,72,0,77,0,76,0],[74,0,0,67,0,0,0,0],[72,0,76,0,79,0,84,0],[0,0,80,0,76,71,0,0]]
for(let i=0;i<12;i++){
 let [b,k,ch]=bars[i],at=4*B*i
 for(let j=0;j<16;j++){
  let swing=(j%2)*.009,s=at+j*B/4+swing,h=i===7?.15:1
  if([0,3,6,8,12,14].includes(j)){
   let n=freq(j===3?b+12:j===6||j===14?k:b)
   blip(s,.31,n,n,.115,'tri',0,2.9,1,.004)
   blip(s,.29,n*.5,n*.5,.054,'sin',0,2.8,1)
  }
  if([0,6,10].includes(j)){knock(s,.21,66,.135*h,1);noise(s,.022,1550,4600,.048,0,u=>exp(-9*u),1)}
  if([4,12].includes(j)){
   noise(s,.115,2000,9000,.118*h,.1,u=>exp(-5*u),1);blip(s,.073,220,176,.065*h,'tri',-.1,3.5,1)
  }
  if(j%2===0||j===7)noise(s,.054,6300,13700,(j%4===2?.092:.048)*h,-.21,u=>exp(-6*u),1)
  if([2,7,11,14].includes(j)){
    for(let o=0;o<3;o++)blip(s+.012*o,.237,freq(ch[o]),freq(ch[o]),.028,'round',-.31+.27*o,3.8,1,.006)
  }
  let n=ch[[0,2,3,1,3,2,1,2][j%8]]
  if(j%2||i===2||i===4||i===9)blip(s,.129,freq(n+12),freq(n+12),.021,'pulse',.34*cos(j*2.7),2.85,1)
  if(!(j%2)&&melody[i][j/2]){
   let hz=freq(melody[i][j/2])
   blip(s,.332,hz,hz,.058,'tri',-.14,3.4,1)
   blip(s,.242,hz*2.001,hz*2.001,.022,'pulse',.24,4.3,1)
   blip(s+B*.75,.24,hz,hz,.014,'tri',.34,4,1)
  }
 }
}
// Score automation ducks under the detail sounds and cuts out on the key press.
for(let j=0;j<N;j++){
 let t=j/sr,q=.79-.27*E(t,.27,.48)*E(t,1.24,.8)-.4*E(t,1.83,2.1)*E(t,3.3,2.96)-.48*E(t,14.05,14.47)*E(t,17.19,16.55)-.4*E(t,25,25.2)*E(t,26.66,26.49)
 L[j]+=q*music[0][j];R[j]+=q*music[1][j]
}
// Dry page flutter, then a hard fiber snap.
for(let j=0;j<11;j++){
 let s=.014+j*.039+r()*.019
 noise(s,.083,900,7300,.064+.067*j/11,.55-j*.043)
 noise(s,.066,290,1770,.116,-.07)
}
function tear(s,d,v){
 for(let j=0;j<32;j++){
  let u=j/32,a=s+d*(u+r()*.032)
  noise(a,d*(.03+r()*.13),1350+r()*1200,8500,.19*v*(.42+.58*sin(PI*u)),u*.55-.26,x=>exp(-x*3))
  blip(a,.024,580+541*r(),158,.055*v,'tri',.3*u,4)
 }
}
tear(.416,.154,1.04);knock(.52,.165,118,.37);blip(.52,.087,2390,880,.095,'pulse');blip(.57,.26,1550,167,.1,'tri')
function focus(s){noise(s,.319,75,1450,.12);blip(s+.023,.247,88,246,.062,'sin',0,.35,null,.11);knock(s+.254,.176,72,.115)}
focus(1.56);focus(7.25);focus(16.4);focus(22.44)
function scrub(s,d){
 for(let j=0;j<26;j++){
   let p=j/26,x=s+d*p,fr=(j%3?1:1.54)*(420+870*(1-p)**2.6)
   noise(x,.03,1750,5800,.1,.1*cos(j));blip(x,.036,fr,fr*.64,.054,'pulse',-.2+.4*p,1.9)
 }
 noise(s,d,480,2070,.132);blip(s,d*.66,1870,380,.041,'tri',-.17,2.5);knock(s+d-.04,.18,80,.17)
}
scrub(2.03,.94);scrub(25.17,1.41)
for(let s of [3.39,5.54,7.66,9.95,12.35,13.13,16.86,19.25,20.64]){
 for(let j=0;j<4;j++)blip(s+j*.045,.034,860+j*155,640,.038,'pulse',-.3,3.5)
 blip(s+.184,.094,1440,1433,.025,'tri',.13,4)
}
noise(3.69,1.23,1450,4700,.057,.35)
noise(4.55,.59,210,800,.29)
tear(4.87,1.19,.49)
for(let i=0;i<26;i++){
 let t=5.23+r()*1.32,h=250+r()*580
 blip(t,.07,h*.53,h,.059,'round',r()-.5,2.8);noise(t,.027,700,3400,.081)
}
knock(5.88,.29,69,.23)
noise(6.13,.68,400,1800,.189,-.15);blip(6.34,.344,122,388,.067,'tri')
function fire(s,v=1){
 blip(s,.084,470,1350,.065*v,'pulse',-.16,1.9)
 blip(s,.25,920,280,.076*v,'tri',-.1,4.6);knock(s+.028,.138,146,.079*v)
 noise(s,.18,2400,8200,.096*v,.2,u=>exp(-5*u))
 for(let i=0;i<6;i++){
    let hz=[587,698,880,1046,1175,1397][i]
    blip(s+.059*i,.085,hz,hz*.985,.035*v,'tri',-.33+i*.12,3.8)
 }
}
for(let s of [1.825,6.04,8.67,9.48,10.24,11.26,12.13,17.47,17.95,19.51,20.15,20.98])fire(s,[17.95,20.15,9.48,11.26,12.13].includes(s)?.24:.68)
for(let s of [7.43,10.06,11.52,12.54,18.74,20.82,22.03])blip(s,.22,371,618,.041,'tri',.27,1.4)
for(let s of [12.28,12.9]){
 blip(s,.75,176,695,.048,'tri',.17,1.56,null,.23)
 for(let i=0;i<3;i++){
   let hz=freq([76,81,84][i])
   blip(s+.76+i*.061,.42,hz,hz,.063,'round',.21-.24*i,3.8)
 }
}
function key(s){
 for(let d of [0,.115]){
  let z=d?.61:1
  knock(s+d,.12,184,.233*z)
  noise(s+d,.054,588,11000,.384*z,0,u=>exp(-6*u))
  for(let h of [541,1017,1540])blip(s+d,.106,h,h*.984,.069*z,'sin',.1,6)
 }
}
for(let s of [14.925,15.8,16.42])key(s)
for(let s of [17.21,19.31]){tear(s,.25,.58);blip(s,.25,216,465,.082,'tri',-.13,1.28)}
tear(23.51,.41,.34);knock(24.052,.15,98,.236);noise(23.83,.42,300,4300,.17)
for(let i=0;i<5;i++){
 let s=24.11+.103*i,h=freq([72,76,79,84,88][i])
 blip(s,.42,h,h,.072,'round',i*.12-.29,4)
 blip(s+.105,.51,h*2,h*2,.021,'sin',.2,4)
}
const a=new Int16Array(N*2)
for(let j=0;j<N;j++){
 let k=(j+N-3731)%N,v=(j+N-5863)%N
 a[j*2]=Math.round(Math.tanh((L[j]+.056*R[k]+.027*L[v])*1.81)*30000)
 a[j*2+1]=Math.round(Math.tanh((R[j]+.056*L[k]+.027*R[v])*1.81)*30000)
}
module.exports=Buffer.from(a.buffer)
