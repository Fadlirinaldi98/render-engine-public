"""Contoh 3 - Jungle Beat / WildBrain style: 'Tiny Turtle and the Mango'
Tiny Animal Friends (Made for Kids), 1920x1080, 30fps, ~73 seconds.
NO narration: pure visual storytelling with original 3D animals built in
Blender - Pipi the baby turtle and Kiki the little bird. Light physical
comedy, bright colors, music/SFX follow the action (see music.json).
Story and characters are 100% original.
"""
import json
import math
import os
import random
import sys

argv = sys.argv[sys.argv.index('--') + 1:]
PROJECT = os.path.abspath(argv[0])
sys.path.insert(0, os.path.join(os.path.dirname(PROJECT), 'common'))

import bpy  # noqa: E402
import charlib as C  # noqa: E402

W, H, FPS = 1920, 1080, 30
SKY = (0.45, 0.78, 0.98)
GRASS = (0.38, 0.78, 0.38)


def world(sky=SKY, sun_e=3.4, sun_color=(1.0, 0.97, 0.90)):
    sc = bpy.context.scene
    C.setup_world(sc, sky, 1.0)
    C.sun((6, 9, 13), sun_e, color=sun_color)
    C.area((-7, 10, 7), (0, 0, 1), 650, 8.0)
    C.area((7, 6, 4), (0, 0, 1), 260, 6.0, (0.9, 0.95, 1.0))
    return sc


def meadow(sc, flowers=True):
    C.box('Ground', (0, 0, -0.06), (60, 40, 0.12), C.mat('Grass', GRASS, 0.95))
    if flowers:
        rnd = random.Random(5)
        cols = [(0.98, 0.45, 0.55), (1.0, 0.85, 0.30), (0.98, 0.98, 0.98), (0.75, 0.55, 0.95)]
        for i in range(26):
            x, y = rnd.uniform(-9, 9), rnd.uniform(-4, 5)
            if abs(x) < 2.5 and abs(y) < 2.5:
                continue
            C.ico('Flower%d' % i, (x, y, 0.10), 0.09,
                  C.mat('Fl%d' % i, cols[i % 4], 0.6), subdiv=1)
            C.cyl('Stem%d' % i, (x, y, 0.04), 0.015, 0.10, C.mat('StemM', (0.25, 0.6, 0.3), 0.8))


def build_tree(x=3.4, y=-0.6):
    """Mango tree; returns (tree_group, mango_pivot). Mango hangs at ~(x-0.9, y+0.4, 2.6)."""
    g = C.mk_empty('Tree', None, (x, y, 0))
    bark = C.mat('Bark', (0.45, 0.30, 0.18), 0.95)
    C.cyl('Trunk', (0, 0, 1.5), 0.34, 3.0, bark, parent=g, rot=(0.05, 0, 0.06))
    C.cyl('Branch1', (-0.8, 0.2, 3.1), 0.13, 1.9, bark, parent=g, rot=(0.3, 0, 1.15))
    C.cyl('Branch2', (0.7, -0.2, 3.2), 0.11, 1.6, bark, parent=g, rot=(-0.2, 0, -1.2))
    leaf_m = C.mat('Leaf', (0.22, 0.62, 0.28), 0.85)
    leaf_m2 = C.mat('Leaf2', (0.30, 0.70, 0.32), 0.85)
    for i, (lx, ly, lz, s) in enumerate(((-1.2, 0.3, 3.9, 1.25), (0.9, -0.3, 4.0, 1.1),
                                         (0, 0, 4.5, 1.35), (-0.4, -0.8, 3.6, 0.9))):
        C.sphere('Canopy%d' % i, (lx, ly, lz), (s, s * 0.85, s * 0.7),
                 leaf_m if i % 2 == 0 else leaf_m2, parent=g)
    pivot = C.mk_empty('MangoPivot', g, (-1.55, 0.45, 3.55))
    C.cyl('Stem', (0, 0, -0.14), 0.03, 0.30, C.mat('StemB', (0.35, 0.25, 0.12), 0.9), parent=pivot)
    mango = C.sphere('Mango', (0, 0, -0.48), (0.30, 0.28, 0.34),
                     C.mat('MangoM', (1.0, 0.55, 0.12), 0.45), parent=pivot)
    C.sphere('MangoLeaf', (0.10, 0, -0.22), (0.16, 0.05, 0.08),
             leaf_m, parent=pivot, rot=(0, 0, 0.5))
    return g, pivot, mango


def build_turtle():
    """Pipi: chubby baby turtle, faces +Y. Returns dict of animatable parts."""
    P = {}
    root = C.mk_empty('Pipi', None, (0, 0, 0))
    P['root'] = root
    shell_m = C.mat('Shell', (0.20, 0.52, 0.28), 0.7)
    shell_top = C.mat('ShellTop', (0.42, 0.72, 0.35), 0.65)
    skin_m = C.mat('TSkin', (0.55, 0.85, 0.48), 0.55)
    belly_m = C.mat('Belly', (0.96, 0.90, 0.68), 0.7)
    P['shell'] = C.sphere('Shell', (0, -0.05, 0.62), (0.88, 0.78, 0.58), shell_m, parent=root)
    C.sphere('ShellTop', (0, -0.05, 0.78), (0.68, 0.58, 0.42), shell_top, parent=root)
    C.sphere('Belly', (0, 0.10, 0.45), (0.68, 0.58, 0.40), belly_m, parent=root)
    P['legs'] = []
    for i, (lx, ly) in enumerate(((-0.52, 0.38), (0.52, 0.38), (-0.55, -0.42), (0.55, -0.42))):
        leg = C.mk_empty('Leg%d' % i, root, (lx, ly, 0.34))
        C.cyl('LegM%d' % i, (0, 0, -0.15), 0.14, 0.32, skin_m, parent=leg)
        C.sphere('Foot%d' % i, (0, 0.05, -0.32), (0.16, 0.19, 0.09), skin_m, parent=leg)
        P['legs'].append(leg)
    C.cone('Tail', (0, -0.82, 0.45), 0.10, 0.01, 0.30, skin_m, parent=root, rot=(-math.radians(100), 0, 0))
    neck = C.mk_empty('Neck', root, (0, 0.62, 0.66))
    P['neck'] = neck
    C.cyl('NeckM', (0, 0.08, 0.05), 0.17, 0.34, skin_m, parent=neck, rot=(math.radians(65), 0, 0))
    head = C.mk_empty('THead', neck, (0, 0.22, 0.22))
    P['head'] = head
    C.sphere('THeadM', (0, 0, 0), (0.36, 0.34, 0.31), skin_m, parent=head)
    white = C.mat('EWhite', (0.99, 0.99, 0.99), 0.25)
    dark = C.mat('EPupil', (0.05, 0.05, 0.05), 0.3)
    P['eyes'] = []
    P['pupils'] = []
    for sx in (-1, 1):
        e = C.sphere('TEye%d' % sx, (0.15 * sx, 0.27, 0.10), (0.105, 0.06, 0.125), white, parent=head)
        p = C.sphere('TPupil%d' % sx, (0.15 * sx, 0.315, 0.10), (0.055, 0.035, 0.07), dark, parent=head)
        C.sphere('TCheek%d' % sx, (0.24 * sx, 0.22, -0.08), (0.09, 0.05, 0.07),
                 C.mat('TCheekM', (0.98, 0.62, 0.55), 0.6), parent=head)
        P['eyes'].append(e)
        P['pupils'].append(p)
    P['mouth'] = C.box('TMouth', (0, 0.325, -0.10), (0.15, 0.025, 0.035),
                       C.mat('TMouthM', (0.45, 0.15, 0.12), 0.5), parent=head)
    return P


def build_bird():
    """Kiki: small round blue bird. Returns dict of parts."""
    P = {}
    root = C.mk_empty('Kiki', None, (0, 0, 0))
    P['root'] = root
    body_m = C.mat('BirdBody', (0.30, 0.62, 0.96), 0.55)
    belly_m = C.mat('BirdBelly', (0.92, 0.96, 1.0), 0.6)
    C.sphere('BBody', (0, 0, 0), (0.34, 0.30, 0.32), body_m, parent=root)
    C.sphere('BBelly', (0, 0.10, -0.08), (0.24, 0.18, 0.22), belly_m, parent=root)
    head = C.mk_empty('BHead', root, (0, 0.10, 0.30))
    P['head'] = head
    C.sphere('BHeadM', (0, 0, 0), (0.24, 0.22, 0.21), body_m, parent=head)
    C.cone('Beak', (0, 0.26, -0.02), 0.07, 0.01, 0.22, C.mat('Beak', (1.0, 0.62, 0.10), 0.5),
           parent=head, rot=(math.radians(90), 0, 0))
    white = C.mat('EWhite', (0.99, 0.99, 0.99), 0.25)
    dark = C.mat('EPupil', (0.05, 0.05, 0.05), 0.3)
    for sx in (-1, 1):
        C.sphere('BEye%d' % sx, (0.10 * sx, 0.17, 0.06), (0.06, 0.035, 0.07), white, parent=head)
        C.sphere('BPupil%d' % sx, (0.10 * sx, 0.20, 0.06), (0.032, 0.02, 0.04), dark, parent=head)
    C.cone('Crest', (0, -0.02, 0.22), 0.05, 0.01, 0.20, C.mat('Crest', (0.95, 0.45, 0.35), 0.55),
           parent=head, rot=(-0.3, 0, 0))
    P['wings'] = []
    for sx in (-1, 1):
        w = C.mk_empty('Wing%d' % sx, root, (0.30 * sx, 0, 0.08))
        C.box('WingM%d' % sx, (0.22 * sx, 0, -0.02), (0.46, 0.26, 0.05),
              C.mat('WingM', (0.22, 0.50, 0.88), 0.6), parent=w)
        P['wings'].append(w)
    C.box('BTail', (0, -0.32, 0.02), (0.20, 0.22, 0.04), C.mat('WingM', (0.22, 0.50, 0.88), 0.6),
          parent=root, rot=(0.5, 0, 0))
    for sx in (-1, 1):
        C.cyl('BLeg%d' % sx, (0.10 * sx, 0, -0.36), 0.025, 0.16, C.mat('Beak', (1.0, 0.62, 0.10), 0.5), parent=root)
    return P


def walk_cycle(P, F, x0, x1, z=0.0):
    """Turtle walks x0->x1 with leg swings and body bob."""
    root = P['root']
    C.key(root, 1, loc=(x0, 0, z))
    C.key(root, F, loc=(x1, 0, z))
    steps = max(2, F // 7)
    for i in range(steps + 1):
        f = 1 + i * 7
        if f > F:
            break
        for j, leg in enumerate(P['legs']):
            phase = 0.5 if (i + j + (1 if j in (1, 2) else 0)) % 2 == 0 else -0.5
            C.key(leg, f, rot=(phase, 0, 0))
        C.key(P['shell'], f, loc=(0, -0.05, 0.62 + (0.03 if i % 2 == 0 else 0.0)))
    C.key(P['head'], 1, rot=(0, 0, 0))
    C.key(P['head'], F, rot=(0, 0, 0))


def stars(parent, center, F, f0_frac=0.45, r=0.55):
    """Circling dizzy stars around a point."""
    m = C.mat('StarM', (1.0, 0.85, 0.25), 0.35)
    grp = C.mk_empty('Stars', parent, center)
    stars = []
    for i in range(3):
        a = i * 2.1
        s = C.ico('Star%d' % i, (math.cos(a) * r, 0, math.sin(a) * r), 0.09, m, parent=grp, subdiv=1)
        stars.append(s)
    for k, f in enumerate((1, F // 2, F)):
        C.key(grp, f, rot=(0, k * 2.4, 0))
    for s in stars:
        C.key(s, 1, scale=(0.01, 0.01, 0.01))
        C.key(s, int(F * f0_frac), scale=(0.01, 0.01, 0.01))
        C.key(s, int(F * f0_frac) + 5, scale=(1, 1, 1))
        C.key(s, F, scale=(1, 1, 1))
    return grp


def cam(loc, target, lens=46, drift=None, F=None):
    c, _ = C.make_camera(loc, target, lens)
    if drift and F:
        C.key(c, 1, loc=loc)
        C.key(c, F, loc=drift)
    return c


# --- scenes part 2 appended below ---


# ---------------------------------------------------------------- scenes
def s01_walk(sc, F):
    world()
    meadow(sc)
    build_tree()
    T = build_turtle()
    walk_cycle(T, F, -4.6, -1.2)
    C.key(T['head'], int(F * 0.7), rot=(0, 0, 0))
    C.key(T['head'], int(F * 0.85), rot=(-0.35, 0, 0))
    C.key(T['head'], F, rot=(-0.35, 0, 0))
    cam((0, 8.6, 1.7), (0.4, 0, 1.1), 44, drift=(0, 8.0, 1.65), F=F)


def s02_see(sc, F):
    world()
    meadow(sc)
    _, pivot, mango = build_tree()
    C.key(pivot, 1, rot=(0, 0, 0))
    C.key(pivot, int(F * 0.5), rot=(0.05, 0, 0.04))
    C.key(pivot, F, rot=(-0.04, 0, -0.03))
    glow = C.sphere('MangoGlow', (1.85, -0.15, 3.05), (0.42, 0.40, 0.46),
                    C.mat('GlowM', (1.0, 0.75, 0.25), 0.3, alpha=0.35))
    C.key(glow, 1, scale=(0.8, 0.8, 0.8))
    C.key(glow, int(F * 0.5), scale=(1.15, 1.15, 1.15))
    C.key(glow, F, scale=(0.9, 0.9, 0.9))
    T = build_turtle()
    T['root'].location = (-0.6, 0.6, 0)
    T['root'].rotation_euler = (0, 0, -0.5)
    C.key(T['head'], 1, rot=(-0.15, 0, 0))
    C.key(T['head'], int(F * 0.4), rot=(-0.55, 0, 0))
    C.key(T['head'], F, rot=(-0.55, 0, 0))
    for p in T['pupils']:
        base = tuple(p.scale)
        C.key(p, int(F * 0.35), scale=base)
        C.key(p, int(F * 0.5), scale=(base[0] * 1.5, base[1] * 1.5, base[2] * 1.5))
        C.key(p, F, scale=(base[0] * 1.5, base[1] * 1.5, base[2] * 1.5))
    cam((0.4, 7.6, 2.2), (1.2, 0, 2.2), 40, drift=(0.4, 7.0, 2.3), F=F)


def s03_jump(sc, F):
    world()
    meadow(sc)
    build_tree()
    T = build_turtle()
    root = T['root']
    root.location = (0.6, 0.4, 0)
    f_crouch, f_jump, f_land = int(F * 0.30), int(F * 0.48), int(F * 0.62)
    C.key(root, 1, scale=(1, 1, 1), loc=(0.6, 0.4, 0))
    C.key(root, f_crouch, scale=(1.08, 1.08, 0.78), loc=(0.6, 0.4, 0))
    C.key(root, f_jump, scale=(0.95, 0.95, 1.08), loc=(0.6, 0.4, 0.55))
    C.key(root, f_land, scale=(1, 1, 1), loc=(0.6, 0.4, 0), rot=(0, 0, 0))
    C.key(root, f_land + 4, rot=(math.radians(155), 0, 0))
    C.key(root, F, rot=(math.radians(155), 0, 0))
    for j, leg in enumerate(T['legs']):
        C.key(leg, f_land + 4, rot=(0, 0, 0))
        for i, f in enumerate(range(f_land + 6, F, 5)):
            C.key(leg, f, rot=(0.6 if (i + j) % 2 == 0 else -0.6, 0, 0))
    stars(None, (0.6, 0.4, 1.15), F, f0_frac=0.68, r=0.5)
    cam((0.6, 6.8, 1.5), (0.6, 0.2, 0.9), 46)


def s04_rocks(sc, F):
    world()
    meadow(sc)
    build_tree()
    rock_m = C.mat('Rock', (0.55, 0.55, 0.58), 0.9)
    r1 = C.ico('Rock1', (1.9, -0.2, 0.32), 0.42, rock_m, subdiv=1)
    r1.scale = (1.15, 1.0, 0.78)
    r2 = C.ico('Rock2', (-1.6, -0.2, 0.26), 0.34, rock_m, subdiv=1)
    r2.scale = (1.1, 0.95, 0.75)
    T = build_turtle()
    root = T['root']
    # pushes rock2 from left toward rock1
    C.key(root, 1, loc=(-2.6, -0.2, 0), rot=(0, 0, -1.57))
    C.key(root, int(F * 0.45), loc=(-1.15, -0.2, 0), rot=(0, 0, -1.57))
    C.key(r2, 1, loc=(-1.6, -0.2, 0.26))
    C.key(r2, int(F * 0.45), loc=(-0.55, -0.2, 0.26))
    # head-butt lift: rock2 arcs onto rock1 (placed beside tree)
    C.key(r2, int(F * 0.62), loc=(0.9, -0.2, 0.9))
    C.key(r2, int(F * 0.75), loc=(1.9, -0.2, 0.86))
    C.key(r2, F, loc=(1.9, -0.2, 0.86))
    C.key(root, int(F * 0.5), loc=(-0.9, -0.2, 0), rot=(0, 0, -1.57))
    C.key(root, int(F * 0.62), loc=(0.2, -0.2, 0), rot=(0, 0, -1.57))
    C.key(root, int(F * 0.75), loc=(0.9, -0.2, 0), rot=(0, 0, -0.4))
    C.key(root, F, loc=(0.9, -0.2, 0), rot=(0, 0, -0.4))
    for i, f in enumerate(range(int(F * 0.78), F, 4)):
        C.key(r2, f, rot=(0, 0, 0.05 if i % 2 == 0 else -0.05))
    for i, f in enumerate(range(1, int(F * 0.45), 5)):
        for j, leg in enumerate(T['legs']):
            C.key(leg, f, rot=(0.45 if (i + j) % 2 == 0 else -0.45, 0, 0))
    cam((0.4, 8.8, 1.8), (0.5, 0, 0.9), 44)


def s05_tumble(sc, F):
    world()
    meadow(sc)
    build_tree()
    rock_m = C.mat('Rock', (0.55, 0.55, 0.58), 0.9)
    r1 = C.ico('Rock1', (1.9, -0.2, 0.32), 0.42, rock_m, subdiv=1)
    r1.scale = (1.15, 1.0, 0.78)
    r2 = C.ico('Rock2', (1.9, -0.2, 0.86), 0.34, rock_m, subdiv=1)
    r2.scale = (1.1, 0.95, 0.75)
    T = build_turtle()
    root = T['root']
    # turtle climbs: rises onto the stack during first third
    C.key(root, 1, loc=(0.9, -0.2, 0), rot=(0, 0, -0.4))
    C.key(root, int(F * 0.30), loc=(1.9, -0.2, 1.10), rot=(0, 0, 0))
    C.key(T['neck'], int(F * 0.30), scale=(1, 1, 1))
    C.key(T['neck'], int(F * 0.45), scale=(1, 1.45, 1.45))
    C.key(T['neck'], int(F * 0.55), scale=(1, 1.45, 1.45))
    # wobble grows
    for i, f in enumerate(range(int(F * 0.35), int(F * 0.58), 4)):
        amp = 0.04 + i * 0.03
        C.key(r2, f, rot=(0, 0, amp if i % 2 == 0 else -amp))
    # collapse at 60%
    fc = int(F * 0.60)
    C.key(r2, fc, loc=(1.9, -0.2, 0.86), rot=(0, 0, 0.2))
    C.key(r2, fc + 8, loc=(3.1, -0.2, 0.26), rot=(0, 0, 1.4))
    C.key(r2, F, loc=(3.3, -0.2, 0.26), rot=(0, 0, 1.6))
    C.key(root, fc, loc=(1.9, -0.2, 1.10), rot=(0, 0, 0))
    C.key(root, fc + 6, loc=(1.2, -0.2, 0.45), rot=(0, 0, 2.6))
    C.key(root, fc + 10, loc=(0.4, -0.2, 0), rot=(0, 0, 3.6))
    C.key(root, fc + 14, loc=(-0.2, -0.2, 0), rot=(0, 0, 4.4))
    C.key(root, F, loc=(-0.5, -0.2, 0), rot=(0, 0, 4.7))
    stars(None, (-0.5, -0.2, 1.2), F, f0_frac=0.78, r=0.5)
    cam((0.6, 8.8, 1.9), (0.7, 0, 1.0), 44)


def s06_stick(sc, F):
    world()
    meadow(sc)
    _, pivot, mango = build_tree()
    T = build_turtle()
    root = T['root']
    root.location = (0.7, 0.2, 0)
    root.rotation_euler = (0, 0, -0.45)
    stick = C.mk_empty('Stick', T['head'], (0, 0.42, 0.05))
    C.cyl('StickM', (0, 0.75, 0.35), 0.035, 1.9, C.mat('Stick', (0.50, 0.35, 0.18), 0.9),
          parent=stick, rot=(0.5, 0, 0))
    C.key(T['head'], 1, rot=(-0.3, 0, 0))
    for i, f in enumerate(range(int(F * 0.15), int(F * 0.55), 6)):
        C.key(T['head'], f, rot=(-0.52 if i % 2 == 0 else -0.30, 0, 0))
        C.key(pivot, f, rot=(0.10 if i % 2 == 0 else -0.06, 0, 0.06 if i % 2 == 0 else -0.04))
    # stick snaps at 62%: upper half falls
    tip = C.cyl('StickTip', (1.55, 0.65, 2.6), 0.032, 0.8, C.mat('Stick', (0.50, 0.35, 0.18), 0.9),
                rot=(0.5, 0, 0.3))
    C.key(tip, 1, scale=(0.01, 0.01, 0.01))
    C.key(tip, int(F * 0.62), scale=(0.01, 0.01, 0.01), loc=(1.55, 0.65, 2.6), rot=(0.5, 0, 0.3))
    C.key(tip, int(F * 0.72), scale=(1, 1, 1), loc=(1.7, 0.65, 1.6), rot=(1.8, 0, 1.2))
    C.key(tip, int(F * 0.85), scale=(1, 1, 1), loc=(1.85, 0.65, 0.06), rot=(2.6, 0, 2.0))
    C.key(tip, F, scale=(1, 1, 1), loc=(1.85, 0.65, 0.06), rot=(2.6, 0, 2.0))
    for p in T['pupils']:
        base = tuple(p.scale)
        C.key(p, int(F * 0.62), scale=base)
        C.key(p, int(F * 0.70), scale=(base[0] * 1.6, base[1] * 1.6, base[2] * 1.6))
        C.key(p, F, scale=(base[0] * 1.6, base[1] * 1.6, base[2] * 1.6))
    mouth = T['mouth']
    C.key(mouth, int(F * 0.62), scale=(1, 1, 1))
    C.key(mouth, int(F * 0.70), scale=(0.5, 1, 2.4))
    C.key(mouth, F, scale=(0.5, 1, 2.4))
    cam((0.5, 7.8, 2.0), (1.0, 0, 1.8), 42)


def s07_sad(sc, F):
    world(sky=(0.55, 0.80, 0.96))
    meadow(sc, flowers=False)
    build_tree()
    T = build_turtle()
    root = T['root']
    root.location = (0.2, 0.3, 0)
    C.key(T['head'], 1, rot=(0.10, 0, 0))
    C.key(T['head'], int(F * 0.4), rot=(0.42, 0, 0))
    C.key(T['head'], F, rot=(0.42, 0, 0))
    for b_eye in T['eyes']:
        base = tuple(b_eye.scale)
        C.key(b_eye, int(F * 0.4), scale=base)
        C.key(b_eye, F, scale=(base[0], base[1], base[2] * 0.55))
    tear = C.sphere('Tear', (0.35, 0.75, 0.55), (0.045, 0.045, 0.06),
                    C.mat('TearM', (0.55, 0.80, 1.0), 0.25, alpha=0.8))
    C.key(tear, 1, scale=(0.01, 0.01, 0.01))
    C.key(tear, int(F * 0.55), scale=(0.01, 0.01, 0.01), loc=(0.35, 0.75, 0.55))
    C.key(tear, int(F * 0.68), scale=(1, 1, 1), loc=(0.35, 0.78, 0.52))
    C.key(tear, int(F * 0.85), scale=(1, 1, 1), loc=(0.35, 0.80, 0.06))
    C.key(tear, F, scale=(0.01, 0.01, 0.01), loc=(0.35, 0.80, 0.03))
    leaf = C.box('FallLeaf', (-2.5, 1.5, 3.4), (0.22, 0.14, 0.02),
                 C.mat('LeafF', (0.85, 0.60, 0.20), 0.7))
    for i, f in enumerate(range(1, F, 6)):
        C.key(leaf, f, loc=(-2.5 + i * 0.35, 1.5, 3.4 - i * 0.42), rot=(i * 0.7, i * 0.4, 0))
    cam((0.2, 6.4, 1.5), (0.2, 0.2, 0.8), 48, drift=(0.2, 5.9, 1.45), F=F)


def s08_bird_arrives(sc, F):
    world()
    meadow(sc)
    build_tree()
    T = build_turtle()
    T['root'].location = (0.2, 0.3, 0)
    C.key(T['head'], 1, rot=(0.42, 0, 0))
    C.key(T['head'], int(F * 0.45), rot=(-0.30, 0, 0))
    C.key(T['head'], F, rot=(-0.30, 0, 0))
    B = build_bird()
    broot = B['root']
    # flight path: enters high left, circles, lands on branch near mango
    pts = [(-7.5, 2.5, 4.6), (-4.0, 1.5, 4.4), (-0.5, 0.8, 4.2), (1.6, 0.2, 3.9),
           (2.35, -0.05, 3.62)]
    fr = [1, int(F * 0.28), int(F * 0.52), int(F * 0.76), F]
    for (x, y, z), f in zip(pts, fr):
        C.key(broot, f, loc=(x, y, z), rot=(0, 0, -0.9))
    for w in B['wings']:
        for i, f in enumerate(range(1, int(F * 0.92), 3)):
            C.key(w, f, rot=(0, 0, (0.75 if i % 2 == 0 else -0.55) * (1 if w.location.x > 0 else -1)))
        C.key(w, F, rot=(0, 0, 0.25 * (1 if w.location.x > 0 else -1)))
    C.key(B['head'], int(F * 0.85), rot=(0, 0, 0))
    C.key(B['head'], int(F * 0.92), rot=(0.3, 0, 0.25))
    C.key(B['head'], F, rot=(0, 0, 0))
    cam((0.6, 8.8, 2.4), (1.0, 0, 2.2), 42)


def s09_bonk(sc, F):
    world()
    meadow(sc)
    _, pivot, mango = build_tree()
    B = build_bird()
    B['root'].location = (2.35, -0.05, 3.62)
    B['root'].rotation_euler = (0, 0, -0.9)
    for w in B['wings']:
        C.key(w, 1, rot=(0, 0, 0.25 * (1 if w.location.x > 0 else -1)))
    # pecks: head bobs toward the stem
    for i, f in enumerate(range(int(F * 0.08), int(F * 0.42), 6)):
        C.key(B['head'], f, rot=(0.55 if i % 2 == 0 else 0.05, 0, 0))
        C.key(pivot, f, rot=(0.07 if i % 2 == 0 else -0.03, 0, 0))
    T = build_turtle()
    root = T['root']
    root.location = (0.95, 0.15, 0)
    root.rotation_euler = (0, 0, -0.35)
    C.key(T['head'], 1, rot=(-0.5, 0, 0))
    C.key(T['head'], F, rot=(-0.5, 0, 0))
    # mango falls at 50%, bonks the head at ~62%, bounces, lands by his feet
    fm = int(F * 0.50)
    C.key(mango, 1, loc=(0, 0, -0.48))
    C.key(mango, fm, loc=(0, 0, -0.48))
    C.key(mango, int(F * 0.62), loc=(-0.65, 0.45, -2.30))
    C.key(mango, int(F * 0.68), loc=(-0.60, 0.40, -2.00))
    C.key(mango, int(F * 0.78), loc=(-0.35, 0.20, -3.35))
    C.key(mango, F, loc=(-0.35, 0.20, -3.35))
    fb = int(F * 0.62)
    C.key(root, fb, scale=(1, 1, 1))
    C.key(root, fb + 3, scale=(1.12, 1.12, 0.70))
    C.key(root, fb + 7, scale=(0.96, 0.96, 1.06))
    C.key(root, F, scale=(1, 1, 1))
    stars(None, (0.95, 0.15, 1.35), F, f0_frac=0.64, r=0.48)
    cam((0.7, 7.6, 2.0), (1.1, 0, 1.7), 42)


def s10_yum(sc, F):
    world()
    meadow(sc)
    build_tree()
    mango = C.sphere('MangoFloor', (1.75, 0.10, 0.30), (0.30, 0.28, 0.34),
                     C.mat('MangoM', (1.0, 0.55, 0.12), 0.45))
    T = build_turtle()
    root = T['root']
    root.location = (0.85, 0.1, 0)
    root.rotation_euler = (0, 0, -0.8)
    # shakes head clear
    for i, f in enumerate(range(1, int(F * 0.25), 4)):
        C.key(T['head'], f, rot=(0, 0.30 if i % 2 == 0 else -0.30, 0))
    C.key(T['head'], int(F * 0.30), rot=(-0.1, 0, 0))
    # spots mango, lights up
    for p in T['pupils']:
        base = tuple(p.scale)
        C.key(p, int(F * 0.30), scale=base)
        C.key(p, int(F * 0.40), scale=(base[0] * 1.45, base[1] * 1.45, base[2] * 1.45))
        C.key(p, F, scale=(base[0] * 1.45, base[1] * 1.45, base[2] * 1.45))
    mouth = T['mouth']
    C.key(mouth, int(F * 0.35), scale=(1, 1, 1))
    C.key(mouth, int(F * 0.45), scale=(1.7, 1, 1.8))
    C.key(mouth, F, scale=(1.7, 1, 1.8))
    # bites: head dips to the mango three times
    for i, f in enumerate((int(F * 0.52), int(F * 0.66), int(F * 0.80))):
        C.key(T['head'], f, rot=(0.30, 0, 0))
        C.key(T['head'], min(F, f + 5), rot=(-0.08, 0, 0))
    C.key(mango, int(F * 0.55), scale=(1, 1, 1))
    C.key(mango, int(F * 0.68), scale=(0.88, 0.88, 0.88))
    C.key(mango, int(F * 0.82), scale=(0.76, 0.76, 0.76))
    C.key(mango, F, scale=(0.76, 0.76, 0.76))
    # happy wiggle
    for i, f in enumerate(range(int(F * 0.84), F, 4)):
        C.key(root, f, rot=(0, 0, -0.8 + (0.07 if i % 2 == 0 else -0.07)))
    cam((0.7, 6.6, 1.5), (1.1, 0, 0.9), 46, drift=(0.7, 6.1, 1.45), F=F)


def s11_share(sc, F):
    world()
    meadow(sc)
    build_tree()
    mango = C.sphere('MangoFloor', (1.55, 0.10, 0.30), (0.23, 0.21, 0.26),
                     C.mat('MangoM', (1.0, 0.55, 0.12), 0.45))
    T = build_turtle()
    root = T['root']
    root.location = (0.75, 0.1, 0)
    root.rotation_euler = (0, 0, -0.8)
    B = build_bird()
    broot = B['root']
    C.key(broot, 1, loc=(2.4, 0.2, 2.6), rot=(0, 0, -0.9))
    C.key(broot, int(F * 0.35), loc=(2.15, 0.25, 0.35), rot=(0, 0, -0.9))
    C.key(broot, F, loc=(2.15, 0.25, 0.35), rot=(0, 0, -0.9))
    for w in B['wings']:
        for i, f in enumerate(range(1, int(F * 0.35), 3)):
            C.key(w, f, rot=(0, 0, (0.75 if i % 2 == 0 else -0.55) * (1 if w.location.x > 0 else -1)))
        C.key(w, int(F * 0.4), rot=(0, 0, 0.2 * (1 if w.location.x > 0 else -1)))
    # turtle nudges the mango toward the bird
    C.key(T['head'], int(F * 0.45), rot=(0, 0, 0))
    C.key(T['head'], int(F * 0.58), rot=(0.28, 0, 0))
    C.key(T['head'], int(F * 0.68), rot=(0, 0, 0))
    C.key(mango, int(F * 0.55), loc=(1.55, 0.10, 0.30))
    C.key(mango, int(F * 0.68), loc=(1.80, 0.18, 0.30))
    C.key(mango, F, loc=(1.80, 0.18, 0.30))
    # both bob happily
    for i, f in enumerate(range(int(F * 0.72), F, 5)):
        C.key(broot, f, loc=(2.15, 0.25, 0.35 + (0.07 if i % 2 == 0 else 0.0)))
        C.key(root, f, loc=(0.75, 0.1, 0.05 if i % 2 == 0 else 0.0))
    cam((0.7, 7.2, 1.6), (1.2, 0, 0.9), 44)


def s12_finale(sc, F):
    world(sky=(0.98, 0.72, 0.45), sun_e=3.0, sun_color=(1.0, 0.80, 0.55))
    meadow(sc)
    build_tree()
    mango = C.sphere('MangoFloor', (1.80, 0.18, 0.30), (0.23, 0.21, 0.26),
                     C.mat('MangoM', (1.0, 0.55, 0.12), 0.45))
    T = build_turtle()
    root = T['root']
    root.location = (0.75, 0.1, 0)
    root.rotation_euler = (0, 0, -0.8)
    B = build_bird()
    B['root'].location = (2.15, 0.25, 0.35)
    B['root'].rotation_euler = (0, 0, -0.9)
    # celebration bounce, alternating
    for i, f in enumerate(range(1, F, 5)):
        C.key(root, f, loc=(0.75, 0.1, 0.16 if i % 2 == 0 else 0.0))
        C.key(B['root'], f, loc=(2.15, 0.25, 0.35 + (0.0 if i % 2 == 0 else 0.14)))
    for w in B['wings']:
        for i, f in enumerate(range(1, F, 5)):
            C.key(w, f, rot=(0, 0, (0.5 if i % 2 == 0 else -0.2) * (1 if w.location.x > 0 else -1)))
    sp_m = C.mat('SparkleM', (1.0, 0.90, 0.45), 0.3)
    rnd = random.Random(99)
    for i in range(8):
        sp = C.ico('Spark%d' % i, (rnd.uniform(-2, 4), rnd.uniform(-1, 2), rnd.uniform(0.5, 2.6)),
                   0.06, sp_m, subdiv=1)
        f0 = 1 + i * (F // 9)
        C.key(sp, f0, scale=(0.01, 0.01, 0.01))
        C.key(sp, min(F, f0 + 6), scale=(1.5, 1.5, 1.5))
        C.key(sp, min(F, f0 + 12), scale=(0.01, 0.01, 0.01))
    cam((0.7, 9.5, 2.2), (1.2, 0, 1.2), 40, drift=(0.7, 11.5, 2.8), F=F)


SCENES = [
    (s01_walk, 6.0), (s02_see, 5.0), (s03_jump, 6.0), (s04_rocks, 6.0),
    (s05_tumble, 7.0), (s06_stick, 6.0), (s07_sad, 5.0), (s08_bird_arrives, 6.0),
    (s09_bonk, 6.0), (s10_yum, 7.0), (s11_share, 6.0), (s12_finale, 7.0),
]


def main():
    entries = []
    for i, (build, dur) in enumerate(SCENES):
        print('=== contoh3 scene %02d %s (%.1fs)' % (i, build.__name__, dur))
        entries.append(C.render_segment(PROJECT, i, dur, build, W, H, FPS, line=None))
    with open(os.path.join(PROJECT, 'scenes.json'), 'w') as f:
        json.dump({'scenes': entries}, f, indent=1)
    print('contoh3 scenes done:', len(entries),
          'total %.1fs' % sum(e['duration'] for e in entries))


main()
