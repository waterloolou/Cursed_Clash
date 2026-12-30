#!/usr/bin/env python3
"""Bakes stage3d/t_*.js (Poly Haven photo-scanned surfaces, CC0) and stage3d/s_*.js (Poly Haven 360-degree skies, CC0).
Usage: bake_surfaces.py POLYHAVEN_DIR OUT_DIR"""
import sys, io, base64, subprocess, os
import numpy as np
from PIL import Image
IN, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
T = {'concrete': 'concrete_wall_006 concrete_wall_008 cracked_concrete concrete_debris', 'concrete-2': 'hangar_concrete_floor garage_floor damaged_concrete_floor', 'concrete-3': 'rubble rough_plaster_brick_02 red_brick_plaster_patch_02 precast_concrete_wall plastered_wall_02 plastered_wall_04 white_stucco_02',
     'metal': 'metal_plate blue_metal_plate corrugated_iron_02 container_side rusty_metal_02', 'ceramic': 'long_white_tiles floor_tiles_08 grey_roof_tiles', 'stone': 'cobblestone_floor_08 granite_tile broken_wall', 'wood': 'dark_wood diagonal_parquet brown_planks_03 chinese_cedar_bark dark_paneled_wood'}
SKY = {'hdris-coast-and-water': 'shanghai_bund small_harbour_sunset', 'hdris-interiors-2': 'subway_entrance wrestling_gym', 'hdris-streets-and-town': 'rooftop_night potsdamer_platz', 'hdris-parks-and-gardens': 'nagoya_wall_path', 'hdris-interiors': 'music_hall_01'}
def co(repo, paths): subprocess.run(['git', '-C', f'{IN}/{repo}', 'checkout', '-q', 'HEAD', '--'] + paths, check=True)
def webp(im, q): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return base64.b64encode(b.getvalue()).decode()
tot = 0
def out(n, *parts):
    global tot; s = f'STAGE_ASSET("{n}",' + ','.join('"' + p + '"' for p in parts) + ');\n'; open(f'{OUT}/{n}.js', 'w').write(s); tot += len(s); print(n, len(s)//1024, 'KB')
for repo, ns in T.items():
    ns = ns.split(); co(repo, [f'{n}/1k/{n}_{m}_1k.jpg' for n in ns for m in ('diff', 'nor_gl', 'arm')])
    for n in ns:
        d, nor, arm = (Image.open(f'{IN}/{repo}/{n}/1k/{n}_{m}_1k.jpg').convert('RGB').resize((1024, 1024)) for m in ('diff', 'nor_gl', 'arm'))
        out('t_' + n, webp(d, 72), webp(nor.resize((512, 512), Image.LANCZOS), 80), webp(arm.resize((512, 512), Image.LANCZOS), 70))
def hdr(p):
    b = open(p, 'rb').read(); i = b.index(b'\n\n') + 2; j = b.index(b'\n', i); a = b[i:j].split(); h, w = int(a[1]), int(a[3]); o = np.zeros((h, w, 4), np.uint8); k = j + 1
    for y in range(h):
        k += 4
        for c in range(4):
            x = 0
            while x < w:
                n = b[k]; k += 1
                if n > 128: o[y, x:x+n-128, c] = b[k]; k += 1; x += n - 128
                else: o[y, x:x+n, c] = np.frombuffer(b, np.uint8, n, k); k += n; x += n
    return o[..., :3].astype(np.float32)*np.exp2(o[..., 3:].astype(np.float32) - 136)
for repo, ns in SKY.items():
    ns = ns.split(); co(repo, [f'{n}/{n}_2k.hdr' for n in ns])
    for n in ns:
        L = hdr(f'{IN}/{repo}/{n}/{n}_2k.hdr'); L = L/np.median(L.mean(2))*0.18          # same exposure for every sky
        # picture: display curve, inverted in the shader. light: 256x128 RGBE for reflections and fill
        pic = Image.fromarray((np.clip((L/(1 + L))**(1/2.2), 0, 1)*255).astype(np.uint8)); s = L.reshape(128, 16*1, 256, 8, 3)[:, :, :, :, :].mean((1, 3)) if False else L.reshape(128, 8, 256, 8, 3).mean((1, 3))
        s = np.minimum(s, 60); m = np.maximum(s.max(2), 1e-9); e = np.ceil(np.log2(m)); rgbe = np.dstack([np.clip(s/np.exp2(e)[..., None]*255, 0, 255), e + 128]).astype(np.uint8)
        out('s_' + n, webp(pic, 84), base64.b64encode(rgbe.tobytes()).decode())
print('total %.1f MB' % (tot/1048576))
