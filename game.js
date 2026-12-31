'use strict';
// Simulation. Ground plane: x right, y down, screen y = ground y / 2 (2:1 isometric, like the grid).
const CS=10;
const TYPES={
 sword:{name:'Swords',cost:60,n:10,hp:40,dmg:6,cd:.8,range:17,speed:46,aggro:75,price:8,time:1.6,beats:'cav'},
 archer:{name:'Archers',cost:70,n:6,hp:28,dmg:10,cd:1.15,range:112,speed:44,aggro:125,price:13,time:2.6,beats:'sword'},
 cav:{name:'Cavalry',cost:90,n:5,hp:62,dmg:11,cd:.9,range:20,speed:82,aggro:85,price:18,time:3.6,beats:'archer'}};
// Buildings cost wood, soldiers cost coins. Wood comes from trees your land touches, coins from land and gold.
const TOWER={cost:50,r:141,cap:5,build:4},KEEP={cost:100,r:183,cap:9},COMMAND={r:150,cap:14},WOOD0=1.5,CAP=150,LEN=240,GAP=46,START=45;
const DIFF={
 easy:{text:'Slow and careless. A relaxed first game.',think:7.5,quality:.1,maxTowers:4,squads:2,firstAttack:60,attack:.22,defend:.2,retreat:0,save:75,ups:false},
 normal:{text:'Expands steadily and defends most of the time.',think:2.6,quality:.6,maxTowers:10,squads:3,firstAttack:28,attack:.7,defend:.75,retreat:.25,save:0,ups:true},
 hard:{text:'Quick decisions, counters your squads, punishes gaps.',think:.9,quality:1,maxTowers:99,squads:3,firstAttack:14,attack:1,defend:1,retreat:.35,save:0,ups:true}};
// Two maps. Both are the same when turned 180 degrees, so neither side has an advantage.
const MAPS={
 small:{k:1,home:92,obst:[{k:'mountain',x:330,y:328,rx:66,ry:58},{k:'green',x:222,y:530,rx:46,ry:52},{k:'fall',x:438,y:126,rx:46,ry:52},{k:'pink',x:180,y:86,rx:32,ry:36},{k:'pink',x:480,y:570,rx:32,ry:36}],gold:[{x:318,y:120},{x:342,y:536}]},
 big:{k:2,home:220,obst:[{k:'mountain',x:660,y:656,rx:66,ry:58},{k:'mountain',x:430,y:300,rx:66,ry:58},{k:'mountain',x:890,y:1012,rx:66,ry:58},{k:'green',x:330,y:1010,rx:46,ry:52},{k:'fall',x:990,y:302,rx:46,ry:52},{k:'fall',x:700,y:230,rx:46,ry:52},{k:'green',x:620,y:1082,rx:46,ry:52},{k:'pink',x:270,y:170,rx:32,ry:36},{k:'pink',x:1050,y:1142,rx:32,ry:36},{k:'pink',x:530,y:560,rx:32,ry:36},{k:'pink',x:790,y:752,rx:32,ry:36},{k:'green',x:400,y:800,rx:46,ry:52},{k:'fall',x:920,y:512,rx:46,ry:52}],gold:[{x:400,y:560},{x:920,y:752},{x:640,y:420},{x:680,y:892},{x:240,y:330},{x:1080,y:982}]}};
let MW,MH,NX,NY,MK,HOME,POLY,OBST,GOLD,LANDOK,WALK,LANDN,LAND1=0,FOREST=[];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.random()*a.length|0];
const inPoly=(x,y)=>{let r=false;for(let i=0,j=7;i<8;j=i++){const [a,b]=POLY[i],[c,d]=POLY[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const inObst=(x,y,m=0)=>OBST.find(o=>((x-o.x)/(o.rx+m))**2+((y-o.y)/(o.ry+m))**2<1);
const cell=(x,y)=>clamp(y/CS|0,0,NY-1)*NX+clamp(x/CS|0,0,NX-1);
function setMap(name){const m=MAPS[name];MK=m.k;MW=660*MK;MH=656*MK;NX=NY=66*MK;HOME=m.home;OBST=m.obst;GOLD=m.gold;POLY=[[110,0],[550,0],[660,110],[660,546],[550,656],[110,656],[0,546],[0,110]].map(p=>[p[0]*MK,p[1]*MK]);
 LANDOK=new Uint8Array(NX*NY);WALK=new Uint8Array(NX*NY);LANDN=0;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=i*CS+5,y=j*CS+5,p=inPoly(x,y);LANDOK[j*NX+i]=p&&!inObst(x,y);WALK[j*NX+i]=p&&!inObst(x,y,8);LANDN+=LANDOK[j*NX+i]}
 if(MK==1)LAND1=LANDN;
 // each forest is worked from its edge: the more of the edge you own, the more wood you get
 FOREST=OBST.filter(o=>o.k!='mountain').map(o=>{const ring=[];for(let i=0;i<20;i++){const a=i*.31416,x=o.x+Math.cos(a)*(o.rx+14),y=o.y+Math.sin(a)*(o.ry+14);if(inPoly(x,y)&&LANDOK[cell(x,y)])ring.push({x,y,c:cell(x,y)})}return{o,ring,rate:o.rx>40?1.7:1.2}})}
setMap('small');
const walkable=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&WALK[cell(x,y)];
function nearestWalk(p){if(walkable(p.x,p.y))return p;let b=0,d=1e9;for(let k=0;k<NX*NY;k++)if(WALK[k]){const e=Math.hypot(k%NX*CS+5-p.x,(k/NX|0)*CS+5-p.y);if(e<d){d=e;b=k}}return{x:b%NX*CS+5,y:(b/NX|0)*CS+5}}
function clear(a,b){const d=dist(a,b),n=Math.ceil(d/5);for(let i=1;i<n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
function findPath(a,b){a=nearestWalk(a);b=nearestWalk(b);if(clear(a,b))return[b];
 const S=cell(a.x,a.y),E=cell(b.x,b.y),g=new Float32Array(NX*NY).fill(1e9),from=new Int32Array(NX*NY).fill(-1),open=[S],f=new Float32Array(NX*NY),done=new Uint8Array(NX*NY);g[S]=0;
 while(open.length){let m=0;for(let i=1;i<open.length;i++)if(f[open[i]]<f[open[m]])m=i;const k=open.splice(m,1)[0];if(k==E)break;if(done[k])continue;done[k]=1;const x=k%NX,y=k/NX|0;
  for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy;if((!dx&&!dy)||X<0||Y<0||X>=NX||Y>=NY)continue;const q=Y*NX+X;if(!WALK[q]||done[q])continue;const n=g[k]+Math.hypot(dx,dy);if(n<g[q]){g[q]=n;from[q]=k;f[q]=n+Math.hypot(X-E%NX,Y-(E/NX|0));open.push(q)}}}
 const pts=[b];for(let k=from[E];k>=0&&k!=S;k=from[k])pts.push({x:k%NX*CS+5,y:(k/NX|0)*CS+5});pts.reverse();
 const out=[];let cur=a;for(let i=0;i<pts.length;){let j=pts.length-1;while(j>i&&!clear(cur,pts[j]))j--;out.push(pts[j]);cur=pts[j];i=j+1}return out}
const SLOTS=[[0,0],[17,-2],[-17,2],[8,22],[-9,24],[9,-22],[-9,-24],[25,20],[-26,22],[26,-24]];

class Game{
 constructor(diff,demo){this.diff=diff;this.demo=demo;this.t=0;this.over=null;this.ev=[];this.id=1;this.towers=[];this.tents=[];this.squads=[];this.units=[];this.shots=[];
  this.own=new Int8Array(NX*NY).fill(-1);this.cid=new Int32Array(NX*NY).fill(-1);this.landV=0;this.hist=[];
  this.side=[0,1].map(()=>({pts:40,income:2,wood:85,woodIn:WOOD0,cells:0,share:0,acts:[]}));this.bots=[];
  for(const s of [0,1]){const x=s?MW-HOME:HOME,y=MH/2;const c=this.addTower(s,x,y,'command');c.built=1;c.wave=c.r;const t={id:this.id++,side:s,type:'sword',x:s?x-30:x+30,y:s?y-76:y+76,hp:160,p:1};this.tents.push(t)}
  this.land(0);for(const t of this.tents)this.newSquad(t,1)}
 addTower(s,x,y,kind){const t={id:this.id++,side:s,x,y,kind,r:kind=='command'?COMMAND.r:TOWER.r,built:0,wave:0,cap:0,cd:0};this.towers.push(t);return t}
 act(s,k){this.side[s].acts.push(this.t);this.ev.push({k:'act',side:s,a:k})}
 say(s,msg,x,y,bad){this.ev.push({k:'say',side:s,msg,x,y,bad})}
 newSquad(t,n){const q={id:this.id++,side:t.side,type:t.type,tent:t,ax:this.rally(t,t.side).x,ay:this.rally(t,t.side).y,path:[],order:null,units:[],fund:0,paused:false,dead:0,retreat:false,repath:0};this.squads.push(q);for(let i=0;i<n;i++)this.spawn(q,i);return q}
 spawn(q,i){const T=TYPES[q.type],u={q,side:q.side,type:q.type,hp:T.hp,x:q.tent.x+(i%4)*6-9,y:q.tent.y+14+(i%3)*6,cd:Math.random()*.5,face:q.side?-1:1,walk:0,join:true,hit:0,atk:0};q.units.push(u);this.units.push(u)}
 center(q){let x=0,y=0,n=0;for(const u of q.units)if(!u.join||q.units.every(v=>v.join)){x+=u.x;y+=u.y;n++}return n?{x:x/n,y:y/n}:{x:q.ax,y:q.ay}}
 // where a squad waits: beside its tent, on its own land
 rally(t,s){for(const [a,b] of [[32,12],[0,34],[32,-14],[-32,12],[0,-30],[14,18]]){const p={x:t.x+(s?-a:a),y:t.y+b};if(walkable(p.x,p.y)&&this.ownAt(p.x,p.y)==s)return p}return nearestWalk({x:t.x,y:t.y+18})}
 // wood a second from one forest for one side, and what a new tower at p would add
 woodAt(f,s){let n=0;for(const p of f.ring)if(this.own[p.c]==s)n++;return f.rate*n/f.ring.length}
 woodGain(p,r=TOWER.r){let w=0;for(const f of FOREST){let n=0;for(const q of f.ring)if(this.cid[q.c]<0&&dist(q,p)<r)n++;w+=f.rate*n/f.ring.length}return w}
 ownAt(x,y){return this.own[cell(x,y)]}
 // ---- player and bot actions (same rules for both)
 canPlace(s,x,y){const k=cell(x,y);if(!inPoly(x,y)||!LANDOK[k]||this.own[k]!=s||inObst(x,y,14))return false;for(const l of [this.towers,this.tents])for(const b of l)if(Math.hypot(b.x-x,(b.y-y)*.68)<GAP)return false;return GOLD.every(g=>dist(g,{x,y})>30)}
 snap(s,x,y){if(this.canPlace(s,x,y))return{x,y};let b=null,d=75;for(let r=8;r<75;r+=8)for(let a=0;a<16;a++){const p={x:x+Math.cos(a*.3927)*r,y:y+Math.sin(a*.3927)*r};if(r<d&&this.canPlace(s,p.x,p.y)){d=r;b=p}}return b}
 gain(x,y,r=TOWER.r){let n=0;const i0=Math.max(0,(x-r)/CS|0),i1=Math.min(NX-1,(x+r)/CS|0),j1=Math.min(NY-1,(y+r)/CS|0);for(let j=Math.max(0,(y-r)/CS|0);j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(LANDOK[k]&&this.cid[k]<0&&Math.hypot(i*CS+5-x,j*CS+5-y)<r)n++}return n}
 squadsOf(s){return this.squads.filter(q=>q.side==s)}
 tentAllowed(s,type){const qs=this.squadsOf(s),orphan=qs.some(q=>!q.tent&&q.type==type),pend=this.tents.filter(t=>t.side==s&&!t.q&&t.p<1).length;return orphan||qs.length+pend<3}
 build(s,kind,x,y){const cost=kind=='tower'?TOWER.cost:TYPES[kind].cost,S=this.side[s];if(S.wood<cost||!this.canPlace(s,x,y)||(kind!='tower'&&!this.tentAllowed(s,kind)))return false;S.wood-=cost;
  if(kind=='tower')this.addTower(s,x,y,'tower');else this.tents.push({id:this.id++,side:s,type:kind,x,y,hp:160,p:0});this.act(s,kind=='tower'?'build':'tent');this.ev.push({k:'place',side:s,x,y});return true}
 upgrade(s,t){if(t.side!=s||t.kind!='tower'||t.built<1||this.side[s].wood<KEEP.cost)return false;this.side[s].wood-=KEEP.cost;t.kind='keep';t.r=KEEP.r;this.act(s,'upgrade');this.ev.push({k:'place',side:s,x:t.x,y:t.y});return true}
 target(s,p,type){let b=null,d=52;for(const t of this.towers){const e=Math.hypot(t.x-p.x,(t.y-16-p.y)*.8);if(e<d){d=e;b={k:'tower',o:t,x:t.x,y:t.y,label:t.side==s?'Guard':type=='archer'?'Cover':'Capture'}}}
  for(const t of this.tents)if(t.side!=s){const e=dist(t,p);if(e<Math.min(d,40)){d=e;b={k:'tent',o:t,x:t.x,y:t.y,label:'Burn'}}}
  for(const q of this.squads)if(q.side!=s&&q.units.length){const c=this.center(q),e=dist(c,p);if(e<Math.min(d,46)){d=e;b={k:'squad',o:q,x:c.x,y:c.y,label:'Chase'}}}return b}
 order(q,pts,tgt){if(!q.units.length)return false;let cur=this.center(q);q.ax=cur.x;q.ay=cur.y;const path=[];const end=tgt?{x:tgt.x,y:tgt.y+(tgt.k=='tower'?26:0)}:null;
  for(const p of [...pts,...(end?[end]:[])]){const w=findPath(cur,p);path.push(...w);cur=w[w.length-1]}
  if(!path.length)return false;q.path=path;q.order=tgt?{k:tgt.k,o:tgt.o}:{k:'move'};q.retreat=false;q.leave=this.leaving(q,path,tgt);this.act(q.side,'order');return true}
 // Enemy squads nearby that a new path does not lead into. The squad ignores them until it arrives.
 // In a fight every path starts beside the enemy, so only the part beyond START counts.
 leaving(q,path,tgt){const c=this.center(q),near=this.squads.filter(e=>e.side!=q.side&&e.units.length&&!(tgt&&tgt.o==e)&&q.units.some(u=>e.units.some(v=>dist(u,v)<170)));if(!near.length)return null;
  let a=c,pts=[];for(const b of path){const n=Math.max(1,Math.ceil(dist(a,b)/8));for(let i=1;i<=n;i++)pts.push({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n});a=b}
  const k=pts.findIndex(p=>dist(p,c)>=START);pts=k<0?pts.slice(-1):pts.slice(k);return near.filter(e=>{const m=this.center(e);return pts.every(p=>dist(p,m)>=40)})}
 retreat(q){if(!q.units.length)return false;const c=this.center(q),h=q.tent||this.towers.find(t=>t.side==q.side&&t.kind=='command');q.ax=c.x;q.ay=c.y;q.path=findPath(c,this.rally(h,q.side));q.order={k:'home'};q.retreat=true;this.act(q.side,'retreat');return true}
 pause(q){q.paused=!q.paused;this.act(q.side,'pause')}
 // ---- step
 land(dt){let ch=false;for(const t of this.towers){if(t.built<1||t.wave>=t.r)continue;t.wave=Math.min(t.r,t.wave+dt*110);const r=t.wave,i0=Math.max(0,(t.x-r)/CS|0),i1=Math.min(NX-1,(t.x+r)/CS|0),j1=Math.min(NY-1,(t.y+r)/CS|0);
   for(let j=Math.max(0,(t.y-r)/CS|0);j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(!LANDOK[k]||(this.cid[k]>=0&&this.cid[k]!=t.id)||(this.cid[k]==t.id&&this.own[k]==t.side))continue;if(Math.hypot(i*CS+5-t.x,j*CS+5-t.y)<r){this.cid[k]=t.id;this.own[k]=t.side;ch=true}}}
  if(this.t==0&&!ch){for(const t of this.towers)for(let k=0;k<NX*NY;k++)if(LANDOK[k]&&this.cid[k]<0&&Math.hypot(k%NX*CS+5-t.x,(k/NX|0)*CS+5-t.y)<t.r){this.cid[k]=t.id;this.own[k]=t.side}ch=true}
  if(ch){this.landV++;const c=[0,0];for(const o of this.own)if(o>=0)c[o]++;for(const s of [0,1]){this.side[s].cells=c[s];this.side[s].share=c[s]/LANDN}}}
 hurt(u,d,from){u.hp-=d;u.hit=.15;if(u.hp<=0&&!u.gone){u.gone=true;this.ev.push({k:'die',side:u.side,x:u.x,y:u.y,type:u.type})}}
 step(dt){if(this.over)return;this.t+=dt;const rush=this.t>LEN-60?2:1;this.land(dt);
  for(const s of [0,1]){const S=this.side[s];S.income=(1.2+S.share*8*LANDN/LAND1+GOLD.filter(g=>this.ownAt(g.x,g.y)==s).length*.6)*rush;S.pts=Math.max(S.pts,Math.min(CAP,S.pts+S.income*dt));
   S.woodIn=(WOOD0+FOREST.reduce((a,f)=>a+this.woodAt(f,s),0))*rush;S.wood=Math.max(S.wood,Math.min(CAP,S.wood+S.woodIn*dt))}
  if(this.t>=this.hist.length*2)this.hist.push([this.side[0].share,this.side[1].share]);
  for(const t of this.tents){if(t.p<1){t.p=Math.min(1,t.p+dt/5);if(t.p>=1){const o=this.squads.find(q=>q.side==t.side&&!q.tent&&q.type==t.type);if(o)o.tent=t;else this.newSquad(t,1);this.ev.push({k:'ready',side:t.side,x:t.x,y:t.y})}}else if(t.hp<160)t.hp=Math.min(160,t.hp+dt*2)}
  for(const q of this.squads)this.stepSquad(q,dt);
  for(const s of [0,1])this.train(s,dt);
  for(const u of this.units)this.stepUnit(u,dt);
  for(const t of this.towers)this.stepTower(t,dt);
  for(const a of this.shots){a.p+=dt/a.d;if(a.p>=1&&a.u){if(!a.u.gone){a.u.q.prov=2.5;this.hurt(a.u,a.dmg)}}}
  this.shots=this.shots.filter(a=>a.p<1);
  for(const t of this.tents)if(t.hp<=0){t.gone=true;this.ev.push({k:'burn',side:t.side,x:t.x,y:t.y});this.say(t.side,TYPES[t.type].name+' tent destroyed',t.x,t.y,true);for(const q of this.squads)if(q.tent==t)q.tent=null}
  if(this.tents.some(t=>t.gone))this.tents=this.tents.filter(t=>!t.gone);
  if(this.units.some(u=>u.gone)){this.units=this.units.filter(u=>!u.gone);for(const q of this.squads)q.units=q.units.filter(u=>!u.gone)}
  this.squads=this.squads.filter(q=>q.units.length||q.tent);
  for(const b of this.bots)b.step(dt);
  if(this.t>=LEN&&!this.over){const a=this.side[0].cells,b=this.side[1].cells;this.over={win:a==b?-1:a>b?0:1,why:'time'}}}
 // Every tent that needs soldiers draws the same number of coins. One that needs less leaves the rest to the others.
 train(s,dt){const S=this.side[s],need=q=>TYPES[q.type].price/TYPES[q.type].time*dt,L=this.squads.filter(q=>q.side==s&&q.filling).sort((a,b)=>need(a)-need(b));
  L.forEach((q,i)=>{const T=TYPES[q.type],c=Math.min(need(q),S.pts/(L.length-i));S.pts-=c;q.fund+=c;q.short=c<need(q)*.98;if(q.fund>=T.price-1e-6){q.fund=0;this.spawn(q,q.units.length)}})}
 stepSquad(q,dt){const T=TYPES[q.type];
  if(!q.units.length){q.dead+=dt;if(q.dead>=12&&q.tent){q.dead=0;q.path=[];q.order=null;q.retreat=false;const h=this.rally(q.tent,q.side);q.ax=h.x;q.ay=h.y;this.spawn(q,0)}q.filling=false;return}q.dead=0;q.prov=(q.prov||0)-dt;
  const c=this.center(q);q.home=this.ownAt(c.x,c.y)==q.side||!!q.tent&&dist(c,q.tent)<60&&this.ownAt(q.tent.x,q.tent.y)==q.side;
  q.filling=q.home&&q.tent&&!q.paused&&q.units.length<T.n;
  if(q.order&&q.order.k=='squad'){const e=q.order.o;if(!e.units.length)q.order=null;else if((q.repath-=dt)<0){q.repath=.6;const p=this.center(e);if(q.path.length<3)q.path=findPath({x:q.ax,y:q.ay},p)}}
  if(q.order&&q.order.k=='tent'&&q.order.o.gone)q.order=null;
  const old=q.units.filter(u=>!u.join),lag=old.length?old.reduce((s,u)=>s+Math.hypot(u.x-q.ax,u.y-q.ay),0)/old.length:0;q.fight=q.units.some(u=>u.tgt);
  if(q.path.length&&(q.retreat||!q.fight)&&lag<62){let m=T.speed*dt*(q.retreat?1.15:1);while(m>0&&q.path.length){const p=q.path[0],d=Math.hypot(p.x-q.ax,p.y-q.ay);if(d<=m){q.ax=p.x;q.ay=p.y;m-=d;q.path.shift()}else{q.ax+=(p.x-q.ax)/d*m;q.ay+=(p.y-q.ay)/d*m;m=0}}}
  if(!q.path.length){q.leave=null;if(q.retreat&&lag<40)q.retreat=false}}
 stepUnit(u,dt){if(u.gone)return;const q=u.q,T=TYPES[u.type];u.cd-=dt;u.hit-=dt;u.atk-=dt;let tx,ty,sp=T.speed;u.tgt=null;
  if(!q.retreat){let b=null,d=q.prov>0&&!q.path.length?Math.max(T.aggro,150):T.aggro;for(const e of this.units)if(e.side!=u.side&&!e.gone&&!(q.leave&&q.leave.includes(e.q))){let k=dist(u,e);if(k<d&&Math.hypot(e.x-q.ax,e.y-q.ay)<T.range+130){d=k;b=e}}
   if(!b&&(!q.path.length||q.order&&q.order.k=='tent')){d=Math.max(55,T.range);for(const e of this.tents)if(e.side!=u.side){const k=dist(u,e);if(k<d){d=k;b=e}}}
   if(b){u.tgt=b;const R=T.range+(b.p!=null?14:0);if(d<=R){u.face=b.x>u.x?1:-1;if(u.cd<=0){u.cd=T.cd*(.9+Math.random()*.2);u.atk=.22;let m=T.dmg*(b.p!=null?1:b.type==T.beats?1.7:TYPES[b.type].beats==u.type?.68:1)*(this.ownAt(u.x,u.y)==1-u.side?.8:1);
      if(b.p!=null){b.hp-=m*.8;this.ev.push({k:'hit',x:b.x,y:b.y})}else if(u.type=='archer')this.shots.push({x:u.x,y:u.y,u:b,dmg:m,p:0,d:.18+d/420,side:u.side});else{this.hurt(b,m);this.ev.push({k:'hit',x:b.x,y:b.y})}}tx=u.x;ty=u.y}else{tx=b.x;ty=b.y}}}
  if(tx==null){const o=SLOTS[q.units.indexOf(u)%10];tx=q.ax+o[0];ty=q.ay+o[1];if(!walkable(tx,ty)){tx=q.ax;ty=q.ay}const d=Math.hypot(tx-u.x,ty-u.y);if(u.join){sp*=1.35;if(d<45)u.join=false}else if(d>30)sp*=1.2;if(q.retreat)sp*=1.12}
  let dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy),mv=Math.min(d,sp*dt);let vx=0,vy=0;if(d>2){vx=dx/d*mv;vy=dy/d*mv}
  if(u.join&&d>60&&!clear(u,{x:tx,y:ty})){if(!u.way||!u.way.length||(u.wt-=dt)<0){u.way=findPath(u,{x:q.ax,y:q.ay});u.wt=1.5}const p=u.way[0],e=dist(u,p);if(e<6)u.way.shift();else{vx=(p.x-u.x)/e*sp*dt;vy=(p.y-u.y)/e*sp*dt}}
  for(const e of this.units)if(e!=u&&!e.gone){const ex=u.x-e.x,ey=(u.y-e.y)*.8,k=ex*ex+ey*ey;const R=u.type=='cav'||e.type=='cav'?15:10.5;if(k<R*R){const l=Math.sqrt(k)||.5,f=(R-l)*.12;vx+=(ex||jitS(u))/l*f;vy+=ey/l*f}}
  let nx=u.x+vx,ny=u.y+vy;if(!walkable(nx,ny)){const o=inObst(nx,ny,9);if(o){const a=Math.atan2((u.y-o.y)/o.ry,(u.x-o.x)/o.rx),sg=((tx-o.x)*(u.y-o.y)-(ty-o.y)*(u.x-o.x))>0?-1:1,na=a+sg*sp*dt/Math.min(o.rx,o.ry);nx=o.x+Math.cos(na)*(o.rx+11);ny=o.y+Math.sin(na)*(o.ry+11)}if(!inPoly(nx,ny)){nx=u.x+(MW/2-u.x)*.01;ny=u.y+(MH/2-u.y)*.01}}
  const m=Math.hypot(nx-u.x,ny-u.y);if(m>sp*dt*.3){u.walk+=m;u.mov=true;if(Math.abs(nx-u.x)>.15&&!u.tgt)u.face=nx>u.x?1:-1}else u.mov=false;u.x=nx;u.y=ny}
 stepTower(t,dt){if(t.built<1){t.built=Math.min(1,t.built+dt/TOWER.build);if(t.built>=1)this.ev.push({k:'ready',side:t.side,x:t.x,y:t.y})}
  let a=0,d=0;for(const u of this.units){if(u.gone)continue;const k=dist(u,t);if(u.side==t.side){if(k<62)d++}else if(k<50&&u.type!='archer'&&!u.q.retreat)a++}
  const T=(t.kind=='command'?COMMAND:t.kind=='keep'?KEEP:TOWER).cap;t.att=a;
  if(a&&!d){if(t.cap==0)this.ev.push({k:'siege',side:t.side,t});t.cap+=dt*Math.min(a,5)/5/T;if(t.cap>=1){t.cap=0;const o=t.side;t.side=1-o;t.wave=0;if(t.kind=='command'){this.over={win:t.side,why:'command'};return}this.landV++;this.ev.push({k:'capture',side:t.side,x:t.x,y:t.y});this.say(0,t.side?'Rival took your tower':'Tower captured!',t.x,t.y,!!t.side)}}
  else if(!a)t.cap=Math.max(0,t.cap-dt*.25);
  if(t.kind!='tower'&&t.built>=1&&(t.cd-=dt)<=0){let b=null,k=135;for(const u of this.units)if(u.side!=t.side&&!u.gone){const e=dist(u,t);if(e<k){k=e;b=u}}if(b){t.cd=1.1;this.shots.push({x:t.x,y:t.y,h:t.kind=='command'?40:28,u:b,dmg:12,p:0,d:.2+k/420,side:t.side})}}}
}
const jitS=u=>u.hp%2?.3:-.3;

class Bot{
 constructor(g,s,d){this.g=g;this.s=s;this.d=DIFF[d];this.w=this.d.think*.7;this.last={};this.want=null}
 step(dt){if((this.w-=dt)>0)return;const D=this.d;this.w=D.think*(.75+Math.random()*.6);const g=this.g,s=this.s,S=g.side[s];
  if(this.command())if(D.quality<1)return;
  if(S.wood<D.save&&Math.random()<.8)return;this.spend();if(D.quality==1)this.spend()}
 power(q){return q.units.reduce((a,u)=>a+u.hp/TYPES[u.type].hp,0)/TYPES[q.type].n}
 near(p,s,r){let n=0;for(const q of this.g.squads)if(q.side==s&&q.units.length&&dist(this.g.center(q),p)<r)n+=this.power(q);return n}
 choose(list){if(!list.length)return null;list.sort((a,b)=>b.v-a.v);if(Math.random()<this.d.quality)return list[0];return pick(list.slice(0,Math.ceil(list.length*(1.1-this.d.quality))))}
 command(){const g=this.g,s=this.s,D=this.d,qs=g.squadsOf(s).filter(q=>q.units.length);if(!qs.length)return false;
  for(const q of qs)if(D.retreat&&!q.retreat&&this.power(q)<D.retreat&&!q.home&&q.tent)return g.retreat(q);
  const free=qs.filter(q=>!q.retreat&&(!q.path.length||q.order&&q.order.k=='move')&&!q.fight);
  const threat=g.towers.filter(t=>t.side==s&&t.cap>0).sort((a,b)=>(b.kind=='command')-(a.kind=='command'));
  if(threat.length&&Math.random()<(threat[0].kind=='command'?Math.max(.5,D.defend):D.defend)){const t=threat[0],q=qs.filter(q=>!q.retreat&&!(q.order&&q.order.o==t)).sort((a,b)=>dist(g.center(a),t)-dist(g.center(b),t))[0];if(q)return g.order(q,[],{k:'tower',o:t,x:t.x,y:t.y})}
  if(g.t<D.firstAttack||!free.length||Math.random()>D.attack)return false;
  const q=D.quality==1?free.slice().sort((a,b)=>this.power(b)-this.power(a))[0]:pick(free),c=g.center(q),p=this.power(q);if(q.home&&q.tent&&p<(D.retreat?.75:.6))return false;
  const L=[];for(const t of g.towers)if(t.side!=s&&q.type!='archer'){const def=this.near(t,1-s,110),sup=this.near(t,s,130);let v=60-dist(c,t)*.14/MK-Math.max(0,def-sup-p*.5)*70-(t.kind=='tower'?0:18);if(t.kind=='command'&&D.quality<.5&&g.t<170)continue;if(t.kind=='command')v+=(D.quality==1&&def<.3?25:-25);L.push({v,k:'tower',o:t,x:t.x,y:t.y})}
  if(D.quality>.5)for(const e of g.squads)if(e.side!=s&&e.units.length){const m=g.center(e);let v=30-dist(c,m)*.14/MK+(TYPES[q.type].beats==e.type?35:TYPES[e.type].beats==q.type?-45:0)+(p-this.power(e))*30+(g.ownAt(m.x,m.y)==s?20:0);L.push({v,k:'squad',o:e,x:m.x,y:m.y})}
  if(q.type=='archer')for(const f of qs)if(f!=q){const m=g.center(f);L.push({v:20-dist(c,m)*.02,k:null,x:m.x-(s?-40:40),y:m.y})}
  const b=this.choose(L);if(!b||(D.quality>.5&&b.v<(D.quality==1?8:-10)))return false;if(!b.k){if(dist(b,c)<70)return false;return g.order(q,[b],null)}
  if(q.order&&q.order.o==b.o&&q.path.length)return false;const ok=g.order(q,[],b);
  if(ok&&D.quality==1&&b.k=='tower')for(const f of free)if(f!=q&&f.type!='archer'&&this.power(f)>.6&&dist(g.center(f),b)<320*MK)g.order(f,[],b);return ok}
 spend(){const g=this.g,s=this.s,D=this.d,S=g.side[s],qs=g.squadsOf(s).length+g.tents.filter(t=>t.side==s&&t.p<1).length,tw=g.towers.filter(t=>t.side==s);
  const spots=[];for(let i=0;i<70*MK*MK;i++){const x=Math.random()*MW,y=Math.random()*MH;if(g.canPlace(s,x,y))spots.push({x,y})}
  if(!this.want){const lost=g.squadsOf(s).find(q=>!q.tent);this.want=lost?lost.type:qs<D.squads&&tw.length>=1+qs*(D.quality<.5?2:1)?this.squadType():tw.length<D.maxTowers*MK?'tower':D.ups?'keep':null;if(!this.want)return}
  const w=this.want;
  if(w=='keep'){const t=tw.filter(t=>t.kind=='tower'&&t.built>=1).sort((a,b)=>dist(a,g.towers[1-s])-dist(b,g.towers[1-s]))[0];if(!t){this.want=null;return}if(g.upgrade(s,t))this.want=null;return}
  if(S.wood<(w=='tower'?TOWER.cost:TYPES[w].cost))return;
  if(w=='tower'){const L=spots.map(p=>({...p,v:g.gain(p.x,p.y)+g.woodGain(p)*90+GOLD.reduce((a,o)=>a+(g.ownAt(o.x,o.y)<0&&dist(o,p)<TOWER.r-12?60:0),0)})).filter(p=>p.v>14);const b=this.choose(L);if(!b){this.want=null;if(D.ups&&S.wood>=KEEP.cost)this.want='keep';return}g.build(s,'tower',b.x,b.y);this.want=null}
  else{const hq=g.towers.find(t=>t.kind=='command'&&t.side==s)||tw[0];const L=spots.map(p=>({...p,v:-Math.abs(dist(p,hq)-85)}));const b=this.choose(L);if(b)g.build(s,w,b.x,b.y);this.want=null}}
 squadType(){if(this.d.quality<1)return pick(['sword','archer','cav']);const foe=this.g.squadsOf(1-this.s).map(q=>q.type),me=this.g.squadsOf(this.s).map(q=>q.type);const ks=Object.keys(TYPES).map(k=>({k,v:foe.filter(f=>TYPES[k].beats==f).length*2-me.filter(m=>m==k).length*1.5+Math.random()*.5-(k=='archer'?.4:0)}));return ks.sort((a,b)=>b.v-a.v)[0].k}
}
