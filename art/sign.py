# The lit sign: richer colour on the letters, and a soft glow on its own layer so it can switch on with the sign. Also puts the city slightly out of focus.
import numpy as np
from PIL import Image, ImageFilter
import os; H=os.path.dirname(os.path.abspath(__file__))+'/'; R=O=H+'out/'; P=H+'photos/'
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
im=np.asarray(Image.open(R+'roof.png').convert('RGBA')).astype(np.float32)/255; rgb,al=im[...,:3].copy(),im[...,3:]; h,w=al.shape[:2]; r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]; yy=np.arange(h)[:,None]/h; xx=np.arange(w)[None,:]/w
face=smooth(r,.80,.90)*smooth(g,.56,.66)*(1-smooth(g,.80,.88))*smooth(b,.30,.38)*(1-smooth(b,.62,.72))*((yy>.36)&(yy<.64)&(xx>.18)&(xx<.82)); tel=smooth(r,.85,.95)*smooth(g,.30,.40)*(1-smooth(g,.72,.80))*smooth(b,.30,.40)*((yy>.645)&(yy<.755)&(xx>.5)&(xx<.79))
def mix(c,m,k): return rgb*(1-(m*k)[...,None])+np.array(c)*(m*k)[...,None]*(.86+.14*(rgb.mean(-1,keepdims=True)/max(1e-3,float(rgb[m>.8].mean() if (m>.8).any() else 1))))
rgb=mix([1.0,.735,.17],face,.86); rgb=mix([1.0,.34,.40],tel,.7); Image.fromarray((np.clip(np.dstack([rgb,al]),0,1)*255+.5).astype(np.uint8),'RGBA').save(O+'roof.png')
def glow(m,c,rads,gain):
    s=Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)).resize((800,round(800*h/w)),Image.BILINEAR); a=sum(np.asarray(s.filter(ImageFilter.GaussianBlur(q))).astype(np.float32)/255*k for q,k in rads); return np.clip(a*gain,0,1),np.array(c)
a1,c1=glow(face,[1,.66,.12],((6,.45),(22,.6),(60,.8)),.95); a2,c2=glow(tel,[1,.25,.33],((5,.5),(18,.8)),.9); A=1-(1-a1)*(1-a2); C=(a1[...,None]*c1+a2[...,None]*c2)/np.maximum(a1+a2,1e-4)[...,None]; edge=smooth(np.minimum.reduce([np.linspace(0,1,A.shape[1])[None,:]*np.ones_like(A),1-np.linspace(0,1,A.shape[1])[None,:]*np.ones_like(A),np.linspace(0,1,A.shape[0])[:,None]*np.ones_like(A)*1.6]),0,.09)
Image.fromarray((np.dstack([C,A*edge])*255+.5).astype(np.uint8),'RGBA').save(O+'roof-glow.png')
c=Image.open(P+'city.png').convert('RGB'); c=c.filter(ImageFilter.GaussianBlur(1.9)); a=np.asarray(c).astype(np.float32)/255; l=(a*[.2126,.7152,.0722]).sum(-1,keepdims=True); a=l+(a-l)*1.28; a=a*(1+.30*smooth(l,.28,.7)); Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(P+'city-soft.png')
