import sys,glob,os,numpy as np,cv2
D=sys.argv[2:]; R=[]
for d in D:
    fs=sorted(glob.glob(d+'/t*.jpg')); ims=[cv2.resize(cv2.imread(f),(300,533),interpolation=cv2.INTER_AREA) for f in fs]; R.append(np.hstack(ims)); C=[];L=[]
    for im in ims:
        lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB); c=np.hypot(lab[...,1],lab[...,2]); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); s=hsv[...,1]/255.;b=hsv[...,2]/255.
        C.append([c.mean(),np.percentile(c,90),(c>50).mean()*100,(c<12).mean()*100,((s>.65)&(b>.7)).mean()*100,((s>.15)&(s<.45)&(b>.7)).mean()*100,lab[...,0].mean(),np.percentile(lab[...,0],5),np.percentile(lab[...,0],95)])
    print(d,np.round(np.mean(C,0),1))
cv2.imwrite(sys.argv[1],np.vstack(R))
