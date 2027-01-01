import json,sys; sys.path.insert(0,'/tmp/claude-0/s/810331919108/scratchpad/tools'); import cabelib as c
B='/tmp/claude-0/s/810331919108/scratchpad/hairsrc/obja/'; Q={'a':json.load(open(B+'cand.json')),'b':json.load(open(B+'cand2.json'))}; L=['# Créditos dos cabelos (do catálogo do Roblox, tirados de avatares publicados no Sketchfab com licença livre declarada por quem publicou)','']
for n,d in c.D.items(): q=Q[d[0][0]][int(d[0][1:])]; L.append(f"- `{n}` ({'menina' if d[4]=='f' else 'menino'}): do modelo \"{q['name']}\" por {q.get('user')}, licença CC {str(q.get('lic')).upper()}, {q.get('url')}")
open('cabelos/CREDITOS.md','w').write('\n'.join(L)+'\n'); json.dump({n:d[4] for n,d in c.D.items()},open('cabelos/lista.json','w'))
