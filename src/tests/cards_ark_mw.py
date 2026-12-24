# Marine Worlds: the 79 cards read back from the texts in both languages and compared with facts_ark_mw.txt, and the 18 cards that replace one in the base game. Used by test_cards_ark.py
import re
def run(E,S,F,base,rows,ck0):
    def ck(n,bad): ck0('mw: '+n,bad,[])
    ck('79 cards, same order',[] if [r[0] for r in F]==[r[0] for r in E]==[r[0] for r in S] and len(F)==79 else ['order'])
    ck('number, name, type, cost, icons, set',[(a[:6],b[:6]) for a,b in zip(E,F) if a[:6]!=b[:6]])
    IC={'predator':'rovdjurs','herbivore':'växtätar','primate':'primat','reptile':'reptil','bird':'fågel','bear':'björn','sea':'sea animal|havsdjurs','africa':'afrika','asia':'asien','americas':'amerika','europe':'europa','australia':'australien','science':'research|forsknings','water':'vatten','rock':'sten'}
    def need(t):
        r=[]
        m=re.search(r'(?:Place it on|Lägg den på) (\d) (?:water|vatten)\w*( spaces)?',t)
        if m: r.append('on-water:'+m[1]);t=t.replace(m[0],'')
        for k,p in(('size',r'(?:size|storlek) (\d)'),('aquarium',r'(\d) (?:places? in an aquarium|plats(?:er)? i ett akvarium)'),('reptile-house',r'(\d) (?:places? in the reptile|plats(?:er)? i reptil)'),('aviary',r'(\d) (?:places? in the large bird|plats(?:er)? i stora fågel)'),('petting-zoo',r'(\d) (?:place in the petting|plats i klapp)'),
          ('by-rock',r'(\d) (?:rock space|stenrut)'),('by-water',r'(\d) (?:water space|vattenrut)'),('rep',r'(\d) (?:reputation|rykte)'),('max',r'(?:At most|Högst) (\d+) '),('university',r'(\d) universit'),('kiosk',r'(\d) kiosk')):
            r+=[f'{k}:{v}' for v in re.findall(p,t)]
        for k,p in IC.items(): r+=[f'{k}:{v}' for v in re.findall(rf'(\d) (?:{k}|{p}) ?(?:icon|symbol)',t,re.I)]
        for k in('Animals','Sponsors'):
            if re.search(rf'{k} (?:card on side|på sida) II',t): r.append(k.lower()+'2')
        return sorted(r)
    def points(t): return ','.join(f'{k}:{v}' for k,p in(('appeal','appeal|attraktion'),('cons','conservation|naturvård'),('rep','reputation|rykte')) for v in re.findall(rf'(\d+) (?:{p})',t))
    def steps(t): return ' '.join(f'{b}:{a}' for a,b in re.findall(r'(\d+)(?: [a-zåäö]+)*? (?:with|med) (\d+)',t))
    REEF=(('appeal',r'^(\d) (?:appeal|attraktion)\.$'),('money',r'^(\d) (?:money|pengar)\.$'),('rep',r'^(\d) (?:reputation|rykte)\.$'),('cons',r'^(\d) (?:conservation point|naturvårdspoäng)\.$'))
    def abil(t):
        r=[]
        for p in t.split(' // '):
            pre='';m=re.match(r'Reef Dweller(?:, |: )',p)
            if m:
                pre='reef ';x=p[m.end():]
                if m[0].endswith(': '):
                    h=[f'{k}:{v}' for k,q in REEF for v in re.findall(q,x)] or ['card' if re.match(r'(?:take|ta) 1 (?:card|kort)',x) else '??'];r.append(pre+h[0]);continue
                p=x
            m=re.match(r"([A-Z][a-zA-Z-]*(?: [A-Z][a-z]+)*)(?: (\d))?(?: \((\w+)\))?: (.*)",p)
            if not m or m[1] in('Solo','Ensam'): continue
            n,v,o,x=m[1].lower(),m[2],m[3],m[4];a=pre+n+(f'({o.lower()})' if o else '')+(' '+v if v else '')
            if v and not(v=='1' and n in('hunter','sprint') or n in('pilfering',)) and not re.search(r'(?<!\d)'+v+r'(?!\d)',x): a+=' ?'
            if o and o not in x: a+=' ??'
            r.append(a)
        return ', '.join(r)
    N=lambda s:sorted(map(int,re.findall(r'\d+',s)))
    END=r'(?:At the end|I slutet): (.*)'
    for l,x,a in(('en',E,6),('sv',S,2)):
        R=[(f,r[a:]) for f,r in zip(F,x)];an=[q for q in R if q[0][2]=='a'];sp=[q for q in R if q[0][2]=='s'];pr=[q for q in R if q[0][2] in'bk'];fi=[q for q in R if q[0][2]=='f']
        ck(l+f': {len(an)} animals and {len(sp)} sponsors, requirements',[(f[0],need(t[0]),f[6]) for f,t in an+sp if need(t[0])!=sorted(filter(None,f[6].split(',')))])
        ck(l+': points when played',[(f[0],points(re.sub(END,'',t[1])),f[7]) for f,t in an+sp if points(re.sub(END,'',t[1]))!=f[7]])
        ck(l+': abilities',[(f[0],abil(t[2]),f[8]) for f,t in an if abil(t[2])!=f[8]])
        ck(l+': sponsors, numbers in the effect',[(f[0],m,f[8]) for f,t in sp for m in [N(re.sub(r'\((?:Pouch|Perception|Sunbathing|Scuba Dive) \d\)','',t[2]))] if m!=N(f[8].split('/')[0])])
        ck(l+': sponsors, numbers at the end',[(f[0],m,f[8]) for f,t in sp for m in [N(''.join(re.findall(END,t[1])))] if m!=N(f[8].split('/')[1])])
        lv=lambda f,t:' '.join(filter(None,('+'.join(re.findall(r'\d',p)) for p in t.split(' // ')))) if 134<=int(f[0])<=139 else steps(t)
        ck(l+f': {len(pr)} projects, levels and requirement',[(f[0],lv(f,t[1]),f[7]) for f,t in pr if lv(f,t[1])!=f[7]]+[(f[0],need(t[0])) for f,t in pr if f[6] and need(t[0])!=[f[6]]])
        ck(l+f': {len(fi)} final scoring cards',[(f[0],t[1]) for f,t in fi if (' '.join(re.findall(r'\d+',t[1])) if f[0] in('009','017') else steps(t[1]))!=f[7]])
    # --- the replaced cards: the old numbers in "Replaces" are those in the base game file
    B={r[0]:r for r in base};RP=['|'.join(q) for q in rows('facts_ark_replaced.txt')];bad=[]
    got=[r[0] for r in E if r[9].startswith(f'Replaces {r[0]} in the base game')];want=[q.split('|')[0] for q in RP]
    if got!=want or len(want)!=18: bad.append((got,want))
    for q in RP:
        p=q.split('|')
        if len(p)!=6 or p[0] not in B or B[p[0]][1]!=p[1] or p[2:4]!=[p[0],p[1]] or N(p[4])!=N(p[5]): bad.append(p[:4])
    for r in E:
        if r[2]=='f' and r[0] in B and 'which had' in r[9]:
            o=[int(b) for _,b in re.findall(r'(\d+)(?: [a-z]+)*? with (\d+)',B[r[0]][7])]
            if o!=[int(v) for v in re.findall(r'\d+',re.search(r'which had ([^.]*)\.',r[9])[1])]: bad.append((r[0],o))
    ck('18 replaced cards, old numbers as in the base game file',bad)
