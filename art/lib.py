# A small kit for building the rooms. Units are metres. The open front of a room is the plane y=0, the back wall is y=DEEP.
import bpy, bmesh, math, random, os, sys
from mathutils import Vector, Matrix, Euler
W, H, DEEP, CAM = 8.0, 4.0, 4.4, 13.0
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; NIGHT = '#12163a'; AMBER = '#ffb81f'
def reset(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(seed); M.clear(); F.clear(); return bpy.context.scene
M, F = {}, {}
def rgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]; return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def mat(hexc='#ffffff', rough=.55, metal=0, emit=0, trans=0, coat=0, spec=.5, ior=1.45, alpha=1, sss=0):
    k = (hexc, rough, metal, emit, trans, coat, spec, ior, alpha, sss)
    if k in M: return M[k]
    m = bpy.data.materials.new('m' + str(len(M))); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF'); s = b.inputs
    s['Base Color'].default_value = rgb(hexc); s['Roughness'].default_value = rough; s['Metallic'].default_value = metal; s['Transmission Weight'].default_value = trans; s['IOR'].default_value = ior; s['Coat Weight'].default_value = coat; s['Coat Roughness'].default_value = .12; s['Specular IOR Level'].default_value = spec; s['Alpha'].default_value = alpha
    if sss: s['Subsurface Weight'].default_value = sss; s['Subsurface Radius'].default_value = (.05, .02, .01)
    if emit: s['Emission Color'].default_value = rgb(hexc); s['Emission Strength'].default_value = emit
    M[k] = m; return m
def imgmat(path, strength=1.6, rough=.7):
    m = bpy.data.materials.new('img'); m.use_nodes = True; n = m.node_tree; b = n.nodes.get('Principled BSDF'); t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .05; n.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = strength; return m
def put(o, loc=(0, 0, 0), rot=(0, 0, 0), m=None, parent=None):
    o.location = loc; o.rotation_euler = Euler([math.radians(a) for a in rot]); bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if parent: o.parent = parent
    return o
def group(loc=(0, 0, 0), rz=0, s=1, parent=None):
    e = bpy.data.objects.new('g', None); put(e, loc, (0, 0, rz), parent=parent); e.scale = (s, s, s); return e
def mesh(bm, smooth=True, angle=35):
    me = bpy.data.meshes.new('x'); bm.normal_update(); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(angle))
    return me
def box(size, loc, m, r=.02, rot=(0, 0, 0), parent=None, seg=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); r = min(r, min(size) * .49)
    if r > 0: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=r, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
    o = bpy.data.objects.new('box', mesh(bm, r > .012, 40)); put(o, loc, rot, m, parent)
    if r > .012: w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    return o
def cyl(r, h, loc, m, rot=(0, 0, 0), bev=.01, r2=None, parent=None, v=48):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=v, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bev: e = [x for x in bm.edges if len(x.link_faces) == 2 and any(len(f.verts) > 4 for f in x.link_faces)]; bmesh.ops.bevel(bm, geom=e, offset=min(bev, h * .45), segments=3, profile=.5, affect='EDGES')
    return put(bpy.data.objects.new('cyl', mesh(bm)), loc, rot, m, parent)
def sph(r, loc, m, scale=(1, 1, 1), parent=None, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r); bmesh.ops.scale(bm, vec=scale, verts=bm.verts); return put(bpy.data.objects.new('sph', mesh(bm, angle=180)), loc, rot, m, parent)
def lathe(profile, loc, m, scale=(1, 1, 1), parent=None, rot=(0, 0, 0), smooth=True, v=48):
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in profile]; es = [bm.edges.new((a, b)) for a, b in zip(vs, vs[1:])]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=v); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.scale(bm, vec=scale, verts=bm.verts)
    return put(bpy.data.objects.new('lathe', mesh(bm, angle=180 if smooth else 40)), loc, rot, m, parent)
def curve(profile, n=6):   # smooth a list of (r, z) points
    out = []
    for i in range(len(profile) - 1):
        p0, p1, p2, p3 = profile[max(i - 1, 0)], profile[i], profile[i + 1], profile[min(i + 2, len(profile) - 1)]
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    return [(max(0, a), b) for a, b in out + [profile[-1]]]
def tube(pts, r, m, radii=None, smooth=True, parent=None, closed=False, ends=True, res=8, bend=None):
    # bend: straight runs joined by round elbows of that radius, like plumbing
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; c.resolution_u = 14
    if bend:
        P = [Vector(p) for p in pts]; out = [P[0]]
        for a, b, d in zip(P, P[1:], P[2:]):
            u, v = (a - b).normalized(), (d - b).normalized(); k = min(bend, (a - b).length * .49, (d - b).length * .49); s, e = b + u * k, b + v * k
            out += [((1 - t) ** 2) * s + 2 * (1 - t) * t * (b) + t * t * e for t in [i / 8 for i in range(9)]]
        pts = out + [P[-1]]; smooth = False
    s = c.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        s.bezier_points.add(len(pts) - 1)
        for i, (b, p) in enumerate(zip(s.bezier_points, pts)): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'; b.radius = radii[i] if radii else 1
    else:
        s.points.add(len(pts) - 1)
        for i, (b, p) in enumerate(zip(s.points, pts)): b.co = (*p, 1); b.radius = radii[i] if radii else 1
    s.use_cyclic_u = closed; s.use_smooth = True; o = put(bpy.data.objects.new('tube', c), m=m, parent=parent)
    if ends and not closed:
        for i in (0, -1): sph(r * (radii[i] if radii else 1) * .995, pts[i], m, parent=parent)
    return o
def text(body, size, loc, m, rot=(90, 0, 0), font='AnekCond800', extrude=.02, bevel=.004, align='CENTER', valign='CENTER', parent=None, space=1, line=1):
    if font not in F: F[font] = bpy.data.fonts.load(HERE + 'fonts/' + font + '.ttf')
    c = bpy.data.curves.new('txt', 'FONT'); c.body = body; c.font = F[font]; c.size = size; c.extrude = extrude; c.bevel_depth = bevel; c.bevel_resolution = 2; c.align_x = align; c.align_y = valign; c.space_character = space; c.space_line = line
    return put(bpy.data.objects.new('text', c), loc, rot, m, parent)
def panel(w, h, loc, m, rot=(90, 0, 0), parent=None):      # a flat picture, facing the camera by default
    me = bpy.data.meshes.new('p'); me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    return put(bpy.data.objects.new('panel', me), loc, rot, m, parent)
def light(kind, loc, power, col='#ffffff', size=1, aim=None, sizey=None, spot=60, blend=.6, spread=None):
    l = bpy.data.lights.new('l', kind); l.energy = power; l.color = rgb(col)[:3]
    if kind == 'AREA':
        l.size = size
        if sizey: l.shape = 'RECTANGLE'; l.size_y = sizey
        if spread: l.spread = math.radians(spread)
    else: l.shadow_soft_size = size
    if kind == 'SPOT': l.spot_size = math.radians(spot); l.spot_blend = blend
    o = bpy.data.objects.new('l', l); o.location = loc; bpy.context.scene.collection.objects.link(o)
    if aim: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
def room(wall, floor, ceil=None, side=None, skirting=None, rough=.75):
    ceil, side = ceil or wall, side or wall; t = .2
    box((W + 2 * t, DEEP + t, t), (0, (DEEP + t) / 2, -t / 2), mat(floor, .38, coat=.25), 0); box((W + 2 * t, DEEP + t, t), (0, (DEEP + t) / 2, H + t / 2), mat(ceil, rough), 0)
    box((W + 2 * t, t, H + 2 * t), (0, DEEP + t / 2, H / 2), mat(wall, rough), 0)
    for s in (-1, 1): box((t, DEEP + t, H + 2 * t), (s * (W / 2 + t / 2), (DEEP + t) / 2, H / 2), mat(side, rough), 0)
    if skirting:
        k = mat(skirting, .5); box((W, .03, .16), (0, DEEP - .015, .08), k, .006); [box((.03, DEEP, .16), (s * (W / 2 - .015), DEEP / 2, .08), k, .006) for s in (-1, 1)]
def sign(n, x=.15, z=3.32, y=2.2, col=AMBER, drop=True):      # the lift sign: a lit ring with the floor number, hung from the ceiling
    tube([(x + .3 * math.cos(a), y, z + .3 * math.sin(a)) for a in [i * math.pi / 24 for i in range(48)]], .022, mat(col, emit=9), smooth=False, closed=True); cyl(.27, .05, (x, y + .02, z), mat(NIGHT, .35), (90, 0, 0)); text(str(n), .5, (x, y - .03, z - .012), mat('#ffffff', emit=3.2), extrude=.008)
    if drop: [tube([(x + d, y, z + .27), (x + d, y, H)], .007, mat('#0c0e22', .4), smooth=False, ends=False) for d in (-.13, .13)]
    light('POINT', (x, y - .25, z), 9, col, .2)
SKIN = ['#8d5a3b', '#a56b46', '#c08a5e', '#6f452c']
def person(loc, face=0, top='#e4572e', legs='#22306b', skin=1, hair='#17110f', arms=None, sit=False, shoes='#f4f1ea', bun=False, s=1.0, lean=0, head=(0, 0), kurta=False, legpts=None):
    # faces the camera at face=0. arms: ((elbow),(hand)) for the arm on the left of the picture, then on the right
    g = group(loc, face, s); sk, tp, lg, hr = mat(SKIN[skin % 4], .5, sss=.12), mat(top, .7), mat(legs, .7), mat(hair, .55); dz = -.30 if sit else 0; hip = .78 + dz
    u = group((0, 0, hip), parent=g); u.rotation_euler = (math.radians(lean), 0, 0)
    lathe(curve([(0, -.06), (.13, -.055), (.168, .03), (.158, .18), (.182, .36), (.165, .455), (.085, .515), (.055, .54), (0, .545)]), (0, 0, 0), tp, (1, .72, 1), u)
    if kurta: lathe(curve([(.150, .16), (.192, .02), (.208, -.12), (.238, -.36), (.226, -.365), (.15, .10)]), (0, 0, 0), tp, (1, .78, 1), u)
    cyl(.052, .12, (0, 0, .57), sk, parent=u); h = group((0, 0, .70), parent=u); h.rotation_euler = (math.radians(head[0]), 0, math.radians(head[1])); sph(.15, (0, 0, 0), sk, (.94, .96, 1.06), h); sph(.158, (0, .026, .03), hr, (.99, .98, 1.02), h)
    if bun: sph(.075, (0, .15, .09), hr, parent=h)
    for x in (-1, 1): sph(.028, (x * .142, -.005, -.01), sk, parent=h)
    A = arms or (((-.27, .0, .24), (-.25, -.06, .0)), ((.27, .0, .24), (.25, -.06, .0)))
    for sx, (e, w) in zip((-1, 1), A): tube([(sx * .165, 0, .435), e, w], .052, tp, [1.12, 1, .86], parent=u); sph(.052, w, sk, parent=u); tube([tuple(a + (b - a) * .86 for a, b in zip(e, w)), w], .043, sk, parent=u)
    for i, x in enumerate((-.088, .088)):
        P = legpts[i] if legpts else ([(x, 0, hip), (x * 1.15, -.38, hip - .02), (x * 1.15, -.40, .09)] if sit else [(x, 0, hip), (x * 1.05, -.015, .42), (x * 1.05, 0, .09)])
        tube(P, .072, lg, [1.18, 1, .82], parent=g); f = P[-1]; box((.115, .25, .10), (f[0], f[1] - .045, .05), mat(shoes, .5), .045, parent=g)
    return g
def plant(loc, s=1, pot='#e4572e', leaf='#1f7a4d', n=11, seed=3):
    r = random.Random(seed); g = group(loc, 0, s); lathe([(0, 0), (.15, 0), (.19, .30), (.205, .30), (.205, .34), (.17, .34), (.16, .30), (0, .29)], (0, 0, 0), mat(pot, .5), parent=g, smooth=False)
    for i in range(n):
        a, l, up = i * 2.4 + r.random(), r.uniform(.45, .8), r.uniform(.5, .95); d = Vector((math.cos(a), math.sin(a), 0)); P = [Vector((0, 0, .3)), d * .12 * l + Vector((0, 0, .3 + up * .5)), d * .42 * l + Vector((0, 0, .3 + up * .72)), d * .72 * l + Vector((0, 0, .3 + up * .55))]
        tube([tuple(p) for p in P], .055, mat(leaf, .45), [.25, 1, 1.05, .12], parent=g)
    return g
def world(col=NIGHT, k=.35):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = rgb(col); b.inputs[1].default_value = k
def camera(eye=2.5, dist=CAM, w=W, h=H, mid=None):      # one-point view: the frame is exactly the open front of the room
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = (0, -dist, eye); o.rotation_euler = (math.pi / 2, 0, 0); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o
    c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 36 * dist / w; c.shift_y = ((h / 2 if mid is None else mid) - eye) / w; c.clip_end = 400; return o
def render(name, px=960, samples=32, aspect=None, look='AgX - Punchy', exposure=0, depth=False, film=False, border=None):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .015; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 9; c.diffuse_bounces = 4; c.glossy_bounces = 4; c.transmission_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.blur_glossy = .8
    s.render.resolution_x = px; s.render.resolution_y = round(px * (aspect or H / W)); s.render.film_transparent = film; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if film else 'RGB'; s.render.image_settings.color_depth = '8'
    v = s.view_settings; v.view_transform = 'AgX'; v.look = look; v.exposure = exposure; s.render.filepath = HERE + 'out/' + name + '.png'; import time; t = time.time()
    if not os.environ.get('DEPTHONLY'): bpy.ops.render.render(write_still=True); print('RENDERED', name, px, samples, round(time.time() - t, 1), 's', flush=True)
    if depth:      # a second picture that says how far away everything is, for the moving-camera effect
        m = bpy.data.materials.new('z'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); g, sep, mth, mr, e, out = [n.nodes.new('ShaderNode' + k) for k in ('NewGeometry', 'SeparateXYZ', 'Math', 'MapRange', 'Emission', 'OutputMaterial')]
        d = -s.camera.location.y; mth.operation = 'DIVIDE'; mth.inputs[0].default_value = d; add = n.nodes.new('ShaderNodeMath'); add.operation = 'ADD'; add.inputs[1].default_value = d; n.links.new(g.outputs['Position'], sep.inputs[0]); n.links.new(sep.outputs['Y'], add.inputs[0]); n.links.new(add.outputs[0], mth.inputs[1]); n.links.new(mth.outputs[0], mr.inputs['Value']); mr.inputs['From Min'].default_value = 1; mr.inputs['From Max'].default_value = d / (d + DEEP); n.links.new(mr.outputs['Result'], e.inputs['Color']); n.links.new(e.outputs[0], out.inputs[0])
        s.view_layers[0].material_override = m; c.samples = 4; c.use_denoising = False; v.view_transform = 'Standard'; v.look = 'None'; v.exposure = 0; s.render.film_transparent = False; s.render.image_settings.color_mode = 'BW'; s.render.resolution_x = min(px, 2000); s.render.resolution_y = round(s.render.resolution_x * (aspect or H / W)); s.render.filepath = HERE + 'out/' + name + '-depth.png'; bpy.ops.render.render(write_still=True); s.view_layers[0].material_override = None
class grow:      # everything built inside is scaled up around a point on the floor
    def __init__(s, k, at=(1.2, 1.6, 0), move=(0, 0, 0)): s.k, s.at, s.move = k, Vector(at), Vector(move)
    def __enter__(s): s.before = set(bpy.data.objects); return s
    def __exit__(s, *a):
        bpy.context.view_layer.update(); T = Matrix.Translation(s.at + s.move) @ Matrix.Scale(s.k, 4) @ Matrix.Translation(-s.at)
        for o in bpy.data.objects:
            if o not in s.before and o.parent is None:
                if o.type == 'LIGHT': o.location = T @ o.location
                else: o.matrix_world = T @ o.matrix_world
def stage(key=1900, fill=420, spot=620, wall=190, aim=(.9, 2.6, 1.3), spotaim=(1.5, 1.9, .7), warm='#fff1dc', cool='#8fc0ff', on=True):
    if not on: light('AREA', (-3.2, -6, 6), 60, '#6f8dff', 5, (.6, 2.4, 1.0)); return
    light('AREA', (-2.6, -5.5, 5.8), key, warm, 2.6, aim); light('AREA', (5.2, -3.0, 3.0), fill, cool, 2.0, (1.0, 2.2, 1.3)); light('SPOT', (spotaim[0] + .05, .7, 3.92), spot, '#ffd9a0', .22, spotaim, spot=74, blend=.9); light('AREA', (-1.6, 2.2, 3.94), wall, '#ffe3bb', 1.6, (-2.0, 3.4, 1.2))
def ring(r, loc, m, thick=.02, rot=(0, 0, 0), parent=None, n=40):
    return tube([(r * math.cos(a), r * math.sin(a), 0) for a in [i * 2 * math.pi / n for i in range(n)]], thick, m, smooth=False, closed=True, parent=group(loc, parent=parent) if rot == (0, 0, 0) else turned(loc, rot, parent))
def turned(loc, rot, parent=None):
    g = group(loc, parent=parent); g.rotation_euler = Euler([math.radians(a) for a in rot]); return g
def glass_of(loc, liquid='#d98b3f', s=1, parent=None, glow=.45):      # a small glass of tea (or of data)
    g = group(loc, 0, s, parent); lathe([(0, 0), (.045, 0), (.052, .13), (.047, .13), (.041, .012), (0, .012)], (0, 0, 0), mat('#ffffff', .03, trans=1), parent=g, smooth=False); lathe([(0, .013), (.040, .013), (.045, .10), (0, .10)], (0, 0, 0), mat(liquid, .2, emit=glow), parent=g, smooth=False); return g
def chair(loc, face, col='#1f3bd0', s=1):      # an armchair
    g = group(loc, face, s); m = mat(col, .8); box((.86, .78, .24), (0, 0, .30), m, .09, parent=g, seg=5); box((.86, .22, .74), (0, .36, .62), m, .10, parent=g, seg=5); [box((.17, .74, .36), (x * .42, -.02, .44), m, .08, parent=g, seg=5) for x in (-1, 1)]; [cyl(.03, .16, (x * .34, y * .28, .09), mat('#3a1c10', .4), parent=g) for x in (-1, 1) for y in (-1, 1)]; return g
def shaped(body, font, size, loc, m, rot=(90, 0, 0), extrude=.01, parent=None):      # words in scripts that need real shaping, such as Telugu
    import uharfbuzz as hb
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    f = hb.Font(hb.Face(hb.Blob.from_file_path(HERE + 'fonts/' + font + '.ttf'))); b = hb.Buffer(); b.add_str(body); b.guess_segment_properties(); hb.shape(f, b); tt = TTFont(HERE + 'fonts/' + font + '.ttf'); gs, order, k = tt.getGlyphSet(), tt.getGlyphOrder(), size / tt['head'].unitsPerEm
    c = bpy.data.curves.new('s', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = extrude; x = 0; total = sum(p.x_advance for p in b.glyph_positions)
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        pen = DecomposingRecordingPen(gs); gs[order[info.codepoint]].draw(pen); pts, ox, oy = [], x + pos.x_offset - total / 2, pos.y_offset
        def flush():
            if len(pts) > 2: s = c.splines.new('POLY'); s.points.add(len(pts) - 1); [setattr(q, 'co', ((a + ox) * k, (d + oy) * k, 0, 1)) for q, (a, d) in zip(s.points, pts)]; s.use_cyclic_u = True
        for op, a in pen.value:
            if op == 'moveTo': pts = [a[0]]
            elif op == 'lineTo': pts.append(a[0])
            elif op == 'qCurveTo':
                on = list(a); p0 = pts[-1]
                for i in range(len(on) - 1):
                    q = on[i]; e = on[-1] if i == len(on) - 2 else ((on[i][0] + on[i + 1][0]) / 2, (on[i][1] + on[i + 1][1]) / 2); pts += [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * q[0] + t * t * e[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * q[1] + t * t * e[1]) for t in [j / 6 for j in range(1, 7)]]; p0 = e
            elif op == 'curveTo': p0, (q, r2, e) = pts[-1], a; pts += [tuple((1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * q[i] + 3 * (1 - t) * t * t * r2[i] + t ** 3 * e[i] for i in (0, 1)) for t in [j / 8 for j in range(1, 9)]]
            elif op in ('closePath', 'endPath'): flush(); pts = []
        x += pos.x_advance
    return put(bpy.data.objects.new('shaped', c), loc, rot, m, parent)
