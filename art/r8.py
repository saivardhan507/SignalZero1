from lib import *
def gauge(loc, s=1, parent=None, a=40):
    g = group(loc, 0, s, parent); cyl(.15, .07, (0, 0, 0), mat('#f0c04a', .22, 1), (90, 0, 0), parent=g); cyl(.125, .012, (0, -.036, 0), mat('#ffffff', .4, emit=.3), (90, 0, 0), parent=g); n = turned((0, -.046, 0), (0, a, 0), g); box((.014, .006, .10), (0, 0, .04), mat('#e4402b', .4), .002, parent=n)
    for i in range(9): t = turned((0, -.044, 0), (0, -120 + i * 30, 0), g); box((.008, .004, .02), (0, 0, .105), mat(NIGHT), 0, parent=t)
def valve(loc, col='#ff4d3d', s=1, parent=None):
    g = turned(loc, (90, 0, 0), parent); g.scale = (s, s, s); ring(.10, (0, 0, .07), mat(col, .35, coat=.5), .018, parent=g); [box((.19, .018, .012), (0, 0, .07), mat(col, .35), .004, (0, 0, k), g) for k in (0, 60, 120)]; cyl(.016, .10, (0, 0, .03), mat('#c9d2f2', .3, 1), parent=g)
def build(on=True):
    room('#1c3ad8', '#c9d5ff', '#142aa6', '#1932c4', '#1226a0'); steel = mat('#f5f7ff', .25, coat=.7)
    cols = ['#ffffff', AMBER, '#ff6b57', '#3fd9a0', '#ff9ecb', '#ffd84a', '#8fd0ff', '#ff4d3d', '#ffffff', '#3fd9a0', AMBER, '#ff9ecb']; tags = ['Excel', 'Orders', 'CRM', 'Stock', 'Email', 'Bank', 'Shop', 'Forms', 'Files', 'App', 'ERP', 'Web']
    for i, (c, t) in enumerate(zip(cols, tags)):
        x, y = .30 + i * .298, 2.62 if i % 2 == 0 else 3.12; m = mat(c, .3, coat=.6); tube([(x, y, 4.05), (x, y, 2.42)], .088, m, smooth=False, ends=False); [cyl(.118, .06, (x, y, z), m, bev=.014) for z in (2.66, 3.62)]; z = 3.02 if i % 2 == 0 else 3.34; cyl(.104, .15, (x, y, z), mat('#ffffff', .5), bev=.01); text(t, .098, (x, y - .108, z), mat(NIGHT), extrude=.002, bevel=0)
    X, Y, Z = 1.94, 2.87, 2.30; cyl(.27, 3.75, (X, Y, Z), steel, (0, 90, 0), .02); [sph(.268, (X + s * 1.875, Y, Z), steel, (.55, 1, 1)) for s in (-1, 1)]; [cyl(.295, .09, (X + k, Y, Z), mat(AMBER, .3, coat=.5), (0, 90, 0), .02) for k in (-1.6, -.75, .75, 1.6)]
    gauge((X - 1.18, Y - .30, Z), 1.35, a=-50); gauge((X + 1.18, Y - .30, Z), 1.35, a=60); [valve((X + k, Y - .26, Z + .02), s=1.2) for k in (-.38, .38)]
    G = grow(1.2, (1.6, 1.7, 0), (.02, 0, 0)); G.__enter__(); tx, ty = 1.60, 1.72; gl = mat('#ffffff', .02, trans=1, ior=1.3); am = mat('#ffae14', .3, emit=1.5)
    tube([(tx + .2, 2.62, 1.90), (tx + .2, 2.62, 1.60), (tx, ty, 1.60), (tx, ty, 1.18)], .125, gl, bend=.2, ends=False, res=12); tube([(tx + .2, 2.62, 1.92), (tx + .2, 2.62, 1.60), (tx, ty, 1.60), (tx, ty, .5)], .075, mat('#ffc43d', .3, emit=5), bend=.2, ends=False); cyl(.18, .07, (tx + .2, 2.62, 1.86), steel)
    cyl(.72, .16, (tx, ty, .08), steel, bev=.03, v=72); lathe([(.60, .16), (.60, 1.18), (.575, 1.18), (.575, .17)], (tx, ty, 0), gl, smooth=False, v=72); cyl(.57, .74, (tx, ty, .54), am, bev=.02, v=72); cyl(.64, .07, (tx, ty, 1.20), steel, bev=.02, v=72); [sph(r, (tx + a, ty - .30 + b, z), mat('#fff0c2', .2, emit=9)) for r, a, b, z in ((.03, .2, 0, .7), (.02, -.25, .02, .55), (.025, .05, -.1, .42), (.018, -.1, -.05, .78), (.02, .32, .05, .5))]
    tube([(tx + .56, ty - .12, .42), (tx + .86, ty - .12, .42), (tx + .86, ty - .12, .33)], .035, mat('#f0c04a', .22, 1), bend=.05); valve((tx + .72, ty - .17, .43), s=.55); cyl(.17, .20, (tx + .86, ty - .12, .10), steel, bev=.02); glass_of((tx + .86, ty - .12, .20), AMBER, 1.1, glow=3)
    person((2.74, 1.22, 0), -38, '#ff6b57', '#141d52', 2, arms=(((-.30, -.12, .26), (-.16, -.36, .44)), ((.27, .02, .24), (.23, -.10, .02)))); glass_of((2.51, .955, 1.24), AMBER, 1.25, glow=4)
    person((.22, 1.15, 0), 48, '#ffd84a', '#7a1f3d', 0, arms=(((-.27, -.10, .22), (-.10, -.32, .20)), ((.28, -.10, .22), (.10, -.32, .22))), bun=True, kurta=True); t = turned((.49, .92, 1.04), (-52, 0, 48)); box((.32, .02, .24), (0, 0, 0), mat(NIGHT, .3), .009, parent=t); box((.28, .004, .20), (0, -.012, 0), mat('#8ff5d2', emit=2.4), .001, parent=t)
    light('POINT', (tx, ty - .75, .75), 40 if on else 0, '#ffc25a', .3); G.__exit__()
    box((.62, .34, .30), (-3.02, 3.55, .16), mat('#ff4d3d', .35, coat=.5), .03, (0, 0, 8)); box((.64, .36, .05), (-3.02, 3.55, .30), mat(NIGHT, .4), .012, (0, 0, 8)); tube([(-3.18, 3.53, .32), (-3.18, 3.53, .46), (-2.86, 3.57, .46), (-2.86, 3.57, .32)], .022, mat(NIGHT, .4), bend=.06)
    [ring(.34 - k * .012, (-1.98, 3.55, .05 + k * .075), mat('#ffd84a', .4, coat=.4), .042) for k in range(4)]; tube([(-1.64, 3.5, .10), (-1.30, 3.2, .05), (-1.05, 3.35, .05)], .042, mat('#ffd84a', .4, coat=.4)); tube([(-2.72, 3.05, .09), (-2.25, 3.10, .09), (-2.25, 3.10, .36)], .085, mat('#3fd9a0', .3, coat=.6), bend=.16)
    stage(2300, 420, 480, 260, warm='#ffffff', on=on); sign(8, x=-.16, z=3.42, y=1.7)
if __name__ == '__main__':
    reset(8); world(k=.25); build(); camera(); render('r8', int(sys.argv[1]), int(sys.argv[2]), depth=len(sys.argv) > 3, exposure=float(os.environ.get('EXPO', 0)))
