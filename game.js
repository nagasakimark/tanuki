(function(){
'use strict';
const $=s=>document.querySelector(s), stage=$('#stage'), cv=$('#c'), g=cv.getContext('2d');
const FAST=()=>window.__fast||1, wait=ms=>new Promise(r=>setTimeout(r,ms/FAST()));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,c,h)=>{const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e};
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;

/* ---------- images ---------- */
const load=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src});
let atlas,festival,deskImg;
function spr(ctx,n,x,y,o){ const a=ATLAS[n]; if(!a) return; const [sx,sy,w,h,ox,oy]=a;
  if(!o){ ctx.drawImage(atlas,sx,sy,w,h,Math.round(x+ox),Math.round(y+oy),w,h); return; }
  ctx.save(); if(o.alpha!=null) ctx.globalAlpha*=o.alpha; ctx.translate(Math.round(x+(o.cx||0)),Math.round(y+(o.cy||0))); if(o.rot) ctx.rotate(o.rot); ctx.scale((o.sx||1)*(o.flip?-1:1),o.sy||1); ctx.drawImage(atlas,sx,sy,w,h,ox-(o.cx||0),oy-(o.cy||0),w,h); ctx.restore(); }
const icon=(w,s=56)=>{const i=ICONS.indexOf(ICON[w]||w); return `<i class="ico" style="background-position:${-i*56}px 0;${s!==56?`zoom:${s/56}`:''}"></i>`};

/* ---------- layout ---------- */
let H=598,h=299,line=173,deskY=191,mode='title';
const A={ // where wearables sit on each body, in sprite pixels
  kappa:{hat:[92,68],neck:[92,150]}, fox:{hat:[92,68],neck:[92,148]}, kasa:{hat:[92,50],neck:[92,178]}, tengu:{hat:[92,66],neck:[92,152]}, cat:{hat:[92,64],neck:[92,150]}, ghost:{hat:[92,66],neck:[92,152]}, snow:{hat:[92,58],neck:[92,150]} };
function layout(){
  const w=innerWidth, hh=innerHeight, s=Math.min(w/1366,hh/598); H=clamp(Math.round(hh/s/2)*2,598,860); h=H/2;
  stage.style.height=H+'px'; stage.style.transform=`translate(${Math.max(0,(w-1366*s)/2)}px,${Math.max(0,(hh-H*s)/2)}px) scale(${s})`; stage._s=s;
  if(cv.height!==h){cv.height=h}
  const deskH=mode==='title'?124:mode==='ending'?190:216+Math.min(46,(H-598)*.27); deskY=Math.round((H-deskH)/2); line=deskY-18;
  $('#desk').style.bottom=Math.max(0,(deskH-216)*.45)+'px';
  $('#bossSay').style.top=(H>680?118:86)+'px'; $('#guestSay').style.bottom=(H-(line-84)*2)+'px';
}
addEventListener('resize',layout);

/* ---------- scene state ---------- */
const sc={ guest:null, queue:[], crowd:[], lit:0, parts:[], smoke:[], fly:[], petals:[], boss:0, bossTalk:0, flash:0, t:0, title:[], props:[], deco:[], season:'petal' };
for(let i=0;i<26;i++) sc.petals.push({x:rnd(0,683),y:rnd(0,320),v:rnd(8,18),s:rnd(0,6),k:Math.random()<.5?'#f0a9bd':'#ffd3de'});
const ROPES=[[128,40,556,40,22,12],[118,74,262,66,12,4],[424,66,570,74,12,4]];
const LAN=[]; ROPES.forEach(([x0,y0,x1,y1,s,n],r)=>{ for(let i=0;i<n;i++){const t=(i+.5)/n; LAN.push({x:lerp(x0,x1,t),y:lerp(y0,y1,t)+4*s*t*(1-t),c:(i+r)%2})} });
LAN.sort((a,b)=>Math.abs(a.x-341)<Math.abs(b.x-341)?1:-1); // light the edges first, where they can be seen
const SLOTS=[[202,250],[140,257],[234,258],[172,260],[118,250],[216,246],[156,248],[188,262],[128,262],[246,250]];
const EATS=[[168,256],[112,256],[196,260],[140,254]];
const ropeDy=()=>h>340?16:0;

function mkGuest(q){ return {who:q.who,lines:q.lines,x:250,dx:0,y:0,eyes:'open',mouth:0,talk:0,blink:rnd(1,3),shifty:q.shifty,disguise:true,hop:0,jump:{}}; }
function wear(gst){ const o={items:[],counts:[],have:false,open:false,pop:null}; if(!gst.lines||!gst.disguise) return o;
  gst.lines.forEach((l,i)=>{ if(l.t==='item') o.items.push({obj:l.seenObj||l.obj,color:l.seenColor||l.color,i}); if(l.t==='count') o.counts.push({obj:l.obj,n:l.seen||l.n,i}); if(l.t==='have') o.have=true; }); return o; }
const KIDS={foxkid:1,pon:1}; const BY=()=>line-Math.round(lerp(264,286,clamp((h-299)/85,0,1)));
function drawGuest(gst,part){
  if(KIDS[gst.who]){ if(part!=='body') return; const st=gst.talk>sc.t?(Math.floor(sc.t*9)%2?2:0):gst.eyes==='happy'?1:gst.eyes==='shut'?2:0; spr(g,`${gst.who}_${st}`,341-57+gst.dx,line-121+gst.y); return }
  if(gst.eat){ if(part==='body') spr(g,'tanuki_eatbig',341-92+gst.dx,line-196+gst.y); return }
  const x=Math.round(341-92+gst.x*0+gst.dx), breathe=calm?0:Math.round(Math.sin(sc.t*2.2+gst.x)*.9), jit=gst.shifty&&!gst.calm?Math.round(Math.sin(sc.t*23)*.8):0, y=Math.round(line-196+gst.y+breathe), w=gst.wear||(gst.wear=wear(gst)), n=gst.who, X=x+jit;
  if(part==='body'){
    const hatI=w.items.find(i=>i.obj==='hat'); spr(g,n==='tengu'&&hatI?'tengu_nohat':n,X,y);
    const talking=gst.talk>sc.t; spr(g,`${n}_m${talking?(Math.floor(sc.t*9)%2?1:0):gst.mouth}`,X,y);
    spr(g,`${n}_e_${gst.eyes==='open'&&gst.blink<.12&&n!=='tanuki'?'shut':gst.eyes}`,X,y);
    const a=A[n]; if(a) w.items.forEach(i=>{ const j=gst.jump[i.i]>sc.t?-Math.abs(Math.round(Math.sin((gst.jump[i.i]-sc.t)*9)*9)):0;
      if(i.obj==='hat') spr(g,'hat_'+i.color,X+a.hat[0]-46,y+a.hat[1]-36+j); if(i.obj==='ribbon') spr(g,'ribbon_'+i.color,X+a.neck[0]-34,y+a.neck[1]-18+j); });
    if(gst.shifty&&!gst.calm){ g.fillStyle='#9adcf0'; const k=(sc.t*22)%26; g.fillRect(X+136,y+66+k,3,4); g.fillRect(X+137,y+64+k,1,2); }
  } else {
    w.items.forEach(i=>{ const j=gst.jump[i.i]>sc.t?-Math.abs(Math.round(Math.sin((gst.jump[i.i]-sc.t)*9)*9)):0;
      if(i.obj==='fan') spr(g,'fan_'+i.color,X+157-36,y+150-34+j); });
    spr(g,n+'_hands',X,y-breathe);
    w.items.forEach(i=>{ if(i.obj==='bag'){ const j=gst.jump[i.i]>sc.t?-Math.abs(Math.round(Math.sin((gst.jump[i.i]-sc.t)*9)*9)):0; spr(g,'bag_'+i.color,X-34,line-56+gst.y+j); } });
    if(w.counts.length){ const all=[]; w.counts.forEach(c=>{ for(let k=0;k<c.n;k++) all.push([c.obj,c.i,k===0&&all.length]) }); const gap=w.counts.length>1?8:0, st=Math.min(27,Math.floor((168-gap)/all.length)), W=st*(all.length-1)+28+gap; const bx=X+92-75-6; let cx=X+92-W/2;
      const ty=line-6+gst.y; g.save(); g.translate(bx+75,0); g.scale(1.18,1); spr(g,'tray',-75,ty-2); g.restore();
      all.forEach(([o,i,sp],k)=>{ if(sp) cx+=gap; const j=gst.jump[i]>sc.t?-Math.abs(Math.round(Math.sin((gst.jump[i]-sc.t)*9+k*.5)*7)):0; spr(g,'i_'+ICON[o],cx,ty-24+j); cx+=st; }); }
    if(w.have) { spr(g,w.open?'bundle_open':'bundle',X+150,line-58+gst.y); }
    if(gst.coins) spr(g,'coins',X+62,line-25);
    if(gst.prop){ const a=ATLAS[gst.prop]; [0,...(gst.q&&gst.q.gag===2?[1]:[])].forEach(i=>spr(g,gst.prop,X+66-i*54+(i?120:0),line-44,{sx:2,sy:2,cx:0,cy:0})) }
  }
}
function smokeAt(x,y,k=1){ sc.smoke.push({x,y,t:0,k}); for(let i=0;i<9;i++) sc.parts.push({k:'leaf',x,y,vx:rnd(-90,90),vy:rnd(-120,-20),r:rnd(0,6),vr:rnd(-5,5),life:rnd(.9,1.5)*k,t:0,s:.4*k}); }
function firework(){ const x=rnd(120,560), y=rnd(34,110), c=['#ffe08a','#ff8fb0','#8fd0ff','#b8f08a','#ffb06a'][Math.floor(rnd(0,5))]; for(let i=0;i<34;i++){ const a=i/34*6.28, v=i%2?78:46; sc.parts.push({k:'dot',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:rnd(.8,1.3),t:0,c:i%5?c:'#fff'}) } if(mode!=='title') Sound.pop() }
function spark(x,y,n=10,c='#ffe08a'){ for(let i=0;i<n;i++) sc.parts.push({k:'dot',x,y,vx:rnd(-70,70),vy:rnd(-90,10),life:rnd(.4,.8),t:0,c}); }

/* ---------- drawing ---------- */
let last=0;
function frame(ms){ requestAnimationFrame(frame); const dt=Math.min(.05,(ms-last)/1000)||0; last=ms; sc.t+=dt; draw(dt); }
function draw(dt){
  g.imageSmoothingEnabled=false; const t=sc.t;
  const an=Math.round(lerp(264,286,clamp((h-299)/85,0,1))), by=line-an; // festival picture is pinned to the counter
  if(by>0){ g.fillStyle='#0f1030'; g.fillRect(0,0,683,by+1); } g.drawImage(festival,0,by);
  // lanterns make the festival brighter as they light
  const lit=sc.lit, dark=mode!=='play'?0:.42*(1-Math.min(1,lit/18)); if(dark>0){ g.fillStyle=`rgba(12,8,40,${dark})`; g.fillRect(0,0,683,h); }
  g.globalCompositeOperation='lighter'; for(const [x,y,a] of [[66,205,1.5],[175,212,1.2],[640,208,1.4],[240,198,.8],[582,200,.8]]) { const s=128*a; g.globalAlpha=.32+.05*Math.sin(t*3+x); g.drawImage(atlas,ATLAS.glow[0],ATLAS.glow[1],64,64,x-s/2,by+y-s/2,s,s); } g.globalAlpha=1; g.globalCompositeOperation='source-over';
  // festival walkers
  sc.crowd.forEach(c=>{ if(c.wait>0){c.wait-=dt;return} if(c.x!==c.tx){ const d=c.tx-c.x, st=60*dt; c.x=Math.abs(d)<=st?c.tx:c.x+Math.sign(d)*st; c.step=(c.step||0)+dt*9; if(c.x===c.tx&&c.onStop){const f=c.onStop;c.onStop=null;f(c)} }
    if(c.x!==c.tx&&c.run) c.x+=Math.sign(c.tx-c.x)*Math.min(Math.abs(c.tx-c.x),170*dt); const mv=c.x!==c.tx, b=mv?-Math.abs(Math.sin(c.step))*4:(c.eat?-Math.abs(Math.sin(t*7+c.s))*2:-Math.max(0,Math.sin(t*2.6+c.s))*3); const kid=KIDS[c.who]; spr(g,c.eat?'tanuki_eat':`${c.who}_s${c.happy?1:0}`,c.x-(kid?18:27),by+c.gy-(kid?51:77)+b); });
  if(sc.fx) drawFx(dt,by);
  sc.deco.forEach((d,i)=>{ const [x,y]=[[92,226],[284,232],[122,232],[262,226],[62,232]][i]; spr(g,'i_'+d,x,by+y-(d==='kite'?96-Math.sin(t)*6:0)) });
  if(sc.waif) spr(g,'foxkid_'+(Math.sin(t*1.5)>.2?2:0),150,line-108);
  // ropes and lanterns
  const ry=ropeDy(); g.strokeStyle='#2b1a22'; g.lineWidth=1.4; ROPES.forEach(([x0,y0,x1,y1,s])=>{ g.beginPath(); for(let i=0;i<=24;i++){const k=i/24; g[i?'lineTo':'moveTo'](lerp(x0-26,x1+26,k),lerp(y0-2,y1-2,k)+4*s*k*(1-k)+ry)} g.stroke(); });
  LAN.forEach((l,i)=>{ const on=mode!=='play'||i<sc.lit, x=l.x+(calm?0:Math.sin(t*1.3+i)*.8), y=l.y+ry; if(on){ g.globalCompositeOperation='lighter'; g.globalAlpha=.55+.08*Math.sin(t*4+i); g.drawImage(atlas,ATLAS.glow[0],ATLAS.glow[1],64,64,x-30,y-20,60,60); g.globalAlpha=1; g.globalCompositeOperation='source-over'; } spr(g,(l.c?'m':'l')+(on?1:0),x-8,y); });
  // waiting queue
  sc.queue.forEach((q,i)=>{ q.x+=(q.tx-q.x)*Math.min(1,dt*5); spr(g,`${q.who}_q0`,q.x-(KIDS[q.who]?27:42),line-(KIDS[q.who]?52:80)-Math.max(0,Math.sin(t*2+i*1.7))*2); });
  spr(g,'blL',0,h>340?-2:-10); spr(g,'blR',513,h>340?-2:-10);
  sc.props.forEach(p=>{ const b=p.beat?Math.abs(Math.sin(t*7.85))*3:Math.abs(Math.sin(t*5+p.x))*3; spr(g,p.n,p.x,line+p.y-b) }); if(mode!=='play') sc.title.forEach((q,i)=>{ q.blink-=dt; if(q.blink<0)q.blink=rnd(2,4); if(q.dance) q.y=-Math.abs(Math.sin(t*5.2+q.x*.9))*13; drawGuest(q,'body') });
  const G0=sc.guest; if(G0){ G0.blink-=dt; if(G0.blink<0) G0.blink=rnd(2,4.5); drawGuest(G0,'body'); }
  // booth
  const ph=deskY; for(let y=0;y<ph;y+=320){ spr(g,'postR',639,Math.max(y,ph-320)); spr(g,'postL',0,Math.max(y,ph-320)); }
  if(h>=344){ spr(g,'beam',0,h>=370?0:-20); }
  spr(g,'counter',0,deskY-22);
  g.drawImage(deskImg,0,deskY); g.fillStyle='rgba(20,8,20,.35)'; g.fillRect(0,deskY,683,4);
  if(mode!=='play') sc.title.forEach(q=>drawGuest(q,'hands'));
  if(sc.end&&sc.end.k==='gate'){ sc.end.t+=dt*Math.min(3,FAST()); const k=Math.min(1,sc.end.t/1.3), e=k<1?k*k:1; spr(g,'door',2-340*(1-e),deskY-262); spr(g,'door',341+340*(1-e),deskY-262,{flip:true,cx:170}); } if(G0) drawGuest(G0,'hands');
  // boss lantern
  if(mode==='play'){ const by2=h>340?(h>=370?52:34):28, sw=calm?0:Math.sin(t*1.2)*.04; const m=sc.bossTalk>t?(Math.floor(t*9)%2?1:0):sc.boss; g.globalCompositeOperation='lighter'; g.globalAlpha=.5; g.drawImage(atlas,ATLAS.glow[0],ATLAS.glow[1],64,64,2,by2-28,150,150); g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.fillStyle='#2b1a22'; g.fillRect(77,0,2,by2+4); spr(g,'boss'+m,42,by2,{rot:sw,cx:36,cy:2}); }
  // effects
  sc.smoke=sc.smoke.filter(s=>{ s.t+=dt*FAST(); const f=Math.floor(s.t/.1); if(f>4) return false; spr(g,'smoke'+f,s.x-70*s.k,s.y-70*s.k,s.k!==1?{sx:s.k,sy:s.k}:null); return true });
  sc.parts=sc.parts.filter(p=>{ p.t+=dt; if(p.t>p.life) return false; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=140*dt; if(p.k==='spr'){ p.r+=p.vr*dt; spr(g,p.n,p.x-p.w/2,p.y-p.h/2,{rot:p.r,cx:p.w/2,cy:p.h/2,sx:p.s,sy:p.s}) } else if(p.k==='leaf'){ p.r+=p.vr*dt; spr(g,'leaf',p.x-28,p.y-17,{rot:p.r,cx:28,cy:17,sx:p.s,sy:p.s}) } else { g.fillStyle=p.c; g.fillRect(p.x|0,p.y|0,2,2) } return true });
  sc.fly=sc.fly.filter(f=>{ f.t+=dt/.62; const k=Math.min(1,f.t), e=k*k*(3-2*k), T=LAN[Math.min(f.to,LAN.length-1)], x=lerp(f.x,T.x,e), y=lerp(f.y,T.y+ry,e)-Math.sin(k*3.14)*34; spr(g,'l1',x-8,y-10); if(Math.random()<.5) sc.parts.push({k:'dot',x,y,vx:0,vy:10,life:.4,t:0,c:'#ffb75a'}); if(k>=1){ f.done(); return false } return true });
  sc.petals.forEach((p,i)=>{ const q=sc.season; if(q==='fire'){ p.x+=Math.sin(t*.7+p.s*3)*14*dt; p.y+=Math.cos(t*.9+p.s*5)*10*dt; if(p.y>deskY-24||p.y<20) p.y=rnd(60,deskY-40); const k=.5+.5*Math.sin(t*2+p.s*4); if(k>.35&&i%2){ g.globalAlpha=k; g.fillStyle='#d8ff7a'; g.fillRect(p.x|0,p.y|0,2,2); g.globalAlpha=k*.3; g.fillRect((p.x|0)-2,(p.y|0)-2,6,6); g.globalAlpha=1 } return }
    const v=q==='snow'?1.5:q==='maple'?1.7:1; p.y+=p.v*v*dt; p.x+=Math.sin(t*1.1+p.s)*(q==='maple'?26:10)*dt-5*dt; if(p.y>deskY-20){p.y=-6;p.x=rnd(0,700)} g.fillStyle=q==='snow'?'#f4f8ff':q==='maple'?['#f08a3c','#d8432f','#f2b81c'][i%3]:p.k; g.fillRect(p.x|0,p.y|0,q==='maple'?4:Math.sin(t*3+p.s)>0?3:2,q==='maple'?(Math.sin(t*4+p.s)>0?3:1):2) });
  if(sc.end&&['end','star','dance','all'].includes(sc.end.k)&&Math.random()<dt*1.5) firework();
  if(mode==='play'&&S&&S.N.last&&Math.random()<dt*.35) firework();
}

/* ---------- chaos: one scene for each rule ---------- */
function drawFx(dt,by){ const f=sc.fx, t=(f.t+=dt*Math.min(3,FAST())); if(t>f.d){ sc.fx=null; return }
  if(f.k==='lion'){ const x=-90+t*300, y=by+262-78-Math.abs(Math.sin(t*11))*9; spr(g,'lion'+(Math.floor(t*7)%2),x,y,{flip:true,cx:48,cy:39}); if(Math.random()<.4) sc.parts.push({k:'dot',x:x+10,y:y+74,vx:rnd(-60,-10),vy:rnd(-50,-10),life:.5,t:0,c:'#b97f58'}); }
  if(f.k==='wind'){ g.strokeStyle='#e8f0ffb0'; g.lineWidth=2; for(let i=0;i<13;i++){ const x=((t*(520+i*40)+i*97)%900)-140, y=30+(i*53)%Math.max(60,line-50); g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+40,y-7,x+92,y+3); g.stroke(); } sc.petals.forEach(p=>p.x+=330*dt); sc.petals.forEach(p=>{if(p.x>690)p.x=-6}); }
  if(f.k==='rain'){ g.fillStyle='#10183a66'; g.fillRect(0,0,683,line+10); g.strokeStyle='#b9d4ff'; g.lineWidth=1.4; g.beginPath(); for(let i=0;i<120;i++){ const x=(i*61+t*90)%720-10, y=(i*97+t*560)%(line+30)-20; g.moveTo(x,y); g.lineTo(x-4,y+13) } g.stroke(); }
  if(f.k==='bell'){ const x=600-t*190, b=Math.abs(Math.sin(t*6)); spr(g,'bell',x-22,by+205-b*46,{rot:Math.sin(t*12)*.45,cx:22,cy:8}); g.strokeStyle='#ffe08a'; g.lineWidth=2; const r=(t*3%1)*46; g.globalAlpha=1-r/46; g.beginPath(); g.arc(x,by+230-b*46,14+r,0,7); g.stroke(); g.globalAlpha=1; }
  if(f.k==='hats'&&Math.random()<dt*9){ const c=['red','blue','green','yellow','pink'][Math.floor(rnd(0,5))]; sc.parts.push({k:'spr',n:'hat_'+c,w:92,h:56,x:rnd(60,300),y:by+215,vx:rnd(30,170),vy:rnd(-210,-130),r:0,vr:rnd(-5,5),life:2,t:0,s:.42}); }
  if(f.k==='toss'&&Math.random()<dt*12) sc.parts.push({k:'spr',n:'i_banana',w:28,h:28,x:rnd(60,290),y:by+226,vx:rnd(-90,90),vy:rnd(-200,-120),r:0,vr:rnd(-9,9),life:2,t:0,s:.8});
  if(f.k==='fish'&&Math.random()<dt*11) sc.parts.push({k:'spr',n:'gfish',w:34,h:20,x:rnd(145,205),y:by+214,vx:rnd(-110,130),vy:rnd(-190,-110),r:0,vr:rnd(-7,7),life:2,t:0,s:.9});
}

/* ---------- moving things with promises ---------- */
const tween=(o,to,ms,ease=k=>k)=>new Promise(r=>{ ms/=FAST(); const from={}; for(const k in to) from[k]=o[k]; const t0=performance.now(); (function f(){ const k=Math.min(1,(performance.now()-t0)/ms); for(const p in to) o[p]=lerp(from[p],to[p],ease(k)); if(k<1) requestAnimationFrame(f); else r(); })(); });
const outBack=k=>1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2), ease=k=>k*k*(3-2*k);
async function walk(gst,to,ms){ let on=true; const t0=performance.now(); let n=0; (function f(){ if(!on){gst.y=0;return} const k=(performance.now()-t0)/1000*FAST(); gst.y=-Math.abs(Math.sin(k*9))*6; if(Math.floor(k*9/3.14)>n){n++;Sound.step()} requestAnimationFrame(f) })(); await tween(gst,{dx:to},ms,ease); on=false; }

/* ---------- speech ---------- */
let bossT; function boss(text,ms=4200){ const b=$('#bossSay'); clearTimeout(bossT); if(!text){b.hidden=true;return} b.hidden=true; void b.offsetWidth; b.textContent=text; b.hidden=false; const d=Sound.say('boss',text,{n:Math.min(12,Math.round(text.replace(/[ 　]/g,'').length*.7))}); sc.bossTalk=sc.t+(d||1); bossT=setTimeout(()=>b.hidden=true,ms/FAST()); }
function say(html,plain,o={}){ const b=$('#guestSay'), q=sc.guest; b.hidden=true; void b.offsetWidth; b.innerHTML=html; b.hidden=false; const d=Sound.say(q.disguise?q.who:'tanuki',plain,o)||.8; q.talk=sc.t+d; return d; }
const hush=()=>{$('#guestSay').hidden=true};

/* ---------- saved game (this browser only) ---------- */
let SAVE={v:1,snap:{},last:-1,ends:[],gold:{},best:0,day:'',dayBest:0,easy:false,all:false};
try{ const s=JSON.parse(localStorage.getItem('tanuki-trouble')||'null'); if(s&&s.v===1) SAVE={...SAVE,...s} }catch(e){}
const store=()=>{ try{ localStorage.setItem('tanuki-trouble',JSON.stringify(SAVE)) }catch(e){} };

/* ---------- a night ---------- */
let run=0, S=null, W=null; // W: what carries over between nights
const P={paper:$('#paper'),lines:$('#lines'),ok:$('#okBox'),seal:$('#seal'),card:$('#idc'),ask:$('#ask')}, copy=o=>JSON.parse(JSON.stringify(o));
const newW=n=>({coins:n<3?0:n===3?15:22,owe:false,oil:true,ink:true,dango:false,letter:null,thanks:false,pon:0,fr:0,leaf:false,child:0,gifts:[],gold:0,found:0,news:null,miss:{},last:[]});
const hiki=n=>n+(n%10===1||n===6||n===8?'ぴき':n===3?'びき':'ひき');
const has=k=>W.gifts.includes(k);
function pop(text,x,y,bad){ const e=el('span',bad?'bad':'',text); e.style.left=x+'px'; e.style.top=y+'px'; $('#pop').append(e); setTimeout(()=>e.remove(),1300); }
const setCoins=()=>{ $('#lanterns').textContent=S.N.long?S.score:S.N.pay?W.coins:S.lan };
function coins(n){ if(!S.N.pay||S.N.long||!n) return; W.coins=Math.max(0,W.coins+n); S.earned+=n; setCoins(); pop((n>0?'+':'−')+Math.abs(n),1130,74,n<0); n>0?Sound.coin():Sound.wrong(); }
function lanterns(n){ for(let i=0;i<n;i++){ const to=S.lan+i; setTimeout(()=>{ sc.fly.push({x:341,y:line-70,t:0,to,done:()=>{ sc.lit=Math.max(sc.lit,Math.min(to+1,LAN.length)); Sound.light(to); if(!S.N.pay) $('#lanterns').textContent=to+1; const T=LAN[Math.min(to,LAN.length-1)]; spark(T.x,T.y+ropeDy()+8,5) }}) },i*150/FAST()) } S.lan+=n; }
function dim(n){ S.lan=Math.max(0,S.lan-n); sc.lit=Math.max(0,sc.lit-n); }
function moonTo(){ $('#moon').style.left=(4+222*(S.steps/S.max))+'px'; [...$('#moonDots').children].forEach((d,i)=>d.classList.toggle('used',i/16<S.steps/S.max)); }
function spend(n,soft){ if(!S.N.moon) return; S.steps=Math.min(S.max,S.steps+n); moonTo(); if(!soft) Sound.moon(); }
/* from Night 6 the moon also drifts while a guest is waiting: one step every 24 seconds */
setInterval(()=>{ if(!S||mode!=='play'||!S.N.id||SAVE.easy||!S.g||S.done||isBusy()||!$('#card').hidden||!$('#slip').hidden||document.hidden) return; S.wait=(S.wait||0)+FAST(); if(S.wait>=24){ S.wait=0; spend(1,true) } },1000);
function drawSlips(){ const n=S.N.long?3:Math.max(3,S.slipsN); $('#slips').innerHTML=S.N.pay?Array.from({length:n},(_,i)=>`<i class="${i<S.slipsN?(i>=(S.N.long?2:warnings())?'fine':'on'):''}">${i<S.slipsN?'×':''}</i>`).slice(0,6).join(''):''; }
function addSlip(){ if(!S.N.pay) return ''; if(S.free){ S.free--; return 'セーフ！' } S.slipsN++; drawSlips(); Sound.thud(); stage.classList.add('shake'); setTimeout(()=>stage.classList.remove('shake'),230); if(S.N.long) return `${S.slipsN} / 3`; const w=warnings(), f=PRICES.fines[Math.min(S.slipsN+1-w,5)]; if(S.slipsN>w){ coins(-f); return `−${f}` } return `${S.slipsN} / ${w}`; }
const warnings=()=>S.n>=6?1:2; // free warnings a night
const rule=(R,s)=>`<b>${words(R.text)}</b>${s?'':`<small>${R.why}</small>`}`;
const TABS={ words:()=>S.N.book.map((w,i)=>`<div style="grid-area:${i%4>1?2:1}/${(i<4?1:4)+i%2}">${icon(w,48)}${w}</div>`).join(''),
  rules:()=>{ const [a,b]=S.rules, seal=S.seal?`<em>Seal</em><b>${words(Rules.sealName(S.seal))}</b>`:''; return `<div style="grid-column:1">${a?rule(a):''}</div><div style="grid-column:3"${seal?' class="sl2"':''}>${b?rule(b,!!seal):''}${seal||(b?'':'<small>ほんとうの お客さんでも、<br>きまりを やぶったら NO！</small>')}</div>` },
  wanted:()=>{ const P=S.poster; return `<div style="grid-column:1"><b>WANTED</b>${itemPic(P.item.obj,P.item.color)}</div><div style="grid-column:3"><span class="fact">${factPic(P.fact)}</span><small>へんそうは かんぺき！<br>絵と 同じなら TANUKI!</small></div>` },
  months:()=>`<ol>${MONTHS.slice(1,7).map((m,i)=>`<li><i>${i+1}</i>${m}</li>`).join('')}</ol><ol style="grid-column:3">${MONTHS.slice(7).map((m,i)=>`<li><i>${i+7}</i>${m}</li>`).join('')}</ol>` };
const factPic=f=>`${f.t==='like'?`<i class="hrt"></i>`:''}${icon(f.obj,f.t==='like'?64:84)}<b class="${f.pos?'yes':'no'}">${f.pos?'○':'×'}</b>`;
function tabs(){ const on={words:true,rules:S.rules.length,wanted:!!S.poster,months:S.N.gen.flat().includes('bday')}; document.querySelectorAll('#tabs button').forEach(b=>b.hidden=!on[b.dataset.t]); $('#tabs').hidden=!S.rules.length; }
function book(tab){ const B=$('#bookOpen'); S.tab=tab; B.className=tab; document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab)); B.innerHTML=TABS[tab](); }
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{ Sound.start(); if(S&&S.tab!==b.dataset.t&&!justMoved()){ Sound.paper(); b.classList.remove('new'); book(b.dataset.t) } });
function setQueue(){ const left=S.queue.slice(S.i+1,S.i+4); sc.queue=left.map((q,i)=>({who:q.who,x:sc.queue[i]?sc.queue[i].x+56:700,tx:486+i*56})); }
function words(t){ return t.replace(/[A-Za-z’]+/g,w=>{ const k=ICON[w]?w:ICON[w.toLowerCase()]?w.toLowerCase():null; return k?`<span class="w" data-w="${k}">${w}</span>`:w }); }

/* ---------- the papers ---------- */
const clock=n=>{ const a=n*30*Math.PI/180; return `<svg class="clk" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#fffdf4" stroke="#2b1a22" stroke-width="3.500"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<rect x="${i%3?23.300:22.500}" y="5.500" width="${i%3?1.400:3}" height="${i%3?2.500:5}" fill="#2b1a22" transform="rotate(${i*30} 24 24)"/>`).join('')}<path d="M24 24V9" stroke="#4a6fc0" stroke-width="2.600"/><path d="M24 24L${24+11*Math.sin(a)} ${24-11*Math.cos(a)}" stroke="#d8322f" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="24" r="3" fill="#2b1a22"/></svg>` };
const factCard=(t,v)=>t==='name'?`<b class="kana">${NAMES[v][1]}</b>`:t==='bday'?`${icon('birthday',40)}<b>${MONTHS[v[0]]} ${Rules.ord(v[1])}</b>`:t==='fav'?`<i class="hrt s"></i>${icon(v,40)}`:`${icon(t==='up'?'getup':'bed',40)}${clock(v)}`;
function drawCard(q){ const c=q.card; P.card.classList.remove("away"); P.card.hidden=!c; if(!c) return; const time=S.N.gen.flat().some(t=>t==='up'||t==='bed');
  P.card.innerHTML=`<h3>Yokai Card</h3><img alt="" src="${cut(q.who+'_q0')}"><div class="f">${factCard('name',c.name)}</div><div class="f birth">${factCard('bday',c.bday)}</div><div class="f">${factCard('fav',c.fav)}${time?'':'<i class="paw"></i>'}</div>${time?`<div class="f tm">${factCard('up',c.up)}${factCard('bed',c.bed)}</div>`:''}`; P.card.classList.toggle('long',time);
  if(q.lines.some(l=>l.t==='bday')){
    place(P.card,980,-145);
    P.card.style.rotate='0deg';
    front(P.card);
    return;
  }
  const [x,y]=[[590,-70],[250,-60],[800,-120],[470,-110]][Math.floor(Math.random()*4)]; place(P.card,x+rnd(-24,24),y+rnd(-16,16)); P.card.style.rotate=rnd(-4,4)+'deg'; front(P.card); }
function drawLines(gst){ const q=gst.q; P.lines.innerHTML=''; P.ok.className=''; P.ok.innerHTML=''; closeAsk(); P.seal.querySelectorAll('.ink').forEach(i=>i.remove()); P.paper.classList.toggle('three',gst.lines.length>2);
  P.paper.querySelector('h2').textContent=q.noInv?'???':'Invitation'; P.seal.hidden=!!q.noInv; $('#seal img').src=q.seal?cut(`seal_${q.seal.color}_${q.seal.animal}`):'img/seal.png'; P.seal.classList.toggle('ani',!!q.seal); drawCard(q);
  if(!gst.lines.length){ const b=el('button','line','<span class="t" style="color:#b9a58a">— no invitation —</span>'); b.dataset.i=0; P.lines.append(b); return }
  gst.lines.forEach((l,i)=>{ const b=el('button','line'); b.dataset.i=i; P.lines.append(b); lineText(b,l); }); }
function lineText(b,l){ b.classList.remove('open'); b.classList.toggle('asked',!!l.asked); const t=Rules.text(l); b.innerHTML=`<span class="t${t.length>25?' lg':''}">${words(t)}</span>`+(l.asked?`<span class="a">${l.shown?'':Rules.question(l)+' '}<b>${Rules.answer(l)}</b></span>`:Rules.canAsk(l)?'<span class="q">?</span>':''); }
function closeOpen(){ document.querySelectorAll('.line.open').forEach(b=>lineText(b,S.g.lines[b.dataset.i])); }
const closeAsk=()=>{ P.ask.hidden=true };
function tapLine(b){ const l=S.g.lines[b.dataset.i]; if(!l) return;
  if(!Rules.canAsk(l)){ closeOpen(); Sound.tap(); S.g.jump[b.dataset.i]=sc.t+.7; if(Rules.isCard(l)&&!P.card.hidden){
    front(P.card);
    if(l.t==='bday'){
      place(P.card,980,-145);
      P.card.querySelector('.birth').classList.add('compare');
      boss(Rules.text(l)+' カードと 月・日を くらべよう！',5000);
    }
  } return; }
  if(l.asked){ closeOpen(); answer(l,b,true); return; }
  if(S.N.long&&S.steps>=S.max){ Sound.wrong(); boss('月が しずんだ！ もう きけないぞ！'); return }
  if(S.N.q==='choose') return choose(l,b); if(S.N.q==='build') return build(l,b);
  if(b.classList.contains('open')) return; closeOpen(); Sound.paper(); b.classList.add('open'); b.innerHTML=`<span class="t">${words(Rules.question(l))}</span><span class="a">${Rules.text(l)}</span>`; const a=el('span','ask','Ask'); a.setAttribute('role','button'); a.tabIndex=0; b.append(a); }
/* Nights 8 and 9: pick the question that really checks the line */
function askPanel(l){ Sound.paper(); P.ask.className=S.N.q; P.ask.innerHTML=''; const h=el('div','top',`<span>${words(Rules.text(l))}</span>`), x=el('button','x','×'); x.setAttribute('aria-label','Close'); x.onclick=()=>{ Sound.tap(); closeAsk() }; h.append(x); P.ask.append(h); P.ask.style.translate=P.paper.style.translate; P.ask.hidden=false; }
function choose(l,b){ if(!l.ch) l.ch=Rules.choices(S.N,l,Math.random); askPanel(l); l.ch.forEach(q=>{ const o=el('button','opt',words(q===l?Rules.question(l):Rules.oddQuestion(q))); o.onclick=()=>{ if(isBusy()) return; closeAsk(); Sound.tap(); q===l?answer(l,b):wrongAsk(l,q) }; P.ask.append(o) }); }
async function wrongAsk(l,q){ const g0=S.g; l.ch=l.ch.filter(x=>x!==q); spend(1); lock(true); const twin=g0.lines.find(m=>m.t===q.t&&m.obj===q.obj), v=twin?Rules.truth(twin):q.pos, a=q.t==='can'?(v?'Yes, I can.':'No, I can’t.'):(v?'Yes, I do.':'No, I don’t.');
  hush(); Sound.say('me',Rules.oddQuestion(q),{ask:true}); await wait(700); say(`<span>${a}</span>`,a); if(!S.odd){ S.odd=true; boss('それを きいても わからないぞ…？',3000) } lock(false); }
/* Night 10: build the question from tiles */
function build(l,b){ const {words:w,tiles}=l.tl||(l.tl=Rules.tiles(l,Math.random)); askPanel(l); let k=0; const out=el('div','out'), box=el('div','tiles'); P.ask.append(out,box); const draw=()=>{ out.innerHTML=w.map((x,i)=>`<i class="${i<k?'on':''}">${i<k?x:'&nbsp;'}</i>`).join('') }; draw();
  tiles.forEach(t=>{ const o=el('button','tile',t); o.onclick=()=>{ if(isBusy()||o.classList.contains('used')) return; if(t!==w[k]){ Sound.wrong(); o.classList.remove('bad'); void o.offsetWidth; o.classList.add('bad'); return } Sound.lift(); o.classList.add('used'); k++; draw(); if(k===w.length) setTimeout(()=>{ if(!P.ask.hidden){ closeAsk(); answer(l,b) } },260/FAST()) }; box.append(o) }); }
async function answer(l,b,again){ const q=S.g; if(!again) spend(1); S.asks++; l.asked=true; lock(true);
  Sound.say('me',Rules.question(l),{ask:true}); hush(); await wait(again?350:750);
  const yes=Rules.truth(l); q.eyes=yes?'happy':'open'; if(l.t==='have'){ q.wear.open=true; Sound.paper(); }
  const pic=l.t==='like'?(yes?'<i class="hrt b"></i>':''):(yes?icon(l.obj):'');
  say(pic+`<span>${Rules.answer(l)}</span>`,Rules.answer(l),{happy:yes}); lineText(b,l); lock(false); setTimeout(()=>{ if(S.g===q&&q.disguise) q.eyes='open' },1500/FAST()); }
const lock=v=>{ stage.classList.toggle('busy',v); if(!v) setTimeout(flushStamp,0) };
const letterCard=(who,rows,jp,h='Letter')=>card(`<h2>${h}</h2><div class="let"><img alt="" src="${cut(who)}"><div>${rows.map(words).join('<br>')}</div></div><p>${jp}</p>`);

function scene(n){ Object.assign(sc,{guest:null,queue:[],crowd:[],lit:0,fly:[],boss:0,title:[],props:[],fx:null,waif:false,end:null,season:['petal','fire','petal','fire','maple','fire','petal','snow','maple','petal'][n]||'fire',deco:W?W.gifts.map(g=>WISHES.find(w=>w.gift===g).want):[]}); }
async function startNight(n,how='next'){ run++; const me=run; hideAll(); mode='play'; const N=NIGHTS[n];
  if(how==='fresh'||(how==='open'&&!SAVE.snap[n])||!W&&how==='next') W=newW(n); else if(how!=='next') W=copy(SAVE.snap[n]);
  SAVE.snap[n]=copy(W); SAVE.last=n; store();
  S={n,N,lan:0,steps:0,i:-1,log:[],asks:0,late:0,slipsN:0,earned:0,took:[],back:0,inside:0,free:has('slip')?1:0,review:[],max:(N.moon||16)+(W.dango?4:0)+(has('moon')?4:0)+(n===9&&has('moon2')?6:0)+(SAVE.easy?4:0),dry:!W.ink,label:n+1};
  const r=Math.random, dark=!W.oil&&!has('oil'); let R; for(let k=0;k<30;k++){ R=Rules.pickRules(N,W.last); if(!W.letter||!R.some(x=>Rules.hits(x,W.letter))) break } S.rules=R; W.last=R.map(x=>x.id);
  const o={letter:n>=3?W.letter:null,child:N.child&&!W.child,again:!!SAVE.gold[2]}; if(N.mid) o.rules2=S.rules2=Rules.pickRules(N,W.last); const every=[...R,...(o.rules2||[])];
  if(N.seal) o.seal=S.seal=Rules.pickSeal(r); if(N.wanted) o.poster=S.poster=Rules.pickPoster(N,every,r); if(N.friend!==undefined) o.friend=Rules.pickFriend(every,r);
  const weak=Object.entries(W.miss).sort((a,b)=>b[1]-a[1])[0]; if(weak&&weak[1]>1) o.weak=weak[0]; W.miss={};
  S.queue=Rules.night(n,N.total,R,o,r); S.total=S.queue.length;
  const mail=[];
  if(n===7&&W.child===2) mail.push(async()=>{
    const reward=await card(`<h2>A little helper</h2><div class="news"><img src="${cut('foxkid_q1')}" alt=""><div><b>I found my mom!</b><span>Do you want coins or more time?</span></div></div>`,'<div class="btns"><button class="big" data-v="coins">Coins +4</button><button class="big" data-v="time">Moon +4</button></div>');
    if(me!==run) return;
    if(reward==='coins') coins(4); else { S.max+=4; moonTo() }
  });
  if(n===9&&W.pon>=2) mail.push(async()=>{
    await letterCard('pon_q1',['Remember me?','We can help!','Take these dumplings.'],'ポンから 月見だんご！ 月 ＋4');
    if(me===run){ S.max+=4; moonTo() }
  });
   if(N.invite&&W.pon+W.fr>=3) mail.push(()=>forest(me)); if(o.friend) mail.push(()=>{ const f=FRIENDS[N.friend]; return letterCard(N.friend?'tanuki_q1':'pon_q1',[f.from,`I have ${/^[aeiou]/.test(o.friend.color)?'an':'a'} ${o.friend.color} ${o.friend.obj}.`,...f.say],f.jp,'A leaf letter') });
  if(o.letter) mail.push(()=>letterCard(o.letter.who+'_q0',['I am not a tanuki!',...o.letter.lines.map(Rules.sentence),'Please open the gate!'],'この お客さんは こんや また 来るぞ。'));
  if(W.leaf){ const c=PRICES.offer+4; mail.push(async()=>{ await letterCard('pon_q1',['Thank you!','I like the festival!','Here you are.'],'森から コインが とどいた！'); if(me===run) coins(c) }) }
  if(W.thanks) mail.push(async()=>{ await letterCard('foxkid_q1',['Thank you!','I like the festival!','Here you are.'],'きつねの 家族から コインが とどいた！'); if(me===run) coins(PRICES.offer+2) });
  if(n>=3) mail.push(()=>{ const k=W.news&&NEWS[W.news]?W.news:pick3(n); const [p,h,q]=NEWS[k]; return card(`<h2>Festival News</h2><div class="news"><img alt="" src="${cut(p)}"><div><b>${h}</b><span>“${q}”</span></div></div>`) });
  W.letter=null; W.thanks=W.leaf=W.dango=false; W.news=null; W.oil=W.ink=true;
  scene(n); layout(); Sound.tempo(N.rush?.23:n>5?.27:.3);
  $('#hud').hidden=false; $('#desk').hidden=false; $('#nightName').textContent='Night '+S.label; $('#hudPic').src=N.pay?'img/coin.png':'img/lantern.png'; setCoins(); drawSlips(); $('#slips').hidden=!N.pay; $('#moonTrack').hidden=!N.moon; moonTo(); deskFor(N,n);
  for(const m of mail.slice(0,Math.max(2,mail.length-1))){ if(await m()==='stop'||me!==run) return }
  await nightCard(); if(me!==run) return; $('#dark').hidden=!dark; boss(dark?'ランプの 油が ない！ 暗いぞ…！':S.dry?'インクが カラカラだ… 2回 おせ！':N.boss,5200); await wait(450);
  while(me===run){ S.i++; if(S.i>=S.total) break; if(S.i>=6){ if(N.moon&&S.max-S.steps<2) break; if(N.moon){ spend(2); if(!S.late++) boss('おまけの おきゃくさんだ！'); } }
    if(N.mid===S.i){ const a=S.rules[0]; S.rules=S.rules2; tabs(); book('rules'); Sound.uhoh(); await card(`<h2>New rule!</h2><div class="rl"><b class="old">${a.text}</b></div><div class="rl">${S.rules.map(x=>`<b>${x.text}</b>`).join('')}</div><p>さっきの きまりは もう おわり！</p>`); if(me!==run) return }
    await turn(me); }
  if(me!==run) return;
  if(N.pon){ S.i=S.queue.length; S.queue=S.queue.slice(0,S.i); S.queue.push(PON[[3,6,8].indexOf(n)]()); S.i=S.queue.length-1; await turn(me); if(me!==run) return }
  N.last?finale(me):endNight(me); }
const pick3=n=>['a','b','c'][n%3];
const PON=[()=>({who:'pon',pon:true,lines:[{t:'note',text:'I am a tanuki.'},{t:'note',text:'I like rice balls.'}],boss:'…へんそう していない たぬきだ。どうする？'}),
  ()=>({who:'pon',pon:true,lines:[{t:'note',text:'I am a tanuki.'},{t:'note',text:'I can sing and dance!'}],boss:'また あの 子だぬきか…。どうする？'}),
  ()=>({who:'pon',pon:true,lines:[{t:'note',text:'I am a tanuki.'},{t:'note',text:'I want a friend.'}],boss:'……どうする？ おまえが きめろ。'})];
function deskFor(N,n){ stage.classList.toggle('pay',!!N.pay); stage.classList.toggle('messy',!!N.id); $('#stamps').classList.toggle('three',!!N.pay); zoom=N.pay?.68:1; $('#stNay').hidden=!N.pay; tabs(); book(S.rules.length?'rules':'words'); P.paper.className='gone'; P.card.hidden=true; closeAsk(); [$('#book'),P.paper,P.card].forEach(d=>place(d,d===P.card?600:0,0)); $('#stNo').classList.toggle('off',n===0); }

function card(html,btns){ const c=$('#card'); c.innerHTML=`<div class="panel">${html}${btns||'<span class="go">▶ タップ</span>'}</div>`; c.hidden=false; Sound.paper(); return new Promise(r=>{ let d=false; const f=v=>{ if(d) return; d=true; c.hidden=true; c.onclick=null; Sound.tap(); r(v) };
  if(btns){ c.onclick=null; c.querySelectorAll('button').forEach(b=>b.onclick=()=>f(b.dataset.v)); return } setTimeout(()=>c.onclick=()=>f(),250/FAST()); if(window.__fast) setTimeout(f,500); }); }
/* a secret way out, for players who have been kind to the tanuki */
async function forest(me){ const v=await card(`<h2>A leaf letter</h2><div class="let"><img alt="" src="${cut('tanuki_q1')}"><div>You are my friend.<br>You are a tanuki, too!<br>Let’s go to the forest!</div></div><p>え…？ ぼくも… たぬき？ 門番を やめて、森へ 行く？</p>`,'<div class="btns"><button class="big alt" data-v="no">No, thank you.</button><button class="big" data-v="yes">OK! Let’s go!</button></div>'); if(me!==run) return; if(v==='yes'){ ending('tanuki'); return 'stop' } }
function nightCard(){ const N=S.N; let ex=''; if(N.ask){ const [a,b]=N.ask.split('|'); ex=`<div class="ex">${a}<svg viewBox="0 0 24 24"><path d="M3 10h11V5l8 7-8 7v-5H3z" fill="#4a6fc0" stroke="#2b1a22" stroke-width="1.6"/></svg><em>${b}</em></div>` }
  else if(S.n===5) ex=`<div class="ex">My birthday is May 5th.<svg viewBox="0 0 24 24"><path d="M3 10h11V5l8 7-8 7v-5H3z" fill="#4a6fc0" stroke="#2b1a22" stroke-width="1.6"/></svg><em class="cd">${factCard('bday',[5,5])}</em></div>`;
  else if(S.n===7) ex=`<div class="ex">I get up at six.<em class="cd">${factCard('up',6)}</em> I go to bed at ten.<em class="cd">${factCard('bed',10)}</em></div>`;
  else if(S.n===6) ex=`<div class="ex">WANTED<em class="cd">${itemPic(S.poster.item.obj,S.poster.item.color)}</em><em class="cd fact">${factPic(S.poster.fact)}</em></div>`;
  else if(S.n===8) ex=`<div class="ex"><small>れい</small> a blue cat<svg viewBox="0 0 24 24"><path d="M3 10h11V5l8 7-8 7v-5H3z" fill="#4a6fc0" stroke="#2b1a22" stroke-width="1.6"/></svg><em class="cd"><img alt="" src="${cut('seal_blue_cat')}" style="height:70px"></em></div>`;
  else if(S.n===9) ex='<div class="ex tl"><i>Do</i><i>you</i><i>like</i><i>cats?</i></div>';
  else if(!S.rules.length) ex=`<div class="ex">${N.book.slice(0,4).map(w=>icon(w)).join('')}</div>`;
  if(S.rules.length) ex+=`<div class="rl">${S.rules.map(R=>`<b>${R.text}</b>`).join('')}${S.seal?`<b class="sl">Seal: ${Rules.sealName(S.seal)}</b>`:''}</div>`;
  if(S.n===2) ex+=`<div class="two"><div><img src="img/ink_nay.png" alt="">ほんとうの お客さん。<br>でも きまりを やぶった！</div><div><img src="img/ink_no.png" alt="">しょうたいじょうと ちがう！<br>たぬきだ！</div></div>`;
  return card(`<h2>${N.last?'The last night':'Night '+S.label}</h2>${ex}<p>${N.tip||N.boss}</p>`); }

async function turn(me){ const q=S.queue[S.i], gst=mkGuest(q); gst.q=q; q.kind=Rules.kind(S.rules,q); S.g=gst; $('#coinBtn').hidden=true; S.slips=0; S.done=false; pending=null; S.wait=0; lock(true); drawLines(gst); P.paper.className='gone'+(gst.lines.length>2?' three':''); P.card.classList.add('gone'); sc.guest=gst; gst.dx=330; if(q.noInv) gst.prop=q.gag?'gfish':'i_cucumber'; if(q.gag===2) gst.prop='i_cucumber'; setQueue(); if(S.N.id) place(P.paper,rnd(-14,14),rnd(-6,4));
  await walk(gst,0,820); if(me!==run) return; const hi=q.child?'Where is my mom?':q.noInv?'Here you are!':q.drum?'We are tanuki!':'Hello!'; say(hi,hi,{ask:!!q.child,happy:!!q.noInv}); await wait(120); P.paper.classList.remove('gone'); Sound.paper(); await wait(140); if(!P.card.hidden){ P.card.classList.remove('gone'); Sound.paper(); await wait(60) } if(me!==run) return;
  if(q.boss&&(S.i>0||q.drum)) boss(q.boss,6000); if(q.child) boss('しょうたいじょうが ないぞ… どうする？',7000); if(q.letter) boss('手紙の お客さんだ！'); if(q.noInv) boss(q.gag?'また おまえか！ それは 魚だ！':'それは… しょうたいじょうじゃ ないぞ！',5000); if(q.gag===2) boss('お、おまえ…！ やっと もってきたのか！',5000); if(q.twin===1) boss('ふたごか？ 同じ しょうたいじょうが 2まい あるぞ！',5000); if(q.twin===2) boss('さっきと 同じ！ どっちかが たぬきだ！',5000);
  if(S.N.script&&S.i===S.N.script.length) boss(S.N.first,3800); if(S.i===2&&S.n===1&&!S.asks) boss('「？」を タップして、きいてみよう！'); if(S.i===0&&S.n===5) boss('カードと くらべろ！ 紙は ゆびで うごかせる！',6000);
  if(q.stamps&&q.stamps.length===1){} else if(S.n===0&&$('#stNo').classList.contains('off')){ $('#stNo').classList.remove('off'); $('#stNo').classList.add('new'); setTimeout(()=>$('#stNo').classList.remove('new'),2300); }
  if(q.glow) P.lines.children[Rules.guilty(q)].classList.add('glow');
  lock(false); if(q.offer) setTimeout(()=>{ if(S.g!==gst||S.done||me!==run) return; gst.coins=true; Sound.coin(); say('Here you are.','Here you are.'); const b=$('#coinBtn'); b.style.top=(line-32)*2+'px'; b.firstChild.textContent=PRICES.offer; b.hidden=false; },900/FAST());
  setTimeout(()=>{ if(S.g===gst&&!$('#guestSay').hidden&&$('#guestSay').textContent==='Hello!') hush() },1500/FAST());
  await new Promise(r=>S.resolve=r); if(me!==run) return; await wait(150); }

/* ---------- taking coins ---------- */
$('#coinBtn').onclick=()=>{ const q=S.g; if(!q||!q.coins||S.done) return; q.coins=false; q.took=true; $('#coinBtn').hidden=true; S.took.push(q.q.offer); coins(PRICES.offer); };
const untake=k=>{ const i=S.took.lastIndexOf(k); if(i>=0) S.took.splice(i,1); coins(-PRICES.offer) };

/* ---------- stamping ---------- */
async function stampOn(kind,target){ if(stage.classList.contains('busy')) return; lock(true); closeOpen(); closeAsk(); const gst=S.g, me=run, q=gst.q, bad=Rules.guilty(gst.q), at=+target.dataset.i;
  await press(kind,target); const im=el('img','ink'); im.src=`img/ink_${kind}.png`; im.style.width=(kind==='no'?(at===Rules.SEAL?120:176):118)+'px'; im.style.rotate=rnd(-8,4)+'deg'; target.append(im); Sound.thud(); stage.classList.add('shake'); setTimeout(()=>stage.classList.remove('shake'),230);
  if(S.dry&&!gst.inked){ gst.inked=true; im.classList.add('dry'); pop('カスカス…',560,430,true); await wait(320); im.remove(); lock(false); return; }
  if(kind!=='no') P.ok.classList.add('done');
  await wait(560); if(me!==run) return;
  if(kind==='no'&&(q.child||q.pon||q.noInv||q.gag===2)){ im.classList.add('fade'); const a=q.drum?'Yes! We are tanuki!':q.pon?'Yes! I am a tanuki!':q.child?'No! I am a fox!':'No! I am a kappa!'; say(`<span>${a}</span>`,a,{happy:!!q.pon}); await wait(1300); im.remove(); hush(); lock(false); return; }
  if(kind==='no'&&q.kind!=='w'&&at!==bad){ // that line was true
    const l=gst.lines[at]; S.slips++; spend(1); im.classList.add('fade'); Sound.wrong(); target.classList.remove('glow'); sc.boss=0;
    if(l&&Rules.canAsk(l)){ l.asked=true; l.shown=true; if(l.t==='have') gst.wear.open=true; lineText(target,l); say(`<span>Look! ${Rules.answer(l)}</span>`,'Look! '+Rules.answer(l)); }
    else { if(l&&!Rules.isCard(l)) gst.jump[at]=sc.t+1.4; if(!l||Rules.isCard(l)){ if(l) front(P.card); const e=l?P.card:P.seal; e.classList.add('look'); setTimeout(()=>e.classList.remove('look'),1300/FAST()) } say('<span>Look!</span>','Look!'); if(l){ const L0=target.querySelector('.t'); L0.insertAdjacentHTML('beforeend',' <span style="color:#2f8a4e">✓</span>') } }
    await wait(1300); im.remove(); hush(); lock(false); return; }
  S.done=true; gst.coins=false; $('#coinBtn').hidden=true; const k=q.kind, right=Rules.right(k); if(k!=='pon'){ S.log.push({who:gst.who,k,st:kind,ok:right===kind,clean:!S.slips}); if(right===kind){ if(!S.slips) S.score=(S.score||0)+1; setCoins() } else if(k!=='child'&&k!=='x') review(gst,k) }
  if(q.drum){ q.said=kind; paperAway(); say(kind==='ok'?'<span>Yes! Let’s go!</span>':'<span>Oh… OK. Good night.</span>','Yes! Let’s go!',{happy:kind==='ok'}); await wait(1300); hush(); if(me===run) S.resolve(); return }
  if(k==='pon') await ponChoice(gst,kind); else if(k==='child') await childChoice(gst,kind,me); else if(k==='x') await noInvite(gst,kind,me);
  else if(kind==='no') await caught(gst,me); else if(kind==='nay') await turnedAway(gst,k,me); else if(k==='g') await welcome(gst,me); else if(k==='b') await chaos(gst,S.rules[Rules.broken(S.rules,q)],me); else if(k==='w') await robbed(gst,me); else await sneaked(gst,me,bad);
  if(me===run) S.resolve(); }
/* what to look at again: remembered for the end of the night, and that pattern comes back tomorrow */
function review(gst,k){ const b=Rules.guilty(gst.q), l=k==='t'?gst.lines[b]:null; if(l){ W.miss[l.t]=(W.miss[l.t]||0)+1; S.review.push([Rules.text(l),Rules.canAsk(l)?`${Rules.question(l)} <b>${Rules.answer(l)}</b>`:Rules.isCard(l)?factCard(l.t,gst.q.card[l.t]):seen(l,38)]) } }
const paperAway=()=>{ P.paper.classList.add('away'); P.card.classList.add('away') };
/* NO: right for a rule-breaker, a slip for a good guest, and a tanuki just comes back */
async function turnedAway(gst,k,me){ paperAway(); gst.calm=true;
  if(k==='b'){ gst.eyes='shut'; gst.mouth=1; if(gst.took){ say('<span>Hey! My coins!</span>','Hey! My coins!'); untake('bribe') } else say('<span>Oh… OK.</span>','Oh, OK.'); sc.boss=2; reward(3); await wait(1050); }
  else if(k==='t'||k==='w'){ gst.eyes='happy'; gst.mouth=2; say('<span>Hee hee!</span>','Hee hee!',{happy:true}); await wait(900); if(S.N.long) S.back=9; if(k==='t'&&!gst.q.friend&&S.back<3){ S.back++; const g2=Rules.guest(S.N,S.rules,{want:'t',whos:Rules.whos(S.n).filter(w=>w!==gst.who&&!S.rules.some(R=>R.who===w)),pos:Math.random()<.5,objToo:true,rule:S.rules[0],seal:S.seal,poster:S.poster},Math.random); S.queue.push(g2); S.total=S.queue.length } boss(k==='w'?'いまのが 大だぬきだ！ にげられた…！':S.N.long?'たぬきだったぞ！':'たぬきだったぞ！ また 来るぞ…！',3200); }
  else { gst.eyes='shut'; gst.mouth=1; Sound.wrong(); say('<span>Oh no! Why?</span>','Oh no! Why?',{ask:true}); if(!S.N.long&&!gst.q.gag){ W.letter={who:gst.who,card:gst.q.card,lines:gst.q.lines.map(l=>{ const m={...l}; ['asked','shown','ch','tl'].forEach(x=>delete m[x]); return m })}; W.news='' } await wait(1200); }
  hush(); sc.boss=0; await walk(gst,360,640); sc.guest=null; if(me!==run) return; if(k==='g'||(k==='t'&&S.N.long)) await slipPanel({tag:addSlip(),pic:gst.who+'_q0',head:k==='g'?'まちがい なし！ いい お客さんだったぞ…':'NO じゃなくて、TANUKI! だ！',rows:gst.lines.map(l=>({t:Rules.text(l),s:k==='g'?'<span class="tick">✓</span>':seen(l)})),done:true}); }
async function noInvite(gst,kind,me){ paperAway(); if(kind==='nay'){ gst.eyes='happy'; gst.mouth=2; say('<span>OK! See you!</span>','OK! See you!',{happy:true}); reward(2); boss('……なんなんだ、あいつは。',2600); await wait(1200); hush(); await walk(gst,360,900); sc.guest=null; return }
  gst.eyes='happy'; say('<span>Thank you!</span>','Thank you!',{happy:true}); await wait(700); hush(); await walk(gst,-330,620); sc.guest=null; addCrowd('kappa'); if(me!==run) return; await slipPanel({tag:addSlip(),pic:'kappa_q1',head:'しょうたいじょうが なかった！',rows:gst.lines.map(l=>({t:l.text,s:'<span style="color:#d8322f;font-size:40px">?</span>'})),done:true}); }
async function childChoice(gst,kind,me){ paperAway();
  if(kind==='ok'){ W.child=2; gst.eyes='happy'; say('<span>Mom! Thank you!</span>','Mom! Thank you!',{happy:true}); await wait(1200); hush(); await walk(gst,-330,900); sc.guest=null; addCrowd('foxkid'); W.thanks=true; if(me!==run) return; await slipPanel({tag:addSlip(),pic:'foxkid_q1',head:'しょうたいじょうが なかった。でも…',rows:[{t:'Mom! Mom!',s:''}],done:true}); }
  else { W.child=1; gst.eyes='shut'; say('<span>Mom…?</span>','Mom?',{ask:true}); reward(3); await wait(1500); hush(); sc.guest=null; sc.waif=true; boss('……きまりだからな。',2600); await wait(900); } }
async function ponChoice(gst,kind){ paperAway();
  if(kind==='ok'){ W.pon++; W.news='pon'; gst.eyes='happy'; say('<span>Thank you! Thank you!</span>','Thank you! Thank you!',{happy:true}); coins(-PRICES.pon*(S.n===3?1:2)); spark(341,line-60,18); await wait(1200); hush(); await walk(gst,-330,900); sc.guest=null; addCrowd('pon'); boss('……こんやだけ だぞ。',2600); await wait(1200); }
  else { gst.eyes='shut'; say('<span>OK… Good night.</span>','OK. Good night.'); await wait(1500); hush(); await walk(gst,360,1200); sc.guest=null; } }
/* letting in someone who breaks a rule */
async function chaos(gst,R,me){ gst.calm=true; gst.eyes='happy'; gst.mouth=2; say('<span>Thank you!</span>','Thank you!'); paperAway(); await wait(650); hush(); await walk(gst,-330,560); sc.guest=null; addCrowd(gst.who); const c=sc.crowd.find(c=>c.x===-40&&c.who===gst.who); await wait(1500); if(me!==run) return;
  sc.fx={k:R.fx,t:0,d:R.fx==='lion'?2.7:3}; Sound[R.fx](); boss(R.boss,2800); sc.boss=1; W.news=R.fx; if(c&&R.fx==='lion'){ c.run=true; c.tx=760; sc.crowd.forEach(o=>{ if(o!==c&&!o.eat) o.happy=false }) } dim(R.fx==='wind'||R.fx==='rain'?7:3); spend(4);
  await wait(2700); sc.boss=0; if(me!==run) return; sc.crowd=sc.crowd.filter(o=>o.x<700); sc.crowd.forEach(o=>o.happy=true);
  await slipPanel({tag:addSlip(),pic:R.fx==='lion'?'lion0':gst.who+'_q1',head:'どの きまりを やぶった？',rows:(S.rules.length>1?S.rules:[R]).map(r=>({t:r.text,s:`<small style="font:700 17px/1.4 var(--jp)">${r.why}</small>`,bad:r===R})),done:S.rules.length<2}); }
const reward=b=>{ const n=Math.max(1,b-S.slips); lanterns(n); coins(n) };
async function welcome(gst,me){ gst.calm=true; gst.eyes='happy'; gst.mouth=2; Sound.good(); say('<span>Thank you!</span>','Thank you!',{happy:true}); reward(2+(has('tip')?1:0)); spark(341,line-90,14); sc.boss=2; paperAway(); await wait(900); hush(); sc.boss=0; await walk(gst,-330,620); sc.guest=null; addCrowd(gst.who); }
function addCrowd(who,o={}){ const k=sc.crowd.filter(c=>!c.eat).length, s=SLOTS[k%SLOTS.length]; sc.crowd.push({who,x:-40,tx:s[0],gy:s[1]+(k>=SLOTS.length?3:0),s:rnd(0,6),happy:true,...o}); sc.crowd.sort((a,b)=>a.gy-b.gy); }
async function caught(gst,me){ const big=gst.q.kind==='w'; hush(); smokeAt(341,line-60,big?1.3:1); Sound.poof(); await wait(170); gst.disguise=false; gst.who='tanuki'; gst.wear=null; gst.eyes='shut'; gst.mouth=1; gst.shifty=false; reward(3); if(gst.took){ untake('leaf'); for(let i=0;i<14;i++) sc.parts.push({k:'leaf',x:341+rnd(-20,20),y:line-20,vx:rnd(-120,120),vy:rnd(-170,-60),r:rnd(0,6),vr:rnd(-6,6),life:1.4,t:0,s:.4}); boss('コインが 葉っぱに なった！',2600) } await wait(520); if(big){ coins(PRICES.wanted); boss('大だぬきを 見つけたな！ でかした！',3200); for(let i=0;i<4;i++) firework() } sc.boss=2; gst.eyes=gst.q.friend?'open':'happy'; gst.mouth=2; Sound.good(); const t=JOKES[Math.floor(Math.random()*JOKES.length)]; gst.q.friend?say('<span>Oh… OK. Good night.</span>','Oh, OK. Good night.'):say(`<span>${t}</span>`,t,{happy:true,n:6}); paperAway(); await wait(1150); hush(); sc.boss=0; await walk(gst,360,560); sc.guest=null; }
const JOKES=['Oh no! Hahaha!','You are good!','Oh no! My tail!','Hahaha! See you!','I am not a tanuki!','Wow! How?'];
async function inside(gst,friend){ paperAway(); await wait(700); hush(); await walk(gst,-330,620); sc.guest=null; const n=sc.crowd.filter(c=>c.eat).length, e=EATS[n%EATS.length], c={who:gst.q.who,x:-40,tx:e[0],gy:e[1],s:1,happy:true}; sc.crowd.push(c);
  await new Promise(r=>{ c.onStop=r; setTimeout(r,(window.__fast?300:4200)) }); await wait(260); const by=BY(); smokeAt(c.tx,by+c.gy-34,.55); Sound.poof(); if(friend) { c.who='tanuki'; c.happy=true } else c.eat=true; await wait(500); }
async function sneaked(gst,me,bad){ const fr=gst.q.friend; gst.eyes='happy'; gst.mouth=2; say('<span>Thank you!</span>','Thank you!'); await inside(gst,fr); if(me!==run) return;
  if(fr){ W.fr++; W.leaf=true; spend(2); boss('……いまの、たぬきじゃ なかったか？',2800); await wait(1200) } else { S.inside++; W.news='tanuki'; Sound.uhoh(); boss(S.inside===PARTY[S.n]-1&&S.n>=3?`たぬきが ${hiki(S.inside)}！ あと 1ぴきで 大さわぎだ！`:'あっ！ たぬきだ！！',3000); coins(-PRICES.eat); await wait(1100); spend(5) } if(me!==run) return; await slip(gst,bad); await party(me); }
async function robbed(gst,me){ gst.eyes='happy'; gst.mouth=2; say('<span>Hee hee! Thank you!</span>','Hee hee! Thank you!',{happy:true}); await inside(gst); if(me!==run) return; S.inside++; W.news='tanuki'; Sound.uhoh(); boss('大だぬきだ！！ 売り上げが 食べられた！',3000); coins(-PRICES.steal); await wait(1200); spend(4); if(me!==run) return;
  await slipPanel({tag:addSlip(),pic:'tanuki_eatbig',head:'ポスターの 大だぬき だった！',rows:gst.lines.map(l=>{ const f=S.poster.fact, it=l.t==='item'&&l.obj===S.poster.item.obj, m=l.t===f.t&&l.obj===f.obj; return {t:Rules.text(l),s:it?itemPic(l.obj,l.color):m?`<span class="fact">${factPic(f)}</span>`:''} }),done:true}); await party(me); }
async function party(me){ if(me===run&&!S.N.long&&S.inside>=PARTY[S.n]) ending('party') }

/* ---------- slip replay: find the line that gave it away ---------- */
function seen(l,s){ if(Rules.isCard(l)) return `<span class="f">${factCard(l.t,l.seen===undefined?l.v:l.seen)}</span>`; if(l.t==='note') return ''; if(l.t==='item') return itemPic(l.seenObj||l.obj,l.seenColor||l.color,s); if(l.t==='count') return Array((l.seen||l.n)).fill(icon(l.obj,s||(l.seen>4||l.n>4?38:46))).join(''); return `<span>${Rules.answer(l)}</span>`; }
function itemPic(o,c,s){ const n=`${o}_${c}`, a=ATLAS[n], k=Math.min((s||80)/a[3],(s?s*1.2:96)/a[2]); return `<img alt="" src="${cut(n)}" style="height:${a[3]*k}px">`; }
const CUT={}; function cut(n){ if(CUT[n]) return CUT[n]; const a=ATLAS[n], c=el('canvas'); c.width=a[2]; c.height=a[3]; c.getContext('2d').drawImage(atlas,a[0],a[1],a[2],a[3],0,0,a[2],a[3]); return CUT[n]=c.toDataURL(); }
const slip=(gst,bad)=>{ Sound.munch(); const rows=gst.lines.map((l,i)=>({q:Rules.canAsk(l)?Rules.question(l):'',t:Rules.text(l),s:seen(l),bad:i===bad})); if(S.seal) rows.push({q:'',t:'Seal: '+Rules.sealName(S.seal),s:`<img alt="" src="${cut(`seal_${gst.q.seal.color}_${gst.q.seal.animal}`)}" style="height:66px">`,bad:bad===Rules.SEAL}); return slipPanel({tag:addSlip(),pic:gst.q.friend?'pon_q1':'tanuki_eatbig',head:gst.q.friend?'「ありがとう！」と 聞こえた 気がする…':gst.lines.length===1?'ここが ちがった！':'ちがったのは どこ？',rows,done:gst.q.friend}) };
function slipPanel(o){ const box=$('#slip'); box.innerHTML=''; const p=el('div','panel'+(o.rows.length>3?' four':'')), c=el('canvas'), x=c.getContext('2d'), a=ATLAS[o.pic]; c.width=170; c.height=200; x.imageSmoothingEnabled=false; const big=a[2]>120, k=big?1:Math.min(168/a[2],190/a[3],2); x.drawImage(atlas,a[0],a[1],a[2],a[3],Math.round((170-a[2]*k)/2),Math.round(198-a[3]*k),a[2]*k,a[3]*k);
  p.append(c,el('h2','',o.head)); if(o.tag) p.append(el('div','tag',o.tag)); return new Promise(r=>{ const end=async ms=>{ await wait(ms); box.hidden=true; r() };
    o.rows.forEach(w=>{ const b=el('button','row',`<span>${w.q?`<small style="font-size:21px;color:#3d5b9a;display:block">${w.q}</small>`:''}${w.t}</span><span class="s">${w.s}</span>`);
      if(!o.done) b.onclick=async()=>{ if(p.done) return; if(!w.bad){ b.classList.add('true'); Sound.wrong(); return } p.done=true; b.classList.add('bad'); const im=el('img','ink'); im.src=`img/ink_${w.q!==undefined?'no':'nay'}.png`; im.style.width=w.q!==undefined?'220px':'150px'; b.append(im); Sound.thud(); await wait(260); Sound.good(); end(1200); }; p.append(b); });
    if(o.done) setTimeout(()=>{ box.onclick=()=>{ if(p.done) return; p.done=true; box.onclick=null; Sound.tap(); end(0) } },700/FAST()); if(o.done) p.append(el('span','go','▶ タップ')); box.append(p); box.hidden=false; }); }

/* ---------- end of a night ---------- */
function portrait(l,i){ const c=el('canvas'); c.width=82; c.height=104; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; c.style.animationDelay=i*.09+'s'; const tan=l.k==='t'||l.k==='w', ate=tan&&l.st==='ok', kid=l.k==='child';
  if(ate) spr(x,'tanuki_eatq',0,-6); else if(kid) spr(x,'foxkid_q'+(l.st==='ok'?1:0),12,8); else spr(x,(tan?'tanuki':l.who)+(l.ok?'_q1':'_q0'),-1,tan?-6:-8); if(ate) return c;
  const [t,col,w]={ok:['OK','#1f8a4a',38],no:['TANUKI!','#cf2f2c',66],nay:['NO','#c96a10',38]}[l.st]; x.lineWidth=3; x.fillStyle='#fff8ea'; x.fillRect(41-w/2,72,w,22); x.strokeStyle=col; x.strokeRect(41-w/2,72,w,22); x.fillStyle=col; x.font='700 21px Jersey'; x.textAlign='center'; x.fillText(t,41,89); if(!l.ok){ x.strokeStyle='#d8322f'; x.lineWidth=5; x.beginPath(); x.moveTo(60,6); x.lineTo(78,24); x.moveTo(78,6); x.lineTo(60,24); x.stroke() } return c; }
async function endNight(me){ sc.guest=null; sc.queue=[]; hush(); boss(''); closeAsk(); $('#dark').hidden=true; await wait(500); if(me!==run) return; const e=$('#end'), N=S.N, miss=S.log.filter(l=>(l.k==='t'||l.k==='w')&&l.st==='ok').length, wrong=S.log.filter(l=>!l.ok).length, perfect=S.log.every(l=>l.ok&&l.clean); sc.boss=2; const ev=[];
  const lf=S.took.filter(t=>t==='leaf').length, br=S.took.filter(t=>t==='bribe').length; if(lf){ coins(-PRICES.offer*lf); ev.push(`たぬきの コインが 葉っぱに もどった！ −${PRICES.offer*lf}`) }
  if(br){ if(Math.random()<.5){ W.found++; coins(-(PRICES.offer*br+5)); ev.push(`ひきだしの コインが 見つかった！（${W.found}回目） −${PRICES.offer*br+5}`) } else ev.push('……ひきだしの コインは 見つからなかった。') }
  if(SAVE.easy&&N.bills){ coins(PRICES.easy); ev.push(`やさしい モード ＋${PRICES.easy}`) }
  if(perfect){ SAVE.gold[S.n]=1; if(S.n>2) W.gold++; W.news='perfect'; store() } if(W.found>=CAUGHT){ ending('coins'); return }
  const msg=perfect?'<span class="gold">パーフェクト！ さすがだ！</span>':miss?`たぬきが ${hiki(miss)} 入ったぞ！`:wrong?`まちがいは ${wrong}つ。つぎは がんばろう！`:'よく がんばった！';
  const p=el('div','panel',`<h2>Night ${S.label}</h2>`), row=el('div','row'); if(S.log.length>10) row.classList.add('many'); S.log.forEach((l,i)=>row.append(portrait(l,i)));
  p.append(row,el('div','sum',`<img src="img/${N.pay?'coin':'lantern'}.png" alt="">${N.pay?(S.earned<0?'−':'+')+Math.abs(S.earned):S.lan}${perfect?icon('medal',66):''}`),el('div','msg',msg)); ev.forEach(t=>p.append(el('div','ev',t)));
  if(S.review.length){ const seenT=new Set(); p.append(el('div','rev',S.review.filter(r=>!seenT.has(r[0])&&seenT.add(r[0])).slice(-2).map(([a,b])=>`<div><span>${a}</span><em>${b}</em></div>`).join(''))) }
  const bt=el('div','btns'), a=el('button','big',N.bills?'お金を はらう':'つぎの夜'), b=el('button','big alt','もう一回'); a.onclick=()=>{ Sound.tap(); N.bills?bills(me):startNight(S.n+1) }; b.onclick=()=>{ Sound.tap(); startNight(S.n,'retry') }; bt.append(b,a); p.append(bt); e.innerHTML=''; e.append(p); e.hidden=false; perfect?Sound.good():Sound.light(3); if(perfect) for(let i=0;i<5;i++) setTimeout(firework,i*260); }

/* ---------- bills, and a friend's wish ---------- */
function bills(){ const e=$('#end'), gate=GATE[S.n], {paid,carry,lost}=Rules.gatePayment(W.coins,gate,W.owe), can=!lost, L=[['gate','Gate',lost?W.owe:paid||gate,W.owe?`前回 ${W.owe} ＋ 今夜 ${gate}`:'今夜の 門代'],...(has('oil')?[]:[['oil','Lamp oil',PRICES.oil,'ないと あしたは まっくら']]),['ink','Ink',PRICES.ink,'ないと スタンプが カラカラ'],['dango','Moon dumplings',PRICES.dango,'月の うさぎが よろこぶ<br>（＋4）']], on={gate:paid>0}; const w=WISHES[S.N.wish]; let gift=null; const left=()=>W.coins-L.reduce((n,[k,,p])=>n+(on[k]?p:0),0)-(gift?PRICES.wish:0);
  const p=el('div','panel bl','<h2>Bills</h2>'), wl=el('div','wallet'), box=el('div','bills'); p.append(wl,box); let gs=[]; const show=()=>{ wl.innerHTML=`<img src="img/coin.png" alt="">Wallet ${W.coins}   |   Bills ${W.coins-left()}   |   Left ${left()}`; [...box.children].forEach((b,i)=>{ const [k,,c]=L[i]; b.classList.toggle('on',!!on[k]); b.classList.toggle('cant',!on[k]&&(k==='gate'?!paid:!can||left()<c)) }); gs.forEach(b=>{ b.classList.toggle('on',gift===b.dataset.g); b.classList.toggle('cant',gift!==b.dataset.g&&(!can||left()+(gift?PRICES.wish:0)<PRICES.wish)) }) };
  L.forEach(([k,n,c,t])=>{ const b=el('button','bill',`${icon(k)}<span>${n}</span><span class="p"><img src="img/coin.png" alt="">${c}</span><small>${t}</small>`); b.dataset.k=k; if(k==='gate') b.disabled=true; else b.onclick=()=>{ if(!on[k]&&(!can||left()<c)){ Sound.wrong(); return } on[k]=!on[k]; on[k]?Sound.thud():Sound.tap(); show() }; box.append(b) });
  if(carry) p.append(el('div','ev',lost?`前回の 門代に あと ${W.owe-W.coins} コイン 必要！`:`${paid?'前回分は 支払いずみ。':''}今夜の ${gate} コインは ${S.n===8?'最終日に 支払い。':'明日に もちこし。'}`));
  else if(w&&!has(w.gift)){ const r=el('div','wish',`<img alt="" src="${cut(w.who+'_q0')}"><div class="ws">${w.say.join('<br>')}</div>`); const opts=Rules.shuffle([w.want,...Rules.shuffle(Object.keys(WISHPIC).filter(k=>k!==w.want),Math.random).slice(0,2)],Math.random); opts.forEach(k=>{ const b=el('button','gf',`${icon(k,64)}`); b.dataset.g=k; b.setAttribute('aria-label',k); b.onclick=()=>{ if(gift===k) gift=null; else if(!can||left()+(gift?PRICES.wish:0)<PRICES.wish){ Sound.wrong(); return } else gift=k; Sound.tap(); show() }; r.append(b); gs.push(b) }); r.append(el('span','p',`<img src="img/coin.png" alt="">${PRICES.wish}`)); p.append(r) }
  const go=el('button','big',lost?'Game over':'Good night'); go.onclick=async()=>{ if(go.done) return; go.done=true; Sound.tap(); if(lost){ ending('gate'); return } W.coins=left(); W.owe=carry; W.oil=!!on.oil||has('oil'); W.ink=!!on.ink; W.dango=!!on.dango; const n=S.n+1;
    if(gift){ const ok=gift===w.want; if(ok) W.gifts.push(w.gift); ok?Sound.good():Sound.wrong(); await card(`<h2>${ok?'Thank you!':'Hmm…'}</h2><div class="let"><img alt="" src="${cut(w.who+(ok?'_q1':'_q0'))}"><div>${ok?`I like ${ {kite:'this kite',goldfish:'this goldfish',flowers:'these flowers',drum:'this drum',ice:'shaved ice'}[w.want]}!<br>You are my friend.`:`It is ${WISHPIC[gift]}.<br>${w.say[1]}`}</div>${icon(gift,120)}</div><p>${ok?w.jp:'ほしかった ものと ちがったみたいだ…'}</p>`) } startNight(n) };
  const bt=el('div','btns'); bt.append(go); p.append(bt); e.innerHTML=''; e.append(p); e.hidden=false; show(); Sound.paper(); }

/* ---------- the last scene ---------- */
async function finale(me){ hush(); sc.queue=[]; sc.guest=null; await wait(500); const friends=W.pon+W.fr; boss('たいこの 人が 来ない！ まつりが 終わってしまう…！',5000); Sound.uhoh(); await wait(3000); if(me!==run) return; const lf=S.took.filter(t=>t==='leaf').length; if(lf) coins(-PRICES.offer*lf); if(W.owe){
    const due=W.owe;
    await card(`<h2>Gate</h2><p>Wallet ${W.coins}　|　Gate ${due}</p><p>${W.coins<due?'あと '+(due-W.coins)+' コイン 必要！':'前回の 門代を はらった！'}</p>`);
    if(me!==run) return;
    if(W.coins<due) return ending('gate');
    W.coins-=due; W.owe=0; setCoins();
  }
  if(S.log.every(l=>l.ok&&l.clean)){ SAVE.gold[9]=1; W.gold++ }
  if(friends>=3){ S.queue=[{who:'pon',pon:true,drum:true,lines:[{t:'note',text:'We are tanuki.'},{t:'note',text:'We can play the drums!'}],boss:'たぬきが… たいこを たたけるだと…！？'}]; S.i=0; const q=S.queue[0]; sc.props=[{n:'tanuki_q1',x:200,y:-112},{n:'tanuki_q1',x:420,y:-112}]; await turn(me); if(me!==run) return; sc.props=[]; if(q.said==='ok'){ ending(W.child===2&&W.gifts.length>=2&&friends>=4?'all':'dance'); return } }
  ending(W.gold>=4?'star':'end'); }

/* ---------- endings ---------- */
const LINE={ gate:['pon'], party:['tanuki','tanuki','tanuki','tanuki','tanuki'], coins:['tanuki'], end:['kappa','fox','ghost','kasa','tengu'], star:['kappa','cat','snow','kasa','fox'], dance:['tanuki','pon','','tanuki','pon'], all:['kappa','pon','','foxkid','cat'], tanuki:['pon','tanuki','pon'] };
function ending(id){ run++; hideAll(); mode='ending'; const E=ENDS.find(e=>e[0]===id), first=!SAVE.ends.includes(id); if(first) SAVE.ends.push(id); if(!['gate','party','coins'].includes(id)) SAVE.last=-1; store();
  const L=LINE[id], drum=id==='dance'||id==='all'; scene(9); sc.end={k:id,t:0}; sc.title=L.map((w,i)=>w&&({who:w,dx:(i-(L.length-1)/2)*(drum?132:122),x:i,y:0,eyes:id==='gate'?'shut':'happy',mouth:2,talk:0,blink:9,jump:{},eat:id==='party',dance:drum||id==='party'||id==='tanuki',wear:{items:[],counts:[]}})).filter(Boolean); if(drum) sc.props=[{n:'drum',x:281,y:-112,beat:true}]; if(id==='all') sc.props.push({n:'tanuki_q1',x:246,y:-128},{n:'fox_q1',x:376,y:-126},{n:'ghost_q1',x:110,y:-150},{n:'snow_q1',x:500,y:-150},{n:'tengu_q1',x:180,y:-158},{n:'kasa_q1',x:430,y:-158}); if(id==='party') for(let i=0;i<9;i++) addCrowd('tanuki',{eat:true,x:rnd(60,280),tx:rnd(60,280),gy:250+i}); if(id==='star') sc.boss=2; layout();
  const lose=['gate','party','coins'].includes(id), f=$('#fin'); f.innerHTML=`<h1>${E[1]}</h1><div class="fb"><div><b>${E[2]}</b><p>${E[3]}</p></div>${first?'<span class="newE">NEW!</span>':''}<span class="cnt">Endings ${SAVE.ends.length} / ${ENDS.length}</span></div>`; const bt=el('div','btns'), a=el('button','big',lose?'夜を えらんで もう一回':'タイトルへ'), b=el('button','big alt','アルバム'); a.onclick=()=>{ Sound.tap(); home(); if(lose) nightMenu() }; b.onclick=()=>{ Sound.tap(); home(); album() }; bt.append(b,a); f.querySelector('.fb').append(bt); f.hidden=false; lose?Sound.uhoh():Sound.good(); if(drum) Sound.drums(); if(id==='gate') Sound.thud(); if(['coins','tanuki'].includes(id)) for(let i=0;i<40;i++) setTimeout(()=>sc.parts.push({k:'leaf',x:rnd(40,640),y:-10,vx:rnd(-20,20),vy:rnd(10,40),r:rnd(0,6),vr:rnd(-3,3),life:3,t:0,s:.4}),i*160); }

/* ---------- Long Night: rules change every six guests, three slips and it's over ---------- */
async function longNight(daily){ run++; const me=run; hideAll(); mode='play'; W=newW(9); const N=LONG, d=new Date(), day=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`, r=daily?Rules.seed(d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()):Math.random;
  S={n:9,N,lan:0,steps:0,i:-1,log:[],asks:0,late:0,slipsN:0,earned:0,took:[],back:9,inside:0,free:0,review:[],max:N.moon,rules:[],label:'∞',score:0,queue:[]}; let last=[], part=0;
  scene(3); layout(); Sound.tempo(.27); $('#hud').hidden=false; $('#desk').hidden=false; $('#nightName').textContent='Long'; $('#hudPic').src=cut('i_medal'); $('#slips').hidden=false; $('#moonTrack').hidden=false; setCoins(); drawSlips();
  while(me===run&&S.slipsN<3){ part++; const NN={...N,rules:part>1?[...N.rules,N.rules2]:N.rules}; S.rules=Rules.pickRules(NN,last,r); last=S.rules.map(x=>x.id); const q=Rules.night(9,6,S.rules,{N:{...N},all:Rules.whos(5)},r); S.queue=q; S.total=6; S.i=-1; S.steps=0; moonTo(); deskFor(N,9);
    await card(`<h2>${part>1?'New rules!':daily?'Today’s night':'Long Night'}</h2><div class="rl">${S.rules.map(x=>`<b>${x.text}</b>`).join('')}</div><p>${part>1?'まだまだ つづくぞ！':'まちがい 3つで おしまい。なん人 できるかな？'}</p>`); if(me!==run) return;
    while(me===run&&S.slipsN<3){ S.i++; if(S.i>=6) break; await turn(me); setCoins(); } }
  if(me!==run) return; const best=S.score>SAVE.best; if(best) SAVE.best=S.score; if(daily){ if(SAVE.day!==day){ SAVE.day=day; SAVE.dayBest=0 } SAVE.dayBest=Math.max(SAVE.dayBest,S.score) } store(); hush(); const e=$('#end'), p=el('div','panel',`<h2>${daily?'Today’s night':'Long Night'}</h2><div class="sum">${icon('medal',84)}${S.score}</div><div class="msg">${best?'<span class="gold">新きろく！</span>':`さいこう ${SAVE.best}`}</div>`);
  if(S.review.length) p.append(el('div','rev',S.review.slice(-2).map(([a,b])=>`<div><span>${a}</span><em>${b}</em></div>`).join(''))); const bt=el('div','btns'), a=el('button','big','もう一回'), b=el('button','big alt','タイトルへ'); a.onclick=()=>{ Sound.tap(); longNight(daily) }; b.onclick=()=>{ Sound.tap(); home() }; bt.append(b,a); p.append(bt); e.innerHTML=''; e.append(p); e.hidden=false; best?Sound.good():Sound.light(3); }

/* ---------- moving papers around the desk (from Night 6) ---------- */
let mv=null, movedAt=-1e9, zTop=10; const justMoved=()=>performance.now()-movedAt<300;
function front(d){ d.style.zIndex=++zTop; if(zTop>27){ const D=[$('#book'),P.paper,P.card].sort((a,b)=>(+a.style.zIndex||0)-(+b.style.zIndex||0)); D.forEach((e,i)=>e.style.zIndex=10+i); zTop=12 } }
function place(d,x,y){ d._x=x; d._y=y; d.style.translate=`${x}px ${y}px` }
$('#desk').addEventListener('pointerdown',e=>{ if(!S||!S.N.id||held||dragging) return; const d=e.target.closest('#book,#paper,#idc'); if(!d) return; front(d); const [x,y]=pt(e), r=d.getBoundingClientRect(), s=stage.getBoundingClientRect(), z=stage._s; mv={d,id:e.pointerId,x,y,ox:d._x||0,oy:d._y||0,l:(r.left-s.left)/z,t:(r.top-s.top)/z,w:r.width/z,h:r.height/z,on:false} });
addEventListener('pointermove',e=>{ if(!mv||e.pointerId!==mv.id) return; const [x,y]=pt(e); let dx=x-mv.x, dy=y-mv.y; if(!mv.on){ if(Math.hypot(dx,dy)<12) return; mv.on=true; mv.d.classList.add('mv'); Sound.paper(); clearTimeout(hintT); $('#hint').hidden=true } dx=clamp(dx,60-mv.l-mv.w/2,1300-mv.l-mv.w/2); dy=clamp(dy,190-mv.t,H-60-mv.t); place(mv.d,mv.ox+dx,mv.oy+dy); if(mv.d===P.paper&&!P.ask.hidden) P.ask.style.translate=P.paper.style.translate });
['pointerup','pointercancel'].forEach(v=>addEventListener(v,e=>{ if(!mv||e.pointerId!==mv.id) return; if(mv.on) movedAt=performance.now(); mv.d.classList.remove('mv'); mv=null }));

/* ---------- picking up stamps: tap then tap, or drag ----------
   The whole invitation is the target. OK goes in its box and TANUKI! snaps to the nearest line.
   A stamp used while the game is still busy is remembered and lands as soon as it can. */
let held=null, dragging=null, pending=null, zoom=1;
const isBusy=()=>stage.classList.contains('busy');
function hold(k){ held=k; stage.classList.toggle('held-ok',k==='ok'); stage.classList.toggle('held-no',k==='no'); stage.classList.toggle('held-nay',k==='nay'); document.querySelectorAll('.stamp').forEach(s=>s.classList.toggle('up',s.dataset.k===k)); }
const pt=e=>{const r=stage.getBoundingClientRect(); return [(e.clientX-r.left)/stage._s,(e.clientY-r.top)/stage._s]};
function nearest(y){ let best=null,d=1e9; for(const b of P.lines.children){ const r=b.getBoundingClientRect(), v=Math.max(r.top-y,y-r.bottom,0)+Math.abs((r.top+r.bottom)/2-y)*.01; if(v<d){d=v;best=b} } return best; }
/* pts: the finger and the foot of the stamp; either one touching the paper (or close to it) counts */
const onSeal=(x,y)=>{ if(!S||!S.N.seal||P.seal.hidden) return false; const r=P.seal.getBoundingClientRect(), m=10*stage._s; return x>r.left-m&&x<r.right+m&&y>r.top-m&&y<r.bottom+m };
function hit(k,pts){ if(k==='no'&&pts.some(([x,y])=>onSeal(x,y))) return P.seal; const r=P.paper.getBoundingClientRect(), m=46*stage._s; const p=pts.find(([x,y])=>x>r.left-m&&x<r.right+m&&y>r.top-m&&y<r.bottom+m); if(!p) return null; return k==='no'?nearest(p[1]):P.ok; }
function foot(s,e){ const r=s.getBoundingClientRect(); return [[e.clientX,e.clientY],[r.left+r.width/2,r.bottom-r.height*.12]]; }
const settle=s=>{ s.classList.remove('drag'); s.style.transform='' };
function useStamp(k,t){ if(!t) return; if(isBusy()){ pending={k,i:k==='no'?+t.dataset.i:-1,g:S.g}; hold(k); return } stampOn(k,t); }
function flushStamp(){ if(!pending||isBusy()) return; const p=pending; pending=null; if(!S||p.g!==S.g||!shown()) { hold(null); return } stampOn(p.k,p.k==='no'?(p.i===Rules.SEAL?P.seal:P.lines.children[p.i]):P.ok); }
const shown=()=>!/gone|away/.test(P.paper.className), ready=()=>S&&S.g&&shown()&&!S.done;
document.querySelectorAll('.stamp').forEach(s=>{
  s.addEventListener('pointerdown',e=>{ e.preventDefault(); if(dragging) return; Sound.start(); try{s.setPointerCapture(e.pointerId)}catch(_){} const [x,y]=pt(e); pending=null; dragging={s,id:e.pointerId,k:s.dataset.k,x,y,moved:false,was:held===s.dataset.k}; if(!dragging.was) Sound.lift(); hold(s.dataset.k); });
});
addEventListener('pointermove',e=>{ const d=dragging; if(!d||e.pointerId!==d.id) return; const [x,y]=pt(e), dx=x-d.x, dy=y-d.y; if(!d.moved&&Math.hypot(dx,dy)<14) return; d.moved=true; d.s.classList.add('drag'); d.s.style.transform=`translate(${dx/zoom}px,${dy/zoom-20}px)`; const t=ready()&&hit(d.k,foot(d.s,e)); [P.ok,P.seal,...P.lines.children].forEach(b=>b.classList.toggle('over-t',b===t)); });
function drop(e){ const d=dragging; if(!d||e.pointerId!==d.id) return; dragging=null; document.querySelectorAll('.over-t').forEach(b=>b.classList.remove('over-t'));
  const [x,y]=pt(e); if(!d.moved&&Math.hypot(x-d.x,y-d.y)>=14) d.moved=true; // a flick too quick to report a move
  if(!d.moved){ if(d.was) hold(null); return } // a tap: stays in the hand
  const t=e.type==='pointerup'&&ready()&&hit(d.k,foot(d.s,e)); if(t){ settleTo=d.s; useStamp(d.k,t); if(isBusy()&&pending) settle(d.s); return }
  settle(d.s); if(S&&S.g&&!ready()&&e.type==='pointerup'&&y<H-20&&x<930) return; // guest still arriving: keep it in the hand
  hold(null); }
let settleTo=null; addEventListener('pointerup',drop); addEventListener('pointercancel',drop);
document.querySelectorAll('.stamp').forEach(s=>s.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); hold(held===s.dataset.k?null:s.dataset.k) } }));
/* stamp in hand, then tap anywhere on the invitation */
P.paper.addEventListener('pointerdown',e=>{ if(!held||dragging||!ready()) return; e.preventDefault(); e.stopPropagation(); const k=held; useStamp(k,hit(k,[[e.clientX,e.clientY]])); stampedAt=performance.now(); },true);
let stampedAt=-1e9;
async function press(k,t){ const s=document.querySelector(`.stamp[data-k=${k}]`), r=t.getBoundingClientRect(), b=s.parentNode.getBoundingClientRect(), z=stage._s; const x=(r.left+r.width/2-b.left)/z/zoom-102, y=(r.top+r.height/2-b.top)/z/zoom-166; s.classList.remove('up','drag'); s.style.transform=`translate(${x}px,${y-46}px)`; s.style.zIndex=50; await wait(120); s.classList.add('press'); s.style.transform=`translate(${x}px,${y+4}px)`; await wait(80); setTimeout(()=>{ s.style.transform=`translate(${x}px,${y-60}px)`; setTimeout(()=>{ s.classList.remove('press'); s.style.transform=''; s.style.zIndex='' },160/FAST()) },150/FAST()); hold(null); }
P.lines.addEventListener('click',e=>{ const b=e.target.closest('.line'); if(!b||isBusy()||hinted||justMoved()||performance.now()-stampedAt<350) return; if(e.target.closest('.ask')){ Sound.tap(); answer(S.g.lines[b.dataset.i],b); return } if(held==='no'){ stampOn('no',b); return } if(held) hold(null); tapLine(b); });
P.lines.addEventListener('keydown',e=>{ if(e.target.classList.contains('ask')&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); e.target.click() } });
P.ok.addEventListener('click',()=>{ if(isBusy()||justMoved()||performance.now()-stampedAt<350) return; if(held==='ok') stampOn('ok',P.ok); else { const s=$('#stOk'); s.classList.add('new'); setTimeout(()=>s.classList.remove('new'),700) } });
/* hold a word to see its picture */
let hintT, hinted=false; $('#desk').addEventListener('pointerdown',e=>{ const w=e.target.closest('.w'); hinted=false; clearTimeout(hintT); if(!w||held) return; hintT=setTimeout(()=>{ hinted=true; const r=w.getBoundingClientRect(), q=stage.getBoundingClientRect(), hEl=$('#hint'); hEl.innerHTML=icon(w.dataset.w); hEl.style.left=(r.left+r.width/2-q.left)/stage._s+'px'; hEl.style.top=(r.top-q.top)/stage._s-8+'px'; hEl.hidden=false; Sound.tap() },380) });
['pointerup','pointercancel'].forEach(v=>addEventListener(v,()=>{ clearTimeout(hintT); $('#hint').hidden=true; if(hinted) setTimeout(()=>hinted=false,60) }));
['pointermove','pointerdown'].forEach(v=>addEventListener(v,e=>{ if($('#dark').hidden) return; const [x,y]=pt(e); $('#dark').style.setProperty('--x',x+'px'); $('#dark').style.setProperty('--y',y+'px') }));
addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- menus ---------- */
function hideAll(){ pending=null; dragging=null; ['#title','#card','#slip','#end','#bossSay','#guestSay','#hud','#desk','#coinBtn','#dark','#fin','#menu'].forEach(s=>$(s).hidden=true); hold(null); lock(false); }
function home(){ run++; hideAll(); mode='title'; Object.assign(sc,{guest:null,queue:[],crowd:[],fly:[],fx:null,waif:false,end:null,props:[],deco:[],season:'petal',title:['kappa','fox','tanuki','kasa','tengu'].map((w,i)=>({who:w,dx:(i-2)*118,x:i,y:i===2?0:0,eyes:i===2?'happy':'open',mouth:i===2?2:i===3?1:0,talk:0,blink:rnd(1,4),jump:{},wear:{items:[],counts:[]}}))}); layout(); titleBtns(); Sound.tempo(.3); $('#title').hidden=false; }
const IS={on:'<svg viewBox="0 0 24 24"><path d="M3 9h5l6-5v16l-6-5H3z" fill="#2b1a22"/><path d="M17 8q4 4 0 8M19.5 5.5q7 6.500 0 13" fill="none" stroke="#2b1a22" stroke-width="2.2"/></svg>',off:'<svg viewBox="0 0 24 24"><path d="M3 9h5l6-5v16l-6-5H3z" fill="#2b1a22"/><path d="M17 9l6 6M23 9l-6 6" stroke="#b8323a" stroke-width="2.6"/></svg>',home:'<svg viewBox="0 0 24 24"><path d="M12 3L2 12h3v9h5v-6h4v6h5v-9h3z" fill="#2b1a22"/></svg>'};
const snd=()=>$('#btnSound').innerHTML=Sound.muted?IS.off:IS.on; $('#btnHome').innerHTML=IS.home; snd();
$('#btnSound').onclick=()=>{ Sound.start(); Sound.toggle(); snd() }; $('#btnHome').onclick=()=>{ Sound.tap(); home() };
const nb=(t,sub,f,c='')=>{ const b=el('button','nb '+c,`<b>${t}</b>${sub}`); b.onclick=()=>{ Sound.start(); Sound.thud(); f() }; return b };
function titleBtns(){ const box=$('#titleBtns'); box.innerHTML=''; const go=SAVE.last>=0, a=el('button','big',go?`つづき<small>Night ${SAVE.last+1}</small>`:'スタート'); a.id='play'; a.onclick=()=>{ Sound.start(); Sound.thud(); go?startNight(SAVE.last,'open'):startNight(0,'fresh') }; box.append(a);
  if(go||Object.keys(SAVE.snap).length||SAVE.all) box.append(nb('Nights','夜を えらぶ',nightMenu)); box.append(nb('Album',`${SAVE.ends.length+Object.keys(SAVE.gold).length} / 18`,album)); if(SAVE.ends.length||SAVE.all||SAVE.snap[5]) box.append(nb('Long Night',SAVE.best?`さいこう ${SAVE.best}`:'朝まで つづく',longMenu)); }
function menu(h,body,cls=''){ const m=$('#menu'); m.innerHTML=''; const p=el('div','panel '+cls,`<h2>${h}</h2>`), x=el('button','x','×'); x.setAttribute('aria-label','Close'); x.onclick=()=>{ Sound.tap(); m.hidden=true; titleBtns() }; p.append(x,body); m.append(p); m.hidden=false; Sound.paper(); return p }
function nightMenu(){ const b=el('div','ng'); NIGHTS.forEach((n,i)=>{ const s=SAVE.snap[i], open=s||SAVE.all; const t=el('button','nb'+(open?'':' lock'),`<b>${n.last?'Last night':'Night '+(i+1)}</b><span>${open?n.level:'?'}</span>${s&&i>2?`<em><img src="img/coin.png" alt="">${s.coins}${s.owe?' !':''}</em>`:''}${SAVE.gold[i]?icon('medal',30):''}`); t.onclick=()=>{ if(!open){ Sound.wrong(); return } Sound.start(); Sound.thud(); startNight(i,'open') }; b.append(t) });
  const o=el('div','opt2'), e=el('button','tog'+(SAVE.easy?' on':''),''), draw=()=>{ e.className='tog'+(SAVE.easy?' on':''); e.innerHTML=`<i>${SAVE.easy?'✓':''}</i>やさしい モード<small>まいばん ＋${PRICES.easy}コイン・月が ゆっくり</small>` }; draw(); e.onclick=()=>{ SAVE.easy=!SAVE.easy; store(); Sound.tap(); draw() };
  const c=el('button','nb wide','<b>Secret words</b>ことばで セーブ'); c.onclick=()=>{ Sound.tap(); codeMenu() }; const f=el('button','nb wide','<b>New game</b>さいしょから'); f.onclick=()=>{ Sound.start(); Sound.thud(); startNight(0,'fresh') }; o.append(e,c,f); b.append(o); menu('Nights',b); }
const ENDPIC={gate:'pon_0',party:'tanuki_eatq',coins:'leaves',end:'boss2',star:'i_medal',dance:'drum',all:'foxkid_1',tanuki:'tanuki_q1'};
function album(){ const b=el('div','al'); ENDS.forEach(([id,t,,,hint])=>{ const got=SAVE.ends.includes(id); b.append(el('div','en'+(got?'':' lock'),`<img alt="" src="${cut(ENDPIC[id])}"><span>${got?t:'“'+hint+'”'}</span>`)) }); const g=el('div','gd','<b>Gold nights</b>'+NIGHTS.map((n,i)=>`<i class="${SAVE.gold[i]?'':'off'}">${icon('medal',44)}${i+1}</i>`).join('')); b.append(g); menu('Album',b); }
function longMenu(){ const d=new Date(), day=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`, b=el('div','lgm'); const mk=(t,s,f)=>{ const x=el('button','nb wide',`<b>${t}</b>${s}`); x.onclick=()=>{ Sound.start(); Sound.thud(); f() }; b.append(x) }; mk('Today’s night',`みんな 同じ お客さん！${SAVE.day===day?`<br>きょうの さいこう ${SAVE.dayBest}`:''}`,()=>longNight(true)); mk('Random night',`毎回 ちがう お客さん${SAVE.best?`<br>さいこう ${SAVE.best}`:''}`,()=>longNight(false)); menu('Long Night',b); }
/* ---------- secret words: six words hold a whole save, so it can move to another Chromebook ---------- */
const CW=['apple','banana','strawberry','peach','carrot','onion','cucumber','soccer ball','baseball','pen','eraser','ruler','notebook','stapler','magnet','hat','ribbon','fan','bag','swim','sing','cook','dance','run','ski','jump','fly','cat','rabbit','bird','fish','drum'], GF=WISHES.map(w=>w.gift);
const sum=a=>a.reduce((n,v,i)=>(n*7+v*(i+3)+5)%31,11);
function code(n,w){ const bits=[[n,4],[Math.min(63,w.coins),6],[Math.min(3,w.pon),2],[Math.min(2,w.fr),2],[w.child||0,2],[GF.reduce((m,g,i)=>m|(w.gifts.includes(g)?1<<i:0),0),5],[w.owe?1:0,1],[Math.min(2,w.found),2],[SAVE.easy?1:0,1]]; let v=0; bits.forEach(([x,b])=>v=v*2**b+x); const a=[]; for(let i=0;i<5;i++){ a.unshift(v%32); v=Math.floor(v/32) } return [...a,sum(a)].map(i=>CW[i]) }
function uncode(ws){ const a=ws.map(w=>CW.indexOf(w)); if(a.length!==6||sum(a.slice(0,5))!==a[5]) return null; let v=a.slice(0,5).reduce((n,x)=>n*32+x,0); const out=[1,2,1,5,2,2,2,6,4].map(b=>{ const x=v%2**b; v=Math.floor(v/2**b); return x }), [easy,found,owe,gf,child,fr,pon,coins,n]=out; if(n>9) return null; return {n,easy:!!easy,W:{...newW(n),coins,pon,fr,child,found,owe:owe?GATE[Math.max(3,n-1)]:0,gifts:GF.filter((g,i)=>gf>>i&1)}} }
function codeMenu(){ const b=el('div','cm'), n=SAVE.last>=0?SAVE.last:Math.max(-1,...Object.keys(SAVE.snap).map(Number)), ws=n>=0&&SAVE.snap[n]?code(n,SAVE.snap[n]):null, got=[]; if(ws) b.append(el('div','cw',`<small>Night ${n+1} の ことば（ノートに 書こう）</small>${ws.map(w=>`<b>${w}</b>`).join('')}`));
  const slots=el('div','cs'), pad=el('div','cp'), msg=el('small','','ことばの 絵を 6つ タップすると、つづきから できるよ'); const draw=()=>{ slots.innerHTML=Array.from({length:6},(_,i)=>`<i>${got[i]?icon(got[i],52):''}</i>`).join('') }; draw(); slots.onclick=()=>{ got.pop(); Sound.tap(); draw() };
  CW.forEach(w=>{ const k=el('button','',icon(w,46)); k.setAttribute('aria-label',w); k.onclick=()=>{ if(got.length>5) return; Sound.tap(); got.push(w); draw(); if(got.length===6){ const r=uncode(got); if(r){ SAVE.snap[r.n]=r.W; SAVE.last=r.n; SAVE.easy=r.easy; store(); Sound.good(); setTimeout(()=>startNight(r.n,'open'),500) } else { Sound.wrong(); msg.textContent='あれ？ ことばを もう一度 たしかめてね'; setTimeout(()=>{ got.length=0; draw() },700) } } }; pad.append(k) }); b.append(msg,slots,pad); menu('Secret words',b,'sm'); }
/* teachers: hold the title for two seconds to open every night */
{ let h; const T=$('#title h1'); T.addEventListener('pointerdown',()=>{ h=setTimeout(()=>{ SAVE.all=!SAVE.all; store(); Sound.start(); Sound.good(); titleBtns() },2000) }); ['pointerup','pointerleave','pointercancel'].forEach(v=>T.addEventListener(v,()=>clearTimeout(h))); }

Promise.all([load(window.localAtlas||'img/atlas.png'),load('img/festival.png'),load('img/desk.png'),document.fonts?document.fonts.load('700 20px Jersey').catch(()=>{}):0]).then(([a,b,c])=>{ atlas=a; festival=b; deskImg=c; $('#moonDots').innerHTML=Array.from({length:16},(_,i)=>`<i style="left:${20+i*13.9}px"></i>`).join(''); stage.style.setProperty('--heart',`url(${cut('heart')})`); home(); requestAnimationFrame(frame); window.__game={sc,get S(){return S},get W(){return W},set W(v){W=v},get SAVE(){return SAVE},stampOn,P,startNight,ending,longNight,bills:()=>bills(run),code,uncode,isBusy}; });
})();
