const out=document.getElementById('output');out.width=W;out.height=H;let ctx=out.getContext('2d')
const plaque=texture(canvas(512,172,(d,w,h)=>{
 d.fillStyle='#132e4f';d.beginPath();d.roundRect(0,0,w,h,35);d.fill();d.strokeStyle='#ffcb46';d.lineWidth=10;d.beginPath();d.roundRect(13,13,w-26,h-26,26);d.stroke()
 d.font='900 75px Arial Black';d.textAlign='center';d.fillStyle='#ffda50';d.fillText('3rd GRADE',w/2,114,446)
}))
let sign=group(scene,-2.54,0,5.57);sign.rotation.y=pi;cyl(sign,0,2.02,0,.018,2.4,gold);rect(sign,0,2.91,0,1.46,.49,new T.MeshBasicMaterial({map:plaque,alphaTest:.2,side:T.DoubleSide}))
let flash=glow(scene,-1.18,1.02,5.12,2.42,2.42,0xffffef,0)
const view = (s,y,z,tx,ty,tz=0,fov=41,roll=0)=>{
 camera.position.set(s,y,z);camera.lookAt(tx,ty,tz);camera.rotateZ(roll);camera.fov=fov;camera.updateProjectionMatrix()
}
function setup(t){
 let x=stageX(t),spin=S(13.05,14.94,t),ang=pi*spin
 let {headX,headY}=animateThief(t,t<16.99?ang:0)
 thief.visible=t<14.94||t>=16.99
 let rev=t>=13.2&&t<16.99
 glass.visible=classRope.visible=rev
 for(let s of scene.children){if(!s.isGroup||s===thief||s===glass||s===arch||s===jewel)continue;if(s.position.z>5)s.visible=rev}
 if(rev)for(let p of pupils)p(t)
 flash.material.opacity=2.94*bell(t,15.69,.047)
 sign.rotation.z=.044+.055*sin(t*3)
 for(let [i,l] of lasers.entries())l.visible=t<[1.46,2.72,5.94][i]&&t>[-1,1.45,2.715][i]
 dust.position.set(t*.043,.08*cos(t*.74),0)
 if(t>=10.985&&t<12.095){let u=(t-10.985)/1.11;view(-4.1+1.2*u,4.8+u*.74,6.24+1.01*u,-.91,1.05,-1.12,52+4*u,-.04+.044*u);for(let o of lasers)o.visible=true}
 else if(t<1.46){
 let u=S(0,1.6,t)
 view(x+3.83-1.36*u,.83+.81*u,5.22+.52*u,x+.55,1.24+.47*bell(t,.84,.48),0,41,-.075+.089*u)
 }else if(t<2.72){
 let u=(t-1.46)/1.26
 if(settings.post)view(x+.64,1.96,5.42,x+.42,1.33,0,40)
 else view(x+3.96-1.74*u,.63+.49*u,3.9+.24*u,x+.62,1.3+.08*cos(u*tau),0,40,.07-u*.12)
 }else if(t<3.7){
 let u=t-2.72
 view(x+1.92,.69-.37*u,5.28-.3*u,x-.44*S(.08,.65,u),1.22-.36*u,0,42,.05-.11*u)
 }else if(t<4.82){
 let u=(t-3.7)/1.12
 view(headX+1.65-1.76*u,1.265-.01*u,3.65+.3*u,headX+.18,.794,0,41,.06-.09*u)
 }else if(t<6.16){
 let u=S(4.82,6.38,t)
 view(x-.93+.74*u,1.64+1.22*u,7.99-u*2.36,x-.143+.711*u,1.02+.34*u,0,40,.024*(1-u))
 }else if(t<7.87){
 let u=S(6.16,7.95,t)
 view(-.36+.4*u,2.46+.32*u,4.72+u*.3,-.487-.02*u,1.53+.32*u,0,39,.04*(1-u))
 }else if(t<9.97){
 let u=S(7.87,10.1,t)
 view(.23-.93*u,.9+.58*u,5.35-.63*u,-.589,1.38+.28*u,0,41,-.048+.06*u)
 }else if(t<12.095){
 let u=S(9.97,12.11,t)
 view(-1.4+u*.77,1.67-.469*u,3.71+u*.46,-.763+.04*u,1.71,0,40)
 }else if(t<14.94){
 let u=S(12.1,12.38,t),a=ang*.985
 let r=4.24-u*.94+spin*.38
 view(-1.02+r*sin(a),1.51+1.26*sin(a)+.63*spin,r*cos(a),-1.04-.12*spin,1.73+.23*sin(a)-.34*spin,1.26*S(14.12,14.88,t),39+10*spin,.053*sin(a))
 }else if(t<15.78){
 let u=(t-14.94)/.89
 view(-1.09-.25*u,1.84-.24*u,.07+.4*u,-1.34,1.48,5.7,69+.47*sin(u*pi))
 }else if(t<16.99){
 let u=(t-15.78)/1.21
 view(-1.72+1.22*u,1.52,1.49+.28*u,-1.21,1.04,5.53,44,-.044+.091*u)
 }else if(t<18.85){
 let u=(t-16.99)/1.86
 view(-2.44+.85*u,1.42,6.52-.2*u,-1.11-.14*sin(u*pi),1.32-.33*sin(u*pi),0,41)
 }else {
 let u=S(18.85,21.19,t)
 view(-.6-.28*u,2.37-.75*u,4.98+.37*u+.74*S(19.85,20.59,t),-.48-.068*u-.12*S(19.85,20.59,t),1.49+.095*u,0,41)
 }
}
const shade=ctx.createRadialGradient(.46*W,.46*H,H*.16,.49*W,.49*H,H*.656)
shade.addColorStop(0,'rgba(10,5,36,0)');shade.addColorStop(.72,'rgba(29,10,48,.083)');shade.addColorStop(1,'rgba(10,2,26,.365)')
function proj(v){v.project(camera);return [(1+v.x)*W/2,(1-v.y)*H/2]}
function star(x,y,size,a){
 c.save();c.translate(x,y);c.rotate(a)
 c.shadowBlur=size*.53;c.shadowColor='white';c.fillStyle='#fffef1'
 c.beginPath();for(let j=0;j<8;j++){let r=size*(j%2?.19:j%4===0?1.27:.83);c.lineTo(r*cos(pi*j/4),r*sin(pi*j/4))}
 c.closePath();c.fill();c.restore()
}
function accent(t){
 c=ctx
 c.save()
 if(t>5&&t<20.79&&settings.prop!=='duck'){
 for(let [at,x,y,d] of [[5.69,-.23,.12,.23],[6.45,.18,.19,.19],[7.63,-.19,.12,.26],[8.04,.23,.14,.26],[8.54,-.18,-.09,.22],[9.29,.18,.16,.29],[11.51,.11,.18,.19],[13.31,-.22,.14,.18],[17.35,-.22,.12,.22],[19.73,-.18,.15,.18],[20.19,.14,.2,.32]]){
 let u=(t-at)/d
 if(abs(u)<1)star(...proj(jewel.position.clone().add(V(x,y,.05))),W*.076*(1-u*u)**2,t*3)
 }}
 for(let [tm,X,sign] of [[.26,-10.5,-1],[1.32,-8.14,-1],[3.22,-4.57,-1],[3.53,-4.05,-1],[3.81,-3.4,-1],[4.13,-2.72,-1],[4.4,-2.38,-1],[5.27,-1.35,1]]){
 let u=(t-tm)/.43
 if(u>=0&&u<1){
 for(let i=0;i<6;i++){
 let A=(i*327.17%36)/36,px=X+(u*.77*A+sin(i*3)*.2)*sign
 let [x,y]=proj(V(px,.066+.21*sin(u*pi)*A,.18+.08*cos(i*33)))
 c.globalAlpha=.54*(1-u)**1.3
 egg(x,y,W*(.04+.041*A)*(u+.1),W*(.023+.033*A)*(u+.08),'#ffe2bc',null)
 }
 }}
 c.restore()
 c.fillStyle=shade;c.fillRect(0,0,W,H)
 let stun=bell(t,12.31,.137)
 if(stun>.07&&settings.mode==='movie'){
 let [x,y]=proj(V(-1.23,1.89,.1))
 for(let i=0;i<3;i++){let a=-1.22+i*.26,r=.38*W;let u=[cos(a),sin(a)];let len=(.086+.066*(i%2))*stun*W
 let pts=[[x+r*u[0],y+r*u[1]],[x+(r+len)*u[0],y+(r+len)*u[1]]]
 line(pts,ink,stun*.028*W);line(pts,'#ffdb54',stun*.015*W)
 }}
 let flare=bell(t,15.75,.059)+.48*bell(t,20.76,.074)
 if(flare>.01){c.fillStyle='rgba(255,255,249,'+flare*.86+')';c.fillRect(0,0,W,H)}
}
