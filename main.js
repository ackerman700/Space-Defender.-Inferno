const C=document.getElementById('c'),X=C.getContext('2d'),UI=document.getElementById('ui'),W=400,TAU=Math.PI*2;
let H=700,S=1;
function size(){const r=C.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);C.width=r.width*d;C.height=r.height*d;S=C.width/W;H=C.height/S}
addEventListener('resize',size);size();
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let save={coins:0,best:0,up:{},done:{}};
try{Object.assign(save,JSON.parse(localStorage.getItem('sdi'))||{})}catch(e){}
const store=()=>{try{localStorage.setItem('sdi',JSON.stringify(save))}catch(e){}};
const UP={dmg:'Damage',rate:'Fire rate',crit:'Critical chance',hp:'Maximum HP',shield:'Shield duration',coin:'Coin multiplier',mag:'Magnet radius',energy:'Energy charge'};
const lv=k=>save.up[k]||0;

// Audio: synthesized, so no files needed
let A,muted=false,beat=0,beatT=0;
function tone(f,d,type='square',v=.05,to=f){if(!A||muted)return;const o=A.createOscillator(),g=A.createGain(),t=A.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(A.destination);o.start();o.stop(t+d)}
function music(dt){if((beatT-=dt)>0)return;const od=G.od>0,boss=G.boss;beatT=od?.11:boss?.14:.18;beat++;
 const root=[55,55,44,49][(beat>>4)%4]*(od?2:1);
 if(beat%4==0)tone(130,.15,'sine',.25,35);
 if(beat%2)tone(root*(boss?1:2),.12,'sawtooth',.04);
 tone(root*[4,6,8,12][beat%4],.08,od?'sawtooth':'triangle',.025)}

let G={state:'menu',parts:[]},p;
const stars=Array.from({length:90},()=>({x:R(0,W),y:R(0,900),v:R(20,160)}));
function start(){
 A=A||new (window.AudioContext||window.webkitAudioContext)();A.resume();
 p={x:W/2,y:H-100,tx:W/2,ty:H-100,max:100+lv('hp')*20,cd:0,inv:1,shield:0,rapid:0,dbl:0,mag:0,weapon:0,wt:0};p.hp=p.max;
 G={state:'play',wave:0,t:0,score:0,coins:0,combo:0,ct:0,best:0,kills:0,bosses:0,hits:0,en:0,od:0,freeze:0,shake:0,spawn:0,nb:30,boss:null,foes:[],shots:[],eb:[],drops:[],parts:[],msg:'',mt:0};
 UI.style.display='none'}
const say=m=>{G.msg=m;G.mt=2};
function boom(x,y,col,n=18){for(let i=0;i<n&&G.parts.length<350;i++){const a=R(0,TAU),v=R(30,260);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(.3,.8),col,r:R(3,9)})}tone(R(90,140),.25,'sawtooth',.06,30)}

const TYPES={drone:[20,55,13,'#4cf',10],alien:[50,70,15,'#b6f',25],kami:[25,110,12,'#f63',20],stealth:[45,80,14,'#8fc',35],laser:[90,45,18,'#f36',50],elite:[220,110,22,'#fd4',120]};
const tri=v=>Math.asin(Math.sin(v*TAU/2))*2/Math.PI;
// flight paths: line, diagonal, circle, wave, zig-zag, spiral, figure-eight
function path(pat,t,i,n){const cx=W/2,cy=Math.max(160,H*.27),c=(i%4-1.5)*55,row=(i/4|0)*44,a=i*TAU/n;
 if(pat==0){const A=70,d=Math.max(0,t-1.5)*75+A,leg=d/(2*A)|0,u=d%(2*A),drop=leg?Math.min(7,leg-1+u/25>leg?leg:leg-1+u/25):0;return[cx+(i%6-2.5)*42+(leg%2?A-u:u-A),90+(i/6|0)*36+drop*22]}
 if(pat==7){const k=Math.ceil(i/2);return[cx+(i%2?-1:1)*k*24+Math.sin(t*1.4)*65,cy+40-k*22]}
 if(pat==1)return[cx+c+tri(t*.45)*90,cy+tri(t*.45)*80+c*.4+row-30];
 if(pat==2)return[cx+Math.cos(t*.8)*50+Math.cos(t*2+a)*100,cy+Math.sin(t*2+a)*90];
 if(pat==3)return[cx+(i-(n-1)/2)*42+Math.sin(t)*30,cy+Math.sin(t*3+i*.7)*60];
 if(pat==4)return[cx+tri(t*.55+i*.11)*160,cy-90+i*24];
 if(pat==5){const q=75+55*Math.sin(t*1.3+i*.3);return[cx+Math.cos(t*2.3+a)*q*1.3,cy+Math.sin(t*2.3+a)*q]}
 const q=t*1.6+i*.38;return[cx+Math.sin(q)*160,cy+Math.sin(q*2)*85]}
function squad(k,n,pat,dy=0){const [hp,,r,col,pts]=TYPES[k],w=G.wave,s=1+w*.12,v=1+Math.min(.9,w*.07);
 for(let i=0;i<n;i++)G.foes.push({k,i,n,pat,dy,v,x:W/2,y:-200,r,col,pts,hp:hp*s,max:hp*s,t:-i*.1,a:-i*.1,pause:0,cd:R(1.5,6)})}
function fly(f,e){f.a+=e*f.v;let[x,y]=path(f.pat,f.a,f.i,f.n);
 if(f.k=='alien')x+=tri(f.t*1.6)*10;
 const enter=Math.max(0,1-f.t/1.5);f.x=x;f.y=y+f.dy-enter*enter*(H*.5+200)}
function nextWave(){const w=++G.wave,T=Object.keys(TYPES),top=Math.min(6,w);
 if(w%5==0)return spawnBoss();
 if(w%3==0){squad('elite',1,2);const m=G.foes[G.foes.length-1];m.r=36;m.hp=m.max=700+w*120;m.pts=800;squad('drone',8,0,110);return say('WAVE '+w+': MINI-BOSS')}
 say('WAVE '+w);const k=w<5?T[w-1]:w==7?'laser':w==8?'elite':pick(T),n=Math.min(18,10+w);
 squad(k,k=='laser'?3:k=='elite'?4:n,w==1?0:pick([0,2,3,4,5,6,7]));
 if(w>1)squad(pick(T.slice(0,Math.min(3,top))),Math.min(12,4+w),0,k=='elite'||k=='laser'?70:150)}
const BOSSES=[['SPIDER MECH','#b6f'],['INFERNO CORE','#f62'],['LEVIATHAN','#4cf'],['AI TITAN','#4f9'],['VOID KING','#f4d']];
function spawnBoss(){const i=G.bosses%5,hp=3200*(1+G.bosses*.8);G.boss={boss:1,x:W/2,y:-80,r:48,hp,max:hp,i,name:BOSSES[i][0],col:BOSSES[i][1],t:0,cd:2,n:0,pts:2000,dash:0};G.foes.push(G.boss);say('WARNING: '+G.boss.name)}
const ebul=(x,y,a,v,r=5)=>G.eb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r});
const aim=f=>Math.atan2(p.y-f.y,p.x-f.x);
const beam=(f,x,w=10)=>G.foes.push({k:'beam',x,off:x-f.x,y:f.y,t:0,owner:f,w,hp:1,r:0});

function bossAI(b,dt){
 if(b.y<100&&!b.dash){b.y+=140*dt;return}
 const phase=b.hp>b.max*.66?1:b.hp>b.max*.33?2:3;
 if(b.dash){b.dash+=dt;b.y=160+Math.sin(Math.min(b.dash,1.4)/1.4*Math.PI)*(H-250);if(b.dash>1.4)b.dash=0}
 else{const k=Math.min(1,dt*2.5);b.x+=(W/2+Math.sin(b.t*1.1)*135-b.x)*k;b.y+=(Math.max(170,H*.27)+Math.sin(b.t*2.2)*75-b.y)*k}
 if((b.cd-=dt)>0)return;
 b.cd=2.2-phase*.35;
 // each boss starts its cycle at a different attack and unlocks more per phase
 const a=(b.i+b.n++%(3+phase+Math.min(2,G.bosses)))%8;
 if(a==0)for(let i=0;i<14+phase*4;i++)ebul(b.x,b.y,i*TAU/(14+phase*4)+b.t,130); // shockwave
 if(a==1)for(let i=-phase;i<=phase;i++)ebul(b.x+i*25,b.y,aim(b)+i*.18,220,7); // missiles
 if(a==2)squad(phase>2?'kami':'drone',4+phase,2);
 if(a==3){beam(b,b.x-60);beam(b,b.x+60);if(phase>2)beam(b,p.x,18)} // energy beams
 if(a==6)for(let i=0;i<20;i++){ebul(b.x,b.y,i*TAU/20+b.t,110);ebul(b.x,b.y,i*TAU/20-b.t,170)}
 if(a==7){const gap=R(60,W-60);for(let x=10;x<W;x+=26)if(Math.abs(x-gap)>45)ebul(x,b.y,Math.PI/2,150)}
 if(a==4){b.dash=.01;say('DASH ATTACK')}
 if(a==5)for(let i=0;i<36;i++)setTimeout(()=>{if(G.boss===b&&G.state=='play')for(let j=0;j<phase+1;j++)ebul(b.x,b.y,i*.22+j*TAU/(phase+1),150)},i*50); // rotating lasers
}

const WEAP=['SINGLE LASER','DOUBLE LASER','TRIPLE SHOT','PLASMA CANNON','HOMING MISSILES','RAILGUN','CHAIN LIGHTNING'];
function fire(){
 p.flash=.06;
 const w=p.weapon,dmg=10*(1+lv('dmg')*.2)*(p.dbl>0?2:1)*(G.od>0?2:1);
 const add=(dx,vx,m,col,r,o={})=>G.shots.push({x:p.x+dx,y:p.y-20,vx,vy:-1100,d:dmg*m,col,r,hit:new Set,...o});
 if(w==0)add(0,0,1,'#4ef',4);
 if(w==1){add(-10,0,.8,'#4ef',4);add(10,0,.8,'#4ef',4)}
 if(w==2)for(const i of[-1,0,1])add(0,i*140,.8,'#b7f',4);
 if(w==3)add(0,0,1.4,'#f4d',11,{vy:-850,splash:60});
 if(w==4)for(const i of[-1,1])add(i*14,i*200,.65,'#fa3',5,{home:1,vy:-750});
 if(w==5)add(0,0,1.2,'#fff',6,{vy:-1700,pierce:1});
 if(w==6)add(0,0,.9,'#7af',6,{chain:3});
 p.cd=[.1,.1,.11,.125,.12,.12,.11][w]/(1+lv('rate')*.02)/(p.rapid>0?1.6:1)/(G.od>0?4:1);
 if((p.n=(p.n||0)+1)%2)tone(w==5?200:900,.06,'square',.012,w==5?1800:300)}

function damage(f,d,col){
 if(f.hp<=0||f.k=='beam')return;
 if(Math.random()<.05+lv('crit')*.04){d*=2;col='#fff'}
 f.hp-=d;f.hit=.07;spark(f.x+R(-8,8),f.y+f.r*.6,col);if(f.hp<=0)kill(f)}
function spark(x,y,col){for(let i=0;i<4&&G.parts.length<450;i++)G.parts.push({x,y,vx:R(-220,220),vy:R(-60,240),l:R(.1,.25),col,r:R(2,5)})}
const boom2=(x,y,col)=>G.parts.push({x,y,vx:R(-60,60),vy:R(-60,60),l:.15,col,r:8});
function kill(f){
 f.hp=0;G.kills++;G.combo++;G.ct=3;G.best=Math.max(G.best,G.combo);
 if([10,25,50,100].includes(G.combo))say('COMBO x'+G.combo);
 const m=1+Math.min(4,G.combo/25);G.score+=Math.round(f.pts*m);
 boom(f.x,f.y,f.col,f.boss?150:22);G.parts.push({ring:1,x:f.x,y:f.y,vx:0,vy:0,l:.35,col:f.col,r:f.boss?130:40});G.shake=Math.max(G.shake,f.k=='elite'?6:2);
 if(G.od<=0)G.en=Math.min(100,G.en+(f.boss?40:2.5)*(1+lv('energy')*.15));
 const n=f.boss?30:f.k=='elite'?6:Math.random()<.5?1:0;
 for(let i=0;i<n;i++)G.drops.push({x:f.x+R(-30,30),y:f.y+R(-20,20),k:'coin',v:Math.ceil(m)});
 if(f.boss||f.k=='elite'||Math.random()<.04)G.drops.push({x:f.x,y:f.y,k:pick(['SHIELD','RAPID','DMG x2','FREEZE','MAGNET','EMP','HEAL','WEAPON'])});
 if(f.boss){G.boss=null;G.bosses++;G.shake=18;G.eb=[]}}
function power(k){
 tone(400,.3,'triangle',.1,1200);say(k);
 if(k=='SHIELD')p.shield=6+lv('shield');
 if(k=='RAPID')p.rapid=7;
 if(k=='DMG x2')p.dbl=8;
 if(k=='FREEZE')G.freeze=4;
 if(k=='MAGNET')p.mag=8;
 if(k=='HEAL')p.hp=p.max;
 if(k=='EMP')nova(150);
 if(k=='WEAPON'){p.weapon=1+Math.random()*6|0;p.wt=12;say(WEAP[p.weapon])}}
function nova(d){G.eb=[];G.shake=20;boom(p.x,p.y,'#f42',100);for(const f of[...G.foes])damage(f,d,'#fa4')}
function overdrive(){if(G.state!='play'||G.en<100||G.od>0)return;G.od=10;G.en=0;say('INFERNO OVERDRIVE');nova(200);tone(60,1.2,'sawtooth',.2,600)}
function hurt(d){
 if(p.inv>0||p.shield>0||G.od>0)return;
 p.hp-=d;p.inv=.8;G.hits++;G.combo=0;G.shake=10;boom(p.x,p.y,'#f36',20);
 if(p.hp<=0)end()}
function end(){
 G.state='over';const got=Math.round(G.coins*(1+lv('coin')*.15));save.coins+=got;save.best=Math.max(save.best,G.score);
 const win=[];
 for(const [id,name,ok,r] of MISS)if(!save.done[id]&&ok()){save.done[id]=1;save.coins+=r;win.push(name+' +'+r)}
 store();menu(`SCORE ${G.score}<br>COINS +${got} · BEST COMBO x${G.best}${win.length?'<br>MISSION COMPLETE: '+win.join(', '):''}`)}
const MISS=[['k','Destroy 100 enemies in a run',()=>G.kills>=100,150],['b','Defeat a boss',()=>G.bosses>0,200],['c','Reach combo x50',()=>G.best>=50,200],['n','Survive 30s without damage',()=>G.t>=30&&!G.hits,150],['s','Survive for 2 minutes',()=>G.t>=120,300]];

function update(dt){
 G.t+=dt;music(dt);
 for(const k of['inv','shield','rapid','dbl','mag'])p[k]-=dt;
 G.od-=dt;G.freeze-=dt;G.ct-=dt;G.mt-=dt;if(G.ct<0)G.combo=0;
 if(p.wt>0&&(p.wt-=dt)<=0)p.weapon=0;
 const kx=(keys.KeyD||0)-(keys.KeyA||0),ky=(keys.KeyS||0)-(keys.KeyW||0);
 p.tx=Math.max(18,Math.min(W-18,p.tx+kx*360*dt));p.ty=Math.max(H*.55,Math.min(H-30,p.ty+ky*360*dt));
 p.x+=(p.tx-p.x)*Math.min(1,dt*18);p.y+=(p.ty-p.y)*Math.min(1,dt*18);
 if((p.cd-=dt)<=0)fire();
 if(!G.foes.some(f=>f.r)&&(G.spawn-=dt)<=0){nextWave();G.spawn=1.2}
 const e=G.freeze>0?0:dt;
 for(const f of G.foes){
  if(f.hp<=0)continue;f.t+=e;
  f.hit-=dt;
  if(f.k=='beam'){f.x=f.owner.x+f.off;f.y=f.owner.y;if(f.owner.hp<=0||f.t>1.8)f.hp=0;else if(e&&f.t>.9&&Math.abs(p.x-f.x)<f.w&&p.y>f.y)hurt(25);continue}
  if(!e)continue;
  if(f.boss)bossAI(f,e);
  else{
   fly(f,e);
   f.ghost=f.k=='stealth'&&f.t%3<1.4&&f.pause<=0;
   if(!f.ghost&&f.t>1.8&&(f.cd-=e)<0){const w=G.wave,v=160+Math.min(150,w*10),r=5+Math.min(3,w/6);f.cd=R(3,9)/(1+Math.min(1,w*.05));
    const down=(d=0)=>ebul(f.x,f.y+10,Math.PI/2+d,v,r);
    if(f.k=='laser'||f.k=='elite'){beam(f,f.x);f.cd+=2}
    else if(f.k=='kami')G.eb.push({x:f.x,y:f.y,vx:0,vy:60,r:10,bomb:1});
    else if(f.k=='alien'){down(-.15);down(.15)}
    else down(R(-.08,.08))}
   if(f.y>H+40)f.hp=0}
  if(dist(f,p)<f.r+11){hurt(f.boss?30:f.k=='kami'?35:20);if(!f.boss){f.hp=0;boom(f.x,f.y,f.col)}}}
 for(const s of G.shots){
  if(s.home){const t=G.foes.find(f=>f.hp>0&&f.r);if(t){s.vx+=(t.x-s.x)*dt*14;s.vx*=.95}}
  s.x+=s.vx*dt;s.y+=s.vy*dt;const step=-s.vy*dt/2;
  for(const f of G.foes){
   if(f.hp<=0||!f.r||f.ghost||f.y<0||s.hit.has(f)||Math.hypot(s.x-f.x,Math.max(0,Math.abs(f.y-s.y-step)-Math.abs(step)))>f.r+s.r)continue;
   s.hit.add(f);damage(f,s.d,s.col);
   if(s.splash)for(const o of G.foes)if(o!==f&&dist(o,f)<s.splash)damage(o,s.d*.5,s.col);
   if(s.chain)for(const o of G.foes.filter(o=>o!==f&&o.hp>0&&o.r&&dist(o,f)<150).slice(0,s.chain)){for(let i=1;i<8;i++)boom2(f.x+(o.x-f.x)*i/8,f.y+(o.y-f.y)*i/8,'#9cf');damage(o,s.d*.7,s.col)}
   if(!s.pierce){s.dead=1;break}}}
 for(const b of G.eb){b.x+=b.vx*e;b.y+=b.vy*e;if(b.bomb){b.vy+=220*e;if(b.y>H*.76){b.dead=1;boom(b.x,b.y,'#f80',12);for(let i=0;i<6;i++)ebul(b.x,b.y,i*TAU/6,150)}}if(dist(b,p)<b.r+8){hurt(12);b.dead=1}}
 for(const d of G.drops){
  const q=dist(d,p);if(p.mag>0||q<45+lv('mag')*15){d.x+=(p.x-d.x)*dt*9;d.y+=(p.y-d.y)*dt*9}else d.y+=90*dt;
  if(q<22){d.dead=1;if(d.k=='coin'){G.coins+=d.v;tone(1200,.07,'sine',.04,1800)}else power(d.k)}}
 const on=o=>!o.dead&&o.y>-60&&o.y<H+40&&o.x>-40&&o.x<W+40;
 G.shots=G.shots.filter(on);G.eb=G.eb.filter(on);G.drops=G.drops.filter(on);G.foes=G.foes.filter(f=>f.hp>0)}

const sprites={};
function glow(x,y,r,col){let s=sprites[col];if(!s){s=sprites[col]=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,col);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,64,64)}X.drawImage(s,x-r,y-r,r*2,r*2)}
function poly(x,y,pts,col,k=1){X.beginPath();for(let i=0;i<pts.length;i+=2)X.lineTo(x+pts[i]*k,y+pts[i+1]*k);X.closePath();X.fillStyle='#120a28';X.fill();X.strokeStyle=col;X.lineWidth=2;X.stroke()}
function text(t,x,y,s=12,col='#fff',al='center'){X.font=`900 ${s}px Orbitron,system-ui`;X.fillStyle=col;X.textAlign=al;X.fillText(t,x,y)}
function draw(dt,now){
 X.setTransform(S,0,0,S,0,0);X.globalCompositeOperation='source-over';X.fillStyle=G.od>0?'#1c0208':'#05030f';X.fillRect(0,0,W,H);
 X.globalCompositeOperation='lighter';
 X.globalAlpha=.16;glow(80,(now*12)%(H+600)-300,280,'#62f');glow(340,(now*8+500)%(H+600)-300,250,G.od>0?'#f22':'#c2a');X.globalAlpha=1;
 X.fillStyle='#adf';for(const s of stars){s.y=(s.y+s.v*dt*3)%H;X.fillRect(s.x,s.y,s.v/90,s.v/30)}
 const k=G.shake>0?G.shake:0;G.shake-=dt*30;X.translate(R(-k,k)/2,R(-k,k)/2);
 for(const q of G.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt;X.globalAlpha=Math.max(0,Math.min(1,q.l*3));if(q.ring){X.strokeStyle=q.col;X.lineWidth=3;X.beginPath();X.arc(q.x,q.y,q.r*(1-q.l/.35),0,TAU);X.stroke()}else glow(q.x,q.y,q.r,q.col)}
 X.globalAlpha=1;G.parts=G.parts.filter(q=>q.l>0);
 if(G.state=='menu')return;
 X.lineCap='round';for(const s of G.shots){const tx=s.x-s.vx*.04,ty=s.y-s.vy*.04;
  for(const [w,c,al] of[[s.r*2.6,s.col,.25],[s.r*1.2,s.col,.8],[s.r*.45,'#fff',1]]){X.globalAlpha=al;X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(s.x,s.y);X.lineTo(tx,ty);X.stroke()}
  X.globalAlpha=1;glow(s.x,s.y,s.r*3,s.col);if(Math.random()<.12)glow(tx+R(-6,6),ty+R(0,20),3,s.col)}
 if(p.flash>0){p.flash-=dt;glow(p.x,p.y-26,R(16,26),G.od>0?'#f52':'#4ef')}
 for(const b of G.eb)glow(b.x,b.y,b.r*2.4,'#f37');
 for(const d of G.drops){glow(d.x,d.y,d.k=='coin'?9:20,d.k=='coin'?'#fc3':'#3f9');if(d.k!='coin')text(d.k,d.x,d.y-18,9)}
 for(const f of G.foes){
  if(f.k=='beam'){const on=f.t>.9;X.fillStyle=on?'#f26':'#f006';const w=on?f.w:1;X.fillRect(f.x-w,f.y,w*2,H);if(on){X.fillStyle='#fff';X.fillRect(f.x-3,f.y,6,H)}continue}
  X.globalAlpha=f.ghost?.08:1;glow(f.x,f.y,f.r*1.7,f.col);X.globalCompositeOperation='source-over';
  poly(f.x,f.y,f.boss?[0,48,-20,18,-55,30,-38,-5,-55,-35,0,-20,55,-35,38,-5,55,30,20,18]:[0,f.r,-f.r,-f.r*.7,0,-f.r*.3,f.r,-f.r*.7],f.col);
  X.globalCompositeOperation='lighter';glow(f.x,f.y,f.boss?18:6,f.col);if(f.hit>0)glow(f.x,f.y,f.r,'#fff');if(f.k=='kami'&&f.pause>0)glow(f.x,f.y,30,'#f22');X.globalAlpha=1}
 if(G.od>0){const w=Math.sin(now*15)*6;X.globalAlpha=.8;for(const d of[-1,1])for(let i=1;i<6;i++)glow(p.x+d*i*13,p.y-i*i*1.6+w*i/4+10,22-i*2,i<3?'#f22':'#f80');X.globalAlpha=1}
 glow(p.x,p.y+22,R(9,15),G.od>0?'#f50':'#08f');
 X.globalCompositeOperation='source-over';if(p.inv<=0||now*12%2<1)poly(p.x,p.y,[0,-24,8,-4,22,14,7,10,0,18,-7,10,-22,14,-8,-4],G.od>0?'#f43':'#4ef');
 X.globalCompositeOperation='lighter';
 if(p.shield>0){X.strokeStyle='#4ef';X.beginPath();X.arc(p.x,p.y,30,0,TAU);X.stroke()}
 X.setTransform(S,0,0,S,0,0);X.globalCompositeOperation='source-over';
 if(G.od>0){X.strokeStyle='#f236';X.lineWidth=14;X.strokeRect(0,0,W,H)}
 if(G.freeze>0){X.fillStyle='#4cf2';X.fillRect(0,0,W,H)}
 text(G.score,14,28,20,'#fff','left');text('◆ '+G.coins,W-14,26,13,'#fc3','right');
 text('WAVE '+G.wave,W/2,24);
 if(G.combo>1)text('x'+G.combo,W-14,48,16,'#f6c','right');
 const bar=(y,v,col,x=14,w=150)=>{X.fillStyle='#fff2';X.fillRect(x,y,w,6);X.fillStyle=col;X.fillRect(x,y,w*Math.max(0,v),6)};
 bar(38,p.hp/p.max,'#3f9');bar(50,G.od>0?G.od/10:G.en/100,'#f52');
 if(G.boss){bar(84,G.boss.hp/G.boss.max,G.boss.col,40,320);text(G.boss.name,W/2,78,11)}
 if(G.mt>0)text(G.msg,W/2,H*.35,20,'#fdf');
 // Overdrive button
 glow(W-42,H-48,G.en>=100?46+Math.sin(now*8)*6:26,G.en>=100?'#f42':'#425');text(G.en>=100?'IGNITE':Math.floor(G.od>0?0:G.en)+'%',W-42,H-44,10)}

function menu(info){
 UI.style.display='flex';
 UI.innerHTML=`<h1>SPACE DEFENDER<br>INFERNO</h1><p>${info||'Drag or use WASD to fly. Lasers fire on their own.<br>Tap IGNITE (or press Space) when the meter is full.'}</p><p>BEST ${save.best} · ◆ ${save.coins}</p><button class="go" id="go">${info?'PLAY AGAIN':'LAUNCH'}</button><button id="shop">UPGRADES</button><button id="mis">MISSIONS</button><button id="snd">SOUND: ${muted?'OFF':'ON'}</button>`;
 go.onclick=start;shop.onclick=upgrades;snd.onclick=()=>{muted=!muted;menu(info)};
 mis.onclick=()=>{UI.innerHTML='<h1>MISSIONS</h1>'+MISS.map(m=>`<p>${save.done[m[0]]?'✓':'○'} ${m[1]} · ◆ ${m[3]}</p>`).join('')+'<button id="bk">BACK</button>';bk.onclick=()=>menu()}}
function upgrades(){
 UI.innerHTML=`<h1>UPGRADES</h1><p>◆ ${save.coins}</p>`;
 for(const k in UP){const cost=50*(lv(k)+1),b=document.createElement('button'),max=lv(k)>=10;b.textContent=`${UP[k]} Lv ${lv(k)} · ${max?'MAX':'◆ '+cost}`;b.disabled=max||save.coins<cost;b.onclick=()=>{save.coins-=cost;save.up[k]=lv(k)+1;store();upgrades()};UI.append(b)}
 const b=document.createElement('button');b.textContent='BACK';b.onclick=()=>menu();UI.append(b)}

let drag;
C.onpointerdown=e=>{if(G.state!='play')return;const r=C.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;if(Math.hypot(x-W+42,y-H+48)<36)return overdrive();drag={id:e.pointerId,x:e.clientX,y:e.clientY}};
C.onpointermove=e=>{if(!drag||e.pointerId!=drag.id||G.state!='play')return;const k=W/C.clientWidth*1.2;p.tx=Math.max(18,Math.min(W-18,p.tx+(e.clientX-drag.x)*k));p.ty=Math.max(H*.55,Math.min(H-30,p.ty+(e.clientY-drag.y)*k));drag.x=e.clientX;drag.y=e.clientY};
C.onpointerup=C.onpointercancel=e=>{if(drag&&e.pointerId==drag.id)drag=null};
const keys={};
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='Space'){e.preventDefault();overdrive()}});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});

let last=0;
function loop(ms){const dt=Math.min(.033,(ms-last)/1000);last=ms;if(G.state=='play'&&!document.hidden)update(dt);draw(dt,ms/1000);requestAnimationFrame(loop)}
menu();requestAnimationFrame(loop);