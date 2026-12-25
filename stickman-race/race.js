// One More Tire. All times in seconds. One world unit is two pixels at 1080p.
const cast={fast:"TALENT", steady:"DISCIPLINE", red:"#ff6445", blue:"#25cdff", lag:.25};
function race(c,t,wide=false){
const {red,blue}=cast, dark='#050911', light='#fafafa', tau=Math.PI*2;
const lim=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=lim(x),x*x*(3-2*x)),mix=(a,b,m)=>a+(b-a)*m,
  sin=Math.sin,cos=Math.cos,cl=(x,a,b)=>ease((x-a)/(b-a)),rand=n=>{let k=sin(n*91.164+24)*5674.234;return k-Math.floor(k)};
let {width:w,height:h}=c.canvas;
function fill(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
function grad(y,Y,...cs){let a=c.createLinearGradient(0,y,0,Y);cs.forEach((s,i)=>a.addColorStop(i/(cs.length-1),s));return a}
function ellipse(x,y,a,b,color,s=0){c.beginPath();c.ellipse(x,y,a,b,s,0,tau);c.fillStyle=color;c.fill()}
function halo(x,y,a,b,col){c.save();c.translate(x,y);c.scale(a,b);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(-1,-1,2,2,g);c.restore()}
function line(points,col,size=2,closed=false){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(closed){c.closePath();c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=size;c.stroke()}}
function label(word,x,y,r=19,accent='white'){
 c.font='bold '+r+'px Arial';c.letterSpacing=(r*.094)+'px';c.textAlign='center';c.fillStyle=accent;
 let m=c.measureText(word).width/2+7; x=Math.max(m,Math.min(540-m,x));
 c.strokeStyle='#050710c0';c.lineWidth=4;c.strokeText(word,x,y);c.fillText(word,x,y);c.letterSpacing='0px'
}
function scenery(y,pan,col,seed,depth=445){
 c.save();c.beginPath();c.rect(-700,y-depth,1940,depth+86);c.clip();
 fill(-700,y-depth,1940,depth+85,grad(y-depth,y,'#050912','#0a1427','#192d45','#0b1325'));
 let u=pan*.14;
 for(let j=-9;j<18;j++){
 let x=j*81-u%81,z=24+rand(j+seed)*117;
 fill(x,y-173-z,80,z+90,'#070c18a5');
 for(let k=0;k<6;k++)fill(x+6+k*11,y-171-z,1.2,z+53,'#29314750');
 }
 for(let j=-3;j<7;j++){
 let x=j*285-(pan*.16+seed*12)%285,l=y-286-14*sin(seed+2);
 fill(x-3,l,6,185,'#111829');fill(x+2,l,1,182,'#424f73');
 halo(x,l,139,119,'#739bff31');halo(x,l,78,50,'#b0daff60');
 for(let a=-3;a<=3;a++)for(let b=0;b<3;b++)fill(x+a*10-3,l+b*9,7,5,b===2?'#9fc2db':'#d6edff');
 line([[x-31,l+18],[x+28,l+18],[x+191,y+43],[x-96,y+38]],grad(l,y+44,'#c7eaff23','#bbeeff06','#c7eaff00'),0,true);
 }
 // Stadium tiers and track. Luminous lanes pass at different depths.
 for(let j=0;j<4;j++){
 let k=y-156+j*29;fill(-700,k,1940,30,'#0a1223');fill(-700,k,1940,2,'#25334b');
 for(let i=-79;i<170;i++){let v=rand(i+j*140+seed);let x=i*8-20-pan*.3%8;
 if(v>.27)fill(x,k+6+v*14,1+v*3,2+v*1.1,v>.94?'#e6c29e84':'#9dbbff40')}
 }
 fill(-700,y-52,1940,36,'#111827');fill(-700,y-50,1940,2,'#536479');
 for(let i=-8;i<16;i++){let x=i*95-(pan*.6)%95;fill(x,y-49,1,32,'#030712');fill(x+2,y-45,89,2,col+'64');
 for(let a=0;a<3;a++)line([[x+29+a*9,y-39],[x+35+a*9,y-33],[x+29+a*9,y-27]],'#aab7d455',2.7)}
 fill(-700,y-20,1940,79,grad(y-20,y+57,'#344159','#24314a','#0f1d33'));
 fill(-700,y-15,1940,2,'#c2d6f0ab');fill(-700,y+28,1940,3,'#bacce1b9');
 for(let i=0;i<192;i++){let x=(rand(i+29)*1072-pan%536),v=rand(i+17);fill(x,y-12+v*58,2+rand(i)*10,.72,v>.7?'#02051258':'#bde2fb21')}
 for(let i=-6;i<10;i++){let x=i*192-pan%192;line([[x,y+28],[x+12,y+40]],'#8facc550',2)}
 fill(-700,y+52,1940,48,grad(y+52,y+91,'#151e30','#040913'));fill(-700,y+52,1940,2,'#657795');
 for(let i=-6;i<10;i++)fill(i*148-pan%148,y+54,2,38,'#030814');
 halo(266,y+9,311,47,col+'13');halo(255,y-48,200,120,col+'0b');
 for(let i=0;i<56;i++){let x=((rand(75+i)*680+t*24+680-pan*.45)%680)-60,b=y-rand(i)*depth+6*sin(i+t);
 ellipse(x,b,rand(i+7)+.23,rand(i+7)+.23,'#f3e8cc59')}
 c.restore()
}
function finish(x,y){
 for(let j=0;j<9;j++)for(let i=0;i<3;i++)fill(x+i*6+j*3-17,y-19+j*7,6.3,7.3,(j+i)%2?'#0c111b':'#dee0ec');
 fill(x-18,y-88,3,68,'#d6dcea');line([[x-16,y-89],[x+25,y-89],[x+16,y-79],[x+25,y-69],[x-16,y-69]],'#eceaf0',0,true);
 for(let j=0;j<3;j++)for(let i=0;i<5;i++)if((i+j)%2)fill(x-16+i*6.7,y-89+j*6.66,6.7,6.66,dark)
}
function tire(x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 halo(1,0,82,10,'#01040aef');ellipse(0,-2,48,5,'#03050af2');ellipse(0,-7,47,7,'#050812');
 fill(-47,-25,94,19,grad(-25,-3,'#1e283d','#101623','#080d18'));
 for(let j=-9;j<=9;j++){
 let a=sin(j*.16)*45,b=cos(j*.16)*6;
 line([[a-2,b-24],[a+1,b-17],[a-2,b-9]],'#04070e',3);
 line([[a,b-23],[a+3,b-17],[a,b-10]],'#354454',1.6)}
 ellipse(0,-25,47.4,9,'#8096ad');ellipse(0,-24,47.5,9,grad(-33,-17,'#35455a','#253346','#50627a'));
 ellipse(0,-24,28,5.4,'#07101f');ellipse(0,-22,26,3.4,'#0a0f19');ellipse(0,-19,25,1.3,'#29364b');
 line([[32,-18],[43,-22],[44,-15]],'#e2e5d9',2);
 c.restore()
}
function tether(start,end,slack=0){
 const [x,y]=start,[X,Y]=end,pts=[];
 for(let i=0;i<=24;i++){let f=i/24;pts.push([mix(x,X,f),mix(y,Y,f)+4*f*(1-f)*slack])}
 line(pts,dark,6);line(pts,'#e9b353',3.6);c.setLineDash([1.4,5]);line(pts,'#976534',2.7);c.setLineDash([])
}
function link(x,y,a=0){
 c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.roundRect(-10,-5,20,10,5);
 c.strokeStyle='#121927';c.lineWidth=5;c.stroke();c.strokeStyle='#deeafa';c.lineWidth=2.6;c.stroke();
 line([[-4,-5],[2,-5]],'#ff8443',3);c.restore()
}
function dust(x,y,sec,br=1){
 if(sec<0||sec>0.56)return;
 c.save();c.globalAlpha=br*(1-ease(sec/.56));for(let i=0;i<10;i++){
 let k=(rand(i*7+9)*165+32)*sec;ellipse(x-k,y-4*sec*(.56-sec)*(rand(i+9)*67+10),rand(i+22)*3+.8,rand(i+22)*1.2+.2,'#d0dbf797')}
 c.restore()
}
function joint(A,B,len,bend){
 let dx=B[0]-A[0],dy=B[1]-A[1],d=Math.max(.1,Math.hypot(dx,dy)),h=Math.sqrt(Math.max(0,len*len-d*d/4));
 return [(A[0]+B[0])/2+dy*h*bend/d,(A[1]+B[1])/2-dx*h*bend/d]
}
// Feet stay planted through the contact phase. The toe lifts at push-off.
function runner(x,y,s,col,ph,opts={}){
 const {power=0,idle=0,lean=0,grip=0,turn=0,flip=1,hand=null,chin=0,stance=0,lift=0,stride=0}=opts;
 c.save();c.translate(x,y);c.scale(s*flip,s);
 const phase=ph%1,bob=(1-cos(phase*tau*2))*.5,run=1-idle;
 const hip=[0,-76+run*(5-9*bob)+power*5+lean*27+lift*3],shoulder=[3+run*(18+power*13)+lean*41+grip*27,hip[1]-51+run*(6+power*7)+lean*31+grip*9];
 let neck=[shoulder[0]+2+run*3+lean*10,shoulder[1]-11+lean*9],head=[neck[0]+run*5+lean*13,neck[1]-20+chin*3+lean*11];
 halo(0,0,84,7,'#00030be9');halo(hip[0],hip[1]-20,78,112,col+'17');
 const limb=(pts,sz,color)=>{
 line(pts,dark,sz+4.8);line(pts,color,sz);
 line(pts.map(([x,y])=>[x-1.4,y-1.6]),'#ffffff59',sz*.2)
 };
 function leg(side){
 let f=(phase+side*.5)%1,d=.32+power*.09,fl=lim((f-d)/(1-d)),a=f<d?1-2*f/d:-cos(fl*Math.PI);
 let u=(stride||26-power*4)*a,up=f<d?0:(29+20*(1-fl))*sin(fl*Math.PI);
 let foot=[mix(u,side?18:-18,idle)+lean*(side?15:-26),-5-up*run];
 if(stance>0){
   foot[0]=mix(foot[0],side?21:-25,stance);
   if(side){foot[0]-=lift*11;foot[1]-=lift*18}
  }
  let b=joint(hip,foot,42,1),cc=side?'#f6f7fc':'#aebed1';
 if(foot[1]>-7)ellipse(foot[0]+3,0,15,2,'#000611bf');
 limb([hip,b,foot],9,cc);let angle=run*Math.max(0,-a)*.68*(1-stance)+lift*.23;
 let tip=[foot[0]+12*cos(angle),foot[1]+10*sin(angle)+1];limb([foot,tip],7,cc);
 line([[foot[0]-3,foot[1]+3],[tip[0]+1,tip[1]+3]],col,2.6)
 }
 function arm(side){
 let v=cos((phase-.14+side*.5)*tau),ang=.25+v*.98;
 let elbow=[shoulder[0]+33*sin(ang-.53),shoulder[1]+33*cos(ang-.53)];
 let palm=[elbow[0]+32*sin(ang+1.05),elbow[1]+32*cos(ang+1.05)];
 if(idle>.001||hand){let k=grip?[side?-4:71,hip[1]-(side?21:65)]:[side?12:-7,hip[1]+10];palm=palm.map((a,i)=>mix(a,k[i],idle));
 if(hand&&side)palm=hand;if(hand&&!side)palm=[29,-44];elbow=joint(shoulder,palm,34,-1)}
 limb([shoulder,elbow,palm],8,side?light:'#afbbcf');ellipse(...palm,5.4,5.4,side?light:'#becbd9')
 }
 leg(0);arm(0);limb([hip,shoulder,neck],12,'#fafafa');leg(1);
 if(col===blue){line([[-7,hip[1]+2],[9,hip[1]-3]],dark,10);line([[-7,hip[1]+2],[9,hip[1]-3]],blue,4.6)}
 arm(1);
 c.save();c.translate(...head);c.rotate((.05+chin*.35+lean*.46)*(1-turn*2));
 c.save();c.scale(1-2*turn,1);
 for(let q=0;q<2;q++)line([[-18,-2],[-29,2+sin(phase*tau)*4],[-46+12*q+idle*16,3+sin(phase*tau-1)*5+q*6+idle*12]],col,q?3:5);
 c.restore();ellipse(0,0,23.5,23.5,dark);ellipse(0,0,21,21,grad(-18,25,'white','#fdfdff','#a8b9d6'));
 line([[-20,-4],[0,-6],[20,-6]],col,5.3);
 ellipse(12-30*turn,2,1.8,3.5,'#111320');ellipse(18-30*turn,1,1.4,3,'#111320');c.restore();
 c.restore();return [x-6*flip*s,y+(hip[1]+.5)*s]
}
c.save();c.setTransform(w/540,0,0,h/960,0,0);if(wide){
 const zoom=t<3.66?1.49+cl(t,0,3)*.062:t<6.10?1.97:mix(1.62,2.34,cl(t,9.4,10.72));
 let y=t<3.66?442:t<6.10?531:mix(486,535,cl(t,7.6,8.7));
 c.setTransform(zoom,0,0,zoom,w/2-zoom*(t<3.66?240+27*t:270),h/2-zoom*y);
}
if(wide&&t>=12){
 let s=t<16.2?1.56:2.25;c.setTransform(s,0,0,s,w/2-s*270,h/2-s*(t<16.2?437:539))
}
c.lineCap='round';c.lineJoin='round';
fill(-700,-500,1940,2000,'#080d1b');
if(t<3.66){
 let time=Math.min(t,3.16),cam=133*(time-.48*Math.pow(Math.max(0,time-2.16),2))-35*cl(t,1.72,3.20),gap=47*time;
 let A=365,B=718;
 let tilt=cl(t,2.99,3.71);c.translate(252,525);c.scale(1+.068*tilt,1+.068*tilt);c.translate(-252,-525);
 let x=175+gap+39*cl(t,1.64,2.41)+18*cl(t,2.65,3.18),b=226+time*12-23*cl(t,1.72,3.18);
 scenery(B,cam,blue,47,362);scenery(A,cam,red,3);
 for(let y of [A,B])finish(638-cam,y);
 let rest=cl(t,2.32,2.88),bp=(cam+gap*12/47)/112.7+.25,rp=(cam+x-175)/175.5+.23;
 let pt=runner(x,A,1.08,red,rp,{idle:rest,chin:cl(t,2.69,3.23)*.8,turn:cl(t,2.7,3.1)});
 halo(x+16,A-229,63,24,'#050914bf');label(cast.fast,x+16,A-221,20);
 let tired=cl(t,2.76,3.37),p=runner(b,B,1.05,blue,bp,{power:1,idle:tired*.96,chin:tired,turn:cl(t,3.11,3.51)});
 let tx=b-143+sin(t*19)*1.2*(1-tired);tire(tx,B,1.06);
 tether([tx+43,B-19],p,3+tired*10);
 dust(tx-25,B,(t+.07)%.33,.57*(1-tired));dust(x-28,A,t%.47,1-rest);
 label(cast.steady,b+19,B-210,20);
 if(t>2.13&&t<2.98)for(let i=0;i<24;i++){
 let a=t-2.13,X=342+(rand(i+5)-.46)*324*a,Y=289-rand(i+2)*313*a+360*a*a;
 c.save();c.globalAlpha=1-cl(t,2.52,2.98);c.translate(X,Y);c.rotate(a*13+i);fill(-1,-4,3,9,i%2?'#ffe2ae':red);c.restore()
 }
 if(t>3.19){
 c.save();c.globalAlpha=cl(t,3.19,3.45);
 for(let i=-1;i<2;i++)line([[b+34+i*12,B-177],[b+34+i*17,B-191]],'#fff1bd',3);
 c.restore()}
} else if(t<6.10){
 // Cut in as the runner turns back and hooks up the spare.
 let z=t-3.66,a=cl(z,.12,.97),lock=cl(z,1,1.41),drop=cl(z,1.52,2.12),Y=668;
 let scale=1.33+.14*cl(z,0,1.42)+.055*sin(Math.PI*cl(z,1.36,1.62));
 c.translate(269,518);c.scale(scale,scale);c.translate(-275,-552);scenery(Y,382,blue,36,665);
 let hook=[223+52*lock,632+4*sin(3.14*lock)];
 let hand=[mix(31,(347-hook[0])/1.56,a)-32*drop,mix(-57,(hook[1]-Y)/1.56,a)-28*drop];
 let hip=runner(347,Y,1.56,blue,0,{idle:1,lean:a*.96-drop*.57,flip:-1,hand,chin:.65});
 tire(284,Y-6,1.26);tether([291,Y-37],hip,20);tire(185,Y+12,1.32);tether([211,642],hook,5);link(...hook,-.26);
 if(lock>.8)for(let i=0;i<6;i++){
 let f=cl(z,1.27,1.69),u=i*.98;
 c.save();c.globalAlpha=1-f;line([[268+cos(u)*(13+9*f),632+sin(u)*(13+9*f)],[268+cos(u)*(19+21*f),632+sin(u)*(19+21*f)]],'#fff3c3',2.8);c.restore()}
 halo(hook[0],hook[1],36,36,'#ffcc644b');
} else if(t<12){
 let z=t-6.1,plant=2.83,pull=plant+cast.lag,k=Math.max(0,z-pull),P=cl(z,1.91,plant),taut=cl(z,plant-.15,plant+.13);
 let q=1-Math.exp(-k*5),dist=155*(k-q/5)+24*cl(k,0,.24),extra=(7*P+6*taut),X=314+extra+cl(k,0,2.43)*32+17*cl(k,0,.26);
 let Y=637,tx=X-extra-161+19*cl(k,0,.24)*(1-cl(k,.28,.85));
 let punch=cl(z,1.72,2.42)*(1-cl(z,3,3.61)),zoom=1.08+.11*cl(z,0,1.45)+punch*1.66;
 c.translate(274,510);c.scale(zoom,zoom);c.translate(-mix(268,302,punch),-mix(535,635,punch));
 scenery(Y,401+dist,blue,36,638);
 let ph=.50+(dist+X-314-extra)/116,load=cl(z,.3,1.55);
 let hip=runner(X,Y,1.36,blue,ph,{idle:1-q,power:1,stance:1-q, lift:Math.sin(Math.PI*cl(z,2,plant)),stride:17.5,grip:(1-q)*(load*.55+.45*P),chin:1-cl(z,1.09,1.51)});
 tire(tx-32,Y-12,1.16);tire(tx+22,Y+5,1.21);
 tether([tx-2,Y-39],[tx+64,Y-18],1);tether([tx+65,Y-18],hip,2+(1-taut)*21);link(tx+67,Y-20,-.69);
 if(k>0){dust(tx-25,Y,k%.38,q);dust(tx-69,Y-14,(k+.07)%.32,q)}
 if(z>=plant)dust(X+20,Y,z-plant,1);
 if(z<1.91||z>3.38){c.save();c.globalAlpha=(1-cl(z,1.33,1.81))+cl(z,3.38,3.88);
 halo(X+26,Y-281,101,26,'#040819eb');label(cast.steady,X+26,Y-274,19);c.restore()}
 } else if(t<16.2){
 // Rematch. The lines are identical in the two lanes. Both runners race free.
 let z=t-12,u=Math.min(3.83,z),A=365,B=718;
 let cam=184*(u-.53*Math.max(0,u-2.95)**2),flag=895-cam;
 let r=151+u*42+30*cl(u,0,1.38)-45*cl(u,2.45,3.72);
 let b=151+u*22+172*cl(u,1.31,3.61);
 let e=cl(z,2.46,3.7);c.translate(303,508);c.scale(1+.065*e,1+.065*e);c.translate(-303,-508);
 scenery(B,cam,blue,47,362);scenery(A,cam,red,3);
 for(let y of [A,B])finish(flag,y);
 let rest=cl(u,3.28,3.81);
 runner(r,A,1.08,red,(cam+r-151)/175.5+.23,{idle:rest,chin:rest});
 runner(b,B,1.08,blue,(cam+b-151)/175.5+.23,{idle:rest,turn:cl(z,3.73,4.16)});
 dust(r-24,A,z%.37,.7*(1-rest));dust(b-20,B,(z+.13)%.31,1-rest);
 label(cast.fast,r+14,A-221,20);label(cast.steady,b+14,B-210,20);
 if(z<1.55){c.save();c.globalAlpha=1-cl(z,.98,1.54);fill(122,399,296,52,'#060b17f4');label('REMATCH',270,434,23,'#ffde9e');c.restore()}
 if(z>=2.98){
 let a=z-2.98;halo(b,B-135,150,195,'#42e8ff37');
 for(let i=0;i<40;i++){let X=343+(rand(i+5)-.5)*431*a,Y=611-rand(i+2)*455*a+341*a*a;
 c.save();c.globalAlpha=1-cl(a,.7,1.22);c.translate(X,Y);c.rotate(a*13+i);fill(-2,-4,4,9,i%2?'#ffe2ae':blue);c.restore()}
 if(a<.16)fill(-700,-500,1940,2000,'rgba(204,240,255,'+(.36*(1-a/.16))+')')
 }
} else {
 // Back at training. The other runner makes the same choice.
 let z=t-16.2,Y=655,down=cl(z,.60,1.39),lock=cl(z,1.30,1.68),up=cl(z,1.78,2.24),run=cl(z,2.55,2.96);
 let dis=Math.max(0,z-2.55)*109*run,zoom=1.12-.17*cl(z,.01,.93)+.09*cl(z,1.67,3.79);
 c.translate(270,507);c.scale(zoom,zoom);c.translate(-277,-541);scenery(Y,336+dis,red,41,703);
 let left=168+7*run,right=390+7*run;
 let r=runner(left,Y,1.21,red,dis/102+.45,{idle:1-run,power:1,lean:.90*down*(1-up),turn:cl(z,1.87,2.27)*(z<2.27),flip:z<2.27?-1:1,chin:down*(1-up),hand:z<2.24?[mix(12,54,down*(1-up))-43*lock*(1-up),mix(-66,-23,down*(1-up))-48*lock*(1-up)]:null});
 let b=runner(right,Y,1.21,blue,dis/102+.48,{idle:1-run,power:1,turn:1-cl(z,2,2.48),chin:.64*Math.sin(3.14159*cl(z,1.60,2.16))});
 tire(275,Y,1.10);tether([316,Y-17],b,13*(1-run));tire(67,Y,1.12);
 let ch=[mix(104,r[0],lock),mix(Y-25,r[1],lock)+12*Math.sin(Math.PI*lock)];
 tether([97,Y-14],ch,8*(1-run));link(...ch,-.76);
 if(z>1.59&&z<2.19){
 let a=cl(z,1.59,2.19);c.save();c.globalAlpha=1-a;halo(...r,45,49,'#fac253bf');
 for(let j=0;j<6;j++){let k=j*1.047;line([[r[0]+cos(k)*(13+11*a),r[1]+sin(k)*(13+11*a)],[r[0]+cos(k)*(20+23*a),r[1]+sin(k)*(20+23*a)]],'#ffefb2',2.5)}c.restore()}
 if(run>0){dust(45,Y,(z-2.55)%.34,run);dust(245,Y,(z-2.55)%.34,run)}
}
c.restore();
c.save();c.setTransform(w/540,0,0,h/960,0,0);
if(wide){c.setTransform(1,0,0,1,0,0);let q=c.createRadialGradient(w/2,h/2,330,w/2,h/2,1090);q.addColorStop(0,"#01051200");q.addColorStop(.82,"#01051242");q.addColorStop(1,"#010512bb");fill(0,0,w,h,q);c.restore();return}
let shade=c.createRadialGradient(270,465,190,270,465,588);shade.addColorStop(0,'#01041300');shade.addColorStop(1,'#01020b99');fill(-700,-500,1940,2000,shade);
fill(0,794,540,166,grad(794,960,'#060a1000','#03070e8c','#040711f2'));
c.restore()
}

