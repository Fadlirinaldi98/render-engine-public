"""Contoh 2 - @saifulhidayat4k style long video: 'Seberapa Dalam Samudra?'
Lembar Informasi, 1920x1080, 30fps, ~3-4 minutes.
Structure per his method: big-claim hook + instant proof, 1-2 word chapter
cards between sections, closing comment question that forces a position.
Visual mix [ADAPTASI AGENT]: Blender 3D animation segments + verified
free-license Wikimedia Commons footage (see prep.py / licenses.json).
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
SKY = (0.62, 0.83, 0.98)
SEA = (0.10, 0.38, 0.62)
DEEP = (0.015, 0.05, 0.12)
ABYSS = (0.004, 0.012, 0.035)


def glow_mat(name, color, strength=2.2):
    m = C.mat(name, color, 0.4)
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Emission Color'].default_value = (color[0], color[1], color[2], 1.0)
    bsdf.inputs['Emission Strength'].default_value = strength
    return m


def lights(sun_e=3.0, fill=650):
    C.sun((6, 9, 13), sun_e)
    C.area((-7, 10, 6), (0, 0, 1.5), fill, 8.0)
    C.area((7, 6, 3), (0, 0, 1.5), fill * 0.45, 6.0, (0.85, 0.92, 1.0))


def cam_fixed(loc, target, lens=46, drift=None, frames=None):
    cam, _ = C.make_camera(loc, target, lens)
    if drift and frames:
        C.key(cam, 1, loc=loc)
        C.key(cam, frames, loc=drift)
    return cam


def snow(parent, n, box_x, box_y, box_z, seed, r=0.035, speed=1.0):
    """Marine snow: tiny motes drifting down slowly. Animate over full segment."""
    m = C.mat('SnowM', (0.85, 0.90, 0.95), 0.6)
    rnd = random.Random(seed)
    parts = []
    for i in range(n):
        x, y, z = rnd.uniform(-box_x, box_x), rnd.uniform(-box_y, box_y), rnd.uniform(0, box_z)
        p = C.ico('Snow%02d' % i, (x, y, z + 1.0), r * rnd.uniform(0.6, 1.5), m, parent=parent, subdiv=1)
        parts.append((p, x, y, z))
    return parts


def anim_snow(parts, F):
    for p, x, y, z in parts:
        C.key(p, 1, loc=(x, y, z + 2.2))
        C.key(p, F, loc=(x + 0.3, y, z - 0.6))


# ---------------------------------------------------------------- builders
def viz_compare(sc, F, mode):
    """Everest vs the trench cross-section. mode 0: sinks in. 1: peak underwater.
    2: jet flies at the same altitude."""
    C.setup_world(sc, SKY, 1.0)
    lights()
    water_m = C.mat('Water', (0.10, 0.42, 0.68), 0.25, alpha=0.55)
    C.box('Water', (0, 0, 0.2), (30, 12, 5.6), water_m)
    C.box('Surface', (0, 0, 3.02), (30, 12, 0.06), C.mat('Surf', (0.85, 0.95, 1.0), 0.3, alpha=0.7))
    rock_m = C.mat('Rock', (0.32, 0.28, 0.25), 0.95)
    C.box('FloorL', (-7.5, 0, -3.4), (15, 12, 2.2), rock_m, rot=(0, 0.10, 0))
    C.box('FloorR', (7.5, 0, -3.4), (15, 12, 2.2), rock_m, rot=(0, -0.10, 0))
    C.box('TrenchDeep', (0, 0, -5.4), (5.5, 12, 2.0), C.mat('DeepRock', (0.16, 0.14, 0.13), 0.95))
    mtn_m = C.mat('Mtn', (0.45, 0.42, 0.40), 0.9)
    snow_m = C.mat('SnowCap', (0.97, 0.97, 0.99), 0.6)
    if mode in (0, 1):
        mtn = C.mk_empty('Mtn', None, (-1.2, 0, 3.0))
        C.cone('MtnBody', (0, 0, 2.3), 2.6, 0.4, 4.6, mtn_m, parent=mtn, rot=(0, 0, math.radians(45)))
        C.cone('MtnSnow', (0, 0, 3.9), 1.15, 0.15, 1.5, snow_m, parent=mtn, rot=(0, 0, math.radians(45)))
        if mode == 0:
            C.key(mtn, 1, loc=(-1.2, 0, 3.2))
            C.key(mtn, int(F * 0.65), loc=(-1.2, 0, -1.6))
            C.key(mtn, F, loc=(-1.2, 0, -1.6))
            cam_fixed((0, 13.5, 1.6), (0, 0, 0.2), 40, drift=(0, 12.4, 1.4), frames=F)
        else:
            mtn.location = (-1.2, 0, -1.6)
            bub_m = C.mat('Bub', (0.85, 0.95, 1.0), 0.2, alpha=0.6)
            parts = C.burst_particles(None, 12, (-1.2, 0, 1.6), None, bub_m, seed=4, r=0.06)
            rnd = random.Random(8)
            for p in parts:
                x = -1.2 + rnd.uniform(-0.8, 0.8)
                C.key(p, 1, loc=(x, rnd.uniform(-0.5, 0.5), 1.2))
                C.key(p, F, loc=(x + rnd.uniform(-0.2, 0.2), rnd.uniform(-0.5, 0.5), 3.1))
            cam_fixed((0, 7.5, 0.6), (-1.2, 0, 0.6), 50, drift=(0, 6.8, 0.6), frames=F)
    else:
        plane = C.mk_empty('Jet', None, (-11, 0, 5.6))
        body_m = C.mat('JetBody', (0.92, 0.93, 0.95), 0.35)
        C.cyl('Fuselage', (0, 0, 0), 0.34, 3.4, body_m, parent=plane, rot=(0, 0, math.radians(90)))
        C.cone('JetNose', (1.95, 0, 0), 0.34, 0.02, 0.9, body_m, parent=plane, rot=(0, 0, -math.radians(90)))
        C.box('Wing', (0, 0, -0.05), (1.1, 3.6, 0.07), body_m, parent=plane)
        C.box('Tail', (-1.75, 0, 0.35), (0.7, 0.08, 0.8), C.mat('JetTail', (0.85, 0.25, 0.20), 0.4), parent=plane)
        C.key(plane, 1, loc=(-11, 0, 5.6))
        C.key(plane, F, loc=(11, 0, 5.6))
        C.box('AltLine', (0, 0, 5.55), (26, 0.05, 0.05), glow_mat('AltGlow', (1.0, 0.85, 0.30), 1.2))
        cam_fixed((0, 14.5, 1.8), (0, 0, 0.6), 40)


def narr(sc, F, gesture):
    """Narrator character on a clean studio stage, gesturing."""
    C.setup_world(sc, (0.10, 0.23, 0.40), 1.0)
    C.stage((0.08, 0.18, 0.30))
    lights(2.6, 800)
    P = C.build_human(shirt=(0.90, 0.55, 0.15))
    shL, elL, _ = P['armL']
    shR, elR, _ = P['armR']
    for sh, el, sgn in ((shL, elL, 1), (shR, elR, -1)):
        C.key(sh, 1, rot=(0.06, 0, 0.10 * sgn))
        C.key(el, 1, rot=(0.15, 0, 0))
    mid = int(F * 0.35)
    if gesture == 0:      # point up
        C.key(shR, mid, rot=(2.85, 0, -0.15))
        C.key(shR, F, rot=(2.85, 0, -0.15))
    elif gesture == 1:    # open arms
        for sh, el, sgn in ((shL, elL, 1), (shR, elR, -1)):
            C.key(sh, mid, rot=(0.35, 0, 0.95 * sgn))
            C.key(el, mid, rot=(0.30, 0, 0))
            C.key(sh, F, rot=(0.35, 0, 0.95 * sgn))
            C.key(el, F, rot=(0.30, 0, 0))
    elif gesture == 2:    # point at camera
        C.key(shR, mid, rot=(1.52, 0, -0.05))
        C.key(elR, mid, rot=(0.10, 0, 0))
        C.key(shR, F, rot=(1.52, 0, -0.05))
        C.key(elR, F, rot=(0.10, 0, 0))
    else:                 # shrug
        for sh, el, sgn in ((shL, elL, 1), (shR, elR, -1)):
            C.key(sh, mid, rot=(0.55, 0, 0.55 * sgn))
            C.key(el, mid, rot=(0.85, 0, 0))
            C.key(sh, F, rot=(0.55, 0, 0.55 * sgn))
            C.key(el, F, rot=(0.85, 0, 0))
        C.key(P['head'], mid, rot=(0, 0, 0.06))
        C.key(P['head'], F, rot=(0, 0, 0.06))
    cam_fixed((0, 7.4, 2.3), (0, 0, 2.0), 42, drift=(0, 6.7, 2.35), frames=F)
    C.add_blink(P, [int(F * 0.55)])


def diag_map(sc, F, progress=False):
    """Top-down ocean map with the crescent trench; optional 1/4 surveyed."""
    C.setup_world(sc, (0.03, 0.10, 0.20), 1.0)
    C.sun((4, 4, 12), 2.2)
    C.box('OceanMap', (0, 0, -0.1), (30, 18, 0.2), C.mat('MapSea', (0.06, 0.25, 0.45), 0.7))
    trench_m = glow_mat('TrenchGlow', (0.25, 0.80, 0.95), 1.4)
    gold_m = glow_mat('GoldGlow', (1.0, 0.75, 0.25), 1.6)
    n = 16
    for i in range(n):
        t = i / (n - 1)
        ang = math.radians(-70 + t * 140)
        x = math.sin(ang) * 8.5
        y = math.cos(ang) * 5.2 - 0.5
        m = gold_m if (progress and i < n // 4) else trench_m
        seg = C.box('Arc%02d' % i, (x, y, 0.08), (0.55, 1.15, 0.16), m, rot=(0, 0, -ang))
        C.key(seg, max(1, int(F * t * 0.7)), scale=(0.1, 0.1, 0.1))
        C.key(seg, min(F, int(F * t * 0.7) + 8), scale=(1, 1, 1))
        C.key(seg, F, scale=(1, 1, 1))
    isl_m = C.mat('Island', (0.30, 0.65, 0.35), 0.8)
    for i, (x, y) in enumerate(((-3.4, 2.8), (-2.2, 0.6), (-2.8, -1.8), (-4.2, -3.6))):
        C.cone('Isl%d' % i, (x, y, 0.25), 0.55, 0.1, 0.5, isl_m, rot=(0, 0, 0))
    cam_fixed((-2, 0, 17), (0, 0, 0), 42, drift=(2, 0, 17), frames=F)


def diag_plates(sc, F):
    """Two tectonic plates collide; one dives and opens the trench."""
    C.setup_world(sc, (0.30, 0.22, 0.18), 1.0)
    lights(2.4, 500)
    rock_m = C.mat('Plate', (0.42, 0.34, 0.28), 0.95)
    top_m = C.mat('Crust', (0.55, 0.45, 0.35), 0.9)
    L = C.mk_empty('PlateL', None, (-5.4, 0, 0.6))
    C.box('PlateLBody', (0, 0, 0), (8.4, 9, 1.6), rock_m, parent=L)
    C.box('PlateLTop', (0, 0, 0.85), (8.4, 9, 0.15), top_m, parent=L)
    R = C.mk_empty('PlateR', None, (5.4, 0, 0.6))
    C.box('PlateRBody', (0, 0, 0), (8.4, 9, 1.6), rock_m, parent=R)
    C.box('PlateRTop', (0, 0, 0.85), (8.4, 9, 0.15), top_m, parent=R)
    C.key(L, 1, loc=(-5.4, 0, 0.6))
    C.key(L, int(F * 0.7), loc=(-4.15, 0, 0.6))
    C.key(L, F, loc=(-4.15, 0, 0.6))
    C.key(R, 1, loc=(5.4, 0, 0.6), rot=(0, 0, 0))
    C.key(R, int(F * 0.7), loc=(4.35, 0, -0.55), rot=(0, -0.16, 0))
    C.key(R, F, loc=(4.35, 0, -0.55), rot=(0, -0.16, 0))
    glow = C.point((0.2, 0, -0.8), 0, (1.0, 0.45, 0.15))
    glow.data.energy = 0
    glow.data.keyframe_insert('energy', frame=1)
    glow.data.energy = 90
    glow.data.keyframe_insert('energy', frame=int(F * 0.75))
    glow.data.energy = 70
    glow.data.keyframe_insert('energy', frame=F)
    arr_m = glow_mat('ArrowM', (1.0, 0.80, 0.25), 1.2)
    for sgn in (-1, 1):
        a = C.cone('Arrow%d' % sgn, (3.4 * sgn, 3.2, 1.8), 0.28, 0.02, 1.1, arr_m,
                   rot=(0, 0, math.radians(90 * sgn)))
        C.key(a, 1, loc=(3.6 * sgn, 3.2, 1.8))
        C.key(a, int(F * 0.7), loc=(2.2 * sgn, 3.2, 1.8))
        C.key(a, F, loc=(2.2 * sgn, 3.2, 1.8))
    cam_fixed((0, 12.5, 2.2), (0, 0, 0.2), 42)


def diag_ruler(sc, F):
    """Depth ruler: a marker dives 0 -> -11 km equivalent during the line."""
    C.setup_world(sc, SEA, 1.0)
    lights()
    C.box('WaterBg', (0, 0, 1.5), (26, 1.5, 11), C.mat('WaterBg', (0.08, 0.32, 0.55), 0.6, alpha=0.5))
    bar_m = C.mat('Ruler', (0.92, 0.93, 0.95), 0.4)
    C.box('RulerBar', (-4.6, 0, 1.5), (0.28, 0.28, 10.6), bar_m)
    cols = [(0.3, 0.8, 0.3), (0.9, 0.8, 0.2), (0.95, 0.5, 0.15), (0.9, 0.2, 0.1)]
    for i in range(11):
        z = 6.4 - i * 0.95
        C.box('Tick%d' % i, (-4.05, 0, z), (0.85 - (i % 2) * 0.35, 0.3, 0.09),
              C.mat('TickC%d' % i, cols[min(3, i // 3)], 0.5))
    dot = C.sphere('DiveDot', (-4.6, 0.45, 6.4), (0.30, 0.30, 0.30), glow_mat('DotGlow', (1.0, 0.85, 0.3), 2.0))
    C.key(dot, 1, loc=(-4.6, 0.45, 6.4))
    C.key(dot, int(F * 0.85), loc=(-4.6, 0.45, -3.6))
    C.key(dot, F, loc=(-4.6, 0.45, -3.6))
    trail = C.box('Trail', (-4.6, 0.4, 1.4), (0.07, 0.07, 0.1), glow_mat('TrailG', (1.0, 0.85, 0.3), 0.8))
    C.key(trail, 1, scale=(1, 1, 0.1))
    C.key(trail, int(F * 0.85), scale=(1, 1, 100.0))
    C.key(trail, F, scale=(1, 1, 100.0))
    cam_fixed((0, 11.5, 1.5), (-1.5, 0, 1.5), 44)


def viz_burj(sc, F):
    """13 stacked Burj Khalifas beside the depth bar."""
    C.setup_world(sc, SKY, 1.0)
    lights()
    C.box('Water', (3.4, 0, 0.2), (13, 10, 5.6), C.mat('Water', (0.10, 0.42, 0.68), 0.25, alpha=0.5))
    C.box('Surface', (0, 0, 3.02), (26, 10, 0.06), C.mat('Surf', (0.85, 0.95, 1.0), 0.3, alpha=0.7))
    b_m = C.mat('Burj', (0.75, 0.78, 0.82), 0.4)
    for i in range(13):
        z = 2.75 - i * 0.44
        b = C.box('Burj%d' % i, (-4.4, 0, z), (0.85, 0.85, 0.42), b_m)
        C.key(b, 1, loc=(-7.5, 0, z))
        C.key(b, min(F, 4 + i * 3), loc=(-4.4, 0, z))
        C.key(b, F, loc=(-4.4, 0, z))
    bar = C.box('DepthBar', (3.4, 0, 0.2), (0.35, 0.35, 5.6), glow_mat('DepthGlow', (1.0, 0.80, 0.25), 1.0))
    cam_fixed((0, 13.0, 1.2), (0, 0, 0.4), 40, drift=(0, 12.2, 1.2), frames=F)


# --- part 2 (sub, fish, snail, wreck, gauge) appended below ---


def build_sub(parent, loc):
    """Low-poly submersible facing +Y."""
    g = C.mk_empty('Sub', parent, loc)
    yel = C.mat('SubYellow', (0.95, 0.70, 0.15), 0.45)
    dark = C.mat('SubDark', (0.15, 0.16, 0.18), 0.4)
    C.cyl('SubBody', (0, 0, 0), 0.55, 2.6, yel, parent=g, rot=(math.radians(90), 0, 0))
    C.sphere('SubNose', (0, 1.30, 0), (0.55, 0.55, 0.55), yel, parent=g)
    C.sphere('SubTail', (0, -1.30, 0), (0.55, 0.55, 0.55), yel, parent=g)
    C.box('SubSail', (0, -0.1, 0.62), (0.5, 0.9, 0.35), yel, parent=g)
    C.sphere('SubPort', (0, 1.55, -0.05), (0.30, 0.22, 0.30),
             C.mat('Glass', (0.10, 0.25, 0.40), 0.15), parent=g)
    C.cone('SubProp', (0, -1.75, 0), 0.30, 0.05, 0.4, dark, parent=g, rot=(-math.radians(90), 0, 0))
    for sx in (-1, 1):
        C.box('Fin%d' % sx, (0.45 * sx, -1.45, 0), (0.55, 0.4, 0.08), dark, parent=g)
    lamp = C.cone('LampCone', (0, 2.6, -0.5), 1.15, 0.06, 2.6,
                  C.mat('LampBeam', (1.0, 0.95, 0.65), 0.3, alpha=0.16),
                  parent=g, rot=(math.radians(115), 0, 0))
    C.point((0, 2.2, -0.3), 30, (1.0, 0.95, 0.75))
    return g


def sub_scene(sc, F, mode):
    """Sub descends. mode: shallow | mid | deep | dark | titanium"""
    if mode == 'shallow':
        C.setup_world(sc, (0.35, 0.65, 0.88), 1.0)
        lights()
        z0, z1 = 2.6, 1.2
    elif mode == 'mid':
        C.setup_world(sc, (0.06, 0.25, 0.48), 1.0)
        lights(2.2, 450)
        z0, z1 = 2.6, 0.9
    elif mode == 'titanium':
        C.setup_world(sc, DEEP, 0.9)
        C.sun((5, 8, 10), 1.6)
        sph = C.sphere('TitanSphere', (0, 0, 1.6), (1.65, 1.65, 1.65),
                       C.mat('Titan', (0.62, 0.64, 0.68), 0.35))
        ring = C.torus('PortRing', (0, 1.58, 1.6), 0.52, 0.09,
                       C.mat('TitanDark', (0.30, 0.31, 0.34), 0.4), rot=(math.radians(90), 0, 0))
        C.sphere('PortGlass', (0, 1.60, 1.6), (0.46, 0.16, 0.46),
                 C.mat('Glass', (0.08, 0.20, 0.35), 0.12))
        for i in range(8):
            a = i / 8 * math.tau
            C.sphere('Rivet%d' % i, (math.cos(a) * 0.72, 1.56, 1.6 + math.sin(a) * 0.72),
                     (0.055, 0.055, 0.055), C.mat('RivetM', (0.35, 0.36, 0.38), 0.4))
        parts = snow(None, 22, 6, 3, 4, seed=15)
        anim_snow(parts, F)
        cam_fixed((0, 6.4, 1.7), (0, 0.6, 1.6), 50, drift=(0, 5.8, 1.7), frames=F)
        return
    else:  # deep / dark
        C.setup_world(sc, DEEP if mode == 'deep' else ABYSS, 0.9)
        C.sun((5, 8, 10), 1.2)
        z0, z1 = 2.6, 1.0
    sub = build_sub(None, (0, 0, z0))
    C.key(sub, 1, loc=(-1.5, 0, z0), rot=(0, 0, 0))
    C.key(sub, F, loc=(1.0, 0, z1), rot=(0.10, 0, 0))
    bub_m = C.mat('Bub', (0.85, 0.95, 1.0), 0.2, alpha=0.55)
    parts = C.burst_particles(None, 10, (0, -1.8, z0 + 0.3), None, bub_m, seed=6, r=0.05)
    rnd = random.Random(19)
    for p in parts:
        C.key(p, 1, loc=(rnd.uniform(-0.4, 0.4), -1.9, z0))
        C.key(p, F, loc=(rnd.uniform(-0.6, 0.9), -1.6, z0 + 2.4))
    parts2 = snow(None, 26, 7, 3, 4.5, seed=23)
    anim_snow(parts2, F)
    cam_fixed((0, 8.6, 1.9), (0, 0, 1.7), 46, drift=(0, 8.0, 1.85), frames=F)


def gauge_sub(sc, F):
    """Sub at right, big gauge at left: needle climbs one pressure step."""
    C.setup_world(sc, (0.06, 0.25, 0.48), 1.0)
    lights(2.2, 450)
    G = C.build_gauge(None, (-3.4, 0.6, 1.9), 1.7)
    nd = G['needle']
    C.key(nd, 1, rot=(0, 0, math.radians(55)))
    C.key(nd, int(F * 0.5), rot=(0, 0, math.radians(18)))
    C.key(nd, int(F * 0.8), rot=(0, 0, math.radians(-6)))
    C.key(nd, F, rot=(0, 0, math.radians(-2)))
    sub = build_sub(None, (3.1, 0, 1.6))
    C.key(sub, 1, loc=(3.1, 0, 2.3), rot=(0, 0, 0))
    C.key(sub, F, loc=(3.1, 0, 1.2), rot=(0.08, 0, 0))
    cam_fixed((0, 9.4, 1.9), (0, 0, 1.8), 46)


def gauge_hero(sc, F):
    """Hero gauge slams to max while a press plate descends beside it."""
    C.setup_world(sc, (0.05, 0.16, 0.32), 1.0)
    lights(2.4, 550)
    G = C.build_gauge(None, (-2.6, 0.6, 1.9), 2.0)
    nd = G['needle']
    C.key(nd, 1, rot=(0, 0, math.radians(55)))
    C.key(nd, int(F * 0.55), rot=(0, 0, math.radians(-57)))
    for i, f in enumerate(range(int(F * 0.55), F, 2)):
        C.key(nd, f, rot=(0, 0, math.radians(-57 + (2.0 if i % 2 == 0 else -2.0))))
    steel = C.mat('Steel', (0.55, 0.57, 0.60), 0.35)
    for sx in (-1, 1):
        C.cyl('PressCol%d' % sx, (2.6 + 1.1 * sx, 0, 1.9), 0.12, 3.6, steel)
    plate = C.box('PressPlate', (2.6, 0, 3.6), (2.6, 1.4, 0.35), steel)
    C.key(plate, 1, loc=(2.6, 0, 3.6))
    C.key(plate, int(F * 0.55), loc=(2.6, 0, 1.55))
    C.key(plate, F, loc=(2.6, 0, 1.55))
    disc = C.cyl('SkinDisc', (2.6, 0, 0.42), 0.55, 0.16, C.mat('SkinD', (0.96, 0.76, 0.60), 0.55))
    C.key(disc, int(F * 0.55), scale=(1, 1, 1))
    C.key(disc, int(F * 0.7), scale=(1.25, 1.25, 0.45))
    C.key(disc, F, scale=(1.25, 1.25, 0.45))
    C.box('PressBase', (2.6, 0, 0.25), (2.8, 1.6, 0.3), steel)
    cam_fixed((0, 9.6, 1.9), (0, 0, 1.8), 46, drift=(0, 8.9, 1.9), frames=F)


def wreck(sc, F):
    """The Titanic rests in the dark; a light cone sweeps across it."""
    C.setup_world(sc, ABYSS, 0.9)
    C.sun((4, 6, 10), 0.9)
    C.box('SeaFloor', (0, 0, -0.4), (30, 16, 0.8), C.mat('FloorD', (0.05, 0.06, 0.08), 0.95))
    hull_m = C.mat('Hull', (0.13, 0.13, 0.15), 0.7)
    ship = C.mk_empty('Ship', None, (0, 0, 0.55))
    C.box('Hull', (0, 0, 0), (7.5, 1.5, 1.1), hull_m, parent=ship)
    C.cone('Bow', (4.3, 0, 0), 0.75, 0.05, 1.6, hull_m, parent=ship, rot=(0, 0, -math.radians(90)))
    C.box('Deck', (-0.4, 0, 0.75), (5.6, 1.1, 0.4), hull_m, parent=ship)
    C.cyl('Funnel1', (-1.2, 0, 1.35), 0.30, 1.1, hull_m, parent=ship, rot=(0.25, 0, 0))
    C.cyl('Funnel2', (-2.6, 0, 1.30), 0.30, 1.1, hull_m, parent=ship, rot=(0.45, 0, 0))
    ship.rotation_euler = (0.03, 0, 0.05)
    beam = C.cone('Beam', (-5.5, 2.5, 4.6), 1.7, 0.08, 6.5,
                  C.mat('BeamM', (1.0, 0.97, 0.8), 0.3, alpha=0.13), rot=(0.7, 0, -0.7))
    C.key(beam, 1, rot=(0.7, 0, -0.85))
    C.key(beam, F, rot=(0.7, 0, -0.45))
    C.point((-4.5, 2.2, 4.2), 60, (1.0, 0.97, 0.85))
    parts = snow(None, 30, 8, 3, 5, seed=27)
    anim_snow(parts, F)
    cam_fixed((0, 10.5, 1.6), (0, 0, 0.7), 44, drift=(0, 9.8, 1.5), frames=F)


def whale(sc, F):
    """A sperm-whale silhouette cruises through the midnight zone."""
    C.setup_world(sc, DEEP, 0.9)
    C.sun((5, 8, 10), 1.0)
    w = C.mk_empty('Whale', None, (-10, -1, 2.2))
    wm = C.mat('WhaleM', (0.10, 0.14, 0.22), 0.7)
    C.sphere('WBody', (0, 0, 0), (3.4, 0.85, 0.95), wm, parent=w)
    C.box('WHead', (3.1, 0, -0.1), (1.7, 1.5, 1.6), wm, parent=w)
    tail = C.mk_empty('WTail', w, (-3.3, 0, 0))
    C.cone('FlukeL', (-0.7, 0.55, 0), 0.28, 0.02, 1.5, wm, parent=tail, rot=(math.radians(90), 0, 0.5))
    C.cone('FlukeR', (-0.7, -0.55, 0), 0.28, 0.02, 1.5, wm, parent=tail, rot=(-math.radians(90), 0, -0.5))
    C.cone('WFin', (0.8, 0, -0.95), 0.16, 0.02, 0.9, wm, parent=w, rot=(math.radians(180), 0, 0))
    C.key(w, 1, loc=(-10.5, -1, 2.2))
    C.key(w, F, loc=(10.5, -1, 2.0))
    for i, f in enumerate(range(1, F, 6)):
        C.key(tail, f, rot=(0, 0.28 if i % 2 == 0 else -0.28, 0))
    parts = snow(None, 24, 8, 3, 5, seed=31)
    anim_snow(parts, F)
    cam_fixed((0, 9.5, 2.0), (0, 0, 1.9), 46)


def fish_scene(sc, F, variant):
    """Anglerfish with a pulsing lure; small glowing fish drift past."""
    C.setup_world(sc, ABYSS, 0.9)
    C.sun((4, 6, 10), 0.8)
    fm = C.mat('Angler', (0.16, 0.12, 0.22), 0.65)
    fish = C.mk_empty('Angler', None, (-1.2, 0, 1.9))
    C.sphere('FBody', (0, 0, 0), (0.85, 0.62, 0.66), fm, parent=fish)
    C.box('FJaw', (0, 0.55, -0.38), (0.7, 0.5, 0.22), fm, parent=fish)
    teeth_m = C.mat('Teeth', (0.95, 0.95, 0.9), 0.4)
    for i in range(5):
        C.cone('Tooth%d' % i, (-0.28 + i * 0.14, 0.62, -0.22), 0.022, 0.001, 0.16, teeth_m,
               parent=fish, rot=(math.radians(180), 0, 0))
    stalk = C.cyl('LureStalk', (0, 0.30, 0.62), 0.025, 0.55, fm, parent=fish, rot=(0.5, 0, 0))
    lure = C.sphere('Lure', (0, 0.44, 0.86), (0.10, 0.10, 0.10),
                    glow_mat('LureGlow', (0.55, 0.95, 1.0), 3.2), parent=fish)
    lamp = C.point((0, 0.5, 0.9), 8, (0.55, 0.95, 1.0))
    lamp.parent = fish
    for i, f in enumerate(range(1, F, 8)):
        lamp.data.energy = 14 if i % 2 == 0 else 4
        lamp.data.keyframe_insert('energy', frame=f)
    tail = C.mk_empty('FTail', fish, (-0.85, 0, 0))
    C.cone('FTailFin', (-0.35, 0, 0), 0.34, 0.02, 0.7, fm, parent=tail, rot=(0, 0, math.radians(90)))
    for i, f in enumerate(range(1, F, 5)):
        C.key(tail, f, rot=(0, 0.32 if i % 2 == 0 else -0.32, 0))
    C.key(fish, 1, loc=(-1.6, 0, 1.9), rot=(0, 0, 0))
    C.key(fish, F, loc=(0.6, 0, 1.75), rot=(0.04, 0, 0))
    sm = glow_mat('SmallGlow', (0.45, 0.85, 1.0), 1.6)
    rnd = random.Random(35 + variant)
    for i in range(3):
        sf = C.mk_empty('SFish%d' % i, None, (0, 0, 0))
        C.sphere('SFBody%d' % i, (0, 0, 0), (0.20, 0.09, 0.11), C.mat('SFishM%d' % i, (0.10, 0.12, 0.18), 0.6), parent=sf)
        C.sphere('SFDot%d' % i, (0.05, 0.10, 0), (0.035, 0.035, 0.035), sm, parent=sf)
        x0 = 6.5 - i * 1.3
        z = 1.1 + i * 0.55
        C.key(sf, 1, loc=(x0, -0.5 - i * 0.4, z))
        C.key(sf, F, loc=(x0 - 6.5, -0.5 - i * 0.4, z + 0.2))
    parts = snow(None, 20, 7, 3, 4.5, seed=39)
    anim_snow(parts, F)
    cam_fixed((0, 7.6, 1.9), (0, 0, 1.85), 50, drift=(0, 7.0, 1.9), frames=F)


def snail_scene(sc, F, variant):
    """Snailfish glides over the hadal seafloor in lander light."""
    C.setup_world(sc, ABYSS, 0.9)
    C.sun((4, 6, 10), 0.8)
    C.box('SeaFloor', (0, 0, -0.4), (30, 16, 0.8), C.mat('FloorD', (0.06, 0.07, 0.09), 0.95))
    rock_m = C.mat('RockD', (0.10, 0.11, 0.13), 0.95)
    rnd = random.Random(43)
    for i in range(7):
        C.ico('RockD%d' % i, (rnd.uniform(-7, 7), rnd.uniform(-2.5, 2.5), 0.05),
              rnd.uniform(0.25, 0.6), rock_m, subdiv=1)
    fish = C.mk_empty('Snail', None, (-3.4, 0.3, 0.55))
    sm = C.mat('SnailM', (0.92, 0.72, 0.72), 0.5, alpha=0.92)
    C.sphere('SBody', (0, 0, 0), (0.85, 0.30, 0.34), sm, parent=fish)
    C.sphere('SHead', (0.75, 0, 0.02), (0.34, 0.26, 0.28), sm, parent=fish)
    tail = C.mk_empty('STail', fish, (-0.8, 0, 0))
    C.cone('STailFin', (-0.55, 0, 0), 0.20, 0.02, 1.1, sm, parent=tail, rot=(0, 0, math.radians(90)))
    for sx in (-1, 1):
        C.sphere('SEye%d' % sx, (0.95, 0.10 * sx, 0.14), (0.045, 0.045, 0.045),
                 C.mat('SEyeM', (0.05, 0.05, 0.06), 0.3), parent=fish)
    C.key(fish, 1, loc=(-3.6, 0.3, 0.55), rot=(0, 0, 0))
    C.key(fish, F, loc=(2.8, 0.3, 0.5), rot=(0, 0, 0))
    for i, f in enumerate(range(1, F, 5)):
        C.key(tail, f, rot=(0, 0.38 if i % 2 == 0 else -0.38, 0))
        C.key(fish, f, rot=(0, 0, 0.05 if i % 2 == 0 else -0.05))
    beam = C.cone('BeamS', (5.6, 2.4, 3.6), 1.9, 0.08, 6.0,
                  C.mat('BeamM', (1.0, 0.97, 0.8), 0.3, alpha=0.12), rot=(0.65, 0, 0.75))
    C.point((5.0, 2.0, 3.2), 55, (1.0, 0.97, 0.85))
    parts = snow(None, 24, 7, 3, 4.5, seed=47)
    anim_snow(parts, F)
    cam_fixed((0, 8.2, 1.5), (0, 0, 0.7), 48, drift=(0, 7.6, 1.4), frames=F)


def dark_scene(sc, F):
    """Midnight zone: near-black, sub light cone, marine snow."""
    sub_scene_dark = None
    C.setup_world(sc, ABYSS, 0.85)
    sub = build_sub(None, (0, 0, 2.0))
    C.key(sub, 1, loc=(-2.2, 0, 2.3), rot=(0, 0, 0))
    C.key(sub, F, loc=(1.6, 0, 1.5), rot=(0.08, 0, 0))
    parts = snow(None, 40, 8, 3, 5, seed=53)
    anim_snow(parts, F)
    cam_fixed((0, 8.8, 1.9), (0, 0, 1.8), 46)


# ---------------------------------------------------------------- driver
def B(fn, *args):
    return lambda sc, F: fn(sc, F, *args)


TIMELINE = [
    ('line', 0, B(viz_compare, 0)), ('line', 1, B(viz_compare, 1)), ('line', 2, B(viz_compare, 2)),
    ('card', 'ANGKA GILA', None),
    ('line', 3, B(narr, 0)), ('line', 4, B(diag_map, False)), ('line', 5, diag_plates),
    ('line', 6, B(narr, 1)), ('line', 7, diag_ruler), ('line', 8, viz_burj),
    ('line', 9, 'foot'), ('line', 10, 'foot'),
    ('card', 'TURUN PERLAHAN', None),
    ('line', 11, B(sub_scene, 'shallow')), ('line', 12, 'foot'), ('line', 13, 'foot'),
    ('line', 14, B(sub_scene, 'mid')), ('line', 15, gauge_sub), ('line', 16, B(sub_scene, 'mid')),
    ('line', 17, 'foot'), ('line', 18, B(sub_scene, 'deep')), ('line', 19, whale),
    ('line', 20, wreck), ('line', 21, dark_scene),
    ('card', 'DUNIA LAIN', None),
    ('line', 22, 'foot'), ('line', 23, 'foot'),
    ('line', 24, B(fish_scene, 0)), ('line', 25, B(fish_scene, 1)), ('line', 26, B(fish_scene, 2)),
    ('line', 27, 'foot'), ('line', 28, 'foot'),
    ('line', 29, B(snail_scene, 0)), ('line', 30, B(snail_scene, 1)),
    ('line', 31, B(snail_scene, 2)), ('line', 32, B(snail_scene, 3)),
    ('line', 33, gauge_hero), ('line', 34, B(sub_scene, 'titanium')),
    ('line', 35, 'foot'),
    ('line', 36, B(narr, 2)), ('line', 37, B(narr, 3)), ('line', 38, B(narr, 1)),
    ('card', 'PELAJARAN BESAR', None),
    ('line', 39, B(diag_map, True)), ('line', 40, B(narr, 0)), ('line', 41, B(narr, 1)),
    ('line', 42, B(narr, 3)), ('line', 43, B(narr, 0)), ('line', 44, B(narr, 2)),
]


def main():
    with open(os.path.join(PROJECT, 'durations.json'), encoding='utf-8') as f:
        durs = [l['duration'] for l in json.load(f)['lines']]
    with open(os.path.join(PROJECT, 'prep.json'), encoding='utf-8') as f:
        prep = json.load(f)
    entries = []
    scene_idx = 0
    for kind, ref, build in TIMELINE:
        if kind == 'card':
            info = prep['cards'][ref]
            entries.append({'file': info['file'], 'duration': info['duration'], 'line': None})
            print('=== scene %02d CARD %s' % (scene_idx, ref))
        elif build == 'foot':
            info = prep['footage'][str(ref)]
            entries.append({'file': info['file'], 'duration': info['duration'], 'line': ref})
            print('=== scene %02d FOOTAGE line %d' % (scene_idx, ref))
        else:
            dur = durs[ref] + 0.35
            print('=== scene %02d ANIM line %d (%.2fs)' % (scene_idx, ref, dur))
            entries.append(C.render_segment(PROJECT, scene_idx, dur, build, W, H, FPS, line=ref))
        scene_idx += 1
    with open(os.path.join(PROJECT, 'scenes.json'), 'w') as f:
        json.dump({'scenes': entries}, f, indent=1)
    print('contoh2 scenes done:', len(entries),
          'total %.1fs' % sum(e['duration'] for e in entries))


main()
