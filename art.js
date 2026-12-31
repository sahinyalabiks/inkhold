'use strict';
// All art is drawn in code: wobbly ink outlines on paper.
const INK='#2b2622';
const COL=[{main:'#3f82cf',dark:'#275a9c',light:'#8fc0ee',land:'#cbe3f7',line:'#2f6fbd'},{main:'#d2494f',dark:'#97303a',light:'#ee9a98',land:'#f6cdcd',line:'#b23b46'}];
let _s=7; const rnd=()=>{_s=(_s*16807)%2147483647;return _s/2147483647}, seed=n=>{_s=n*7919%2147483646+1}, jit=a=>(rnd()-.5)*2*a;
const RES=4;
function sprite(w,h,ax,ay,draw){const k=document.createElement('canvas');k.width=w*RES;k.height=h*RES;const c=k.getContext('2d');c.scale(RES,RES);c.translate(ax,ay);c.lineJoin=c.lineCap='round';draw(c);return{k,w,h,ax,ay}}
function put(c,s,x,y,sc=1,flip=false,a=1){c.save();c.translate(x,y);c.scale(flip?-sc:sc,sc);if(a<1)c.globalAlpha*=a;c.drawImage(s.k,-s.ax,-s.ay,s.w,s.h);c.restore()}
function poly(c,p,fill,lw=1.1,close=true,j=.28){c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0]+jit(j),q[1]+jit(j)));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.stroke()}}
function oval(c,x,y,rx,ry,fill,lw=1){c.beginPath();c.ellipse(x,y,rx,ry,jit(.1),0,7);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.stroke()}}
function line(c,x1,y1,x2,y2,lw=1,col=INK){c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2+jit(.5),(y1+y2)/2+jit(.5),x2,y2);c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
function flag(c,x,y,h,col,w=9){line(c,x,y,x,y-h,1);poly(c,[[x,y-h],[x+w*.6,y-h+1],[x+w,y-h+3.4],[x+w*.5,y-h+5],[x,y-h+6]],col,.9)}
function shadow(c,w,l){c.save();c.fillStyle='rgba(60,50,40,.2)';c.beginPath();c.moveTo(-w,0);c.lineTo(w,-1);c.lineTo(w+l,l*.32);c.lineTo(w+l-5,l*.32+4);c.closePath();c.fill();c.restore()}
const ART={};
function buildArt(){
 for(const s of [0,1]){const C=COL[s],A=ART[s]={};seed(11+s);
  A.tower=sprite(56,60,20,50,c=>{shadow(c,7,17);
   poly(c,[[-8.5,0],[-6.5,-20],[6.5,-20],[8.5,0],[0,2.5]],'#f7e9e0',1.3);poly(c,[[2.5,1.6],[2,-20],[6.5,-20],[8.5,0]],'#dcc4bb',0);
   poly(c,[[-2.6,1.6],[-2.6,-6],[0,-8.4],[2.6,-6],[2.6,1.6]],'#5f4a42',.9);line(c,-5.5,-12,-3.5,-12,.7);line(c,3.5,-10,5.5,-10,.7);oval(c,0,-14,1.2,1.8,INK,0);
   poly(c,[[-9,-19.5],[-9,-23],[9,-23],[9,-19.5]],'#efdcd2',1.1);
   c.beginPath();c.moveTo(-12,-22.5);c.quadraticCurveTo(-4,-26,-1,-37);c.lineTo(1,-37);c.quadraticCurveTo(4,-26,12,-22.5);c.quadraticCurveTo(0,-19.5,-12,-22.5);c.fillStyle=C.main;c.fill();c.strokeStyle=INK;c.lineWidth=1.3;c.stroke();
   c.save();c.clip();poly(c,[[2,-38],[2,-20],[14,-20],[14,-26]],C.dark,0);c.restore();line(c,-6,-24.4,-2,-30,.8,C.light);flag(c,0,-37,10,C.main)});
  const keep=(c,k)=>{shadow(c,11*k,24);const w=12*k,h=27*k;
   poly(c,[[-w-1,0],[-w,-h],[w,-h],[w+1,0],[0,4]],'#efe8dc',1.4);poly(c,[[w*.3,3],[w*.3,-h],[w,-h],[w+1,0]],'#cfc4b4',0);
   for(let i=0;i<9;i++){const x=jit(w*.8),y=-3-rnd()*(h-8);line(c,x,y,x+3,y,.7,'#8d8274')}
   const b=[];for(let i=0;i<7;i++){const x=-w-2+(2*w+4)*i/7,x2=-w-2+(2*w+4)*(i+1)/7,y=-h-(i%2?2:6.5);b.push([x,y],[x2,y])}
   poly(c,[[-w-2,-h+2],...b,[w+2,-h+2]],'#f7f1e6',1.3);
   poly(c,[[-3.6,2.6],[-3.6,-8],[0,-11],[3.6,-8],[3.6,2.6]],'#5f4a42',1);
   poly(c,[[-4,-h+3],[4,-h+3],[4,-h+12],[0,-h+15],[-4,-h+12]],C.main,1);oval(c,0,-h+7.5,1.8,1.8,'#fff',.6)};
  A.keep=sprite(76,72,28,60,c=>{keep(c,1);flag(c,-10,-32,13,C.main);flag(c,10,-32,13,C.main)});
  A.command=sprite(100,96,38,80,c=>{poly(c,[[-7,-32],[-6,-50],[6,-50],[7,-32]],'#f3ebdf',1.3);
   c.beginPath();c.moveTo(-11,-49);c.quadraticCurveTo(-3,-54,0,-66);c.quadraticCurveTo(3,-54,11,-49);c.quadraticCurveTo(0,-46,-11,-49);c.fillStyle=C.main;c.fill();c.strokeStyle=INK;c.lineWidth=1.3;c.stroke();oval(c,0,-41,1.6,2.2,INK,0);flag(c,0,-65,12,'#f4c33f',11);
   keep(c,1.3);flag(c,-15,-41,12,C.main);flag(c,15,-41,12,C.main)});
  for(const t of ['sword','archer','cav'])A['tent_'+t]=sprite(76,60,30,46,c=>{shadow(c,19,14);
   poly(c,[[-20,-1],[-19,-12],[19,-12],[21,-1],[2,5]],'#fbf3e4',1.3);poly(c,[[2,5],[2,-12],[19,-12],[21,-1]],'#e6d9c6',0);
   poly(c,[[-6,3],[-3,-11],[4,-11],[7,3.4]],'#6a5048',1);poly(c,[[-6,3],[-3,-11],[-7,-11],[-11,1.6]],C.light,1);poly(c,[[7,3.4],[4,-11],[8,-11],[12,2]],C.light,1);
   const P=new Path2D('M-24 -10Q-14 -15 -10 -28Q0 -21 10 -29Q14 -16 24 -10Q0 -6 -24 -10Z');c.fillStyle='#fffaf0';c.fill(P);c.save();c.clip(P);
   for(let i=-2;i<3;i++)poly(c,[[i*10-2,-5],[i*5-1,-30],[i*5+1.5,-30],[i*10+3,-5]],C.main,0);poly(c,[[6,-32],[2,-4],[30,-4]],'rgba(70,40,40,.13)',0);c.restore();c.strokeStyle=INK;c.lineWidth=1.4;c.stroke(P);
   for(let i=-22;i<22;i+=5.5)poly(c,[[i,-10+Math.abs(i)*-.02+1.6],[i+5,-8.6],[i+2.6,-4.6]],i%11?C.main:'#fff7ea',.8);
   flag(c,-10,-28,9,C.main);flag(c,10,-29,9,C.main);
   line(c,26,3,26,-20,1.2);poly(c,[[20.5,-19],[31.5,-19],[31.5,-7],[26,-4],[20.5,-7]],C.main,1);
   if(t=='sword'){line(c,26,-16.5,26,-8,1.4,'#fff');line(c,23.6,-10,28.4,-10,1.2,'#fff')}
   if(t=='archer'){c.beginPath();c.arc(24.6,-12.6,4,-1.3,1.3);c.strokeStyle='#fff';c.lineWidth=1.2;c.stroke();line(c,23,-12.6,30,-12.6,1,'#fff')}
   if(t=='cav'){c.beginPath();c.arc(26,-12.6,3.4,2.4,7);c.strokeStyle='#fff';c.lineWidth=1.7;c.stroke()}});
  const man=(c,t,f)=>{const o=f==1?1.6:f==2?-1.6:0;
   line(c,-1.6,-5,-1.8-o,0,1.7);line(c,1.6,-5,1.8+o,0,1.7);
   poly(c,[[-3.4,-4.4],[-3,-10],[3,-10],[3.4,-4.4]],C.main,1.1,true,.15);line(c,-3.2,-6.6,3.2,-6.6,.8,C.dark);
   if(t=='archer')poly(c,[[-4.6,-5],[-3.6,-11],[-1.6,-11.4],[-2.6,-5]],'#8a5a3a',.8)};
  const head=(c,t)=>{oval(c,0,-13,3.7,3.5,'#fbe3cf',1.1);oval(c,1,-13,.55,.75,INK,0);oval(c,2.9,-13,.5,.7,INK,0);
   if(t=='sword'){poly(c,[[-5,-14.4],[5.2,-14.4],[3.4,-18],[-3.2,-18.2]],C.main,1.1);line(c,-5,-14.4,5.2,-14.4,1.3)}
   if(t=='archer'){c.beginPath();c.moveTo(-4.4,-11);c.quadraticCurveTo(-5.4,-18,0,-18.8);c.quadraticCurveTo(4,-18.6,4.2,-15);c.quadraticCurveTo(-1,-16.6,-2.6,-10.6);c.closePath();c.fillStyle=C.main;c.fill();c.strokeStyle=INK;c.lineWidth=1.1;c.stroke()}
   if(t=='cav'){poly(c,[[-4,-13.6],[-3.6,-17],[0,-18.6],[3.8,-17],[4.2,-14.2]],'#d8dbe0',1.1);poly(c,[[-1,-18],[-5,-22],[-1.6,-22.4],[1,-18.6]],C.main,.9)}};
  const sword=(c,at)=>{c.save();c.translate(4,-8);c.rotate(at?1.15:.1);poly(c,[[-.8,0],[-.8,-10],[.2,-12],[1,-10],[1,0]],'#eef1f4',.9,true,.1);line(c,-2,-.4,2.4,-.4,1.3);c.restore()};
  for(const t of ['sword','archer','cav'])A[t]=[0,1,2,3].map(f=>sprite(46,38,20,33,c=>{seed(40+s);const at=f==3;c.fillStyle='rgba(60,50,40,.2)';c.beginPath();c.ellipse(1,0,t=='cav'?10:5.5,t=='cav'?3.2:2,0,0,7);c.fill();
   if(t=='cav'){const o=f==1?2:f==2?-2:0;for(const x of [-6.5,-4,4,6.5])line(c,x,-5,x+(x%4?o:-o),0,1.7);
    line(c,-8,-9,-12,-4,2,'#4a3428');poly(c,[[-9,-5],[-9,-11],[3,-11.5],[7.6,-18],[13,-15.6],[12.6,-13.4],[9.4,-13],[8.4,-5.4],[0,-4]],'#a9744c',1.2);line(c,3.6,-12,7.4,-18,1.8,'#4a3428');oval(c,10,-15.6,.5,.6,INK,0);
    poly(c,[[-5,-12],[2.6,-12],[2,-6.6],[-4.6,-6.6]],C.main,1);
    c.save();c.translate(-1,-7.4);poly(c,[[-3,-3],[-2.7,-9.6],[2.7,-9.6],[3,-3]],C.main,1.1,true,.15);head(c,t);if(at)line(c,1,-7,17,-5,1.4);else line(c,3,-3,10,-19,1.4);c.restore();return}
   man(c,t,f);
   if(t=='sword'){sword(c,at);head(c,t);oval(c,-2.6,-7,3.3,3.6,'#f7f2e6',1.1);oval(c,-2.6,-7,1.3,1.4,C.main,.6)}
   else{head(c,t);c.beginPath();c.arc(3.4,-8,5.6,-1.25,1.25);c.strokeStyle='#7a4a2c';c.lineWidth=1.5;c.stroke();line(c,5.1,-13.3,at?1:5.1,-8,.6);line(c,at?1:5.1,-8,5.1,-2.7,.6)}}));
 }
 seed(5);const pine=(c,h,g)=>{line(c,0,0,0,-4,2,'#6b4a35');for(let i=0;i<3;i++){const y=-3-i*h*.24,w=h*(.3-.07*i);poly(c,[[-w,y],[-w*.45,y-1],[-w*.6,y-2],[0,y-h*.42],[w*.6,y-2],[w*.45,y-1],[w,y],[w*.3,y+1.2],[-w*.3,y+1.2]],i%2?g[1]:g[0],1.1,true,.5)}line(c,-h*.08,-h*.2,-h*.16,-h*.12,.7);line(c,h*.05,-h*.45,h*.1,-h*.36,.7)};
 const round=(c,h,g)=>{line(c,0,0,0,-h*.4,2.2,'#6b4a35');line(c,0,-h*.25,3,-h*.42,1.2,'#6b4a35');const r=h*.3;const P=new Path2D();for(let i=0;i<9;i++){const a=i/9*6.283,b=(i+1)/9*6.283,m=(a+b)/2,X=t=>Math.cos(t)*r,Y=t=>-h*.62+Math.sin(t)*r*1.05;if(!i)P.moveTo(X(a),Y(a));P.quadraticCurveTo(Math.cos(m)*r*1.42,-h*.62+Math.sin(m)*r*1.46,X(b),Y(b))}P.closePath();c.fillStyle=g[0];c.fill(P);c.save();c.clip(P);oval(c,-r*.3,-h*.74,r*.85,r*.75,g[1],0);c.restore();c.strokeStyle=INK;c.lineWidth=1.2;c.stroke(P);for(let i=0;i<4;i++){const x=jit(r*.6),y=-h*.6+jit(r*.6);c.beginPath();c.arc(x,y,2,.3,2.4);c.lineWidth=.7;c.stroke()}};
 const T=[['#5d9e56','#86bf6c'],['#79b355','#a3cf72'],['#e2a63d','#f3c866'],['#e58f45','#f4b46a'],['#e79bb0','#f8c6d0']];
 ART.trees={green:[],fall:[],pink:[]};
 for(let i=0;i<4;i++){const h=24+rnd()*9;ART.trees.green.push(sprite(34,44,17,40,c=>i<3?pine(c,h,T[i%2]):round(c,h,T[1])));ART.trees.fall.push(sprite(34,44,17,40,c=>round(c,h,T[2+i%2])));ART.trees.pink.push(sprite(34,44,17,40,c=>round(c,h,T[4])))}
 seed(23);ART.mountain=sprite(150,110,72,84,c=>{const mt=(x,y,w,h)=>{poly(c,[[x-w,y],[x-w*.55,y-h*.42],[x-w*.4,y-h*.45],[x,y-h],[x+w*.3,y-h*.6],[x+w*.45,y-h*.55],[x+w,y],[x+w*.3,y+7],[x-w*.4,y+6]],'#dfcfb9',1.5,true,.9);
   poly(c,[[x,y-h],[x+w*.3,y-h*.6],[x+w*.45,y-h*.55],[x+w,y],[x+w*.3,y+7],[x+w*.12,y-h*.3]],'#a68f78',0);poly(c,[[x-w*.4,y-h*.45],[x-w*.1,y-h*.35],[x-w*.3,y+4],[x-w*.6,y]],'#c9b59c',0);
   poly(c,[[x,y-h],[x+w*.2,y-h*.73],[x+w*.08,y-h*.76],[x,y-h*.66],[x-w*.09,y-h*.77],[x-w*.2,y-h*.71]],'#fff',1);line(c,x+2,y-h*.62,x+w*.14,y-h*.25,.8);line(c,x-w*.3,y-h*.3,x-w*.4,y-h*.08,.8);line(c,x+w*.5,y-h*.3,x+w*.62,y-h*.1,.8)};
  c.fillStyle='rgba(110,95,75,.18)';c.beginPath();c.ellipse(4,4,66,20,0,0,7);c.fill();mt(-26,-3,34,46);mt(24,0,38,66);mt(-4,12,28,30);oval(c,-44,10,4,2.6,'#cdbba4',1);oval(c,48,11,3.4,2.2,'#cdbba4',1)});
 seed(9);ART.gold=sprite(56,40,28,28,c=>{for(const [x,y,r]of[[-13,-2,5],[13,-1,5],[-5,-7,6],[6,-8,6],[0,-13,5],[-8,2,5],[3,1,6.4],[12,4,4]])poly(c,[[x-r,y],[x-r*.7,y-r*.8],[x,y-r*1.05],[x+r*.8,y-r*.7],[x+r,y+.4],[x+r*.4,y+r*.6],[x-r*.6,y+r*.6]],rnd()<.5?'#f6c02f':'#ffd85c',1.1);for(const [x,y]of[[-20,-14],[17,-15],[22,-5]]){line(c,x-2.4,y,x+2.4,y,1,'#eba91d');line(c,x,y-3,x,y+3,1,'#eba91d')}});
 seed(3);ART.scaffold=sprite(50,46,22,38,c=>{poly(c,[[-13,0],[0,-5],[13,0],[0,6]],'#e9d6b3',1);for(const x of [-12,12]){line(c,x,1,x*.9,-24,1.8,'#93683f')}line(c,0,5,0,-22,1.8,'#93683f');for(const y of [-7,-15,-22]){line(c,-13,y,0,y+4,1.4,'#b98a58');line(c,0,y+4,13,y,1.4,'#b98a58')}line(c,-12,-7,0,-12,1,'#93683f');line(c,12,-15,0,-4,1,'#93683f')});
 seed(14);ART.wood=sprite(20,24,10,21,c=>{line(c,0,0,0,-4,2.4,'#6b4a35');for(let i=0;i<3;i++){const y=-3-i*4.6,w=7.4-i*1.7;poly(c,[[-w,y],[0,y-8],[w,y],[0,y+1.4]],i%2?'#86bf6c':'#5d9e56',1.2,true,.2)}});
 seed(8);ART.coin=sprite(20,20,10,10,c=>{oval(c,0,2.4,6.4,4,'#e2a321',1.1);oval(c,0,0,6.4,4,'#ffd85c',1.1);oval(c,0,-2.4,6.4,4,'#ffe48a',1.1)});
}
buildArt();
