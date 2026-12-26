#!/usr/bin/env python3
# glb2skin.py in.glb out.bin [landmarks.json] : any humanoid GLB -> geometry + weights on OUR 14 joints + landmarks (y up, front +z, feet at 0, height 1).
# Skinned files: joints are found by name. Unskinned: landmarks.json gives them (normalised space) and the weights come from distance along the mesh.
import sys,json,struct,re,numpy as np
b=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); B=b[20+n+8:]
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; t=np.dtype(CT[a['componentType']]); c=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride',0) or t.itemsize*c
    if s==t.itemsize*c: r=np.frombuffer(B,t,a['count']*c,o).reshape(-1,c)
    else: r=np.stack([np.frombuffer(B,t,c,o+k*s) for k in range(a['count'])])
    if a.get('normalized'): r=r/np.iinfo(t).max
    return r
def loc(nd):
    if 'matrix' in nd: return np.array(nd['matrix'],float).reshape(4,4).T
    t=np.eye(4); q=nd.get('rotation',[0,0,0,1]); x,y,z,w=q; R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); t[:3,:3]=R*np.array(nd.get('scale',[1,1,1])); t[:3,3]=nd.get('translation',[0,0,0]); return t
W={}; par={}
def walk(i,M):
    W[i]=M@loc(J['nodes'][i])
    for c in J['nodes'][i].get('children',[]): par[c]=i; walk(c,W[i])
for r in J['scenes'][J.get('scene',0)]['nodes']: walk(r,np.eye(4))
BN=['hip','torso','head','armR','elbR','wrR','armL','elbL','wrL','legR','kneR','ankR','legL','kneL','ankL']; BI={k:i for i,k in enumerate(BN)}
def cls(nm):
    s=nm.lower(); s=re.sub(r'mixamorig[:_]?','',s); L='L' if re.search(r'left|^l[_\.]|[_\.]l([_\.\d]|$)',s) else 'R' if re.search(r'right|^r[_\.]|[_\.]r([_\.\d]|$)',s) else ''
    if re.search(r'head|jaw|eye|lip|tip|neck|teeth|tongue|(^|_)ear',s): return 'head' if not re.search('neck',s) else 'neck'
    if L:
        if re.search(r'hand|wrist|thumb|finger|pink|index|middle|ring',s): return 'wr'+L
        if re.search(r'forearm|elbow|lowerarm',s): return 'elb'+L
        if re.search(r'shoulder|clav',s): return 'clav'+L
        if re.search(r'arm',s): return 'arm'+L
        if re.search(r'toe|foot|ankle',s): return 'ank'+L
        if re.search(r'upleg|upperleg|thigh|_leg_',s): return 'leg'+L
        if re.search(r'knee|leg|calf|shin',s): return 'kne'+L
    if re.search(r'chest|spine[\d_]*[1-9]|spine|torso',s): return 'torso'
    if re.search(r'hips|pelvis|root',s): return 'hip'
    return None
P=[];N=[];F=[];WT=[];UV=[];LM={}; off=0; skn=False
for i,nd in enumerate(J['nodes']):
    if 'mesh' not in nd or i not in W: continue
    if len(sys.argv)>3 and json.load(open(sys.argv[3])).get('only') and not re.search(json.load(open(sys.argv[3]))['only'],nd.get('name','')): continue
    sk=J['skins'][nd['skin']] if 'skin' in nd else None
    if sk:
        skn=True; ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float); nm=[J['nodes'][q].get('name','') for q in sk['joints']]; cl=[]
        for q in sk['joints']:
            k=q; c=None
            while c is None and k is not None: c=cls(J['nodes'][k].get('name','')); k=par.get(k)
            cl.append(c or 'hip')
        for q,m,c in zip(nm,ib,cl):
            p=np.linalg.inv(m)[:3,3]; LM.setdefault(c,[]).append(p)
    for pr in J['meshes'][nd['mesh']]['primitives']:
        if pr.get('mode',4)!=4: continue
        a=pr['attributes']; p=acc(a['POSITION']).astype(float); m=len(p); nn=acc(a['NORMAL']).astype(float) if 'NORMAL' in a else np.zeros((m,3)); f=acc(pr['indices']).reshape(-1,3).astype(int) if 'indices' in pr else np.arange(m).reshape(-1,3)
        if not sk: p=p@W[i][:3,:3].T+W[i][:3,3]; nn=nn@np.linalg.inv(W[i][:3,:3])
        w=np.zeros((m,17))
        if sk:
            js=acc(a['JOINTS_0']); ws=acc(a['WEIGHTS_0']).astype(float)
            for k in range(4):
                for c in set(cl):
                    idx=np.array([x==c for x in cl])[js[:,k]]
                    T={'neck':[('torso',.5),('head',.5)],'clavR':[('torso',1)],'clavL':[('torso',1)]}.get(c,[(c,1)])
                    for t,u in T: w[idx,BI[t]]+=ws[idx,k]*u
        P.append(p);N.append(nn);F.append(f+off);WT.append(w);UV.append(acc(a['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in a else np.zeros((m,2))); off+=m
P=np.concatenate(P);N=np.concatenate(N);F=np.concatenate(F);WT=np.concatenate(WT)[:,:15];UV=np.concatenate(UV)
O=json.load(open(sys.argv[3])) if len(sys.argv)>3 else {}
if skn:
    first={k:v[0] for k,v in LM.items()}
    up=first['head']-(first['legR']+first['legL'])/2; ax=int(np.argmax(abs(up))); u=np.zeros(3); u[ax]=np.sign(up[ax]); l=first['armL']-first['armR']; l-=u*(l@u); a2=int(np.argmax(abs(l))); x=np.zeros(3); x[a2]=np.sign(l[a2]); z=np.cross(x,u); R=np.stack([x,u,z]) # our left arm is on +x when he looks to +z
    if O.get('flip'): R[0]*=-1; R[2]*=-1
    P=P@R.T; N=N@R.T; first={k:R@v for k,v in first.items()}
else: first={}
if 'rot' in O: # euler y degrees for unskinned
    t=np.radians(O['rot']); R=np.array([[np.cos(t),0,np.sin(t)],[0,1,0],[-np.sin(t),0,np.cos(t)]]); P=P@R.T; N=N@R.T
if 'keep' in O:
    k=O['keep']; print('keep not used')
used=np.unique(F); lo,hi=P[used].min(0),P[used].max(0); H=hi[1]-lo[1]; ce=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])
if first: ce[0]=(first['armL'][0]+first['armR'][0])/2; ce[2]=(first['legL'][2]+first['legR'][2])/2
P=(P-ce)/H; first={k:(v-ce)/H for k,v in first.items()}
for k,v in O.get('lm',{}).items():
    first[k]=np.array(v,float)
    if k[-1]=='R' and k[:-1]+'L' not in O['lm']: first[k[:-1]+'L']=np.array([-v[0],v[1],v[2]],float)
if 'neck' not in first: first['neck']=first['head']
if 'hip' not in O.get('lm',{}): first['hip']=(first['legR']+first['legL'])/2
first['waist']=first['hip']+np.array([0,.03,0]) if 'waist' not in O.get('lm',{}) else first['waist']
# weld by position (smooth normals + graph)
key=np.round(P*20000).astype(np.int64); _,inv,ix=np.unique(key,axis=0,return_inverse=True,return_index=True)[0:3] if False else (lambda r:(r[0],r[2],r[1]))(np.unique(key,axis=0,return_index=True,return_inverse=True)); inv=inv.reshape(-1)
nv=len(ix); FW=inv[F]; FW=FW[(FW[:,0]!=FW[:,1])&(FW[:,1]!=FW[:,2])&(FW[:,0]!=FW[:,2])]; PW=P[ix]
if skn: w=np.zeros((nv,15)); np.add.at(w,inv,WT); w/=np.maximum(w.sum(1,keepdims=True),1e-9)
else:
    def seg(p,a,b): d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-(a+t[:,None]*d),axis=1)
    f=first; ext=lambda a,b,k:b+(b-a)*k
    S={'hip':(f['waist'],(f['legR']+f['legL'])/2),'torso':(f['waist'],f['neck']),'head':(f['neck'],f.get('top',np.array([0,1,f['neck'][2]])))}
    for s in 'RL': S.update({'arm'+s:(f['arm'+s],f['elb'+s]),'elb'+s:(f['elb'+s],f['wr'+s]),'wr'+s:(f['wr'+s],f.get('tip'+s,ext(f['elb'+s],f['wr'+s],.6))),'leg'+s:(f['leg'+s],f['kne'+s]),'kne'+s:(f['kne'+s],f['ank'+s]),'ank'+s:(f['ank'+s],f.get('toe'+s,f['ank'+s]+[0,-f['ank'+s][1]*.7,.08]))})
    rad=O.get('rad',{}); D=np.stack([seg(PW,*S[k])/rad.get(k.rstrip('RL') if k!='armR' else 'arm',1.0) for k in BN],1); w=(D.min(1,keepdims=True)/np.maximum(D,1e-6))**6; 
    w/=w.sum(1,keepdims=True)
    from collections import defaultdict
    E=np.concatenate([FW[:,[0,1]],FW[:,[1,2]],FW[:,[2,0]]]); E=np.concatenate([E,E[:,::-1]]); dg=np.bincount(E[:,0],minlength=nv)[:,None]
    for _ in range(O.get('smooth',12)):
        a=np.zeros_like(w); np.add.at(a,E[:,0],w[E[:,1]]); w=np.where(dg>0,.5*w+.5*a/np.maximum(dg,1),w)
# Loop subdivision (smooth surface out of a low-poly game mesh)
for _ in range(O.get('sub',0)):
    E=np.concatenate([FW[:,[0,1]],FW[:,[1,2]],FW[:,[2,0]]]); op=np.concatenate([FW[:,2],FW[:,0],FW[:,1]]); Es=np.sort(E,1); ue,ei=np.unique(Es,axis=0,return_inverse=True); ei=ei.reshape(-1); cn=np.bincount(ei,minlength=len(ue)); m=len(PW)
    def sub(X):
        so=np.zeros((len(ue),X.shape[1])); np.add.at(so,ei,X[op]); mid=(X[ue[:,0]]+X[ue[:,1]])/2; e2=np.where((cn==2)[:,None],mid*.75+so*.125,mid)
        bd=np.zeros(m,bool); b_=ue[cn!=2]; bd[b_.reshape(-1)]=True; A=np.zeros_like(X); np.add.at(A,ue[:,0],X[ue[:,1]]); np.add.at(A,ue[:,1],X[ue[:,0]]); d=np.bincount(ue.reshape(-1),minlength=m)[:,None]; be=np.where(d==3,3/16,3/(8*np.maximum(d,1))); v=X*(1-d*be)+A*be; v[bd]=X[bd]; return np.concatenate([v,e2])
    PW=sub(PW); w=np.maximum(sub(w),0); uvs=None; n3=len(FW); a,b_,c_=m+ei[:n3],m+ei[n3:2*n3],m+ei[2*n3:]; FW=np.concatenate([np.stack([FW[:,0],a,c_],1),np.stack([FW[:,1],b_,a],1),np.stack([FW[:,2],c_,b_],1),np.stack([a,b_,c_],1)])
nv=len(PW)
o=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,o,1); ww/=ww.sum(1,keepdims=True)
np_=lambda a,t:np.ascontiguousarray(a.astype(t)).tobytes()
hd=json.dumps({'nv':int(nv),'nf':int(len(FW)),'bones':BN,'lm':{k:[round(float(q),4) for q in v] for k,v in first.items() if k in BN or k in('neck','waist','top')}}).encode(); hd+=b' '*((4-len(hd)%4)%4)
open(sys.argv[2],'wb').write(struct.pack('<I',len(hd))+hd+np_(PW,'<f4')+np_(ww*255+.5,'u1')+np_(o,'u1')+np_(FW,'<u4'))
print(hd.decode().strip()); print('box',PW.min(0).round(2),PW.max(0).round(2))
