# the work of a picture draw by draw, in millions of the GPU's instructions, by the ways that its pixels take: python3 -I tools/adreno/cost.py COUNTS.json STATS.json [LEAST]
import json,sys
C=json.load(open(sys.argv[1])); S=json.load(open(sys.argv[2])); LEAST=float(sys.argv[3]) if len(sys.argv)>3 else 2
UNIQ={'vsLg':5.8,'vsDn':5.8,'vsDp':4.6,'vsDh':5.0,'vsLa':4.6,'vsLh':5.0,'vsHu':4.6,'vsVl':4.6,'vsDw':4.6,'vsYd':1.6,'vsYh':1.6}
# a pixel's mean: (share that ends early, its cost, the others' cost)
WAY={'fsLn':(.45,99,385),'fsKi':(.25,60,190),'fsKs':(.25,60,300),'fsKx':(.3,70,270),'fsKf':(.3,70,214),'fsYs':(.3,60,300),'fsR':(.72,165,560),'fsHat':(.75,100,330),'fsLs':(0,0,80),'fsPB':(0,0,12),'fsPut':(0,0,100),'fsPt':(0,0,300),'fsDt':(0,0,97),'fsU':(.2,110,520),'fsWv':(0,0,210),'fsSt':(.35,95,400),'fsLm':(0,0,520),'fsRk':(0,0,470),'fsRc':(.72,165,560),'fsDh':(0,0,18),'fsLh':(0,0,82),'fsRw':(.6,130,215),'fsLa':(0,0,88)}
LOOP={'vsYs':0,'vsLn':0,'vsRk':0,'vsRo':0}
for w in C:
    A={}
    for o in w['list']:
        n=o['p']; v,f=n.split('/'); s=S.get(n) or next((S[k] for k in S if k.split('/')[0]==v),None)
        if not s: s={'BVERT':{'instr':100},'VERT':{'instr':150},'FRAG':{'instr':100}}; print('no counts for',n)
        fs=(S.get(n) or next((S[k] for k in S if k.split('/')[1]==f),s)).get('FRAG',{'instr':0})['instr']
        if f in WAY: a=WAY[f]; fs=a[0]*a[1]+(1-a[0])*a[2]
        vs=(o['verts']*o['inst'] if o['verts']>=0 else o['frag']/12*4)/UNIQ.get(v,1.0)
        if o['idx'] and v in ('vsPw',): pass
        cv=vs*(s.get('BVERT',{'instr':0})['instr']+s['VERT']['instr'])/1e6; cf=o['frag']*fs/1e6
        k=(o['pass'],n); a=A.setdefault(k,[0,0,0,0]); a[0]+=vs; a[1]+=cv; a[2]+=o['frag']; a[3]+=cf
    tot={}; print('station',w['s'],w['up'],'m up')
    for (p,n),a in sorted(A.items(),key=lambda x:-(x[1][1]+x[1][3])):
        tot[p]=tot.get(p,0)+a[1]+a[3]
        if a[1]+a[3]>LEAST: print('  %d %-12s verts %7d: %6.1f M | frags %8d: %6.1f M | %6.1f M'%(p,n,a[0],a[1],a[2],a[3],a[1]+a[3]))
    s=sum(tot.values()); print('  by pass:',{p:round(t) for p,t in sorted(tot.items())},'all',round(s),'M =', round(s*1e6/512/587e3,2),'ms at 587 MHz,',round(s*1e6/512/400e3,2),'at 400')
