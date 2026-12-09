#!/usr/bin/env python3
"""Erzeugt data/puzzle.js und data/schedule.js aus dreimetadaten Serie.json (+ optional data/puzzle_tags.json).
Aufruf: python3 tools/build_puzzle_data.py Serie.json [--today YYYY-MM-DD] [--days 365]
Der Spielplan ist nur fortschreibend: bereits vergebene Tage werden nie geändert."""
import json,re,sys,random,datetime as dt,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
a=sys.argv[1:];src=a[0]
today=dt.date.fromisoformat(a[a.index('--today')+1]) if '--today' in a else dt.date.today()
days=int(a[a.index('--days')+1]) if '--days' in a else 365
def walk(o,out):
    if isinstance(o,dict):
        if isinstance(o.get('nummer'),int) and 'titel' in o: out.setdefault(o['nummer'],o)
        for v in o.values(): walk(v,out)
    elif isinstance(o,list):
        for v in o: walk(v,out)
data=json.load(open(src,encoding='utf-8'));eps={}
top=data if isinstance(data,dict) else {'x':data}
for k,v in top.items():
    if 'serie' in k.lower() or len(top)==1: walk(v,eps)
if not eps: walk(data,eps)
tags={}
tp=root/'data/puzzle_tags.json'
if tp.exists(): tags={int(k):v for k,v in json.load(open(tp,encoding='utf-8')).items()}
items,rel={},{}
for n,e in sorted(eps.items()):
    d=e.get('veröffentlichungsdatum');au=e.get('autor')
    it={'title':e['titel']}
    if d: it['date']=d;it['year']=int(d[:4])
    if au:
        au=au.replace('Megan & H. William Stine','Megan Stine, H. William Stine')
        it['author']=[x.strip() for x in re.split(r'\s*(?:&|,| und )\s*',au) if x.strip()]
    if e.get('gesamtdauer'): it['minutes']=round(e['gesamtdauer']/60000)
    for k in ('type','place','crime','object','theme','characters','mystery','illustrator','sources'):
        if k in tags.get(n,{}): it[k]=tags[n][k]
    items[n]=it
    if d: rel[n]=d
elig=[n for n,i in items.items() if 'year' in i and 'author' in i]
sp=root/'data/schedule.js';plan={}
if sp.exists():
    m=re.search(r'=(\{.*\});',sp.read_text(encoding='utf-8'),re.S)
    if m: plan={k:int(v) for k,v in json.loads(m.group(1)).items()}
used=set(plan.values());d=today-dt.timedelta(days=50)
for _ in range(50+days):
    k=d.isoformat()
    if k not in plan:
        avail=[n for n in elig if rel[n]<=k]
        if avail:
            pool=[n for n in avail if n not in used] or (used.clear() or avail)
            plan[k]=random.Random(k).choice(sorted(pool))
    if k in plan: used.add(plan[k])
    d+=dt.timedelta(days=1)
(root/'data/puzzle.js').write_text('// erzeugt aus '+pathlib.Path(src).name+' (dreimetadaten.de, CC BY 4.0)\nwindow.PUZZLE_DATA='+json.dumps({'version':1,'source':'dreimetadaten.de','items':items},ensure_ascii=False)+';\n',encoding='utf-8')
sp.write_text('// Datum -> Folgennummer (nur fortschreibend, nicht von Hand ändern)\nwindow.PUZZLE_SCHEDULE='+json.dumps(dict(sorted(plan.items())))+';\n',encoding='utf-8')
print('Folgen:',len(items),'| rätselfähig (Jahr+Autor):',len(elig),'| Spielplan-Tage:',len(plan))
