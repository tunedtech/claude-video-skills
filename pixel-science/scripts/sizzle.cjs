// 48 kHz stereo. The crack leads the slow-motion bloom.
const {rng,sin,cos,PI,exp,min,max,sqrt}=require('./pixels.cjs')
const R=48000,N=12*R,f=new Float32Array(2*N),rand=rng(44)
function add(s,d,v,pan,fn){
 for(let i=0,n=Math.round(d*R);i<n;i++){
  let j=2*(Math.round(s*R)+i);if(j<0||j+1>=f.length)continue
  let x=fn(i/R,i/n)*v*min(1,i/24,(n-i)/210,(N-j/2)/7000)
  f[j]+=x*sqrt(1-pan);f[j+1]+=x*sqrt(1+pan)
 }
}
function pluck(t,hz,d,g,pan=0){
 add(t,d,g,pan,(a,u)=>exp(-u*4)*(sin(PI*2*hz*a)+.26*sin(PI*4*hz*a)+.18*sin(PI*6*hz*a)))
}
function pop(t,g,p){
 add(t,.23,.29*g,p,(a,u)=>exp(-31*a)*sin(2*PI*(a*114+6*(1-exp(-a*84)))))
 add(t,.12,.14*g,p,(a,u)=>(rand()-.5)*2*exp(-u*10))
 pluck(t+.032,251,.113,.086*g,p)
 for(let j=0;j<10;j++)pluck(t+.078+rand()*.15,500+rand()*1700,.068,.015*g,rand()-.5)
}
for(let i=0;i<180;i++){
 let t=rand()*12;if(t>2&&t<9.17)continue
 add(t,.055,.013+rand()*.021,rand()-.5,(a,u)=>(rand()*2-1)*exp(-u*8))
}
for(let j=0;j<48;j++){
 let t=.25*j,h=[45,50,43,48,41,43][j>>3],hz=440*2**((h-69)/12)
 if(j%2===0)pluck(t,hz,.38,.080)
 if(j%2)pluck(t,hz*[3,4,5,6][(j>>1)%4],.22,.033,-.2)
 if(j%4===0)add(t,.14,.076,0,a=>sin(PI*2*(61*a+1-exp(-a*57)))*exp(-a*28))
 if(j%4===2)add(t,.093,.037,.18,(a,u)=>(rand()*2-1)*exp(-u*6))
}
pop(.72,1.24,-.12);pop(7.05,1,.16)
for(let t of [1.64,2,2.18,9.63,9.99,10.17])pluck(t,130,.128,.136)
for(let j=0;j<15;j++)pluck(1.9+j*.036,1360-62*j,.059,.047)
for(let t of [2.49,2.95,4.03,5.43,7.22,8.14]){
 pluck(t,784,.09,.046,-.21);pluck(t+.055,1050,.12,.036,.21)
}
for(let i=0;i<45;i++){
 let a=i/45;pluck(3.1+3.81*sqrt(a),230+710*a+110*rand(),.08,.022+.016*a,rand()-.5)
}
add(7.08,1.54,.033,0,(t,u)=>(rand()-.5)*sin(PI*u)**1.5)
for(let i=0;i<10;i++)pluck(7.24+i*.109,261.6*2**([0,4,7,12,16,19,24,28,31,36][i]/12),.36,.066,.3*sin(i*1.7))
for(let i=0;i<6;i++)pluck(10.61+i*.104,[523,659,784,988,1046,1568][i],.92,.083,.18*cos(i))
let b=new Int16Array(2*N);for(let j=0;j<b.length;j++)b[j]=Math.round(29300*Math.tanh(1.71*f[j]))
module.exports=Buffer.from(b.buffer)
