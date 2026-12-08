# Gera tools/demo.html: o app com um banco simulado no navegador e dados de exemplo.
# Uso: python tools/build_demo.py  (depois abra tools/demo.html no navegador)
import re, json, random, os
HERE = os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE, '..', 'site', 'index.html'), encoding='utf-8').read()
src=re.sub(r'import \{[^}]*\} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";\n','',src)
src=re.sub(r'import \{[^}]*\} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";\n','',src)
src=src.replace('apiKey: "COLE_AQUI"','apiKey: "DEMO"')
random.seed(7)
G='d'*64
P=[('p1','Kauê','🦁'),('p2','Bruno','🐻'),('p3','Caio','🤠'),('p4','Diego','👽'),('p5','Edu','🧙'),('p6','Felipe','🦈'),('p7','Gui','⚡')]
st={}
def put(path,d): st['/'.join(path)]=d
put(['groups',G],{'name':'Galera de quinta (demo)','createdAt':1764000000000,'settings':{'win':3,'loss':1},'next':{'date':'2026-12-10','time':'19:00','place':'Quadra do clube','rsvp':{'p2':'sim','p3':'talvez','p5':'sim','p6':'nao'},'createdAt':1}})
for i,n,e in P: put(['groups',G,'players',i],{'name':n,'emoji':e,'archived':False,'createdAt':1})
days=[('2026-10-17',['p1','p2','p3','p4','p5']),('2026-10-30',['p1','p3','p4','p6']),('2026-11-13',['p1','p2','p3','p4']),('2026-11-21',['p1','p2','p3','p4','p5','p6']),('2026-11-28',['p1','p3','p5','p7']),('2026-12-03',['p1','p2','p3','p4','p5','p6','p7'])]
mid=0; t0=1764000000000
for di,(d,att) in enumerate(days):
    closed = di<len(days)-1
    put(['groups',G,'days',d],{'date':d,'attendees':att,'createdAt':t0,'closed':closed,'vote':{'openedAt':t0,'closesAt':t0+86400000,'closed':True} if closed else None})
    for k in range(3 if len(att)>=6 else 2):
        q=random.sample(att,4); a,b=q[:2],q[2:]
        ga,gb=random.choice([(6,3),(6,4),(7,5),(4,6),(2,6),(6,2)])
        mid+=1; put(['groups',G,'matches',f'm{mid}'],{'date':d,'type':'duplas','format':'games','teamA':a,'teamB':b,'scoreA':ga,'scoreB':gb,'sets':[],'winner':'A' if ga>gb else 'B','createdAt':t0+mid})
    if closed:
        for v in att:
            cands=[x for x in att if x!=v]
            put(['groups',G,'votes',f'{d}_{v}'],{'date':d,'voter':v,'picks':{c:random.choice(cands) for c in ['craque','saque','maratonista','muralha','sono','juiz','reclamao','turista']},'at':t0})
for j,(d,p,qq) in enumerate([('2026-11-21','p4',2),('2026-11-28','p7',1),('2026-12-03','p4',1),('2026-12-03','p2',1)]):
    put(['groups',G,'isoladas',f'i{j}'],{'date':d,'playerId':p,'qty':qq,'createdAt':t0+j})
put(['groups',G,'gastos','g1'],{'kind':'gasto','date':'2026-11-28','desc':'Quadra','valor':160.0,'paidBy':'p1','split':['p1','p3','p5','p7'],'createdAt':t0})
put(['groups',G,'gastos','g2'],{'kind':'gasto','date':'2026-11-13','desc':'Bolinhas','valor':89.9,'paidBy':'p3','split':[x[0] for x in P],'createdAt':t0+1})
put(['groups',G,'gastos','g3'],{'kind':'gasto','date':'2026-12-03','desc':'Quadra','valor':210.0,'paidBy':'p2','split':[x[0] for x in P],'createdAt':t0+2})
put(['groups',G,'gastos','g4'],{'kind':'pagamento','date':'2026-12-01','from':'p5','to':'p1','valor':40.0,'createdAt':t0+3})
put(['groups',G,'compras','c1'],{'date':'2026-11-13','qty':2,'by':'p3','price':'89,90','createdAt':t0})
fake=open(os.path.join(HERE, 'demo_fake.js'), encoding='utf-8').read().replace('__SEED__',json.dumps(st,ensure_ascii=False)).replace('__GID__',G)
src=src.replace('<script type="module">\n','<script type="module">\n'+fake,1)
banner='<div style="position:relative;z-index:3;background:#c8643b;color:#fff;font-size:12px;text-align:center;padding:6px 10px">Prévia com dados de exemplo · o que você mexer fica só neste aparelho · <a href="#" onclick="resetDemo();return false" style="color:#fff">recomeçar</a></div>\n<header id="top">'
src=src.replace('<header id="top">',banner,1)
# PWA_STRIP: a prévia não tem os arquivos do app instalável
import re as _re
src=_re.sub(r'<link rel="manifest"[^>]*>\n<link rel="apple-touch-icon"[^>]*>\n','',src)
src=src.replace("location.protocol === 'https:'","false")
src=src.replace('</style>','.homehelp{top:52px!important}</style>',1)
open(os.path.join(HERE, 'demo.html'),'w', encoding='utf-8').write(src)
print('ok: tools/demo.html')
print('ok')
