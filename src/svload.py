import re
def secs(path,exp):
    """English source -> {game:[(title,[lines])]}"""
    D={};c=None
    for l in open(path,encoding='utf8'):
        l=l.rstrip()
        if not l or l.startswith('@@ '): continue
        if l.startswith('# '): c=D.setdefault(l[2:].split('|')[0],[])
        elif l.startswith('## '): c.append((l[3:].rstrip('~'),[]))
        else: c[-1][1].append(l)
    return D
def kind(l):
    if l[0]=='|': return '|%d'%l.count('|')
    if l.startswith('- '): return '-'
    m=re.match(r'(\d+)\. ',l)
    return m.group(1)+'.' if m else ('@' if l[0]=='@' else 'p')
def nums(l): return sorted(re.findall(r'\d+',re.sub(r'(?<=\d)[ ,\u00a0](?=\d{3}\b)','',l)))
def load(files,en,problems):
    mem={};out={};meta={};c=None;name=None;raw={}
    for f in files:
        for l in open(f,encoding='utf8'):
            l=l.rstrip()
            if not l: continue
            if l.startswith('# '):
                p=l[2:].split('|');name=p[0];meta[name]=p[1] if len(p)>1 else '';c=raw.setdefault(name,[])
            elif l.startswith('## '): c.append((l[3:],[]))
            else: c[-1][1].append(l)
    for n,ss in raw.items():
        E=en.get(n)
        if E is None: problems.append(f'no game {n}');continue
        if len(E)!=len(ss): problems.append(f'{n}: {len(ss)} sections, English {len(E)}')
        o=[]
        for (et,el),(st,sl) in zip(E,ss):
            if st=='=':
                st=mem['##'+et];q=list(sl);r=[]
                for e in el:
                    if e in mem: r.append(mem[e])
                    elif q: r.append(q.pop(0))
                    else: problems.append(f'{n}/{et}: untranslated: {e}');r.append(e)
                if q: problems.append(f'{n}/{et}: left over {q}')
                sl=r
            else:
                r=[]
                for s in sl:
                    m=re.fullmatch(r'~(\d*)',s)
                    if m: r+=el[len(r):len(r)+int(m.group(1) or 1)]
                    else: r.append(s)
                sl=r
            if len(sl)!=len(el): problems.append(f'{n}/{et}: {len(sl)} lines, English {len(el)}')
            for e,s in zip(el,sl):
                if kind(e)!=kind(s): problems.append(f'{n}/{et}: type {e[:50]} <> {s[:50]}')
                elif nums(e)!=nums(s): problems.append(f'{n}/{et}: numbers {e} <> {s}')
                if e.count('**')!=s.count('**'): problems.append(f'{n}/{et}: bold {s[:60]}')
                mem[e]=s
            mem['##'+et]=st
            o.append((st,sl))
        out[n]=o
    for n in en:
        if n not in out: problems.append(f'missing {n}')
    return out,meta
if __name__=='__main__':
    p=[]
    load([f'sv/r{i}.txt' for i in (1,2,3,4)],secs('rules.txt',0),p)
    load(['sv/e1.txt','sv/e2.txt'],secs('exp.txt',1),p)
    print(len(p));print('\n'.join(p))
