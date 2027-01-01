# words.json (whisper) -> the words of roteiro.txt, keeping the times. python3 corrige.py  (in the episode folder)
import json,re,unicodedata,difflib
nz=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
W=json.load(open('assets/words.json')); json.dump(W,open('assets/words_raw.json','w'),ensure_ascii=False)
b=[w for w in open('roteiro.txt').read().split() if nz(w)]; O=[]
for t,i,j,k,l in difflib.SequenceMatcher(None,[nz(w[2]) for w in W],[nz(w) for w in b],False).get_opcodes():
    if t=='equal': O+=[[W[i+q][0],W[i+q][1],b[k+q],W[i+q][3]] for q in range(j-i)]; continue
    if t=='delete': print('sobrou',W[i:j]); continue
    A=W[i][0] if i<len(W) else O[-1][1]; Z=W[j-1][1] if j>i else (W[i][0] if i<len(W) else A)
    if j==i: # missing word: takes the end of the previous one
        p=O[-1]; m=(p[0]+Z)/2; p[1]=m; A=m
    if j-i==l-k: O+=[[W[i+q][0],W[i+q][1],b[k+q],W[i+q][3]] for q in range(l-k)]
    else:
        n=[len(nz(w))+1 for w in b[k:l]]; s=sum(n); c=A
        for w,q in zip(b[k:l],n): e=c+(Z-A)*q/s; O.append([round(c,3),round(e,3),w,.5]); c=e
json.dump(O,open('assets/words.json','w'),ensure_ascii=False); print(len(W),'->',len(O),'roteiro',len(b))
