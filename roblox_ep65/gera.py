# plano.txt (+ cam.py overrides, novas.js) -> src/parts/40_short.js : scenes of the long video re-staged for 9:16
import re,glob,json,sys,os
sys.path.insert(0,'.'); SRC={}
import subprocess
A=subprocess.run(['python3','anchors.py'],cwd='../longo_02',capture_output=True,text=True).stdout
for l in A.split('\n'):
    m=re.match(r"\s*at\([\d.]+, '(\w+)', x => \{(.*)$",l)
    if m: SRC[m[1]]=m[2]
OV={}
exec(open('cam.py').read()) if os.path.exists('cam.py') else None
new=open('novas.js').read() if os.path.exists('novas.js') else ''
out=[]
for l in open('plano.txt'):
    if l[0]=='#' or not l.strip(): continue
    p=l.split(); t,n=p[0],p[1]; s=p[2] if len(p)>2 and p[2]!='-' else n; dt=float(p[3]) if len(p)>3 else 0; sp=float(p[4]) if len(p)>4 else 1
    if f"'{n}', x =>" in new: continue
    b=SRC[s]; pre=''
    if dt or sp!=1: pre=f' x.L = {dt} + x.L * {sp};'
    for k,v in OV.get(n,[]):
        if k=='pre': pre+=' '+v
        elif k=='cam':
            b2=re.sub(r"(trilho|arco|vc|vf|segue|camAt)\(x, (?:(?!; (?:trilho|arco|vc|vf|segue|camAt)\(x)[^;])*;",'',b) if 0 else b
            i=b.rfind('});') if not b.rstrip().endswith('});') else len(b.rstrip())-3
            m=re.search(r"\}(, \{ ?[a-z]+: [^{}]*\})?\);\s*$",b); i=m.start(); b=b[:i]+' x.vk = 1; '+v+' '+b[i:]
        else:
            assert b.count(k)>=1,(n,k); b=b.replace(k,v,1)
    j=b.index('*/')+2 if '*/' in b[:400] else 0
    out.append(f"  at({t}, '{n}', x => {{{b[:j]}{pre}{b[j:]}")
open('src/parts/40_short.js','w').write('\n'.join(out)+'\n'+new+'\n'); print(len(out),'cenas')
