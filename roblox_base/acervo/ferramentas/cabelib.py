# turns the extracted Roblox hairs into clean, head-fitted pieces: hair (recolourable) + extras (flower, hat, bow keep their colour)
import json,sys,numpy as np,struct; from PIL import Image; from multiprocessing import Pool
S='/tmp/claude-0/s/810331919108/scratchpad'; H=S+'/hairlab/'; OUT=(sys.argv+['cabelos'])[1]
# nome: (fonte, virar, remover, extras, sexo)
D={'bacon':('a140',0,[],[],'m'),'liso_longo':('a14',0,[],[],'f'),'topete_curto':('a16',0,[],[],'m'),'ondas_lado':('a37',0,[],[],'m'),'espetado':('a191',1,[],[],'m'),
'topete_lateral':('a79',2,[],[],'m'),'degrade':('a233',0,[],[],'m'),'raspado':('b324',1,'>0',[],'m'),
'longo_franja_lateral':('a225',0,[],[],'f'),'longo_flor':('a215',0,[],'10-','f'),'longo_hibisco':('a185',0,[],'10-','f'),
'ondulado_longo':('a229',0,[],[],'f'),'cacheado_laco':('a181',0,[],[1,2,4,6,7,8,9],'f'),'cacheado_volumoso':('a222',0,[],[],'f'),'cachinhos':('a217',0,[0,1,6,7,8,9],[],'m'),
'bone_cachinhos':('a221',0,[1,2,7,8,9,10],[0],'m'),'chanel_repicado':('a179',0,[],[],'f'),'franja_fones':('a40',1,[0,1,3,4,5],[],'m'),'trancinha_longo':('a3',0,[1,5,6,7,8,9,10,12,13],[],'f'),
'partido_medio':('a9',0,[1,2,3,4,9,10,11,12],[],'m'),'gorro_franja':('a152',0,[],[0],'m'),'mechas_bagunca':('a162',1,[0,1,2,3,4],[],'m'),'coques_duplos':('b123',0,[1,3,8,11,12,31],[],'f'),
'longo_franjinha':('b219',0,[1,2,3,4,5,6,10,11],[],'f'),'trancado_princesa':('b229',0,[0],[],'f'),'chanel_franja':('b305',0,[],[],'f'),'maria_chiquinha':('b355',0,[],[],'f'),
'espetado_alto':('a86',1,[0,2],[],'m'),'ushanka':('a165',0,'ush',[0],'m')}
def f(n):
    src,flip,rem,ext,sx=D[n]; J=json.load(open(H+src+'.json')); P=np.fromfile(H+src+'.pos','<f4').reshape(-1,3).astype(float); U=np.fromfile(H+src+'.uv','<f4').reshape(-1,2).astype(float); C=J['comps']; nc=len(C)
    if rem=='>0': rem=list(range(1,nc))
    if rem=='not6': rem=[i for i in range(nc) if i!=6]
    if ext=='10-': ext=list(range(10,nc))
    ctr=[(np.add(c['a'],c['b'])/2,max(np.subtract(c['b'],c['a']))) for c in C]
    if src in('a215','a185'): ext=[i for i,(q,z) in enumerate(ctr) if q[1]>.25 and q[2]<-.3 and z<.85]
    if n=='trancado_princesa': ext=[2,3,5,6,7]; rem=rem+[i for i,c in enumerate(C) if i>7 and max(np.subtract(c['b'],c['a']))<.13]
    if rem=='ush': rem=[i for i in range(nc) if i not in(0,8)]
    if src in('a217','a221'): rem=rem+[i for i,c in enumerate(C) if c['b'][2]<-.38 and max(np.subtract(c['b'],c['a']))<.25 and c['a'][1]>0]
    if flip==1: P=P*[-1,1,-1]
    if flip==2: P=np.stack([-P[:,2],P[:,1],P[:,0]],1)
    if flip==3: P=np.stack([P[:,2],P[:,1],-P[:,0]],1)
    return n,P*1.235*[-1,1,-1],U,None,rem,ext,C,J,src
COURO=('trancinha_longo','partido_medio','mechas_bagunca','cacheado_volumoso','franja_fones','chanel_repicado')
FR={'coques_duplos':None,'chanel_repicado':None,'longo_franjinha':[7],'cacheado_volumoso':None}
TIRA=('franja_fones','chanel_repicado')
SEMTEX=('espetado_alto',)
SH={'partido_medio':(.835,.295,0),'mechas_bagunca':(.86,.13,-.02),'pompadour':(1.05,.2,.0),'topete_lateral':(1.0,.1,0)}   # (escala, sobe, frente)
def sdf(P):
    e=.2; r=.62-e; h=.61-e; rad=np.hypot(P[:,0],P[:,2]); a=rad-r; b=np.abs(P[:,1])-h
    return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-e
def grad(P):
    E=1e-3; g=np.stack([sdf(P+np.eye(3)[k]*E)-sdf(P-np.eye(3)[k]*E) for k in range(3)],1); return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
def fora(P):
    d=sdf(P); m=(d<.045)&(d>-.13)
    if m.any():
        alvo=.015+.03*np.exp((d[m]-.045)/.07); Q=P[m]
        for _ in range(3): Q=Q+grad(Q)*(alvo-sdf(Q))[:,None]
        P=P.copy(); P[m]=Q
    return P
def racha(T,U,K,fr=0):
    # splits triangle edges that cut through the head, so the lock follows its curve
    for _ in range(4):
        A=T; mid=(A+np.roll(A,-1,1))/2; L=np.linalg.norm(A-np.roll(A,-1,1),axis=2); mk=((sdf(mid.reshape(-1,3)).reshape(-1,3)<.03)&(L>.09))
        if fr: mk|=((mid[...,2]>.15)&(L>.11))
        if not mk.any(): break
        n=mk.sum(1); oT=[T[n==0]];oU=[U[n==0]];oK=[K[n==0]]; um=(U+np.roll(U,-1,1))/2
        def add(s,a,b,c): oT.append(np.stack([a[0],b[0],c[0]],1)); oU.append(np.stack([a[1],b[1],c[1]],1)); oK.append(K[s])
        for q in range(3):
            v=lambda s,i:(T[s,(i+q)%3],U[s,(i+q)%3]); m=lambda s,i:(mid[s,(i+q)%3],um[s,(i+q)%3]); M=np.roll(mk,-q,1)
            s=np.where((n==1)&M[:,0])[0]; add(s,v(s,0),m(s,0),v(s,2)); add(s,m(s,0),v(s,1),v(s,2))
            s=np.where((n==2)&M[:,0]&M[:,1])[0]; add(s,m(s,0),v(s,1),m(s,1)); add(s,v(s,0),m(s,0),m(s,1)); add(s,v(s,0),m(s,1),v(s,2))
        s=np.where(n==3)[0]; q=0
        if len(s): v=lambda i:(T[s,i],U[s,i]); m=lambda i:(mid[s,i],um[s,i]); add(s,v(0),m(0),m(2)); add(s,m(0),v(1),m(1)); add(s,m(2),m(1),v(2)); add(s,m(0),m(1),m(2))
        T,U,K=map(np.concatenate,(oT,oU,oK))
    return T,U,K
def franja(P):
    # a fringe never covers the eyes: front locks are shortened softly above the brow line
    sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1)); w=sm(.28,.45,P[:,2])*(1-sm(.4,.52,np.abs(P[:,0]))); y=P[:,1]; y0=.42; d=np.maximum(y0-y,0); yn=np.where(y<y0,y0-.15*(1-np.exp(-d/.15)),y); Q=P.copy(); Q[:,1]=y+(yn-y)*w; return Q
def couro():
    a=np.linspace(0,2*np.pi,49); e=.2;R=.62-e;h=.61-e; pr=[(R+e*np.cos(q),h+e*np.sin(q)) for q in np.linspace(0,np.pi/2,7)]; pr=[(.62,y) for y in (-.12,0,.12,.25,.35)]+pr+[(0.,.61)]; X=np.array([[[(r+.008)*np.sin(z),y+(.008 if y>.5 else 0),(r+.008)*np.cos(z)] for z in a] for r,y in pr]); A,B,Cc,D_=X[:-1,:-1],X[:-1,1:],X[1:,1:],X[1:,:-1]; T=np.concatenate([np.stack([A,B,Cc],-2).reshape(-1,3,3),np.stack([A,Cc,D_],-2).reshape(-1,3,3)]); m=((A+Cc)/2).reshape(-1,3); m=np.concatenate([m,m]); return T[(m[:,1]>.47)|((m[:,1]>.25)&(m[:,2]<.0))|((m[:,1]>.12)&(m[:,2]<-.1))]
def normais(T,C):
    F=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); un=F/np.maximum(np.linalg.norm(F,axis=1,keepdims=True),1e-12); k={}; N=np.zeros_like(T); q=np.round(T*2000).astype(int)
    for i in range(len(T)):
        for j in range(3): k.setdefault((C[i],*q[i,j]),[]).append(i)
    for i in range(len(T)):
        for j in range(3): v=k[(C[i],*q[i,j])]; w=un[v]@un[i]>.35; N[i,j]=F[v][w].sum(0)
    return N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-12)
def tex(fn,cab):
    im=Image.open(H+fn).convert('RGBA'); im.thumbnail((512,512),Image.LANCZOS)
    if cab:
        a=np.asarray(im).astype(float); l=a[...,:3]@[.299,.587,.114]; ok=a[...,3]>100; lo,hi=np.percentile(l[ok],[3,97]); g=np.clip((l-lo)/max(hi-lo,18),0,1)*.42+.56; im=Image.fromarray(np.dstack([g*255]*3+[a[...,3]]).astype('uint8'),'RGBA')
    import io; o=io.BytesIO(); 
    if np.asarray(im)[...,3].min()>240: im.convert('RGB').save(o,'JPEG',quality=90); return o.getvalue(),'image/jpeg',0
    im.save(o,'PNG',optimize=True); return o.getvalue(),'image/png',1
def lum(fn):
    a=np.asarray(Image.open(H+fn).convert('RGB').resize((64,64))).reshape(-1,3); return np.median(a,0)/255
def faz(n):
    n,P,U,I,rem,ext,C,J,src=f(n); ID=np.fromfile(H+src+'.id','<u2').reshape(-1,2)[::3]; s,dy,dz=SH.get(n,(1,0,0)); P=P*s+[0,dy*1.235,dz]
    T=P.reshape(-1,3,3); U=U.reshape(-1,3,2); ok=~np.isin(ID[:,0],rem); ar=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1); ok&=ar>1e-7; T,U,ID=T[ok],U[ok],ID[ok]
    T,U,ID=(lambda k:(T[k],U[k],ID[k]))(sdf(T.reshape(-1,3)).reshape(-1,3).max(1)>-.06)
    T,U,ID=racha(T,U,ID,n in FR); 
    if n in FR:
        k=np.ones(len(T),bool) if FR[n] is None else np.isin(ID[:,0],FR[n]); T=T.copy(); T[k]=franja(T[k].reshape(-1,3)).reshape(-1,3,3)
    if n in TIRA:
        q=T.reshape(-1,3); q=((np.abs(q[:,0])<.36)&(q[:,1]>-.3)&(q[:,1]<(-.05 if n=='chanel_repicado' else .13))&(q[:,2]>.35)).reshape(-1,3).any(1); T,U,ID=(lambda k:(T[k],U[k],ID[k]))(~np.isin(ID[:,0],np.unique(ID[q,0])))
    T=fora(T.reshape(-1,3)).reshape(-1,3,3); N=normais(T,ID[:,0]); T=T+[0,0.655,0]
    if n in COURO:
        k=couro(); T=np.concatenate([T,k+[0,.655,0]]); N=np.concatenate([N,normais(k,np.zeros(len(k),int))]); U=np.concatenate([U,np.repeat(U[:1,:1],len(k),0).repeat(3,1)]); ID=np.concatenate([ID,np.repeat(ID[:1],len(k),0)])
    U=np.stack([U[...,0],1-U[...,1]],-1)
    B=bytearray(); bv=[];ac=[];pr={0:[],1:[]};mt=[];tx=[];im=[]
    def bufv(b,t=None): 
        while len(B)%4: B.append(0)
        bv.append(dict(buffer=0,byteOffset=len(B),byteLength=len(b),**({'target':t} if t else {}))); B.extend(b); return len(bv)-1
    if n=='cacheado_laco':
        im_=np.asarray(Image.open(H+J['mats'][0]['tex']).convert('L')); uc=U.mean(1); l=im_[((uc[:,1])%1*(im_.shape[0]-1)).astype(int),(uc[:,0]%1*(im_.shape[1]-1)).astype(int)]; ext=[i for i in np.unique(ID[:,0]) if np.median(l[ID[:,0]==i])>130]
    isx=np.isin(ID[:,0],ext); d=sdf((T-[0,.655,0]).reshape(-1,3)); sh=(.74+.26*np.clip(d/.3,0,1)).reshape(-1,3)
    for x in (0,1):
        for m in np.unique(ID[isx==x,1]):
            s_=(isx==x)&(ID[:,1]==m); t,u,no=T[s_].reshape(-1,3),U[s_].reshape(-1,2),N[s_].reshape(-1,3); c=np.repeat((sh[s_] if x==0 else np.ones_like(sh[s_])).reshape(-1,1),3,1)
            V=np.concatenate([t,no,u,c],1).astype('<f4'); V,ix=np.unique(np.round(V,5),axis=0,return_inverse=True); at={}
            for nm,sl,ty in(('POSITION',slice(0,3),'VEC3'),('NORMAL',slice(3,6),'VEC3'),('TEXCOORD_0',slice(6,8),'VEC2'),('COLOR_0',slice(8,11),'VEC3')):
                a=V[:,sl]; q=dict(bufferView=bufv(a.tobytes(),34962),componentType=5126,count=len(a),type=ty)
                if nm=='POSITION': q.update(min=[float(z) for z in a.min(0)],max=[float(z) for z in a.max(0)])
                ac.append(q); at[nm]=len(ac)-1
            ac.append(dict(bufferView=bufv(ix.reshape(-1).astype('<u4').tobytes(),34963),componentType=5125,count=ix.size,type='SCALAR')); M=J['mats'][m]; pb=dict(metallicFactor=0,roughnessFactor=.8); al=0
            if M['tex'] and n not in SEMTEX: b,mime,al=tex(M['tex'],x==0); im.append(dict(bufferView=bufv(b),mimeType=mime)); tx.append(dict(source=len(im)-1,sampler=0)); pb['baseColorTexture']=dict(index=len(tx)-1)
            elif x==0 and any(q['tex'] for q in J['mats']) and n not in SEMTEX: pb['baseColorFactor']=[.62,.62,.62,1]
            elif x: pb['baseColorFactor']=M['col']
            mt.append(dict(name='extra' if x else 'cabelo',pbrMetallicRoughness=pb,doubleSided=True,**(dict(alphaMode='MASK',alphaCutoff=.5) if al else {}))); pr[x].append(dict(attributes=at,indices=len(ac)-1,material=len(mt)-1))
    me=[dict(name=('cabelo','extra')[x],primitives=pr[x]) for x in(0,1) if pr[x]]; j=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(me))))],nodes=[dict(mesh=i,name=q['name']) for i,q in enumerate(me)],meshes=me,accessors=ac,bufferViews=bv,materials=mt)
    if im: j.update(images=im,textures=tx,samplers=[dict(wrapS=10497,wrapT=10497,magFilter=9729,minFilter=9987)])
    while len(B)%4: B.append(0)
    j['buffers']=[dict(byteLength=len(B))]; Q=json.dumps(j,separators=(',',':')).encode(); Q+=b' '*(-len(Q)%4)
    open(f'{OUT}/{n}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(Q)+len(B))+struct.pack('<II',len(Q),0x4E4F534A)+Q+struct.pack('<II',len(B),0x004E4942)+bytes(B)); return n,len(T),round(len(B)/1e6,2)
if __name__=='__main__':
    with Pool(2) as p: R=p.map(faz,sys.argv[2:] or list(D),chunksize=1)
    print(R)
