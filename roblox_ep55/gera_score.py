"""Compact score of LONGO 02 -> score.txt. One line per shot: codeTIME, '!' = strong. Codes in C."""
import re
from shotlist import shots
C = dict(bq='baque', bd='baque2', co='corpo', pi='pisao', ma='madeira', tb='tabuas', gv='grave', ff='fofo', so='soco', me='metal', mt='metal2', la='lata', pa='papel', am='amassa', vi='vira', fl='folheia', ra='rasga', qu='quebra', en='entulho', de='desaba:1:1.6',
 cr='coracao', cd='coracao2', mg='mergulho', md='mergulho2', sa='salpico', ti='tic', tc='tac', tk='tranca', po='porta', pf='portaabre', pt='portao', ch='chave', bu='bum_agua', bv='bum_agua2', bo='bolhas:1:1.2', cl='colher', tr='trovao:.8:1.6', tv='trovao2:.8:1.6', rg='range', ri='range2', ar='arrasta', lt='latido', ld='latido2', fj='fareja', of='ofega', pg='pingo', on='ondabate', ob='ondasobe', gs='galho', es='estala', cx='caixa', ct='corda', cc='cacos', vd='vidrada', sn='sino:.8:3', sp='sinoperto:.7:3', pe='pilha', fo='folha', ds='desliza', re='respira', su='suspiro', gr='grama', ap='apaga', cm='chama:1:1', rs='risca:.8', bx='bexiga:.8', mo='moedas', ms='mastiga', sl='solta:.7:.8', cg='corredagua:1:1.2', af='afunda:1:1.6', ra2='rasga2', pp='papelada:1:1.4', fv='folhavento:1:1.6', pd='palmas:1:.5')
SOFT = {'pa', 'fo', 'ds', 'ti', 'tc', 're', 'su', 'gr', 'pg', 'ff', 'cr', 'cd', 'fv', 'ap'}
SC = """
abre_salto tr.05 pa.3 gv1.5! ff1.8 tr2.1 bd3.0!
abre_familia bq.35! ff1.1 tr1.4 ff1.9
abre_nao_deu fl.5 pa1.0 ar1.4 bq1.85! gv1.9
abre_tela_bate bq.1! gv.32 cr.6 bq1.3
abre_ladrao gv.1 ff.9 cr1.4! cr2.4!
abre_grito bq.05! gv.1 ma.4!
volta_relogio ti.1 tc.25 ti.4 tc.5 ti.6 tc.7 sn.85
mae_mesa cx.2 cl1.0! ms1.3
somos_tres cl.4 ff1.2 ma2.15! ar2.6
cinco_pratos cl.1! cl.4! cl.7! cl1.0! cl1.3! gv1.5
mae_para ff.5 gv2.0
duas_vazias rg.6 ff1.2 gv1.8
nina_conta ma.1 ff.7 bq1.4 bq2.2 bq2.9
falta_dois ff.4 ma.9! ma1.25! ff1.7 ff2.0
desenho_geladeira ti.5! fo.6 ma.95 pa1.3
des_mae_nina pa.05 ff.45 ff.7
des_eu_e_eu pa.1 ff.5 pa.9 ff1.3
des_cartolas ff.3 pa.8 ff1.5 ff2.2
des_lapis rs.1 pa.8 bd1.3! ma1.7
des_bigode gv.2 bd1.15! pa.6 pi1.45!
des_ninguem ff.3 pf.9! gv1.05 ff1.7
faltam_cinco tc.25! gv.35
nina_ensaia co.1 bq.6 bq1.1 bq1.6 ff2.0
mania_espia ff.3 ff1.05 gv1.3
mania_atrapalha ff.3 ff.6 ma1.2 re1.4
nina_perdida ff.3 co.85! ff1.2
mae_ri cl.2 cl.7 cl1.2 gv1.95
mae_travou gv.1 cr.8 cr1.4
mae_esqueci cl.3 cr1.0! gv1.2
falta_um tc.22! ff.9 gv1.1 ma2.0
da_azar me.3 rg.5 pf.75! gv1.2
pega_pote ff.5 la.95! ff1.5
porta_bate rg.05 po.45! pi.47! la.7
chave_gira ch.15! tk.55! gv.6
ouvido_porta ma.5 cr.9 re1.1
desculpa pg.15
arrepia gv.1 la.6 cl.9 la1.1 ff1.2
voz_minha ff.3 cr.75!
sala_dez ma.3 bq1.1! bq1.7!
joga_ombro pi.45! tb.47 bq.7 pi1.25! tb1.27!
conta_765 bq.1! bq.45! bq.8!
grita_mae po.2! po.45! po.7! po1.1! po1.35! po1.8! po2.05!
conta_4321 bq.1! bq.55! bq1.0! bd1.5! sp1.8
silencio gv.05! cr1.2 cr2.0
porta_abre tk.1! rg.4 pf.6
sala_vazia rg.3 ff1.6 cr2.2
comida_quente ff.5
cadeira_balanca rg.1 ma.4 rg.7 ma1.0 co1.35!
olha_tv gv.7
tela_preta cr.4 gv1.35! tr2.0
reflexo_cheio gv.1! tr.7 ff1.0 tv1.5
pula_ri ff.4 ff.9 tr1.2 ff1.6 tv2.4! ff2.8
abraco_apertado ff.5 ff.9! cr1.5 gv2.2
mesma_cara gv.2 ff1.0 cr1.9! gv2.2
ele_chora pg.2 cr.6
quem_rouba ma.3 cr1.0! gv1.8
bate_tela bq.2! vd.22 bq.6! bq1.0! vd1.02
nina_para tr.3 gv1.0! cr1.3
nina_aponta ff.5 ff1.2 cr1.6 bq2.2! gv2.25
sou_eu co.1! me.15
outro_olha ff.4 gv1.35!
ele_me_ve cr.1! ma.5 bq.6
puxa_toalha ff.1 cl.4! cc.8! la1.0
tapa_tv ff.3 bd.85! ff1.0 cr1.6
unica_coisa ma.1 ds.4 co1.0! gv2.0
arranca pa.3! ti.35! am.9! ff1.4
corre_garagem gs.3 pf.8! po.95!
pula_carro mt.3! la.7! mt1.1! ff1.5
carro_mora ff.3 gv.7
ninguem_dirige ch.4 la1.0 la1.3 ff2.2
rua_para gs.4 ar1.05 gv1.2!
fogos_ceu tr.05! tv.7! tr1.3! gv2.1!
nove_fogos bq.1 bq.3 bd.6! gv.9
pause pa.6 fo1.0
mar_vidro fv.1 gv1.0!
mar_liso co.3 ff1.4 gv1.8
tem_alguem re.2 gv.8! gv1.2
rabanada ff.4 ms.9
certeza co.8! ff1.3 cr1.4
voz_longe gv.4! ff.9 bd1.9!
sorriso_abre ff.2 bd.9! tr1.0
comemorando ff.2 co.62! ff1.0 bq1.2
corre_padaria gs.4 fv.6 ma1.9
sorriso_cai ar.15! gv.6! cr.9
tres_metros pi.2! gv.9! gv2.0!
cara_relogio rg.3 tc1.1! tc1.4 tc1.7 bd2.0!
sozinho_rua gv.1 cr.8 rg1.4
aponta_padaria ct.1 gv.3 bd.6! cl1.3
conta_zero bd.1! bd.5! bd.9! pi1.3!
padaria_some ap.1 pa.2! pp.3 ra.6! en.9
folha_branca pa1.0! fo1.4 gv2.0!
oito_milhoes pa.3 fl.8 bd1.5! pi2.0! tc2.75!
vira_pra_mim rg.3 tc.9 bd1.2! cr1.7
ninguem_procura cr.2 ma.8 ma1.3 cr1.8
dedo_sobe ct.3 gv.9! ct1.4 bd1.8! tc2.4! gv2.45
corre_muito bq.1! ar.7 pi1.5!
ele_anda pi.2! tc.6 pi1.3! pi2.2!
seis_dobra ar.3! bq.7! en.95 gv1.2
tropeca ar.2 co.45! gv.6 pi1.0! ff1.3
cara_susto gv.05! lt.5 cr1.1
agarra bd.2! ff.5 co.8 of1.2
sem_saida co.42! bq.85! gv.9!
mao_puxa ar.4! en.55 co1.0! gv1.1! bd2.7! ar2.8
poste_some bd.1! bd.5! pa.9! pp1.0 en1.3
chao_guarita co.1! ff.6 fj1.1 so1.5
mao_boca so.1 cr.6 cr1.4
passos_param pi.2! pi.8! pi1.4! gv1.5
terno_encosta gv.4 co1.3! rg1.4 vd1.45
nove_fogos_voz bd.7! rg1.2 bq2.3! tc2.8 gv3.3!
passos_embora pi.1 su.5
acende_lanterna ff.4 tk1.05! gv1.3!
uniforme ma.1 me.7 gv1.4!
chaves_cintura ch.15! so.5 mo.55! ch.8
porteiro ff.4 fj.55
vidro_escuro gv.6 gv1.75! cr2.6
aponta_rua ff.45 pi1.2 pi1.8
vira_numero gv.2 bd.9! pa1.05 bd1.6! pa1.7 bd2.0!
livro_torre me.1 tc.5 mt.9 rs1.4 tc1.9
lista_rua ap.1 bd.3! pa.4! bd.7!
lista_gente bd.3! pa.6! bd.8!
cracha_branco ff.4 mo1.1 ds1.6 gv2.1!
esqueci ff.4 ma1.0 ff1.6 cr2.0
nome_rua me.05! ti.4 ti.6 ti.8
nome_mae ff.1 pa.4! pp.5
seu_nome ff.3 ff.95 cr1.0
terceira_virada bd.3! bd.9! bd1.5! gv2.2 cr2.9
chamo_porteiro ff.45 ff1.0 gv1.3
pergunta_abraco co.45! ch.5 ff1.6 cr2.0
penso_despensa gv.1 cr.6
penso_chave ch.4 tk.8! gv.85
faco_nao ff.4 ff.8 su1.1
abraco_puxa ff.3 ff.9 ff1.5 ff2.1 ff2.6 gv2.7
esquecido ff.4 ff1.3 fl1.6 ap1.75! gv1.8
igual co.1 tk.4! tk.65!
trabalhando ma.1 ff.5
passou_gente cl.4 ff1.2 cl2.0 gv2.7
ninguem_entrou gv.2
cachorro_tambem ff.5 fj.9
abraco_cachorro co.55! ff.9! cr1.6 cr2.5 ti3.1
lambe ms.3 ff.95
porteiro_balanca ff.4 ff1.05
farofa ff.3 fj.8 co1.3 lt1.7!
aponta_fogos vd.1 ff1.05 gv1.4! gv2.1
globo_aqui gv.1! bq.85! ap.95!
globo_manaus gv.1 rg.3 tr.85! 
globo_lista bq.1! bq.8! bq1.5! bq2.2!
ano_morre gv.2 ap.6 bq.7 ap1.3 bq1.4 ap2.0 bq2.1 bd3.2!
ilhazinha gv.2 on1.2 tr2.2!
apaga_um tc.4 tc1.0 tc1.6 tc2.2 ap3.0! gv3.05!
relogio_doido tc.1 ti.4 tc.6 ti.8 tc.95 ti1.1 gv1.3! tb1.6! en2.1
dez_segundos ap.4 cm.5 bd1.1! pg1.6
reflexo_porta pg.3 cg.7 gv.85
de_pe co.3! vd.6 lt.9!
segura_ombro so.3 su1.2 ff2.4 cr2.6
quanto_falta ff.5 vd1.5 gv2.1
procura_chave ch.2! ch.6 ch.9 ch1.2 ch1.5
quarenta mo.2! ch.5! mo.9! ch1.3! mo1.6
sem_nome ch.2! gv.5! ti.7
chave_preta ch.2 gv.6 tk1.4! tk2.0! tk2.4! gv2.9
testei_um ch.1! tk.35! 
testei_dois ch.15! tk.45!
testei_todas ch.1! tk.4! co.9!
guarda_chave ch.3 ff1.1 so1.7
mostra_desenho pa.3! fo.8 gv1.6
segura_folha pa.3 fo1.1 cr1.8
mancha_azul ds.3 fo.6
devolve pa.5 pa1.05! su1.7
tem_bigode ff.4 ff1.1 ff2.0
apaga_escola ct.2 ti.5 ti.7 ti.9 pa1.3! pp1.4 en1.9!
passa_abaixado gs.3 gs1.0 pi1.6
numeros_errados bq.4! bd.85! pi1.35!
sem_graca ff.5 ff1.0
atrapalha ma.2 ma.5 ma.8 gv1.1 ff1.5
grita_errado cx.45! re.6 gv.85! bd1.4!
nao_adiantou rg1.0 tc1.4! bq2.0! tc2.5
e_se_perder ff.4 ff.9 gv1.0
volta_comeco tc.2 tc.5 tc.8 bd1.4! gv1.6!
entra_casa rg.1 pf.3 ma.8
tv_tampada gv.5 co.8!
espelho_sala gv.2 ff.8
janela_micro ff.1 gv.7! 
colher_virada cl.2! cl.85!
falta_banheiro gv.1! rg.5
frente_espelho ma.4 ma.9 co1.35! cr2.1
fogo_pisca ap.5 cm.6 ap1.0
manaus gv.2 tr.85!
toalha_mexe ff.35 ff.6
maozinha so.5 ff.9 ff1.1! gv1.3!
nina_banquinho ma.2 ms.8 gv1.9!
nina_fala so.35 co.7!
espelho_agua pg.1! cg.4 bv.9
enfia_bracos bd.1! mg.65! bu.8! bo1.3
ar_quente cg.2 pg1.0 ff1.5
me_abraca gv.1 bo.4 cg.7
abre_bracos ff.35 gv.75!
maos_encostam pg.2 so.45! bv.5!
puxada co.1! gv.2! ma.7! co.9!
e_ele gv.05! cr.45!
nao_penso re.1 bu.7!
agarra_cartola mg.1! co.35! gv.85! cg1.0
cara_a_cara co.1! cg.5 cr1.2! cr2.0!
olhos_agua cr.3 pg1.3
nunca_mais gv.1! bv1.4! bq1.45!
quem_e_voce gv.1! co.4 co.8
para_lutar su.3 pg.8
tristeza cr.5 cr1.3
devia_saber pg.5
endurece es.1! gs.35! es.6! gs.8! es1.0!
puxa_mao co.1 es.5! co.95! qu.97!
estala es.15! bd.2! gv.25! cr1.1
oito_fogos ct.1 bd.35!
coisa_errada ff.4 so.9!
rua_tem_nome me.2 ti.7 ti1.0 ti1.3 ti1.6 gv2.3!
dez_corredor bd.1! gv.45!
dentro_casa pi.2! tb.25! ap.7! rg.8
sai_janela lt.4 fv.8 gv1.4
corre_quarto ar.35! ma.6
enfia_cama co.25! ff.8! rg.4 cr1.5! cr2.4!
nove_passos pi.15! tb.2! pi.95! tb1.0!
tampa_boca so.3! cr.6! cr1.1!
maos_azuis ff.2 cr.7 pg1.2
e_tinta so.3! pg.4
cartola_pintada pg.3! pg.7! pg1.0!
fecha_olhos cr.3! gv1.2!
risco_cartola ds.2! ds.55! gv.8!
era_vermelha cg.1 gv.95! pg1.1
puxa_desenho am.3! pa1.1! 
des_azul gv.1 pa.45! ff.8
des_vermelho gv.6! cr1.0
nao_errou ma.2! rs.6! ma1.3!
duas_vezes ff.2 bq.7 gv1.1
cama_baixo gv.1 ff.7 re1.1
cama_cima gv.3 rg1.0 cr2.0
olha_cima ma.3
madeira ds.3 rs1.0!
frase_prego rs.1! rs1.0! me2.0!
dois_nomes gv.4! cr1.3!
irmao_gemeo ma.45! rg.6
esqueci_dele pa.6! pp.7 gv.9
porta_some pa1.0! pp1.1 en1.4!
onde_era_porta gv.4 tc1.1! 
braco_sobe ct.2 gv.8!
rola_cama co.35! ma.6
pula_janela gv.05! ff.3
cai_telhado pi.1! tb.12! cx.4
telha_escorrega ar.15! cx.4! ff.7
quarto_branco pa.7! pp.8! gv1.0
apaga_casa pp.1! ra.5! en.9! cx1.2
sem_saida_teto ar.2! cx.3 gv.75!
olha_pro_fogo cm.2 gv.7!
fogo_vermelho gv.2! cm.8 cm2.0 gv2.6!
faiscas_cipo ct.3 cm.8 ct1.5
corre_pula cx.2 gv.6! ff1.0
mao_fecha so.6! cm.7! ct.8! 
sobe_faisca ct.3! ct.8! ct1.3! ct1.8! pp2.1! en2.6!
joga_outro_lado bd.1! ct.7! gv1.0! co1.75!
clarao_esconde co.4 gv.7
apaga_nuvem gv.3 pa1.2! pp1.3
consegui ff.2 co.55! cm.7
em_pe_no_fogo cm.1 gv.8!
faisca_treme cm.3 ap.7 cm1.2 ap1.8
agora_nao co.2! co.5! cm.7
acre_meianoite gv.2 tr.75!
acre_nao_existe pa.4 ff.9 bx1.4 
acre_existe bd.25! tr.5! me1.0! 
apaga_debaixo ap.5! gv.55 gv1.0!
despenco fv.05! gv.5!
bate_toldo co.3! bd.32! gv.6
quica_varal ct.35! gv.7! ct1.0!
voa_praca fv.1 gv.6
entra_torre gv.3 fv.6 pi1.0! qu1.05! en1.3! co1.8
poeira_livro en.1 co.5 gv1.1!
livro_porta gv.8 pi1.9 gv2.3!
paginas_viram vi.2! bd.5 vi.9! 
linha_numero ti.1 ti.35 ti.6 ti.85 ti1.1
encosta_mulher so.6! gv.65! pa1.1!
encosta_velhinho so.3! gv.35! ff1.2!
sao_pessoas pa.3! gv.6! cr1.1
mundo_sozinho gv.3 cr1.2 ap2.0 gv2.5
primeira_pagina vi.1! vi.4! vi.65! vi.85! vi1.0! bd1.5!
comeca_dois bq.2! pa.9 bq1.8! gv2.0
ano_passado fl.1! vi.5! vi.75! bd1.1!
numero_riscado rs.2! gv1.2! ds1.8 bd2.6!
saiu_entrou gv.4! gv1.0! cr1.6
respira_encosta re.2 co1.0! gv1.1!
cozinha_memo gv.05! cl.8 ma1.3 cl1.7
correm_mesa ar.8 cl1.1 ma1.6
azul_vermelha ar.1! ff.6 ff1.4
mae_ri_memo cl.2 gv.7 cl1.0
aposta ff.4 so.7! ff1.6 gv2.3
ganha_kito co.35! ff.8 ma1.3
falta_minuto tc.1! tc.3 gv1.1
kito_despensa pf.2 ff.6 la1.1!
olha_porta gv.5 ma.9 cr1.6!
olha_chave ch.2! gv.5
sou_eu_memo gv.4 ff.5 bd.95!
fecho_porta rg.05 po.5! pi.52!
giro_chave ch.1! tk.5! gv.55!
so_dez co.2 ff1.2
bate_madeira po.2! po.5! po.8! ma1.3! po1.6! co2.2!
correndo_sala cl1.0 ma1.7 ff2.6
pulo_colo gv.2! co.8! ff1.1
primeiro_abraco ff.3 ff1.0! tr1.4! tv2.0!
coisinha_escapa ap.8 gv.9 cr1.7 gv2.4
ue_trancada ch.5 gv1.1 ff1.4
solta_livro pa.5! ma.9 cr1.5!
nao_roubou co.3 ds.8 co1.3! cr2.1! cr3.0!
pediu_desculpa cr.4 ap1.4! gv1.5
gosto_pagina gv.65! tc.7 tc.85 tc1.0
no_canto rg.4 gv1.0 tc1.8 tc2.4! tc3.2
olha_janela ct.4 gv.65 tc1.6!
sete_um co.7! ap1.1 bq1.15! ap1.6 bq1.65! ap2.1 bq2.15! gv2.6!
se_levanta rg.2! gv.5! rg1.2! sn1.6!
seu_irmao rg.2 gv.8 ma1.0
quer_tambem gv.3! cr.7
te_devolvo gv.2 pf1.0 gv1.7! ff2.3 bd3.2!
vai_esquecer rg.2 gv.6! cr1.4 cr2.4!
cheiro_comida cl.5!
penso_abraco ff.4
tao_facil cr.1! cr.6!
desenho_bolso am.5! pa.95!
lembra_mae cl.3 cr1.2 cr1.9!
esta_errado am.3! gv.6 ma1.2! gv1.3!
nao_sabe cr.5 gv1.2 gv1.9
prato_mais cl1.1! cl1.5 gv2.0
voz_falha cr.3 pg1.0 gv1.7! bq1.75!
fica_quieto tc.5! tc.75
um_tique gv.3 tc1.25! bd1.3! pi1.8!
aponta_peito ct.3 gv.7! bd.9! bd2.6!
corre_janela2 tb.4 ar.8! co.85!
alto_demais co.2 gv.6! ma1.2!
escada_atras pi.3! gv.95! bq1.0!
porta_arrebenta tb.1! po.4! qu.7! de.75! en1.2! lt1.4!
farofa_morde lt.3! ra.95! gv1.2 pi1.6!
porteiro_ombro pi.1! gv.8 pi.9! mo.6 mo1.3 pi1.6!
se_joga gv.1! co.9! pi.95! gv1.1
levanta_chao ff.25 gv.6
enfia_elevador cx.7! ct.8! rg1.1
farofa_colo co.4! of.7
vem_tambem ct.2 ld.7
tamanho_dele rg.3 cx.8 ff1.5 ct2.1
cinco_luzes pi.1! bq.3!
tira_chave mo.2! ch.7! gv1.4 ch1.5!
fecha_mao ch.35! so.8! cr1.1
guarda_pra_mim cr.4 cr1.2
segura_manga so.35! ff.8 ct1.2
sorri_bigode bq.2! pi.7! ff1.2
porteiro_serve ff.4 so1.3 cr1.8 ff2.4
corta_corda gv.2! ct.45! qu.5! ct.7!
despenca_escuro ff.05 gv.1! rg.6 gv.9!
abre_bracos2 ma.3 pi1.0! gv1.6! pi2.4! gv3.2!
escuta_zero cr.2! ap.8! gv.9!
mais_um_numero ff.3 pa.6! gv1.0! vi1.9! bd2.0!
sai_torre po.1! ch.8 pp1.2 ch1.9 en2.3! ch2.9
nao_existe_cidade pp.1! ra.7! en1.1
branco_engole pp.1! qu.7! en1.0! gv1.4!
um_fogo gv.3 cm1.4 ap2.3 cm2.6
embaixo_mar gv.4 on1.3 pg2.0
piso_vidro es.9! pg1.05! 
olha_desenho am.2! pa.6! re1.0
des_mae2 pa.2 cr.5
des_kito2 fo.1 cr.4
des_nina2 fo.1 gv.5
nao_sei_nome cr.5! cr1.4! cr2.3! cr3.2!
guarda_papel pa.6! am.8! so1.4 re2.2
debaixo_pe pg.2 bo.6 gv.5
praia_2027 mg.1! on.9! co1.7 on2.4
beirinha on.4 sa1.4 on2.0
nina_puxa gv.6! sa1.0 ff1.9
nao_falei bo.4 gv.45
ela_sabia cr.4 pg1.7 ff2.1
kito_ajoelha sa.55! mg.8! so.95!
lavou_tinta cg.2 pg.9! pg1.3! pg1.7!
mao_com_mao so.2! bv.3 cr1.4!
fui_eu cr.4 cr1.3 gv2.0
fecha_olhos_b cr.4 pg1.3 gv1.6
foi_um_ano gv.4
engulo_choro ff.5
ninguem_troca so.3 bv1.2! cr1.8
primeiro_e_seu on.5 so1.4
levanta_cabeca sa.3 cr.5!
fogo_treme ap.2 cm.4 gv.8!
vem_contador pi.5! es.55! pi1.4! es1.45! pi2.3! es2.35! pi3.2! es3.25!
muito_bonito so.3! so.8! so1.3! gv1.85
dez_acende ct.3 bd1.0! gv1.1!
vidro_amolece bv.5! bo.8 bu1.2! cg1.4
kito_olha_tras cr.6 on1.5 cr2.2 cr3.2
esperou_ano sa.3 cr.95!
nove_apaga bd.12!
olha_ela_eu ff.4 cr1.1!
kito_pula gv.1! mg.35!
kito_sai bu.05! gv.4! sa1.3! pi1.35! pg2.0 pg2.6 pg3.3 pg4.0
maluco gv.1 sa.4!
mesmo_sorriso pg.4 ff1.5 so2.3! gv2.35! cr3.1
sempre_fez co.5! re1.1
berra_42 gv.2! bd.6!
berra_15 gv.1! bd.6!
berra_1006 bd.1! pi.35!
nem_mexe bq.2! bq.5! bq.8! gv1.35
mil_anos rg.3 gv1.0! rg1.7 bd2.6!
em_dobro ff.4 gv.8!
corre_volta gv.2! sa.7 sa1.2 gv1.5! sa1.9
cruza_frente gv.2 sa.6 gv1.0! sa1.3
mesma_cara_b ff.5 gv1.1! ff1.7
dedo_perdido ct.2! gv.9! rg1.5 ct2.0!
ja_contei tc.2! ti.5 tc.8! ti1.1 tc1.4! ti1.7
berra_70 gv.1! bd.4! bd.8!
dois_meninos ct.3 ct1.0 gv1.6!
berra_11 gv.1! bq.5! gv.8! bq1.1!
embaralha tc.1! me.35! tc.55! me.8!
ele_para gv.05! rg.6 tc1.0 tc1.5
perdi_conta rg.4 cr1.3 ap1.8! gv1.9!
volta_comeco_b tc.1! tc.3! tc.5! tc.7! gv1.2! mo1.6 gv2.4!
torre_explode gv.1 bd.5! tr.55! de.8! gv1.4!
numeros_livro pp.1! vi.4! gv.7! fl.9!
milhoes_vagalumes gv.2! pg.7 pg1.1 pg1.5 gv1.7
numero_vira gv.2 pg1.0! bv1.1! gv1.8!
ap_noiva bv.1! ff.5
ap_marinheiro bv.1! so.5!
ap_velhinho bv.1! ff.8
ap_patins gv.1! ar.4
ap_astronauta bv.1! gv.5
por_cai bv.5! gv.7 ma1.0 pi1.1! es1.15! ch1.2!
ja_ano_novo ff.4 ff1.3
farofa_lambe lt.2! co.8! pi1.0! ms1.4
so_ele_contava cr.6 cr1.6 bd2.6! gv2.8! cr3.5
fogo_acende cm.3 tr1.0! tv1.1! 
porta_escancara bu.2! gv.6! cg1.0 on1.4
mais_dez bd.3! gv.5 ch1.6!
vira_relogio rg.2 gv1.0! rg1.6 bd2.5! tr2.6! gv3.1
todos_pulam gv.2! mg.7! sa1.0! mg1.3! bu1.6!
ninguem_passa so.2! so.6! so.9! bo1.1 so1.5! gv1.9
ninguem_conhece on.3 sa1.0 bo1.4
g_nove bd.08!
grita_42 gv.1! bd.5!
grita_15 gv.1! bd.5!
grita_1006 bd.1! gv.4!
nina_ve on.5 sa1.2 bo2.0 sa2.4 cr3.2!
enche_peito re.4 ff1.0 gv1.9
ajuda_aqui gv.05! co.4
um_abraco ff.4 ff1.15!
g_oito bd.08!
praia_levanta gv.1! la.3! en.5 sa.8!
sorveteiro la.1! sa.7! so.85! mg1.1! ff1.5!
g_sete bd.08! rg.3
tatuado mg.3! bu1.4! ff2.0! sa2.4 cr2.8
nunca_viu ff.4 ff.8!
g_seis bd.08! mg.3
salva_vidas pi.3! mg1.0! bu1.3! sa1.8 ld2.0
milhares ff.2! ff.5! ff.8!
maior_fila gv.1 ff.5! sa.9 ff1.3!
g_cinco bd.08! so.35
empurra_ultimos co.4! ar.6 mg1.05! bu1.5!
so_falta_gente gv.4 cr.7!
g_quatro bd.08!
braco_entra bo.05 bu.5! sa.7!
pulseira cg.1 sa.5! cr1.0!
mae_mar sa.3! sa.9! sa1.5! mg1.9! bo2.3 cr2.9!
empurro_kito so.18! mg.75!
mae_abraca_kito bu.1! ff.6! sa1.0! sa1.5!
g_tres bd.08! gv.1
outra_mao bo.2 so.7! ct1.2 cr1.7!
olho_tras gv.4! cr.7!
encara_porta rg.2! gv.9!
praia_dentro mg.1! on.8
leva_todos ct.2 gv.7! bd1.0! ap1.6 cr1.8!
solto_mao cr.2! ff.8 gv.85!
me_viro sa.1! gv.2!
unica_coisa_b sa.4 sa.9 cr1.6! tc2.2
conta_errada cr.3 gv1.0!
g_dois bd.1! tc.8! tc1.2!
relogio_vira rg.1! rg.7! gv1.1!
falta_um_b gv.5 bd1.4! bd2.1!
um_repete bd.1! tc.5!
procura rg.05! rg.4!
olha_cidade gv.2 pa.8! pp.9
olha_praia pi.8! sa.9! gv1.5!
olha_baixo rg.3 gv.8!
espelho_agua_b gv.4 cr1.3! gv2.0! cr2.7!
contou_todos rg.4 cr.8! cr1.3
nunca_contado gv.2 cr.9
g_zero ap.1! bd.12!
nao_fica_nada pa.2! fo.6 pg1.0
fogo_apaga cm.1 ap.6!
chao_some es.1! vd.4! cc.45! gv1.2! gv1.9!
eles_passaram cr.2 gv.5
mao_um gv.3! bu.4! so.8!
mao_duas gv.05! so.35! bd.4!
mao_nina so.9! cr1.3! ff1.6
porta_sem_dono es.3! me.9! qu1.0! pg1.8 gv2.0
puxam_pro_sol bu.1! mg.3! gv.95!
abraca_dois co.4! ff.6! sa.9
segura_rosto so.7 on1.5 cr2.2 cr3.2! cr4.2! cr5.0!
nina_mete sa.5 ff1.0! co1.4!
lembro_nome cr.4! ff1.3! sa1.8!
festa_praia co.2 sa.5 co.8
noiva_sorvete la.3 so1.1 on1.4
velhinho_tatuado sa.6 co1.5
farofa_meu co.2! so.6 fj.9
por_calcada cg.4 pg1.0! pg1.5 ch2.1 cr3.0 cr4.0
nao_lembra ma.4 cr1.0 ma1.9
esqueceu_dele ff.5 gv1.4
pego_manga so.55! ff1.1 gv1.7
mae_poe_mesa ma.3 cl.85! cl1.2
cinco_pratos_b cl.1 cl.3 cl.5!
kito_senta ar.2! ma.6! so1.0
briga_frango so.2! cl.6! ar.9 cl1.3! co1.7!
nina_conta2 bq.4! bq1.1! bq1.8! bq2.5! gv3.1!
falta_um3 cl.2 ff.5
dou_risada ma.4! gv1.9
por_na_porta ch.3 ma1.0 cr1.7 ma2.6
lembro_chave ff.5 ch1.1! gv1.2! cr1.7
e_seu ch.4 so1.9! ch2.0 cr2.4
aperta_botao ch.3! tk.85!
garagem_responde gv.3 la.9! bd1.1! la1.5! bd1.7!
sala_congela gv.05! la.3 cl.6 la1.0
farois_piscam en.2 bd.6! gv1.2! bd1.6! ff2.2 bd2.7!
colher_cai cl.9! cl1.1! gv.2
mae_olha_carro cr.4! gv1.0 cr1.7!
mae_atravessa cr.3! ma.8 cr1.2!
abraca_pai co.5! ff.7! cr1.4!
depois_lembra cr.3! so1.1! ff1.2!
mae_olha_mim cr.6! ff.8 cr1.8
frase_parada gv.1! cl.5
igualzinho ff.4! ff.8!
nina_cinco ma.2 gv.8! bd1.3!
desenho_cozinha ff.3 pa.7! gv1.2
desenho_nomes fo.1! bq.15 fo.6! bq.65 fo1.05! bq1.1 fo1.5! bq1.55
desenho_pai ds.4 gv1.0! cr2.0! cr2.8
nunca_geladeira pa.1! ff.9! ld1.4 gv1.6!
"""
NEW = """
mao_puxa ar.02! en.12 so.38! ar.52! pi.7 bd1.0!
agarra_cartola ff.05 so.42! gv.5! co.62
racha_mao en.02! gv.05! ff.15 es.3! cd.35 en.5 ff.62! bd.72! ar.85 tr1.1! bv1.2! tr1.4
grade_2026 cr.15 bd.62! en.66 bd.78! en.82 bd.94! en.98 bd1.1! en1.14! me1.45! cr1.7
falta_um cx.1 ff.3 ma.65
sala_dez co.1! bq.5! co.65 bq.95!
conta_4321 bd.02! ff.3 bd.56! bd.99! gv1.05!
porta_abre tk.05! rg.25 pf.45
des_mae2 pa.1 ff.4 co.8
voz_longe gv.05! ff.5 bd1.0!
aponta_padaria ff.1! ar.4 bd.55!
sozinho_rua pa.1 gv.4! fo.7
aponta_rua so.15! ma.5
abraco_puxa ff.15 so.55! cr.8 en1.05! gv1.1! ff1.3 co1.55! ar1.7
igual ff.1 gv.5! cr.75!
esquecido pa.3! ma.6 gv.9
apaga_um tc.15 ap.4! gv.5!
reflexo_porta pg.2 cg.8 bv1.4! gv1.45
dez_segundos tr.1 ap.75! cr1.0 gv1.1! ra1.3! en1.6 pp1.8! bd2.1!
entra_casa po.05! ma.4 ma.7
abre_bracos ff.35 co.7! ff.95
esqueci_dele gv.1! cr.5! cr1.0
so_dez ma.05! ma.35! ma.62!
des_vermelho pa.2 gv.5!
onde_era_porta gv.1! tc.5! tc.9! bd1.2!
"""
PL = {}
for l in open('plano.txt'):
    p = l.split()
    if len(p) > 1 and p[0][0] != '#': PL[p[1]] = (p[2] if len(p) > 2 and p[2] != '-' else p[1], float(p[3]) if len(p) > 3 else 0, float(p[4]) if len(p) > 4 else 1)
SH = shots(); D = {n: t for t, n in SH}; FIM = {n: (SH[i + 1][0] if i + 1 < len(SH) else 125.1) - t for i, (t, n) in enumerate(SH)}
nw = {l.split()[0]: l.split()[1:] for l in NEW.strip().splitlines()}; old = {l.split()[0]: l.split()[1:] for l in SC.strip().splitlines()}
out = ['# generated by gera_score.py']; k = 0; vazio = []
for t0, n in SH:
    src, dt, sp = PL.get(n, (n, 0, 1)); L = nw.get(n); mapa = L is None; L = old.get(src, []) if mapa else L; c = 0
    for e in L:
        m = re.fullmatch(r'([a-z]{2})([\d.]+)(!?)', e); assert m and m[1] in C, (n, e); q9 = float(m[2])
        if m[1] in ('sn', 'sp'): continue
        if mapa: q9 = (q9 - dt) / sp
        if q9 < 0 or q9 > FIM[n] - 0.05: continue
        k += 1; c += 1; g = .78 if m[3] else (.5 if m[1] in SOFT else .56); q = C[m[1]]
        if ':' not in q: q += ':%.2f' % (1, .93, 1.07, .97, 1.04, .9)[k % 6]
        out.append(f"{n}+{q9:.2f} {q} {g} {(-.25, .15, 0, .25, -.1)[k % 5]}")
    if not c: vazio.append(n)
print(k, 'efeitos', k / 2.085, 'por min; sem som:', vazio); open('score.txt', 'w').write('\n'.join(out) + '\n')
