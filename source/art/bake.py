from more import *
from scene import *
from extra import *
ALL.update(NEW)
import json,os
GAME=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','')
OUT=GAME+'img/'
CW,CH,PX,PY=184,264,7,28
S={}
def add(n,w,h,b,**k): S[n]=sprite(w,h,b,**k)
def ch(b): return G(b,PX,PY)
for n,c in ALL.items():
    for v in (['',1] if 'extra' in c else ['']):
        add(n+('_nohat' if v==1 else ''),CW,CH,ch(c['back']()+c['body']()+c['head']()+(c['extra']() if 'extra' in c and v=='' else '')))
    for e in c['eyes']: add(f'{n}_e_{e}',CW,CH,ch(c['eyes'][e]()))
    for i in range(3): add(f'{n}_m{i}',CW,CH,ch(c['mouth'][i]()))
    add(n+'_hands',CW,CH,ch(c['hands']()))
    full=lambda e,m: ch(c['back']()+c['body']()+c['head']()+(c['extra']() if 'extra' in c else '')+c['mouth'][m]()+c['eyes'][e]()+c['hands']())
    for k,sc in[('q',.46),('s',.3)]:
        for i,(e,m) in enumerate([('open',0),('happy',2)]): S[f'{n}_{k}{i}']=sprite(CW,CH,full(e,m),scale=sc,dith=.2)
S['tanuki_eat']=sprite(CW,CH,ch(tan_back()+tan_body()+tan_head()+tan_m(2)+tanuki['eyes']['happy']()+tanuki['hands']())+G(takos(),96,140,2.2),scale=.3,dith=.2)
S['tanuki_eatq']=sprite(CW,CH,ch(tan_back()+tan_body()+tan_head()+tan_m(2)+tanuki['eyes']['happy']()+tanuki['hands']())+G(takos(),96,132,2.4),scale=.44,dith=.2)
S['tanuki_eatbig']=sprite(CW,CH,ch(tan_back()+tan_body()+tan_head()+tan_m(2)+tanuki['eyes']['happy']()+tanuki['hands']())+G(takos(),96,128,2.4))
for c in COL:
    add('hat_'+c,92,56,hat(c,46,36)); add('ribbon_'+c,68,48,ribbon(c,34,18)); add('fan_'+c,72,92,fan(c,36,34)); add('bag_'+c,62,68,bag(c))
for i in range(5): add(f'smoke{i}',140,140,smoke(i))
add('l0',16,20,lantern(0));add('l1',16,20,lantern(1));add('m0',16,20,lantern(0,1));add('m1',16,20,lantern(1,1)); S['glow']=soft(64,64,glow())
add('beam',683,58,beam());add('postL',44,320,post(True));add('postR',44,320,f'<g transform="translate(44 0) scale(-1 1)">{post(False)}</g>')
add('counter',683,22,G(counter(),0,0,1,0,0,0,'') if False else f'<g transform="scale(1 .65)">{counter()}</g>')
add('blL',170,110,bl_left());add('blR',170,110,bl_right())
add('bundle',70,68,bundle());add('bundle_open',70,68,bundle(True));add('tray',150,18,tray2())
for i in range(3): add(f'boss{i}',72,100,boss(i))
for n in NAMES: add('i_'+n,28,28,ic(n))
add('heart',24,24,heart());add('leaf',56,34,leaf(6,22,1))
# small guests: a fox child and Pon
def kid(c,e,m): return ch(c['back']()+c['body']()+c['head']()+c['mouth'][m]()+c['eyes'][e]()+c['hands']())
def ponb(e,m): return ch(tan_back()+tan_body()+tan_head(False)+leaf(78,34,.9)+tan_m(m)+tanuki['eyes'][e]()+tanuki['hands']())
for n,f in[('foxkid',lambda e,m:kid(fox,e,m)),('pon',ponb)]:
    for i,(e,m) in enumerate([('open',0),('happy',2),('shut' if n=='foxkid' else 'open',1)]): S[f'{n}_{i}']=sprite(CW,CH,f(e,m),scale=.62,dith=.25)
    S[f'{n}_q0']=sprite(CW,CH,f('open',0),scale=.3,dith=.2); S[f'{n}_q1']=sprite(CW,CH,f('happy',2),scale=.36,dith=.2)
    for i,(e,m) in enumerate([('open',0),('happy',2)]): S[f'{n}_s{i}']=sprite(CW,CH,f(e,m),scale=.2,dith=.2)
for i in(0,1): add(f'lion{i}',96,78,lion(i))
add('coins',60,32,pile());add('leaves',60,32,leaves());add('bell',44,52,bell());add('gfish',34,20,gfish());add('letter',48,42,letter());add('coin1',28,28,EX['coin']())
for n in EX: add('i_'+n,28,28,EX[n]())
for n in MX: add('i_'+n,28,28,MX[n]())
add('drum',120,114,drum()); add('door',340,240,door())
SC=dict(red=('#d8432f','#9c2334'),blue=('#3f7fd6','#28529a'),yellow=('#f2b81c','#b87a14'),black=('#4a4454','#28222f'))
for c,(b,d) in SC.items():
    for a,f in ANI.items(): add(f'seal_{c}_{a}',40,40,C(20,20,18,'#fff8ea',O,1.7)+C(20,20,15.6,'none',b,1.6)+G(f(b,d),8.2,7.6,.85))
# pack
items=sorted(S.items(),key=lambda t:-t[1].height);AW=1400;x=y=row=0;pos={}
crop={}
for n,im in items:
    bb=im.getbbox(); c=im.crop(bb); crop[n]=(c,bb)
order=sorted(crop.items(),key=lambda t:-t[1][0].height)
for n,(c,bb) in order:
    if x+c.width+1>AW: x=0;y+=row+1;row=0
    pos[n]=[x,y,c.width,c.height,bb[0],bb[1]]; x+=c.width+1; row=max(row,c.height)
A=Image.new('RGBA',(AW,y+row+1))
for n,(c,bb) in order: A.paste(c,tuple(pos[n][:2]))
A.save(OUT+'atlas.png',optimize=False)
open(GAME+'atlas.js','w').write('window.ATLAS='+json.dumps(pos,separators=(',',':')).replace('],','],\n')+';\n')
sprite(BW,BH,bg(),levels=26,dith=.5).convert('RGB').save(OUT+'festival.png')
sprite(683,190,desk(),levels=26,dith=.5).convert('RGB').save(OUT+'desk.png')
# DOM pieces, saved at 2x so css shows crisp pixels
def dom(n,im): im.resize((im.width*2,im.height*2),0).save(OUT+n+'.png')
dom('book',sprite(208,108,f'<g transform="scale(1 .81)">{book()}</g>')); dom('bookc',sprite(104,108,f'<g transform="scale(1 .85)">{bookc()}</g>'))
dom('paper',sprite(120,120,paper())); dom('seal',sprite(34,34,seal())); dom('moon',sprite(24,24,moonp()))
for k in('ok','no'): dom('stamp_'+k,sprite(90,80,stamp(k))); dom('tray_'+k,sprite(100,34,tray(k)))
dom('stamp_nay',sprite(90,80,nstamp()));dom('tray_nay',sprite(100,34,ntray()));dom('ink_nay',sprite(92,52,nink()));dom('coin',sprite(28,28,EX['coin']()));dom('coins',S['coins']);dom('letter',S['letter'])
dom('ink_ok',sprite(92,52,ink('ok')));dom('ink_no',sprite(140,52,ink('no')));dom('lantern',S['l1']);dom('leaf',S['leaf'])
IC=NAMES+list(COL)+list(EX)+list(MX)+['two','three','four','five']
def num(k): return C(14,14,12.4,'#4a3f8f',O,1.7)+C(14,14,9.6,'none','#8f84d8',1.2)+txt(14,22,k,25,'#fff3cf','JerseyX')
sh=Image.new('RGBA',(28*len(IC),28))
for i,n in enumerate(IC): sh.paste(sprite(28,28,EX[n]() if n in EX else MX[n]() if n in MX else ic(n) if i<len(IC)-4 else num(str(i-len(IC)+6))),(28*i,0))
sh.resize((sh.width*2,56),0).save(OUT+'icons.png')
open(GAME+'atlas.js','a').write('window.ICONS='+json.dumps(IC)+';\n')
print(A.size,len(pos)); os.system('ls -la '+OUT)
