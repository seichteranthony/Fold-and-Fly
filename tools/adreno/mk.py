# a page's programs (dump.js) with the shader files of this tree in their place, so a change counts with no build: python3 mk.py PIPES.json OUT.json [day] [new=NEWPIPE~LIKEPIPE ...]. day: by the ways that a flight by day takes
import json,sys,re,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')+'/'; D=json.load(open(sys.argv[1])); rd=lambda f: open(R+f,encoding='utf-8').read()
old=D['mods'][2]; bs=old.index('// The brush (spec 5.1'); i=old.rindex('const SCATTER',0,bs); head=old[i:bs]
names=['render/brush.wgsl','render/glow.wgsl','render/burst.wgsl','render/land.wgsl','render/rocks.wgsl','render/yard.wgsl','forestlab/paint.wgsl','render/small.wgsl']
draw=rd('render/draw.wgsl'); D['mods'][2]=draw+'\n'+head+''.join(rd(n) for n in names); D['mods'][1]=draw
for a in sys.argv[3:]:
    if a.startswith('new='):
        n,l=a[4:].split('~'); lv,lf=l.split('/'); nv,nf=n.split('/')
        for P in list(D['pipes']):
            if P['kind']=='render' and P['vertex']['entry']==lv and P['fragment'] and P['fragment']['entry']==lf:
                Q=json.loads(json.dumps(P)); Q['vertex']['entry']=nv; Q['fragment']['entry']=nf; D['pipes'].append(Q); break
if 'day' in sys.argv:
    subs=[(r"if \(cam\.fire\.w <= 0\.0 \|\| PX\.w <= 0\.0\) \{ return n; \}","if (true) { return n; }"),(r"if \(flm\.at\.w < 0\.5\) \{ return 1\.0; \}","if (true) { return 1.0; }"),(r"if \(lnd\.kk\.z > 0\.5\) \{","if (true) {"),(r"if \(cam\.fire\.w <= 0\.0\) \{ return was; \}","if (true) { return was; }"),(r"let fire = cam\.fire\.w > 0\.0;","let fire = false;"),(r"if \(i\.v != 0u\) \{ return vec4<f32>\(tone\(plume","if (false) { return vec4<f32>(tone(plume")]
    for i in (1,2):
        for a,b in subs: D['mods'][i]=re.sub(a,b,D['mods'][i])
json.dump(D,open(sys.argv[2],'w'))
