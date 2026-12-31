from lib import *
import addon_utils
def model(path, width):      # the client's own building model, scaled to stand on the table
    addon_utils.enable('io_scene_gltf2', default_set=False); before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update()
    P = [o.matrix_world @ Vector(c) for o in new if o.type == 'MESH' for c in o.bound_box]; lo, hi = [Vector([f(p[i] for p in P) for i in range(3)]) for f in (min, max)]; k = width / max(hi.x - lo.x, hi.y - lo.y); e = group(); 
    for o in new:
        if o.parent is None: o.parent = e; o.matrix_parent_inverse = Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)))
    e.scale = (k, k, k); print('model', [round(x, 2) for x in hi - lo], 'scale', round(k, 4)); return e
def build(on=True):
    room('#b9a5ff', '#33217f', '#8f78e6', '#ab95f7', '#7a63cf'); navy, white, amber = mat('#1a2358', .4, coat=.4), mat('#ffffff', .35, coat=.5), mat(AMBER, .35, coat=.5); wood = mat('#c98d4b', .45, coat=.3)
    box((1.78, .04, 1.30), (2.78, 4.36, 2.52), white, .012); panel(1.66, 1.19, (2.78, 4.335, 2.52), imgmat(HERE + 'tex/blue.png', .85)); [cyl(.035, .03, (2.78 + a * .80, 4.325, 2.52 + b * .56), mat('#ff4d3d', .3, coat=.5), (90, 0, 0)) for a in (-1, 1) for b in (-1, 1)]
    for x, z, a, c in ((1.42, 2.86, -3, '#fff6e4'), (1.52, 2.10, 4, '#fff6e4')): s = turned((x, 4.36, z), (0, a, 0)); box((.66, .015, .50), (0, 0, 0), mat(c, .8), .004, parent=s); [tube([(-.22 + i * .09, -.012, -.13), (-.22 + i * .09, -.012, -.13 + .06 + .05 * ((i * 7) % 5))], .010, navy, smooth=False, parent=s) for i in range(6)]; cyl(.028, .03, (0, -.015, .21), mat('#ff4d3d', .3, coat=.5), (90, 0, 0), parent=s)
    G = grow(1.24, (1.6, 1.8, 0), (.02, 0, 0)); G.__enter__(); tx, ty = 1.62, 1.98; cyl(.30, .05, (tx, ty, .03), navy, bev=.015); cyl(.10, .74, (tx, ty, .40), navy); cyl(1.04, .07, (tx, ty, .80), white, bev=.03, v=96); cyl(1.0, .012, (tx, ty, .842), mat('#d9d0ff', .5), v=96); ring(1.045, (tx, ty, .80), mat(AMBER, emit=6), .014, n=96)
    [box((.012, .05, .004), (tx + .94 * math.cos(a), ty + .94 * math.sin(a), .850), navy, 0, (0, 0, math.degrees(a) - 90)) for a in [i * math.pi / 18 for i in range(36)]]
    b = model(HERE + '../public/models/modern_building.glb', 1.72); b.location = (tx, ty, .85); b.rotation_euler = (0, 0, math.radians(BUILD))
    tube([(tx, ty, 3.6), (tx, ty, 2.36)], .012, navy, smooth=False, ends=False); lathe(curve([(.03, .34), (.09, .32), (.16, .18), (.36, 0)]), (tx, ty, 2.04), amber); lathe(curve([(.02, .32), (.08, .30), (.15, .17), (.35, .004)]), (tx, ty, 2.04), mat('#fff3d0', .6, emit=1.5)); sph(.075, (tx, ty, 2.14), mat('#fff0c8', emit=18 if on else 0))
    light('SPOT', (tx, ty, 2.08), 520 if on else 0, '#ffe6b8', .1, (tx, ty, .8), spot=110, blend=.7)
    person((.20, 1.42, 0), 66, '#ff6b57', '#141d52', 0, arms=(((-.27, -.04, .22), (-.14, -.26, .06)), ((.28, -.20, .36), (.16, -.50, .42))), bun=True, lean=6)
    person((2.98, 1.46, 0), -58, '#ffffff', '#1c3ad8', 1, arms=(((-.27, -.10, .20), (-.12, -.33, .20)), ((.27, -.10, .20), (.12, -.33, .20))), head=(10, 0)); L = turned((2.695, 1.285, 1.02), (0, 0, -58)); box((.50, .34, .022), (0, 0, 0), mat('#c9d2f2', .3, 1), .010, parent=L); S = turned((0, .17, .17), (-14, 0, 0), L); box((.50, .02, .33), (0, 0, 0), mat('#c9d2f2', .3, 1), .009, parent=S)
    G.__exit__()
    lathe([(0, 0), (.20, 0), (.24, .52), (.225, .52), (.19, .02), (0, .02)], (-3.02, 3.6, 0), navy, smooth=False); r = random.Random(2); [cyl(.042, .72, (-3.02 + r.uniform(-.11, .11), 3.6 + r.uniform(-.10, .10), .46), mat(c, .7), (r.uniform(-9, 9), r.uniform(-11, 11), 0), v=24) for c in ('#ffffff', '#fff6e4', '#1c3ad8', '#ffffff', '#ffd84a', '#ffffff')]
    box((.40, .40, .40), (-2.15, 3.45, .20), mat('#ff6b57', .5, coat=.3), .02, (0, 0, 14)); sph(.21, (-1.62, 3.30, .21), mat(AMBER, .35, coat=.5)); lathe([(0, .46), (.23, 0), (0, 0)], (-2.12, 3.46, .40), mat('#33c98f', .4, coat=.4), smooth=False, v=4)
    stage(1250, 300, 60, 210, aim=(1.0, 2.6, 1.5), spotaim=(1.9, 1.9, .9), warm='#fff7ee', on=on); sign(4, x=-.10, z=3.44, y=1.6)
BUILD = 28
if __name__ == '__main__':
    reset(4); world(k=.25); build(); camera(); render('r4', int(sys.argv[1]), int(sys.argv[2]), depth=len(sys.argv) > 3, exposure=float(os.environ.get('EXPO', 0)))
