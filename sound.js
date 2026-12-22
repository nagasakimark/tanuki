/* All sound is made in the browser: babble voices, stamps, chimes and a soft festival tune. */
(function(){
let ac,master,mus,muted=false;
try{muted=localStorage.getItem('tt-mute')==='1'}catch(e){}
const S={get muted(){return muted}};
S.start=()=>{ if(!ac){ try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    master=ac.createGain(); master.gain.value=muted?0:.8; const c=ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination);
    mus=ac.createGain(); mus.gain.value=.16; mus.connect(master); tune(); }
  if(ac.state==='suspended') ac.resume(); };
S.toggle=()=>{ muted=!muted; try{localStorage.setItem('tt-mute',muted?'1':'0')}catch(e){} if(master) master.gain.setTargetAtTime(muted?0:.8,ac.currentTime,.03); return muted; };
function env(g,t,a,p,d){ g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(p,t+a); g.gain.exponentialRampToValueAtTime(.0001,t+a+d); }
function osc(type,f,t,d,p,out,f2,a=.006){ const o=ac.createOscillator(),g=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); env(g,t,a,p,d); o.connect(g); g.connect(out||master); o.start(t); o.stop(t+a+d+.05); }
let nb; function noise(t,d,p,type,f,q=1,out,f2){ if(!nb){ nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const x=nb.getChannelData(0); for(let i=0;i<x.length;i++) x[i]=Math.random()*2-1; }
  const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(); s.buffer=nb; b.type=type; b.frequency.setValueAtTime(f,t); if(f2) b.frequency.exponentialRampToValueAtTime(f2,t+d); b.Q.value=q; env(g,t,.004,p,d); s.connect(b); b.connect(g); g.connect(out||master); s.start(t,Math.random()*.5); s.stop(t+d+.1); }
const now=()=>ac?ac.currentTime:0, on=f=>(...a)=>{ if(ac) f(...a) };
S.paper=on(()=>{ const t=now(); noise(t,.16,.22,'bandpass',2600,.7,0,1200); noise(t+.09,.1,.14,'bandpass',3600,.8); });
S.tap=on(()=>osc('triangle',520,now(),.06,.16,0,700));
S.lift=on(()=>{ osc('triangle',240,now(),.09,.2,0,420); });
S.thud=on(()=>{ const t=now(); osc('sine',150,t,.26,.95,0,42,.002); noise(t,.07,.6,'lowpass',900); noise(t+.02,.12,.18,'bandpass',1800,.6); });
S.poof=on(()=>{ const t=now(); noise(t,.5,.5,'lowpass',2400,.5,0,240); [0,.07,.14,.21].forEach((d,i)=>osc('sine',700+i*220,t+d,.12,.1)); });
S.good=on(()=>{ const t=now(); [659,784,988,1319].forEach((f,i)=>{ osc('triangle',f,t+i*.07,.35,.17); osc('sine',f*2,t+i*.07,.25,.05); }); });
S.light=on(i=>{ const s=[523,587,659,784,880,1047,1175,1319]; osc('triangle',s[(i||0)%8],now(),.35,.13); osc('sine',s[(i||0)%8]*2,now(),.3,.04); });
S.wrong=on(()=>{ const t=now(); osc('triangle',330,t,.14,.22,0,262); osc('triangle',247,t+.14,.24,.2,0,196); });
S.uhoh=on(()=>{ const t=now(); osc('square',392,t,.14,.08); osc('square',277,t+.2,.34,.08,0,247); osc('sine',196,t+.2,.4,.2); });
S.moon=on(()=>{ osc('sine',880,now(),.5,.08,0,660); });
S.step=on(()=>noise(now(),.05,.1,'lowpass',500));
S.munch=on(()=>{ for(let i=0;i<3;i++) noise(now()+i*.2,.08,.22,'bandpass',1300+i*200,1.4); });
S.coin=on(()=>{ const t=now(); [1568,2093,1760].forEach((f,i)=>{ osc('triangle',f,t+i*.05,.16,.13); osc('square',f*1.5,t+i*.05,.05,.025) }) });
S.lion=on(()=>{ const t=now(); for(let i=0;i<7;i++){ osc('sawtooth',95+(i%2)*25,t+i*.36,.24,.22,0,60,.02); noise(t+i*.36+.18,.05,.5,'bandpass',1500,2) } });
S.wind=S.hats=on(()=>{ const t=now(); noise(t,2.4,.6,'bandpass',420,1.2,0,1500); noise(t+.4,2,.3,'highpass',1800,.6) });
S.rain=on(()=>{ const t=now(); for(let i=0;i<6;i++) noise(t+i*.45,.6,.26,'highpass',2600,.5); osc('sawtooth',62,t+.2,1.2,.35,0,34,.03); noise(t+.2,1,.5,'lowpass',220) });
S.toss=on(()=>{ const t=now(); for(let i=0;i<7;i++) osc('sine',900-i*30,t+i*.34,.26,.2,0,240) });
S.pop=on(()=>{ const t=now(); osc('sine',300,t,.3,.1,0,70); noise(t+.02,.5,.12,'highpass',2400,.5) });
S.drums=on(()=>{ const t=now(); for(let b=0;b<8;b++) [0,.4,.6,.8,1.2].forEach((d,i)=>{ osc('sine',i%2?130:92,t+b*1.6+d,.3,.7,0,46,.002); noise(t+b*1.6+d,.05,.2,'lowpass',700) }) });
S.fish=on(()=>{ const t=now(); for(let i=0;i<8;i++){ noise(t+i*.28,.16,.4,'bandpass',900+i*90,1.2,0,300); osc('sine',420+i*40,t+i*.28,.12,.14,0,900) } });
S.bell=on(()=>{ const t=now(); for(let i=0;i<6;i++) [262,524,713,1100].forEach((f,k)=>osc('sine',f*(1+i*.003),t+i*.45,.9,.2/(k+1),0,0,.002)) });
/* --- babble: a buzzy voice pushed through two mouth-shaped filters --- */
const V={ kappa:{f:175,type:'sawtooth',k:.95,sp:1}, fox:{f:300,type:'triangle',k:1.25,sp:1.05}, kasa:{f:410,type:'square',k:1.4,sp:1.25}, cat:{f:345,type:'sawtooth',k:1.3,sp:1.1}, ghost:{f:210,type:'sine',k:1.05,sp:.7}, snow:{f:370,type:'triangle',k:1.35,sp:.95}, pon:{f:430,type:'sawtooth',k:1.45,sp:1.3}, foxkid:{f:460,type:'triangle',k:1.5,sp:1.15}, tengu:{f:108,type:'sawtooth',k:.82,sp:.85},
  tanuki:{f:235,type:'sawtooth',k:1.1,sp:1.35}, boss:{f:128,type:'square',k:.9,sp:1.1}, me:{f:255,type:'triangle',k:1.12,sp:1.1} };
const VOW=[[730,1090],[300,2200],[320,900],[500,1800],[480,860]];
S.syll=s=>Math.max(1,(s.toLowerCase().replace(/[^a-z ]/g,'').replace(/e\b/g,'').match(/[aeiouy]+/g)||[1]).length);
S.id=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
S.say=(who,text,o={})=>{ if(!ac) return 0; const id=S.id(text);
  if(id&&(window.VOICES||[]).includes(id)){ const a=new Audio(`voice/${id}.mp3`); a.muted=muted; a.play().catch(()=>{}); return Math.max(.8,S.syll(text)*.24); }
  const v=V[who]||V.me, n=o.n||S.syll(text), step=.145/v.sp; let t=now()+.02;
  for(let i=0;i<n;i++){ const e=i/(Math.max(1,n-1)), last=i===n-1, d=step*(last?1.6:.92)*(.88+Math.random()*.24);
    let p=v.f*(1+.09*Math.sin(i*2.1)+.05*(Math.random()-.5)); p*= o.ask? 1+.32*e*e : 1.06-.14*e; if(o.happy) p*=1.12;
    const os=ac.createOscillator(), g=ac.createGain(), mix=ac.createGain(); os.type=v.type; os.frequency.setValueAtTime(p*.94,t); os.frequency.linearRampToValueAtTime(p*(last&&o.ask?1.18:1),t+d*.6);
    const a=VOW[Math.floor(Math.random()*5)], b=VOW[Math.floor(Math.random()*5)];
    [0,1].forEach(j=>{ const f=ac.createBiquadFilter(); f.type='bandpass'; f.Q.value=j?7:5; f.frequency.setValueAtTime(a[j]*v.k*.8,t); f.frequency.linearRampToValueAtTime(a[j]*v.k,t+d*.3); f.frequency.linearRampToValueAtTime((a[j]*.6+b[j]*.4)*v.k,t+d); const m=ac.createGain(); m.gain.value=j?.75:1.1; os.connect(f); f.connect(m); m.connect(mix); });
    const dry=ac.createGain(); dry.gain.value=.1; os.connect(dry); dry.connect(mix);
    g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.5,t+.018); g.gain.setValueAtTime(.5,t+d*.55); g.gain.exponentialRampToValueAtTime(.0001,t+d);
    mix.connect(g); g.connect(master); os.start(t); os.stop(t+d+.03);
    const c=Math.random(); if(c<.35) noise(t-.012,.03,.12,'bandpass',[900,1800,3200][i%3],1.2); else if(c<.5) noise(t-.02,.06,.07,'highpass',3500);
    t+=step*(last?1.6:1); }
  return t-now(); };
/* --- quiet original festival tune --- */
let T=.3; S.tempo=v=>{T=v}; let bar=0; function tune(){ const sc=[293.7,329.6,440,493.9,587.3,659.3,880]; let nt=ac.currentTime+.4;
  const mel=[4,-1,5,4,2,-1,3,2, 1,-1,2,3,4,-1,-1,-1, 5,-1,6,5,4,-1,3,4, 2,-1,1,2,0,-1,-1,-1];
  setInterval(()=>{ if(ac.state!=='running') { nt=ac.currentTime+.2; return; } while(nt<ac.currentTime+.6){ const i=bar%32, n=mel[i], t=nt;
      if(n>=0&&(bar%128<64||bar%4<2)){ osc('triangle',sc[n],t,.55,.32,mus); osc('sine',sc[n]*2.01,t,.2,.08,mus); }
      if(bar%128>=64&&n>=0&&i%2===0){ osc('sine',sc[n]*2,t,.5,.12,mus,0,.05); }
      if(i%8===0) osc('sine',96,t,.5,.8,mus,52,.003); if(i%8===5||i%16===14) osc('sine',120,t,.25,.4,mus,70,.003); if(i%4===2) noise(t,.03,.12,'highpass',5000,1,mus);
      bar++; nt+=T; } },150); }
window.Sound=S;
})();
