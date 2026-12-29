#!/usr/bin/env python3
"""Bakes people3d.js: the MakeHuman base body (CC0) + body/face shapes + a 27-bone skeleton, and KayKit combat clips (CC0)
retargeted to that skeleton. Usage: bake_people.py MAKEHUMAN_DATA_DIR KAYKIT_GLB OUT.js"""
import sys, json, struct, base64, zlib, os
import numpy as np
MH, GLB, OUT = sys.argv[1:4]
# ── base mesh ──
V, faces, cur = [], [], None
for l in open(f'{MH}/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): cur = l.split()[1]
    elif l.startswith('f ') and (cur == 'body' or 'eyelashes' in cur):
        faces.append(([int(p.split('/')[0]) - 1 for p in l.split()[1:]], 0 if cur == 'body' else 1))
V = np.array(V)
used = np.array(sorted({i for f, _ in faces for i in f})); remap = {int(o): n for n, o in enumerate(used)}
quads = np.array([[remap[i] for i in (f if len(f) == 4 else f + f[2:3])] for f, k in faces if k == 0], np.uint16)
lash = np.array([[remap[i] for i in (f if len(f) == 4 else f + f[2:3])] for f, k in faces if k == 1], np.uint16)
# ── reduced skeleton ──
BONES = ['hips', 'spine', 'chest', 'neck', 'head'] + [b + s for s in 'LR' for b in ('clav', 'uarm', 'farm', 'hand', 'fingA', 'fingB', 'thumb', 'uleg', 'lleg', 'foot', 'toe')]
PARENT = {'hips': None, 'spine': 'hips', 'chest': 'spine', 'neck': 'chest', 'head': 'neck'}
for s in 'LR': PARENT.update({'clav'+s: 'chest', 'uarm'+s: 'clav'+s, 'farm'+s: 'uarm'+s, 'hand'+s: 'farm'+s, 'fingA'+s: 'hand'+s, 'fingB'+s: 'fingA'+s, 'thumb'+s: 'hand'+s,
                             'uleg'+s: 'hips', 'lleg'+s: 'uleg'+s, 'foot'+s: 'lleg'+s, 'toe'+s: 'foot'+s})
sk = json.load(open(f'{MH}/rigs/default.mhskel'))
def red(b):
    while b:
        n, _, s = b.partition('.')
        m = {'root': 'hips', 'pelvis': 'hips', 'spine05': 'hips', 'spine04': 'spine', 'spine03': 'spine', 'spine02': 'chest', 'spine01': 'chest', 'neck01': 'neck', 'neck02': 'neck', 'neck03': 'neck', 'head': 'head'}.get(n)
        if m: return m
        m = {'clavicle': 'clav', 'shoulder01': 'clav', 'upperarm01': 'uarm', 'upperarm02': 'uarm', 'lowerarm01': 'farm', 'lowerarm02': 'farm', 'wrist': 'hand', 'upperleg01': 'uleg', 'upperleg02': 'uleg', 'lowerleg01': 'lleg', 'lowerleg02': 'lleg', 'foot': 'foot'}.get(n)
        if m: return m + s
        if n.startswith('finger1'): return 'thumb' + s
        if n.startswith('finger'): return ('fingA' if n.endswith('-1') else 'fingB') + s
        if n.startswith('toe'): return 'toe' + s
        b = sk['bones'][b]['parent']
W = np.zeros((len(V), len(BONES)))
for b, ws in json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights'].items():
    k = BONES.index(red(b))
    for i, w in ws: W[i, k] += w
# eyelashes follow the head
for f, k in faces:
    if k == 1:
        for i in f: W[i] = 0; W[i, 4] = 1
Wu = W[used]; bi = np.argsort(-Wu, 1)[:, :4]; bw = np.take_along_axis(Wu, bi, 1); bw /= np.maximum(bw.sum(1, keepdims=True), 1e-9)
bwq = np.round(bw*255).astype(int); bwq[:, 0] += 255 - bwq.sum(1)
# joint → the vertices whose mean gives its position (so joints follow every body shape)
J = {'hips': 'root____head', 'spine': 'spine04____head', 'chest': 'spine02____head', 'neck': 'neck01____head', 'head': 'head____head', 'headTop': 'head____tail'}
for s in 'LR':
    J.update({'clav'+s: f'clavicle.{s}____head', 'uarm'+s: f'upperarm01.{s}____head', 'farm'+s: f'lowerarm01.{s}____head', 'hand'+s: f'wrist.{s}____head', 'fingA'+s: f'finger3-1.{s}____head', 'fingB'+s: f'finger3-2.{s}____head',
              'fingT'+s: f'finger3-3.{s}____tail', 'thumb'+s: f'finger1-1.{s}____head', 'uleg'+s: f'upperleg01.{s}____head', 'lleg'+s: f'lowerleg01.{s}____head', 'foot'+s: f'foot.{s}____head', 'toe'+s: f'toe3-1.{s}____head', 'toeT'+s: f'toe3-3.{s}____tail', 'eye'+s: f'eye.{s}____head', 'eyeF'+s: f'eye.{s}____tail'})
JN = list(J); JV = [sk['joints'][J[n]] for n in JN]
joints = lambda P: np.array([P[v].mean(0) for v in JV])
# ── body and face shapes ──
T = f'{MH}/targets/'
def tgt(p):
    D = np.zeros_like(V)
    for l in open(T + p + '.target'):
        if l[0] == '#' or not l.strip(): continue
        a = l.split(); D[int(a[0])] = [float(x) for x in a[1:4]]
    return D
def lr(p): return tgt(p) + tgt(p.replace('/l-', '/r-'))
m, f = 'macrodetails/universal-male-young-', 'macrodetails/universal-female-young-'
base = V
SH = {}
for g in ('male', 'female'):
    for r in ('caucasian', 'asian', 'african'): SH[f'{g[0]}_{r[:2]}'] = tgt(f'macrodetails/{r}-{g}-young')
SH['m_old'] = tgt('macrodetails/caucasian-male-old') - SH['m_ca'] + tgt('macrodetails/universal-male-old-averagemuscle-averageweight') - tgt(m+'averagemuscle-averageweight')
for g, p in (('m', m), ('f', f)):
    a = tgt(p+'averagemuscle-averageweight'); SH[g+'_avg'] = a
    SH[g+'_mus'] = tgt(p+'maxmuscle-averageweight') - a; SH[g+'_thin'] = tgt(p+'averagemuscle-minweight') - a; SH[g+'_big'] = tgt(p+'maxmuscle-maxweight') - a
    G = {'m': 'male', 'f': 'female'}[g]
    SH[g+'_ideal'] = tgt(f'macrodetails/proportions/{G}-young-averagemuscle-averageweight-idealproportions')
    SH[g+'_tall'] = 0.4*tgt(f'macrodetails/height/{G}-young-averagemuscle-averageweight-maxheight')
SH['f_bust'] = tgt('breast/female-young-averagemuscle-averageweight-averagecup-averagefirmness') if os.path.exists(T+'breast/female-young-averagemuscle-averageweight-averagecup-averagefirmness.target') else np.zeros_like(V)
for n, p in dict(square='head/head-square', oval='head/head-oval', tri='head/head-invertedtriangular', round='head/head-round', diamond='head/head-diamond', jawW='chin/chin-width-incr', jawN='chin/chin-width-decr', chinP='chin/chin-prominent-incr',
        chinH='chin/chin-height-incr', jawB='chin/chin-bones-incr', cleft='chin/chin-cleft-incr', hump='nose/nose-hump-incr', noseW='nose/nose-scale-horiz-incr', noseN='nose/nose-scale-horiz-decr', noseUp='nose/nose-point-up', noseD='nose/nose-scale-depth-incr', noseL='nose/nose-scale-vert-incr',
        mouthW='mouth/mouth-scale-horiz-incr', lipLo='mouth/mouth-lowerlip-volume-incr', lipUp='mouth/mouth-upperlip-volume-incr', smile='mouth/mouth-angles-up', frown='mouth/mouth-angles-down', browUp='eyebrows/eyebrows-angle-up', browDn='eyebrows/eyebrows-trans-down', neckW='neck/neck-scale-horiz-incr', vshape='torso/torso-vshape-incr', foreH='forehead/forehead-scale-vert-incr').items(): SH[n] = tgt(p)
for n, p in dict(cheekB='cheek/l-cheek-bones-incr', cheekIn='cheek/l-cheek-volume-decr', eyeBig='eyes/l-eye-scale-incr', eyeNar='eyes/l-eye-height2-decr', eyeUp='eyes/l-eye-corner2-up', eyeDn='eyes/l-eye-corner2-down', earPt='ears/l-ear-shape-pointed', earBig='ears/l-ear-scale-incr').items(): SH[n] = lr(p)
E = 'expression/units/caucasian/'
SH['angry'] = tgt(E+'eyebrows-left-down') + tgt(E+'eyebrows-right-down') + 0.6*tgt(E+'nose-compression') + 0.5*tgt(E+'mouth-compression')
SH['shout'] = tgt(E+'mouth-open') + 0.5*tgt(E+'mouth-elevation')
SH['grin'] = tgt(E+'mouth-corner-puller')
SH['blink'] = tgt(E+'eye-left-closure') + tgt(E+'eye-right-closure')
# painted regions as weights: lips and brow ridge
def norm(D): n = np.linalg.norm(D, axis=1); return n/n.max()
lips = np.clip(np.maximum(norm(SH['lipLo']), norm(SH['lipUp']))*1.6, 0, 1)[used]
blob, idx = bytearray(), {}
def put(name, a):
    a = np.ascontiguousarray(a)
    while len(blob) % 4: blob.append(0)
    idx[name] = [len(blob), int(a.size), {'uint16': 'U16', 'int16': 'I16', 'uint8': 'U8'}[a.dtype.name]]; blob.extend(a.tobytes())
PS, DS = 3000, 6000
put('pos', np.round(base[used]*PS).astype(np.int16)); put('quads', quads); put('lash', lash); put('bi', bi.astype(np.uint8)); put('bw', bwq.astype(np.uint8)); put('lips', np.round(lips*255).astype(np.uint8))
jb = joints(base); put('joints', np.round(jb*PS).astype(np.int16))
for n, D in SH.items():
    d = np.round(D[used]*DS); nz = np.where(np.abs(d).max(1) >= 2)[0]; assert np.abs(d).max(initial=0) < 32767, n
    put('t_'+n+'_i', nz.astype(np.uint16)); put('t_'+n+'_d', d[nz].astype(np.int16)); put('t_'+n+'_j', np.round(joints(D)*DS).astype(np.int16))
# ── clips ──
b = open(GLB, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); bb = b[28+n:]
def acc(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    dt = {5126: np.float32, 5123: np.uint16, 5122: np.int16, 5121: np.uint8, 5120: np.int8}[a['componentType']]; o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    r = np.frombuffer(bb, dt, a['count']*c, o).reshape(-1, c).astype(float); return r/32767 if a.get('normalized') and dt == np.int16 else r
N = j['nodes']; name = {x['name']: i for i, x in enumerate(N)}; par = {c: i for i, x in enumerate(N) for c in x.get('children', [])}
def qm(a, b): x1,y1,z1,w1 = np.moveaxis(a,-1,0); x2,y2,z2,w2 = np.moveaxis(b,-1,0); return np.stack([w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2, w1*z2+x1*y2-y1*x2+z1*w2, w1*w2-x1*x2-y1*y2-z1*z2], -1)
def qr(q, v): t = 2*np.cross(q[..., :3], v); return v + q[..., 3:]*t + np.cross(q[..., :3], t)
def samp(times, vals, t, rot):
    i = np.clip(np.searchsorted(times, t, 'right') - 1, 0, len(times)-1); k = np.minimum(i+1, len(times)-1); d = times[k]-times[i]; u = np.where(d > 0, (t-times[i])/np.where(d > 0, d, 1), 0)[:, None]
    a, c = vals[i], vals[k]
    if rot: c = np.where((a*c).sum(1, keepdims=True) < 0, -c, c)
    r = a + (c-a)*u; return r/np.linalg.norm(r, axis=1, keepdims=True) if rot else r
def evalc(an, t):
    ch = {(c['target']['node'], c['target']['path']): an['samplers'][c['sampler']] for c in an['channels']}; G = {}
    def glob(i):
        if i in G: return G[i]
        nd = N[i]; L = {}
        for p, d in (('rotation', [0,0,0,1]), ('translation', [0,0,0])):
            s = ch.get((i, p)); L[p] = samp(acc(s['input'])[:, 0], acc(s['output']), t, p == 'rotation') if s else np.tile(np.array(nd.get(p, d), float), (len(t), 1))
        if i in par: q, x = glob(par[i]); G[i] = (qm(q, L['rotation']), x + qr(q, L['translation']))
        else: G[i] = (L['rotation'], L['translation'])
        return G[i]
    return glob
A = {a['name']: a for a in j['animations']}
SRC = {'hips': 'hips', 'spine': 'spine', 'chest': 'chest', 'head': 'head'}
for s, k in (('L', 'l'), ('R', 'r')): SRC.update({'uarm'+s: 'upperarm.'+k, 'farm'+s: 'lowerarm.'+k, 'hand'+s: 'hand.'+k, 'uleg'+s: 'upperleg.'+k, 'lleg'+s: 'lowerleg.'+k, 'foot'+s: 'foot.'+k, 'toe'+s: 'toes.'+k})
SB = list(SRC); rest = evalc(A['T-Pose'], np.array([0.])); RQ = {k: rest(name[v])[0][0] for k, v in SRC.items()}; RP = {k: rest(name[v])[1][0] for k, v in SRC.items()}
CL = '1H_Melee_Attack_Chop 1H_Melee_Attack_Slice_Diagonal 1H_Melee_Attack_Slice_Horizontal 1H_Melee_Attack_Stab 1H_Ranged_Shoot 2H_Melee_Attack_Chop 2H_Melee_Attack_Slice 2H_Melee_Attack_Spin 2H_Melee_Idle 2H_Ranged_Aiming Blocking Block_Hit Cheer Death_A Dodge_Forward Dodge_Backward Hit_A Hit_B Idle Interact Jump_Idle Jump_Land Jump_Start Lie_Idle Lie_StandUp Running_A Running_B Spellcast_Long Spellcast_Raise Spellcast_Shoot Spellcasting Throw Unarmed_Idle Unarmed_Melee_Attack_Kick Unarmed_Melee_Attack_Punch_A Unarmed_Melee_Attack_Punch_B Use_Item Walking_A Walking_C'.split()
clips = {}
conj = np.array([-1, -1, -1, 1.])
for c in CL:
    an = A[c]; dur = max(j['accessors'][s['input']]['max'][0] for s in an['samplers']); n = max(2, int(round(dur*24)) + 1); t = np.linspace(0, dur, n); g = evalc(an, t); out = np.zeros((n, len(SB), 4))
    for k, bn in enumerate(SB): out[:, k] = qm(g(name[SRC[bn]])[0], np.tile(RQ[bn]*conj, (n, 1)))   # world rotation relative to the T-pose
    hp = (g(name['hips'])[1] - RP['hips'])/RP['hips'][1]
    put('c_'+c, np.round(out*32767).astype(np.int16)); put('h_'+c, np.round(hp*8000).astype(np.int16)); clips[c] = [n, round(dur, 3)]
dirs = {}
for s in 'LR':
    for a, b2 in (('uarm', 'farm'), ('farm', 'hand'), ('uleg', 'lleg'), ('lleg', 'foot'), ('foot', 'toe')): d = RP[b2+s]-RP[a+s]; dirs[a+s] = [round(float(x), 4) for x in d/np.linalg.norm(d)]
meta = dict(bones=BONES, parent=[BONES.index(PARENT[b]) if PARENT[b] else -1 for b in BONES], joints=JN, ps=PS, ds=DS, shapes=list(SH), clipBones=SB, clips=clips, tdir=dirs, idx=idx)
z = zlib.compress(bytes(blob), 9)
open(OUT, 'w').write('// Generated by tools/bake_people.py. Body, shapes and skeleton: MakeHuman (CC0). Animations: KayKit Adventurers by Kay Lousberg (CC0).\nconst PEOPLE_DATA = ' + json.dumps(meta, separators=(',', ':')) + ';\nPEOPLE_DATA.z = "' + base64.b64encode(z).decode() + '";\n')
print(len(used), 'verts', len(quads), 'quads', 'raw', len(blob)//1024, 'KB  js', os.path.getsize(OUT)//1024, 'KB'); print(dirs); print({n: np.round(jb[JN.index(n)], 2).tolist() for n in ('hips', 'head', 'headTop', 'handL', 'footL', 'toeL', 'eyeL', 'eyeFL')}, base[used].min(0), base[used].max(0))
