"""Contoh 1 - Zack-style 3D Short: 'Apa yang Terjadi Kalau Kamu Menahan Bersin'
Lembar Informasi, vertical 1440x2560, 24fps.
Real 3D scenes built in Blender: an acting stylized human (arms raise, hands
pinch the nose, cheeks puff, head shakes), air/pressure particles, a pressure
gauge, ear canal + eardrum, sinuses, an eye. Camera does slow push-ins.
Scene durations come from durations.json (Edge TTS line timings) + 0.35s tail.
"""
import json
import math
import os
import sys

argv = sys.argv[sys.argv.index('--') + 1:]
PROJECT = os.path.abspath(argv[0])
sys.path.insert(0, os.path.join(os.path.dirname(PROJECT), 'common'))

import bpy  # noqa: E402
import charlib as C  # noqa: E402

W, H, FPS = 1440, 2560, 24
BG = (0.62, 0.83, 0.98)
SKIN = (0.96, 0.76, 0.60)


def base_lights():
    C.sun((6, 9, 13), 3.0)
    C.area((-7, 10, 6), (0, 0, 2), 700, 8.0)
    C.area((7, 6, 3), (0, 0, 2), 300, 6.0, (0.85, 0.92, 1.0))


def push_cam(loc_a, loc_b, target, lens=50):
    cam, tgt = C.make_camera(loc_a, target, lens)
    C.key(cam, 1, loc=loc_a)
    return cam, tgt


def cam_drift(cam, frames, loc_b):
    C.key(cam, frames, loc=loc_b)


# ---------------------------------------------------------------- scenes
def s00_hook(sc, F):
    """Full character; hands fly up to pinch nose; gauge slams to red."""
    C.setup_world(sc, BG, 1.0)
    C.stage((0.55, 0.78, 0.88))
    base_lights()
    P = C.build_human()
    root = P['root']
    C.key(root, 1, rot=(0, 0, 0))
    shL, elL, _ = P['armL']
    shR, elR, _ = P['armR']
    for sh, el, sgn in ((shL, elL, 1), (shR, elR, -1)):
        C.key(sh, 1, rot=(0.06, 0, 0.10 * sgn))
        C.key(el, 1, rot=(0.15, 0, 0))
        mid = int(F * 0.45)
        C.key(sh, mid, rot=(1.22, 0, 0.42 * sgn))
        C.key(el, mid, rot=(1.78, 0, 0))
        C.key(sh, F, rot=(1.22, 0, 0.42 * sgn))
        C.key(el, F, rot=(1.78, 0, 0))
    head = P['head']
    C.key(head, int(F * 0.45), rot=(0, 0, 0))
    for i, f in enumerate(range(int(F * 0.55), F, 4)):
        C.key(head, f, rot=(0, 0, 0.045 if i % 2 == 0 else -0.045))
    for b in P['brows']:
        C.key(b, 1, loc=tuple(b.location))
        C.key(b, int(F * 0.45), loc=(b.location.x, b.location.y, b.location.z + 0.05))
    G = C.build_gauge(None, (1.85, 1.15, 3.15), 0.85)
    nd = G['needle']
    C.key(nd, int(F * 0.45), rot=(0, 0, math.radians(55)))
    C.key(nd, int(F * 0.75), rot=(0, 0, math.radians(-58)))
    C.key(nd, int(F * 0.82), rot=(0, 0, math.radians(-50)))
    C.key(nd, F, rot=(0, 0, math.radians(-55)))
    cam, _ = push_cam((0, 7.6, 2.6), (0, 7.6, 2.6), (0, 0, 2.0), 42)
    cam_drift(cam, F, (0, 6.4, 2.75))
    C.add_blink(P, [int(F * 0.25)])


def s01_lungs(sc, F):
    """Chest close-up: torso swells with a deep breath, air swirls in."""
    C.setup_world(sc, BG, 1.0)
    base_lights()
    P = C.build_human()
    torso = P['torso']
    base = tuple(torso.scale)
    C.key(torso, 1, scale=base)
    C.key(torso, int(F * 0.55), scale=(base[0] * 1.16, base[1] * 1.30, base[2] * 1.06))
    C.key(torso, F, scale=(base[0] * 1.16, base[1] * 1.30, base[2] * 1.06))
    air_m = C.mat('Air', (0.75, 0.92, 1.0), 0.3, alpha=0.75)
    parts = C.burst_particles(None, 16, (0, 3.4, 3.1), None, air_m, seed=3, r=0.05)
    import random
    rnd = random.Random(11)
    for p in parts:
        tgt = (rnd.uniform(-0.25, 0.25), rnd.uniform(0.35, 0.6), rnd.uniform(2.75, 3.1))
        C.key(p, 1, loc=(rnd.uniform(-1.4, 1.4), rnd.uniform(2.6, 3.6), rnd.uniform(2.2, 3.8)))
        C.key(p, int(F * 0.6), loc=tgt)
        C.key(p, F, loc=tgt)
    cam, _ = push_cam((0, 4.6, 2.5), (0, 4.6, 2.5), (0, 0, 2.35), 55)
    cam_drift(cam, F, (0, 3.9, 2.5))
    C.add_blink(P, [int(F * 0.5)])


def s02_speed(sc, F):
    """Profile head: sneeze burst rockets out of the nose with speed streaks."""
    C.setup_world(sc, (0.55, 0.80, 0.97), 1.0)
    base_lights()
    P = C.build_human()
    P['root'].rotation_euler = (0, 0, 0)
    head = P['head']
    C.key(head, 1, rot=(0, 0, 0))
    C.key(head, int(F * 0.30), rot=(-0.14, 0, 0))
    C.key(head, int(F * 0.42), rot=(0.30, 0, 0))
    C.key(head, int(F * 0.55), rot=(0.10, 0, 0))
    C.key(head, F, rot=(0.06, 0, 0))
    air_m = C.mat('Air', (0.80, 0.94, 1.0), 0.3, alpha=0.8)
    parts = C.burst_particles(None, 22, (0, 0.55, 2.98), None, air_m, seed=5, r=0.05)
    import random
    rnd = random.Random(21)
    f0 = int(F * 0.40)
    for p in parts:
        start = (rnd.uniform(-0.06, 0.06), 0.55, 2.98)
        tgt = (rnd.uniform(-0.8, 0.8), rnd.uniform(2.2, 3.6), rnd.uniform(2.4, 3.5))
        C.key(p, 1, loc=start, scale=(0.2, 0.2, 0.2))
        C.key(p, f0, loc=start, scale=(0.2, 0.2, 0.2))
        C.key(p, min(F, f0 + 7), loc=tgt, scale=(1.0, 1.0, 1.0))
        C.key(p, F, loc=tgt, scale=(1.0, 1.0, 1.0))
    streak_m = C.mat('Streak', (1.0, 1.0, 1.0), 0.3, alpha=0.55)
    for i in range(7):
        z = 2.45 + i * 0.18
        st = C.box('Streak%d' % i, (rnd.uniform(-0.5, 0.5), 1.3, z), (0.03, 1.6, 0.03), streak_m)
        C.key(st, f0, loc=(st.location.x, 0.9, z), scale=(1, 0.1, 1))
        C.key(st, min(F, f0 + 6), loc=(st.location.x, 3.4, z), scale=(1, 1, 1))
        C.key(st, F, loc=(st.location.x, 3.6, z), scale=(1, 1, 1))
    cam, _ = push_cam((4.4, 2.6, 3.0), (4.4, 2.6, 3.0), (0, 0.4, 2.95), 55)
    cam_drift(cam, F, (3.9, 2.5, 3.0))
    C.add_blink(P, [int(F * 0.2)])


def s03_clean(sc, F):
    """Nose close-up: dust motes are blown OUT and away; sparkle of clean."""
    C.setup_world(sc, BG, 1.0)
    base_lights()
    H = C.build_head(None, (0, 0, 0), 2.0)
    dust_m = C.mat('Dust', (0.55, 0.42, 0.30), 0.9)
    parts = C.burst_particles(None, 14, (0, 0.9, -0.1), None, dust_m, seed=9, r=0.07)
    import random
    rnd = random.Random(31)
    for p in parts:
        start = (rnd.uniform(-0.25, 0.25), rnd.uniform(0.85, 1.1), rnd.uniform(-0.25, 0.1))
        tgt = (rnd.uniform(-1.6, 1.6), rnd.uniform(2.4, 3.4), rnd.uniform(-0.9, 0.6))
        C.key(p, 1, loc=start)
        C.key(p, int(F * 0.35), loc=start)
        C.key(p, int(F * 0.8), loc=tgt)
        C.key(p, F, loc=tgt)
    sp_m = C.mat('Sparkle', (1.0, 0.95, 0.55), 0.2)
    for i in range(5):
        sp = C.ico('Spark%d' % i, (rnd.uniform(-0.8, 0.8), rnd.uniform(0.9, 1.5), rnd.uniform(0.3, 0.9)), 0.06, sp_m)
        C.key(sp, int(F * 0.55), scale=(0.01, 0.01, 0.01))
        C.key(sp, int(F * 0.75), scale=(1.4, 1.4, 1.4))
        C.key(sp, F, scale=(0.01, 0.01, 0.01))
    cam, _ = push_cam((0, 4.4, 0.4), (0, 4.4, 0.4), (0, 0.9, -0.1), 60)
    cam_drift(cam, F, (0, 3.8, 0.35))


def _pinch_pose(P, F, hold_from=0.25):
    shL, elL, _ = P['armL']
    shR, elR, _ = P['armR']
    f0 = int(F * hold_from)
    for sh, el, sgn in ((shL, elL, 1), (shR, elR, -1)):
        C.key(sh, 1, rot=(0.06, 0, 0.10 * sgn))
        C.key(el, 1, rot=(0.15, 0, 0))
        C.key(sh, f0, rot=(1.22, 0, 0.42 * sgn))
        C.key(el, f0, rot=(1.78, 0, 0))
        C.key(sh, F, rot=(1.22, 0, 0.42 * sgn))
        C.key(el, F, rot=(1.78, 0, 0))
    return f0


def s04_pinch(sc, F):
    """Medium shot: he pinches his nose and clamps his mouth shut."""
    C.setup_world(sc, BG, 1.0)
    C.stage((0.55, 0.78, 0.88))
    base_lights()
    P = C.build_human()
    _pinch_pose(P, F, 0.30)
    head = P['head']
    C.key(head, int(F * 0.3), rot=(0, 0, 0))
    C.key(head, int(F * 0.55), rot=(-0.16, 0, 0))
    C.key(head, F, rot=(-0.16, 0, 0))
    mouth = P['mouth']
    C.key(mouth, int(F * 0.3), scale=(1, 1, 1))
    C.key(mouth, int(F * 0.45), scale=(0.55, 1, 0.5))
    C.key(mouth, F, scale=(0.55, 1, 0.5))
    cam, _ = push_cam((0, 6.8, 2.9), (0, 6.8, 2.9), (0, 0, 2.45), 48)
    cam_drift(cam, F, (0, 5.9, 2.95))
    C.add_blink(P, [int(F * 0.15)])


def s05_trapped(sc, F):
    """Head close-up, translucent skull: air swirls trapped inside, cheeks puff."""
    C.setup_world(sc, (0.50, 0.76, 0.95), 1.0)
    base_lights()
    H = C.build_head(None, (0, 0, 0), 2.0)
    ghost = C.sphere('GhostSkull', (0, 0, 0), (1.10, 1.02, 1.18),
                     C.mat('Ghost', (0.80, 0.90, 1.0), 0.2, alpha=0.30))
    brain = C.sphere('Brain', (0, -0.05, 0.25), (0.72, 0.66, 0.55),
                     C.mat('Brain', (0.96, 0.62, 0.66), 0.7))
    air_m = C.mat('AirIn', (0.65, 0.88, 1.0), 0.3, alpha=0.85)
    parts = C.burst_particles(None, 18, (0, 0.9, -0.3), None, air_m, seed=13, r=0.075)
    import random
    rnd = random.Random(41)
    for i, p in enumerate(parts):
        ang = (i / 18.0) * math.tau
        r0 = 0.55
        for k, f in enumerate((1, F // 3, 2 * F // 3, F)):
            a = ang + k * 1.5
            C.key(p, f, loc=(math.cos(a) * r0, math.sin(a) * 0.3 - 0.05, math.sin(a) * r0 * 0.8))
    for c in H['cheeks']:
        base = tuple(c.scale)
        C.key(c, 1, scale=base)
        C.key(c, int(F * 0.5), scale=(base[0] * 1.8, base[1] * 1.5, base[2] * 1.8))
        C.key(c, F, scale=(base[0] * 1.9, base[1] * 1.6, base[2] * 1.9))
    head = H['head']
    for i, f in enumerate(range(1, F, 3)):
        C.key(head, f, rot=(0, 0, 0.02 if i % 2 == 0 else -0.02))
    cam, _ = push_cam((0, 4.6, 0.3), (0, 4.6, 0.3), (0, 0, 0), 58)
    cam_drift(cam, F, (0, 4.0, 0.25))


def s06_gauge(sc, F):
    """Hero gauge: needle sweeps into the red with vibration; warning ring pulses."""
    C.setup_world(sc, (0.45, 0.72, 0.94), 1.0)
    base_lights()
    G = C.build_gauge(None, (0, 0, 2.2), 2.6)
    nd = G['needle']
    C.key(nd, 1, rot=(0, 0, math.radians(55)))
    C.key(nd, int(F * 0.45), rot=(0, 0, math.radians(-30)))
    C.key(nd, int(F * 0.62), rot=(0, 0, math.radians(-57)))
    for i, f in enumerate(range(int(F * 0.62), F, 2)):
        C.key(nd, f, rot=(0, 0, math.radians(-57 + (2.5 if i % 2 == 0 else -2.5))))
    ring = C.torus('WarnRing', (0, 0, 2.2), 1.75, 0.045,
                   C.mat('Warn', (0.95, 0.15, 0.10), 0.4), rot=(0, 0, 0))
    C.key(ring, int(F * 0.55), scale=(0.9, 0.9, 0.9))
    C.key(ring, int(F * 0.75), scale=(1.06, 1.06, 1.06))
    C.key(ring, F, scale=(0.95, 0.95, 0.95))
    cam, _ = push_cam((0, 5.2, 2.2), (0, 5.2, 2.2), (0, 0, 2.2), 52)
    cam_drift(cam, F, (0, 4.6, 2.2))


def s07_ear_path(sc, F):
    """Side head: glowing tube from nose to ear; pressure particles travel it."""
    C.setup_world(sc, BG, 1.0)
    base_lights()
    H = C.build_head(None, (0, 0, 0), 2.0)
    tube_m = C.mat('Tube', (0.30, 0.75, 0.95), 0.3, alpha=0.55)
    tube = C.cyl('Eustachian', (0.55, 0.28, -0.05), 0.09, 1.15, tube_m, rot=(0, 0, math.radians(78)))
    glow_m = C.mat('GlowP', (1.0, 0.55, 0.20), 0.3)
    parts = C.burst_particles(None, 8, (0.15, 0.75, -0.05), None, glow_m, seed=17, r=0.075)
    for i, p in enumerate(parts):
        lag = i * 0.09
        f0 = max(1, int(F * (0.08 + lag)))
        f1 = min(F, int(F * (0.55 + lag)))
        C.key(p, 1, loc=(0.10, 0.80, -0.05), scale=(0.01, 0.01, 0.01))
        C.key(p, f0, loc=(0.10, 0.80, -0.05), scale=(1, 1, 1))
        C.key(p, f1, loc=(0.95, 0.22, -0.05), scale=(1, 1, 1))
        C.key(p, F, loc=(0.95, 0.22, -0.05), scale=(1, 1, 1))
    cam, _ = push_cam((4.6, 1.8, 0.2), (4.6, 1.8, 0.2), (0.3, 0.1, 0), 58)
    cam_drift(cam, F, (4.1, 1.7, 0.2))


def s08_eardrum(sc, F):
    """Eardrum membrane vibrates hard, then cracks."""
    C.setup_world(sc, (0.42, 0.68, 0.92), 1.0)
    base_lights()
    wall = C.cyl('EarWall', (0, 0, 1.6), 1.55, 0.25, C.mat('Wall', (0.85, 0.62, 0.50), 0.8), rot=(math.pi / 2, 0, 0))
    memb = C.cyl('Eardrum', (0, 0.28, 1.6), 1.05, 0.06, C.mat('Drum', (0.98, 0.80, 0.62), 0.5), rot=(math.pi / 2, 0, 0))
    for i, f in enumerate(range(1, int(F * 0.6), 2)):
        C.key(memb, f, loc=(0, 0.28 + (0.05 if i % 2 == 0 else -0.05), 1.6))
    C.key(memb, F, loc=(0, 0.22, 1.6), rot=(math.pi / 2, 0, 0.10))
    crack_m = C.mat('Crack', (0.20, 0.08, 0.05), 0.6)
    cracks = []
    for i, (x, z, rz, ln) in enumerate(((0.1, 1.9, 0.5, 0.7), (-0.25, 1.45, -0.3, 0.55), (0.3, 1.3, 0.9, 0.45))):
        cr = C.box('Crack%d' % i, (x, 0.33, z), (0.035, 0.02, ln), crack_m, rot=(0, rz, 0))
        cracks.append(cr)
        C.key(cr, int(F * 0.6), scale=(0.01, 1, 0.01))
        C.key(cr, int(F * 0.72), scale=(1, 1, 1))
        C.key(cr, F, scale=(1, 1, 1))
    C.point((0, 2.2, 1.6), 40, (1.0, 0.9, 0.8))
    cam, _ = push_cam((0, 4.6, 1.6), (0, 4.6, 1.6), (0, 0, 1.6), 50)
    cam_drift(cam, F, (0, 4.0, 1.6))


def s09_sinus(sc, F):
    """Translucent head: sinus cavities flare red, mucus arrows push backward."""
    C.setup_world(sc, (0.50, 0.76, 0.95), 1.0)
    base_lights()
    H = C.build_head(None, (0, 0, 0), 2.0)
    ghost = C.sphere('GhostSkull', (0, 0, 0), (1.10, 1.02, 1.18),
                     C.mat('Ghost', (0.80, 0.90, 1.0), 0.2, alpha=0.28))
    sin_m = C.mat('Sinus', (0.95, 0.30, 0.22), 0.4)
    sins = []
    for sx in (-1, 1):
        s1 = C.sphere('SinusF%d' % sx, (0.34 * sx, 0.12, 0.52), (0.20, 0.17, 0.16), sin_m)
        s2 = C.sphere('SinusC%d' % sx, (0.55 * sx, 0.30, -0.28), (0.24, 0.20, 0.20), sin_m)
        sins += [s1, s2]
        C.key(s1, 1, scale=(0.6, 0.6, 0.6))
        C.key(s1, int(F * 0.5), scale=(1.15, 1.15, 1.15))
        C.key(s1, F, scale=(1.0, 1.0, 1.0))
        C.key(s2, 1, scale=(0.6, 0.6, 0.6))
        C.key(s2, int(F * 0.6), scale=(1.15, 1.15, 1.15))
        C.key(s2, F, scale=(1.0, 1.0, 1.0))
    muc_m = C.mat('Mucus', (0.55, 0.80, 0.25), 0.5)
    parts = C.burst_particles(None, 10, (0, 0.9, -0.2), None, muc_m, seed=23, r=0.08)
    import random
    rnd = random.Random(51)
    for p in parts:
        C.key(p, 1, loc=(rnd.uniform(-0.15, 0.15), 0.95, -0.15))
        C.key(p, int(F * 0.7), loc=(rnd.uniform(-0.6, 0.6), rnd.uniform(0.1, 0.35), rnd.uniform(-0.45, 0.35)))
        C.key(p, F, loc=(p.location.x, p.location.y, p.location.z))
    cam, _ = push_cam((0, 4.6, 0.3), (0, 4.6, 0.3), (0, 0, 0.05), 58)
    cam_drift(cam, F, (0, 4.0, 0.3))


def s10_eye(sc, F):
    """Extreme eye close-up: fine red vessels crawl, one pops."""
    C.setup_world(sc, (0.55, 0.80, 0.97), 1.0)
    base_lights()
    eye = C.sphere('BigEye', (0, 0, 1.8), (1.35, 1.35, 1.35), C.mat('EyeW', (0.98, 0.98, 0.99), 0.2))
    iris = C.sphere('Iris', (0, 1.24, 1.8), (0.52, 0.20, 0.52), C.mat('Iris', (0.35, 0.55, 0.85), 0.3))
    pupil = C.sphere('Pupil', (0, 1.42, 1.8), (0.24, 0.12, 0.24), C.mat('Pup', (0.03, 0.03, 0.03), 0.25))
    ves_m = C.mat('Vessel', (0.85, 0.15, 0.15), 0.4)
    vessels = []
    import random
    rnd = random.Random(61)
    for i in range(6):
        x = -1.0 + i * 0.38 + rnd.uniform(-0.08, 0.08)
        ln = rnd.uniform(0.5, 0.85)
        v = C.cyl('Vessel%d' % i, (x, 1.05, 1.8 + rnd.uniform(-0.45, 0.45)), 0.022, ln, ves_m,
                  rot=(math.radians(90), 0, rnd.uniform(-0.4, 0.4)))
        vessels.append(v)
        C.key(v, 1, scale=(1, 0.05, 1))
        C.key(v, int(F * (0.3 + i * 0.08)), scale=(1, 1, 1))
        C.key(v, F, scale=(1, 1, 1))
    pop_m = C.mat('Pop', (0.90, 0.10, 0.10), 0.4)
    parts = C.burst_particles(None, 7, (-0.62, 1.15, 2.25), None, pop_m, seed=29, r=0.035)
    for p in parts:
        C.key(p, 1, loc=(-0.62, 1.15, 2.25), scale=(0.01, 0.01, 0.01))
        C.key(p, int(F * 0.72), loc=(-0.62, 1.15, 2.25), scale=(0.01, 0.01, 0.01))
        C.key(p, int(F * 0.85), loc=(-0.62 + rnd.uniform(-0.3, 0.3), 1.15 + rnd.uniform(0.15, 0.5), 2.25 + rnd.uniform(-0.3, 0.3)), scale=(1, 1, 1))
        C.key(p, F, loc=(p.location.x, p.location.y, p.location.z), scale=(1, 1, 1))
    cam, _ = push_cam((0, 4.4, 1.8), (0, 4.4, 1.8), (0, 0.6, 1.8), 55)
    cam_drift(cam, F, (0, 3.9, 1.8))


def s11_throat(sc, F):
    """Neck close: translucent throat tube, a crack flashes; he grabs his neck."""
    C.setup_world(sc, (0.48, 0.74, 0.94), 1.0)
    C.stage((0.55, 0.78, 0.88))
    base_lights()
    P = C.build_human()
    tube = C.cyl('Throat', (0, 0.16, 2.30), 0.17, 0.85,
                 C.mat('ThroatM', (0.95, 0.55, 0.45), 0.4, alpha=0.6), parent=P['root'])
    crack = C.box('ThroatCrack', (0.10, 0.30, 2.35), (0.03, 0.02, 0.34),
                  C.mat('TCrack', (0.55, 0.05, 0.05), 0.5), parent=P['root'], rot=(0, 0.4, 0))
    C.key(crack, int(F * 0.45), scale=(0.01, 1, 0.01))
    C.key(crack, int(F * 0.58), scale=(1, 1, 1))
    C.key(crack, F, scale=(1, 1, 1))
    glow = C.point((0, 0.8, 2.35), 0, (1.0, 0.25, 0.15))
    C.key(glow, int(F * 0.45), loc=(0, 0.8, 2.35))
    glow.data.energy = 0
    glow.data.keyframe_insert('energy', frame=1)
    glow.data.energy = 26
    glow.data.keyframe_insert('energy', frame=int(F * 0.58))
    glow.data.energy = 18
    glow.data.keyframe_insert('energy', frame=F)
    shR, elR, _ = P['armR']
    C.key(shR, 1, rot=(0.06, 0, -0.10))
    C.key(elR, 1, rot=(0.15, 0, 0))
    C.key(shR, int(F * 0.5), rot=(1.05, 0, -0.30))
    C.key(elR, int(F * 0.5), rot=(2.05, 0, 0))
    C.key(shR, F, rot=(1.05, 0, -0.30))
    C.key(elR, F, rot=(2.05, 0, 0))
    for b in P['brows']:
        base = tuple(b.location)
        C.key(b, int(F * 0.4), loc=base)
        C.key(b, int(F * 0.58), rot=(0, 0, 0.35 if b.location.x < 0 else -0.35))
        C.key(b, F, rot=(0, 0, 0.35 if b.location.x < 0 else -0.35))
    cam, _ = push_cam((0, 4.3, 2.6), (0, 4.3, 2.6), (0, 0, 2.45), 58)
    cam_drift(cam, F, (0, 3.7, 2.55))
    C.add_blink(P, [int(F * 0.2)])


def s12_warning(sc, F):
    """He shakes his head, then points straight at the camera."""
    C.setup_world(sc, BG, 1.0)
    C.stage((0.55, 0.78, 0.88))
    base_lights()
    P = C.build_human()
    head = P['head']
    for i, f in enumerate(range(1, int(F * 0.55), 5)):
        C.key(head, f, rot=(0, 0.38 if i % 2 == 0 else -0.38, 0))
    C.key(head, int(F * 0.62), rot=(0, 0, 0))
    C.key(head, F, rot=(0, 0, 0))
    shR, elR, _ = P['armR']
    C.key(shR, 1, rot=(0.06, 0, -0.10))
    C.key(elR, 1, rot=(0.15, 0, 0))
    C.key(shR, int(F * 0.62), rot=(1.52, 0, -0.05))
    C.key(elR, int(F * 0.62), rot=(0.12, 0, 0))
    C.key(shR, F, rot=(1.52, 0, -0.05))
    C.key(elR, F, rot=(0.12, 0, 0))
    for b in P['brows']:
        C.key(b, int(F * 0.62), rot=(0, 0, 0.30 if b.location.x < 0 else -0.30))
        C.key(b, F, rot=(0, 0, 0.30 if b.location.x < 0 else -0.30))
    cam, _ = push_cam((0, 6.6, 2.9), (0, 6.6, 2.9), (0, 0, 2.5), 48)
    cam_drift(cam, F, (0, 5.6, 2.95))
    C.add_blink(P, [int(F * 0.7)])


def s13_release(sc, F):
    """Relief: big sneeze into the elbow, then a happy thumbs-up smile."""
    C.setup_world(sc, (0.66, 0.86, 0.99), 1.0)
    C.stage((0.58, 0.80, 0.88))
    base_lights()
    P = C.build_human()
    head = P['head']
    shL, elL, _ = P['armL']
    C.key(shL, 1, rot=(0.06, 0, 0.10))
    C.key(elL, 1, rot=(0.15, 0, 0))
    C.key(shL, int(F * 0.28), rot=(1.30, 0, 0.55))
    C.key(elL, int(F * 0.28), rot=(2.15, 0, 0))
    C.key(head, int(F * 0.28), rot=(-0.10, 0, 0))
    C.key(head, int(F * 0.40), rot=(0.38, 0, 0))
    C.key(head, int(F * 0.52), rot=(0.05, 0, 0))
    air_m = C.mat('Air', (0.80, 0.94, 1.0), 0.3, alpha=0.8)
    parts = C.burst_particles(None, 12, (0.25, 0.75, 2.95), None, air_m, seed=37, r=0.045)
    import random
    rnd = random.Random(71)
    for p in parts:
        C.key(p, int(F * 0.38), loc=(0.05, 0.55, 2.98), scale=(0.1, 0.1, 0.1))
        C.key(p, int(F * 0.50), loc=(0.30 + rnd.uniform(-0.15, 0.3), 0.85 + rnd.uniform(-0.1, 0.25), 2.95 + rnd.uniform(-0.2, 0.2)), scale=(1, 1, 1))
        C.key(p, int(F * 0.62), loc=(0.35, 0.95, 2.95), scale=(0.1, 0.1, 0.1))
    C.key(shL, int(F * 0.66), rot=(0.30, 0, 0.85))
    C.key(elL, int(F * 0.66), rot=(0.25, 0, 0))
    C.key(shL, F, rot=(0.30, 0, 0.85))
    C.key(elL, F, rot=(0.25, 0, 0))
    mouth = P['mouth']
    C.key(mouth, int(F * 0.6), scale=(1, 1, 1))
    C.key(mouth, int(F * 0.75), scale=(1.6, 1, 1.6))
    C.key(mouth, F, scale=(1.6, 1, 1.6))
    cam, _ = push_cam((0, 6.8, 2.9), (0, 6.8, 2.9), (0, 0, 2.45), 48)
    cam_drift(cam, F, (0, 6.0, 2.95))
    C.add_blink(P, [int(F * 0.18), int(F * 0.8)])


BUILDERS = [s00_hook, s01_lungs, s02_speed, s03_clean, s04_pinch, s05_trapped,
            s06_gauge, s07_ear_path, s08_eardrum, s09_sinus, s10_eye,
            s11_throat, s12_warning, s13_release]


def main():
    with open(os.path.join(PROJECT, 'durations.json'), encoding='utf-8') as f:
        durs = [l['duration'] for l in json.load(f)['lines']]
    assert len(durs) == len(BUILDERS), (len(durs), len(BUILDERS))
    entries = []
    for i, build in enumerate(BUILDERS):
        dur = durs[i] + 0.35
        print('=== segment %02d (%.2fs) %s' % (i, dur, build.__name__))
        entries.append(C.render_segment(PROJECT, i, dur, build, W, H, FPS, line=i))
    with open(os.path.join(PROJECT, 'scenes.json'), 'w') as f:
        json.dump({'scenes': entries}, f, indent=1)
    print('contoh1 scenes done:', len(entries))


main()
