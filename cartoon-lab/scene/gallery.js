const T=THREE, pi=Math.PI,tau=2*pi, {cos,sin,sqrt,abs,min,max,pow,atan2}=Math
const W=videoWidth,H=W*16/9,cl=x=>min(1,max(0,x)),mix=(a,b,v)=>a+(b-a)*v,ss=x=>cl(x)**2*(3-2*cl(x)),S=(a,b,t)=>ss((t-a)/(b-a)),bell=(t,o,d)=>Math.exp(-(((t-o)/d)**2)), V=(...a)=>new T.Vector3(...a)
let seed=739,rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance',alpha:false})
R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
const gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');console.log(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL')
const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,W/H,.04,74)
scene.background=new T.Color(0xffdfae);scene.fog=new T.FogExp2(0xedd5b7,.026)
const cache={},mat=c=>typeof c==='object'?c:cache[c]??=new T.MeshStandardMaterial({color:c,roughness:.71}), unlit=(c,op=1)=>new T.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,depthWrite:op===1})
const gold=new T.MeshStandardMaterial({color:0xffb54f,metalness:.38,roughness:.28}),shine=new T.MeshStandardMaterial({color:0xffe295,metalness:.22,roughness:.36}),jet=0x111933,teal=0x135562,trim=0x092b3e,warm=0xffdfa6,stone=0xf2d7ad
function canvas(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;let c=a.getContext('2d');draw?.(c,w,h);return a}
function texture(a){let tx=new T.CanvasTexture(a);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return tx}
function group(parent=scene,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
const boxG=new T.BoxGeometry(),planeG=new T.PlaneGeometry(),ballG=new T.SphereGeometry(1,22,14),cylG=new T.CylinderGeometry(1,1,1,36),parts=[]
function mesh(g,m,p,x,y,z,a=1,b=1,c=1,cast=true){let o=new T.Mesh(g,mat(m));o.scale.set(a,b,c);o.position.set(x,y,z);p.add(o);o.castShadow=cast&&!o.material.transparent;o.receiveShadow=true;return o}
function box(p,x,y,z,a,b,c,m){return mesh(boxG,m,p,x,y,z,a,b,c)}
function ball(p,x,y,z,a,b,c,m){return mesh(ballG,m,p,x,y,z,a,b,c)}
function cyl(p,x,y,z,r,h,m){return mesh(cylG,m,p,x,y,z,r,h,r)}
function rect(p,x,y,z,a,b,m){return mesh(planeG,m,p,x,y,z,a,b,1,false)}
function rod(p,a,b,r,m){let d=b.clone().sub(a),k=cyl(p,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,d.length(),m);k.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return k}
function wire(p,pts,r,m){let path=new T.CatmullRomCurve3(pts.map(a=>V(...a)));return mesh(new T.TubeGeometry(path,20,r,9,false),m,p,0,0,0)}
function light(p,x,y,z,c,k,d){let o=new T.PointLight(c,k,d,1.8);o.position.set(x,y,z);p.add(o);return o}
const fadeTex=texture(canvas(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);[[0,1],[.16,.64],[.4,.25],[.72,.06],[1,0]].forEach(([x,a])=>g.addColorStop(x,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,128,128)}))
function glow(p,x,y,z,a,b,c,op){let o=new T.Sprite(new T.SpriteMaterial({map:fadeTex,color:c,blending:T.AdditiveBlending,transparent:true,opacity:op,depthWrite:false}));p.add(o);o.position.set(x,y,z);o.scale.set(a,b,1);return o}
function shadow(p,x,z,w,h,op=.78){let m=new T.MeshBasicMaterial({color:0x140f22,transparent:true,map:fadeTex,opacity:op,depthWrite:false});let k=rect(p,x,.009,z,w,h,m);k.rotation.x=-pi/2;return k}
const arch=group(),hall=group(arch),lamps=unlit(0xfff1ab),ivory=unlit(0xfffce4)
const sun=new T.DirectionalLight(0xffd6a5,2.52)
sun.position.set(-8,11,-6);sun.target.position.set(-3,0,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:.2,far:37});sun.shadow.normalBias=.014;sun.shadow.bias=-.00032;scene.add(sun,sun.target)
scene.add(new T.HemisphereLight(0xffe8dd,0x9caddb,1.49));const fill=new T.DirectionalLight(0xb7d9ff,1.03);fill.position.set(4,5,7);scene.add(fill)
function marble(c,w,h){
 c.fillStyle='#dfc8aa';c.fillRect(0,0,w,h)
 for(let k=0;k<4;k++)for(let j=0;j<4;j++){
 let x=k*256,y=j*256;let dark=(j+k)%2
 c.fillStyle=dark?'#678099':'#eee0c8';c.fillRect(x,y,256,256)
 c.save();c.beginPath();c.rect(x,y,256,256);c.clip()
 for(let l=0;l<65;l++){
 c.beginPath();let Y=y+rand()*440-220
 for(let i=0;i<48;i++){c.lineTo(x+i*6,Y+i*3.9+sin(i*.34+l)*4);Y+=(rand()-.5)*13}
 c.lineWidth=rand()**3*10+.3;c.strokeStyle=rand()<.4?'#ffffff1e':'#2415370e';c.stroke()}
 c.restore()
 c.strokeStyle='#364058';c.lineWidth=2.6;c.strokeRect(x,y,256,256);c.strokeStyle='#fff6d177';c.lineWidth=1.7;c.strokeRect(x+3,y+3,250,250)
 c.save();c.translate(x,y);c.rotate(.7854);c.fillStyle='#1e3346';c.fillRect(-23,-23,46,46);c.strokeStyle='#eed48d';c.lineWidth=3;c.strokeRect(-18,-18,36,36);c.restore()
 }
 let d=c.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){let n=(rand()-.5)*12;for(let j=0;j<3;j++)d.data[i+j]+=n}c.putImageData(d,0,0)}
let mt=texture(canvas(1024,1024,marble));mt.wrapS=mt.wrapT=T.RepeatWrapping;mt.repeat.set(7,5)
const floor=rect(scene,-3,0,0,35,25,new T.MeshStandardMaterial({map:mt,roughness:.37,metalness:.06}));floor.rotation.x=-pi/2
// Both inlays are shaded directly on the marble below. No overlapping meshes.
function painting(id){
let tx=texture(canvas(512,660,(c,w,h)=>{
 let pal=[['#3467a5','#fab679','#fff4ae','#814061','#173754','#1a2437'],['#496754','#ffc468','#ffffed','#c4512c','#62252d','#18213c'],['#1f205a','#ad89c9','#fdfaf0','#4d4072','#284873','#122b46']][id]
 let g=c.createLinearGradient(0,0,0,h*.77);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle=pal[2];c.beginPath();c.arc(id===1?201:326,234,113,0,tau);c.fill()
 for(let j=0;j<3;j++){c.fillStyle=pal[j+3];c.beginPath();for(let i=0;i<=512;i+=5)c.lineTo(i,307+92*j+49*sin(i/80+4*j)+29*cos(i/37+j)+rand()*7);c.lineTo(w,h);c.lineTo(0,h);c.fill()}
 for(let i=0;i<420;i++){let x=rand()*512,y=430+rand()*230;c.fillStyle='#ffdfa456';c.fillRect(x,y,rand()*33,rand()*3)}
 for(let i=0;i<20;i++){let x=rand()*w,y=530+rand()*130;let h1=40+abs(x-256)*rand()*.99;c.fillStyle=pal[5];for(let j=0;j<4;j++){c.beginPath();c.moveTo(x,y-h1*(1-j*.2));c.lineTo(x-h1*.14,y-h1*(.55-j*.2));c.lineTo(x+h1*.14,y-h1*(.55-j*.2));c.fill()}}
 for(let i=0;i<30000;i++){c.fillStyle=rand()<.5?'#fff1a615':'#04042818';c.fillRect(rand()*512,rand()*660,rand()*7,rand()*3)}
}));return new T.MeshBasicMaterial({map:tx})
}
const works=[0,1,2].map(painting)
const heaven=texture(canvas(512,768,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3798cb');g.addColorStop(.55,'#a5e2fa');g.addColorStop(.77,'#fff2bf');g.addColorStop(1,'#fbcb71');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<38;i++){c.fillStyle='#fffae379';c.beginPath();c.ellipse(rand()*w,300+rand()*210,rand()*150,rand()*35,0,0,tau);c.fill()}
 for(let j=0;j<3;j++)for(let i=0;i<280;i++){let x=rand()*w,y=590+sin(x/57)*32+rand()*164+j*51;c.fillStyle=['#f28a2c','#bd4930','#384844'][j];c.beginPath();c.arc(x,y,rand()*24,0,tau);c.fill()}
}))
const sky=new T.MeshBasicMaterial({map:heaven})
function column(p,x,z){
 let b=group(p,x,0,z)
 for(let [y,w,h,m] of [[.11,.96,.22,trim],[.26,.83,.09,gold],[.6,.76,.63,stone],[.93,.86,.07,shine],[1.04,.9,.15,trim],[6.26,1.01,.18,shine],[6.5,1.15,.3,stone]])box(b,0,y,0,w,h,w,m)
 for(let [y,w,h,m] of [[1.14,.386,.1,gold],[1.23,.35,.1,shine],[3.65,.305,4.8,stone],[5.91,.34,.11,gold],[6.01,.394,.09,trim],[6.12,.42,.16,gold]])cyl(b,0,y,0,w,h,m)
 for(let i=0;i<14;i++){let a=tau*i/14;cyl(b,.285*cos(a),3.57,.285*sin(a),.035,4.51,warm)}
 shadow(b,0,0,2.1,1.7)
}
function windowFrame(p,x){
 let b=group(p,x,0,0)
 let sh=new T.Shape();sh.moveTo(-1.42,1.28);sh.lineTo(1.42,1.28);sh.lineTo(1.42,4.52);sh.absarc(0,4.52,1.42,0,pi);sh.closePath()
 let g=new T.ShapeGeometry(sh),uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,.5+uv.getX(j)/2.84,(uv.getY(j)-1.28)/4.66)
 mesh(g,sky,b,0,0,.13,1,1,1,false)
 for(let [r,d,m] of [[1.54,.145,stone],[1.43,.045,gold],[1.365,.055,trim],[.53,.044,trim]]){
 let a=mesh(new T.TorusGeometry(r,d,8,42,pi),m,b,0,4.52,.19)
 if(r>1)for(let s of [-1,1])box(b,s*r,2.91,.2,d*2,3.22,.24,m)}
 for(let k=-1;k<=1;k++)box(b,k*.68,2.9,.18,.043,3.19,.08,trim)
 for(let j=0;j<5;j++){let a=pi*(j+1)/6;rod(b,V(cos(a)*.53,4.52+sin(a)*.53,.17),V(cos(a)*1.36,4.52+sin(a)*1.36,.17),.025,trim)}
 for(let j=0;j<4;j++)box(b,0,1.23+j*1.09,.18,2.81,.056,.08,trim)
 box(b,0,1.255,.2,3.19,.16,.38,stone)
 glow(b,0,3,.55,5.6,5.6,0xffbe61,.26)
}
function art(p,x,i){
 let b=group(p,x,3.45,0)
 box(b,0,0,.12,2.65,3.36,.12,trim)
 for(let k=0;k<4;k++){
 let a=2.53-.12*k,h=3.25-.12*k,m=[gold,shine,0x713927,gold][k]
 for(let s of [-1,1]){box(b,s*a/2,0,.23,a*.038,h+.08,.13-k*.02,m);box(b,0,s*h/2,.23,a,.093,.135-k*.02,m)}
 }
 rect(b,0,0,.215,2.17,2.88,works[i%3])
 box(b,0,-1.9,.19,.58,.23,.075,gold)
 for(let i=0;i<3;i++)box(b,0,-1.85-i*.05,.235,i===1?.4:.3,.019,.01,0x723d21)
 for(let x of [-1.22,1.22])for(let y of [-1.59,1.59])box(b,x,y,.34,.168,.168,.13,shine).rotation.z=.7854
}
function wall(x,z,rot,count){
 let g=group(hall,x,0,z);g.rotation.y=rot
 let w=count*4.5
 box(g,0,4,-.19,w,8,.4,teal).castShadow=false
 for(let [y,h,d,m] of [[.09,.18,.52,trim],[.2,.04,.52,gold],[.63,.82,.17,0x214053],[1.04,.09,.31,gold],[1.14,.11,.32,trim],[6.12,.06,.39,gold],[6.38,.32,.52,trim],[6.65,.22,.63,stone],[6.83,.16,.77,gold],[7.01,.22,.9,trim]])box(g,0,y,.02,w,h,d,m)
 for(let i=0;i<=count;i++){
 let a=i*4.5-w/2;column(g,a,.48)
 if(i===count)break
 for(let j=1;j<6;j++)box(g,a+j*.75,.61,.132,.048,.77,.08,0xb98342)
 if(i%2===0)windowFrame(g,a+2.25);else art(g,a+2.25,(i+count)%3)
 }
}
wall(-2.9,-5.6,0,6);wall(-2.9,9.2,pi,6);wall(10.6,1.8,-pi/2,3);wall(-16.4,1.8,pi/2,3)
box(arch,-2.9,7.84,1,29,.22,17,0x213650).castShadow=false
for(let i=-3;i<4;i++){
 let x=-2.9+4.5*i
 box(arch,x,7.4,1.7,.52,.71,15.1,trim);box(arch,x,7.04,1.7,.34,.074,15,gold)
 for(let z of [-3,3]){
 let b=group(hall,x+2.25,0,z);cyl(b,0,6.79,0,.023,1.79,gold)
 cyl(b,0,5.54,0,.35,.68,lamps);cyl(b,0,5.9,0,.43,.12,gold);cyl(b,0,5.15,0,.43,.1,gold)
 for(let j=0;j<6;j++)cyl(b,.36*cos(j*pi/3),5.5,.36*sin(j*pi/3),.027,.75,trim)
 ball(b,0,5.02,0,.09,.15,.09,gold);glow(b,0,5.48,.12,2.52,2.52,0xff9639,.62)
 }
}
function plant(x,z){
 let b=group(arch,x,0,z)
 cyl(b,0,.08,0,.39,.15,gold);mesh(new T.CylinderGeometry(.43,.25,.75,20),trim,b,0,.49,0)
 cyl(b,0,.86,0,.47,.1,gold);cyl(b,0,.75,0,.43,.032,shine)
 for(let j=0;j<24;j++){
 let a=j*2.4,h=.91+rand()*.61,l=.26+rand()*.55
 let b1=group(b);b1.rotation.y=a
 let pts=[]
 for(let i=0;i<=10;i++){
 let u=i/10,r=.163*sin(pi*u),v=u*l*1.47,y=.81+u*h+sin(u*pi)*l*.72
 pts.push(v,y,r,v,y+.075*sin(pi*u),0,v,y,-r)
 }
 let geo=new T.BufferGeometry(),idx=[];for(let k=0;k<30;k++)if(k%3!==2)idx.push(k,k+1,k+3,k+1,k+4,k+3)
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals()
 let m=mat([0x397344,0x538440,0x135040,0x81a646][j%4]);m.side=T.DoubleSide;mesh(geo,m,b1,0,0,0)
 }
 shadow(b,0,0,2.2,1.55)
}
for(let x of [-12,-7.4,-2.35,2.26,6.4])plant(x,-4.18)
function velvet(x,z,n){let rail=z<0?arch:classRope;
 for(let i=0;i<=n;i++){
 let X=x+i*1.9
 cyl(rail,X,.05,z,.215,.09,trim);cyl(rail,X,.098,z,.18,.042,gold);cyl(rail,X,.48,z,.041,.8,gold);ball(rail,X,.928,z,.094,.1,.094,shine)
 if(i<n)wire(rail,[[X,.87,z],[X+.95,.52,z],[X+1.9,.87,z]],.043,0xb51333)
 }
}
velvet(-13.45,-2.92,11);const classRope=group();velvet(-6.45,4.87,6)
const podium=group(arch,.13,0,0)
for(let [y,r,h,m] of [[.065,.606,.13,trim],[.154,.56,.042,gold],[.205,.5,.065,shine],[.69,.463,.93,trim],[.36,.468,.023,gold],[1.06,.468,.025,gold],[1.19,.52,.09,gold],[1.27,.565,.088,jet],[1.324,.568,.025,shine],[1.37,.5,.069,0xa61232]])cyl(podium,0,y,0,r,h,m)
for(let i=0;i<20;i++){let a=i*pi/10;cyl(podium,.448*sin(a),.71,.448*cos(a),.024,.68,gold)}
ball(podium,0,1.39,0,.43,.063,.43,0xdf143f)
shadow(podium,0,0,2.9,1.8)
const jewel=group(),colors=[0xd7ffff,0x12eeff,0x19c7ff,0x02e2fa,0x009ffc,0x2962ed,0x7effff,0xffffff,0x23b9f4,0x78f7ff],geom=new T.BufferGeometry(),pos=[],col=[]
let ring=(i,r,y)=>[r*sin(tau*i/8),y,r*cos(tau*i/8)]
function facet(a,b,c,k){pos.push(...a,...b,...c);let color=new T.Color(colors[k]);for(let i=0;i<3;i++)col.push(color.r,color.g,color.b)}
for(let i=0;i<8;i++){
 let a=ring(i,.33,.078),b=ring(i+1,.33,.078),c=ring(i+.5,.206,.214),d=ring(i+1.5,.206,.214),e=ring(i+.5,.172,-.108),f=ring(i+1.5,.172,-.108)
 facet(a,b,c,[0,3,6,2,7,2,0,1][i]);facet(b,d,c,[4,6,2,0,3,7,4,9][i]);facet(c,d,[0,.214,0],0)
 facet(a,b,e,[4,1,5,3,2,4,1,6][i]);facet(b,f,e,[2,5,4,1,4,3,5,7][i]);facet(e,f,[0,-.307,0],[5,2,3,1,5,6,2,4][i])
}
geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(col,3))
const gem=mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),jewel,0,0,0)
let aura=glow(jewel,0,.015,0,1.87,1.87,0x00dbff,.65)
let point=light(jewel,0,.07,0,0x00dfff,1.25,2.6)
let lasers=[[-9.18,.58],[-6.5,1.984],[-3.57,1.392]].map(([x,y],i)=>{
 let b=group(scene,x,y,0)
 for(let s of [-1,1]){
 let d=group(b,0,0,s*2.05);if(s===1){d.name="front";d.visible=false}
 cyl(d,0,-y/2,0,.065,y,trim);cyl(d,0,-y+.076,0,.18,.152,jet)
 for(let [z,r,h,m] of [[0,.149,.4,trim],[-.22,.119,.08,gold],[-.27,.09,.03,unlit(0xff2244)]])cyl(d,0,0,z*s,r,h,m).rotation.x=pi/2
 glow(d,0,0,-.3*s,.99,.99,0xff0022,.85)
 }
 let bright=new T.MeshBasicMaterial({color:0xff0029,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.22})
 for(let [r,m] of [[.011,ivory],[.024,unlit(0xff0830)],[.041,bright],[.079,bright],[.14,bright]]){
 let k=cyl(b,0,0,2.315,r,8.2,m);k.rotation.x=pi/2;k.castShadow=false
 }
 let red=rect(b,0,.018-y,0,.6,6,new T.MeshBasicMaterial({color:0xff1122,map:fadeTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.74}));red.rotation.x=-pi/2
 return b
})
const glass=group(scene,0,0,4.1)
for(let i=-3;i<=3;i++){
 let x=i*3.95+.66
 box(glass,x,2.7,0,.14,5.4,.17,trim);box(glass,x,2.7,-.093,.05,5.4,.025,gold)
 let panel=rect(glass,x+1.975,2.7,0,3.94,5.39,new T.MeshBasicMaterial({color:0xb8faff,opacity:.088,transparent:true,side:T.DoubleSide,depthWrite:false}))
 for(let off of [0,.3])rect(glass,x+.87+off,2.7,-.023,off===0?.25:.061,5.22,new T.MeshBasicMaterial({color:0xe5faff,opacity:.14,transparent:true,side:T.DoubleSide,depthWrite:false})).rotation.z=-.24
}
for(let y of [.067,3.25,5.46])box(glass,0,y,0,24,.126,.154,trim)
const dustGeo=new T.BufferGeometry();let dots=[];for(let i=0;i<670;i++)dots.push(rand()*18-13,rand()*7,rand()*10-4)
dustGeo.setAttribute('position',new T.Float32BufferAttribute(dots,3))
let dust=new T.Points(dustGeo,new T.PointsMaterial({map:fadeTex,color:0xffecaa,size:.038,transparent:true,blending:T.AdditiveBlending,opacity:.83,depthWrite:false}));scene.add(dust)
function batch(root){
 root.updateMatrixWorld(true)
 const bins=new Map()
 root.traverse(o=>{if(!o.isMesh||o.material.transparent)return;let id=o.material.uuid+'_'+o.castShadow;let list=bins.get(id)||[];list.push(o);bins.set(id,list)})
 for(let list of bins.values()){
 if(list.length<2)continue
 let P=[],N=[],U=[],I=[],normal=new T.Matrix3(),v=V()
 for(let o of list){
 let {geometry:g,matrixWorld:m}=o,base=P.length/3;normal.getNormalMatrix(m)
 let {position:a,normal:n,uv:u}=g.attributes
 for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyNormalMatrix(normal);N.push(v.x,v.y,v.z);U.push(u?u.getX(i):0,u?u.getY(i):0)}
 if(g.index)for(let n of g.index.array)I.push(base+n);else for(let i=0;i<a.count;i++)I.push(base+i)
 o.removeFromParent()
 }
 let geo=new T.BufferGeometry();geo.setIndex(I)
 for(let [a,b,n] of [['position',P,3],['normal',N,3],['uv',U,2]])geo.setAttribute(a,new T.Float32BufferAttribute(b,n))
 mesh(geo,list[0].material,scene,0,0,0,1,1,1,list[0].castShadow)
 }
}
batch(arch)
const mirror=new T.WebGLRenderTarget(Math.floor(W*.49),Math.floor(H*.49),{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true})
const mirrorCam=new T.PerspectiveCamera(),flipY=new T.Matrix4().makeScale(1,-1,1)
mirrorCam.matrixAutoUpdate=false
const mirrorSwitch={value:1};floor.material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
 #include <map_fragment>
 vec2 tile=(vMapUv-vec2(3.5,2.5))*5.0;
 vec2 footprint=max(fwidth(tile),vec2(.0001));
 float transverse=abs(tile.y)-2.18;
 float edge=max(footprint.y,.0003);
 vec3 inlayMask=clamp((vec3(.155,.124,.016)-transverse)/edge+.5,0.,1.)
               -clamp((-vec3(.155,.124,.016)-transverse)/edge+.5,0.,1.);
 float voidMask=clamp((.096-transverse)/edge+.5,0.,1.)-clamp((-.096-transverse)/edge+.5,0.,1.);
 float rib=clamp(inlayMask.y-voidMask,0.,1.);
 float along=abs(fract(tile.x+.5)-.5);
 float diamondDist=along+abs(transverse);
 float diamondAA=max(.0003,footprint.x+footprint.y);
 float diamond=(1.0-smoothstep(.08344-.52*diamondAA,.08344+.52*diamondAA,diamondDist))
    *(1.0-smoothstep(11.95,12.48,abs(tile.x)));
 float inlay=clamp(inlayMask.x,0.,1.);
 vec3 enamel=vec3(.00273,.02416,.04817);
 vec3 brass=vec3(1.0,.46208,.07819);
 vec3 pinstripe=vec3(1.0,.76052,.30054);
 vec3 pattern=mix(enamel,pinstripe,rib);
 pattern=mix(pattern,brass,max(inlayMask.z,diamond));
 diffuseColor.rgb=mix(diffuseColor.rgb,pattern,inlay);
 `).replace('#include <roughnessmap_fragment>', `
 #include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,.55,inlay);
 `).replace('#include <metalnessmap_fragment>', `
 #include <metalnessmap_fragment>
 metalnessFactor=mix(metalnessFactor,.03,inlay);
 `)
 shader.uniforms.enableMirror=mirrorSwitch;shader.uniforms.polish={value:mirror.texture}
 shader.fragmentShader='uniform float enableMirror; uniform sampler2D polish;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
 vec2 st = gl_FragCoord.xy/vec2(${W}.0, ${H}.0);
 vec2 pst = vec2(st.x, 1.0-st.y);
 vec3 ref=texture2D(polish,pst).rgb*0.28;
 for(int j=1;j<=3;j++){
   vec2 dv=vec2(.00032,.0019)*float(j);
   ref += 0.12*(texture2D(polish,pst+dv).rgb+texture2D(polish,pst-dv).rgb);
 }
 float sheen=clamp((1.0-dot(normal,normalize(vViewPosition)))*.36,.075,.26);
 outgoingLight=mix(outgoingLight,ref,sheen*enableMirror);
 #include <opaque_fragment>
 `)
}
function drawScene(){
 camera.updateMatrixWorld()
 mirrorCam.matrix.copy(flipY).multiply(camera.matrixWorld).multiply(flipY)
 mirrorCam.matrixWorldNeedsUpdate=true;mirrorCam.projectionMatrix.copy(camera.projectionMatrix)
 floor.visible=false;R.setRenderTarget(mirror);R.shadowMap.autoUpdate=true;R.render(scene,mirrorCam)
 floor.visible=true;R.setRenderTarget(null);R.shadowMap.autoUpdate=false;R.render(scene,camera)
}
