import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
W,H=2560,1440
def noise(h,w,s,seed):
    r=np.random.default_rng(seed).random((int(h/s)+4,int(w/s)+4)).astype(np.float32);return cv2.resize(r,(w,h),interpolation=cv2.INTER_CUBIC)
def ell(n): n=max(1,int(n));return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1))
def warp(a,amp,s,seed,interp=cv2.INTER_LINEAR):
    h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);return cv2.remap(a,x+(noise(h,w,s,seed)-.5)*2*amp,y+(noise(h,w,s,seed+9)-.5)*2*amp,interp,borderMode=cv2.BORDER_CONSTANT)
def load(n):
    c=np.array(Image.open(f'out/{n}.png').convert('RGBA'));i=np.array(Image.open(f'out/{n}_id.png').convert('RGBA'))
    return c,i
def tone(rgb,sat=1.2,gam=1.,con=1.05):
    f=(rgb/255.)**gam;l=f@np.array([.3,.59,.11],np.float32);f=l[...,None]+(f-l[...,None])*sat;f=(f-.5)*con+.5;return np.clip(f*255,0,255).astype(np.float32)
def inked(n,hgt=None,rot=0,line=5,sat=1.25,gam=.85,seed=1,flip=False,wid=None,scene=False,gloss=.5,rim=(255,255,255),shade=(40,20,90)):
    c,i=load(n)
    if not scene:
        ys,xs=np.where(c[...,3]>20);p=3;b=(slice(max(0,ys.min()-p),ys.max()+p),slice(max(0,xs.min()-p),xs.max()+p));c,i=c[b],i[b]
        k=(hgt/c.shape[0]) if hgt else wid/c.shape[1];sz=(int(c.shape[1]*k),int(c.shape[0]*k))
        pre=c.astype(np.float32);pre[...,:3]*=pre[...,3:]/255
        c=cv2.resize(pre,sz,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR);i=cv2.resize(i,sz,interpolation=cv2.INTER_NEAREST)
        if flip:c,i=c[:,::-1].copy(),i[:,::-1].copy()
        pad=90;c=cv2.copyMakeBorder(c,pad,pad,pad,pad,cv2.BORDER_CONSTANT);i=cv2.copyMakeBorder(i,pad,pad,pad,pad,cv2.BORDER_CONSTANT)
        if rot:
            h,w=c.shape[:2];d=int(np.hypot(h,w));M=cv2.getRotationMatrix2D((w/2,h/2),rot,1);M[:,2]+=[(d-w)/2,(d-h)/2]
            c=cv2.warpAffine(c,M,(d,d),flags=cv2.INTER_LINEAR);i=cv2.warpAffine(i,M,(d,d),flags=cv2.INTER_NEAREST)
    else:
        c=c.astype(np.float32);c[...,:3]*=c[...,3:]/255
    c=warp(c,2.6,55,seed);i=warp(i,2.6,55,seed,cv2.INTER_NEAREST)
    h,w=c.shape[:2];a=c[...,3]/255;rgb=c[...,:3]/np.maximum(a,.01)[...,None]
    rgb=tone(np.clip(rgb,0,255),sat,gam)
    d=i.astype(np.int32);e=np.zeros((h,w),np.uint8)
    e[1:]|=(np.abs(d[1:]-d[:-1]).sum(-1)>0);e[:,1:]|=(np.abs(d[:,1:]-d[:,:-1]).sum(-1)>0)
    # variable line weight
    nz=noise(h,w,130,seed+3);thick=cv2.dilate(e,ell(line*.62));thin=cv2.dilate(e,ell(line*.34));ink=np.where(nz>.42,thick,thin).astype(np.float32);ink=cv2.GaussianBlur(ink,(0,0),1.1)
    ink=np.clip((ink-.25)*2,0,1)
    if not scene:
        # painted volume: light from upper-left, coloured shade lower-right
        yy,xx=np.mgrid[0:h,0:w].astype(np.float32);t=(xx/w*.45+yy/h*.75);t=np.clip((t-.45)*1.3,0,.55)[...,None]
        rgb=rgb*(1-t)+rgb*(np.array(shade,np.float32)/255*.9+.18)*t
        # gloss strokes hugging the light side of the lines
        off=int(line*1.7);sh=np.zeros_like(e);sh[off:,off:]=e[:-off,:-off]
        g=cv2.dilate(sh,ell(line*.38)).astype(np.float32);g*=(noise(h,w,95,seed+20)>.6);g=cv2.GaussianBlur(g,(0,0),1)[...,None]*gloss
        rgb=rgb*(1-g)+np.array(rim,np.float32)*g
        # hatching in shade
        hat=((xx+yy*1.0)%26<4.2)&(noise(h,w,70,seed+30)>.72)&(t[...,0]>.18);hh=cv2.GaussianBlur(hat.astype(np.float32),(0,0),.9)[...,None]*.33;rgb*=1-hh
    rgb=rgb*(1-ink[...,None])+np.array([8,6,14])*ink[...,None]
    return np.clip(rgb,0,255),a
def blend(cv,rgb,a,x,y):
    h,w=a.shape;x,y=int(x),int(y);x0,y0,x1,y1=max(0,x),max(0,y),min(cv.shape[1],x+w),min(cv.shape[0],y+h)
    if x1<=x0 or y1<=y0:return
    s=(slice(y0-y,y1-y),slice(x0-x,x1-x));A=a[s][...,None];cv[y0:y1,x0:x1]=cv[y0:y1,x0:x1]*(1-A)+(rgb[s] if isinstance(rgb,np.ndarray) and rgb.ndim==3 else np.array(rgb,np.float32))*A
def smooth(m,s=1.3): return np.clip((cv2.GaussianBlur(m,(0,0),s)-.3)*2.5,0,1)
def stick(cv,rgb,a,cx,cy,black=9,white=13,shadow=True,glow=None,mask=None):
    """draw centred with black + white contour"""
    if glow: rgb=np.pad(rgb,((170,170),(170,170),(0,0)));a=np.pad(a,170)
    h,w=a.shape;x,y=cx-w/2,cy-h/2;m=(a>.5).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,ell(5))
    B=cv2.dilate(m,ell(black));Wh=cv2.dilate(m,ell(black+white))
    T=cv if mask is None else cv.copy()
    if glow: 
        g=cv2.GaussianBlur(cv2.dilate(m,ell(40)).astype(np.float32),(0,0),45)*.85;blend(T,glow,g,x,y)
    if shadow:
        blend(T,(10,5,25),cv2.GaussianBlur(Wh.astype(np.float32),(0,0),9)*.5,x+14,y+20)
    if white:blend(T,(255,255,255),smooth(Wh.astype(np.float32),2),x,y)
    blend(T,(8,6,14),smooth(B.astype(np.float32),2),x,y);blend(T,rgb,a,x,y)
    if mask is not None: cv[:]=cv*(1-mask[...,None])+T*mask[...,None]
def grad(top,bot,h=H,w=W):
    t=np.linspace(0,1,h)[:,None,None].astype(np.float32);return (np.array(top)*(1-t)+np.array(bot)*t)*np.ones((1,w,1),np.float32)
def number(size,font='luckiest-guy.ttf',style='gold',rot=-5,depth=46,seed=4):
    f=ImageFont.truetype(font,size);P=170
    b=f.getbbox('27',stroke_width=0);w,h=b[2]-b[0]+2*P,b[3]-b[1]+2*P
    M=np.zeros((h,w),np.float32)
    for ch,dx,dy,r in (('2',0,0,4),('7',f.getlength('2')-size*.012,-size*.02,-3)):
        im=Image.new('L',(w,h));ImageDraw.Draw(im).text((P-b[0]+dx,P-b[1]+dy),ch,font=f,fill=255);im=im.rotate(r,resample=Image.BICUBIC,center=(P+dx+size*.25,h/2));M=np.maximum(M,np.array(im)/255.) if 0 else np.maximum(M,np.array(im,np.float32)/255.)
    if rot:
        im=Image.fromarray((M*255).astype(np.uint8)).rotate(rot,resample=Image.BICUBIC);M=np.array(im,np.float32)/255.
    M=warp(M,3,80,seed);m=(M>.5).astype(np.uint8);S=m.copy()
    for k in range(0,depth,2):
        q=np.zeros_like(m);dx,dy=int(k*.55),k;q[dy:,dx:]=m[:h-dy,:w-dx];S|=q
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);ys=np.where(m.any(1))[0];t=np.clip((yy-ys[0])/(ys[-1]-ys[0]),0,1)[...,None]
    if style=='gold': stops=[(255,250,150),(255,216,40),(255,160,10)];side=(176,78,4);side2=(120,44,2)
    else: stops=[(188,190,205),(140,142,160),(92,92,116)];side=(58,56,78);side2=(36,34,52)
    s=[np.array(q,np.float32) for q in stops];face=np.where(t<.5,s[0]*(1-t*2)+s[1]*t*2,s[1]*(2-t*2)+s[2]*(t*2-1))
    if style=='gold':
        # hard cartoon band
        band=((yy-ys[0])/(ys[-1]-ys[0])+(noise(h,w,160,seed)-.5)*.10>.56)[...,None];face=np.where(band,face*np.array([1,.86,.55]),face)
    else:
        px=np.array(Image.open('tex/blocks/stone.png').convert('L').resize((16,16)),np.float32);tl=np.kron(np.tile((px-px.mean()),(h//256+2,w//256+2)),np.ones((16,16)))[:h,:w];face=face+tl[...,None]*1.15
    rgb=np.zeros((h,w,3),np.float32)+np.array(side)
    low=np.clip((yy-ys[0])/(ys[-1]-ys[0]),0,1)[...,None];rgb=rgb*(1-low*.5)+np.array(side2)*low*.5
    fm=smooth(m.astype(np.float32),1.6)[...,None];rgb=rgb*(1-fm)+face*fm
    # inner bevel light top-left / dark bottom-right
    def shft(q,d):
        r=np.zeros_like(q);
        if d>0:r[d:,d:]=q[:-d,:-d]
        else:r[:d,:d]=q[-d:,-d:]
        return r
    er=cv2.erode(m,ell(13));li=((m-shft(m,11)*m)>0)&(m>0);dk=((m-shft(m,-11)*m)>0)&(m>0)
    for mk,col,al in((dk,(150,60,0) if style=='gold' else (40,38,60),.55),(li,(255,255,225),.85)):
        A=cv2.GaussianBlur(mk.astype(np.float32),(0,0),1.6)[...,None]*al;rgb=rgb*(1-A)+np.array(col,np.float32)*A
    if style=='gold':
        g=((xx*.9+yy)%430<44)|(((xx*.9+yy)%430>62)&((xx*.9+yy)%430<76));g=(g&(er>0));A=cv2.GaussianBlur(g.astype(np.float32),(0,0),1.5)[...,None]*.42;rgb=rgb*(1-A)+255*A
    e=(cv2.dilate(m,ell(4))-cv2.erode(m,ell(3))).astype(np.float32);A=smooth(e)[...,None];rgb=rgb*(1-A)+np.array([20,8,10])*A
    return np.clip(rgb,0,255),smooth(S.astype(np.float32),1.5),m
def poly(cv,pts,col,al=1,out=0,blur=0):
    k=2;x0=int(min(p[0] for p in pts))-40;y0=int(min(p[1] for p in pts))-40;x1=int(max(p[0] for p in pts))+40;y1=int(max(p[1] for p in pts))+40
    im=Image.new('L',((x1-x0)*k,(y1-y0)*k));q=[((a-x0)*k,(b-y0)*k) for a,b in pts];ImageDraw.Draw(im).polygon(q,fill=255);a=np.array(im.resize((x1-x0,y1-y0),Image.LANCZOS),np.float32)/255
    if out:blend(cv,(8,6,14),smooth(cv2.dilate((a>.5).astype(np.uint8),ell(out)).astype(np.float32),1.4),x0,y0)
    if blur:a=cv2.GaussianBlur(a,(0,0),blur)
    blend(cv,col,a*al,x0,y0)
def circ(cv,x,y,r,col,al=1,out=0): poly(cv,[(x+r*np.cos(t),y+r*np.sin(t)) for t in np.linspace(0,6.283,160 if r>100 else 40)],col,al,out)
def rays(cv,cx,cy,col,n=16,al=.3,R=3000,seed=0,w=.55,mask=None):
    y,x=np.mgrid[0:cv.shape[0],0:cv.shape[1]].astype(np.float32);t=np.arctan2(y-cy,x-cx)+seed;d=np.hypot(x-cx,y-cy);p=(t*n/6.2832)%1;m=smooth((p<w).astype(np.float32),2)*np.clip(1-d/R,0,1)*al
    if mask is not None:m*=mask
    cv[:]=cv*(1-m[...,None])+np.array(col,np.float32)*m[...,None]
def spot(cv,cx,cy,R,col,al):
    y,x=np.mgrid[0:cv.shape[0],0:cv.shape[1]].astype(np.float32);m=np.clip(1-np.hypot(x-cx,y-cy)/R,0,1)**1.6*al;cv[:]=cv*(1-m[...,None])+np.array(col,np.float32)*m[...,None]
def vig(cv,al=.45):
    y,x=np.mgrid[0:H,0:W].astype(np.float32);d=np.hypot((x-W/2)/(W/2),(y-H/2)/(H/2));m=np.clip((d-.75)*1.1,0,1)*al;cv*=(1-m[...,None])
def spark(cv,x,y,r,col=(255,255,255),out=0,rot=0):
    pts=[];
    for i in range(8):
        q=r if i%2==0 else r*.22;t=i*np.pi/4+rot;pts.append((x+q*np.cos(t),y+q*np.sin(t)))
    poly(cv,pts,col,1,out)
def save(cv,n):
    im=Image.fromarray(np.clip(cv,0,255).astype(np.uint8));im.save(f'{n}_big.png');im=im.resize((1920,1080),Image.LANCZOS);im.save(f'{n}.png')
