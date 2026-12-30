# the driver's counts of each program as a table: run_ir3.sh pipes.json FILTER --ir | python3 -I table.py [out.json]
import sys, re, json
cur=None; T={}; rows=[]; st=None
for l in sys.stdin:
    l=l.rstrip('\n'); l=l[12:] if l.startswith('MESA: info: ') else l
    if l.startswith('== '): cur=l[3:].split('|')[0].strip(); T[cur]={}; 
    if 'ERROR' in l and l.startswith('== '): print(l[:1200])
    m=re.match(r'; (VERT|BVERT|FRAG|COMPUTE) prog [\d/]+: (.*)',l)
    if m and cur:
        d=T[cur].setdefault(m[1],{})
        for a,b in re.findall(r'(\d+) ([\w\-\(\)]+)',m[2]): d[b]=int(a)
def w(d): return '%4d ins %4d nop | alu %4d mad %4d sfu %3d mov %3d | tex %2d mem %2d | regs h%d f%d waves %d%s | stall ss %d sy %d loops %d'%(d['instr'],d['nops'],d['cat2'],d['cat3'],d['cat4'],d['cat1'],d['cat5'],d['cat6'],d['half'],d['full'],d['max_waves'],' x2' if d['double_threadsize'] else '   ',d['sstall'],d['systall'],d['loops'])
for k,v in T.items():
    for s in ('BVERT','VERT','FRAG','COMPUTE'):
        if s in v: print(k.ljust(14),s.ljust(6),w(v[s]))
if len(sys.argv)>1: json.dump(T,open(sys.argv[1],'w'))
