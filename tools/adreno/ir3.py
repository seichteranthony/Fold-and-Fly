# compiles each pipeline of pipes.json with the open driver for an Adreno 650 and prints what the driver says of each program: python3 ir3.py pipes.json [filter]
import sys, json, os, re, wgpu, tempfile, traceback
D = json.load(open(sys.argv[1])); want = re.compile(sys.argv[2]) if len(sys.argv) > 2 else None; one = '--ir' in sys.argv
ad = wgpu.gpu.request_adapter_sync(power_preference='high-performance'); print('adapter:', ad.info.get('device'), ad.info.get('description'), file=sys.stdout, flush=True)
dev = ad.request_device_sync(required_limits={'max-storage-buffers-per-shader-stage': 16, 'max-bind-groups': 4})
mods = {}
def mod(i):
    if i not in mods: mods[i] = dev.create_shader_module(code=D['mods'][i])
    return mods[i]
def cap(fn): # the driver writes to the process's stderr, so it goes to a file for the time of the call
    f = tempfile.TemporaryFile(); keep = os.dup(2); keep1 = os.dup(1); sys.stdout.flush(); os.dup2(f.fileno(), 2); os.dup2(f.fileno(), 1); err = None
    try: fn()
    except Exception as e: err = str(e)[:1500].replace(chr(10), ' ~ ')
    os.dup2(keep, 2); os.dup2(keep1, 1); os.close(keep); os.close(keep1); f.seek(0); return f.read().decode('utf8', 'replace'), err
snake = lambda s: re.sub(r'([A-Z])', lambda m: '_' + m.group(1).lower(), s)
seen = set()
for P in D['pipes']:
    if P['kind'] == 'compute': nm = P['compute']['entry'] + ''.join('.' + k + '=' + str(v) for k, v in sorted((P['compute'].get('constants') or {}).items())) # (a kernel's own constants: sweepF is sweep with TOUCH 0)
    else: nm = P['vertex']['entry'] + '/' + (P['fragment']['entry'] if P['fragment'] else '-')
    if nm in seen or (want and not want.search(nm)): continue
    seen.add(nm)
    if P['kind'] == 'compute': fn = lambda: dev.create_compute_pipeline(layout='auto', compute={'module': mod(P['compute']['mod']), 'entry_point': P['compute']['entry'], 'constants': {k: float(v) for k, v in (P['compute'].get('constants') or {}).items()}})
    else:
        V, F, S = P['vertex'], P['fragment'], P['depthStencil']
        bufs = [{'array_stride': b['arrayStride'], 'step_mode': b['stepMode'], 'attributes': [{'format': a['format'], 'offset': a['offset'], 'shader_location': a['shaderLocation']} for a in b['attributes']]} for b in (V['buffers'] or [])]
        d = dict(layout='auto', vertex={'module': mod(V['mod']), 'entry_point': V['entry'], 'buffers': bufs}, primitive={'topology': (P['primitive'] or {}).get('topology', 'triangle-list'), 'cull_mode': (P['primitive'] or {}).get('cullMode', 'none')})
        if F: d['fragment'] = {'module': mod(F['mod']), 'entry_point': F['entry'], 'targets': [{'format': t['format'], 'write_mask': t['writeMask'], **({'blend': {k: {'src_factor': v.get('srcFactor', 'one'), 'dst_factor': v.get('dstFactor', 'zero'), 'operation': v.get('operation', 'add')} for k, v in t['blend'].items()}} if t['blend'] else {})} for t in F['targets']]}
        if S: d['depth_stencil'] = {'format': S['format'], 'depth_write_enabled': bool(S.get('depthWriteEnabled')), 'depth_compare': S.get('depthCompare', 'always')}
        fn = lambda: dev.create_render_pipeline(**d)
    txt, err = cap(fn)
    print('==', nm, '| ERROR ' + err if err else ''); print(txt if one else '\n'.join(l for l in txt.splitlines() if re.search(r'inst|SHADER|stat', l))[:3000], flush=True)
