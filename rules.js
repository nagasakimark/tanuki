/* Guests, rules, lines and answers. No drawing in here, so it can be tested by itself. */
(function(){
const pick=(a,r)=>a[Math.floor(r()*a.length)], shuffle=(a,r)=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a };
const an=w=>/^[aeiou]/.test(w)?'an ':'a ', clash=(a,b)=>CONFUSE.some(p=>p.includes(a)&&p.includes(b));
const G={SEAL:99}, CARD={name:1,bday:1,fav:1,up:1,bed:1};
G.shuffle=shuffle; G.pick=pick; G.isCard=l=>!!CARD[l.t];
G.ord=n=>n+((n%100>10&&n%100<14)?'th':['th','st','nd','rd'][n%10]||'th');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
G.isBad=l=> CARD[l.t] ? l.seen!==undefined&&!same(l.seen,l.v) : l.t==='item' ? !!((l.seenColor&&l.seenColor!==l.color)||(l.seenObj&&l.seenObj!==l.obj)) : l.t==='count' ? !!(l.seen&&l.seen!==l.n) : !!l.bad;
G.text=l=>({ item:()=>`${l.color} ${l.obj}`, count:()=>`${NUM[l.n]} ${l.obj}`, note:()=>l.text,
  name:()=>`My name is ${NAMES[l.v][0]}.`, bday:()=>`My birthday is ${MONTHS[l.v[0]]} ${G.ord(l.v[1])}.`, fav:()=>`I like ${l.v}.`, up:()=>`I get up at ${NUM[l.v]}.`, bed:()=>`I go to bed at ${NUM[l.v]}.`,
  like:()=>l.pos?`I like ${l.obj}.`:`I don’t like ${l.obj}.`, have:()=>l.pos?`I have ${an(l.obj)}${l.obj}.`:`I don’t have ${an(l.obj)}${l.obj}.`, can:()=>l.pos?`I can ${l.obj}.`:`I can’t ${l.obj}.` })[l.t]();
G.sentence=l=>l.t==='item'?`I have ${an(l.color)}${l.color} ${l.obj}.`:l.t==='count'?`I have ${NUM[l.n]} ${l.obj}.`:G.text(l);
G.canAsk=l=>l.t==='like'||l.t==='have'||l.t==='can';
G.question=l=>l.t==='like'?`Do you like ${l.obj}?`:l.t==='can'?`Can you ${l.obj}?`:`Do you have ${an(l.obj)}${l.obj}?`;
G.truth=l=>l.bad?!l.pos:l.pos;                       // everyone answers honestly
G.answer=l=>l.t==='can'?(G.truth(l)?'Yes, I can.':'No, I can’t.'):(G.truth(l)?'Yes, I do.':'No, I don’t.');
G.guilty=g=>{ const i=g.lines.findIndex(G.isBad); return i<0&&g.badSeal?G.SEAL:i };
G.sealName=s=>`${an(s.color)}${s.color} ${s.animal}`;
/* does this guest break rule R?  how: 'real' = what they are and carry, 'claim' = what the invitation says */
G.hits=(R,g,how='real')=> R.t==='who' ? g.who===R.who : g.lines.some(l=>{
  if(R.t==='item'){ if(l.t!=='item') return false; const o=how==='real'?(l.seenObj||l.obj):l.obj, c=how==='real'?(l.seenColor||l.color):l.color; return o===R.obj&&(!R.color||c===R.color) }
  return l.t===R.t&&l.obj===R.obj&&(R.t==='count'||(how==='real'?G.truth(l):l.pos)) });
G.broken=(rules,g)=>rules.findIndex(R=>G.hits(R,g));
/* the big tanuki: same thing in hand AND the same fact as the poster */
const has=(it,g)=>g.lines.some(l=>l.t==='item'&&(l.seenObj||l.obj)===it.obj&&(l.seenColor||l.color)===it.color);
G.wanted=(P,g)=>!!P&&has(P.item,g)&&g.lines.some(l=>l.t===P.fact.t&&l.obj===P.fact.obj&&G.truth(l)===P.fact.pos);
/* t tanuki, b breaks a rule, g good, w the wanted tanuki, x no invitation; child and pon have no right answer */
G.kind=(rules,g)=>g.child?'child':g.pon?'pon':g.noInv?'x':g.wanted?'w':G.guilty(g)>=0?'t':G.broken(rules,g)>=0?'b':'g';
G.right=k=>({t:'no',w:'no',b:'nay',x:'nay',child:'nay',g:'ok'})[k];
const LK=N=>N.like||POOL.like;
/* three questions to choose from: the right one, the same verb about something else, and a different verb */
G.choices=(N,l,r)=>{ const other=(t,not)=>pick((t==='like'?LK(N):POOL[t]).filter(x=>x!==not&&x!=='magnet'),r), q=(t,o)=>({t,obj:o,pos:r()<.5});
  const a=q(l.t,other(l.t,l.obj)), b=l.t==='like'?(['carrots','onions','cucumbers','bananas'].includes(l.obj)?q('have',l.obj):q('can',other('can'))):l.t==='have'?q('like',other('like')):q('like',other('like'));
  return shuffle([l,a,b],r) };
G.oddQuestion=q=>q.t==='have'&&/s$/.test(q.obj)?`Do you have ${q.obj}?`:G.question(q);
/* word tiles for building the question, with one tile too many */
G.tiles=(l,r)=>{ const w=G.question(l).replace('?','').split(' '); if(l.t==='have') w.splice(3,2,w[3]+' '+w[4]); w[w.length-1]+='?'; return {words:w,tiles:shuffle([...w,l.t==='can'?'Do':'Can'],r)} };

const newCard=r=>{ const up=5+Math.floor(r()*4); return {name:Math.floor(r()*NAMES.length),bday:[1+Math.floor(r()*12),1+Math.floor(r()*28)],fav:pick(POOL.color,r),up,bed:up+2+Math.floor(r()*(11-up))} };
function wrongClaim(t,c,r){ const v=c[t];
  if(t==='name') return v^1;
  if(t==='bday'){ if(r()<.75){ let m; do m=1+Math.floor(r()*12); while(m===v[0]); return [m,v[1]] } let d; do d=1+Math.floor(r()*28); while(Math.abs(d-v[1])<3||(d%10===v[1]%10)); return [v[0],d] }
  if(t==='fav') return pick(POOL.color.filter(x=>x!==v&&!clash(x,v)),r);
  if(r()<.5) return t==='up'?c.bed:c.up; let h; do h=5+Math.floor(r()*8); while(h===v); return h; }

function make(N,o,r){
  const weak=o.weak&&r()<.4&&N.gen.filter(k=>k.includes(o.weak)), kinds=[...(o.kinds||pick(weak&&weak.length?weak:N.gen,r))], used=[], two=kinds.filter(k=>k==='count').length>1, cols=N.colors||POOL.color, c=N.id?newCard(r):null;
  const lines=kinds.map(t=>{ if(CARD[t]) return {t,v:c[t]};
    const pool=(t==='like'?LK(N):N[t]||(t==='item'?POOL.obj:POOL[t])).filter(x=>!used.includes(x)), obj=pick(pool,r); used.push(obj);
    return t==='item'?{t,obj,color:pick(cols,r)}:t==='count'?{t,obj,n:pick(two?[2,3,4]:[2,3,4,5],r)}:{t,obj,pos:o.pos}; });
  const g={who:pick(o.whos,r),lines}; if(c) g.card=c; if(o.seal) g.seal={...o.seal};
  if(o.force) o.force.forEach(f=>{ const i=lines.findIndex(l=>l.t===f.t); if(i>=0) lines[i]={...f} });
  const free=lines.filter(l=>!(o.force||[]).some(f=>f.t===l.t));
  if(o.want==='t'){
    if(o.seal&&!o.force&&r()<.25){ g.badSeal=true; const S=POOL.seal; if(r()<.5) g.seal.color=pick(S.color.filter(x=>x!==o.seal.color),r); else g.seal.animal=pick(S.animal.filter(x=>x!==o.seal.animal),r); return g }
    const read=free.filter(l=>G.canAsk(l)||CARD[l.t]), eyes=free.filter(l=>!G.canAsk(l)&&!CARD[l.t]), l=read.length&&(r()>.2||!eyes.length)?pick(read,r):pick(eyes,r); if(!l) return null;
    if(CARD[l.t]){ l.seen=c[l.t]; l.v=wrongClaim(l.t,c,r) }
    else if(l.t==='item'){ if(o.objToo&&r()<.3){ l.seenObj=pick(POOL.obj.filter(x=>!used.includes(x)),r); l.seenColor=l.color } else l.seenColor=pick(cols.filter(c=>c!==l.color&&!clash(c,l.color)),r) }
    else if(l.t==='count') l.seen=pick([2,3,4,5].filter(n=>n!==l.n),r); else l.bad=true; }
  if(o.want==='b'){ const R=o.rule; if(R.t==='who') g.who=R.who; else { const i=lines.findIndex(l=>l.t===R.t); if(i<0) return null; lines[i]=R.t==='item'?{t:'item',obj:R.obj,color:R.color||pick(cols,r)}:R.t==='count'?{t:'count',obj:R.obj,n:pick([2,3,4],r)}:{t:'have',obj:R.obj,pos:true} } }
  if(o.near){ const R=o.near, i=lines.findIndex(l=>l.t===R.t); if(i>=0&&R.color){ lines[i]= r()<.5?{t:'item',obj:R.obj,color:pick(cols.filter(c=>c!==R.color&&!clash(c,R.color)),r)}:{t:'item',obj:pick(POOL.obj.filter(x=>x!==R.obj),r),color:R.color} } else if(i>=0&&R.t==='have') lines[i]={t:'have',obj:R.obj,pos:false}; }
  return g; }
G.guest=(N,rules,o,r)=>{ for(let k=0;k<900;k++){ const q=k>300?{...o,rule:rules.length?pick(rules,r):null,near:null}:o, g=make(N,q,r); if(!g) continue;
    const real=rules.filter(R=>G.hits(R,g)).length, claim=rules.filter(R=>G.hits(R,g,'claim')).length, bad=g.lines.filter(G.isBad).length+(g.badSeal?1:0);
    if(new Set(g.lines.filter(l=>l.t==='item').map(l=>l.seenObj||l.obj)).size<g.lines.filter(l=>l.t==='item').length) continue;
    if(g.lines.some(l=>l.t==='count')&&g.lines.some((l,i)=>g.lines.some((m,j)=>i!==j&&l.obj&&l.obj===m.obj))) continue;
    if(o.want!=='w'&&G.wanted(o.poster,g)) continue; if(o.friend&&!o.isFriend&&has(o.friend,g)) continue;
    if(o.want==='b'? (real===1&&bad===0) : (real===0&&claim===0&&bad===(o.want==='t'?1:0))) return g; } throw new Error('no guest for '+JSON.stringify(o)); };
G.whos=ni=>WHOS.slice(0,ni+1).flat();
const roll=(N,avoid,r)=>(N.rules||[]).map(ids=>{ const a=ids.filter(i=>!avoid.includes(i)); return pick(a.length?a:ids,r) }).map(id=>({id,...RULES[id]}));
G.pickRules=(N,avoid=[],r=Math.random)=>roll(N,avoid,r);
const safeItem=(rules,r)=>{ for(;;){ const it={t:'item',obj:pick(POOL.obj,r),color:pick(POOL.color,r)}; if(!rules.some(R=>G.hits(R,{who:'',lines:[it]}))) return it } };
G.pickSeal=r=>({color:pick(POOL.seal.color,r),animal:pick(POOL.seal.animal,r)});
G.pickPoster=(N,rules,r)=>{ const t=pick(['can','like'],r); return {item:safeItem(rules,r),fact:{t,obj:pick(t==='can'?POOL.can:LK(N),r),pos:r()<.5}} };
G.pickFriend=(rules,r)=>safeItem(rules,r);
/* one night's queue. o: letter, again, rules2 (after N.mid), seal, poster, friend, child, weak */
// Pay arrears first. Only one night of debt can carry forward.
G.gatePayment=(coins,fee,owed=0)=>{
  const previous=owed||0, total=previous+fee;
  const lost=coins<previous, paid=coins>=total?total:lost?0:previous;
  return {paid, lost, carry:total-paid};
};
G.night=(ni,total,rules=[],o={},r=Math.random)=>{
  const N=o.N||NIGHTS[ni], out=[], all=o.all||G.whos(ni); let bag=[], pos=[], who='', nearDone=0; const every=[...rules,...(o.rules2||[])];
  const now=()=>o.rules2&&out.length>=N.mid?o.rules2:rules;
  const kind=g=>G.kind(g.rs||rules,g);
  const add=(want,x={})=>{ const rs=now(); if(!pos.length) pos=shuffle([true,true,false,false],r); const w=all.filter(w=>w!==who&&!rs.some(R=>R.t==='who'&&R.who===w));
    const g=G.guest(N,rs,{want,whos:w,pos:pos.pop(),objToo:ni>0||out.length>4,rule:rs.length?pick(rs,r):null,seal:o.seal,poster:o.poster,friend:o.friend,weak:o.weak,...x},r); g.rs=rs; who=g.who; out.push(g); return g; };
  (N.script||[]).forEach(s=>{ out.push({...s,lines:s.lines.map(l=>({...l}))}); who=s.who });
  const plan={}, put=(i,f)=>{ while(plan[i]) i++; plan[i]=f };
  if(o.letter&&!rules.some(R=>G.hits(R,o.letter))&&!(o.friend&&has(o.friend,o.letter))&&!G.wanted(o.poster,o.letter)) put(0,()=>{ out.push({who:o.letter.who,lines:o.letter.lines.map(l=>({...l})),card:o.letter.card||(N.id?newCard(r):undefined),seal:o.seal?{...o.seal}:undefined,letter:true,rs:rules}); who=o.letter.who });
  if(ni===2&&rules.length&&!o.again){ put(0,()=>{ add('b').boss='あっ、きまりを 見て！ NO を おそう！' }); if(rules[0].color) put(1,()=>{ add('g',{near:rules[0]}).boss='これは きまりに 入ってる？ よく 読んで！'; nearDone=1 }) }
  if(N.gag!==undefined) put(N.gag===2?4:2,()=>{ out.push(N.gag===2?{who:'kappa',gag:2,lines:[{t:'note',text:'I have an invitation!'},{t:'note',text:'I have two cucumbers!'}],card:{...newCard(r),name:10},seal:o.seal?{...o.seal}:undefined,rs:now()}:{who:'kappa',gag:N.gag,noInv:true,lines:[{t:'note',text:N.gag?'I have a fish.':'I have a cucumber.'},{t:'note',text:N.gag?'It is a big fish.':'It is for you.'}],rs:now()}); who='kappa' });
  if(o.friend) put(3+Math.floor(r()*3),()=>{ const f=add('t',{force:[o.friend],isFriend:true,kinds:['item',pick(['can','like'],r),...(N.id&&ni>8?['bday']:[])]}); f.friend=true });
  if(o.poster){ const f=o.poster.fact, k=['item',f.t,...(N.rush?['bday']:[])], a=3+Math.floor(r()*2), b=a+1+Math.floor(r()*2), first=r()<.5;
    const real=()=>{ add('w',{force:[o.poster.item,{...f}],kinds:k,whos:all.filter(w=>!now().some(R=>R.who===w)&&w!==who)}).wanted=true }, near=()=>add('g',{force:[o.poster.item,{...f,pos:!f.pos}],kinds:k}); put(a,first?near:real); put(b,first?real:near); }
  if(o.child) put(4,()=>{ out.push({who:'fox',lines:G.guest(N,now(),{want:'g',whos:['fox'],pos:true,rule:null},r).lines,parent:true,rs:now()}); out.push({who:'foxkid',child:true,lines:[],rs:now()}); who='fox' });
  if(N.twins) put(5,()=>{ let a; for(;;){ a=add('t',{seal:null}); if(a.lines.some(l=>G.isBad(l)&&l.t!=='item'&&l.t!=='count')) break; out.pop() } a.seal={...o.seal};
    const b={who:a.who,rs:a.rs,seal:{...o.seal},card:{...a.card},lines:a.lines.map(l=>{ const m={...l}; if(CARD[l.t]&&l.seen!==undefined){ m.v=l.v; delete m.seen } delete m.bad; return m }) }; a.lines.forEach(l=>{ if(CARD[l.t]&&l.seen!==undefined) b.card[l.t]=l.v }); out.pop(); const two=r()<.5?[a,b]:[b,a]; two[0].twin=1; two[1].twin=2; out.push(...two) });
  if(o.rules2) put(N.mid+1,()=>{ const R=rules[0]; if(R.t!=='item'||o.rules2.some(x=>x.obj===R.obj)) return add('b'); add('g',{force:[{t:'item',obj:R.obj,color:R.color||pick(POOL.color,r)}],kinds:['item',pick(['can','like'],r)]}).old=true });
  const mix=N.rush?['t','t','t','t','t','b','b','g','g','g']:rules.length?['t','t','t','t','b','b','b','g','g','g']:N.script?['t','g']:['t','t','g','g'];
  while(out.length<total){
    if(plan[out.length]){ const f=plan[out.length]; delete plan[out.length]; f(); continue }
    if(!bag.length) bag=shuffle(mix,r);
    let w=bag.pop(); const l3=out.slice(-3).map(kind);
    if(l3.length===3&&l3.every(k=>k===w)) w=w==='t'?'g':'t';
    const g=add(w, w==='g'&&rules.length&&nearDone<2?{near:pick(now(),r)}:{}); if(w==='g') nearDone++;
    if(N.offers){ const p=w==='b'?.6:w==='t'?.3:.25; if(r()<p) g.offer=w==='b'?'bribe':w==='t'?'leaf':'tip'; }
  }
  // A scheduled lookalike can extend a streak. Move an ordinary guest
  // ahead of it without changing the order of the special encounters.
  if(ni===9&&!o.N) for(let i=4;i<out.length;i++){
    const k=kind(out[i]);
    if(!out.slice(i-4,i).every(g=>kind(g)===k)) continue;
    const j=out.findIndex((g,n)=>n>i&&!g.friend&&!g.wanted&&g.gag===undefined&&kind(g)!==k);
    if(j>=0) out.splice(i,0,...out.splice(j,1));
  }
  return out; };
/* the same numbers for everyone on the same day */
G.seed=n=>()=>{ n|=0; n=n+0x6D2B79F5|0; let t=Math.imul(n^n>>>15,1|n); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296 };
window.Rules=G;
})();
