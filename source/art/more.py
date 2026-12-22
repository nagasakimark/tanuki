from chars import *
from extra import head,limb,SK,gfish
# ---------- CAT ----------
cw,cd,cl,co='#fbf3e6','#d6c3b8','#ffffff','#ee9a45'
def cat_back(): return T("M118 196 C158 200 168 170 156 150 C150 138 160 124 150 112 C166 116 172 136 168 150 C180 180 156 214 116 210Z",cw,F("M150 112 C166 116 172 136 168 150 C162 146 158 146 155 148 C150 138 160 124 150 112Z",'#4a3a3c')+F("M150 176 C140 196 126 202 114 204 L118 214 L160 200Z",cd))
def cat_body():
    pat=''.join(C(x,y,3.4,'#ffe08a','none')+''.join(C(x+dx,y+dy,1.7,'#ffe08a','none') for dx,dy in((-4,-4),(0,-6),(4,-4))) for x,y in[(58,200),(110,206),(44,152),(128,154),(86,196)])
    return robe('#2f8f8a','#1f6266','#62bdb0','#fff1d0','#f0a03c','#b86e22',pat,skin=cw,under='#fff1d0')
def cat_head():
    s=''
    for i,m in enumerate(('','translate(170 0) scale(-1 1)')):
        s+=f'<g transform="{m}">'+T("M42 66 C36 46 36 32 42 20 C56 24 68 34 76 46Z",co if i==0 else '#4a3a3c',F("M47 58 C43 44 43 36 47 29 C55 33 61 39 66 47Z",'#f4a0a8'))+'</g>'
    s+=T("M85 36 C54 36 34 54 32 80 C31 106 56 121 85 121 C114 121 139 106 138 80 C136 54 116 36 85 36Z",cw,
        F("M112 36 C130 62 124 100 96 122 L144 118 L144 40Z",cd)+F("M30 80 C32 54 52 38 76 36 C78 50 70 64 54 70 C44 74 36 80 34 90Z",co)+F("M100 36 C118 40 134 54 138 78 C130 80 118 74 112 64 C106 56 100 46 100 36Z",'#4a3a3c')
        +F("M34 78 C38 58 52 46 66 42 C54 52 48 60 46 72Z",'#ffc07a')+L("M85 38 L85 50 M78 38 L79 47 M92 38 L91 47",'#b98a6a',2))
    s+=L("M22 84 L46 88 M22 97 L46 96 M148 84 L124 88 M148 97 L124 96",O,1.4)
    return s
def cat_m(o):
    n=T("M79 92 C81 89 89 89 91 92 C91 96 87 98 85 98 C83 98 79 96 79 92Z",'#ee7f8c','',1.2)
    if o==0:return n+L("M85 98 L85 101 Q79 107 73 102 M85 101 Q91 107 97 102",O,1.7)
    if o==1:return n+T("M75 101 C80 104 90 104 95 101 C95 116 75 116 75 101Z",'#7a2430',E(85,113,6,4,'#ef7f7a'),1.6)
    return n+T("M70 100 C77 105 93 105 100 100 C99 115 92 118 85 118 C78 118 71 115 70 100Z",'#7a2430',E(85,116,8,5,'#ef7f7a')+F("M74 102 l3 5 l2 -4z M96 102 l-3 5 l-2 -4z",'#fff'),1.7)
def cat_eye(x): return E(x,78,11,11.5,'#d6ee7a',O,1.8)+E(x,78,4,9,'#1c1018')+C(x-3,73,2.4,'#fff','none')
def bellc(): return C(85,125,6,'#f2c230',O,1.5)+L("M80 125 h10 M85 126 v4",O,1.2)
cat=dict(back=cat_back,body=cat_body,head=cat_head,hands=lambda:hands(cw,cd,'#62bdb0','#1f6266'),
 eyes=dict(open=lambda:cat_eye(58)+cat_eye(112),shut=lambda:shut(58,79,10,False)+shut(112,79,10,False),happy=lambda:shut(58,80,11)+shut(112,80,11)+blush(46,95)+blush(124,95,'#e07a78')),
 mouth=[lambda:cat_m(0),lambda:cat_m(1),lambda:cat_m(2)],extra=lambda:'')
# ---------- GHOST ----------
gw,gd,gl='#eef4fb','#aebcd8','#ffffff'
def gh_body():
    s=T("M85 34 C50 34 34 58 32 96 C30 130 24 160 20 200 C26 214 36 206 42 212 C50 222 60 208 70 216 C80 224 92 224 100 216 C110 208 120 222 128 212 C136 206 144 214 150 200 C146 160 140 130 138 96 C136 58 120 34 85 34Z",gw,
      F("M112 34 C130 70 122 150 100 224 L154 218 L150 60Z",gd)+F("M34 96 C36 64 50 44 70 38 C56 54 50 74 48 104 C46 140 40 170 34 204 L18 204Z",gl)+L("M62 150 C60 172 58 190 52 206 M112 150 C114 172 116 190 122 206",'#93a4c6',1.8))
    return s
def gh_head():
    return T("M40 62 C60 52 110 52 130 62 L132 72 C110 62 60 62 38 72Z",'#fdf6e2',F("M100 54 L134 62 L134 74 L104 66Z",'#d8c9a6'),1.5)+T("M85 34 L102 62 L68 62Z",'#fdf6e2',F("M88 36 L104 64 L90 64Z",'#d8c9a6'),1.6)+L("M80 54 q5 -5 10 0",'#d8432f',2.2)
def gh_m(o):
    if o==0:return E(85,103,4,4.6,'#5a2a50',O,1.5)
    if o==1:return T("M74 99 C78 96 92 96 96 99 C98 118 72 118 74 99Z",'#5a2a50',E(85,114,7,4,'#f08aa0'),1.6)
    return L("M68 99 Q85 112 102 99",O,2.2)+T("M84 105 C84 124 100 124 99 102 C94 105 88 106 84 105Z",'#f08aa0',F("M93 103 h8 v20 l-6 0z",'#c8607c'),1.5)
def gh_eye(x): return E(x,84,8.5,11,'#2b2a4a',O,1.4)+C(x-3,79,3.2,'#fff','none')+C(x+3,89,1.6,'#9ab0ff','none')
ghost=dict(back=lambda:'',body=gh_body,head=gh_head,hands=lambda:hands(gw,gd,gl,gd),
 eyes=dict(open=lambda:gh_eye(61)+gh_eye(109)+blush(47,100,'#f0a8c8')+blush(123,100,'#d890b8'),shut=lambda:shut(61,86,9,False)+shut(109,86,9,False),happy=lambda:shut(61,86,10)+shut(109,86,10)+blush(47,100,'#f0a8c8')+blush(123,100,'#d890b8')),
 mouth=[lambda:gh_m(0),lambda:gh_m(1),lambda:gh_m(2)],extra=lambda:'')
# ---------- SNOW GIRL ----------
yh,yd,yl='#6f9fe0','#4468b0','#a9d0ff'
ys,ysd='#fde9e4','#e2b8c4'
def yu_back(): return T("M85 28 C40 28 26 66 28 110 C28 150 20 180 26 200 L62 206 L108 206 L144 200 C150 180 142 150 142 110 C144 66 130 28 85 28Z",yh,F("M116 30 C140 90 126 160 110 210 L152 206 L150 60Z",yd)+L("M36 120 C36 150 32 176 34 198 M46 140 C46 164 44 184 46 202",yl,2)+L("M134 120 C134 150 138 176 136 198",yd,2))
def yu_body():
    fl=''.join(L(f"M{x-5} {y} h10 M{x-2.5} {y-4.4} l5 8.800 M{x+2.5} {y-4.4} l-5 8.800",'#8ab6ea',1.7) for x,y in[(58,198),(108,204),(86,192),(44,152),(128,154)])
    return robe('#f3f8ff','#b8c8e8','#ffffff','#7fb0ee','#5a7fd0','#3a5aa0',fl,skin=ys,under='#ffffff')
def yu_head():
    s=T("M85 42 C58 42 44 58 44 82 C44 106 64 121 85 121 C106 121 126 106 126 82 C126 58 112 42 85 42Z",ys,F("M106 44 C120 66 114 104 92 122 L132 116 L132 46Z",ysd))
    s+=T("M85 26 C50 26 32 50 36 100 C44 96 48 86 50 74 C56 74 60 70 62 62 C64 70 70 74 76 74 C80 70 82 66 84 60 C88 68 94 74 100 74 C104 70 106 66 107 62 C110 70 114 74 120 74 C122 86 126 96 134 100 C138 50 120 26 85 26Z",yh,F("M108 28 C122 44 124 60 122 76 L128 100 L142 102 L140 40Z",yd)+F("M42 72 C44 50 56 38 72 34 C60 44 54 54 52 68Z",yl))
    x,y=120,48
    return s+L(f"M{x-9} {y} h18 M{x-4.500} {y-8} l9 16 M{x+4.500} {y-8} l-9 16",O,5)+L(f"M{x-9} {y} h18 M{x-4.500} {y-8} l9 16 M{x+4.500} {y-8} l-9 16",'#e8f6ff',2.6)
def yu_m(o):
    if o==0:return L("M78 105 Q85 110 92 105",'#a8405a',2.2)
    if o==1:return T("M77 102 C81 100 89 100 93 102 C93 115 77 115 77 102Z",'#8a2a44',E(85,112,5,3,'#f28a98'),1.5)
    return T("M73 101 C80 104 90 104 97 101 C96 114 90 116 85 116 C80 116 74 114 73 101Z",'#8a2a44',E(85,114,7,3.6,'#f28a98')+R(78,102,14,3,'#fff'),1.6)
def yu_eye(x): return E(x,86,8.5,10.5,'#fffaf0',O,1.8)+E(x,87.5,6,8,'#4a86d8')+E(x,88.5,3.2,4.8,'#1c1838')+C(x-2.6,83,2.6,'#fff','none')+C(x+2,92,1.4,'#c8e8ff','none')+L(f"M{x-9} 80 Q{x} 71 {x+9} 80",O,2.6)
snow=dict(back=yu_back,body=yu_body,head=yu_head,hands=lambda:hands(ys,ysd,'#ffffff','#b8c8e8'),
 eyes=dict(open=lambda:yu_eye(64)+yu_eye(106)+blush(54,101,'#f8aab4')+blush(116,101,'#e898aa'),shut=lambda:shut(64,88,8,False)+shut(106,88,8,False)+blush(54,101,'#f8aab4')+blush(116,101,'#e898aa'),happy=lambda:shut(64,88,9)+shut(106,88,9)+blush(54,101,'#f8949f')+blush(116,101,'#e8849a')),
 mouth=[lambda:yu_m(0),lambda:yu_m(1),lambda:yu_m(2)],extra=lambda:'')
NEW=dict(cat=cat,ghost=ghost,snow=snow)
# ---------- pictures for new words ----------
def fcat(c='#ee9a45',d='#b86a24'): return T("M5 12 L5 3 L11 7 C13 6 15 6 17 7 L23 3 L23 12 C26 20 21 25 14 25 C7 25 2 20 5 12Z",c,F("M17 4 h9 v23 h-12 C20 20 20 12 17 4Z",d))+E(10,14,1.6,2.4,O)+E(18,14,1.6,2.4,O)+P("M12.6 17.500 h2.800 l-1.400 1.800z",'#f4a0a8',w=.8)+L("M1 16 l5 .6 M1 20 l5 -.6 M27 16 l-5 .6 M27 20 l-5 -.6",O,1)
def frab(c='#fbf3f0',d='#d2b8c0'): return T("M7 13 C4 4 6 0 9 1 C12 2 12 8 12 11 C13 10.600 15 10.600 16 11 C16 8 16 2 19 1 C22 0 24 4 21 13 C25 19 21 26 14 26 C7 26 3 19 7 13Z",c,F("M17 0 h9 v27 h-12 C21 20 19 8 17 0Z",d))+E(10.500,17,1.400,2.200,O)+E(17.500,17,1.400,2.200,O)+C(14,20.500,1.200,'#f08a98','none')
def fbird(c='#4fa3dc',d='#2f6fb0'): return T("M3 13 L7 10 C9 4 18 3 21 10 L27 9 L24 15 C23 23 10 25 7 17Z",c,F("M15 8 C20 12 18 18 10 23 L25 23 L28 8Z",d)+E(12,18,4,3,'#fdf1da'))+P("M7 10.500 L1 13 L7 14.500Z",'#f2b02c',w=1)+C(11,10,1.500,O,'none')+L("M12 22 v4 M16 22 v4",O,1.400)
def ffish(c='#ff6a45',d='#c93c2c'): return G(T("M2 9 C6 1 18 1 22 8 L31 2 L30 9 L32 16 L22 11 C17 17 6 17 2 9Z",c,F("M10 12 C18 14 24 11 32 16 L22 18 L8 18Z",d),1.700)+C(8,8,1.700,O,'none'),0,6,.86)
ANI=dict(cat=fcat,rabbit=frab,bird=fbird,fish=ffish)
def drum(k=1):
    s=P("M20 92 L10 112 H22 L32 94Z M100 92 L110 112 H98 L88 94Z",'#8a5a38')
    s+=T("M30 14 C6 30 6 82 30 98 H90 C114 82 114 30 90 14Z",'#b8432f',F("M74 10 H120 V104 H70Z",'#7e2530')+F("M24 22 C10 40 12 70 24 90 L34 96 V16Z",'#e2694a'))
    s+=E(60,56,40,42,'#fdf1da',O,2.2)+T("M60 14 A40 42 0 0 1 60 98 A60 60 0 0 0 60 14Z",'#dcc39a','',0)+E(60,56,40,42,'none',O,2.2)+''.join(C(60+44.5*__import__('math').cos(a*.449),56+46*__import__('math').sin(a*.449),2.4,'#ffd35a',O,1) for a in range(14))
    s+=''.join(G(T("M0 0 C-14 -4 -18 -20 -4 -24 C-10 -14 0 -12 0 0Z",'#d8432f','',0),60,56,1,120*i) for i in range(3))
    return s
def door():
    s=R(0,0,340,240,'#7a4c30')+''.join(R(i*34,0,32,240,'#8a5838' if i%2 else '#7f5033')+L(f"M{i*34+10} 0 C{i*34+6} 80 {i*34+16} 160 {i*34+9} 240",'#64402a',1.6) for i in range(10))
    s+=R(0,30,340,22,'#4a4656',O,2)+R(0,180,340,22,'#4a4656',O,2)+''.join(C(18+i*34,y,5,'#c9a24a',O,1.4) for i in range(10) for y in(41,191))
    return s+R(334,0,6,240,'#2b1a22')+C(306,150,15,'none','#c9a24a',5)+C(306,134,5,'#c9a24a',O,1.4)
MX={
 'jump':lambda:limb("M12 17 L6 19 L8 24 M15 17 L20 19 L18 24",SK,2.6)+limb("M12 11 L6 6 M16 11 L22 6",SK,2.4)+T("M10 9 H18 L17 18 H11Z",'#f2c230',F("M15 8 h5 v12 h-6z",'#c48a22'),1.4)+head(14,5.500,3.800)+L("M8 27 h12",'#8a7f96',2),
 'fly':lambda:T("M14 15 C8 4 2 4 1 9 C3 10 3 12 5 13 C6 15 9 17 14 18Z M14 15 C20 4 26 4 27 9 C25 10 25 12 23 13 C22 15 19 17 14 18Z",'#e8f4ff',F("M14 13 h14 v3 l-14 3z",'#a9c4e8'),1.500)+T("M11 14 H17 L16 23 H12Z",'#8d4bb0','',1.300)+head(14,10.500,3.600),
 'cat':fcat,'rabbit':frab,'bird':fbird,'fish':ffish,
 'rain':lambda:T("M6 15 C1 15 1 8 7 8 C8 2 18 2 20 7 C27 6 28 15 22 15Z",'#cfd8ee',F("M16 5 C22 8 20 13 12 16 L28 16 L28 4Z",'#93a4c6'),1.500)+L("M8 19 l-2 5 M14 19 l-2 6 M20 19 l-2 5",'#4fa3dc',2.200),
 'drum':lambda:G(drum(),1,1,.215),
 'kite':lambda:T("M14 1 L24 11 L14 23 L4 11Z",'#d8432f',F("M14 1 L24 11 L14 11Z",'#ffd35a')+F("M4 11 L14 11 L14 23Z",'#3f7fd6'))+L("M14 23 q5 2 1 5",O,1.400),
 'flowers':lambda:L("M9 13 L13 27 M19 12 L14 27 M14 8 L14 27",'#2c6e3c',2)+''.join(''.join(C(x+3.200*dx,y+3.200*dy,2.500,c,O,.8) for dx,dy in((0,-1),(1,-.2),(.6,.9),(-.6,.9),(-1,-.2)))+C(x,y,2,'#ffe08a','none') for x,y,c in((7,10,'#f28ab8'),(21,9,'#7db4f5'),(14,5.500,'#ff7d63'))),
 'ice':lambda:P("M5 15 H23 L19 25 H9Z",'#7db4f5',w=1.500)+F("M15 16 h7 l-3 8 h-5z",'#3f7fd6')+T("M4 15 C3 9 8 9 9 6 C11 1 18 1 19 6 C21 9 25 9 24 15Z",'#fbfdff',F("M9 6 C11 1 18 1 19 6 C22 9 20 11 17 9 C15 13 12 12 11 9 C8 11 7 9 9 6Z",'#f0506a')),
 'goldfish':lambda:F("M6 4 H22 C26 10 26 20 20 26 H8 C2 20 2 10 6 4Z",'#bfe4f5')+L("M6 4 H22 C26 10 26 20 20 26 H8 C2 20 2 10 6 4Z",O,1.600)+G(gfish(),5,10,.56)+L("M7 7 H21",'#fff',1.600),
 'cake':lambda:T("M3 14 H25 V25 H3Z",'#fdf1da',F("M3 18 h22 v3 h-22z",'#f0506a')+F("M20 13 h6 v13 h-6z",'#000','opacity=".15"'),1.500)+T("M3 14 C3 10 25 10 25 14 C23 18 21 14 19 16 C17 18 15 14 13 16 C10 18 8 14 6 16 C4 17 3 16 3 14Z",'#ff9ab0','',1.300)+L("M14 11 V5",'#4fa3dc',2.400)+C(14,3.400,1.900,'#ffb02c','none'),
 'getup':lambda:C(14,15,7,'#ffb02c',O,1.500)+L("M14 2 v3 M4 6 l2.500 2.500 M24 6 l-2.500 2.500 M1 15 h3 M27 15 h-3",'#ff8a2c',2.200)+R(0,19,28,9,'#4a6fc0')+L("M1 19 h26",O,1.800),
 'bed':lambda:P("M2 9 h3 v16 h-3z M24 15 h3 v10 h-3z",'#8a5a38',w=1.200)+R(4,17,21,5,'#7db4f5',O,1.300)+C(9,14.500,3.200,SK,O,1.200)+L("M17 4 h5 l-5 5 h5 M23 1 h3 l-3 3 h3",'#8f84d8',1.600),
 'poster':lambda:T("M4 2 H24 V26 H4Z",'#f2dfb0',F("M18 2 h7 v25 h-7z",'#d2b67c'),1.500)+G(tan_head(False),6.500,7,.09)+C(14,3.500,1.500,'#d8432f','none'),
 'medal':lambda:P("M8 1 L14 12 L20 1Z",'#d8432f',w=1.300)+C(14,18,8,'#f2c230',O,1.600)+F("M14 12.500 l1.700 3.500 l3.800 .5 l-2.800 2.700 l.7 3.800 l-3.400 -1.800 l-3.400 1.800 l.7 -3.800 l-2.800 -2.700 l3.800 -.5z",'#fff3b8'),
}
if __name__=='__main__':
    im=Image.new('RGBA',(760,420),(70,60,100,255)); x=0
    for n,c in NEW.items():
        for e,m in(('open',0),('happy',2)):
            im.alpha_composite(sprite(184,264,G(c['back']()+c['body']()+c['head']()+c['mouth'][m]()+c['eyes'][e]()+c['hands'](),7,28)),(x,0)); x+=125
    x=4
    for k in MX: im.alpha_composite(sprite(28,28,MX[k]()),(x,275)); x+=32
    im.alpha_composite(sprite(120,114,drum()),(4,306)); im.alpha_composite(sprite(340,240,door()).resize((170,120),0),(140,306))
    im.resize((1520,840),0).save('/tmp/more.png')
