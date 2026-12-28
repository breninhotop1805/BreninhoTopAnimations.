# direcao.py : directing gate, run in the episode folder after ckall (reads LOG DIR from out/ckr_*.log or out/dir_*.log). User feedback 27/12: EP49-52 fell in camera and acting.
# Target = the level measured in EP47/EP48 (the ones he liked). Prints the episode line, PASSA/CAIU per number, and the weakest shots to redo.
import sys,re,subprocess,math,statistics as S
R='/home/user/BreninhoTopAnimations./roblox_ep%s/'
def an(ep):
    F=[]
    import glob
    G=[l.split('LOG DIR ')[1] for g in glob.glob('out/ckr_*.log')+([] if glob.glob('out/ckr_*.log') else glob.glob('out/dir_*.log')) for l in open(g,errors='ignore') if 'LOG DIR ' in l]
    for l in sorted(set(G),key=lambda l:float(l.split()[0])):
        p=l.split(); c=list(map(float,p[2].split(','))); A={}
        for a in p[4:]:
            n,d,v=a.split(':'); A[n]=(float(d),list(map(float,v.split(','))))
        F.append((float(p[0]),c,int(p[3]),A))
    out=[]
    # cuts: median camera step is smooth, a cut jumps in position or direction; fov jump too
    ang=lambda u,v:math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(u,v))))))
    sh=[(F[0][0],'0')]
    for a,b in zip(F,F[1:]):
        if math.dist(a[1][:3],b[1][:3])>1.6 or ang(a[1][3:6],b[1][3:6])>9 or abs(a[1][6]-b[1][6])>4:
            if b[0]-sh[-1][0]>.25: sh.append((b[0],'%.1f'%b[0]))
    for i,(t0,n) in enumerate(sh):
        t1=sh[i+1][0] if i+1<len(sh) else 1e9; f=[q for q in F if t0-.01<=q[0]<t1-.01]
        if len(f)<4: continue
        T=f[-1][0]-f[0][0]; 
        D=min([a[0] for q in f[:1] for a in q[3].values()] or [12])
        tr=sum(math.dist(a[1][:3],b[1][:3]) for a,b in zip(f,f[1:]))/D/T
        dot=lambda u,v:math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(u,v))/(math.hypot(*u)*math.hypot(*v)+1e-9)))))
        gi=dot(f[0][1][3:6],f[-1][1][3:6])/T; 
        fr=[]; nm=f[0][3] and min(f[0][3],key=lambda k:f[0][3][k][0])
        mv=lambda k:(lambda L:sum(math.dist(a[3:9],b[3:9]) for a,b in zip(L,L[1:])))([q[3][k][1] for q in f if k in q[3]]); nm=max(f[0][3],key=mv) if nm else nm; me=[q[3][nm][1] for q in f if nm in q[3]] if nm else []
        ma=0;ro=0;hd=0
        if len(me)>3:
            TT=.1*(len(me)-1); ma=sum(math.dist(a[3:6],b[3:6])+math.dist(a[6:9],b[6:9]) for a,b in zip(me,me[1:]))/TT/2; ro=sum(math.dist(a[:3],b[:3]) for a,b in zip(me,me[1:]))/TT; hd=sum(dot(a[9:12],b[9:12]) for a,b in zip(me,me[1:]))/TT
        c=f[0][1]; pit=math.degrees(math.asin(max(-1,min(1,c[4])))); az=math.degrees(math.atan2(c[3],c[5])); rl=math.degrees(math.asin(max(-1,min(1,c[8] and (1-0) and 0))))
        vq=[[],[],[],[]]
        for a,b in zip(f,f[1:]): vq[min(3,int(4*((a[0]+b[0])/2-t0)/max(.1,T)))].append(math.dist(a[1][:3],b[1][:3])/D/.1+math.radians(dot(a[1][3:6],b[1][3:6]))/.1)
        out.append(dict(dur=T+.1,vq=[S.mean(v) if v else None for v in vq],n=n,t=t0,tr=tr,gi=gi,ma=ma,ro=ro,hd=hd,pit=pit,az=az,D=D,fov=c[6],size=5.2/(2*D*math.tan(math.radians(c[6]/2))),nm=f[0][2],na=len(f[0][3])))
    return out
if __name__=='__main__':
    q=lambda v,p:sorted(v)[int(p*(len(v)-1))]
    o=an('.'); g=lambda k:[a[k] for a in o]; N=len(o); pc=lambda f:100*sum(map(f,o))/N
    P=[('camera anda (dist/s, mediana)',q(g('tr'),.5),.27,1),('camera gira (graus/s, mediana)',q(g('gi'),.5),6.0,1),('camera quase parada (%)',pc(lambda a:a['tr']<.08 and a['gi']<3),5,-1),('planos de cima (%)',pc(lambda a:a['pit']<-12),12,1),('planos de baixo (%)',pc(lambda a:a['pit']>8),16,1),('camera na altura do olho (%)',pc(lambda a:abs(a['pit'])<4),34,-1),('cabeca viva (graus/s, quarto mais ativo)',q(g('hd'),.75),25,1),('mao viva (quarto mais ativo)',q(g('ma'),.75),1.2,1)]
    import glob,collections; C=collections.Counter(m for f in glob.glob('src/parts/*.js') for l in open(f) if re.match(r'\s*at\(',l) for m in re.findall(r'const s = ([A-Za-z_0-9.]+)\(x',l)[:1])
    if C: P.append((f'cenario que mais repete, {C.most_common(1)[0][0]} (% das cenas)',100*C.most_common(1)[0][1]/sum(C.values()),50,-1))
    # v9 (8 references, 27/12): speed profile inside the shot, longer shots with a story inside, many places
    Q=[q([a['vq'][i] for a in o if a['vq'][i] is not None],.5) for i in range(4)]; M=(Q[1]+Q[2])/2 or 1
    P+=[('camera comeca suave (1o quarto / meio)',Q[0]/M,.85,-1),('camera nao morre (ultimo quarto / meio)',Q[3]/M,.45,1),('duracao media dos planos (s)',S.mean(g('dur')),1.05,1),('planos longos, 1,8 s ou mais (%)',pc(lambda a:a['dur']>=1.75),10,1)]
    L=[l for f in glob.glob('src/parts/*.js') for l in open(f) if re.match(r'\s*at\(',l)]; T9=[re.search(r'/\*L (.*?) \| B (.*?)\*/',l) for l in L]  # every shot carries /*L place | B before > during > after*/
    pl=collections.Counter(m[1].strip() for m in T9 if m); P+=[('planos com 3 estados escritos, /*L lugar | B antes > durante > depois*/ (%)',100*sum(bool(m) and m[2].count('>')>=2 for m in T9)/max(1,len(L)),90,1),('lugares diferentes',len(pl),10,1)]
    if pl: P.append((f'lugar que mais repete, {pl.most_common(1)[0][0]} (%)',100*pl.most_common(1)[0][1]/len(L),35,-1))
    bad=0
    for n,v,m,s in P:
        ok=v*s>=m*s; bad+=not ok; print(f"{'PASSA' if ok else 'CAIU '} {n}: {v:.2f} (meta {'>=' if s>0 else '<='} {m})")
    print('planos fracos (t: anda, gira):',' '.join(f"{a['t']:.1f}:{a['tr']:.2f},{a['gi']:.1f}" for a in sorted(o,key=lambda a:a['tr']/.27+a['gi']/6)[:max(12,N//6)])); print(f'{N} planos, {bad} numeros abaixo da meta')
