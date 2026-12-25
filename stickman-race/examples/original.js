function drawStory(c,t){
  const tau=Math.PI*2,sin=Math.sin,cos=Math.cos,dark='#050911',white='#fafafa',red='#ff6445',blue='#25cdff';
  const lim=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=lim(x),x*x*(3-2*x)),mix=(a,b,m)=>a+(b-a)*m;
  const rand=n=>{let k=Math.sin(n*91.164+24)*5674.234;return k-Math.floor(k)};
  const W=c.canvas.width,H=c.canvas.height,GY=410,S=.82,RIMY=GY-215,RIMX=449;
  function fill(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
  function grad(y,Y,...cs){let a=c.createLinearGradient(0,y,0,Y);cs.forEach((s,i)=>a.addColorStop(i/(cs.length-1),s));return a}
  function ellipse(x,y,a,b,color,s=0){c.beginPath();c.ellipse(x,y,a,b,s,0,tau);c.fillStyle=color;c.fill()}
  function halo(x,y,a,b,col){c.save();c.translate(x,y);c.scale(a,b);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(-1,-1,2,2,g);c.restore()}
  function line(points,col,size=2,closed=false){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(closed){c.closePath();c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=size;c.stroke()}}
  function joint(A,B,len,bend){
    let dx=B[0]-A[0],dy=B[1]-A[1],d=Math.max(.1,Math.hypot(dx,dy)),h=Math.sqrt(Math.max(0,len*len-d*d/4));
    return [(A[0]+B[0])/2+dy*h*bend/d,(A[1]+B[1])/2-dx*h*bend/d]
  }
  function limb(pts,sz,color){
    line(pts,dark,sz+4.8);line(pts,color,sz);
    line(pts.map(p=>[p[0]-1.3,p[1]-1.5]),'#ffffff59',sz*.2)
  }
  function ball(x,y,r,rot=0){
    c.save();c.translate(x,y);c.rotate(rot);ellipse(0,0,r+2.2,r+2.2,dark);
    let g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);
    g.addColorStop(0,'#ffb060');g.addColorStop(.55,'#f2761f');g.addColorStop(1,'#a8420d');
    c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=g;c.fill();
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    c.strokeStyle='#2a1208';c.lineWidth=1.5;
    c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();
    c.beginPath();c.ellipse(-r*1.15,0,r*.8,r*1.1,0,0,tau);c.stroke();
    c.beginPath();c.ellipse(r*1.15,0,r*.8,r*1.1,0,0,tau);c.stroke();
    c.restore();c.restore()
  }
  function man(x,y,s,col,o){
    const cr=o.crouch||0,ln=o.lean||0,up=o.up||0,tilt=o.tilt||0,mood=o.mood||0;
    const hip=[0,-76+cr*24-up],sh=[hip[0]+3+ln*26,hip[1]-50+cr*5+ln*6];
    const neck=[sh[0]+2+ln*6,sh[1]-11+ln*4],head=[neck[0]+3+ln*8,neck[1]-20+(o.hy||0)];
    const feet=o.feet||[[-17,-up*.7],[17,-up*.7]];
    c.save();c.translate(x,y);c.scale(s,s);
    halo(0,0,72,7,'#00030be6');
    const leg=(f,cc)=>{
      let k=joint(hip,f,42,1);limb([hip,k,f],9,cc);
      let tip=[f[0]+13,f[1]+(f[1]<-4?5:1)];limb([f,tip],7,cc);
      line([[f[0]-2,f[1]+3],[tip[0]+1,tip[1]+3]],col,2.4)
    };
    const arm=(h,cc)=>{
      let e=joint(sh,h,34,-1);limb([sh,e,h],8,cc);ellipse(h[0],h[1],5.4,5.4,cc)
    };
    leg(o.feet?feet[0]:feet[0],'#aebed1');arm(o.hands[0],'#afbbcf');
    limb([hip,sh,neck],12,white);
    if(col===blue){line([[-7,hip[1]+2],[9,hip[1]-3]],dark,10);line([[-7,hip[1]+2],[9,hip[1]-3]],blue,4.6)}
    leg(feet[1],'#f6f7fc');
    if(o.ball)ball(o.ball[0],o.ball[1],11);
    arm(o.hands[1],white);
    c.save();c.translate(head[0],head[1]);c.rotate(tilt);
    for(let q=0;q<2;q++)line([[-18,-2],[-30,2+sin(t*5)*2],[-46+12*q,4+sin(t*5-1)*3+q*7]],col,q?3:5);
    ellipse(0,0,23.5,23.5,dark);ellipse(0,0,21,21,grad(-18,25,'white','#fdfdff','#a8b9d6'));
    line([[-20,-4],[0,-6],[20,-6]],col,5.3);
    ellipse(12,3,1.8,3.5,'#111320');ellipse(18,2,1.4,3,'#111320');
    c.strokeStyle='#111320';c.lineWidth=1.8;c.beginPath();
    if(mood>0)c.arc(14,9,5.5,.15,Math.PI-.15);
    else if(mood<0)c.arc(14,19,5.5,Math.PI+.3,tau-.3);
    else{c.moveTo(9,14);c.lineTo(19,14)}
    c.stroke();
    c.restore();c.restore()
  }
  function stage(col,seed){
    fill(0,0,540,480,grad(0,340,'#04070f','#0a1427','#17294a'));
    for(let j=0;j<4;j++){
      let k=96+j*36;fill(0,k,540,38,j%2?'#0a1325':'#0c1629');fill(0,k,540,2,'#27364f');
      for(let i=0;i<70;i++){let v=rand(i+j*77+seed);if(v>.3)fill(i*8+rand(i+j)*4,k+8+v*18,2+v*2,3+v*2,v>.93?'#f0c9a090':'#8fb0f544')}
    }
    fill(0,262,540,36,'#101828');fill(0,262,540,2,'#5a6c86');
    for(let i=0;i<9;i++){fill(i*64+4,270,56,20,col+'30');fill(i*64+4,270,56,2,col+'80')}
    [60,270,480].forEach((x,n)=>{
      line([[x-34,52],[x+34,52],[x+180,330],[x-180,330]],grad(52,330,'#c7eaff2a','#c7eaff0c','#c7eaff00'),0,true);
      fill(x-2.5,44,5,222,'#111829');fill(x+1,44,1,222,'#424f73');
      halo(x,40,130,90,'#739bff30');halo(x,42,62,38,'#b0daff60');
      for(let a=-3;a<=3;a++)for(let b=0;b<3;b++)fill(x+a*10-3,34+b*9,7,5,b===2?'#9fc2db':'#d6edff');
    });
    fill(0,298,540,182,grad(298,480,'#3a4863','#27344d','#0f1b30'));
    fill(0,298,540,2,'#c2d6f0b0');
    [330,352,382,420,462].forEach((y,i)=>fill(0,y,540,1.4,'#0a132266'));
    for(let i=0;i<40;i++){let x=rand(i+seed)*540,y=304+rand(i+9)*170;fill(x,y,3+rand(i)*14,.8,rand(i+3)>.6?'#02051260':'#bde2fb26')}
    [60,270,480].forEach(x=>{
      line([[x-7,306],[x+7,306],[x+26,476],[x-26,476]],grad(306,476,'#cfe8ff44','#cfe8ff10','#cfe8ff00'),0,true);
      halo(x,330,110,16,'#bfe0ff30')
    });
    halo(270,400,320,60,col+'16');
    for(let i=0;i<46;i++){let x=(rand(i+40)*560+t*10)%560-10,y=rand(i)*330+8*sin(i+t);ellipse(x,y,rand(i+7)+.3,rand(i+7)+.3,'#f3e8cc50')}
  }
  function hoopBack(){
    fill(494,GY-14,30,16,'#1a2234');fill(494,GY-14,30,2,'#58698a');
    fill(503,112,8,GY-112,'#141b2c');fill(508,112,2,GY-112,'#4a5a7a');
    line([[503,156],[470,150]],dark,8);line([[503,156],[470,150]],'#3a4864',4);
    line([[464,118],[480,126],[480,206],[464,198]],dark,0,true);
    line([[466,121],[478,128],[478,203],[466,196]],'#e8eef8',0,true);
    line([[466,121],[478,128],[478,203],[466,196]],'#9fb4d0',1.5,true);
    c.strokeStyle='#e3503a';c.lineWidth=2.4;c.strokeRect(0,0,0,0);
    line([[468,168],[476,172],[476,194],[468,190],[468,168]],'#d8503a',2);
    c.save();c.beginPath();c.ellipse(RIMX,RIMY,19,4.4,0,Math.PI,tau);c.strokeStyle=dark;c.lineWidth=6.5;c.stroke();
    c.strokeStyle='#ff7a2a';c.lineWidth=3.2;c.stroke();c.restore();
    line([[466,RIMY],[468,RIMY]],'#ff7a2a',4)
  }
  function hoopFront(bulge,sway){
    const hw=9+bulge*4,drop=40+bulge*7,bx=i=>RIMX-hw+sway+i*(hw*2/6);
    for(let pass=0;pass<2;pass++){
      for(let i=0;i<6;i++){
        let tx=i=>430+i*(38/6);
        let a=[[tx(i),RIMY+1],[bx(i+1),RIMY+drop]],b=[[tx(i+1),RIMY+1],[bx(i),RIMY+drop]];
        if(pass===0){line(a,'#0508107a',3);line(b,'#0508107a',3)}
        else{line(a,'#e8eef8d0',1.2);line(b,'#e8eef8d0',1.2)}
      }
      for(let k=1;k<=4;k++){
        let g=k/5,pts=[];
        for(let f=0;f<=6;f++){let tx=430+f*(38/6),ux=RIMX-hw+sway+f*(hw*2/6);pts.push([mix(tx,ux,g),RIMY+g*drop+sin(Math.PI*f/6)*2.5])}
        line(pts,pass?'#e8eef8c0':'#0508107a',pass?1.1:2.8)
      }
    }
    line([[bx(0),RIMY+drop],[bx(6),RIMY+drop]],'#e8eef8',2);
    c.beginPath();c.ellipse(RIMX,RIMY,19,4.4,0,0,Math.PI);c.strokeStyle=dark;c.lineWidth=6.5;c.stroke();
    c.strokeStyle='#ff8a35';c.lineWidth=3.4;c.stroke();
    line([[432,RIMY-1],[437,RIMY-1.5]],'#ffd2a0',1.4)
  }
  function chalk(x,len,col,a){
    c.save();c.globalAlpha=a;halo(x,GY+len/2,12,len*.7,col+'66');
    fill(x-1.8,GY-6,3.6,len,dark);fill(x-1.1,GY-6,2.2,len,'#f6ecd0');
    c.restore()
  }
  function ticks(list,col,a){
    c.save();c.globalAlpha=a;list.forEach(x=>{fill(x-1.4,GY+4,2.8,22,col);fill(x-.5,GY+4,1,22,'#ffffffaa')});c.restore()
  }
  function distance(x0,x1,col,a){
    c.save();c.globalAlpha=a;c.setLineDash([7,6]);line([[x0,GY+40],[x1,GY+40]],col,2.4);c.setLineDash([]);
    line([[x0,GY+33],[x0,GY+47]],col,3);line([[x1,GY+33],[x1,GY+47]],col,3);c.restore()
  }
  function arc(p0,p1,p2,col,a){
    c.save();c.globalAlpha=a;c.setLineDash([2,8]);c.lineCap='round';
    c.beginPath();c.moveTo(...p0);c.quadraticCurveTo(...p1,...p2);c.strokeStyle=col;c.lineWidth=3.2;c.stroke();c.setLineDash([]);c.restore()
  }
  function panel(y0,col,seed,fn){
    c.save();c.translate(0,y0);c.beginPath();c.rect(0,0,540,480);c.clip();
    stage(col,seed);hoopBack();fn();c.restore()
  }
  c.save();
  c.setTransform(W/540,0,0,H/960,0,0);
  c.lineCap='round';c.lineJoin='round';
  fill(0,0,540,960,'#050911');
  const open=t<8,bob=sin(t*2.6);
  if(open){
    panel(0,red,3,()=>{
      chalk(369,34,red,1);distance(369,RIMX,red,.5);
      man(355,GY,S,red,{crouch:.1+.02*bob,lean:.05,hands:[[20,-112],[34,-124]],ball:[28,-122],mood:1,feet:[[-15,0],[19,0]]});
      hoopFront(0,0)
    });
    panel(480,blue,47,()=>{
      ball(402,GY+2,10);ball(376,GY+16,10,1);ellipse(402,GY+12,13,3,'#00030b99');ellipse(376,GY+27,13,3,'#00030b99');
      chalk(229,34,blue,1);distance(229,RIMX,blue,.5);
      man(215,GY,S,blue,{crouch:.3+.02*bob,lean:.1,hands:[[22,-100],[36,-114]],ball:[30,-110],mood:0,feet:[[-15,0],[19,0]]});
      hoopFront(0,0)
    })
  } else {
    const z=lim((t-12)/2.5),bz=Math.max(0,t-12),jump=16+4*sin(t*4),sway=2.4*sin(t*6)*Math.exp(-bz*.7);
    const long=[70,80],faint=[215,185,155,125,98];
    panel(0,red,3,()=>{
      ticks([355],red,.35);chalk(80,40,'#fff2c8',1);distance(80,RIMX,red,.4);
      arc([92,225],[215,15],[338,GY-8],red,.7);
      c.save();c.globalAlpha=.8;[[326,GY],[352,GY+4]].forEach(([x,y],i)=>{for(let k=0;k<7;k++)ellipse(x+k*5+rand(k+i)*6,y-2-k*1.2,4+rand(k)*4,2,'#d0dbf760')});c.restore();
      c.save();c.setLineDash([2,5]);c.beginPath();c.moveTo(338,GY-8);c.quadraticCurveTo(347,GY-30,356,GY-8);c.strokeStyle='#d6e2f6aa';c.lineWidth=2;c.stroke();c.setLineDash([]);c.restore();
      ellipse(358,GY+3,12,3,'#00030b99');ball(358,GY-8,10,.6);
      man(62,GY,S,red,{crouch:.08,lean:.3,hy:8,tilt:.3,hands:[[8,-66],[-3,-150]],mood:-1,feet:[[-15,0],[17,0]]});
      hoopFront(0,0)
    });
    panel(480,blue,47,()=>{
      ticks(faint,blue,.45);chalk(80,40,'#fff2c8',1);distance(80,RIMX,blue,.4);
      arc([92,225],[300,-10],[RIMX,222],blue,.8);
      halo(RIMX,RIMY+22,120,110,'#42e8ff3a');
      for(let i=0;i<14;i++){let a=i/14*tau+.2,r0=36+4*sin(i*3),r1=r0+16+10*rand(i);line([[RIMX+cos(a)*r0,RIMY+22+sin(a)*r0],[RIMX+cos(a)*r1,RIMY+22+sin(a)*r1]],i%2?'#ffe2ae':blue,2.6)}
      for(let i=0;i<10;i++){let a=rand(i+4)*tau,r=50+rand(i+8)*40;ellipse(RIMX+cos(a)*r,RIMY+22+sin(a)*r,2,2,'#e9fbff')}
      ball(RIMX,RIMY+16,10.5,.4);
      hoopFront(1,sway);
      man(62,GY,S,blue,{up:jump,lean:-.05,tilt:-.1,hands:[[-6,-196],[28,-200]],mood:1,feet:[[-18,-jump*.8],[16,-jump*.55]]})
    })
  }
  fill(0,476,540,8,'#02040a');fill(0,477,270,1.6,red);fill(270,477,270,1.6,blue);
  let sh=c.createRadialGradient(270,480,200,270,480,620);sh.addColorStop(0,'#01041300');sh.addColorStop(1,'#01020b99');fill(0,0,540,960,sh);
  c.restore()
}