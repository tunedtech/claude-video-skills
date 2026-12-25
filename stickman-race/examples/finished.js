function drawStory(c,t){
  // SOUND CUES (absolute seconds). The net flex peaks 0.100 s after each rim crossing.
  // RED practice makes: release 1.200/3.600/6.000, rim+swish 1.820/4.220/6.620, floor 2.285/4.685/7.085, caught 2.585/4.985/7.385.
  // BLUE practice misses: release 1.500/4.900, front-rim clank 2.350/5.850, floor 3.150/6.719, caught 3.450/7.019.
  // BLUE steps back 3.800-4.300. Break 7.800-9.200. Both jog to the gold stripe 9.200-10.800 and stand on it from 10.800.
  // FINAL RED: release 13.200, lands short on floor 14.370, hops 14.950, 15.228, 15.362, 15.426, then rolls to rest.
  // FINAL BLUE: release 13.500, rim+swish 14.400, net flex peak 14.500, floor 14.775, hops 15.475, 15.811, 15.972, 16.050.
  const tau=Math.PI*2,sin=Math.sin,cos=Math.cos,dark='#050911',white='#fafafa',red='#ff6445',blue='#25cdff',gold='#ffc93c';
  const lim=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=lim(x),x*x*(3-2*x)),mix=(a,b,m)=>a+(b-a)*m;
  const rand=n=>{let k=Math.sin(n*91.164+24)*5674.234;return k-Math.floor(k)};
  const W=c.canvas.width,H=c.canvas.height,GY=410,S=.82,RIMY=195,RIMX=449,RB=15,FC=395,G=900,SX=72,SL=96,X0=27.9,Y0=231.2;
  // shot: [release,flightTime,kind(0 make,1 rim,2 short),standX,fallTime,driftVx,reboundVy,landX]
  const SH={
    R:[[1.2,.62,0,369,.465,-80,0,0],[3.6,.62,0,369,.465,-80,0,0],[6,.62,0,369,.465,-80,0,0],[13.2,1.17,2,SX,0,0,0,392]],
    B:[[1.5,.85,1,215,.8,-213,-120,0],[4.9,.95,1,147,.869,-270,-170,0],[13.5,.9,0,SX,.375,-25,0,0]]};
  const KF=[[-.55,.12,0,.05,33,-112],[-.3,.58,0,.14,27,-92],[-.14,.34,6,.12,31,-155],[0,0,24,.1,34,-218],[.12,0,25,.08,34,-218],[.3,.1,9,.08,34,-218],[.38,.42,0,.1,34,-218],[.75,.12,0,.05,34,-218]];
  const FT1=[[0,40,-206],[.12,46,-198],[.3,44,-176],[.55,30,-120],[.75,14,-64]],FT0=[[0,22,-210],[.15,27,-196],[.35,22,-165],[.55,10,-110],[.75,4,-62]];
  const ip=(T,k)=>{let i=0;while(i<T.length-2&&k>T[i+1][0])i++;const a=T[i],b=T[i+1],x=lim((k-a[0])/(b[0]-a[0])),m=mix(x,x*x*(3-2*x),.6);return a.slice(1).map((v,j)=>mix(v,b[j+1],m))};
  const idx=(L,u)=>{let i=-1;L.forEach((s,j)=>{if(u>=s[0])i=j});return i};
  function fill(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
  function grad(y,Y,...cs){let a=c.createLinearGradient(0,y,0,Y);cs.forEach((s,i)=>a.addColorStop(i/(cs.length-1),s));return a}
  function ellipse(x,y,a,b,color,s=0){c.beginPath();c.ellipse(x,y,a,b,s,0,tau);c.fillStyle=color;c.fill()}
  function halo(x,y,a,b,col){c.save();c.translate(x,y);c.scale(a,b);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(-1,-1,2,2,g);c.restore()}
  function line(points,col,size=2,closed=false){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(closed){c.closePath();c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=size;c.stroke()}}
  function joint(A,B,len,bend){
    let dx=B[0]-A[0],dy=B[1]-A[1],d=Math.max(.1,Math.hypot(dx,dy)),h=Math.sqrt(Math.max(0,len*len-d*d/4));
    return [(A[0]+B[0])/2+dy*h*bend/d,(A[1]+B[1])/2-dx*h*bend/d]
  }
  function limb(pts,sz,color){line(pts,dark,sz+4.8);line(pts,color,sz);line(pts.map(p=>[p[0]-1.3,p[1]-1.5]),'#ffffff59',sz*.2)}
  function ball(x,y,r,rot=0){
    c.save();c.translate(x,y);halo(0,0,r*2.3,r*2.3,'#ffa63c55');
    c.save();c.rotate(rot);ellipse(0,0,r+2.4,r+2.4,dark);
    let g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);
    g.addColorStop(0,'#ffc27a');g.addColorStop(.5,'#ff8a24');g.addColorStop(1,'#d65a0c');
    c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=g;c.fill();
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    c.strokeStyle='#2a1208';c.lineWidth=r*.1;
    c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();
    c.beginPath();c.ellipse(-r*1.15,0,r*.8,r*1.1,0,0,tau);c.stroke();
    c.beginPath();c.ellipse(r*1.15,0,r*.8,r*1.1,0,0,tau);c.stroke();
    c.restore();c.restore();
    ellipse(-r*.38,-r*.42,r*.22,r*.14,'#ffffff80',-.6);c.restore()
  }
  function man(x,y,s,col,o){
    const cr=o.cr,ln=o.ln,up=o.up,hip=[0,-76+cr*24-up],sh=[3+ln*26,hip[1]-50+cr*5+ln*6];
    const neck=[sh[0]+2+ln*6,sh[1]-11+ln*4],head=[neck[0]+3+ln*8,neck[1]-20+o.hy];
    const F=o.feet||[[-14-cr*6,-up*.78],[17+cr*6,-up*.7]],bc=o.bc,Hh=o.h||(bc?[[bc[0]-12,bc[1]+8],[bc[0]+6,bc[1]+12]]:[[4,-62],[14,-64]]);
    c.save();c.translate(x,y);c.scale(s*(o.sx||.01),s);halo(0,0,72,7,'#00030be6');
    const leg=(f,cc)=>{let k=joint(hip,f,42,1);limb([hip,k,f],9,cc);let tip=[f[0]+13,f[1]+(f[1]<-4?6:1)];limb([f,tip],7,cc);line([[f[0]-2,f[1]+3],[tip[0]+1,tip[1]+3]],col,2.4)};
    const arm=(h,cc)=>{let e=joint(sh,h,34,-1);limb([sh,e,h],8,cc);ellipse(h[0],h[1],5.4,5.4,cc)};
    leg(F[0],'#aebed1');arm(Hh[0],'#afbbcf');limb([hip,sh,neck],12,white);
    if(col===blue){line([[-7,hip[1]+2],[9,hip[1]-3]],dark,10);line([[-7,hip[1]+2],[9,hip[1]-3]],blue,4.6)}
    leg(F[1],'#f6f7fc');arm(Hh[1],white);
    if(bc){ball(bc[0],bc[1],RB/s,o.rot);Hh.forEach((h,i)=>{ellipse(h[0],h[1],5.8,5.8,dark);ellipse(h[0],h[1],4.5,4.5,i?white:'#c7d3e3')})}
    c.save();c.translate(head[0],head[1]);c.rotate(o.tilt);
    for(let q=0;q<2;q++)line([[-18,-2],[-30,2+sin(t*5)*2],[-46+12*q,4+sin(t*5-1)*3+q*7]],col,q?3:5);
    ellipse(0,0,23.5,23.5,dark);ellipse(0,0,21,21,grad(-18,25,'white','#fdfdff','#a8b9d6'));
    line([[-20,-4],[0,-6],[20,-6]],col,5.3);
    ellipse(12,3,1.8,3.5,'#111320');ellipse(18,2,1.4,3,'#111320');
    c.strokeStyle='#111320';c.lineWidth=1.8;c.beginPath();
    if(o.mood>0)c.arc(14,9,5.5,.15,Math.PI-.15);
    else if(o.mood<0)c.arc(14,19,5.5,Math.PI+.3,tau-.3);
    else{c.moveTo(9,14);c.lineTo(19,14)}
    c.stroke();c.restore();c.restore()
  }
  // Ball path for one shot at time tt: [x,y,spin,phase] or null once the shooter has caught it.
  function fly(s,tt){
    const [tr,T,k,sx,D,vx,vi,xl]=s,last=tr>13,x0=sx+X0,tx=k>1?xl:k?416:RIMX,ty=k>1?FC:k?203:RIMY;
    const dt=tt-tr,vy0=(ty-Y0-G*T*T/2)/T,sp=.5-9*dt;
    if(dt<=T)return[x0+(tx-x0)*dt/T,Y0+vy0*dt+G*dt*dt/2,sp,0];
    const e=dt-T,va=k?vi:vy0+G*T;
    if(e<D){const gf=2*(FC-ty-va*D)/(D*D);return[tx+vx*e,ty+va*e+gf*e*e/2,sp,1]}
    let u=e-D,d=last?(k>1?.58:.7):.6;const xf=tx+vx*D,xe=last?(k>1?428:420):sx+26.2;
    if(!last&&u>d/2)return null;
    const m=lim(u/(last?1.3:d/2)),x=mix(xf,xe,1-(1-m)*(1-m));let y=FC;
    for(;d>.06&&u>d;d*=.48)u-=d;
    if(d>.06)y=FC-450*u*(d-u);
    return[x,y,sp+(x-xf)/RB,2]
  }
  function net(side){
    let b=0,w=0;
    SH[side].forEach(s=>{const d=t-s[0]-s[1];
      if(d>=0&&d<2.5){
        if(s[2]==0){b=d<.1?ease(d/.1):Math.exp(-(d-.1)*4)*cos((d-.1)*22);w=3*sin(d*24)*Math.exp(-d*3)}
        else if(s[2]==1)w=5*sin(d*45)*Math.exp(-d*5)}});
    return [b,w]
  }
  function pl(side,t){
    const L=SH[side],R=side=='R',bob=sin(t*2.6+(R?0:1.3));
    const X=u=>R?mix(369,SX,ease((u-9.2)/1.6)):mix(mix(215,147,ease((u-3.8)/.5)),SX,ease((u-9.6)/1.2));
    const i=idx(L,t),p=L[i],n=L[i+1],q=n&&t>=n[0]-.55?n:p&&t<p[0]+.75?p:0,x=X(t);
    const w=lim(Math.abs(X(t+.02)-X(t-.02))/.04/50),a0=R?9.2:9.6,wv=tau*-x/65,dir=t<8?-1:1,free=p&&fly(p,t);
    const o={x,sx:t>a0+.10&&t<10.67?-1:1,cr:.12+.02*bob,ln:.05,up:0,hy:0,tilt:0,mood:R?1:0,rot:.5+.05*sin(t*3),bc:[33,-112+2*bob],feet:null,h:null};
    if(w>0){ // jog or back-pedal while carrying the ball
      o.cr=mix(o.cr,.08+.04*Math.abs(sin(wv)),w);o.ln=mix(o.ln,dir>0?.22:.05,w);o.bc=[mix(33,22,w),mix(o.bc[1],-90+3*sin(2*wv),w)];
      o.feet=[[mix(-14,-4+16*sin(wv),w),-w*Math.max(0,dir*cos(wv))*12],[mix(17,6+16*sin(wv+Math.PI),w),-w*Math.max(0,-dir*cos(wv))*12]]
    }
    const bk=ease((t-7.8)/.3)*(1-ease((t-9)/.25)); // short break
    if(bk>0){
      o.cr=mix(o.cr,R?.2:.45,bk);o.ln=mix(o.ln,R?.1:.4,bk);o.hy=bk*(R?4:12);
      o.bc=[mix(o.bc[0],R?16:24,bk),mix(o.bc[1],R?-66:-60,bk)];o.tilt=R?0:.08*sin(t*5)*bk;
      if(R)o.h=[[mix(o.bc[0]-12,24+3*sin(t*7),bk),mix(o.bc[1]+8,-146,bk)],[o.bc[0]+6,o.bc[1]+12]]
    }
    o.tilt+=-.18*ease((t-11.6)/.3)*(1-ease((t-12.4)/.2));
    if(free){o.bc=null;o.h=[[4,-62],[14,-64]];o.cr=.08;o.tilt=-.1}
    if(p&&p[0]<13){ // bounce comes back up into waiting hands at hip height
      const tc=p[0]+p[1]+p[4]+.3,a=ease((t-tc+.4)/.3),b=ease((t-tc)/.3);
      if(t>tc-.4&&t<tc+.3){
        o.cr=mix(.12,.35,a-b);
        if(t<tc)o.h=[[mix(4,20,a),mix(-62,-59.7,a)],[mix(14,38,a),mix(-64,-55.7,a)]];
        else o.bc=[mix(32,33,b),mix(-67.7,-112,b)]
      }
    }
    if(q){ // gather, dip, jump, release, follow-through, landing
      const k=t-q[0],[cr,up,ln,bx,by]=ip(KF,k),e=lim(-(k+.3)/.25);
      o.feet=null;o.cr=cr+.02*bob*e;o.up=up;o.ln=ln;o.rot=.5;o.tilt=k>0?-.1:0;
      if(k<0){o.bc=[bx,by+2*bob*e];o.h=null}else{o.bc=null;o.h=[ip(FT0,k),ip(FT1,k)]}
    }
    if(p&&p[0]>13&&!q){ // reactions: Red misses short, Blue scores
      if(R){const rc=ease((t-14.4)/.25);o.mood=rc>.3?-1:0;o.hy=7*rc;o.tilt=mix(-.1,.25,rc);o.cr=mix(.08,.22,rc);if(rc>0)o.h=[[mix(4,-2,rc),mix(-62,-170,rc)],[mix(14,22,rc),mix(-64,-172,rc)]]}
      else{const rc=ease((t-14.45)/.2),d=Math.max(0,t-14.45);o.mood=rc>.2?1:0;o.up=rc*12*Math.abs(sin(d*8))*Math.exp(-d*1.1);o.tilt=-.1*rc;o.h=[[mix(4,10,rc),mix(-62,-100,rc)],[mix(14,30,rc),mix(-64,-186,rc)]]}
    }
    return o
  }
  function stage(col,seed){
    fill(0,0,540,480,grad(0,340,'#04070f','#0a1427','#17294a'));
    for(let j=0;j<4;j++){
      let k=96+j*36;fill(0,k,540,38,j%2?'#0a1325':'#0c1629');fill(0,k,540,2,'#27364f');
      for(let i=0;i<70;i++){let v=rand(i+j*77+seed);if(v>.3)fill(i*8+rand(i+j)*4,k+8+v*18,2+v*2,3+v*2,v>.93?'#f0c9a090':'#8fb0f544')}
    }
    fill(0,262,540,36,'#101828');fill(0,262,540,2,'#5a6c86');
    for(let i=0;i<9;i++){fill(i*64+4,270,56,20,col+'30');fill(i*64+4,270,56,2,col+'80')}
    [60,270,480].forEach(x=>{
      line([[x-34,52],[x+34,52],[x+180,330],[x-180,330]],grad(52,330,'#c7eaff2a','#c7eaff0c','#c7eaff00'),0,true);
      fill(x-2.5,44,5,222,'#111829');fill(x+1,44,1,222,'#424f73');
      halo(x,40,130,90,'#739bff30');halo(x,42,62,38,'#b0daff60');
      for(let a=-3;a<=3;a++)for(let b=0;b<3;b++)fill(x+a*10-3,34+b*9,7,5,b===2?'#9fc2db':'#d6edff');
    });
    fill(0,298,540,182,grad(298,480,'#3a4863','#27344d','#0f1b30'));
    fill(0,298,540,2,'#c2d6f0b0');
    [330,352,382,420,462].forEach(y=>fill(0,y,540,1.4,'#0a132266'));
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
    line([[468,168],[476,172],[476,194],[468,190],[468,168]],'#d8503a',2);
    c.save();c.beginPath();c.ellipse(RIMX,RIMY,19,4.4,0,Math.PI,tau);c.strokeStyle=dark;c.lineWidth=6.5;c.stroke();
    c.strokeStyle='#ff7a2a';c.lineWidth=3.2;c.stroke();c.restore();
    line([[466,RIMY],[468,RIMY]],'#ff7a2a',4)
  }
  function hoopFront(bulge,sway){
    const hw=9+bulge*5,drop=40+bulge*12,bx=i=>RIMX-hw+sway+i*(hw*2/6),tx=i=>430+i*(38/6);
    for(let pass=0;pass<2;pass++){
      for(let i=0;i<6;i++){
        let a=[[tx(i),RIMY+1],[bx(i+1),RIMY+drop]],b=[[tx(i+1),RIMY+1],[bx(i),RIMY+drop]];
        if(pass===0){line(a,'#0508107a',3);line(b,'#0508107a',3)}
        else{line(a,'#e8eef8d0',1.2);line(b,'#e8eef8d0',1.2)}
      }
      for(let k=1;k<=4;k++){
        let g=k/5,pts=[];
        for(let f=0;f<=6;f++){let ux=RIMX-hw+sway+f*(hw*2/6);pts.push([mix(tx(f),ux,g),RIMY+g*drop+sin(Math.PI*f/6)*2.5])}
        line(pts,pass?'#e8eef8c0':'#0508107a',pass?1.1:2.8)
      }
    }
    line([[bx(0),RIMY+drop],[bx(6),RIMY+drop]],'#e8eef8',2);
    c.beginPath();c.ellipse(RIMX,RIMY,19,4.4,0,0,Math.PI);c.strokeStyle=dark;c.lineWidth=6.5;c.stroke();
    c.strokeStyle='#ff8a35';c.lineWidth=3.4;c.stroke();
    line([[432,RIMY-1],[437,RIMY-1.5]],'#ffd2a0',1.4)
  }
  function chalk(x,len,col,a){c.save();c.globalAlpha=a;halo(x,GY+len/2,12,len*.7,col+'66');fill(x-1.8,GY-6,3.6,len,dark);fill(x-1.1,GY-6,2.2,len,'#f6ecd0');c.restore()}
  function stripe(x){halo(x,GY+16,18,44,gold+'55');fill(x-3.6,GY-9,7.2,50,dark);fill(x-2.4,GY-8,4.8,48,gold);fill(x-1,GY-8,1.4,48,'#fff1b8')}
  function ticks(list,col,a){c.save();c.globalAlpha=a;list.forEach(x=>{fill(x-1.4,GY+4,2.8,22,col);fill(x-.5,GY+4,1,22,'#ffffffaa')});c.restore()}
  function distance(x0,x1,col,a){
    c.save();c.globalAlpha=a;c.setLineDash([7,6]);line([[x0,GY+40],[x1,GY+40]],col,2.4);c.setLineDash([]);
    line([[x0,GY+33],[x0,GY+47]],col,3);line([[x1,GY+33],[x1,GY+47]],col,3);c.restore()
  }
  function dust(x,sec){
    if(sec<0||sec>.56)return;
    c.save();c.globalAlpha=1-ease(sec/.56);
    for(let i=0;i<10;i++){let k=(rand(i*7+9)*165+32)*sec*.35;ellipse(x+(i%2?-1:1)*k,GY-4*sec*(.56-sec)*(rand(i+9)*67+10)*.4,rand(i+22)*3+.8,rand(i+22)*1.2+.4,'#d0dbf797')}
    c.restore()
  }
  function burst(d,k,col){
    if(d<0||d>1)return;
    c.save();c.globalAlpha=1-d;halo(RIMX,RIMY+22,130*k,110*k,col+'55');
    for(let i=0;i<16;i++){let a=i/16*tau+.2,r0=14+d*150*k*(.5+rand(i)),r1=r0+(10+14*rand(i+3))*k;
      line([[RIMX+cos(a)*r0,RIMY+22+sin(a)*r0*.9],[RIMX+cos(a)*r1,RIMY+22+sin(a)*r1*.9]],i%2?'#ffe2ae':col,2.6)}
    c.restore()
  }
  function panel(side,y0,col,seed){
    const L=SH[side],o=pl(side,t),s=L[idx(L,t)],f=s&&fly(s,t),[nb,nw]=net(side);
    c.save();c.translate(0,y0);c.beginPath();c.rect(0,0,540,480);c.clip();
    stage(col,seed);hoopBack();
    const pr=1-ease((t-8)/.9),pt=ease((t-8)/1.2);
    if(pr>0){
      const mx=o.x+24;
      distance(mx,RIMX,col,.92*pr);
      chalk(mx,39,col,pr);
      if(side==='B'&&t>3.8)ticks([239],blue,pr*.85);
    }
    if(t>8 && t<13.25){
      const amount=pt*(1-ease((t-12.6)/.5));
      c.save();c.globalAlpha=amount*.88;
      for(let j=0;j<3;j++){
        const on=t>10.83+j*.65,xx=224+46*j;
        if(on)halo(xx,83,47,47,'#ffdd7999');
        ellipse(xx,83,14,14,'#040818');
        ellipse(xx,83,10,10,on?'#ffe19c':'#44536b');
      }
      c.restore()
    }
    distance(SL,RIMX,gold,.55*ease((t-10.5)/.5));if(pt){c.save();c.globalAlpha=pt;stripe(SL);fill(SL-2.4,GY,4.8,48,"#ffe593");c.restore()}
    man(o.x,GY,S,col,o);
    L.forEach(q=>dust(q[3]+10,t-q[0]-.36));
    if(f){
      const [x,y,r]=f;
      halo(x,GY+4,RB*2.2,7,'#ff9a4a30');ellipse(x,GY+2,RB*(1.1-lim((GY-y)/300)*.5),3.6,'#00030bbb');
      c.save();for(let j=1;j<=5;j++){const q=t-.035*j>=s[0]&&fly(s,t-.035*j);if(q&&q[3]<2){c.globalAlpha=.32-.05*j;ellipse(q[0],q[1],RB*(.6-.07*j),RB*(.6-.07*j),'#ffb86a')}}c.restore();
      if(s[0]>13 && f[3]!==2){
       c.save();c.lineWidth=2;c.setLineDash([3,7]);c.strokeStyle=col+'99';c.beginPath();
       for(let ti=s[0];ti<=Math.min(s[0]+s[1],t);ti+=.008){const b=fly(s,ti);c.lineTo(b[0],b[1])}
       c.stroke();c.restore()
      }
      ball(x,y,RB,r)
    }
    L.forEach(q=>{if(q[2]==0)burst(t-q[0]-q[1],q[0]>13?1:.5,col)});
    hoopFront(nb,nw);
    c.restore()
  }
  c.save();
  c.setTransform(W/540,0,0,H/960,0,0);
  c.lineCap='round';c.lineJoin='round';
  fill(0,0,540,960,dark);
  panel('R',0,red,3);
  c.save();c.translate(0,480);panel('B',0,blue,47);c.restore();
  fill(0,476,540,8,'#02040a');fill(0,476,540,1.6,red);fill(0,482.4,540,1.6,blue);
  let sh=c.createRadialGradient(270,480,200,270,480,620);sh.addColorStop(0,'#01041300');sh.addColorStop(1,'#01020b99');fill(0,0,540,960,sh);
  c.restore()
}