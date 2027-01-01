# sheet of 3 real rendered frames per shot, 480 px each: python3 amplia.py out.jpg shot...
import cv2,sys,numpy as np
R=[]
for n in sys.argv[2:]:
    c=cv2.VideoCapture(f'out/shots/{n}.mp4'); N=int(c.get(7)); L=[]
    for f in (.12,.5,.9):
        c.set(1,int(N*f)); ok,i=c.read()
        i=cv2.resize(i,(640,360),interpolation=cv2.INTER_AREA) if ok else np.zeros((360,640,3),'uint8')
        cv2.putText(i,n,(6,16),0,.5,(0,255,255),1); L.append(i)
    R.append(np.hstack(L))
if len(R)%2: R.append(R[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[k:k+2]) for k in range(0,len(R),2)]))
