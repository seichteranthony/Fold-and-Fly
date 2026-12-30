# the blocks of a program as the driver laid it out: run_ir3.sh now.json 'vsX/fsX$' --ir | python3 -I blocks.py [FRAG|VERT|BVERT|COMPUTE]
import sys,re
W=sys.argv[1] if len(sys.argv)>1 else 'FRAG'; L=[l.rstrip('\n') for l in sys.stdin]; L=[l[12:] if l.startswith('MESA: info: ') else l for l in L]
e=[k for k,l in enumerate(L) if re.match(r'; '+W+r' prog',l)]
if not e: print('none'); sys.exit()
e=e[0]; s=e
while s>0 and not L[s].startswith('@const') and not re.match(r'; (VERT|BVERT|FRAG|COMPUTE) prog',L[s-1]) : s-=1
B=[]; cur={'l':'start','t':[]}; pre=False
for l in L[s:e]:
    l=l.strip()
    if not l or l.startswith((';','@')): continue
    if l.startswith('shps'): pre=True
    m=re.match(r'^(l\d+):',l)
    if m: B.append(cur); cur={'l':m[1],'t':[]}; continue
    if pre:
        if 'shpe' in l: pre=False
        continue
    cur['t'].append(l)
    if re.search(r'\b(br\w*|jump|bany|ball|predt|predf|end)\b',l): B.append(cur); cur={'l':'','t':[]}
B.append(cur); a=0
for b in B:
    if not b['t']: continue
    c=0; tx=sf=sy=ss=0
    for l in b['t']:
        r=re.search(r'\(rpt(\d+)\)',l); n=re.search(r'\(nop(\d+)\)',l); k=(int(r[1]) if r else 0)+1; c+=k+(int(n[1])*(1) if n else 0)
        sy+='(sy)' in l; ss+='(ss)' in l; tx+=bool(re.search(r'\b(sam|isam|ldib|ldc|gather|isaml|ldg|resinfo)',l)); sf+=bool(re.search(r'\bh?(rcp|rsq|sqrt|log2|exp2|sin|cos)\b',l))
    print('%5d %5d  tex %2d sfu %2d sy %2d ss %2d  %-6s %s%s'%(a,c,tx,sf,sy,ss,b['l'],'KILL ' if any('kill' in l for l in b['t']) else '',b['t'][-1][:60] if re.search(r'\b(br|jump|ball|bany|end|pred)',b['t'][-1]) else '')); a+=c
