import json,sys; sys.path.insert(0,'/tmp/claude-0/s/810331919108/scratchpad/tools'); from pack import pack; from multiprocessing import Pool
S='/tmp/claude-0/s/810331919108/scratchpad'; C=json.load(open(S+'/carros/cand.json'))
N={3:'policia',4:'caminhao_bau',5:'taxi_antigo',6:'picape_alta',8:'seda_japones',9:'picape_78',11:'mini_ingles',13:'seda_americano_88',16:'hotrod_verde',19:'conversivel_57',21:'carrinho_eletrico',27:'picape_90',30:'carrinho_sovietico',32:'calhambeque',33:'furgao_amarelo',36:'hatch_cartoon',42:'jipe',76:'caminhao_cartoon',80:'seda_cartoon',133:'esportivo_71',140:'seda_americano_80',142:'van_antiga',144:'perua_80',152:'seda_medio_80',154:'hotrod_preto',166:'retro_cartoon',172:'fusca',181:'ambulancia',186:'suv_60',196:'picape_antiga'}
def f(k): c=C[k]; return k,pack(f"{S}/carros/{c['uid']}.glb",f"carros/{N[k]}.glb")
with Pool(2) as p: R=p.map(f,N,chunksize=1)
print(len(R),round(sum(r[1] for r in R),1),'MB',max(R,key=lambda r:r[1])); L=['# Créditos dos carros (todos com licença que permite uso comercial, com crédito)','']
for k in N: c=C[k]; L.append(f"- `{N[k]}`: \"{c['name']}\" por {c['user']}, licença CC {c['lic'].upper()}, {c['url']}")
open('carros/CREDITOS.md','w').write('\n'.join(L)+'\n'); json.dump({N[k]:{} for k in N},open('carros/lista.json','w'))
