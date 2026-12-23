cd "$(dirname "$0")"; mkdir -p log
python3 - <<'P' > fila.txt
C=[0,28,58,72,96,136,167,190,222,243,260,306]
for n in range(11):
    fs=list(range(C[n],C[n+1])); m=(len(fs)+1)//2
    for h in (fs[:m],fs[m:]): print(n+1,','.join(map(str,h)))
P
xargs -P4 -L1 sh -c 'python3 planos.py $0 fin 720 1280 12 $1 > log/$0_${1%%,*}.txt 2>&1' < fila.txt; echo fim
