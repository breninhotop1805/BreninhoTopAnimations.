# cor.py video out.npy: 2 amostras/s; croma Lab, fracao viva, escuro, contraste local, detalhe (bordas), matiz
import sys,cv2,numpy as np; cv2.setNumThreads(1)
f,o=sys.argv[1:3]; v=cv2.VideoCapture(f); i=0; R=[]
while True:
    ok=v.grab()
    if not ok: break
    if i%15==0:
        _,im=v.retrieve(); im=cv2.resize(im,(480,854),interpolation=cv2.INTER_AREA)
        lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB); C=np.hypot(lab[...,1],lab[...,2]); L=lab[...,0]
        hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); s=hsv[...,1]/255.; b=hsv[...,2]/255.
        g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); e=cv2.Canny(g,60,140)>0
        hh=np.histogram(hsv[...,0][C>30],12,(0,180))[0]/C.size
        blk=(np.add.reduceat(np.add.reduceat(e.astype(float),np.arange(0,854,30),0),np.arange(0,480,30),1)>25).mean()
        R.append([C.mean(),np.percentile(C,50),np.percentile(C,90),(C>50).mean(),(C<12).mean(),L.mean(),L.std(),np.percentile(L,5),np.percentile(L,95),s.mean(),((s>.65)&(b>.7)).mean(),((s>.15)&(s<.45)&(b>.7)).mean(),e.mean(),blk]+list(hh))
    i+=1
np.save(o,np.array(R,np.float32))
