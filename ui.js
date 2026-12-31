'use strict';
const $=i=>document.getElementById(i),cv=$('c'),cx=cv.getContext('2d'),store={get:(k,d)=>{try{return localStorage.getItem('inkhold.'+k)??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('inkhold.'+k,v)}catch{}}};
const coarse=matchMedia('(pointer:coarse)').matches,FRAMED=!coarse&&!/[?&]phone/.test(location.search)&&Math.min(innerWidth,innerHeight)>340;document.documentElement.classList.toggle('framed',FRAMED);
let W=844,H=390,S=1,DPR=1,OX=92,OY=52,insL=0,insR=0,insT=0,insB=0,mode='menu',diff=store.get('diff','easy'),map=store.get('map','small'),muted=store.get('mute','0')=='1',g,resultAt=0;
if(!DIFF[diff])diff='easy';if(!MAPS[map])map='small';
window.BUILD_BUSY=()=>mode=='play'||mode=='pause'||mode=='vs'||(mode=='end'&&performance.now()-resultAt<8000);
const probe=document.createElement('div');probe.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(probe);
let base,terr,terrV=-1,terrG=null,HY=52,LY=null;
// camera: how far the view has moved from the map's top left corner. Only the big map moves.
const cam={x:0,y:0,vx:0,vy:0};
function applyCam(){if(MK==1){OX=insL+(W-insL-insR-MW)/2;OY=HY;return}
 // the ground fills the whole screen and the buttons float on top of it
 cam.x=clamp(cam.x,0,Math.max(0,MW-W));cam.y=clamp(cam.y,0,Math.max(0,MH/2-H));OX=-cam.x;OY=-cam.y}
function camHome(){cam.vx=cam.vy=cam.x=0;cam.y=MH/4-H/2;applyCam()}
function camStep(dt){if(MK==1)return;if(mode=='menu'){cam.x=(1-Math.cos(clock*.12))/2*(MW-W);cam.y=MH/4-H/2}else if(ptr||mode!='play')return;else{cam.x-=cam.vx*dt;cam.y-=cam.vy*dt;const k=Math.exp(-dt*5);cam.vx*=k;cam.vy*=k}applyCam()}
function resize(){const root=document.documentElement;
 if(FRAMED){const u=Math.min(innerWidth*.95/(844+22),innerHeight*.93/(390+22));root.style.setProperty('--u',u+'px');$('screen').style.width=844*u+'px';$('screen').style.height=390*u+'px'}
 const w=$('screen').clientWidth,h=$('screen').clientHeight,p=getComputedStyle(probe);DPR=Math.min(3,window.devicePixelRatio||1);if(!w||!h)return;
 let l=parseFloat(p.paddingLeft)||0,r=parseFloat(p.paddingRight)||0,t=parseFloat(p.paddingTop)||0,b=parseFloat(p.paddingBottom)||0;
 if(FRAMED){l=w*.052;r=w*.012}
 S=Math.min((w-l-r)/822,(h-t*.5-b*.5)/390);if(!FRAMED)root.style.setProperty('--u',Math.min(w/844,h/390)+'px');W=w/S;H=h/S;insL=l/S;insR=r/S;insT=t/S*.5;insB=b/S*.5;
 cv.width=w*DPR;cv.height=h*DPR;HY=insT+46+Math.max(0,(H-insT-insB-46-328-8)/2);applyCam();terrV=-1;base=terr=null}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));
const sx=x=>OX+x,sy=y=>OY+y/2,gx=x=>x-OX,gy=y=>(y-OY)*2;
// Ground layers are painted once and then moved. Small map: screen sized. Big map: whole map, at a capped resolution to save memory.
function layers(){LY=MK==1?{w:W,h:H,x:OX,y:OY,res:S*DPR,tex:S*DPR}:{w:MW+40,h:MH/2+40,x:20,y:20,res:Math.min(S*DPR,2),tex:Math.min(S*DPR,1.25)}}
function onLayer(f){const a=[OX,OY,W,H];OX=LY.x;OY=LY.y;W=LY.w;H=LY.h;f();[OX,OY,W,H]=a}
const mk=(res=LY.res)=>{const k=document.createElement('canvas');k.width=Math.ceil(LY.w*res);k.height=Math.ceil(LY.h*res);const c=k.getContext('2d');c.scale(res,res);c.lineJoin=c.lineCap='round';return[k,c]};
let SCEN=[];
function scenery(){SCEN=[];seed(77);for(const o of OBST)if(o.k=='mountain')SCEN.push({x:o.x,y:o.y+18,s:ART.mountain,sc:.88});else{const n=o.rx>40?15:8;for(let i=0;i<n;i++){const a=i*2.4,r=Math.sqrt((i+.5)/n)*.86;SCEN.push({x:o.x+Math.cos(a)*o.rx*r+jit(3),y:o.y+Math.sin(a)*o.ry*r+jit(4),s:ART.trees[o.k][i%4],sc:.8+rnd()*.3})}}for(const p of GOLD)SCEN.push({x:p.x,y:p.y+6,s:ART.gold,sc:.85})}
function useMap(m){setMap(m);scenery();base=terr=null;terrV=-1;camHome()}
function drawBase(){let c;[base,c]=mk();c.fillStyle='#e9e4d6';c.fillRect(0,0,W,H);seed(4);
 const M=new Path2D();POLY.forEach(([x,y],i)=>M[i?'lineTo':'moveTo'](sx(x)+(x<MW/2?-7:7),sy(y)+(y<MH/2?-5:5)));M.closePath();c.save();c.shadowColor='rgba(70,55,30,.28)';c.shadowBlur=8*LY.res;c.shadowOffsetY=4*LY.res;c.fillStyle='#fdfbf5';c.fill(M);c.restore();
 c.save();c.clip(M);
 c.strokeStyle='rgba(120,115,100,.35)';for(let i=0;i<70*MK*MK;i++){const x=rnd()*W,y=rnd()*H;line(c,x,y,x+1.5,y-3,.7,'rgba(120,115,100,.4)');line(c,x+2,y,x+3.4,y-2.4,.7,'rgba(120,115,100,.4)')}c.restore();
 c.strokeStyle='#c08a90';c.lineWidth=1.3;c.stroke(M);
 for(const o of OBST)if(o.k!='mountain'){const col={green:['#dfeacb','#a9bd86'],fall:['#f7e6c0','#d9b878'],pink:['#f6e2de','#d8b1ac']}[o.k];c.beginPath();for(let i=0;i<=30;i++){const a=i/30*6.283,k=1.06+Math.sin(a*5+o.x)*.05;c[i?'lineTo':'moveTo'](sx(o.x+Math.cos(a)*o.rx*k),sy(o.y+Math.sin(a)*o.ry*k))}c.fillStyle=col[0];c.fill();c.strokeStyle=col[1];c.lineWidth=.9;c.stroke();c.fillStyle=col[1];for(let i=0;i<60;i++){const a=rnd()*6.3,r=Math.sqrt(rnd());c.fillRect(sx(o.x+Math.cos(a)*o.rx*r),sy(o.y+Math.sin(a)*o.ry*r),.9,.9)}}
}
// ---- land outline: blur ownership, marching squares, smooth
function outline(own,s){const n=NX+2,m=NY+2;let f=new Float32Array(n*m);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)if(own[j*NX+i]==s)f[(j+1)*n+i+1]=1;
 for(let p=0;p<2;p++){const q=new Float32Array(n*m);for(let j=1;j<m-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;q[k]=(f[k]*4+(f[k-1]+f[k+1]+f[k-n]+f[k+n])*2+f[k-n-1]+f[k-n+1]+f[k+n-1]+f[k+n+1])/16}f=q}
 const Q=.53,next=new Map(),pt=(a,b,x,y,dx,dy)=>{const t=clamp((Q-a)/(b-a),0,1);return[(x+dx*t-1)*CS+5,(y+dy*t-1)*CS+5]};
 const tab={1:['LB'],2:['BR'],3:['LR'],4:['RT'],5:['LT','RB'],6:['BT'],7:['LT'],8:['TL'],9:['TB'],10:['TR','BL'],11:['TR'],12:['RL'],13:['RB'],14:['BL']};
 for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){const a=f[j*n+i],b=f[j*n+i+1],c=f[(j+1)*n+i+1],d=f[(j+1)*n+i],k=(a>Q)*8+(b>Q)*4+(c>Q)*2+(d>Q)*1,segs=tab[k];if(!segs)continue;
  const key={T:'h'+i+','+j,B:'h'+i+','+(j+1),L:'v'+i+','+j,R:'v'+(i+1)+','+j},P=e=>e=='T'?pt(a,b,i,j,1,0):e=='B'?pt(d,c,i,j+1,1,0):e=='L'?pt(a,d,i,j,0,1):pt(b,c,i+1,j,0,1);
  for(const e of segs)next.set(key[e[0]],[key[e[1]],P(e[0])])}
 const loops=[];while(next.size){let k=next.keys().next().value;const l=[];while(next.has(k)){const v=next.get(k);next.delete(k);l.push(v[1]);k=v[0]}if(l.length>7){let r=l.filter((_,i)=>i%2==0);for(let z=0;z<2;z++){const o=[];r.forEach((p,i)=>{const q=r[(i+1)%r.length];o.push([p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75])});r=o}loops.push(r)}}return loops}
let TEX=[];
function texture(s){const[k,c]=mk(LY.tex);seed(31+s);c.fillStyle=COL[s].land;c.fillRect(0,0,W,H);
 if(!s){for(let i=0;i<120*MK*MK;i++){const x=rnd()*W*1.2-60,y=rnd()*H,l=30+rnd()*70;c.strokeStyle=rnd()<.5?'rgba(255,255,255,.4)':'rgba(120,180,230,.3)';c.lineWidth=2+rnd()*5;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.32);c.stroke()}}
 else{for(let x=-H;x<W+H;x+=6){c.strokeStyle=(x/6|0)%3?'rgba(215,110,110,.26)':'rgba(255,255,255,.5)';c.lineWidth=1.1+rnd()*.8;c.beginPath();c.moveTo(x+jit(1.5),0);c.lineTo(x+H*.75+jit(3),H);c.stroke()}}
 return k}
function drawTerr(){if(!terr){terr=mk();TEX=[texture(0),texture(1)]}const c=terr[1];c.clearRect(0,0,W,H);
 for(const s of [0,1]){const L=outline(g.own,s);if(!L.length)continue;const p=new Path2D();for(const l of L){l.forEach((q,i)=>p[i?'lineTo':'moveTo'](sx(q[0]),sy(q[1])));p.closePath()}
  c.save();c.clip(p,'evenodd');c.globalAlpha=.93;c.drawImage(TEX[s],0,0,W,H);c.restore();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=5.5;c.stroke(p);c.strokeStyle=COL[s].line;
  if(!s){c.lineWidth=2.4;c.stroke(p)}else{c.lineWidth=1.9;c.setLineDash([9,4,2,4]);c.stroke(p);c.setLineDash([]);for(const l of L){let a=10;for(let i=1;i<l.length;i++){a+=Math.hypot(l[i][0]-l[i-1][0],(l[i][1]-l[i-1][1])/2);if(a>30){a=0;const x=sx(l[i][0]),y=sy(l[i][1]);c.beginPath();c.moveTo(x-4.4,y);c.lineTo(x,y-3.6);c.lineTo(x+4.4,y);c.lineTo(x,y+3.6);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=1.4;c.stroke()}}}}}}
// ---- effects and sound
let fx=[],toasts=[],pulses=[],AC=null;
function snd(k){if(muted||mode=='menu')return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();const t=AC.currentTime,o=AC.createOscillator(),v=AC.createGain();o.connect(v);v.connect(AC.destination);
 const [f1,f2,d,vol,ty]={place:[220,110,.12,.16,'triangle'],ready:[440,660,.16,.08,'triangle'],capture:[392,784,.35,.12,'triangle'],lost:[330,150,.4,.12,'sawtooth'],hit:[170,90,.05,.03,'square'],order:[700,900,.06,.05,'sine'],no:[180,140,.12,.07,'square'],win:[523,1046,.7,.14,'triangle'],lose:[300,110,.8,.12,'triangle']}[k];
 o.type=ty;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.start(t);o.stop(t+d)}catch{}}
let lastHit=0;
function toast(m,bad){if(mode=='menu')return;if(toasts.some(t=>t.m==m&&t.a<1))return;toasts.push({m,bad,a:0});if(toasts.length>2)toasts.shift()}
function events(){for(const e of g.ev){
 if(e.k=='die')fx.push({k:'die',x:e.x,y:e.y,side:e.side,a:0,d:9});
 if(e.k=='hit'){fx.push({k:'hit',x:e.x+jit(5),y:e.y+jit(5),a:0,d:.18});if(performance.now()-lastHit>90){lastHit=performance.now();snd('hit')}}
 if(e.k=='place'){fx.push({k:'puff',x:e.x,y:e.y,a:0,d:.5});if(!e.side)snd('place')}
 if(e.k=='ready'&&!e.side)snd('ready');
 if(e.k=='burn')fx.push({k:'puff',x:e.x,y:e.y,a:0,d:.8});
 if(e.k=='capture'){pulses.push({x:e.x,y:e.y,a:0,c:COL[e.side].line});snd(e.side?'lost':'capture')}
 if(e.k=='siege'&&!e.side){toast(e.t.kind=='command'?'Your command tower is under attack!':'Your tower is under attack!',true);pulses.push({x:e.t.x,y:e.t.y,a:0,c:COL[1].line})}
 if(e.k=='say'&&!e.side)toast(e.msg,e.bad);
 if(e.k=='act'&&!e.side&&mode=='play'){hintDone(e.a);if(e.a=='order')snd('order')}}g.ev.length=0}
// ---- drawing
const F=(n,b)=>`${n}px Jost,'Century Gothic',sans-serif`;
function text(c,t,x,y,n,col=INK,al='center',halo){c.font=F(n);c.textAlign=al;c.textBaseline='middle';if(halo){c.strokeStyle=halo;c.lineWidth=n*.28;c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y)}
function box(c,x,y,w,h,fill='#fffdf6',st=INK,lw=1.6,sh=true){const p=d=>{c.beginPath();c.moveTo(x+9+d,y+d);c.quadraticCurveTo(x+w/2,y-.8+d,x+w-8+d,y+d);c.quadraticCurveTo(x+w+d,y+d,x+w+d,y+9+d);c.lineTo(x+w-.6+d,y+h-8+d);c.quadraticCurveTo(x+w+d,y+h+d,x+w-9+d,y+h+d);c.lineTo(x+8+d,y+h-.4+d);c.quadraticCurveTo(x+d,y+h+d,x+d,y+h-9+d);c.lineTo(x+.5+d,y+8+d);c.quadraticCurveTo(x+d,y+d,x+9+d,y+d)};if(sh){p(2);c.fillStyle='rgba(43,38,34,.22)';c.fill()}p(0);c.fillStyle=fill;c.fill();c.strokeStyle=st;c.lineWidth=lw;c.stroke()}
function arrow(c,pts,col,lw=2.4,off=0){if(pts.length<2)return;c.save();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=lw+3;c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](sx(p.x),sy(p.y)));c.stroke();c.strokeStyle=col;c.lineWidth=lw;c.setLineDash([9,6]);c.lineDashOffset=-off;c.stroke();c.setLineDash([]);const e=pts[pts.length-1];let i=pts.length-2;while(i>0&&dist(pts[i],e)<12)i--;const b=pts[i],a=Math.atan2(sy(e.y)-sy(b.y),e.x-b.x);c.beginPath();c.moveTo(sx(e.x)-Math.cos(a-.5)*11,sy(e.y)-Math.sin(a-.5)*11);c.lineTo(sx(e.x),sy(e.y));c.lineTo(sx(e.x)-Math.cos(a+.5)*11,sy(e.y)-Math.sin(a+.5)*11);c.stroke();c.restore()}
function ring(c,x,y,r,col,lw=2,dash){c.beginPath();c.ellipse(sx(x),sy(y),r,r/2,0,0,7);if(dash)c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=lw;c.stroke();c.setLineDash([])}
function bar(c,x,y,w,v,col){c.fillStyle='#fff';c.fillRect(x-w/2-.8,y-.8,w+1.6,4);c.fillStyle=col;c.fillRect(x-w/2,y,w*clamp(v,0,1),2.4);c.strokeStyle=INK;c.lineWidth=.7;c.strokeRect(x-w/2-.8,y-.8,w+1.6,4)}
let clock=0;
function world(c){if(!base){layers();onLayer(drawBase)}if(terrG!=g||terrV!=g.landV){terrG=g;terrV=g.landV;onLayer(drawTerr)}
 if(MK>1){c.fillStyle='#e9e4d6';c.fillRect(0,0,W,H)}for(const l of [base,terr[0]])c.drawImage(l,OX-LY.x,OY-LY.y,LY.w,LY.h);
 const seen=o=>MK==1||sx(o.x)>-80&&sx(o.x)<W+80&&sy(o.y)>-40&&sy(o.y)<H+120;
 for(const f of fx)if(f.k=='die'){c.save();c.globalAlpha=.55*(1-f.a);oval(c,sx(f.x),sy(f.y),5,2,'#8b8378',0);line(c,sx(f.x)-5,sy(f.y)+1,sx(f.x)+5,sy(f.y)-2,1.2);oval(c,sx(f.x)-6,sy(f.y),2.2,2,COL[f.side].main,.8);c.restore()}
 if(mode!='menu')for(const q of g.squads)if(!q.side&&q.units.length&&q.path.length&&!q.retreat)arrow(c,[{x:q.ax,y:q.ay},...q.path],COL[0].line,1.8,clock*14);
 const L=[];for(const o of SCEN)if(seen(o))L.push([o.y,()=>put(c,o.s,sx(o.x),sy(o.y),o.sc)]);
 for(const t of g.towers)if(seen(t))L.push([t.y,()=>{const x=sx(t.x),y=sy(t.y);if(t.built<1){put(c,ART.scaffold,x,y);bar(c,x,y-34,22,t.built,'#e2b23c')}else put(c,ART[t.side][t.kind],x,y,t.kind=='command'?.95:1);
   if(t.cap>0){const h=t.kind=='command'?82:t.kind=='keep'?58:56;c.beginPath();c.arc(x,y-h,8,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.moveTo(x,y-h);c.arc(x,y-h,8,-1.57,-1.57+6.283*t.cap);c.fillStyle=COL[1-t.side].main;c.fill();c.beginPath();c.arc(x,y-h,8,0,7);c.strokeStyle=INK;c.lineWidth=1.4;c.stroke()}}]);
 for(const t of g.tents)if(seen(t))L.push([t.y,()=>{const x=sx(t.x),y=sy(t.y);if(t.p<1){put(c,ART.scaffold,x,y,1.15);bar(c,x,y-38,24,t.p,'#e2b23c')}else{put(c,ART[t.side]['tent_'+t.type],x,y,.86);if(t.hp<158)bar(c,x,y-36,26,t.hp/160,'#6fb04a');else if(!t.side&&mode!='menu'){const q=g.squads.find(q=>q.tent==t);if(q&&q.filling)bar(c,x,y-36,24,q.fund/TYPES[q.type].price,'#f0b429')}}}]);
 for(const u of g.units)if(seen(u))L.push([u.y,()=>{const T=TYPES[u.type],a=u.atk>0?3:u.mov?1+((u.walk/9|0)%2):0,x=sx(u.x),y=sy(u.y)-(u.mov?Math.abs(Math.sin(u.walk/9*3.14))*1.6:0);put(c,ART[u.side][u.type][a],x,y,.86,u.face<0);if(u.hit>0){c.save();c.globalAlpha=.5;oval(c,x,y-8,5,7,'#fff',0);c.restore()}if(u.hp<T.hp)bar(c,x,y-(u.type=='cav'?28:23),11,u.hp/T.hp,u.side?'#d2494f':'#6fb04a')}]);
 L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
 for(const a of g.shots){const e=a.u,p=a.p,h0=(a.h||9),x=a.x+(e.x-a.x)*p,y=a.y+(e.y-a.y)*p,z=h0*(1-p)+8*p+Math.sin(p*3.14)*16,p2=Math.max(0,p-.12),x2=a.x+(e.x-a.x)*p2,y2=a.y+(e.y-a.y)*p2,z2=h0*(1-p2)+8*p2+Math.sin(p2*3.14)*16;line(c,sx(x2),sy(y2)-z2,sx(x),sy(y)-z,1.5)}
 for(const f of fx){const x=sx(f.x),y=sy(f.y);if(f.k=='hit'){c.save();c.globalAlpha=1-f.a;for(let i=0;i<4;i++){const a=i*1.57+.6;line(c,x+Math.cos(a)*2,y-9+Math.sin(a)*2,x+Math.cos(a)*6,y-9+Math.sin(a)*6,1.1)}c.restore()}
  if(f.k=='puff'){c.save();c.globalAlpha=1-f.a;for(let i=0;i<6;i++){const a=i*1.05,r=8+f.a*22;c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r*.5-3,5*(1-f.a*.5),0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#8b8378';c.lineWidth=1;c.stroke()}c.restore()}}
 for(const p of pulses){c.save();c.globalAlpha=1-p.a;ring(c,p.x,p.y,20+p.a*70,p.c,3);c.restore()}
 if(mode!='menu'){for(const f of FOREST)if(seen(f.o)){const a=g.woodAt(f,0),b=g.woodAt(f,1),s=b>a?1:0,v=Math.max(a,b);if(v>.05)earn(c,ART.wood,f.o.x,f.o.y+f.o.ry*.55,v,s)}for(const o of GOLD){const s=g.ownAt(o.x,o.y);if(s>=0&&seen(o))earn(c,ART.coin,o.x,o.y+24,.6,s)}}
 if(mode!='menu')for(const q of g.squads)if(q.units.length){const m=g.center(q),x=sx(m.x),y=sy(m.y)-(q.type=='cav'?40:34);if(!q.side){const i=slots().indexOf(q);c.beginPath();c.moveTo(x-8,y-7);c.lineTo(x+8,y-7);c.lineTo(x+8,y+3);c.lineTo(x,y+9);c.lineTo(x-8,y+3);c.closePath();c.fillStyle=q.retreat?'#f4c33f':COL[0].main;c.fill();c.strokeStyle='#fff';c.lineWidth=2.6;c.stroke();c.strokeStyle=INK;c.lineWidth=1.2;c.stroke();text(c,i+1,x,y,11.5,q.retreat?INK:'#fff')}}
}
// small tag on a forest or gold pile: what it pays its owner each second
function earn(c,icon,x,y,v,s){x=sx(x);y=sy(y);box(c,x-24,y-8.5,48,17,'#fffdf6',COL[s].line,1.3,false);put(c,icon,x-14,icon==ART.wood?y+6:y,.62);text(c,'+'+(v*(g.t>LEN-60?2:1)).toFixed(1),x+6,y+.8,13,COL[s].line)}
let slotMem=[null,null,null];
function slots(){for(let i=0;i<3;i++)if(slotMem[i]&&!g.squads.includes(slotMem[i]))slotMem[i]=null;for(const q of g.squads)if(!q.side&&!slotMem.includes(q)){const i=slotMem.indexOf(null);if(i>=0)slotMem[i]=q}return slotMem}
const CARDS=['tower','sword','archer','cav'],BW=68;
const cardR=i=>({x:W-insR-BW-8,y:HY+8+i*77,w:BW,h:70}),sqR=i=>({x:insL+8,y:HY+44+i*84,w:BW,h:74}),PB=()=>({x:W-insR-46,y:insT+5,w:36,h:34});
const hit=(r,p,m=3)=>p.x>r.x-m&&p.x<r.x+r.w+m&&p.y>r.y-m&&p.y<r.y+r.h+m;
let ptr=null,shake={},lastTap={},pop=null,tipT=0;
function hud(c){const A=g.side[0],B=g.side[1],mid=insL+(W-insL-insR)/2,ty=insT+22;
 // top: points, land share, time
 const res=(x,ic,v,inc,warn)=>{const full=v>=CAP-.5;box(c,x,insT+5,114,34);put(c,ic,x+17,ic==ART.wood?ty+10:ty,ic==ART.wood?1:1.05);text(c,Math.floor(v),x+32,ty+1,23,full&&warn?'#b4442f':INK,'left');text(c,full?'full':'+'+inc.toFixed(1),x+105,ty+1.5,14.5,full&&warn?'#b4442f':'#5d554b','right')};res(mid-342,ART.coin,A.pts,A.income,false);res(mid-222,ART.wood,A.wood,A.woodIn,true);
 const bw=270,bx=mid-102,tot=Math.max(.001,A.share+B.share),k=A.share/tot;box(c,bx,insT+7,bw,30);c.save();c.beginPath();c.rect(bx+3,insT+10,bw-6,24);c.clip();c.fillStyle=COL[0].light;c.fillRect(bx,insT+8,bw*k,28);c.fillStyle=COL[1].light;c.fillRect(bx+bw*k,insT+8,bw,28);line(c,bx+bw*k,insT+8,bx+bw*k,insT+36,2);c.restore();text(c,'You '+Math.round(A.share*100)+'%',bx+10,ty+1,16,INK,'left');text(c,Math.round(B.share*100)+'% '+rival,bx+bw-10,ty+1,16,INK,'right');
 const left=Math.max(0,LEN-g.t),rush=left<60;box(c,mid+174,insT+5,rush?108:66,34,rush?'#fbe39a':undefined);text(c,Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0'),mid+(rush?202:207),ty+1,22,left<20?'#b4442f':INK);if(rush)text(c,'×2 income',mid+252,ty+1,12.5);
 const pb=PB();box(c,pb.x,pb.y,pb.w,pb.h);line(c,pb.x+14,pb.y+10,pb.x+14,pb.y+24,3);line(c,pb.x+22,pb.y+10,pb.x+22,pb.y+24,3);
 // squads
 const sl=slots();for(let i=0;i<3;i++){const r=sqR(i),q=sl[i];if(!q){c.save();c.globalAlpha=MK>1?.92:.75;box(c,r.x,r.y,r.w,r.h,'#f6f1e4','#a49b8c',1.3,false);text(c,'No squad',r.x+r.w/2,r.y+29,14,'#6b6257');text(c,'build a tent',r.x+r.w/2,r.y+46,12.5,'#6b6257');c.restore();continue}
  const T=TYPES[q.type],n=q.units.length,act=ptr&&ptr.q==q;box(c,r.x,r.y,r.w,r.h,act?'#cfe4f8':q.retreat?'#fff0bf':'#fffdf6',act?COL[0].line:INK,act?2.4:1.6);
  put(c,ART[0][q.type][0],r.x+(q.type=='cav'?21:16),r.y+36,q.type=='cav'?1:1.25);
  c.beginPath();c.arc(r.x+r.w-14,r.y+15,8.5,0,7);c.fillStyle=COL[0].main;c.fill();c.strokeStyle=INK;c.lineWidth=1.2;c.stroke();text(c,i+1,r.x+r.w-14,r.y+15.5,13,'#fff');
  text(c,n+'/'+T.n,r.x+r.w-6,r.y+35.5,13.5,INK,'right');bar(c,r.x+r.w/2,r.y+46,r.w-16,n/T.n,q.paused?'#a49b8c':'#6fb04a');
  const st=!n?(q.tent?'back in '+Math.ceil(12-q.dead):'lost'):q.retreat?'retreating':q.fight?'fighting':!q.tent?'no tent':q.paused?'training off':n<T.n?(q.home?(q.short?'no coins':'training'):'away'):q.path.length?'marching':'ready';text(c,st,r.x+r.w/2,r.y+61,12.5,q.fight?'#a5343c':'#5d554b')}
 // cards
 CARDS.forEach((k,i)=>{const r=cardR(i),cost=k=='tower'?TOWER.cost:TYPES[k].cost,ok=A.wood>=cost,lim=k!='tower'&&!g.tentAllowed(0,k),act=ptr&&ptr.card==k,s=shake[k]>0?Math.sin(shake[k]*60)*3:0;box(c,r.x+s,r.y,r.w,r.h,act?'#cfe4f8':ok&&!lim?'#fffdf6':'#ece6d8',act?COL[0].line:INK,act?2.4:1.6);
  c.save();c.globalAlpha=ok&&!lim?1:.45;if(k=='tower')put(c,ART[0].tower,r.x+r.w/2+8+s,r.y+46,.86);else put(c,ART[0]['tent_'+k],r.x+r.w/2+5+s,r.y+42,.74);c.restore();
  put(c,ART.wood,r.x+10+s,r.y+20,.72);text(c,cost,r.x+17+s,r.y+14.5,14,ok?INK:'#8a4038','left');text(c,lim?'3 tents max':k=='tower'?'Tower':TYPES[k].name,r.x+r.w/2+s,r.y+(ok||lim?59:56),lim?12:14,ok||lim?INK:'#8a4038');if(!ok&&!lim)bar(c,r.x+r.w/2+s,r.y+64,r.w-18,A.wood/cost,'#7fae5a')});
 let y=HY+14;for(const t of toasts){c.font=F(17);const w=c.measureText(t.m).width+26;c.save();c.globalAlpha=clamp((2.6-t.a)*3,0,1);box(c,mid-w/2,y,w,27,t.bad?'#fbdcd8':'#fffdf6');text(c,t.m,mid,y+14.5,17);c.restore();y+=32}
 if(hint&&!ptr&&mode!='end'){const h=HINTS[hint.i];c.font=F(17);const w=c.measureText(h.m).width+30,hy=H-insB-36;box(c,mid-w/2,hy,w,29,'#fff3c4');text(c,h.m,mid,hy+15.5,17);const [a,b]=h.f();if(a&&b){const p=(clock*.55)%1,e=p<.15?0:p>.8?1:(p-.15)/.65,k=e*e*(3-2*e),X=a.x+(b.x-a.x)*k,Y=a.y+(b.y-a.y)*k;c.save();c.globalAlpha=p>.88?(1-p)*8:1;c.setLineDash([3,6]);line(c,a.x,a.y,X,Y,2.4,COL[0].line);c.setLineDash([]);hand(c,X,Y,h.tap&&Math.sin(clock*9)>0);c.restore()}}
}
function hand(c,x,y,dn){c.save();c.translate(x,y+(dn?0:3));c.beginPath();c.moveTo(-3,2);c.quadraticCurveTo(0,-3,3,2);c.lineTo(4,12);c.quadraticCurveTo(14,11,14,18);c.lineTo(12,29);c.lineTo(-2,29);c.quadraticCurveTo(-10,20,-9,15);c.lineTo(-3,18);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=1.7;c.stroke();c.restore()}
function drag(c){if(!ptr)return;const p=ptr;
 if(p.card&&p.moved){const at=p.at,ok=at&&g.side[0].wood>=(p.card=='tower'?TOWER.cost:TYPES[p.card].cost);if(at){const x=sx(at.x),y=sy(at.y);if(p.card=='tower'){c.save();c.beginPath();c.ellipse(x,y,TOWER.r,TOWER.r/2,0,0,7);c.fillStyle='rgba(90,165,230,.22)';c.fill();c.restore();ring(c,at.x,at.y,TOWER.r,COL[0].line,2,[7,5])}c.save();c.globalAlpha=.88;put(c,p.card=='tower'?ART[0].tower:ART[0]['tent_'+p.card],x,y,p.card=='tower'?1:.86);c.restore();
   let m=p.card=='tower'?'+'+(g.gain(at.x,at.y)/LANDN*100).toFixed(1)+'% land'+(g.woodGain(at)>.05?'  +'+g.woodGain(at).toFixed(1)+' wood':'')+(GOLD.some(o=>g.ownAt(o.x,o.y)<0&&dist(o,at)<TOWER.r-6)?'  +0.6 coins':''):TYPES[p.card].name+' tent';text(c,m,x,y-58,17,INK,'center','#fff')}
  else{const x=p.x,y=p.y-(p.touch?34:0);c.save();c.globalAlpha=.4;put(c,p.card=='tower'?ART[0].tower:ART[0]['tent_'+p.card],x,y);c.restore();text(c,p.overUI?'Release to cancel':'Only on your blue land',x,y-56,16,'#a5343c','center','#fff')}}
 if(p.q&&p.moved){const m=g.center(p.q),pts=p.route.length?[m,...p.route]:[m];const e=p.tgt||p.end;if(e&&!p.overUI){arrow(c,[...pts,e],COL[0].line,2.8,clock*20);if(p.tgt){ring(c,e.x,e.y,30,p.tgt.label=='Guard'?COL[0].line:COL[1].line,3);text(c,p.tgt.label,sx(e.x),sy(e.y)+24,18,INK,'center','#fff')}}else if(p.overUI)text(c,'Release to cancel',p.x,p.y-26,16,'#a5343c','center','#fff')}
}
function popup(c){if(!pop)return;const t=pop.t;if(t.side||t.kind!='tower'){pop=null;return}const x=clamp(sx(t.x),insL+140,W-insR-140),y=Math.max(insT+46,sy(t.y)-92);pop.r={x:x-60,y,w:120,h:44};const ok=g.side[0].wood>=KEEP.cost;ring(c,t.x,t.y,KEEP.r,COL[0].line,1.6,[5,5]);box(c,pop.r.x,y,120,44,ok?'#fbe39a':'#ece6d8');text(c,'Upgrade to keep',x,y+15,15);text(c,KEEP.cost+' wood',x,y+31,14,ok?'#3d7a35':'#8a4038')}
// ---- first-match hints
const mid2=r=>({x:r.x+r.w/2,y:r.y+r.h/2}),sp=o=>({x:sx(o.x),y:sy(o.y)});
const HINTS=[{k:'build',m:'Drag a tower next to the trees: they pay for your buildings',f:()=>[mid2(cardR(0)),sp({x:HOME+95,y:MH/2+(MK>1?100:92)})]},
 {k:'order',get m(){return MK>1?'Drag from your squad to send it somewhere':'Drag from your squad to the rival tower on the right'},f:()=>{const q=slots().find(q=>q&&q.units.length);if(MK>1){const a=q&&sp(g.center(q));return a?[a,{x:a.x+130,y:a.y-40}]:[]}const t=g.towers.filter(t=>t.side==1).sort((a,b)=>a.x-b.x)[0];return q&&t?[sp(g.center(q)),sp(t)]:[]}},
 {k:'retreat',m:'Losing a fight? Double-tap the squad button to retreat',tap:1,when:()=>g.squads.some(q=>!q.side&&q.fight&&q.units.length<TYPES[q.type].n*.7),f:()=>{const i=slots().findIndex(q=>q&&q.fight);return i<0?[]:[mid2(sqR(i)),mid2(sqR(i))]}},
 {k:'upgrade',m:'Tap a tower to upgrade it to a keep that shoots',tap:1,when:()=>g.side[0].wood>=100&&g.towers.some(t=>!t.side&&t.kind=='tower'&&t.built>=1),f:()=>{const t=g.towers.find(t=>!t.side&&t.kind=='tower'&&t.built>=1);return t?[sp(t),sp(t)]:[]}},
 {k:'tent',m:'Build more tents: each one trains soldiers with your coins',when:()=>g.side[0].wood>=60&&g.t>12&&g.squadsOf(0).length<2,f:()=>[mid2(cardR(1)),sp({x:HOME+40,y:MH/2-75})]},
 {k:'pan',m:'Swipe on empty ground to look around',f:()=>[{x:W*.66,y:H*.6},{x:W*.42,y:H*.6}]}];
let hint=null,hintLeft=[];
function hintDone(k){hintLeft=hintLeft.filter(i=>HINTS[i].k!=k);if(hint&&HINTS[hint.i].k==k)hint=null;if(k=='pan'){store.set('pan','1');return}if(hintLeft.length<4)store.set('hints4','1')}
function hintStep(dt){if(hint){hint.a+=dt;if(HINTS[hint.i].when&&(hint.a>9||!HINTS[hint.i].when())){hintLeft=hintLeft.filter(i=>i!=hint.i);hint=null}return}const i=hintLeft.find(i=>HINTS[i].when?HINTS[i].when():true);if(i!=null&&g.t>1.2+(hintLeft.length<5?2:0)&&(i==hintLeft[0]||HINTS[i].when))hint={i,a:0}}
// ---- input
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
function overUI(p){if(MK>1){const m=insL+(W-insL-insR)/2;return[0,1,2].some(i=>hit(sqR(i),p))||[0,1,2,3].some(i=>hit(cardR(i),p))||hit(PB(),p)||hit({x:m-342,y:insT+5,w:626,h:34},p)}
 return p.x<insL+BW+10||p.x>W-insR-BW-10||p.y<insT+42}
cv.addEventListener('pointerdown',e=>{if(mode!='play'||ptr)return;e.preventDefault();const p=pos(e);try{cv.setPointerCapture(e.pointerId)}catch{}
 const b={id:e.pointerId,x0:p.x,y0:p.y,x:p.x,y:p.y,moved:false,touch:e.pointerType!='mouse',route:[]};cam.vx=cam.vy=0;
 if(pop&&pop.r&&hit(pop.r,p)){if(!g.upgrade(0,pop.t)){toast('Need '+KEEP.cost+' wood',true);snd('no')}else pop=null;return}pop=null;
 if(hit(PB(),p,6)){setMode('pause');return}
 for(let i=0;i<4;i++)if(hit(cardR(i),p)){b.card=CARDS[i];ptr=b;return}
 const sl=slots();for(let i=0;i<3;i++)if(hit(sqR(i),p)&&sl[i]){b.q=sl[i];b.btn=true;ptr=b;return}
 let best=null,d=30;for(const q of sl)if(q)for(const u of q.units){const k=Math.hypot(sx(u.x)-p.x,sy(u.y)-10-p.y);if(k<d){d=k;best=q}}
 const tw=g.towers.find(t=>!t.side&&t.built>=1&&Math.abs(sx(t.x)-p.x)<20&&p.y<sy(t.y)+8&&p.y>sy(t.y)-46);b.tw=tw;if(best)b.q=best;
 // big map: a swipe that starts on nothing you command moves the camera
 b.pan=MK>1&&!best&&!overUI(p);b.t=e.timeStamp;if(best||tw||b.pan)ptr=b});
cv.addEventListener('pointermove',e=>{const p=ptr;if(!p||e.pointerId!=p.id)return;const m=pos(e),dx=m.x-p.x,dy=m.y-p.y;p.x=m.x;p.y=m.y;if(!p.moved&&Math.hypot(m.x-p.x0,m.y-p.y0)>9){p.moved=true;if(p.card){const cost=p.card=='tower'?TOWER.cost:TYPES[p.card].cost,lim=p.card!='tower'&&!g.tentAllowed(0,p.card);if(lim||g.side[0].wood<cost){shake[p.card]=.35;toast(lim?'You already have three tents':'Need '+cost+' wood',true);snd('no');ptr=null;return}}}
 if(p.pan){const d=Math.max(1,e.timeStamp-p.t)/1000;p.t=e.timeStamp;cam.x-=dx;cam.y-=dy;cam.vx+=(dx/d-cam.vx)*.4;cam.vy+=(dy/d-cam.vy)*.4;applyCam();return}
 if(!p.moved)return;p.overUI=overUI(m);
 if(p.card){const x=gx(m.x),y=gy(m.y-(p.touch?34:0));p.at=p.overUI?null:g.snap(0,x,y)}
 else if(p.q){const w={x:gx(m.x),y:gy(m.y)};p.tgt=g.target(0,w,p.q.type);p.end=nearestWalk(w);if(!p.btn&&!p.overUI){const l=p.route[p.route.length-1]||g.center(p.q);if(dist(l,w)>26)p.route.push(w)}}});
function up(e,cancel){const p=ptr;if(!p||e.pointerId!=p.id)return;ptr=null;if(p.pan){if(cancel||!p.moved||e.timeStamp-p.t>70)cam.vx=cam.vy=0;cam.vx=clamp(cam.vx,-900,900);cam.vy=clamp(cam.vy,-700,700)}if(cancel||mode!='play')return;if(p.pan&&p.moved){hintDone('pan');return}
 if(p.card){if(!p.moved)toast('Drag it onto your land');else if(p.at){if(!g.build(0,p.card,p.at.x,p.at.y))snd('no')}else if(!p.overUI){toast('Build on your own blue land',true);snd('no')}return}
 if(p.q&&p.moved){if(p.overUI||!p.q.units.length)return;const r=p.route.slice();const c0=g.center(p.q);while(r.length&&dist(r[0],c0)<START)r.shift();if(p.tgt)while(r.length&&dist(r[r.length-1],p.tgt)<55)r.pop();else if(r.length&&dist(r[r.length-1],p.end)<30)r.pop();if(!p.tgt)r.push(p.end);g.order(p.q,r,p.tgt);return}
 if(p.btn){const n=performance.now(),q=p.q;if(n-(lastTap[q.id]||0)<330){q.paused=lastTap['p'+q.id];lastTap[q.id]=0;if(g.retreat(q))toast(TYPES[q.type].name+' are heading home')}else{lastTap['p'+q.id]=q.paused;lastTap[q.id]=n;g.pause(q)}return}
 if(p.tw&&!p.moved){if(p.tw.kind=='tower')pop={t:p.tw};else toast(p.tw.kind=='keep'?'Already a keep':'Command tower: protect it')}}
cv.addEventListener('pointerup',e=>up(e));cv.addEventListener('pointercancel',e=>up(e,true));addEventListener('contextmenu',e=>e.preventDefault());
// ---- modes
const NAMES=['Moss','Fenn','Bramble','Tilly','Oskar','Pip','Juno','Rook','Hazel','Wick'];let rival='Rival';
function setMode(m){mode=m;for(const [i,k] of [['menu','menu'],['vs','vs'],['pause','pause'],['end','end']])$(i).classList.toggle('hide',m!=k);$('help').classList.add('hide');ptr=null}
function showDiff(){for(const b of document.querySelectorAll('#diffs button'))b.setAttribute('aria-checked',b.dataset.d==diff);$('diffText').textContent=DIFF[diff].text}
function demo(){useMap(map);g=new Game('normal',true);g.bots=[new Bot(g,0,'normal'),new Bot(g,1,'normal')];for(const b of g.bots)b.d={...b.d,firstAttack:8,think:1.5};fx=[];pulses=[];toasts=[]}
function start(){if(window.BUILD?.go())return;rival=pick(NAMES);$('vsTop').textContent='Finding a rival…';$('vsName').textContent='';setMode('vs');useMap(map);
 g=new Game(diff);g.bots=[new Bot(g,1,diff)];fx=[];pulses=[];toasts=[];pop=null;slotMem=[null,null,null];hint=null;hintLeft=store.get('hints4','0')=='1'?[]:[0,1,2,3,4];if(MK>1&&store.get('pan','0')!='1')hintLeft.unshift(5);
 setTimeout(()=>{if(mode!='vs')return;$('vsTop').textContent='You are playing';$('vsName').textContent=rival+' ('+diff+' bot)'},700);setTimeout(()=>{if(mode=='vs')setMode('play')},1900)}
function apm(s){const a=g.side[s].acts;let pk=0;for(const t of a)pk=Math.max(pk,a.filter(x=>x>=t&&x<t+60).length);return[g.t<1?0:Math.round(a.length/(g.t/60)),pk]}
function finish(){const w=g.over.win,o=g.over.why;setMode('end');resultAt=performance.now();snd(w?'lose':'win');$('endTitle').textContent=w<0?'A draw':w?'You lost':'You won!';$('endTitle').style.color=w?w<0?'':'#a5343c':'#2f6fbd';$('endSub').textContent=o=='command'?(w?rival+' took your command tower':'You took '+rival+'’s command tower'):'Time is up. Most land wins.';
 const a=apm(0);$('stats').innerHTML=`<span><b>${Math.round(g.side[0].share*100)}% to ${Math.round(g.side[1].share*100)}%</b>land</span><span><b>${g.side[0].acts.length}</b>actions</span><span><b>${a[0]}</b>actions a minute</span><span><b>${a[1]}</b>busiest minute</span>`;
 const k=$('chart'),r=k.getBoundingClientRect(),w2=k.clientWidth,h=k.clientHeight;k.width=w2*DPR;k.height=h*DPR;const c=k.getContext('2d');c.scale(DPR,DPR);const H2=[...g.hist,[g.side[0].share,g.side[1].share]],n=H2.length-1||1,mx=Math.max(.3,...H2.flat())*1.1,X=i=>4+i/n*(w2-70),Y=v=>h-4-v/mx*(h-12);c.lineJoin='round';line(c,2,h-3,w2-62,h-3,1.2);
 for(const s of [0,1]){c.beginPath();H2.forEach((v,i)=>c[i?'lineTo':'moveTo'](X(i),Y(v[s])));c.strokeStyle=COL[s].line;c.lineWidth=2.6;c.stroke()}let y0=Y(H2[n][0]),y1=Y(H2[n][1]);if(Math.abs(y0-y1)<16){const m=(y0+y1)/2,d=y0<=y1?-8:8;y0=m+d;y1=m-d}text(c,'You',w2-60,clamp(y0,9,h-9),16,COL[0].line,'left');text(c,rival,w2-60,clamp(y1,9,h-9),16,COL[1].line,'left')}
$('play').onclick=start;$('again').onclick=start;$('home').onclick=()=>{if(window.BUILD?.go())return;demo();setMode('menu')};$('quit').onclick=()=>{demo();setMode('menu')};$('resume').onclick=()=>setMode('play');
$('how').onclick=()=>$('help').classList.remove('hide');$('helpClose').onclick=()=>$('help').classList.add('hide');
const sl2=()=>$('sound').textContent='Sound: '+(muted?'off':'on');$('sound').onclick=()=>{muted=!muted;store.set('mute',muted?'1':'0');sl2()};sl2();
for(const b of document.querySelectorAll('#diffs button'))b.onclick=()=>{diff=b.dataset.d;store.set('diff',diff);showDiff()};showDiff();
function showMap(){for(const b of document.querySelectorAll('#maps button'))b.setAttribute('aria-checked',b.dataset.m==map)}
for(const b of document.querySelectorAll('#maps button'))b.onclick=()=>{if(map!=b.dataset.m){map=b.dataset.m;store.set('map',map);demo()}showMap()};showMap();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='play')setMode('pause')});
// ---- loop
let last=0,acc=0;const DT=1/30;
function tick(dt){acc=Math.min(acc+dt,.2);while(acc>=DT){acc-=DT;if(mode=='play'||mode=='menu'){g.step(DT);events();if(g.over){if(mode=='play'){finish();break}demo()}}}}
function render(dt){clock+=dt;camStep(dt);for(const f of fx)f.a+=dt/f.d;fx=fx.filter(f=>f.a<1);for(const p of pulses)p.a+=dt/1.1;pulses=pulses.filter(p=>p.a<1);for(const t of toasts)t.a+=dt;toasts=toasts.filter(t=>t.a<2.6);for(const k in shake)shake[k]-=dt;
 cx.setTransform(S*DPR,0,0,S*DPR,0,0);cx.lineJoin=cx.lineCap='round';world(cx);if(mode!='menu'){hud(cx);if(mode=='play'){hintStep(dt);popup(cx);drag(cx)}}else{cx.fillStyle='rgba(252,250,244,.35)';cx.fillRect(0,0,W,H)}}
function frame(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;if(!W||!cv.width)resize();if(cv.width){tick(dt);render(dt)}requestAnimationFrame(frame)}
resize();demo();document.fonts?.load("16px Jost").catch(()=>{});requestAnimationFrame(frame);
