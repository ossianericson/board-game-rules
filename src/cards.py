# Card lookup: reads cards/<game>_en.txt and cards/<game>_sv.txt. The format is described in CLAUDE.md. Used by build.py and test_cards.py
import glob,json,os,re
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'cards')
def nums(s): return re.findall(r'[+−]?\d+',s)
def read(path):
    g={'h':'','type':{},'tag':{},'set':{},'note':{},'c':[]}
    for i,l in enumerate(open(path,encoding='utf8'),1):
        l=l.rstrip('\n')
        if not l: continue
        if l.startswith('# '): g['n']=l[2:]
        elif l.startswith('@hint '): g['h']=l[6:]
        elif l.startswith('@none '): g['z']=l[6:]
        elif l[0]=='@':
            k,r=l[1:].split(' ',1);p=r.split('|');g[k][p[0]]=p[1:]
        else: g['c'].append((i,l.split('|')))
    return g
def load():
    """{game: {n, type, tag, set, note, c}} ready for the page. Texts are [en, sv]"""
    out={};bad=[]
    for f in sorted(glob.glob(D+'/*_en.txt')):
        e,s=read(f),read(f[:-6]+'sv.txt');b=os.path.basename(f);G=e['n']
        def ck(ok,*a):
            if not ok: bad.append((b,)+a)
        ck(G==s['n'],'game name');ck(('z' in e)==('z' in s),'@none in one language')
        for k in('type','tag','set','note'): ck(list(e[k])==list(s[k]),k,'keys differ')
        ck([i for i,_ in e['c']]==[i for i,_ in s['c']],'not the same lines in both files')
        seen=set();C=[]
        for (i,p),(_,q) in zip(e['c'],s['c']):
            ck(len(p)==10 and len(q)==6,i,'number of fields',len(p),len(q))
            if len(p)!=10 or len(q)!=6: continue
            n,name,ty,cost,tags,st=p[:6]
            ck([n,name]==q[:2],i,'number or name differ',p[:2],q[:2])
            ck(re.fullmatch(r'-|[A-Z]*\d+[A-Z]?',n),i,'number',n);ck((n,st) not in seen or n=='-',i,'number twice in one set',n);seen.add((n,st))
            ck(ty in e['type'] and st in e['set'] and all(t in e['tag'] for t in tags.split()) and re.fullmatch(r'\d*',cost),i,'type, tag, set or cost')
            for a,z in zip(p[6:],q[2:]):
                ck(bool(a)==bool(z),i,'empty in one language')
                ck(nums(a)==nums(z),i,'numbers differ',a,z)
                ck(re.findall(r'\{\w*\}',a)==re.findall(r'\{\w*\}',z) and all(k in e['note'] for k in re.findall(r'\{(\w*)\}',a)),i,'notes')
                ck(a.count(' // ')==z.count(' // '),i,'lines')
            ck(p[8],i,'no effect')
            C.append(['' if n=='-' else n,name,ty,cost,tags,st]+[x for a,z in zip(p[6:],q[2:]) for x in (a,z)])
        for k in e['note']: ck(nums(e['note'][k][0])==nums(s['note'][k][0]),'note',k,'numbers differ')
        o={'h':[e['h'],s['h']],'c':C}
        if 'z' in e and 'z' in s: o['z']=[e['z'],s['z']]
        o['type']={k:[v[0],v[1],s['type'][k][0],v[2],s['type'][k][1]] for k,v in e['type'].items()}
        o['tag']={k:v+s['tag'][k] for k,v in e['tag'].items()}
        for k in('set','note'): o[k]={x:[v[0],s[k][x][0]] for x,v in e[k].items()}
        out[G]=o
    assert not bad,'\n'.join(map(str,bad))
    return out
def data(): return json.dumps(load(),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':
    for g,o in load().items(): print(g,len(o['c']),'cards')
