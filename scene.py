"""Kids 3D scene generator — genuine procedural Blender animation.

Every shot is built in 3D space: a rounded animal character (or a big 3D
prop for letter/number/object glyphs) moves, bounces, walks, spins and
reacts while the camera dollies/orbits. No still images, no zoompan.

Usage (inside Blender):
  blender -b -noaudio --python scene.py -- <manifest.json> <video-slug>
Env SHOT_ONLY="a-b" renders only shots a..b (matrix parallel rendering).
Output: out/<slug>/sNNN.mp4 next to the manifest.
"""
import bpy, json, math, os, random, shutil, subprocess, sys

FPS = 12
argv = sys.argv[sys.argv.index('--') + 1:]
MANIFEST = os.path.abspath(argv[0])
SLUG = argv[1]
BASE = os.path.dirname(MANIFEST)
VIDEO = [v for v in json.load(open(MANIFEST))['videos'] if v['slug'] == SLUG][0]

# ---------------------------------------------------------------- materials
_mats = {}
def mat(name, color, rough=0.55, emit=0.0):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*color, 1.0)
    bsdf.inputs['Roughness'].default_value = rough
    if emit:
        try:
            bsdf.inputs['Emission Color'].default_value = (*color, 1.0)
            bsdf.inputs['Emission Strength'].default_value = emit
        except Exception:
            pass
    _mats[name] = m
    return m

WHITE = lambda: mat('white', (1, 1, 1), 0.4)
BLACK = lambda: mat('black', (0.05, 0.05, 0.08), 0.4)
PINK = lambda: mat('pink', (1.0, 0.55, 0.65), 0.5)

def _fin(o, name, parent, loc, rot, scale, material):
    o.name = name
    if parent:
        o.parent = parent
    o.location = loc
    if rot:
        o.rotation_euler = rot
    if scale:
        o.scale = scale
    if material and o.data and hasattr(o.data, 'materials'):
        o.data.materials.append(material)
    return o

def sphere(name, loc, radii, material, parent=None, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, location=(0, 0, 0))
    o = bpy.context.active_object
    for p in o.data.polygons:
        p.use_smooth = True
    return _fin(o, name, parent, loc, rot, radii, material)

def box(name, loc, dims, material, parent=None, rot=None):
    bpy.ops.mesh.primitive_cube_add(location=(0, 0, 0))
    o = bpy.context.active_object
    return _fin(o, name, parent, loc, rot, (dims[0] / 2, dims[1] / 2, dims[2] / 2), material)

def cyl(name, loc, radius, depth, material, parent=None, rot=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=radius, depth=depth, location=(0, 0, 0))
    o = bpy.context.active_object
    for p in o.data.polygons:
        p.use_smooth = True
    return _fin(o, name, parent, loc, rot, None, material)

def cone(name, loc, r1, r2, depth, material, parent=None, rot=None):
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=r1, radius2=r2, depth=depth, location=(0, 0, 0))
    o = bpy.context.active_object
    for p in o.data.polygons:
        p.use_smooth = True
    return _fin(o, name, parent, loc, rot, None, material)

def torus(name, loc, major, minor, material, parent=None, rot=None):
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=8,
                                     major_radius=major, minor_radius=minor, location=(0, 0, 0))
    o = bpy.context.active_object
    for p in o.data.polygons:
        p.use_smooth = True
    return _fin(o, name, parent, loc, rot, None, material)

def empty(name, parent=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    if parent:
        o.parent = parent
    o.location = loc
    return o

def text3d(name, body, loc, size, material, parent=None, rot=(math.radians(90), 0, 0), align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.align_x = align
    cu.align_y = 'CENTER'
    cu.size = size
    cu.extrude = size * 0.16
    cu.bevel_depth = size * 0.02
    for p in ('~/.fonts/Poppins-Bold.ttf', '/usr/share/fonts/truetype/poppins/Poppins-Bold.ttf'):
        p = os.path.expanduser(p)
        if os.path.exists(p):
            try:
                cu.font = bpy.data.fonts.load(p)
            except Exception:
                pass
            break
    o = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(o)
    return _fin(o, name, parent, loc, rot, None, material)

def key(o, frame, loc=None, rot=None, scale=None):
    if loc is not None:
        o.location = loc
        o.keyframe_insert('location', frame=frame)
    if rot is not None:
        o.rotation_euler = rot
        o.keyframe_insert('rotation_euler', frame=frame)
    if scale is not None:
        o.scale = scale
        o.keyframe_insert('scale', frame=frame)

# ---------------------------------------------------------------- palettes
PALETTES = [
    dict(sky=(0.45, 0.78, 1.0), ground=(0.35, 0.80, 0.38), hill=(0.25, 0.68, 0.34), accent=(1.0, 0.55, 0.15)),
    dict(sky=(0.55, 0.85, 1.0), ground=(0.98, 0.85, 0.45), hill=(0.95, 0.70, 0.30), accent=(0.90, 0.25, 0.45)),
    dict(sky=(0.70, 0.60, 1.0), ground=(0.40, 0.85, 0.60), hill=(0.30, 0.72, 0.50), accent=(1.0, 0.80, 0.20)),
    dict(sky=(0.40, 0.85, 0.90), ground=(0.55, 0.90, 0.45), hill=(0.38, 0.78, 0.38), accent=(0.95, 0.35, 0.30)),
    dict(sky=(1.0, 0.75, 0.55), ground=(0.45, 0.82, 0.42), hill=(0.33, 0.70, 0.36), accent=(0.25, 0.55, 0.95)),
    dict(sky=(0.25, 0.35, 0.75), ground=(0.30, 0.55, 0.45), hill=(0.22, 0.45, 0.38), accent=(1.0, 0.85, 0.35)),
]

SPECIES = {
    'cat':      dict(body=(1.0, 0.62, 0.25), belly=(1.0, 0.88, 0.70), ears='point', tail='long', muzzle=0.55),
    'dog':      dict(body=(0.85, 0.60, 0.35), belly=(1.0, 0.90, 0.75), ears='flop', tail='wag', muzzle=0.8),
    'bunny':    dict(body=(0.92, 0.92, 0.96), belly=(1, 1, 1), ears='long', tail='puff', muzzle=0.45),
    'pig':      dict(body=(1.0, 0.65, 0.72), belly=(1.0, 0.80, 0.85), ears='point', tail='curl', muzzle=0.7),
    'elephant': dict(body=(0.62, 0.68, 0.85), belly=(0.80, 0.85, 0.95), ears='big', tail='long', muzzle=0.4, trunk=True),
    'monkey':   dict(body=(0.62, 0.42, 0.28), belly=(0.95, 0.80, 0.60), ears='round', tail='curl', muzzle=0.7),
    'lion':     dict(body=(0.98, 0.72, 0.30), belly=(1.0, 0.90, 0.70), ears='round', tail='long', muzzle=0.65, mane=True),
    'lemur':    dict(body=(0.75, 0.78, 0.85), belly=(1, 1, 1), ears='point', tail='stripe', muzzle=0.55),
    'lizard':   dict(body=(0.45, 0.75, 0.40), belly=(0.85, 0.95, 0.60), ears='none', tail='long', muzzle=0.9),
    'kangaroo': dict(body=(0.85, 0.62, 0.42), belly=(1.0, 0.88, 0.70), ears='long', tail='long', muzzle=0.65),
    'bird':     dict(body=(0.30, 0.60, 0.95), belly=(0.85, 0.93, 1.0), ears='none', tail='feather', muzzle=0.3, beak=True, wings=True),
    'parrot':   dict(body=(0.25, 0.80, 0.40), belly=(1.0, 0.90, 0.40), ears='crest', tail='feather', muzzle=0.3, beak=True, wings=True),
    'owl':      dict(body=(0.62, 0.45, 0.75), belly=(0.92, 0.85, 1.0), ears='point', tail='feather', muzzle=0.3, beak=True, wings=True, bigeyes=True),
    'butterfly':dict(body=(0.95, 0.45, 0.75), belly=(1.0, 0.80, 0.90), ears='antenna', tail='none', muzzle=0.3, wings='big'),
    'fish':     dict(body=(1.0, 0.55, 0.25), belly=(1.0, 0.85, 0.60), ears='none', tail='fin', muzzle=0.4, fins=True),
    'dolphin':  dict(body=(0.45, 0.70, 0.95), belly=(0.90, 0.96, 1.0), ears='none', tail='fin', muzzle=0.8, fins=True),
    'octopus':  dict(body=(0.85, 0.45, 0.85), belly=(1.0, 0.80, 1.0), ears='none', tail='none', muzzle=0.35, tentacles=True),
    'tortoise': dict(body=(0.55, 0.80, 0.45), belly=(0.95, 0.90, 0.65), ears='none', tail='none', muzzle=0.5, shell=True),
}

def build_animal(species, scale=1.0):
    """Rounded 3D cartoon animal facing +Y... camera looks from -Y, so face -Y."""
    sp = SPECIES.get(species, SPECIES['cat'])
    root = empty('Hero')
    body_m = mat('body_' + species, sp['body'])
    belly_m = mat('belly_' + species, sp['belly'])
    parts = {'root': root}
    body = sphere('Body', (0, 0, 0.95), (0.62, 0.55, 0.72), body_m, root)
    sphere('Belly', (0, -0.38, 0.88), (0.42, 0.30, 0.52), belly_m, root)
    parts['body'] = body
    head = empty('Head', root, (0, 0, 1.95))
    parts['head'] = head
    sphere('Skull', (0, 0, 0), (0.58, 0.52, 0.55), body_m, head)
    if sp.get('mane'):
        torus('Mane', (0, 0.18, 0), 0.62, 0.30, mat('mane', (0.90, 0.45, 0.15)), head, (0, 0, 0))
    mz = sp['muzzle']
    sphere('Muzzle', (0, -0.42, -0.16), (0.30 * mz + 0.12, 0.26, 0.22), belly_m, head)
    sphere('Nose', (0, -0.66, -0.08), (0.11, 0.08, 0.08), PINK(), head)
    er = 0.20 if sp.get('bigeyes') else 0.135
    for sx in (-1, 1):
        sphere('EyeW', (0.24 * sx, -0.44, 0.16), (er, er * 0.7, er * 1.25), WHITE(), head)
        sphere('EyeB', (0.24 * sx, -0.54, 0.16), (er * 0.55, er * 0.4, er * 0.7), BLACK(), head)
        sphere('Cheek', (0.40 * sx, -0.40, -0.12), (0.13, 0.08, 0.10), PINK(), head)
    ears = sp['ears']
    parts['ears'] = []
    for sx in (-1, 1):
        if ears == 'point':
            e = cone('Ear', (0.34 * sx, 0, 0.52), 0.20, 0.02, 0.45, body_m, head, (0, math.radians(-14 * sx), 0))
        elif ears == 'long':
            e = sphere('Ear', (0.24 * sx, 0, 0.78), (0.15, 0.09, 0.55), body_m, head, (0, math.radians(-10 * sx), 0))
            sphere('EarIn', (0.24 * sx, -0.07, 0.78), (0.08, 0.04, 0.40), PINK(), head, (0, math.radians(-10 * sx), 0))
        elif ears == 'flop':
            e = sphere('Ear', (0.55 * sx, 0, 0.18), (0.16, 0.10, 0.42), mat('ear_' + species, tuple(c * 0.75 for c in sp['body'])), head)
        elif ears == 'round':
            e = sphere('Ear', (0.52 * sx, 0, 0.38), (0.20, 0.10, 0.20), body_m, head)
        elif ears == 'big':
            e = sphere('Ear', (0.62 * sx, 0.05, 0.05), (0.14, 0.42, 0.48), body_m, head)
        elif ears == 'crest':
            e = cone('Crest', (0.10 * sx, 0.05, 0.62), 0.10, 0.01, 0.45, mat('crest', (1.0, 0.35, 0.30)), head, (math.radians(18), math.radians(-20 * sx), 0))
        elif ears == 'antenna':
            e = cyl('Ant', (0.16 * sx, 0, 0.62), 0.025, 0.55, BLACK(), head, (0, math.radians(-24 * sx), 0))
            sphere('AntTip', (0.28 * sx, 0, 0.90), (0.09, 0.09, 0.09), mat('anttip', (1.0, 0.85, 0.25), 0.4, 0.4), head)
        else:
            e = None
        if e:
            parts['ears'].append(e)
    if sp.get('beak'):
        cone('Beak', (0, -0.62, -0.12), 0.16, 0.02, 0.38, mat('beak', (1.0, 0.65, 0.15)), head, (math.radians(-90), 0, 0))
    if sp.get('trunk'):
        for i in range(4):
            sphere('Trunk', (0, -0.55 - i * 0.16, -0.25 - i * 0.20), (0.16 - i * 0.02,) * 3, body_m, head)
    if sp.get('shell'):
        sphere('Shell', (0, 0.28, 1.05), (0.78, 0.62, 0.62), mat('shell', (0.35, 0.62, 0.35)), root)
        sphere('ShellTop', (0, 0.28, 1.28), (0.55, 0.42, 0.42), mat('shell2', (0.50, 0.78, 0.42)), root)
    # arms / wings / fins
    parts['arms'] = []
    for sx in (-1, 1):
        arm = empty('Arm', root, (0.58 * sx, 0, 1.25))
        if sp.get('wings') == 'big':
            sphere('Wing', (0.55 * sx, 0.18, 0.25), (0.62, 0.10, 0.48), mat('wing_' + species, (0.55, 0.45, 1.0), 0.45, 0.15), arm, (0, 0, math.radians(24 * sx)))
            sphere('Wing2', (0.45 * sx, 0.20, -0.30), (0.48, 0.09, 0.36), mat('wing2_' + species, (1.0, 0.65, 0.30), 0.45, 0.15), arm, (0, 0, math.radians(-18 * sx)))
        elif sp.get('wings') or sp.get('fins'):
            sphere('Wing', (0.34 * sx, 0.05, -0.15), (0.42, 0.12, 0.30), body_m, arm, (0, 0, math.radians(30 * sx)))
        else:
            cyl('ArmMesh', (0.16 * sx, 0, -0.30), 0.13, 0.62, body_m, arm, (0, math.radians(18 * sx), 0))
            sphere('Paw', (0.26 * sx, 0, -0.62), (0.15, 0.15, 0.15), belly_m, arm)
        parts['arms'].append(arm)
    # legs / tentacles
    parts['legs'] = []
    if sp.get('tentacles'):
        for i in range(6):
            a = (i / 6.0) * math.pi * 2
            leg = empty('Tent', root, (math.cos(a) * 0.42, math.sin(a) * 0.42, 0.45))
            cyl('TentMesh', (0, 0, -0.25), 0.11, 0.55, body_m, leg, (math.radians(16 * math.sin(a)), math.radians(16 * math.cos(a)), 0))
            parts['legs'].append(leg)
    else:
        for sx in (-1, 1):
            leg = empty('Leg', root, (0.30 * sx, 0, 0.42))
            cyl('LegMesh', (0, 0, -0.20), 0.16, 0.45, body_m, leg)
            sphere('Foot', (0, -0.12, -0.42), (0.20, 0.28, 0.12), belly_m, leg)
            parts['legs'].append(leg)
    # tail
    tail = empty('Tail', root, (0, 0.50, 0.85))
    parts['tail'] = tail
    t = sp['tail']
    if t in ('long', 'wag', 'stripe'):
        for i in range(4):
            c = (0.25, 0.25, 0.30) if (t == 'stripe' and i % 2) else sp['body']
            sphere('TailSeg', (0, 0.16 * i, 0.14 * i), (0.13 - i * 0.015,) * 3, mat('tail%d_%s' % (i, species), c), tail)
    elif t == 'puff':
        sphere('TailPuff', (0, 0.12, 0.05), (0.22, 0.22, 0.22), WHITE(), tail)
    elif t == 'curl':
        torus('TailCurl', (0, 0.18, 0.22), 0.20, 0.07, body_m, tail, (0, math.radians(70), 0))
    elif t in ('feather', 'fin'):
        cone('TailFin', (0, 0.42, 0.05), 0.34, 0.03, 0.75, body_m, tail, (math.radians(90), 0, 0))
    root.scale = (scale, scale, scale)
    return parts

# ---------------------------------------------------------------- props
def build_prop(glyph, shot, pal):
    root = empty('Prop')
    acc = mat('accent', pal['accent'], 0.45, 0.12)
    txt = (shot.get('text') or '').strip()
    if glyph in ('letter', 'number', 'word') or txt:
        body = txt or ('A' if glyph == 'letter' else '7' if glyph == 'number' else 'WORD')
        text3d('BigText', body, (0, 0, 1.55), 1.9 if len(body) == 1 else 1.15, acc, root)
        torus('Ring', (0, 0.25, 1.55), 1.55, 0.09, mat('gold', (1.0, 0.80, 0.25), 0.35, 0.25), root)
    elif glyph in ('apple', 'orange', 'strawberry', 'banana', 'grapes', 'flower'):
        cols = {'apple': (0.92, 0.22, 0.25), 'orange': (1.0, 0.55, 0.12), 'strawberry': (0.95, 0.25, 0.40),
                'banana': (1.0, 0.85, 0.25), 'grapes': (0.55, 0.35, 0.90), 'flower': (1.0, 0.50, 0.75)}
        fm = mat('fruit_' + glyph, cols[glyph], 0.4)
        if glyph == 'grapes':
            for i in range(9):
                sphere('Grape', ((i % 3 - 1) * 0.42, 0, 1.9 - (i // 3) * 0.42), (0.30,) * 3, fm, root)
        elif glyph == 'banana':
            for i in range(5):
                a = -0.9 + i * 0.45
                sphere('Banana', (math.sin(a) * 0.85, 0, 1.35 + math.cos(a) * 0.55), (0.24, 0.24, 0.34), fm, root)
        elif glyph == 'flower':
            for i in range(6):
                a = i * math.pi / 3
                sphere('Petal', (math.cos(a) * 0.62, 0, 1.85 + math.sin(a) * 0.62), (0.42, 0.16, 0.42), fm, root)
            sphere('Center', (0, -0.10, 1.85), (0.38, 0.30, 0.38), mat('fcenter', (1.0, 0.85, 0.25)), root)
            cyl('Stem', (0, 0, 0.65), 0.09, 1.3, mat('stem', (0.30, 0.72, 0.35)), root)
        else:
            sphere('Fruit', (0, 0, 1.45), (0.85, 0.80, 0.90), fm, root)
            cyl('Stem', (0, 0, 2.45), 0.07, 0.4, mat('stem', (0.45, 0.30, 0.18)), root, (0, math.radians(12), 0))
            sphere('Leaf', (0.34, 0, 2.52), (0.34, 0.10, 0.16), mat('leaf', (0.35, 0.80, 0.40)), root, (0, 0, math.radians(-24)))
    elif glyph == 'rainbow':
        for i, c in enumerate([(0.95, 0.30, 0.30), (1.0, 0.60, 0.20), (1.0, 0.88, 0.30), (0.40, 0.85, 0.45), (0.35, 0.60, 1.0), (0.65, 0.45, 0.95)]):
            torus('Arc', (0, 0.6, 0.2), 2.5 - i * 0.30, 0.15, mat('rb%d' % i, c, 0.45, 0.15), root, (0, 0, 0))
        for sx in (-1, 1):
            for j in range(3):
                sphere('Cloud', (2.35 * sx + (j - 1) * 0.42, 0.4, 0.45), (0.45, 0.38, 0.34), WHITE(), root)
    elif glyph == 'sun':
        sphere('Sun', (0, 0.4, 2.1), (0.95,) * 3, mat('sunm', (1.0, 0.82, 0.25), 0.4, 0.55), root)
        for i in range(8):
            a = i * math.pi / 4
            cone('Ray', (math.cos(a) * 1.45, 0.4, 2.1 + math.sin(a) * 1.45), 0.20, 0.02, 0.7,
                 mat('raym', (1.0, 0.65, 0.20), 0.4, 0.4), root, (0, -a + math.pi / 2, 0))
        for sx in (-1, 1):
            sphere('EyeB', (0.32 * sx, -0.48, 2.30), (0.10, 0.07, 0.14), BLACK(), root)
        sphere('Cheek', (0.52, -0.48, 1.95), (0.16, 0.08, 0.12), PINK(), root)
        sphere('Cheek', (-0.52, -0.48, 1.95), (0.16, 0.08, 0.12), PINK(), root)
    elif glyph == 'moon':
        sphere('Moon', (0, 0.4, 2.2), (0.95,) * 3, mat('moonm', (1.0, 0.92, 0.65), 0.45, 0.35), root)
        sphere('MoonCut', (0.45, 0.1, 2.45), (0.80,) * 3, mat('skyhide', pal['sky']), root)
    elif glyph in ('star', 'trophy', 'heart', 'question', 'music'):
        if glyph == 'star':
            for i in range(5):
                a = math.pi / 2 + i * math.pi * 2 / 5
                cone('StarPt', (math.cos(a) * 0.72, 0, 1.8 + math.sin(a) * 0.72), 0.34, 0.02, 0.95,
                     mat('starm', (1.0, 0.82, 0.25), 0.35, 0.35), root, (0, -a + math.pi / 2, 0))
            sphere('StarC', (0, 0, 1.8), (0.55, 0.34, 0.55), mat('starm', (1.0, 0.82, 0.25), 0.35, 0.35), root)
        elif glyph == 'heart':
            sphere('HeartL', (-0.42, 0, 2.05), (0.52, 0.40, 0.52), mat('heartm', (0.95, 0.30, 0.45), 0.4, 0.15), root)
            sphere('HeartR', (0.42, 0, 2.05), (0.52, 0.40, 0.52), mat('heartm', (0.95, 0.30, 0.45), 0.4, 0.15), root)
            cone('HeartB', (0, 0, 1.35), 0.78, 0.03, 1.25, mat('heartm', (0.95, 0.30, 0.45), 0.4, 0.15), root, (math.pi, 0, 0))
        elif glyph == 'trophy':
            cyl('Cup', (0, 0, 2.0), 0.62, 0.95, mat('gold', (1.0, 0.80, 0.25), 0.3, 0.2), root)
            for sx in (-1, 1):
                torus('Handle', (0.72 * sx, 0, 2.05), 0.34, 0.09, mat('gold', (1.0, 0.80, 0.25), 0.3, 0.2), root, (0, math.radians(90), 0))
            cyl('StemT', (0, 0, 1.28), 0.16, 0.55, mat('gold', (1.0, 0.80, 0.25), 0.3, 0.2), root)
            box('Base', (0, 0, 0.92), (1.15, 0.8, 0.28), mat('base', (0.45, 0.30, 0.65)), root)
        elif glyph == 'question':
            text3d('Q', '?', (0, 0, 1.85), 2.3, acc, root)
        else:
            text3d('Note', '♪', (0, 0, 1.85), 2.3, acc, root)
    elif glyph in ('flask', 'volcano', 'balloon', 'ice', 'drop'):
        if glyph == 'flask':
            cone('Flask', (0, 0, 1.15), 0.95, 0.30, 1.5, mat('glass', (0.75, 0.92, 1.0), 0.2), root)
            cone('Liquid', (0, 0, 0.85), 0.78, 0.42, 0.85, mat('liquid', (0.35, 0.90, 0.55), 0.35, 0.25), root)
            cyl('Neck', (0, 0, 2.15), 0.27, 0.65, mat('glass', (0.75, 0.92, 1.0), 0.2), root)
            for i in range(5):
                sphere('Bubble', (random.uniform(-0.45, 0.45), -0.2, 1.1 + i * 0.34), (0.13,) * 3, WHITE(), root)
        elif glyph == 'volcano':
            cone('Volcano', (0, 0.3, 1.05), 1.85, 0.55, 2.1, mat('rock', (0.55, 0.42, 0.38), 0.8), root)
            cone('Lava', (0, 0.3, 1.95), 0.62, 0.30, 0.55, mat('lava', (1.0, 0.45, 0.15), 0.4, 0.5), root)
            for i in range(6):
                sphere('LavaBall', (random.uniform(-0.7, 0.7), 0.2, 2.5 + i * 0.30), (0.20 - i * 0.02,) * 3, mat('lava', (1.0, 0.45, 0.15), 0.4, 0.5), root)
        elif glyph == 'balloon':
            sphere('Balloon', (0, 0, 2.15), (0.85, 0.80, 1.0), mat('balloonm', (0.95, 0.35, 0.55), 0.35), root)
            cone('Knot', (0, 0, 1.08), 0.14, 0.03, 0.25, mat('balloonm', (0.95, 0.35, 0.55), 0.35), root, (math.pi, 0, 0))
            cyl('String', (0, 0, 0.55), 0.02, 0.9, BLACK(), root)
        elif glyph == 'ice':
            box('Ice', (0, 0, 1.35), (1.5, 1.5, 1.5), mat('icem', (0.72, 0.90, 1.0), 0.18), root, (math.radians(14), 0, math.radians(18)))
            sphere('Puddle', (0, 0, 0.16), (1.25, 1.0, 0.14), mat('puddle', (0.45, 0.75, 1.0), 0.2), root)
        else:
            sphere('Drop', (0, 0, 1.35), (0.72, 0.68, 0.85), mat('dropm', (0.35, 0.70, 1.0), 0.25, 0.1), root)
            cone('DropTop', (0, 0, 2.25), 0.48, 0.03, 0.95, mat('dropm', (0.35, 0.70, 1.0), 0.25, 0.1), root)
    elif glyph in ('rocket', 'globe', 'map', 'clock', 'book', 'pencil', 'palette', 'tree'):
        if glyph == 'rocket':
            cyl('Rocket', (0, 0, 1.75), 0.62, 1.9, WHITE(), root)
            cone('Nose', (0, 0, 3.05), 0.62, 0.03, 0.85, mat('red', (0.92, 0.28, 0.30)), root)
            cyl('Window', (0, -0.58, 2.05), 0.28, 0.10, mat('winm', (0.45, 0.80, 1.0), 0.2, 0.2), root, (math.radians(90), 0, 0))
            for sx in (-1, 1):
                cone('Fin', (0.72 * sx, 0, 0.95), 0.36, 0.03, 0.95, mat('red', (0.92, 0.28, 0.30)), root, (0, math.radians(28 * sx), 0))
            cone('Flame', (0, 0, 0.45), 0.42, 0.03, 0.85, mat('flame', (1.0, 0.62, 0.18), 0.4, 0.6), root, (math.pi, 0, 0))
        elif glyph == 'globe':
            sphere('Globe', (0, 0, 1.80), (1.05,) * 3, mat('ocean', (0.30, 0.65, 1.0), 0.4), root)
            for (x, z, s) in [(-0.45, 2.15, 0.42), (0.40, 1.95, 0.50), (-0.15, 1.35, 0.36), (0.55, 2.45, 0.30)]:
                sphere('Land', (x, -0.88, z), (s, 0.22, s * 0.8), mat('land', (0.40, 0.85, 0.45), 0.5), root)
            cyl('Stand', (0, 0, 0.45), 0.14, 0.7, mat('gold', (1.0, 0.80, 0.25), 0.35), root)
        elif glyph == 'map':
            box('Map', (0, 0.15, 1.70), (2.6, 0.12, 1.8), mat('parch', (0.98, 0.90, 0.70), 0.7), root)
            for (x, z, s, c) in [(-0.7, 2.0, 0.45, (0.40, 0.85, 0.45)), (0.55, 1.85, 0.55, (0.45, 0.75, 1.0)), (0.1, 1.25, 0.38, (1.0, 0.75, 0.35))]:
                sphere('MapBlob', (x, 0.02, z), (s, 0.10, s * 0.75), mat('mb' + str(x), c), root)
            text3d('X', 'X', (0.75, -0.05, 1.35), 0.65, mat('red', (0.92, 0.28, 0.30)), root)
        elif glyph == 'clock':
            cyl('Clock', (0, 0, 1.80), 1.0, 0.22, WHITE(), root, (math.radians(90), 0, 0))
            torus('Rim', (0, -0.12, 1.80), 1.0, 0.11, acc, root)
            box('HourH', (0, -0.16, 2.05), (0.11, 0.06, 0.55), BLACK(), root)
            box('MinH', (0.28, -0.16, 1.80), (0.62, 0.06, 0.09), BLACK(), root)
        elif glyph == 'book':
            box('Book', (0, 0, 1.45), (1.7, 0.42, 2.2), mat('bookm', (0.30, 0.55, 0.95), 0.55), root, (0, 0, math.radians(-8)))
            box('Pages', (0.10, -0.16, 1.45), (1.5, 0.16, 2.0), WHITE(), root, (0, 0, math.radians(-8)))
            text3d('B', 'B', (-0.05, -0.30, 1.55), 1.15, WHITE(), root)
        elif glyph == 'pencil':
            cyl('Pencil', (0, 0, 1.70), 0.30, 2.3, mat('pencilm', (1.0, 0.78, 0.25), 0.5), root, (0, math.radians(24), 0))
            cone('Tip', (0.50, 0, 0.48), 0.30, 0.03, 0.62, mat('wood', (0.95, 0.82, 0.62)), root, (math.pi, math.radians(-24), 0))
            cyl('Eraser', (-0.50, 0, 2.92), 0.31, 0.34, PINK(), root, (0, math.radians(24), 0))
        elif glyph == 'palette':
            cyl('Palette', (0, 0, 1.60), 1.05, 0.16, mat('wood', (0.88, 0.68, 0.45), 0.65), root, (math.radians(90), 0, 0))
            for i, c in enumerate([(0.95, 0.30, 0.30), (1.0, 0.65, 0.20), (1.0, 0.88, 0.30), (0.40, 0.85, 0.45), (0.35, 0.60, 1.0), (0.65, 0.45, 0.95)]):
                a = i * math.pi / 3
                sphere('Paint', (math.cos(a) * 0.68, -0.14, 1.60 + math.sin(a) * 0.68), (0.24, 0.12, 0.24), mat('paint%d' % i, c, 0.4), root)
        else:  # tree
            cyl('Trunk', (0, 0, 0.95), 0.34, 1.9, mat('trunk', (0.55, 0.38, 0.25), 0.8), root)
            for (x, z, s) in [(0, 2.75, 1.15), (-0.75, 2.25, 0.80), (0.75, 2.25, 0.80)]:
                sphere('Canopy', (x, 0, z), (s, s * 0.85, s), mat('canopy', (0.32, 0.78, 0.38), 0.65), root)
            for i in range(6):
                sphere('Apple', (random.uniform(-0.95, 0.95), -0.75, random.uniform(2.0, 3.2)), (0.15,) * 3, mat('red', (0.92, 0.28, 0.30)), root)
    else:
        text3d('BigText', (shot.get('label') or 'WOW')[:10], (0, 0, 1.7), 0.95, acc, root)
    return root

# ---------------------------------------------------------------- set
def build_set(pal, seed, vertical):
    rng = random.Random(seed)
    box('Ground', (0, 6, -0.08), (60, 46, 0.16), mat('ground', pal['ground'], 0.9))
    for i, (x, y, s) in enumerate([(-9, 13, 7), (8, 15, 9), (0, 19, 11), (-15, 17, 8), (15, 18, 8)]):
        sphere('Hill', (x, y, -s * 0.55), (s, s * 0.7, s * 0.62), mat('hill', pal['hill'], 0.9))
    for i in range(7):
        x = rng.uniform(-11, 11)
        if abs(x) < 3.4:
            x += 5.5 if x >= 0 else -5.5
        y = rng.uniform(3.5, 10)
        s = rng.uniform(0.7, 1.25)
        cyl('Trunk', (x, y, 0.8 * s), 0.16 * s, 1.6 * s, mat('trunk', (0.55, 0.38, 0.25), 0.8))
        sphere('Canopy', (x, y, 2.1 * s), (1.05 * s, 0.95 * s, 1.05 * s), mat('canopy', (0.32, 0.78, 0.38), 0.65))
        sphere('Canopy2', (x + 0.6 * s, y, 1.65 * s), (0.7 * s,) * 3, mat('canopy2', (0.42, 0.85, 0.42), 0.65))
    clouds = []
    for i in range(4):
        c = empty('Cloud', None, (rng.uniform(-10, 10), rng.uniform(9, 15), rng.uniform(6.5, 9.5)))
        for j in range(3):
            sphere('Puff', ((j - 1) * 0.85, 0, (j % 2) * 0.3), (0.85, 0.6, 0.55), WHITE(), c)
        clouds.append(c)
    for i in range(14):
        x, y = rng.uniform(-8, 8), rng.uniform(-2.5, 4.5)
        if abs(x) < 2.6 and y < 2.5:
            continue
        c = [(1, 0.45, 0.6), (1, 0.85, 0.3), (0.7, 0.5, 1), (1, 1, 1)][i % 4]
        sphere('Flower', (x, y, 0.22), (0.14, 0.14, 0.14), mat('fl%d' % (i % 4), c, 0.5, 0.1))
        cyl('FStem', (x, y, 0.09), 0.025, 0.2, mat('stem', (0.30, 0.72, 0.35)))
    return clouds

def look_at(o, target):
    import mathutils
    d = mathutils.Vector(target) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

# ---------------------------------------------------------------- shot
def build_shot(shot, idx, frames, vertical):
    random.seed(shot.get('seed', idx))
    pal = PALETTES[idx % len(PALETTES)]
    if shot['glyph'] == 'moon':
        pal = PALETTES[5]
    sc = bpy.context.scene
    w = sc.world or bpy.data.worlds.new('World')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs[0].default_value = (*pal['sky'], 1.0)
    bg.inputs[1].default_value = 0.85
    clouds = build_set(pal, shot.get('seed', idx), vertical)
    # lights (no shadow maps: fake blob shadow instead, much faster on CPU GL)
    bpy.ops.object.light_add(type='SUN', location=(6, -4, 12))
    sun = bpy.context.active_object
    sun.data.energy = 2.7
    sun.data.color = (1.0, 0.97, 0.90)
    sun.rotation_euler = (math.radians(52), math.radians(6), math.radians(24))
    try:
        sun.data.use_shadow = False
    except Exception:
        pass
    bpy.ops.object.light_add(type='AREA', location=(0, -9, 7))
    fill = bpy.context.active_object
    fill.data.energy = 650
    fill.data.size = 9
    look_at(fill, (0, 0, 1.4))

    glyph = shot['glyph']
    is_animal = glyph in SPECIES
    hero = build_animal(glyph if is_animal else ['cat', 'bunny', 'dog', 'bird'][idx % 4])
    prop = None
    if is_animal:
        hero['root'].location = (0, 0, 0)
        # small friend for depth / reaction
        friend = build_animal(['bunny', 'cat', 'bird', 'dog'][(idx + 1) % 4], scale=0.55)
        friend['root'].location = (2.35 if not vertical else 1.55, 1.1, 0)
        friend['root'].rotation_euler = (0, 0, math.radians(18))
    else:
        prop = build_prop(glyph, shot, pal)
        prop.location = (0.95 if not vertical else 0.35, 0.55, 0)
        hero['root'].location = (-1.85 if not vertical else -1.35, -0.2, 0)
        hero['root'].scale = (0.82, 0.82, 0.82)
        friend = None
    blob = cyl('BlobShadow', (hero['root'].location.x, hero['root'].location.y, 0.02), 0.85, 0.03,
               mat('blob', (0.10, 0.35, 0.18), 1.0))
    # stat banner (3D text chip, top area; subtitles are burned in assembly)
    stat = (shot.get('stat') or '').strip()
    banner = None
    if stat:
        banner = empty('Banner', None, (0, 2.6, 4.55 if vertical else 4.15))
        bw = max(3.2, min(7.6 if not vertical else 4.6, len(stat) * 0.30))
        box('BannerBg', (0, 0.10, 0), (bw, 0.16, 0.92), mat('bannerbg', (1, 1, 1), 0.5), banner)
        box('BannerEdge', (0, 0.16, -0.50), (bw, 0.10, 0.14), mat('accent', pal['accent'], 0.45, 0.12), banner)
        text3d('BannerText', stat, (0, -0.06, 0), 0.52 if len(stat) <= 26 else 0.42,
               mat('bannertext', (0.16, 0.16, 0.38), 0.5), banner)

    cam_data = bpy.data.cameras.new('Cam')
    cam = bpy.data.objects.new('Cam', cam_data)
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    cam.data.lens = 42 if vertical else 40
    tgt = empty('CamTarget', None, (0, 0.4, 2.05 if vertical else 1.65))
    con = cam.constraints.new('TRACK_TO')
    con.target = tgt
    con.track_axis = 'TRACK_NEGATIVE_Z'
    con.up_axis = 'UP_Y'

    pattern = idx % 5
    hx, hy = hero['root'].location.x, hero['root'].location.y
    for f in range(1, frames + 1, 3):
        t = (f - 1) / max(1, frames - 1)
        ph = t * math.pi * 4  # two full bounce cycles per shot
        bounce = abs(math.sin(ph)) * 0.34
        if pattern == 0:      # bounce + wave
            key(hero['root'], f, loc=(hx, hy, bounce), rot=(0, 0, math.sin(ph) * 0.07))
        elif pattern == 1:    # walk across and back
            wx = hx + math.sin(t * math.pi * 2) * 1.15
            key(hero['root'], f, loc=(wx, hy, abs(math.sin(ph * 1.6)) * 0.16),
                rot=(0, 0, math.cos(t * math.pi * 2) * 0.38))
        elif pattern == 2:    # spin jump
            key(hero['root'], f, loc=(hx, hy, abs(math.sin(t * math.pi * 2)) * 0.85),
                rot=(0, 0, t * math.pi * 2))
        elif pattern == 3:    # dance wiggle
            key(hero['root'], f, loc=(hx + math.sin(ph) * 0.22, hy, bounce * 0.6),
                rot=(math.sin(ph) * 0.10, math.cos(ph) * 0.10, math.sin(ph * 0.5) * 0.16))
        else:                 # hop toward prop / camera
            key(hero['root'], f, loc=(hx + math.sin(t * math.pi) * 0.55, hy - math.sin(t * math.pi) * 0.5, bounce),
                rot=(0, 0, -math.sin(t * math.pi) * 0.30))
        key(hero['head'], f, rot=(math.sin(ph * 0.5) * 0.10, 0, math.sin(ph) * 0.12))
        for j, arm in enumerate(hero['arms']):
            sgn = -1 if j == 0 else 1
            key(arm, f, rot=(0, math.radians(sgn * (38 + math.sin(ph + j * math.pi) * 42)), 0))
        for j, leg in enumerate(hero['legs']):
            key(leg, f, rot=(math.sin(ph * 1.6 + j * math.pi) * 0.45, 0, 0))
        key(hero['tail'], f, rot=(0, 0, math.sin(ph * 2) * 0.35))
        for j, ear in enumerate(hero['ears']):
            key(ear, f, rot=(math.sin(ph + j) * 0.14, ear.rotation_euler.y, ear.rotation_euler.z))
        if friend:
            key(friend['root'], f, loc=(friend['root'].location.x, 1.1, abs(math.sin(ph + 1.3)) * 0.26),
                rot=(0, 0, math.radians(18) + math.sin(ph) * 0.10))
            for j, arm in enumerate(friend['arms']):
                sgn = -1 if j == 0 else 1
                key(arm, f, rot=(0, math.radians(sgn * (30 + math.cos(ph + j * math.pi) * 38)), 0))
        if prop:
            key(prop, f, loc=(prop.location.x, 0.55, abs(math.sin(ph * 0.5 + 0.6)) * 0.30),
                rot=(0, 0, math.sin(t * math.pi * 2) * 0.14))
        if banner:
            key(banner, f, loc=(0, 2.6, (4.55 if vertical else 4.15) + math.sin(ph * 0.5) * 0.10),
                scale=(0.6 + 0.4 * min(1.0, t * 5),) * 3)
        for ci, c in enumerate(clouds):
            key(c, f, loc=(c.location.x + t * (1.6 if ci % 2 else -1.6), c.location.y, c.location.z))
        # camera: gentle dolly + orbit, never a static zoom on a still
        ang = math.radians(-13 + 26 * t) if pattern in (1, 4) else math.radians(math.sin(t * math.pi) * 10 - 5)
        dist = (9.8 if vertical else 10.5) - math.sin(t * math.pi) * 1.7
        key(cam, f, loc=(math.sin(ang) * dist, -math.cos(ang) * dist, 3.1 + math.sin(t * math.pi) * 0.55))
        bs = 1.0 - bounce * 0.35
        key(blob, f, loc=(hero['root'].location.x, hy, 0.02), scale=(bs, bs, 1))

# ---------------------------------------------------------------- render
def render_shot(shot, idx):
    vertical = VIDEO['h'] > VIDEO['w']
    frames = max(12, int(round(shot['dur'] * FPS)))
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    _mats.clear()
    sc = bpy.context.scene
    try:
        sc.render.engine = 'BLENDER_EEVEE_NEXT'
    except Exception:
        sc.render.engine = 'BLENDER_EEVEE'
    try:
        sc.eevee.taa_render_samples = 1
        sc.eevee.use_shadow = False
    except Exception:
        pass
    sc.render.resolution_x = VIDEO['w']
    sc.render.resolution_y = VIDEO['h']
    sc.render.resolution_percentage = 100
    sc.render.fps = FPS
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 92
    sc.view_settings.view_transform = 'Standard'
    build_shot(shot, idx, frames, vertical)
    sc.frame_start = 1
    sc.frame_end = frames
    fdir = os.path.join(BASE, 'frames_tmp_%s_%03d' % (SLUG, idx))
    if os.path.isdir(fdir):
        shutil.rmtree(fdir)
    os.makedirs(fdir)
    sc.render.filepath = os.path.join(fdir, 'f_')
    bpy.ops.render.render(animation=True)
    out_dir = os.path.join(BASE, 'out', SLUG)
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, 's%03d.mp4' % idx)
    cmd = ['ffmpeg', '-y', '-framerate', str(FPS), '-start_number', '1',
           '-i', os.path.join(fdir, 'f_%04d.jpg'),
           '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium',
           '-r', str(FPS), out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    shutil.rmtree(fdir, ignore_errors=True)
    if r.returncode != 0:
        raise RuntimeError('ffmpeg failed shot %d: %s' % (idx, r.stderr[-1500:]))
    print('SHOT DONE %s %03d frames=%d' % (SLUG, idx, frames), flush=True)

def main():
    only = os.environ.get('SHOT_ONLY', '').strip()
    wanted = None
    if only:
        wanted = set()
        for part in only.split(','):
            if '-' in part:
                a, b = part.split('-', 1)
                wanted.update(range(int(a), int(b) + 1))
            elif part.strip():
                wanted.add(int(part))
    for idx, shot in enumerate(VIDEO['shots']):
        if wanted is not None and idx not in wanted:
            continue
        render_shot(shot, idx)

main()
