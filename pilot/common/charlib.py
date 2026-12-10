"""Shared Blender helpers: primitives, materials, stylized human character,
gauge, particles, camera, and per-segment rendering.

Used by all pilot projects. Blender 4.2, Eevee Next.
Character faces +Y. Camera is normally placed at +Y looking back to origin.
"""
import bpy
import math
import os
import random
import shutil
import subprocess
from mathutils import Matrix, Vector


# ---------------------------------------------------------------- materials
def mat(name, color, roughness=0.65, alpha=1.0):
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = 'DITHERED'
        except Exception:
            try:
                m.blend_method = 'BLEND'
            except Exception:
                pass
    return m


# ---------------------------------------------------------------- objects
def _finish(o, name, parent, loc, rot, scale, material, smooth=True):
    o.name = name
    if material is not None and o.type == 'MESH':
        o.data.materials.append(material)
    if smooth and o.type == 'MESH':
        for p in o.data.polygons:
            p.use_smooth = True
    if parent is not None:
        o.parent = parent
        o.matrix_parent_inverse = Matrix.Identity(4)
    o.location = loc
    if rot is not None:
        o.rotation_euler = rot
    if scale is not None:
        o.scale = scale
    return o


def sphere(name, loc, radii, material, parent=None, rot=None, seg=28, rings=18):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, location=(0, 0, 0))
    return _finish(bpy.context.active_object, name, parent, loc, rot, radii, material)


def box(name, loc, dims, material, parent=None, rot=None):
    bpy.ops.mesh.primitive_cube_add(location=(0, 0, 0))
    o = _finish(bpy.context.active_object, name, parent, loc, rot, None, material, smooth=False)
    o.dimensions = dims
    return o


def cyl(name, loc, radius, depth, material, parent=None, rot=None, verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=(0, 0, 0))
    return _finish(bpy.context.active_object, name, parent, loc, rot, None, material)


def cone(name, loc, r1, r2, depth, material, parent=None, rot=None, verts=24):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=(0, 0, 0))
    return _finish(bpy.context.active_object, name, parent, loc, rot, None, material)


def torus(name, loc, major, minor, material, parent=None, rot=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor,
                                     major_segments=40, minor_segments=10, location=(0, 0, 0))
    return _finish(bpy.context.active_object, name, parent, loc, rot, None, material)


def ico(name, loc, radius, material, parent=None, rot=None, subdiv=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=radius, location=(0, 0, 0))
    return _finish(bpy.context.active_object, name, parent, loc, rot, None, material, smooth=False)


def mk_empty(name, parent=None, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    if parent is not None:
        e.parent = parent
        e.matrix_parent_inverse = Matrix.Identity(4)
    e.location = loc
    return e


def key(obj, frame, loc=None, rot=None, scale=None):
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert('location', frame=frame)
    if rot is not None:
        obj.rotation_euler = rot
        obj.keyframe_insert('rotation_euler', frame=frame)
    if scale is not None:
        obj.scale = scale
        obj.keyframe_insert('scale', frame=frame)


def set_interp(obj, mode):
    if obj.animation_data and obj.animation_data.action:
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = mode


def look_at(obj, target):
    d = Vector(target) - Vector(obj.location)
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


# ---------------------------------------------------------------- scene setup
def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    for block in (bpy.data.meshes, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
        pass  # orphan data is harmless for short jobs


def setup_world(sc, color, strength=1.0):
    w = sc.world
    if w is None:
        w = bpy.data.worlds.new('World')
        sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = (color[0], color[1], color[2], 1.0)
    bg.inputs[1].default_value = strength


def setup_render(sc, width, height, fps):
    try:
        sc.render.engine = 'BLENDER_EEVEE_NEXT'
    except Exception:
        try:
            sc.render.engine = 'BLENDER_EEVEE'
        except Exception:
            sc.render.engine = 'CYCLES'
    if sc.render.engine.startswith('BLENDER_EEVEE'):
        try:
            sc.eevee.taa_render_samples = 24
        except Exception:
            pass
    sc.render.resolution_x = width
    sc.render.resolution_y = height
    sc.render.resolution_percentage = 100
    sc.render.fps = fps
    sc.render.image_settings.file_format = 'PNG'
    sc.render.film_transparent = False


def sun(loc=(6, 8, 12), energy=3.2, rot=(math.radians(48), math.radians(8), math.radians(28)), color=(1.0, 0.98, 0.94)):
    bpy.ops.object.light_add(type='SUN', location=loc)
    o = bpy.context.active_object
    o.data.energy = energy
    o.data.color = color
    o.rotation_euler = rot
    return o


def area(loc, target, energy=900, size=7.0, color=(1, 1, 1)):
    bpy.ops.object.light_add(type='AREA', location=loc)
    o = bpy.context.active_object
    o.data.energy = energy
    o.data.shape = 'DISK'
    o.data.size = size
    o.data.color = color
    look_at(o, target)
    return o


def point(loc, energy=60, color=(1, 1, 1)):
    bpy.ops.object.light_add(type='POINT', location=loc)
    o = bpy.context.active_object
    o.data.energy = energy
    o.data.color = color
    return o


def stage(ground_color, size=80.0):
    return box('Ground', (0, 0, -0.06), (size, size, 0.12), mat('GroundMat', ground_color, 0.95))


def make_camera(loc, target, lens=50):
    data = bpy.data.cameras.new('Cam')
    cam = bpy.data.objects.new('Cam', data)
    bpy.context.collection.objects.link(cam)
    cam.location = loc
    cam.data.lens = lens
    tgt = mk_empty('CamTarget', None, target)
    con = cam.constraints.new('TRACK_TO')
    con.target = tgt
    con.track_axis = 'TRACK_NEGATIVE_Z'
    con.up_axis = 'UP_Y'
    bpy.context.scene.camera = cam
    return cam, tgt


# ---------------------------------------------------------------- human
def build_head(parent, origin, s=1.0, skin=(0.96, 0.76, 0.60), hair=(0.15, 0.09, 0.05),
               shirt=None):
    """Big stylized head. Returns dict of parts. Local +Y is face direction."""
    skin_m = mat('Skin', skin, 0.55)
    hair_m = mat('Hair', hair, 0.9)
    white_m = mat('EyeWhite', (0.98, 0.98, 0.98), 0.25)
    dark_m = mat('Pupil', (0.05, 0.04, 0.04), 0.3)
    mouth_m = mat('Mouth', (0.45, 0.12, 0.12), 0.5)
    cheek_m = mat('Cheek', (0.98, 0.62, 0.52), 0.6)
    H = {}
    head = mk_empty('Head', parent, origin)
    H['head'] = head
    H['skull'] = sphere('Skull', (0, 0, 0), (0.52 * s, 0.48 * s, 0.56 * s), skin_m, parent=head)
    H['hair'] = sphere('Hair', (0, -0.10 * s, 0.16 * s), (0.55 * s, 0.50 * s, 0.52 * s), hair_m, parent=head)
    H['eyes'] = []
    H['pupils'] = []
    H['brows'] = []
    H['cheeks'] = []
    for side, sx in (('L', -1), ('R', 1)):
        e = sphere('Eye' + side, (0.19 * sx * s, 0.435 * s, 0.05 * s),
                   (0.088 * s, 0.05 * s, 0.115 * s), white_m, parent=head)
        p = sphere('Pupil' + side, (0.19 * sx * s, 0.478 * s, 0.05 * s),
                   (0.046 * s, 0.028 * s, 0.062 * s), dark_m, parent=head)
        b = box('Brow' + side, (0.19 * sx * s, 0.40 * s, 0.245 * s),
                (0.17 * s, 0.035 * s, 0.045 * s), hair_m, parent=head)
        c = sphere('Cheek' + side, (0.31 * sx * s, 0.40 * s, -0.14 * s),
                   (0.115 * s, 0.055 * s, 0.085 * s), cheek_m, parent=head)
        H['eyes'].append(e)
        H['pupils'].append(p)
        H['brows'].append(b)
        H['cheeks'].append(c)
        ear = sphere('Ear' + side, (0.515 * sx * s, 0, -0.02 * s),
                     (0.055 * s, 0.10 * s, 0.135 * s), skin_m, parent=head)
        H.setdefault('ears', []).append(ear)
    H['nose'] = sphere('Nose', (0, 0.50 * s, -0.06 * s), (0.095 * s, 0.15 * s, 0.115 * s), skin_m, parent=head)
    H['mouth'] = box('Mouth', (0, 0.455 * s, -0.30 * s), (0.17 * s, 0.03 * s, 0.04 * s), mouth_m, parent=head)
    return H


def _limb(parent, loc, upper_len, fore_len, radius, sleeve_m, skin_m, name):
    """Arm hanging down -Z from pivot. Returns (shoulder_empty, elbow_empty, hand)."""
    sh = mk_empty(name + 'Shoulder', parent, loc)
    cyl(name + 'Upper', (0, 0, -upper_len / 2), radius, upper_len, sleeve_m, parent=sh)
    el = mk_empty(name + 'Elbow', sh, (0, 0, -upper_len))
    cyl(name + 'Fore', (0, 0, -fore_len / 2), radius * 0.85, fore_len, skin_m, parent=el)
    hand = sphere(name + 'Hand', (0, 0, -fore_len - 0.06), (radius * 1.05, radius * 0.6, radius * 1.35), skin_m, parent=el)
    return sh, el, hand


def build_human(skin=(0.96, 0.76, 0.60), shirt=(0.16, 0.45, 0.85),
                pants=(0.20, 0.22, 0.30), hair=(0.15, 0.09, 0.05)):
    """Full stylized human, ~3.4 units tall, feet at z=0, faces +Y."""
    skin_m = mat('Skin', skin, 0.55)
    shirt_m = mat('Shirt', shirt, 0.85)
    pants_m = mat('Pants', pants, 0.9)
    dark_m = mat('Shoe', (0.10, 0.10, 0.12), 0.7)
    P = {}
    root = mk_empty('Human', None, (0, 0, 0))
    P['root'] = root
    for side, sx in (('L', -1), ('R', 1)):
        hip = mk_empty('Hip' + side, root, (0.24 * sx, 0, 1.52))
        cyl('Thigh' + side, (0, 0, -0.36), 0.155, 0.72, pants_m, parent=hip)
        knee = mk_empty('Knee' + side, hip, (0, 0, -0.72))
        cyl('Shin' + side, (0, 0, -0.33), 0.12, 0.66, pants_m, parent=knee)
        box('Shoe' + side, (0, 0.07, -0.70), (0.20, 0.42, 0.12), dark_m, parent=knee)
    torso = sphere('Torso', (0, 0, 2.02), (0.60, 0.40, 0.72), shirt_m, parent=root)
    P['torso'] = torso
    cyl('Neck', (0, 0, 2.66), 0.15, 0.28, skin_m, parent=root)
    H = build_head(root, (0, 0, 3.02), 1.0, skin, hair)
    P.update(H)
    P['armL'] = _limb(root, (-0.64, 0, 2.48), 0.60, 0.56, 0.125, shirt_m, skin_m, 'L')
    P['armR'] = _limb(root, (0.64, 0, 2.48), 0.60, 0.56, 0.125, shirt_m, skin_m, 'R')
    return P


def add_blink(parts, frames):
    """Squash eyes/pupils briefly at each given frame."""
    for f in frames:
        for e in parts['eyes'] + parts['pupils']:
            base = tuple(e.scale)
            key(e, f - 2, scale=base)
            key(e, f, scale=(base[0], base[1], base[2] * 0.08))
            key(e, f + 2, scale=base)


# ---------------------------------------------------------------- props
def build_gauge(parent, loc, size=1.0):
    """Pressure gauge facing +Y. Returns dict with 'needle' pivot to animate rotation.z
    (+55deg = low/left, -55deg = high/right)."""
    g = mk_empty('Gauge', parent, loc)
    dark = mat('GaugeDark', (0.16, 0.17, 0.20), 0.4)
    face = mat('GaugeFace', (0.97, 0.97, 0.95), 0.35)
    cyl('GaugeRing', (0, 0, 0), 0.60 * size, 0.10 * size, dark, parent=g, rot=(math.pi / 2, 0, 0))
    cyl('GaugeFace', (0, 0.055 * size, 0), 0.54 * size, 0.03 * size, face, parent=g, rot=(math.pi / 2, 0, 0))
    cols = [(0.25, 0.75, 0.30), (0.45, 0.80, 0.25), (0.65, 0.82, 0.20), (0.85, 0.80, 0.18),
            (0.95, 0.65, 0.15), (0.97, 0.50, 0.12), (0.97, 0.35, 0.10), (0.95, 0.20, 0.10),
            (0.90, 0.08, 0.08)]
    for i, c in enumerate(cols):
        a = math.radians(140 - i * 35)
        x = math.cos(a) * 0.44 * size
        z = math.sin(a) * 0.44 * size
        tick_m = mat('Tick%d' % i, c, 0.5)
        box('Tick%d' % i, (x, 0.075 * size, z), (0.055 * size, 0.02 * size, 0.13 * size),
            tick_m, parent=g, rot=(0, 0, a - math.pi / 2))
    needle = mk_empty('Needle', g, (0, 0.085 * size, 0))
    box('NeedleBar', (0, 0, 0.20 * size), (0.05 * size, 0.02 * size, 0.44 * size),
        mat('NeedleMat', (0.85, 0.10, 0.10), 0.4), parent=needle)
    cyl('NeedleHub', (0, 0.09 * size, 0), 0.07 * size, 0.04 * size, dark, parent=g, rot=(math.pi / 2, 0, 0))
    key(needle, 1, rot=(0, 0, math.radians(55)))
    return {'group': g, 'needle': needle}


def burst_particles(parent, n, origin, targets, material, seed=7, r=0.045):
    """Create n small spheres at origin; caller keyframes them to targets."""
    rnd = random.Random(seed)
    parts = []
    for i in range(n):
        p = ico('P%02d' % i, origin, r, material, parent=parent, subdiv=1)
        parts.append(p)
    return parts


# ---------------------------------------------------------------- chibi
# Garis Pustaka style: huge round head, tiny body, FLAT 2D-style face features
# (dot/line eyes, small mouth) floating just in front of the face surface.
# Expressions swap brow angle/height, eye openness, mouth variant and sweat
# drops via keyframes — no lip-sync, minimal body acting.
CHIBI_EXPRESSIONS = {
    'senyum':       dict(brow_dz=0.012, brow_rot=0.0,   eye=1.0,  mouth='smile',   sweat=False, cheek=1.15),
    'senyum_lebar': dict(brow_dz=0.020, brow_rot=0.0,   eye=0.12, mouth='smile',   sweat=False, cheek=1.30),
    'lega':         dict(brow_dz=0.018, brow_rot=0.10,  eye=0.15, mouth='smile',   sweat=False, cheek=1.20),
    'tenang':       dict(brow_dz=0.006, brow_rot=0.05,  eye=0.80, mouth='smile',   sweat=False, cheek=1.00),
    'datar':        dict(brow_dz=-0.008, brow_rot=0.0,  eye=0.55, mouth='flat',    sweat=False, cheek=0.90),
    'kesal':        dict(brow_dz=-0.020, brow_rot=-0.38, eye=0.60, mouth='frown',  sweat=False, cheek=0.90),
    'curiga':       dict(brow_dz=0.010, brow_rot=-0.18, eye=0.55, mouth='flat',    sweat=False, cheek=0.90),
    'sedih':        dict(brow_dz=0.016, brow_rot=0.32,  eye=0.50, mouth='frown',   sweat=False, cheek=0.90),
    'menyesal':     dict(brow_dz=0.020, brow_rot=0.30,  eye=0.45, mouth='flat',    sweat=False, cheek=0.85),
    'kaget':        dict(brow_dz=0.050, brow_rot=0.12,  eye=1.30, mouth='open',    sweat=False, cheek=1.00),
    'panik':        dict(brow_dz=0.045, brow_rot=0.28,  eye=1.25, mouth='small_o', sweat=True,  cheek=1.00),
}


def _arc_pts(cx, cy, cz, r, dip, n=5):
    """n points along a shallow arc in the X-Z plane; dip>0 sags the middle
    down (smile), dip<0 arches it up (frown)."""
    pts = []
    for i in range(n):
        t = -1.0 + 2.0 * i / (n - 1)
        pts.append((cx + r * t, cy, cz - dip * (1.0 - t * t)))
    return pts


def build_chibi(tag='A', skin=(0.96, 0.76, 0.60), shirt=(0.20, 0.50, 0.70),
                pants=(0.22, 0.24, 0.32), hair=(0.12, 0.08, 0.05),
                hair_style='cap', mustache=False, apron=None, torso_scale=1.0):
    """Chibi character ~2.24 units tall, feet at z=0, faces +Y.
    Returns dict like build_human plus 'mouths' {name: [objs]}, 'sweat',
    and 'expr_base' with the neutral scales/positions expressions start from.
    """
    skin_m = mat(tag + 'Skin', skin, 0.55)
    shirt_m = mat(tag + 'Shirt', shirt, 0.85)
    pants_m = mat(tag + 'Pants', pants, 0.9)
    hair_m = mat(tag + 'Hair', hair, 0.9)
    dark_m = mat(tag + 'FaceDark', (0.10, 0.07, 0.06), 0.5)
    mouth_m = mat(tag + 'Mouth', (0.40, 0.10, 0.10), 0.5)
    cheek_m = mat(tag + 'Cheek', (0.98, 0.60, 0.50), 0.6)
    shoe_m = mat(tag + 'Shoe', (0.10, 0.10, 0.12), 0.7)
    sweat_m = mat(tag + 'Sweat', (0.45, 0.75, 1.0), 0.25)
    P = {}
    root = mk_empty(tag + 'Chibi', None, (0, 0, 0))
    P['root'] = root
    for side, sx in (('L', -1), ('R', 1)):
        hip = mk_empty(tag + 'Hip' + side, root, (0.16 * sx, 0, 0.56))
        cyl(tag + 'Thigh' + side, (0, 0, -0.14), 0.095, 0.28, pants_m, parent=hip)
        knee = mk_empty(tag + 'Knee' + side, hip, (0, 0, -0.28))
        cyl(tag + 'Shin' + side, (0, 0, -0.12), 0.080, 0.24, pants_m, parent=knee)
        box(tag + 'Shoe' + side, (0, 0.05, -0.265), (0.17, 0.30, 0.10), shoe_m, parent=knee)
    ts = torso_scale
    P['torso'] = sphere(tag + 'Torso', (0, 0, 0.95), (0.40 * ts, 0.28 * ts, 0.42 * ts),
                        shirt_m, parent=root)
    if apron is not None:
        box(tag + 'Apron', (0, 0.265 * ts, 0.92), (0.52, 0.045, 0.56),
            mat(tag + 'ApronM', apron, 0.8), parent=root)
    cyl(tag + 'Neck', (0, 0, 1.28), 0.10, 0.20, skin_m, parent=root)
    head = mk_empty(tag + 'Head', root, (0, 0, 1.34))
    P['head'] = head
    P['skull'] = sphere(tag + 'Skull', (0, 0, 0.32), (0.60, 0.55, 0.62), skin_m, parent=head)
    if hair_style == 'long':
        sphere(tag + 'HairTop', (0, -0.07, 0.42), (0.635, 0.585, 0.65), hair_m, parent=head)
        sphere(tag + 'HairBack', (0, -0.36, 0.02), (0.56, 0.30, 0.52), hair_m, parent=head)
    else:  # 'cap' / 'gray' (gray is just the hair colour passed in)
        sphere(tag + 'HairTop', (0, -0.07, 0.42), (0.635, 0.585, 0.65), hair_m, parent=head)
    P['eyes'] = []
    P['pupils'] = []  # white highlight dots; scaled together with the eyes
    P['brows'] = []
    P['cheeks'] = []
    for side, sx in (('L', -1), ('R', 1)):
        e = sphere(tag + 'Eye' + side, (0.21 * sx, 0.515, 0.38),
                   (0.055, 0.022, 0.088), dark_m, parent=head)
        hl = sphere(tag + 'Hi' + side, (0.195 * sx, 0.532, 0.435),
                    (0.020, 0.010, 0.028), mat(tag + 'HiM', (0.99, 0.99, 0.99), 0.3), parent=head)
        b = box(tag + 'Brow' + side, (0.21 * sx, 0.462, 0.585),
                (0.17, 0.032, 0.040), hair_m, parent=head)
        c = sphere(tag + 'Cheek' + side, (0.37 * sx, 0.43, 0.24),
                   (0.105, 0.030, 0.070), cheek_m, parent=head)
        sphere(tag + 'Ear' + side, (0.585 * sx, 0, 0.30),
               (0.050, 0.090, 0.120), skin_m, parent=head)
        P['eyes'].append(e)
        P['pupils'].append(hl)
        P['brows'].append(b)
        P['cheeks'].append(c)
    mouths = {}
    smile = [sphere(tag + 'Smile%d' % i, p, (0.023, 0.023, 0.023), mouth_m, parent=head)
             for i, p in enumerate(_arc_pts(0, 0.535, 0.125, 0.088, 0.050))]
    frown = [sphere(tag + 'Frown%d' % i, p, (0.023, 0.023, 0.023), mouth_m, parent=head)
             for i, p in enumerate(_arc_pts(0, 0.545, 0.125, 0.088, -0.050))]
    mouths['smile'] = smile
    mouths['frown'] = frown
    mouths['flat'] = [box(tag + 'MouthFlat', (0, 0.535, 0.130), (0.12, 0.018, 0.030),
                          mouth_m, parent=head)]
    mouths['open'] = [sphere(tag + 'MouthOpen', (0, 0.530, 0.115), (0.052, 0.020, 0.068),
                             mouth_m, parent=head)]
    mouths['small_o'] = [sphere(tag + 'MouthO', (0, 0.532, 0.120), (0.034, 0.018, 0.036),
                                mouth_m, parent=head)]
    P['mouths'] = mouths
    if mustache:
        P['mustache'] = box(tag + 'Mustache', (0, 0.552, 0.238), (0.27, 0.035, 0.055),
                            mat(tag + 'Stache', (0.55, 0.53, 0.50), 0.9), parent=head)
    P['sweat'] = [sphere(tag + 'SweatL', (-0.56, 0.30, 0.52), (0.045, 0.030, 0.070),
                         sweat_m, parent=head),
                  sphere(tag + 'SweatR', (0.56, 0.30, 0.52), (0.045, 0.030, 0.070),
                         sweat_m, parent=head)]
    P['armL'] = _limb(root, (-0.42, 0, 1.22), 0.30, 0.26, 0.088, shirt_m, skin_m, tag + 'L')
    P['armR'] = _limb(root, (0.42, 0, 1.22), 0.30, 0.26, 0.088, shirt_m, skin_m, tag + 'R')
    base = {'eyes': [tuple(o.scale) for o in P['eyes']],
            'pupils': [tuple(o.scale) for o in P['pupils']],
            'brows': [tuple(o.location) for o in P['brows']],
            'cheeks': [tuple(o.scale) for o in P['cheeks']],
            'mouths': {k: [tuple(o.scale) for o in v] for k, v in mouths.items()},
            'sweat': [tuple(o.scale) for o in P['sweat']]}
    P['expr_base'] = base
    apply_expression(P, 'senyum', frame=1)
    return P


def apply_expression(P, expr, frame=1):
    """Set a chibi facial expression at `frame` (keyframes, so a scene can
    change expression mid-shot by calling again at a later frame)."""
    cfg = CHIBI_EXPRESSIONS[expr]
    base = P['expr_base']
    for o, bs in zip(P['eyes'], base['eyes']):
        key(o, frame, scale=(bs[0], bs[1], bs[2] * cfg['eye']))
    for o, bs in zip(P['pupils'], base['pupils']):
        key(o, frame, scale=(bs[0], bs[1], bs[2] * cfg['eye']))
    for o, bl in zip(P['brows'], base['brows']):
        sx = -1 if bl[0] < 0 else 1
        key(o, frame, loc=(bl[0], bl[1], bl[2] + cfg['brow_dz']),
            rot=(0, cfg['brow_rot'] * sx, 0))
    for o, bs in zip(P['cheeks'], base['cheeks']):
        f = cfg['cheek']
        key(o, frame, scale=(bs[0] * f, bs[1], bs[2] * f))
    for name, objs in P['mouths'].items():
        for o, bs in zip(objs, base['mouths'][name]):
            f = 1.0 if name == cfg['mouth'] else 0.001
            key(o, frame, scale=(bs[0] * f, bs[1] * f, bs[2] * f))
    for o, bs in zip(P['sweat'], base['sweat']):
        f = 1.0 if cfg['sweat'] else 0.001
        key(o, frame, scale=(bs[0] * f, bs[1] * f, bs[2] * f))


# ---------------------------------------------------------------- rendering
def render_segment(project_dir, idx, dur_s, build_fn, width, height, fps, line=None):
    """Clear scene, build one segment, render frames, encode to mp4, clean frames.

    Parallel rendering: when env SEG_ONLY is set (e.g. "4-5" or "0,3,7"),
    segments outside the set are NOT rendered; the entry is still returned
    (file name + duration are deterministic) so scenes.json stays complete
    in every parallel job. The assemble job merges segment files from all
    jobs."""
    seg_only = os.environ.get('SEG_ONLY', '').strip()
    if seg_only:
        wanted = set()
        for part in seg_only.split(','):
            part = part.strip()
            if not part:
                continue
            if '-' in part:
                a, b = part.split('-', 1)
                wanted.update(range(int(a), int(b) + 1))
            else:
                wanted.add(int(part))
        if idx not in wanted:
            frames = max(10, int(round(dur_s * fps)))
            print('--- segment %02d skipped (SEG_ONLY=%s)' % (idx, seg_only))
            return {'file': 'out/scenes/s%02d.mp4' % idx,
                    'duration': frames / float(fps), 'line': line}
    clear_scene()
    sc = bpy.context.scene
    setup_render(sc, width, height, fps)
    frames = max(10, int(round(dur_s * fps)))
    build_fn(sc, frames)
    sc.frame_start = 1
    sc.frame_end = frames
    fdir = os.path.join(project_dir, 'frames_tmp')
    if os.path.isdir(fdir):
        shutil.rmtree(fdir)
    os.makedirs(fdir, exist_ok=True)
    sc.render.filepath = os.path.join(fdir, 'f_')
    bpy.ops.render.render(animation=True)
    out_rel = 'out/scenes/s%02d.mp4' % idx
    out_abs = os.path.join(project_dir, out_rel)
    os.makedirs(os.path.dirname(out_abs), exist_ok=True)
    cmd = ['ffmpeg', '-y', '-framerate', str(fps), '-start_number', '1',
           '-i', os.path.join(fdir, 'f_%04d.png'),
           '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-r', str(fps), out_abs]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError('ffmpeg segment encode failed: ' + res.stderr[-2000:])
    shutil.rmtree(fdir, ignore_errors=True)
    return {'file': out_rel, 'duration': frames / float(fps), 'line': line}
