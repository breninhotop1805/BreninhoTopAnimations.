# Gera o plano de poses do video 03 (trocas so no inicio de frase/bloco de legenda; 1,5-3 s; cooldown; contagem equilibrada)
import json, sys, random, collections
W = json.load(open("palavras.json"))
P = dict(PEN="lv_0_20261127052636", DED="lv_0_20261127034355~2", APR="IMG-20261127-WA9910", EXP="IMG-20261127-WA6512~2",
         GAN="IMG-20261127-WA5558", CIN="Novo_projeto_155_[1350470]", BRA="IMG-20261127-WA7511~2", CAB="IMG-20261127-WA1904~2",
         ACE="IMG-20261127-WA7417~2", NEU="IMG-20261127-WA4974~2", D2="IMG-20261128-WA4070", G2="IMG-20261128-WA4387", OCU="IMG-20261128-WA6810")
# frase -> candidatos (clima da frase). Sem GAN/APR/CIN/G2 nos momentos tristes.
T = {1:"EXP DED NEU",2:"DED OCU D2",3:"PEN CAB BRA",4:"OCU EXP D2",5:"APR GAN G2",6:"G2 EXP BRA",7:"APR CAB GAN",8:"EXP D2",9:"GAN G2 APR",
 10:"NEU EXP",11:"EXP D2 NEU",12:"DED",13:"NEU D2",14:"PEN OCU",15:"EXP NEU",16:"PEN CAB",17:"BRA",18:"NEU BRA",19:"DED EXP D2",
 20:"OCU DED",21:"EXP NEU",22:"G2 DED",23:"PEN EXP",24:"OCU DED",25:"CAB PEN",26:"EXP PEN",27:"DED D2",28:"G2 DED D2",29:"PEN OCU",
 30:"NEU BRA",31:"CAB NEU",32:"OCU EXP",33:"PEN BRA",34:"EXP BRA",35:"NEU PEN",36:"NEU CAB",37:"PEN OCU",38:"DED D2",39:"G2 EXP",
 40:"DED",41:"PEN NEU",42:"D2 DED",43:"CAB",44:"PEN NEU",45:"NEU CAB",46:"NEU EXP",47:"EXP D2",48:"NEU PEN",49:"BRA PEN",50:"NEU CAB",
 51:"EXP NEU",52:"D2 PEN",53:"EXP NEU",54:"G2 EXP",55:"NEU EXP",56:"DED",57:"NEU PEN",58:"PEN NEU",59:"NEU EXP",60:"DED NEU",
 61:"OCU EXP",62:"EXP D2",63:"NEU DED",64:"NEU PEN"}
# frases
S=[];cur=[]
for i,x in enumerate(W):
    cur.append(x)
    if x["w"][-1] in ".?!:" or i==len(W)-1: S.append(cur); cur=[]
# blocos de legenda aproximados: inicio de cada palavra que abre bloco (grupos de 3 palavras / pontuacao)
slots=[]
for n,s in enumerate(S,1):
    a=s[0]["s"]; b=s[-1]["e"]
    if b-a<=3.2: slots.append((a,n,1.0))
    else:
        k=int(round((b-a)/2.6)); k=max(2,k)
        for j in range(k):
            tgt=a+(b-a)*j/k
            w=min(range(len(s)),key=lambda q:abs(s[q]["s"]-tgt)) if j else 0
            slots.append((s[w]["s"],n,1.0))
slots=sorted(set(slots))
# minimo 1,5 s entre trocas
k=[slots[0]]
for q in slots[1:]:
    if q[0]-k[-1][0]>=1.5: k.append(q)
slots=k
# maximo ~3,1 s: insere troca na palavra mais proxima do meio
words=[(x["s"],i) for i,x in enumerate(W)]
def sent_of(t):
    for n,s in enumerate(S,1):
        if s[0]["s"]-0.01<=t<=s[-1]["e"]+0.3: return n
    return len(S)
i=0
while i<len(slots)-1:
    if slots[i+1][0]-slots[i][0]>3.1:
        mid=(slots[i][0]+slots[i+1][0])/2; w=min(words,key=lambda q:abs(q[0]-mid))[0]
        if w-slots[i][0]>=1.5 and slots[i+1][0]-w>=1.5: slots.insert(i+1,(w,sent_of(w),1.0)); continue
    i+=1
random.seed(3); use=collections.Counter(); hist=[]; out=[]
for t,n,_ in slots:
    c=[]
    for wdw in (4,3,2,1):
        c=[x for x in T[n].split() if x not in hist[-wdw:]]
        if c: break
    mn=min(use[x] for x in c); c=[x for x in c if use[x]==mn]
    p=random.choice(c); use[p]+=1; hist.append(p); out.append((round(t-2/60,3),p,n))
if "--tchau" in sys.argv: out.append((163.7,"ACE",64)); use["ACE"]+=1
json.dump(out,open("poses_plano.json","w"))
print(len(out),dict(use)); 
for (t,p,n) in out: pass
