"""Contoh 4 - Garis Pustaka-style story Short: 'Kasir Warung Dituduh Mencuri'
Vertical 1440x2560, 24fps. Chibi 3D characters with flat 2D faces, warm
coffee-stall (warung kopi) interior, static medium shots with HARD CUTS
(one scene per narration sentence), expression swaps instead of lip-sync,
and a close-up of the evidence (receipt pile + handwritten note) as the
plot-twist device. Karaoke word subtitles are added later by assemble.py
(config subtitle_mode=karaoke, timings from tts.py word boundaries).
Original story + characters (Dodi the cashier, Pak Rahman the owner,
Bu Sari the customer) - style/rhythm reference only, nothing copied.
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
# VIVID palette revision (user, 2026-12-10: "warna lebih hidup lagi") —
# deeper saturation everywhere, warmer wood, bolder character colours;
# skin tones only warmed a touch so faces stay natural.
WOOD = (0.52, 0.26, 0.10)
WOOD_LIGHT = (0.68, 0.40, 0.16)
TEAL = (0.02, 0.45, 0.38)
TEAL_DARK = (0.01, 0.36, 0.31)
PAPER = (0.98, 0.96, 0.90)
NOTE_YELLOW = (1.0, 0.82, 0.28)
INK = (0.15, 0.13, 0.12)
INK_BLUE = (0.05, 0.12, 0.75)


def lights():
    C.sun((5, 7, 11), 3.0, color=(1.0, 0.90, 0.74))
    C.area((-6, 9, 5), (0, 0, 1.2), 780, 8.0, (1.0, 0.87, 0.68))
    C.area((6, 5, 3), (0, 0, 1.2), 280, 6.0, (1.0, 0.82, 0.58))


def text_flat(body, loc, size, color=INK, bold=True):
    """Flat text lying on a paper (readable from a high front camera).
    Text plane is XY with its top toward -Y (away from camera)."""
    try:
        bpy.ops.object.text_add(location=(0, 0, 0))
        o = bpy.context.active_object
        o.name = 'Txt'
        o.data.body = body
        o.data.size = size
        o.data.align_x = 'CENTER'
        o.data.align_y = 'CENTER'
        o.data.extrude = 0.002
        fp = os.path.expanduser('~/.fonts/Poppins-Bold.ttf' if bold
                                else '~/.fonts/Poppins-Regular.ttf')
        if os.path.exists(fp):
            try:
                o.data.font = bpy.data.fonts.load(fp)
            except Exception:
                pass
        o.data.materials.append(C.mat('TxtMat', color, 0.6))
        o.location = loc
        # Verified by local test render: flat text must be turned 180 degrees
        # in its plane or it reads upside-down from the front camera.
        o.rotation_euler = (0, 0, math.pi)
        return o
    except Exception:
        return None


def money_stack(loc, rot_z=0.0):
    g = C.box('MoneyStack', loc, (0.30, 0.20, 0.045),
              C.mat('Money', (0.25, 0.80, 0.30), 0.7), rot=(0, 0, rot_z))
    C.box('MoneyBand', loc, (0.10, 0.205, 0.048),
          C.mat('MoneyBand', (0.98, 0.85, 0.45), 0.7), rot=(0, 0, rot_z))
    return g


def warung():
    """Warm coffee-stall interior. Returns refs to key props."""
    R = {}
    C.stage((0.55, 0.32, 0.14))
    C.box('BackWall', (0, -3.4, 4.0), (18, 0.3, 8), C.mat('WallTeal', TEAL, 0.95))
    C.box('Wainscot', (0, -3.22, 0.55), (18, 0.34, 1.1), C.mat('WoodDark', (0.40, 0.20, 0.07), 0.9))
    C.box('SideWallL', (-6.4, 1.0, 4.0), (0.3, 12, 8), C.mat('WallTealD', TEAL_DARK, 0.95))
    C.box('SideWallR', (6.4, 1.0, 4.0), (0.3, 12, 8), C.mat('WallTealD2', TEAL_DARK, 0.95))
    # banner sign (decorative blocks, no text)
    C.box('Banner', (0, -3.2, 5.3), (3.8, 0.06, 0.85), C.mat('Banner', (0.95, 0.30, 0.06), 0.7))
    C.box('BannerIn', (0, -3.16, 5.3), (3.4, 0.06, 0.55), C.mat('BannerIn', (1.0, 0.88, 0.60), 0.7))
    # shelves + jars on the back wall
    shelf_m = C.mat('Shelf', WOOD, 0.85)
    jar_cols = [(0.95, 0.22, 0.10), (0.10, 0.45, 0.95), (1.0, 0.70, 0.05),
                (0.15, 0.75, 0.30), (0.90, 0.25, 0.60)]
    for si, sz in enumerate((3.05, 3.85)):
        C.box('Shelf%d' % si, (-1.8, -3.12, sz), (3.6, 0.5, 0.06), shelf_m)
        for i in range(5):
            jm = C.mat('Jar%d_%d' % (si, i), jar_cols[(i + si) % 5], 0.35)
            C.cyl('Jar%d_%d' % (si, i), (-3.15 + i * 0.68, -3.12, sz + 0.20),
                  0.11, 0.34, jm)
            C.cyl('JarLid%d_%d' % (si, i), (-3.15 + i * 0.68, -3.12, sz + 0.39),
                  0.115, 0.04, C.mat('Lid', (0.35, 0.20, 0.08), 0.6))
    # menu board with chalk lines
    C.box('MenuBoard', (2.9, -3.18, 3.6), (2.4, 0.07, 1.3), C.mat('Board', (0.16, 0.12, 0.09), 0.9))
    for i in range(4):
        C.box('MenuLine%d' % i, (2.9, -3.13, 3.28 + i * 0.22), (1.9, 0.02, 0.08),
              C.mat('Chalk', (0.92, 0.90, 0.82), 0.9))
    # hanging lamps
    for i, lx in enumerate((-2.2, 0.0, 2.2)):
        C.cyl('Cord%d' % i, (lx, 0.6, 5.6), 0.02, 1.6, C.mat('Cord', (0.10, 0.08, 0.06), 0.8))
        C.cone('Shade%d' % i, (lx, 0.6, 4.72), 0.36, 0.10, 0.32,
               C.mat('Shade', (1.0, 0.50, 0.05), 0.5))
        C.sphere('Bulb%d' % i, (lx, 0.6, 4.58), (0.07, 0.07, 0.07),
                 C.mat('Bulb', (1.0, 0.80, 0.40), 0.2))
        C.point((lx, 0.6, 4.35), 80, (1.0, 0.72, 0.38))
    # counter
    C.box('Counter', (0, 0.55, 0.51), (5.6, 1.0, 1.02), C.mat('Counter', WOOD, 0.85))
    C.box('CounterPanel', (0, 1.06, 0.50), (5.0, 0.06, 0.70), C.mat('CounterD', (0.40, 0.20, 0.07), 0.9))
    C.box('CounterTop', (0, 0.55, 1.055), (5.9, 1.25, 0.07), C.mat('CounterTop', WOOD_LIGHT, 0.7))
    # stools in front of the counter
    for i, sx in enumerate((-1.8, 0.0, 1.8)):
        C.cyl('StoolSeat%d' % i, (sx, 1.95, 0.78), 0.26, 0.07, C.mat('Stool', WOOD_LIGHT, 0.7))
        C.cyl('StoolLeg%d' % i, (sx, 1.95, 0.39), 0.05, 0.75, C.mat('StoolLeg', (0.35, 0.20, 0.08), 0.8))
    # cups on the counter
    for i, (cx, cc) in enumerate((( -1.6, (0.95, 0.95, 0.95)), (-1.35, (0.95, 0.12, 0.08)),
                                  (2.1, (0.95, 0.95, 0.95)))):
        C.cyl('Cup%d' % i, (cx, 0.75, 1.135), 0.055, 0.09, C.mat('Cup%d' % i, cc, 0.4))
    # cash drawer unit on the counter (in front of the cashier spot x=0.85)
    C.box('Drawer', (0.85, 0.38, 1.13), (0.95, 0.55, 0.16), C.mat('DrawerM', (0.16, 0.35, 0.38), 0.6))
    C.box('DrawerHandle', (0.85, 0.665, 1.13), (0.30, 0.03, 0.035), C.mat('Handle', (0.65, 0.60, 0.55), 0.35))
    money_stack((0.66, 0.34, 1.235), 0.08)
    money_stack((1.04, 0.34, 1.235), -0.06)
    R['drawer'] = (0.85, 0.38, 1.13)
    # receipt pile + handwritten note on the counter
    for i in range(3):
        C.box('Struk%d' % i, (0.30, 0.40, 1.098 + i * 0.007), (0.50, 0.36, 0.008),
              C.mat('Paper', PAPER, 0.9), rot=(0, 0, 0.14 - i * 0.13))
    C.box('NoteSmall', (0.30, 0.40, 1.122), (0.40, 0.28, 0.008),
          C.mat('NoteM', NOTE_YELLOW, 0.9), rot=(0, 0, 0.10))
    R['pile'] = (0.30, 0.40, 1.10)
    # Bu Sari's side table
    C.box('SideTableTop', (2.6, 1.5, 0.74), (1.25, 0.85, 0.06), C.mat('TableTop', WOOD_LIGHT, 0.7))
    C.box('SideTableLeg', (2.6, 1.5, 0.37), (0.12, 0.12, 0.74), C.mat('TableLeg', WOOD, 0.85))
    C.cyl('SariCup', (2.35, 1.35, 0.815), 0.055, 0.09, C.mat('SariCup', (0.95, 0.95, 0.95), 0.4))
    return R


# ---------------------------------------------------------------- characters
def dodi():
    return C.build_chibi('D', skin=(0.97, 0.75, 0.56), shirt=(0.04, 0.32, 0.95),
                         pants=(0.13, 0.16, 0.38), hair=(0.10, 0.07, 0.05),
                         hair_style='cap', apron=(0.98, 0.90, 0.70))


def rahman():
    return C.build_chibi('R', skin=(0.90, 0.64, 0.44), shirt=(0.80, 0.30, 0.08),
                         pants=(0.30, 0.20, 0.12), hair=(0.62, 0.60, 0.58),
                         hair_style='cap', mustache=True, torso_scale=1.18)


def sari():
    return C.build_chibi('S', skin=(0.97, 0.77, 0.59), shirt=(0.96, 0.22, 0.48),
                         pants=(0.45, 0.15, 0.45), hair=(0.25, 0.13, 0.08),
                         hair_style='long')


def place(P, x, y, rotz=0.0):
    P['root'].location = (x, y, 0)
    P['root'].rotation_euler = (0, 0, rotz)
    return P


def pose_arm(P, side, sh_rot, el_rot, frame=1):
    sh, el, _ = P['arm' + side]
    C.key(sh, frame, rot=sh_rot)
    C.key(el, frame, rot=el_rot)


def cam_static(loc, target, lens=50):
    cam, _ = C.make_camera(loc, target, lens)
    return cam


def cam_push(loc_a, loc_b, target, frames, lens=55):
    cam, _ = C.make_camera(loc_a, target, lens)
    C.key(cam, 1, loc=loc_a)
    C.key(cam, frames, loc=loc_b)
    return cam


def base(sc):
    C.setup_world(sc, (0.38, 0.24, 0.13), 0.9)
    # Vivid grade: AgX (Blender 4.2 default) washes saturation out; Filmic
    # with a punchy look keeps the warm warung colours alive on phone screens.
    try:
        vs = sc.view_settings
        vs.view_transform = 'Filmic'
        vs.look = 'Medium High Contrast'
        vs.exposure = 0.1
    except Exception:
        pass
    R = warung()
    lights()
    return R


# ---------------------------------------------------------------- scenes
def s00_hook(sc, F):
    """L1 hook: two-shot, owner points accusingly at the shocked cashier."""
    base(sc)
    D = place(dodi(), 0.85, -0.55)
    C.apply_expression(D, 'kaget', 1)
    R = place(rahman(), -1.30, 2.15, -0.55)
    C.apply_expression(R, 'kesal', 1)
    pose_arm(R, 'R', (1.35, 0, 0.15), (0.15, 0, 0))
    pose_arm(D, 'L', (0.25, 0, 0.15), (0.30, 0, 0))
    pose_arm(D, 'R', (0.25, 0, -0.15), (0.30, 0, 0))
    C.add_blink(D, [int(F * 0.4)])
    C.add_blink(R, [int(F * 0.6)])
    cam_static((0.0, 7.6, 2.55), (-0.2, 0.1, 1.32), 42)


def s01_counting(sc, F):
    """L2: owner alone at the drawer, counting twice; calm -> annoyed."""
    base(sc)
    R = place(rahman(), 0.85, -0.55)
    C.apply_expression(R, 'datar', 1)
    C.apply_expression(R, 'kesal', int(F * 0.60))
    C.key(R['head'], 1, rot=(-0.26, 0, 0))
    C.key(R['head'], F, rot=(-0.26, 0, 0))
    pose_arm(R, 'L', (0.70, 0, 0.25), (0.50, 0, 0))
    pose_arm(R, 'R', (0.70, 0, -0.25), (0.50, 0, 0))
    C.add_blink(R, [int(F * 0.3), int(F * 0.8)])
    cam_static((0.85, 4.6, 2.0), (0.85, 0, 1.25), 50)


def s02_drawer(sc, F):
    """L3: close-up of the open drawer - only two money stacks left."""
    base(sc)
    R = place(rahman(), 0.85, -0.55)
    C.apply_expression(R, 'kesal', 1)
    C.key(R['head'], 1, rot=(-0.30, 0, 0))
    pose_arm(R, 'L', (1.00, 0, 0.30), (0.35, 0, 0))
    pose_arm(R, 'R', (1.00, 0, -0.30), (0.35, 0, 0))
    cam_push((0.85, 2.7, 2.0), (0.85, 2.45, 1.9), (0.85, 0.35, 1.15), F, 55)


def s03_accuse(sc, F):
    """L4: two-shot from the other side; owner points, Dodi goes flat."""
    base(sc)
    D = place(dodi(), 0.85, -0.55)
    C.apply_expression(D, 'datar', 1)
    R = place(rahman(), -1.30, 2.15, -0.55)
    C.apply_expression(R, 'kesal', 1)
    pose_arm(R, 'R', (1.35, 0, 0.15), (0.15, 0, 0))
    C.key(R['head'], int(F * 0.5), rot=(0, 0, 0))
    C.key(R['head'], int(F * 0.58), rot=(0.06, 0, 0))
    C.key(R['head'], int(F * 0.66), rot=(0, 0, 0))
    C.add_blink(D, [int(F * 0.5)])
    cam_static((-0.2, 7.6, 2.55), (-0.2, 0.1, 1.32), 42)


def s04_silent(sc, F):
    """L5: Dodi close-up - silent, head bowing, holding back tears."""
    base(sc)
    D = place(dodi(), 0.0, -0.30)
    C.apply_expression(D, 'sedih', 1)
    C.key(D['head'], 1, rot=(-0.10, 0, 0))
    C.key(D['head'], int(F * 0.55), rot=(-0.30, 0, 0))
    C.key(D['head'], F, rot=(-0.30, 0, 0))
    C.add_blink(D, [int(F * 0.30), int(F * 0.75)])
    cam_static((0, 3.4, 2.2), (0, 0, 1.55), 52)


def s05_could_argue(sc, F):
    """L6: Dodi medium - a slow head shake; hands half-rise, then drop."""
    base(sc)
    D = place(dodi(), 0.0, -0.30)
    C.apply_expression(D, 'datar', 1)
    for frac, ry in ((0.05, 0.0), (0.35, 0.14), (0.65, -0.14), (0.95, 0.0)):
        C.key(D['head'], max(1, int(F * frac)), rot=(0, ry, 0))
    shL, elL, _ = D['armL']
    shR, elR, _ = D['armR']
    for sh, el, sgn in ((shL, elL, 1), (shR, elR, -1)):
        C.key(sh, 1, rot=(0.05, 0, 0.08 * sgn))
        C.key(el, 1, rot=(0.10, 0, 0))
        C.key(sh, int(F * 0.35), rot=(0.38, 0, 0.20 * sgn))
        C.key(el, int(F * 0.35), rot=(0.45, 0, 0))
        C.key(sh, int(F * 0.75), rot=(0.05, 0, 0.08 * sgn))
        C.key(el, int(F * 0.75), rot=(0.10, 0, 0))
    C.add_blink(D, [int(F * 0.5)])
    cam_static((0, 4.6, 2.1), (0, 0, 1.35), 48)


def s06_sari(sc, F):
    """L7: Bu Sari at her table, sipping coffee, glancing with suspicion."""
    base(sc)
    S = place(sari(), 2.6, 0.72)
    C.apply_expression(S, 'curiga', 1)
    C.key(S['head'], 1, rot=(0, 0, 0))
    C.key(S['head'], int(F * 0.40), rot=(0, -0.32, 0))
    C.key(S['head'], F, rot=(0, -0.32, 0))
    pose_arm(S, 'R', (0.55, 0, -0.30), (0.85, 0, 0))
    C.add_blink(S, [int(F * 0.25), int(F * 0.7)])
    cam_static((2.3, 4.8, 2.0), (2.45, 0.3, 1.30), 50)


def s07_fired(sc, F):
    """L8: wide - Dodi holds his bag, head bowed; owner stands arms akimbo."""
    base(sc)
    D = place(dodi(), -1.7, 0.95)
    C.apply_expression(D, 'sedih', 1)
    C.key(D['head'], 1, rot=(-0.28, 0, 0))
    bag = C.box('Bag', (-2.25, 1.05, 0.62), (0.42, 0.22, 0.55),
                C.mat('BagM', (0.45, 0.15, 0.55), 0.8))
    pose_arm(D, 'L', (0.30, 0, 0.30), (0.25, 0, 0))
    R = place(rahman(), 1.45, 2.15, 0.55)
    C.apply_expression(R, 'kesal', 1)
    pose_arm(R, 'L', (0.10, 0, 0.55), (0.90, 0, -0.40))
    pose_arm(R, 'R', (0.10, 0, -0.55), (0.90, 0, 0.40))
    S = place(sari(), 2.6, 0.72)
    C.apply_expression(S, 'datar', 1)
    C.add_blink(D, [int(F * 0.45)])
    cam_static((0, 7.8, 2.6), (0, 0, 1.25), 40)


def s08_point_struk(sc, F):
    """L9: Dodi calmly points down at the receipt pile inside the drawer."""
    base(sc)
    D = place(dodi(), 0.85, -0.55)
    C.apply_expression(D, 'tenang', 1)
    pose_arm(D, 'R', (0.85, 0, -0.30), (0.20, 0, 0))
    R = place(rahman(), -1.30, 2.15, -0.55)
    C.apply_expression(R, 'datar', 1)
    C.key(R['head'], 1, rot=(0, 0, 0))
    C.key(R['head'], int(F * 0.45), rot=(-0.18, 0, 0))
    C.key(R['head'], F, rot=(-0.18, 0, 0))
    C.add_blink(R, [int(F * 0.6)])
    cam_static((0.1, 7.3, 2.5), (0.0, 0.15, 1.28), 44)


def s09_struk(sc, F):
    """L10: close-up - receipt pile with the yellow note slipped on top."""
    base(sc)
    C.box('StrukBig', (-1.05, 0.45, 1.098), (0.66, 0.52, 0.010),
          C.mat('PaperBig', PAPER, 0.9), rot=(0, 0, 0.05))
    lines = [('WARUNG KOPI BERKAH', 0.085, True),
             ('Kopi tubruk x12   60.000', 0.058, False),
             ('Gorengan x20   40.000', 0.058, False),
             ('Gula 2 kg   30.000', 0.058, False),
             ('Susu + telur   85.000', 0.058, False),
             ('TOTAL   215.000', 0.066, True)]
    for i, (txt, size, bold) in enumerate(lines):
        text_flat(txt, (-1.05, 0.235 + i * 0.082, 1.108), size, INK, bold)
    C.box('NoteBig', (-0.30, 0.52, 1.102), (0.52, 0.38, 0.010),
          C.mat('NoteBigM', NOTE_YELLOW, 0.9), rot=(0, 0, -0.08))
    text_flat('Uang laci 200.000', (-0.30, 0.435, 1.112), 0.056, INK_BLUE, True)
    text_flat('buat obat istri', (-0.30, 0.525, 1.112), 0.056, INK_BLUE, False)
    cam_push((-0.65, 2.35, 2.55), (-0.65, 2.05, 2.30), (-0.65, 0.45, 1.08), F, 56)


def s10_note(sc, F):
    """L11: extreme close-up of the note - the twist, fully readable."""
    base(sc)
    C.box('NoteHuge', (-0.55, 0.48, 1.098), (1.10, 0.78, 0.012),
          C.mat('NoteHugeM', NOTE_YELLOW, 0.9), rot=(0, 0, 0.03))
    text_flat('Uang laci Rp200.000', (-0.55, 0.24, 1.110), 0.115, INK_BLUE, True)
    text_flat('buat obat istri.', (-0.55, 0.45, 1.110), 0.105, INK_BLUE, False)
    text_flat('Nanti kuganti.', (-0.55, 0.64, 1.110), 0.095, INK_BLUE, False)
    text_flat('- Rahman', (-0.37, 0.80, 1.110), 0.080, INK_BLUE, False)
    cam_push((-0.55, 1.95, 2.20), (-0.55, 1.75, 2.05), (-0.55, 0.44, 1.05), F, 58)


def s11_owner_realizes(sc, F):
    """L12: owner close-up - shock, then regret; hand rises to his forehead."""
    base(sc)
    R = place(rahman(), 0.0, -0.30)
    C.apply_expression(R, 'kaget', 1)
    C.apply_expression(R, 'menyesal', int(F * 0.50))
    shR, elR, _ = R['armR']
    C.key(shR, 1, rot=(0.08, 0, -0.10))
    C.key(elR, 1, rot=(0.12, 0, 0))
    C.key(shR, int(F * 0.55), rot=(2.30, 0, -0.45))
    C.key(elR, int(F * 0.55), rot=(0.85, 0, 0))
    C.key(shR, F, rot=(2.30, 0, -0.45))
    C.key(elR, F, rot=(0.85, 0, 0))
    C.key(R['head'], int(F * 0.55), rot=(0, 0, 0))
    C.key(R['head'], int(F * 0.80), rot=(-0.22, 0, 0))
    C.key(R['head'], F, rot=(-0.22, 0, 0))
    C.add_blink(R, [int(F * 0.3)])
    cam_static((0, 3.4, 2.2), (0, 0, 1.55), 52)


def s12_salary(sc, F):
    """L13: close-up - Dodi's hand lays his own money into the drawer,
    his salary envelope beside it."""
    base(sc)
    D = place(dodi(), 0.85, -0.55)
    C.apply_expression(D, 'tenang', 1)
    shR, elR, handR = D['armR']
    C.key(shR, 1, rot=(1.05, 0, -0.30))
    C.key(elR, 1, rot=(0.30, 0, 0))
    C.key(shR, int(F * 0.45), rot=(1.20, 0, -0.22))
    C.key(elR, int(F * 0.45), rot=(0.38, 0, 0))
    C.key(shR, F, rot=(1.20, 0, -0.22))
    C.key(elR, F, rot=(0.38, 0, 0))
    env = C.box('Envelope', (1.62, 0.48, 1.098), (0.52, 0.34, 0.010),
                C.mat('EnvM', (0.97, 0.96, 0.94), 0.9), rot=(0, 0, 0.18))
    text_flat('GAJI DODI', (1.62, 0.48, 1.108), 0.075, INK, True)
    cam_static((1.75, 2.45, 1.95), (0.90, 0.35, 1.16), 55)


def s13_apology(sc, F):
    """L14: warm finale - owner holds Dodi's hands; everyone smiles."""
    base(sc)
    D = place(dodi(), 0.85, -0.55)
    C.apply_expression(D, 'senyum_lebar', 1)
    pose_arm(D, 'L', (0.80, 0, 0.20), (0.25, 0, 0))
    pose_arm(D, 'R', (0.80, 0, -0.20), (0.25, 0, 0))
    R = place(rahman(), -0.75, 2.00, -0.50)
    C.apply_expression(R, 'lega', 1)
    pose_arm(R, 'L', (1.05, 0, -0.25), (0.30, 0, 0))
    pose_arm(R, 'R', (1.05, 0, 0.25), (0.30, 0, 0))
    C.key(R['head'], 1, rot=(-0.12, 0, 0))
    C.key(R['head'], int(F * 0.5), rot=(-0.20, 0, 0))
    C.key(R['head'], F, rot=(-0.12, 0, 0))
    S = place(sari(), 2.6, 0.72)
    C.apply_expression(S, 'senyum', 1)
    C.add_blink(D, [int(F * 0.35)])
    C.add_blink(R, [int(F * 0.55)])
    C.add_blink(S, [int(F * 0.7)])
    cam_static((0.2, 7.5, 2.6), (0, 0.1, 1.32), 42)


BUILDERS = [s00_hook, s01_counting, s02_drawer, s03_accuse, s04_silent,
            s05_could_argue, s06_sari, s07_fired, s08_point_struk, s09_struk,
            s10_note, s11_owner_realizes, s12_salary, s13_apology]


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
    print('contoh4 scenes done:', len(entries))


main()
