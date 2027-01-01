# mede.py video -> out.npz per-frame camera (zoom, pan, roll), motion, colour, cuts. 320x568 LK + similarity, all frames
import sys,cv2,numpy as np,json,os; cv2.setNumThreads(1)
f,out=sys.argv[1:3]; v=cv2.VideoCapture(f); W=240; R=[]; pg=None; ph=None; H=None
while True:
    ok,im=v.read()
    if not ok: break
    if H is None: H=int(im.shape[0]*W/im.shape[1])
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    s=hsv[...,1]/255.; b=hsv[...,2]/255.; m=(s>.35)&(b>.25); hh=np.histogram(hsv[...,0][m],12,(0,180))[0]/(W*H); h=cv2.calcHist([hsv],[0,1,2],None,[8,4,4],[0,180,0,256,0,256]).ravel()/(W*H)
    lum=(0.299*im[...,2]+.587*im[...,1]+.114*im[...,0])/255
    row=[s.mean(),b.mean(),(lum<.06).mean(),(lum>.94).mean(),lum.std(),(hh>.03).sum(),0,0,0,0,0,0,cv2.Laplacian(g,cv2.CV_32F).std()]
    if pg is not None:
        row[6]=np.abs(h-ph).sum()/2; row[7]=np.abs(g.astype(np.float32)-pg).mean()
        mk=np.full((H,W),255,np.uint8); mk[int(H*.60):int(H*.80)]=0
        p=cv2.goodFeaturesToTrack(pg,220,.01,6,mask=mk)
        if p is not None and len(p)>12:
            q,st,_=cv2.calcOpticalFlowPyrLK(pg,g,p,None,winSize=(21,21),maxLevel=4); k=st.ravel()==1; p=p[k];q=q[k]
            if len(p)>10:
                M,inl=cv2.estimateAffinePartial2D(p,q,ransacReprojThreshold=2)
                if M is not None:
                    z=np.hypot(M[0,0],M[1,0]); r=np.degrees(np.arctan2(M[1,0],M[0,0])); c=M@np.array([W/2,H/2,1]); 
                    row[8]=z-1; row[9]=(c[0]-W/2)/W; row[10]=(c[1]-H/2)/W; row[11]=r; row.append(inl.mean()); row.append(np.median(np.hypot(*(q-p).reshape(-1,2).T))/W)
    while len(row)<15: row.append(0)
    R.append(row); pg=g; ph=h
np.save(out,np.array(R,np.float32))
