from chars import *
import random,math
rnd=random.Random(5)
def txt(x,y,s,size,fill,font='DotGothicJP',anchor='middle',x2='',stroke=None,sw=0): 
    st=f'stroke="{stroke}" stroke-width="{sw}" paint-order="stroke" stroke-linejoin="round"' if stroke else ''
    return f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" {st} {x2}>{s}</text>'
# ---------------- background 683x300, ground line ~205 -------------------------------
BW,BH=683,300
def blossom(cx,cy,r,seed,dark=False):
    q=random.Random(seed);s=''
    cols=[('#7c3f6a','#a75684','#d17fa3','#f0a9bd'),('#54305c','#784474','#a55f8c','#c981a4')][dark]
    for k,c in enumerate(cols):
        n=[16,18,18,14][k]
        for _ in range(n):
            a=q.random()*6.28; d=r*q.random()**.6*(1-.12*k); rr=r*(.34-.06*k)*(.7+.6*q.random())
            s+=C(cx+math.cos(a)*d*1.25-k*2,cy+math.sin(a)*d*.75-k*2.5,rr,c,'none')
    return s
def stall(x,y,w,h,c1,c2,sign,wares,glow='#ffb75a'):
    s=R(x,y,w,h,'#4b2c2a',O,1.6)+R(x+4,y+20,w-8,h*.42,'#f9b04f')+R(x+4,y+20,w-8,h*.2,'#ffd987')+R(x+4,y+20,w-8,5,'#c06a38')
    s+=wares(x,y+20+h*.42,w)
    s+=P(f"M{x-4} {y+20+h*.42} h{w+8} v7 h{-w-8}z",'#a5683c')+R(x-1,y+27+h*.42,w+2,h-(27+h*.42)+2,'#7a4330',O,1.6)
    for i in range(int(w//11)): s+=L(f"M{x+6+i*11} {y+30+h*.42} v{h-30-h*.42}",'#5c2f27',1.2)
    n=max(4,int(w//13)); sw=(w+18)/n
    for i in range(n):
        a=x-9+i*sw; 
        s+=F(f"M{a+ (x+4-a)*.18} {y-6} L{a+sw+(x+4-a-sw)*.18+ (0)} {y-6} L{a+sw} {y+14} Q{a+sw/2} {y+22} {a} {y+14}Z",[c1,c2][i%2])
        s+=F(f"M{a} {y+9} L{a+sw} {y+9} L{a+sw} {y+14} Q{a+sw/2} {y+22} {a} {y+14}Z",'#000','opacity=".18"')
    s+=L(f"M{x-6} {y-6} H{x+w+4} L{x+w+9} {y+14} M{x-6} {y-6} L{x-9} {y+14}",O,1.6)
    s+=R(x+w*.16,y-22,w*.68,15,'#f6e6c4',O,1.6,2)+txt(x+w/2,y-10.5,sign,11,'#8c2a2a')
    return s
def w_tako(x,y,w): return ''.join(C(x+12+i*9,y-4-(i%2)*2,4.2,'#b8652f',O,1)+E(x+11+i*9,y-6-(i%2)*2,2,1.2,'#6b2d1c') for i in range(int((w-18)//9)))
def w_ice(x,y,w): return ''.join(P(f"M{x+13+i*17} {y-8} l10 0 l-3 9 l-4 0z",'#e9f4fa',w=1)+C(x+18+i*17,y-11,6,['#ff7f8f','#7fc4ff','#a7e07a','#ffd35a'][i%4],O,1)+E(x+16+i*17,y-13,2,1.6,'#fff') for i in range(int((w-14)//17)))
def w_mask(x,y,w):
    s=''
    for i in range(int((w-10)//17)):
        X=x+14+i*17;Y=y-14
        s+=P(f"M{X-6} {Y-4} L{X-6} {Y-10} L{X-1} {Y-6} L{X+1} {Y-6} L{X+6} {Y-10} L{X+6} {Y-4} C{X+7} {Y+6} {X-7} {Y+6} {X-6} {Y-4}Z",['#fff3e8','#f0a03c','#7cc05a','#e2574a'][i%4],w=1.1)+C(X-2.5,Y-2,.9,O,'none')+C(X+2.5,Y-2,.9,O,'none')
    return s
def w_fish(x,y,w):
    s=R(x+6,y-9,w-12,9,'#4fb3d9',O,1.2)
    for i in range(int((w-20)//13)): s+=E(x+16+i*13,y-4-(i%2)*2,3.4,1.8,['#ff6a45','#fff'][i%3==2])+F(f"M{x+19+i*13} {y-4-(i%2)*2} l4 -2.4 l0 4.8z",'#ff6a45')
    return s
def crowd(xs,y,c,k=1):
    s=''
    for x in xs:
        h=rnd.uniform(24,34)*k;w=rnd.uniform(5,7)*k;t=rnd.random()
        s+=F(f"M{x-w} {y} C{x-w} {y-h*.55} {x-w*.6} {y-h*.7} {x} {y-h*.7} C{x+w*.6} {y-h*.7} {x+w} {y-h*.55} {x+w} {y}Z",c)+C(x,y-h*.8,w*.78,c,'none')
        if t<.3: s+=F(f"M{x-w*.8} {y-h*.85} L{x-w*.7} {y-h*1.15} L{x} {y-h*.95} L{x+w*.7} {y-h*1.15} L{x+w*.8} {y-h*.85}Z",c)
        elif t<.45: s+=F(f"M{x-w*1.4} {y-h*.85} L{x} {y-h*1.2} L{x+w*1.4} {y-h*.85}Z",c)
        elif t<.55: s+=F(f"M{x-1} {y-h} L{x-3} {y-h*1.25} L{x} {y-h} L{x+3} {y-h*1.25} L{x+1} {y-h}Z",c)
    return s
def toro(x,y,k=1):
    g=P("M-10 0 L10 0 L7 -6 L-7 -6Z",'#7d7a86')+R(-4,-30,8,25,'#8f8b96',O,1.4)+P("M-10 -30 L10 -30 L12 -35 L-12 -35Z",'#7d7a86',w=1.4)+R(-9,-49,18,14,'#6c6876',O,1.4)+R(-5,-47,10,10,'#ffd16a')+P("M-15 -49 C-6 -52 -4 -58 0 -62 C4 -58 6 -52 15 -49Z",'#a19da8',w=1.4)+C(0,-63,2.4,'#a19da8',O,1.2)+F("M2 -30 h2 v24 h-2z M6 -49 h3 v14 h-3z",'#4f4b5a')
    return G(g,x,y,k)
def bg():
    d='<defs>'+lin('sky',[(0,'#0f1030'),(.4,'#241f52'),(.72,'#573a72'),(.9,'#a5596c'),(1,'#e08a5e')])+lin('gr',[(0,'#c98753'),(.25,'#94604e'),(1,'#4a3346')])+lin('pth',[(0,'#ffd08a'),(.3,'#d99a66'),(1,'#7b5552')])+rad('gl',[(0,'#ffcf7a',.75),(.5,'#ff9b4a',.25),(1,'#ff8a3a',0)])+'</defs>'
    s=d+R(0,0,683,212,'url(#sky)')
    q=random.Random(3)
    for _ in range(110): x,y=q.random()*683,q.random()**1.5*140; s+=R(x,y,1.1 if q.random()<.85 else 2,1.1 if q.random()<.85 else 2,q.choice(['#fff','#cfd4ff','#ffe9b8']))
    for x,y,w in[(60,96,120),(250,62,150),(420,112,170),(560,48,120)]:
        s+=f'<g opacity=".55">'+E(x,y,w*.5,5,'#5a4180')+E(x+w*.2,y-4,w*.28,5,'#6d4d8e')+E(x-w*.2,y+3,w*.3,3.5,'#81588f')+'</g>'
    s+=F("M0 158 C60 128 110 140 160 122 C220 104 270 132 330 128 C400 122 430 98 500 108 C570 116 620 140 683 122 L683 215 L0 215Z",'#352a5c')
    s+=F("M0 178 C70 150 130 166 200 156 C270 148 330 168 400 160 C480 150 560 140 683 166 L683 215 L0 215Z",'#2a2148')
    for _ in range(190):
        x=q.random()*683; y=rnd.uniform(142,192); 
        if (x-340)**2/90000+((y-170)**2)/2500<4: s+=R(x,y,1.3,1.3,q.choice(['#ffcf7a','#ff9f5a','#fff0c0','#ffb56a']),'none')
    # shrine hall
    s+=F("M322 176 h92 v26 h-92z",'#6b3030')+''.join(R(328+i*14,180,8,20,'#ffbe5a') for i in range(6))+P("M304 178 C330 170 340 156 344 146 L392 146 C396 156 406 170 432 178 C420 181 316 181 304 178Z",'#2d2744',w=1.4)+P("M340 147 h56 l4 -5 h-64z",'#4a3d5e',w=1.2)+L("M322 173 C340 168 348 158 351 149 M414 173 C396 168 388 158 385 149 M368 148 v28",'#4a3d5e',1.3)
    s+=F("M0 200 C40 188 90 196 130 190 L130 212 L0 212Z M560 196 C600 186 650 190 683 184 L683 212 L560 212Z",'#1c1836')
    # ground
    s+=R(0,204,683,100,'url(#gr)')+F("M338 204 L398 204 L560 300 L150 300Z",'url(#pth)')
    for i,y in enumerate([210,218,229,244,264,290]):
        t=(y-204)/96; s+=L(f"M{338-188*t} {y} L{398+162*t} {y}",'#8f5f52',.9+t)
        for k in range(1,5): 
            a=(k+(i%2)*.5)/5.0; x0=338-188*t+(60+350*t)*a; y2=[210,218,229,244,264,290,320][i+1]; t2=(y2-204)/96; x1=338-188*t2+(60+350*t2)*a
            s+=L(f"M{x0:.1f} {y} L{x1:.1f} {y2}",'#8f5f52',.9+t*.6)
    q2=random.Random(41)
    for x in list(range(-6,330,9))+list(range(408,690,9)):
        r=q2.uniform(6,10); s+=C(x,205,r,'#1f2b40','none')+C(x-2,202,r*.6,'#2f4552','none')+(C(x-3,200,1.2,'#6f8a62','none') if q2.random()<.5 else '')
    for x,c in[(262,'#c8323a'),(286,'#e2a63a'),(556,'#6a4aa8')]:
        s+=R(x,190,20,22,'#3c2636')+R(x+2,193,16,9,'#ffc05e')+F(f"M{x-3} 192 l3 -8 h20 l3 8z",c)+F(f"M{x+4} 184 h5 l-1 8 h-5z M{x+13} 184 h5 l1 8 h-5z",'#f7ead2')
    s+=E(130,236,130,20,'url(#gl)')+E(575,238,120,20,'url(#gl)')+E(368,208,90,10,'url(#gl)')
    s+=crowd([300+i*11 for i in range(13)],210,'#4b2f4e',.62)
    s+=crowd([228,243,262,276,455,470,488,503],218,'#3a2544',.8)
    # torii
    def torii():
        r,dk,lt='#d8452f','#8f2a30','#ff7a4c'
        g=''
        for x,sg in[(438,1),(532,-1)]:
            g+=T(f"M{x-7} 246 L{x-5+sg*2} 110 L{x+6+sg*2} 110 L{x+8} 246Z",r,F(f"M{x+2} 106 L{x+10} 106 L{x+12} 250 L{x+2} 250Z",dk)+F(f"M{x-8} 106 L{x-3} 106 L{x-5} 250 L{x-9} 250Z",lt))+R(x-10,236,20,14,'#2b2433',O,1.4,2)
        g+='<g transform="translate(0 28)">'
        g+=T("M424 112 h122 v11 h-122z",r,F("M424 118 h122 v8 h-122z",dk)+F("M424 112 h122 v2 h-122z",lt))
        g+=T("M408 74 C450 84 520 84 562 74 L566 88 C520 97 450 97 404 88Z",r,F("M404 86 C450 96 520 96 566 86 L566 100 L404 100Z",dk))
        g+=T("M396 60 C450 74 520 74 574 60 L570 76 C520 86 450 86 400 76Z",'#332c42',F("M396 60 C450 74 520 74 574 60 L573 65 C520 78 450 78 397 65Z",'#655a78'))
        g+=R(475,86,20,30,'#2b2433','#e2b04a',2,1)+txt(485,99,'妖',10,'#ffd987')+txt(485,111,'祭',10,'#ffd987')
        rope="M440 130 C460 152 510 152 530 130"; g+=L(rope,O,7)+L(rope,'#e9d3a0',4.6)+L(rope,'#b8965e',1.4,'stroke-dasharray="3 5"')
        for x,y in[(458,144),(476,149),(494,149),(512,144)]: g+=P(f"M{x-3} {y} l6 0 l-2 6 l4 0 l-3 7 l-5 0 l2 -6 l-4 0z",'#fff6ea',w=1)
        return g+'</g>'
    s+=torii()
    # stalls & house left
    s+=R(-6,120,96,120,'#5b3833',O,1.6)+R(8,150,34,30,'#ffbe5a',O,1.4)+L("M25 150 v30 M8 165 h34",'#7a4330',1.6)+R(52,146,30,94,'#7a4a38',O,1.4)
    roof="M-10 122 C10 116 24 102 32 88 L84 88 C92 104 104 116 122 122 L118 129 L-10 129Z"
    s+=T(roof,'#4a4766',''.join(L(f"M{-10+i*11} 128 Q{6+i*9.6} 108 {20+i*8} 86",'#2d2a45',2) for i in range(12))+F("M-10 122 L122 122 L122 131 L-10 131Z",'#2d2a45')+L("M32 90 L84 90",'#7d79a0',2.4))
    s+=stall(20,170,86,78,'#d8432f','#f7ead2','たこやき',w_tako)
    s+=stall(136,176,78,70,'#2f6fb5','#f7ead2','きんぎょ',w_fish)
    s+=stall(596,166,92,80,'#3aa0b8','#f7ead2','かきごおり',w_ice)
    s+=toro(236,254,1.05)+toro(578,256,1.0)
    # banners
    for x,c in[(120,'#c8323a')]:
        s+=L(f"M{x} 250 V104",O,3.6)+L(f"M{x} 250 V104",'#a0703f',1.8)+T(f"M{x+2} 108 h20 v84 c-7 3 -13 -3 -20 0z",'#fdf1da',F(f"M{x+15} 108 h8 v90 h-8z",'#dcc6a8')+F(f"M{x+2} 108 h20 v5 h-20z M{x+2} 186 h20 v8 h-20z",c),1.5)
        for i,k in enumerate('妖怪祭'): s+=txt(x+12,131+i*21,k,17,c)
    q=random.Random(77)
    for _ in range(260):
        x=q.random()*683;y=212+q.random()**1.2*86
        s+=E(x,y,q.uniform(1,3.4),q.uniform(.6,1.2),q.choice(['#5e3a40','#7d5148','#b97f58','#4a3042']),'none',0,'opacity=".7"')
    for _ in range(60): x=q.random()*683;y=214+q.random()*84; s+=E(x,y,1.6,1,q.choice(['#f0a9bd','#d17fa3','#ffc9d6']))
    return s
def bl_left():
    s=blossom(20,30,54,1,True)+blossom(8,76,34,8,True)+L("M-4 62 C30 50 70 34 128 22 M34 48 C46 60 52 70 54 84 M84 34 C96 40 104 46 110 54",'#3a2230',4.4)+L("M-4 60 C30 48 70 32 128 20",'#6b4450',1.4)
    return s+blossom(22,20,42,21)+blossom(88,12,34,2)+blossom(2,70,26,9)+blossom(54,86,15,31)+blossom(112,52,13,32)+blossom(132,20,15,33)+blossom(60,38,18,34)
def bl_right():
    return f'<g transform="translate(170 0) scale(-1 1)">{bl_left()}</g>'
def lantern(lit,c=0):
    b,dk,l=[('#ff8a3a','#d8502a','#ffe08a'),('#ffd98a','#e09a4a','#fff6d0')][c] if lit else [('#5b3440','#3e2433','#6f4550'),('#5d5060','#40364a','#746778')][c]
    return P("M5.5 1.5 h5 v2.6 h-5z",'#2b2433',w=1)+T("M8 3.5 C2 3.5 1.2 7 1.2 10.5 C1.2 14.5 2.4 17.6 8 17.6 C13.6 17.6 14.8 14.5 14.8 10.5 C14.8 7 14 3.5 8 3.5Z",b,F("M11 2 h6 v18 h-7z",dk)+E(6.4,10,3,4.8,l)+L("M1 7.4 h14 M1 10.6 h14 M1 13.8 h14",dk,.8),1.4)+P("M5.5 17 h5 v2 h-5z",'#2b2433',w=1)
def glow(): return '<defs>'+rad('g',[(0,'#ffd27a',.85),(.35,'#ff9e4a',.42),(1,'#ff7a30',0)])+'</defs>'+C(32,32,32,'url(#g)','none')
# ------------------ booth ------------------------------------------------------------
wd=dict(b='#8a5a38',d='#5c3727',l='#b98050',x='#3c2320')
def grain(x,y,w,h,n,seed,c1='#6f452e',c2='#a06c45',vert=False):
    q=random.Random(seed);s=''
    for i in range(n):
        if vert:
            X=x+q.random()*w;Y=y+q.random()*h;l=q.uniform(20,80); s+=L(f"M{X:.1f} {Y:.1f} q{q.uniform(-2,2):.1f} {l/2:.1f} 0 {l:.1f}",q.choice([c1,c1,c2]),q.choice([.8,1.2]))
        else:
            X=x+q.random()*w;Y=y+q.random()*h;l=q.uniform(25,110); s+=L(f"M{X:.1f} {Y:.1f} q{l/2:.1f} {q.uniform(-1.6,1.6):.1f} {l:.1f} 0",q.choice([c1,c1,c2]),q.choice([.8,1.2]))
    return s
def beam():
    s=T("M-4 -4 H687 V24 H-4Z",wd['b'],grain(0,0,683,22,70,1)+F("M-4 17 H687 V26 H-4Z",wd['d'])+F("M-4 0 H687 V2.4 H-4Z",wd['l']))
    # noren curtain
    n=11;w=(683-88)/n
    for i in range(n):
        x=44+i*w; c=['#b8323a','#a32a36'][i%2]
        s+=T(f"M{x} 24 h{w} v24 q{-w/4} 4 {-w/2} 1 q{-w/4} 3 {-w/2} -1z",c,F(f"M{x+w*.72} 24 h{w*.28} v32 h{-w*.28}z",'#7a1f2c')+F(f"M{x} 24 h{w} v4 h{-w}z",'#6b1a28')+F(f"M{x} 40 h{w} v2.4 h{-w}z",'#f3d9a8'),1.4)
        s+=G(leafmark(),x+w/2,33.5,.5) if i%2 else C(x+w/2,33.5,3.4,'none','#f3d9a8',1.4)
    return s
def leafmark(): return F("M0 -8 C8 -4 8 6 0 10 C-8 6 -8 -4 0 -8Z",'#f3d9a8')
def post(poster):
    s=T("M0 -4 H44 V320 H0Z",wd['b'],grain(2,0,42,320,46,4,vert=True)+F("M34 -4 h12 v330 h-12z",wd['d'])+F("M0 -4 h3 v330 h-3z",wd['l'])+''.join(P(f"M8 {y} h5 v5 h-5z",'#c9a24a',w=1.1) for y in(12,150,270)))
    if poster:
        s+=T("M5 176 L36 173 L38 232 L7 234Z",'#f5e8c8',F("M28 170 h14 v70 h-12z",'#d8c49c'),1.4)+C(21,177,2.2,'#d8322f',O,1)
        s+=G(tan_head(False)+tan_m(0)+tanuki['eyes']['open'](),6.2,180,.18)+f'<g>{C(21.5,196,14.5,"none","#d8322f",3)}{L("M11.5 186 L31.5 206","#d8322f",3)}</g>'+G(leaf(0,0,.6),12,226)
    return s
def counter():
    return T("M-4 0 H687 V34 H-4Z",'#9a6640',grain(0,0,683,14,70,7)+F("M-4 15 H687 V36 H-4Z",'#6b4029')+grain(0,17,683,16,50,8,'#54301f','#83522f')+F("M-4 0 H687 V2 H-4Z",'#d29a62')+F("M-4 14 H687 V16 H-4Z",'#3c2320')+F("M-4 27 H687 V36 H-4Z",'#40251f'),1.6)
def desk():
    s='<defs>'+rad('v',[(0,'#000',0),(.65,'#000',.05),(1,'#120818',.5)],'cx=".5" cy=".3" r=".8"')+'</defs>'+R(0,0,683,190,'#74482f')
    y=0
    for i,h in enumerate([30,36,34,40,50]):
        s+=R(0,y,683,h,['#7c4e33','#734629','#804f34','#6f4329','#794a30'][i])+grain(0,y+2,683,h-4,52,20+i,'#623a26','#935f3e')+L(f"M0 {y+h} H683",'#4a2a1e',1.8)+L(f"M0 {y+1} H683",'#935f3e',.9); y+=h
    for x,yy in[(150,48),(520,90),(330,150),(612,28)]: s+=E(x,yy,7,2.6,'#5a3422')+E(x,yy,3.6,1.2,'#43251a')
    return s+R(0,0,683,190,'url(#v)')
def book():
    s=P("M4 12 L104 8 L204 12 L208 128 L104 132 L0 128Z",'#2f6b52')+F("M4 118 L104 122 L204 118 L207 128 L104 132 L1 128Z",'#1f4a3a')+L("M7 16 L7 122 M201 16 L201 122",'#e2b04a',1.4)
    s+=T("M9 9 C40 1 80 1 104 10 L104 124 C80 116 40 116 9 121Z",'#fbf0d6',F("M88 0 L104 0 L104 130 L88 130Z",'#dcc8a0')+F("M9 114 C40 109 80 109 104 117 L104 130 L9 130Z",'#ecdcb6'))
    s+=T("M199 9 C168 1 128 1 104 10 L104 124 C128 116 168 116 199 121Z",'#fdf4de',F("M104 0 L112 0 L112 130 L104 130Z",'#e6d4ac')+F("M199 114 C168 109 128 109 104 117 L104 130 L199 130Z",'#ecdcb6'))
    return s+P("M150 2 L150 26 L156 21 L162 26 L162 1Z",'#d8432f',w=1.3)
def bookc():
    s=T("M6 10 C6 6 10 4 14 4 L92 4 C96 4 98 6 98 10 L98 112 L14 112 C9 112 6 115 6 118Z",'#2f7a5c',F("M80 0 h20 v116 h-20z",'#1f5542')+F("M6 4 h11 v116 h-11z",'#1f5542')+F("M18 5 h70 v2.4 h-70z",'#58b088'))+P("M8 118 C8 114 11 112 14 112 L98 112 L98 124 L14 124 C10 124 8 121 8 118Z",'#fbf0d6')+L("M16 116 H98 M16 120 H98",'#c9b48a',1.2)
    s+=R(24,14,66,88,'none','#e2b04a',1.8,3)+txt(57,46,'ことば',16,'#ffe9b0')+G(leaf(0,0,1),38,76,.95)
    return s
def paper():
    s=T("M4 5 L30 3 L64 5 L100 3 L116 5 L117 40 L115 80 L117 116 L90 118 L60 116 L28 118 L3 116 L5 84 L3 44Z",'#fbf1da',F("M108 0 h12 v120 h-12z",'#ead9b4')+F("M0 108 h120 v12 h-120z",'#ead9b4'),1.8)
    s+=R(9,9,102,102,'none','#c8465a',1.4,2)+R(12,12,96,96,'none','#e2b04a',1,1)
    for x,y,a in[(13,13,0),(107,13,90),(107,107,180),(13,107,270)]: s+=f'<g transform="translate({x} {y}) rotate({a})">'+F("M-4 -4 h12 v3 h-9 v9 h-3z",'#c8465a')+C(3,3,2,'#e2b04a','none')+'</g>'
    return s
def seal(): return C(17,17,15,'#d13a3f',O,1.6)+C(17,17,11.6,'none','#ffe0c0',1.2)+txt(17,23.4,'祭',18,'#fff0dc')
def stamp(kind):
    b,d,l=('#3fa564','#23683f','#82dc8e') if kind=='ok' else ('#d8432f','#8c2530','#ff8a66')
    s=T("M34 40 C36 30 28 26 28 16 C28 6 36 2 45 2 C54 2 62 6 62 16 C62 26 54 30 56 40Z",b,F("M48 0 h18 v44 h-12z",d)+E(37,12,4,6,l))
    s+=T("M20 40 H70 L74 52 H16Z",'#5b5866',F("M50 38 h26 v16 h-22z",'#3d3a48')+F("M20 40 H70 L70.6 42.4 H19.2Z",'#9a96a8'))
    s+=T("M10 52 H80 V72 H10Z",'#efe0c0',F("M10 65 H80 V74 H10Z",'#cbb68c'))+T("M12 72 H78 V78 H12Z",d,'',1.4)
    t='OK' if kind=='ok' else 'TANUKI!'
    return s+txt(45,69,t,23 if kind=='ok' else 21,d,'JerseyX')
def tray(kind):
    d='#23683f' if kind=='ok' else '#8c2530'; b='#3fa564' if kind=='ok' else '#d8432f'
    return T("M6 6 H94 L99 26 C99 30 97 32 94 32 H6 C3 32 1 30 1 26Z",'#4a4656',F("M1 22 H99 V34 H1Z",'#2f2c3a')+F("M6 6 H94 L95 8.4 H5.4Z",'#85809a'))+T("M12 10 H88 L91 21 H9Z",d,F("M12 10 H88 L89 14 H11Z",b)+F("M20 11.4 h20 l-1 2 h-20z",'#fff','opacity=".35"'),1.3)
def ink(kind):
    c='#1f8a4a' if kind=='ok' else '#cf2f2c'
    if kind=='ok': return C(46,34,0,'none')+R(5,5,82,42,'none',c,4,8)+R(11,11,70,30,'none',c,1.6,5)+txt(46,39.5,'OK',40,c,'JerseyX')
    return R(5,5,130,42,'none',c,4,8)+R(11,11,118,30,'none',c,1.6,5)+txt(70,36.5,'TANUKI!',33,c,'JerseyX')
def boss(e):
    s=L("M36 0 V9",O,2.4)+P("M24 8 h24 v7 h-24z",'#3b3040')+P("M27 84 h18 v6 h-18z",'#3b3040')+L("M36 90 V99 M31 90 V97 M41 90 V97",'#d8432f',2)
    s+=T("M36 14 C10 14 5 30 5 48 C5 68 12 85 36 85 C60 85 67 68 67 48 C67 30 62 14 36 14Z",'#ffc766',F("M50 10 C60 40 58 66 44 90 L72 90 L72 10Z",'#ee8f42')+E(22,38,11,17,'#fff0b0')+L("M5 27 C24 31 48 31 67 27 M3 40 C24 44 48 44 69 40 M4 54 C24 58 48 58 68 54 M8 69 C26 73 46 73 64 69",'#d8823c',1.1))
    s+=P("M12 32 C18 28 26 31 31 37 L29 41 C24 37 18 35 13 37Z",'#4a2d22',w=1)+P("M60 32 C54 28 46 31 41 37 L43 41 C48 37 54 35 59 37Z",'#4a2d22',w=1)
    s+=(eye(23,45,6,5.6,'#b0442e',1)+eye(49,45,6,5.6,'#b0442e',-1)) if e!=2 else shut(23,46,6)+shut(49,46,6)
    s+=E(14,56,4.5,2.6,'#f27a4e')+E(58,56,4.5,2.6,'#e8683e')
    s+=[P("M25 66 C30 60 42 60 47 66 C42 64 30 64 25 66Z",'#7a2430',w=1.6),T("M25 60 C30 57 42 57 47 60 C48 74 24 74 25 60Z",'#7a2430',E(36,71,7,4,'#ef7f7a'),1.6),T("M22 58 C28 61 44 61 50 58 C49 74 23 74 22 58Z",'#7a2430',E(36,72,8,4,'#ef7f7a'),1.6)][e]
    return s
def smoke(i):
    q=random.Random(90+i); s=''; r=[22,40,54,60,60][i]; op=1
    for k,c in enumerate(['#8f86b8','#cfc6e6','#fff8ff']):
        for _ in range(11):
            a=q.random()*6.28; d=r*(.45+.6*q.random())*(1-.1*k); rr=[20,24,22,15,7][i]*(1-.2*k)*(.7+.5*q.random())
            s+=C(70+math.cos(a)*d,70+math.sin(a)*d*.85-k*2,max(1,rr),c,O if k==0 else 'none',2.2)
    if i<2: s+=C(70,70,r*.8,'#fff8ff','none')
    return s
def moonp(): return C(12,12,10.5,'#ffe9a8','#6b5230',1.4)+F("M14 2 A10 10 0 0 1 14 22 A13 13 0 0 0 14 2Z",'#e8b85a')+C(8,9,1.8,'#f2cf80','none')+C(11,16,2.4,'#f2cf80','none')+C(7,14,1.1,'#f2cf80','none')
def bundle(open_=False):
    if not open_:
        return T("M8 60 C0 40 8 24 24 20 L46 20 C62 24 70 40 62 60 C48 66 22 66 8 60Z",'#4f9a86',F("M42 16 C56 30 56 50 46 66 L70 66 L70 16Z",'#2f6b62')+''.join(C(x,y,2.6,'#e8f3dc','none') for x,y in[(18,36),(30,46),(18,54),(44,54),(40,32)]))+T("M26 22 C16 18 12 8 18 4 C26 4 32 12 35 20 C38 12 44 4 52 4 C58 8 54 18 44 22Z",'#5fb09a',F("M35 20 C42 12 50 6 56 8 L50 24 L36 24Z",'#2f6b62'))+E(35,21,6,4,'#4f9a86',O,1.5)
    return T("M2 58 C6 44 14 40 20 36 L50 36 C56 40 64 44 68 58 C52 66 18 66 2 58Z",'#4f9a86',F("M42 34 C54 44 54 56 48 66 L72 66 L70 34Z",'#2f6b62')+C(12,54,2.4,'#e8f3dc','none')+C(52,54,2.4,'#e8f3dc','none'))+E(35,40,17,6,'#1f3f40',O,1.5)
def tray2(): return T("M2 4 H148 L142 16 H8Z",'#c98f58',F("M2 11 H148 V18 H2Z",'#8f5a36')+F("M2 4 H148 L147 6 H3Z",'#f0c48a'),1.5)
def bag(c):
    b,d,l=COL[c]
    return L("M18 22 C18 2 44 2 44 22",O,6)+L("M18 22 C18 2 44 2 44 22",d,3)+T("M8 20 H54 C58 34 60 50 58 62 C46 68 16 68 4 62 C2 50 4 34 8 20Z",b,F("M42 16 C50 34 50 52 46 70 L64 70 L64 16Z",d)+F("M8 22 C6 34 5 46 7 58 L13 60 C11 46 12 34 15 22Z",l))+T("M7 20 H55 L58 36 C44 44 18 44 4 36Z",b,F("M40 18 h20 v20 l-20 8z",d)+L("M9 23 H50",l,2)+L("M4 37 C18 45 44 45 58 37",d,2.4))+P("M27 36 h8 v9 h-8z",'#f3cf6a',w=1.3)
# ---- picture-book icons, 28x28
def ic(n):
    I={
    'apple':lambda:T("M14 9 C8 4 2 9 3 16 C4 22 9 26 14 24 C19 26 24 22 25 16 C26 9 20 4 14 9Z",'#e23b35',F("M17 5 C24 12 22 20 15 26 L28 26 L28 5Z",'#a62433')+E(8,12,2.2,3.2,'#ff9a80'))+L("M14 9 C14 6 15 4 17 2",'#5c3727',2)+P("M16 6 C18 2 23 2 25 4 C23 8 19 8 16 6Z",'#5cb24a',w=1.1),
    'banana':lambda:T("M5 5 C4 16 11 25 23 24 C25 23 26 21 25 19 C17 19 11 13 9 4 C8 2 5 3 5 5Z",'#f7d02f',F("M5 12 C8 22 16 26 25 24 L24 21 C16 22 9 17 6 9Z",'#d29a22'))+P("M5 5 C4 3 5 1 7 1 L9 4Z",'#6b4a24',w=1),
    'strawberry':lambda:T("M14 26 C7 22 3 15 5 10 C7 7 11 8 14 8 C17 8 21 7 23 10 C25 15 21 22 14 26Z",'#ea3d4a',F("M17 6 C24 12 20 20 13 27 L27 26 L27 7Z",'#ad2540')+''.join(R(x,y,1.5,2,'#ffe08a') for x,y in[(8,12),(12,15),(17,12),(10,18),(15,20),(20,15)]))+P("M14 10 L8 11 L10 7 L6 5 L12 5 L14 1 L16 5 L22 5 L18 7 L20 11Z",'#4fa648',w=1.1),
    'peach':lambda:T("M14 5 C5 5 2 12 4 18 C6 23 11 25 14 26 C17 25 22 23 24 18 C26 12 23 5 14 5Z",'#ffb3b8',F("M17 4 C24 12 22 20 14 27 L28 26 L28 4Z",'#ee7f92')+E(8,11,2.4,3.4,'#ffe2d8')+L("M14 6 C11 12 11 19 14 25",'#d8687c',1.4))+P("M14 6 C16 1 22 0 26 3 C23 8 17 8 14 6Z",'#6cbc54',w=1.1),
    'carrot':lambda:T("M8 9 C13 7 19 12 18 17 C14 22 8 26 3 26 C2 21 4 13 8 9Z",'#f58a2c',F("M18 14 C14 20 8 24 2 27 L20 27Z",'#c45e20')+L("M8 13 l3 2 M6 18 l3 2 M12 17 l2 2",'#c45e20',1.3),1.7)+P("M12 10 C12 5 14 2 16 2 C16 5 16 6 16 8 C18 4 22 3 24 5 C22 7 20 8 19 10 C22 9 25 10 26 12 C22 14 19 14 16 13Z",'#5cb24a',w=1.2),
    'onion':lambda:T("M14 6 C15 9 25 11 25 18 C25 24 19 25 14 25 C9 25 3 24 3 18 C3 11 13 9 14 6Z",'#d99a4a',F("M17 8 C24 14 22 22 16 26 L28 26 L28 8Z",'#a8682e')+L("M14 8 C10 13 9 20 11 25 M14 8 C18 13 19 20 17 25",'#a8682e',1.1)+E(8,17,1.6,3.4,'#f8d08a'))+L("M14 7 L12 2 M14 7 L16 2",'#8a6a34',1.6),
    'cucumber':lambda:T("M4 22 C2 18 6 14 11 10 C16 6 21 2 24 5 C27 8 23 13 18 17 C13 21 7 26 4 22Z",'#4fa648',F("M6 25 C12 22 22 14 26 7 L28 12 L14 26Z",'#2c6e3c')+''.join(C(x,y,.9,'#a6e07a','none') for x,y in[(8,18),(12,14),(17,10),(21,7),(15,15)])),
    'soccer ball':lambda:T("M14 2 A12 12 0 1 1 13.9 2Z",'#fbfbf6',F("M18 1 C26 10 24 20 14 27 L28 27 L28 1Z",'#c9c6d6')+F("M14 9 L19 12.6 L17 18 L11 18 L9 12.6Z M14 1 l4 3 l-4 2 l-4 -2z M1 12 l3 -3 l2 5 l-3 4z M27 12 l-3 -3 l-2 5 l3 4z M7 24 l1 -4 l5 2 l0 4z M21 24 l-1 -4 l-5 2 l0 4z",'#2b2433')),
    'baseball':lambda:T("M14 2 A12 12 0 1 1 13.9 2Z",'#fdfaf0',F("M18 1 C26 10 24 20 14 27 L28 27 L28 1Z",'#d3cdd6')+L("M7 4 C12 10 12 18 7 24 M21 4 C16 10 16 18 21 24",'#d8322f',1.4)+L("M8 8 l3 -1 M9 12 l3 0 M9 16 l3 0 M8 20 l3 1 M20 8 l-3 -1 M19 12 l-3 0 M19 16 l-3 0 M20 20 l-3 1",'#d8322f',1.1)),
    'pen':lambda:G(T("M10 2 h8 v18 l-4 7 l-4 -7z",'#3f7fd6',F("M15 0 h5 v20 l-6 8z",'#28529a')+R(10,18,8,2.4,'#f2e3c0')+F("M12 22 l2 5 l2 -5z",O)),0,0,1,35,14,14)+G(L("M20 5 v8",'#e2b04a',2.2),0,0,1,35,14,14),
    'eraser':lambda:G(T("M3 9 h22 v11 h-22z",'#fbfbf6',F("M9 8 h17 v13 h-17z",'#3f7fd6')+F("M9 12 h17 v4 h-17z",'#fff')+F("M3 17 h22 v4 h-22z",'#000','opacity=".18"')),0,0,1,-18,14,14),
    'ruler':lambda:G(T("M1 9 h26 v10 h-26z",'#f7d873',F("M1 16 h26 v4 h-26z",'#d0a03c')+L("M4 9 v5 M7 9 v3 M10 9 v5 M13 9 v3 M16 9 v5 M19 9 v3 M22 9 v5",O,1)),0,0,1,-28,14,14),
    'notebook':lambda:T("M6 3 h18 v23 h-18z",'#5cb36a',F("M20 2 h5 v25 h-5z",'#35784a')+R(10,8,10,6,'#fdf4de',O,1))+L("M4 7 h5 M4 12 h5 M4 17 h5 M4 22 h5",'#d8d4e0',1.8),
    'stapler':lambda:T("M3 14 C6 6 18 5 26 9 L26 14 L8 18Z",'#e2574a',F("M6 14 L26 11 L26 16 L8 20Z",'#a32c34')+L("M8 11 C12 8 18 8 22 9",'#ff9a80',1.4))+T("M3 19 h23 v5 h-23z",'#5b5866',F("M3 22 h23 v3 h-23z",'#3d3a48'),1.5),
    'magnet':lambda:T("M4 4 h7 v11 a3 3 0 0 0 6 0 v-11 h7 v12 a10 9.5 0 0 1 -20 0z",'#e23b35',F("M4 4 h7 v5 h-7z M17 4 h7 v5 h-7z",'#e8e6f0')+F("M20 9 h5 v14 l-8 3z",'#a62433')),
    'hat':lambda:G(hat('blue',50,40),-1,2,.3),'ribbon':lambda:G(ribbon('pink',32,20),0,1,.44),
    'fan':lambda:G(fan('green',32,34),0,0,.34) ,'bag':lambda:G(bag('red'),3,1,.36),
    }
    if n in COL:
        b,d,l=COL[n]; return T("M5 9 C8 2 18 1 22 6 C28 10 26 20 20 23 C15 27 7 25 4 20 C1 16 2 12 5 9Z",b,F("M18 3 C26 12 20 22 10 27 L28 28 L28 3Z",d)+E(10,9,3.4,2.4,l))+C(25,24,2,b,O,1.2)
    return I[n]()
NAMES=['apple','banana','strawberry','peach','carrot','onion','cucumber','soccer ball','baseball','pen','eraser','ruler','notebook','stapler','magnet','hat','ribbon','fan','bag']
def heart(): return T("M12 21 C2 14 1 9 3 5 C6 1 11 3 12 7 C13 3 18 1 21 5 C23 9 22 14 12 21Z",'#f0506a',F("M14 5 C20 8 18 16 11 22 L24 22 L24 2Z",'#b82e4e')+E(7,7,2,1.8,'#ffb3c0'))
def takos(): return L("M2 24 L22 4",'#c98f58',2)+''.join(C(x,y,4.6,'#b8652f',O,1.4)+E(x-1.2,y-1.6,2.2,1.4,'#6b2d1c') for x,y in[(8,18),(13,13),(18,8)])
