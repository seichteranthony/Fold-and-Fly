# how far two folders of pictures differ: python3 tools/look_cmp.py A B [OUTDIR]
import sys,os,numpy as np
from PIL import Image
A,B=sys.argv[1:3]
for f in sorted(os.listdir(A)):
    if not f.endswith('.png') or not os.path.exists(B+'/'+f): continue
    a=np.asarray(Image.open(A+'/'+f).convert('RGB')).astype(int); b=np.asarray(Image.open(B+'/'+f).convert('RGB')).astype(int)
    if a.shape!=b.shape: print(f,'sizes differ',a.shape,b.shape); continue
    d=np.abs(a-b).max(axis=2); print(f.ljust(22),'mean %.3f'%np.abs(a-b).mean(),'| px off by more than 8: %.2f%%'%(100*(d>8).mean()),'32: %.2f%%'%(100*(d>32).mean()),'96: %.3f%%'%(100*(d>96).mean()),'| mean color %s'%np.round((b-a).mean(axis=(0,1)),2))
    if len(sys.argv)>3:
        os.makedirs(sys.argv[3],exist_ok=True); Image.fromarray(np.clip(255-d*3,0,255).astype('uint8')).save(sys.argv[3]+'/'+f)
