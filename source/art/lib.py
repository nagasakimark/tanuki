import subprocess,numpy as np,io,itertools
from PIL import Image
O='#2b1a22'
_n=itertools.count()
def P(d,f,s=O,w=1.7,x=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def F(d,f,x=''): return f'<path d="{d}" fill="{f}" {x}/>'
def L(d,s=O,w=1.3,x=''): return f'<path d="{d}" fill="none" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
def C(x,y,r,f,s=O,w=1.7): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{s}" stroke-width="{w if s!="none" else 0}"/>'
def E(x,y,rx,ry,f,s='none',w=1.6,t=''): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}" stroke="{s}" stroke-width="{w if s!="none" else 0}" {t}/>'
def R(x,y,w,h,f,s='none',sw=1.6,rx=0): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" stroke="{s}" stroke-width="{sw if s!="none" else 0}"/>'
def T(d,base,inner,w=1.7):
    """shape with clipped inner shading, then outline"""
    i=next(_n)
    return f'<clipPath id="c{i}"><path d="{d}"/></clipPath><path d="{d}" fill="{base}"/><g clip-path="url(#c{i})">{inner}</g>'+(L(d,O,w) if w else '')
def G(s,x=0,y=0,k=1,r=0,cx=0,cy=0,extra=''): return f'<g transform="translate({x} {y}) scale({k}) rotate({r} {cx} {cy})" {extra}>{s}</g>'
def lin(i,stops,x1=0,y1=0,x2=0,y2=1,u=''):
    return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" {u}>'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in [(s+(1,))[:3] for s in stops])+'</linearGradient>'
def rad(i,stops,u=''):
    return f'<radialGradient id="{i}" {u}>'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in [(s+(1,))[:3] for s in stops])+'</radialGradient>'
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def render(w,h,body,k=6,scale=1.0):
    W,H=round(w*scale),round(h*scale)
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*k}" height="{H*k}" viewBox="0 0 {w} {h}" preserveAspectRatio="none">{body}</svg>'
    p=subprocess.run(['rsvg-convert','-f','png','--unlimited'],input=svg.encode(),capture_output=True)
    if p.returncode: raise SystemExit(p.stderr.decode()[:400])
    a=np.asarray(Image.open(io.BytesIO(p.stdout)).convert('RGBA')).astype(np.float32)/255
    a[...,:3]*=a[...,3:]
    a=a.reshape(H,k,W,k,4).mean((1,3))
    al=a[...,3:]; rgb=np.where(al>0,a[...,:3]/np.maximum(al,1e-4),0)
    return rgb,al[...,0]
def post(rgb,levels=20,dith=.55):
    h,w,_=rgb.shape
    b=np.tile(B4,(h//4+1,w//4+1))[:h,:w,None]
    return np.clip(np.round(rgb*levels+b*dith)/levels,0,1)
def sprite(w,h,body,scale=1.0,levels=22,dith=.35,thr=.5):
    rgb,al=render(w,h,body,scale=scale)
    rgb=post(rgb,levels,dith); m=(al>thr)
    return Image.fromarray((np.dstack([rgb*m[...,None],m])*255).round().astype(np.uint8),'RGBA')
def soft(w,h,body):
    rgb,al=render(w,h,body); al=np.clip(np.round(al*10+np.tile(B4,(al.shape[0]//4+1,al.shape[1]//4+1))[:al.shape[0],:al.shape[1]]*.9)/10,0,1)
    return Image.fromarray((np.dstack([rgb,al])*255).round().astype(np.uint8),'RGBA')
