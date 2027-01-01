import numpy as np, colorsys, sys
from PIL import Image
im=np.asarray(Image.open('out/tex/chicken_0.png').convert('RGB')).astype(np.float32)/255
r,g,b=im[...,0],im[...,1],im[...,2]; mx=im.max(-1); mn=im.min(-1); v=mx; s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0)
h=np.zeros_like(mx); d=np.maximum(mx-mn,1e-6)
h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
red=((h<14)|(h>330))&(s>0.35)
H0,W0=mx.shape; yy0,xx0=np.mgrid[0:H0,0:W0]; kk=2048/700
headz=np.zeros_like(red)
for x0,y0,x1,y1 in [(0,0,90,105),(560,205,700,365),(610,620,700,700)]: headz|=(xx0>x0*kk)&(xx0<x1*kk)&(yy0>y0*kk)&(yy0<y1*kk)
red&=headz
H,W=mx.shape; yy,xx=np.mgrid[0:H,0:W]; k=2048/700
prot=np.zeros_like(red)
for cx,cy,rad in [(320,540,16),(405,650,16)]: prot|=((xx-cx*k)**2+(yy-cy*k)**2)<(rad*k)**2   # eyes
for x0,y0,x1,y1 in [(0,55,38,95),(628,262,672,300)]: prot|=(xx>x0*k)&(xx<x1*k)&(yy>y0*k)&(yy<y1*k)&(v>0.55) # beaks (light pixels only)
legs=(h>36)&(h<60)&(s>0.18)&(v>0.45)   # pale yellow scales of the legs/feet
keep=red|prot|legs
# white feathers: keep the luminance detail, cool-white tint
lum=0.3*r+0.59*g+0.11*b; L=np.clip(0.87+0.28*(lum-0.45),0,1)[...,None]
white=np.concatenate([L*0.99,L*0.985,L*0.965],-1)
red2=np.stack([np.clip(r*1.15,0,1),g*0.85,b*0.85],-1)
out=np.where(keep[...,None],np.where(red[...,None],red2,im),white)
# soften seams of the mask a little
Image.fromarray((out*255).astype(np.uint8)).save('assets/hen_white.png')
t=Image.fromarray((out*255).astype(np.uint8)); t.thumbnail((700,700)); t.save('out/tex/hen_white_small.jpg')
