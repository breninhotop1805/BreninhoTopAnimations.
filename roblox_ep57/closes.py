# closes.py out.jpg shot[:frac] ... : full-size centre crops (no downscale) to inspect faces and hats
import sys,cv2,numpy as np
L=[]
for a in sys.argv[2:]:
    n,_,f=a.partition(':'); c=cv2.VideoCapture(f'out/shots/{n}.mp4'); N=int(c.get(7)); c.set(1,int(N*float(f or .5))); ok,i=c.read()
    if not ok: continue
    i=cv2.resize(i[0:800],(1152,480),interpolation=cv2.INTER_AREA); cv2.putText(i,n,(6,20),0,.6,(0,255,255),2); L.append(i)
while len(L)%2: L.append(np.zeros_like(L[0]))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(L[k:k+2]) for k in range(0,len(L),2)]))
