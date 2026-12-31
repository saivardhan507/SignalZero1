from lib import *
def screen(tex, w, h, loc, rz=0, k=1.5, stand=True):
    g = group(loc, rz); box((w + .05, .05, h + .05), (0, .03, 0), mat('#0b0d1f', .3, coat=.6), .022, parent=g); panel(w, h, (0, 0, 0), imgmat(HERE + 'tex/' + tex + '.png', k), parent=g)
    if stand: box((.05, .04, .20), (0, .06, -h / 2 - .10), mat('#c9d2f2', .3, 1), .01, parent=g); box((.26, .18, .02), (0, .04, -h / 2 - .20), mat('#c9d2f2', .3, 1), .008, parent=g)
    return g
def coins(loc, n, s=1, seed=1):
    r = random.Random(seed); g = group(loc, 0, s); [cyl(.13, .036, (r.uniform(-.012, .012), r.uniform(-.012, .012), .019 + i * .038), mat('#f7c23c' if i % 5 else '#ffd873', .22, 1), bev=.008, parent=g, v=40) for i in range(n)]; return g
def build(on=True):
    room('#b3173f', '#2a0d24', '#6d0e2a', '#9c1337', '#5f0c25'); dark = mat('#12142b', .35, coat=.4); steel = mat('#c9d2f2', .3, 1)
    screen('wall', 3.30, 1.86, (2.02, 4.24, 2.66), k=1.25, stand=False); box((3.42, .02, .05), (2.02, 4.20, 1.64), mat(AMBER, emit=6), .005)
    G = grow(1.2, (1.75, 1.6, 0), (.05, 0, 0)); G.__enter__(); dy = 2.15; box((2.95, .78, .055), (1.75, dy, .80), mat('#4a1b2f', .35, coat=.5), .02); [box((.06, .66, .78), (1.75 + s * 1.38, dy, .39), dark, .015) for s in (-1, 1)]; box((2.7, .02, .02), (1.75, dy - .37, .765), mat('#ff86a8', emit=6), .004)
    screen('mon1', .86, .54, (.86, dy + .12, 1.31), 16); screen('mon2', .92, .575, (1.78, dy + .20, 1.33)); screen('mon3', .86, .54, (2.70, dy + .12, 1.31), -16); box((.46, .15, .02), (1.76, dy - .20, .838), mat('#e9ecff', .5), .008); [box((.03, .025, .008), (1.56 + i * .04, dy - .235 + j * .04, .852), mat('#9aa3d6', .6), .002) for i in range(11) for j in range(3)]; box((.07, .11, .03), (2.14, dy - .20, .845), mat('#e9ecff', .4), .014); glass_of((1.22, dy - .16, .828), s=1.2); [coins((.52 + a, dy - .16 + b, .828), n, .8, n) for a, b, n in ((0, 0, 7), (.22, .05, 4))]
    px, py = 1.74, 1.28; cyl(.30, .04, (px, py, .06), dark, bev=.012); cyl(.03, .34, (px, py, .24), steel); box((.52, .50, .10), (px, py, .44), dark, .045, seg=5); box((.50, .09, .62), (px, py - .27, .82), mat('#ff6b57', .7), .044, (-6, 0, 0), seg=5); box((.06, .05, .30), (px, py - .29, .55), steel, .01)
    person((px, py, 0), 176, '#ffffff', '#1c3ad8', 1, sit=True, arms=(((-.31, -.04, .24), (-.17, -.46, .33)), ((.31, -.04, .24), (.20, -.46, .33))), head=(0, 8))
    person((3.04, 1.26, 0), -58, '#ffb81f', '#12142b', 0, arms=(((-.28, -.08, .22), (-.16, -.33, .30)), ((.27, .0, .24), (.22, -.06, .0))), bun=True); glass_of((2.76, 1.08, 1.12), s=1.25); G.__exit__()
    for i, n in enumerate((4, 7, 10, 14, 19)): coins((-3.15 + i * .42, 3.45 - (i % 2) * .10, 0), n, 1.28, i + 2)
    stage(1750, 520, 300, 230, aim=(.9, 2.6, 1.4), spotaim=(1.8, 1.7, .8), cool='#a9b8ff', on=on); light('POINT', (1.8, 1.55, 1.35), 14 if on else 4, '#9ff5d0', .4); sign(6, x=-.12, z=3.42, y=1.7)
if __name__ == '__main__':
    reset(6); world(k=.25); build(); camera(); render('r6', int(sys.argv[1]), int(sys.argv[2]), depth=len(sys.argv) > 3, exposure=float(os.environ.get('EXPO', 0)))
