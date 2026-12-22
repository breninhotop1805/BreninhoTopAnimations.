import json,subprocess,sys
g=lambda u:subprocess.run(['curl','-sf','--retry','4','--retry-delay','8','--retry-all-errors','-m','40',u],capture_output=True).stdout
m=json.loads(g('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json'));v=next(x for x in m['versions'] if x['id']=='1.21.4')
i=json.loads(g(json.loads(g(v['url']))['assetIndex']['url']))['objects']
W=['mob/endermen/stare','mob/endermen/scream1','mob/endermen/portal','mob/warden/roar_1','mob/warden/step_1','mob/warden/step_2','mob/warden/step_3','mob/warden/heartbeat_1','mob/warden/attack_impact_1','mob/warden/sonic_boom1','mob/warden/sonic_charge1','random/orb','random/glass1','random/anvil_land','random/explode1']
print([k for k in i if 'mob/warden' in k and any(s in k for s in('roar','step','heart','impact','sonic'))][:20])
for w in W:
    k=f'minecraft/sounds/{w}.ogg'
    if k not in i: print('sem',w);continue
    h=i[k]['hash'];open('ogg/'+w.split('/')[-1]+'.ogg','wb').write(g(f'https://resources.download.minecraft.net/{h[:2]}/{h}'))
