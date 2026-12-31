from lib import *
def bubble(w, h, loc, m, body, size, ink, tail=-1, rz=0, parent=None):      # a speech bubble with words on it
    g = group(loc, rz, parent=parent); box((w, .14, h), (0, 0, 0), m, .069, parent=g, seg=5); lathe([(0, -.2), (.085, .02), (0, .02)], (tail * w * .30, 0, -h / 2), m, (1, .7, 1), g, (0, tail * -24, 0), smooth=False); text(body, size, (0, -.075, 0), ink, extrude=.004, bevel=0, parent=g, line=.92); return g
def robot(loc, face=0, shell='#f3f0e8', accent=AMBER, s=1, hands=None):
    g = group(loc, face, s); w, d, e, j = mat(shell, .28, coat=.6), mat('#11152f', .12, coat=1), mat('#8ff5d2', emit=7), mat('#39406b', .4, .3)
    lathe(curve([(0, .52), (.15, .53), (.24, .66), (.255, .86), (.215, 1.05), (.12, 1.13), (0, 1.14)]), (0, 0, 0), w, (1, .82, 1), g); lathe(curve([(0, .10), (.17, .11), (.19, .22), (.12, .42), (.09, .55)]), (0, 0, 0), j, parent=g); cyl(.09, .03, (0, -.205, .88), mat(accent, emit=3), (90, 0, 0), parent=g)
    cyl(.06, .10, (0, 0, 1.17), j, parent=g); h = group((0, -.01, 1.40), parent=g); box((.50, .36, .38), (0, 0, 0), w, .13, parent=h, seg=7); box((.40, .06, .26), (0, -.165, 0), d, .029, parent=h, seg=5)
    [box((.062, .02, .10), (x, -.20, .005), e, .009, parent=h) for x in (-.09, .09)]; [cyl(.055, .05, (x * .26, 0, 0), mat(accent, .4), (0, 90, 0), parent=h) for x in (-1, 1)]; cyl(.008, .16, (0, .02, .26), j, parent=h); sph(.035, (0, .02, .35), mat(accent, emit=6), parent=h)
    for sx, (el, ha) in zip((-1, 1), hands or (((-.38, -.05, .78), (-.22, -.34, .86)), ((.38, -.05, .78), (.22, -.34, .86)))): sph(.075, (sx * .245, 0, .98), j, parent=g); tube([(sx * .245, 0, .98), el, ha], .038, j, parent=g); sph(.06, ha, w, parent=g)
    return g
def sheet(loc, rot=(0, 0, 0), w=.42, h=.56, mark=2, parent=None, lines=8):      # a page with lines of text, one of them lit
    g = group(loc, parent=parent); g.rotation_euler = Euler([math.radians(a) for a in rot]); box((w, .008, h), (0, 0, 0), mat('#fbf8f0', .8), .003, parent=g); k = mat('#9aa0b8', .8)
    for i in range(lines): z = h / 2 - .07 - i * (h - .12) / lines; ln = w * (.76 if i % 3 != 2 else .5); lit = i == mark; box((ln, .004, .036 if lit else .018), (-(w * .76 - ln) / 2, -.006, z), mat(AMBER, emit=5) if lit else k, .001, parent=g)
    return g
def build(on=True):
    room('#0f8762', '#b45c2d', '#0c5c45', '#0d7655', '#0a5140')
    r = random.Random(4); wood, dark = mat('#7a3f1f', .42, coat=.3), mat('#0a4334', .5); X0, X1 = 1.28, 3.92; Y = DEEP - .36
    box((X1 - X0, .03, 3.62), ((X0 + X1) / 2, DEEP - .03, 1.86), dark, 0); [box((.05, .36, 3.66), (x, Y + .17, 1.86), wood, .01) for x in (X0, (X0 + X1) / 2, X1)]
    cols = ['#f3e7cf', '#f3e7cf', AMBER, '#d8432b', '#2b7f62', '#16245c', '#e98a6b', '#f7f3ea']
    for k in range(7):
        z = .06 + k * .59; box((X1 - X0, .36, .045), ((X0 + X1) / 2, Y + .17, z), wood, .01)
        if k == 6: break
        box((X1 - X0 - .1, .02, .012), ((X0 + X1) / 2, Y + .02, z + .545), mat('#ffd08a', emit=5 if on else 0), 0)
        for a, b in ((X0 + .04, (X0 + X1) / 2 - .04), ((X0 + X1) / 2 + .04, X1 - .04)):
            x = a
            while x < b - .05:
                w = r.choice([.055, .07, .085, .11]); h = r.uniform(.36, .49)
                if r.random() < .07: x += r.uniform(.1, .25); continue
                if x + w > b: break
                t = r.random() < .06; c = mat(r.choice(cols), .6); box((w - .006, .27, h), (x + w / 2 + (.05 if t else 0), Y + .15 + r.uniform(-.02, .03), z + .025 + h / 2), c, .008, (0, 9 if t else 0, 0)); box((w * .55, .004, .07), (x + w / 2 + (.05 if t else 0), Y + .008, z + .025 + h * .72), mat('#fffaf0', .8), 0, (0, 9 if t else 0, 0)); x += w + (.08 if t else .002)
    # ladder
    [tube([(2.05 + dx, 3.35, .02), (2.05 + dx, 3.98, 3.45)], .026, mat(AMBER, .4), smooth=False) for dx in (0, .42)]; [tube([(2.05, 3.35 + .63 * t, .02 + 3.43 * t), (2.47, 3.35 + .63 * t, .02 + 3.43 * t)], .02, mat(AMBER, .4), smooth=False, ends=False) for t in [i / 10 for i in range(1, 10)]]
    # desk, lamp, papers
    G = grow(1.24, (1.25, 1.75, 0), (.40, -.15, 0)); G.__enter__()
    dx, dy = 1.42, 1.75; box((2.05, .86, .06), (dx, dy, .79), wood, .02); [box((.07, .07, .76), (dx + a * .93, dy + b * .35, .38), wood, .012) for a in (-1, 1) for b in (-1, 1)]; box((.62, .70, .55), (dx + .62, dy + .02, .48), wood, .02); [box((.52, .02, .15), (dx + .62, dy - .345, .62 - i * .18), mat('#8c4a26', .4, coat=.3), .012) for i in range(3)]; [sph(.018, (dx + .62, dy - .365, .62 - i * .18), mat('#e9b949', .25, 1)) for i in range(3)]
    for i, (px, py, n) in enumerate([(dx - .74, dy + .12, 16), (dx + .74, dy + .10, 26)]):
        for k in range(n): box((.42, .30, .012), (px + r.uniform(-.012, .012), py + r.uniform(-.012, .012), .826 + k * .0135), mat('#fbf6ea' if k % 7 else AMBER, .8), .002, (0, 0, r.uniform(-7, 7)))
    lx, ly = dx + .28, dy + .20; cyl(.11, .03, (lx, ly, .835), mat('#e9b949', .25, 1)); tube([(lx, ly, .84), (lx, ly + .03, 1.12), (lx, ly - .02, 1.24)], .014, mat('#e9b949', .25, 1)); lathe(curve([(.02, .13), (.10, .115), (.155, .06), (.17, 0)]), (lx, ly - .04, 1.17), mat('#1f8f66', .2, coat=1), (1.35, .8, 1)); sph(.06, (lx, ly - .04, 1.18), mat('#ffe2ac', emit=22 if on else 0))
    robot((dx - .18, dy + .58, .16), -16, s=1.06, hands=(((-.42, -.10, .80), (-.42, -.44, .98)), ((.42, -.08, .84), (.33, -.40, .74)))); sheet((dx - .74, dy + .10, 1.30), (-10, 8, -16), .36, .46, mark=3)
    [sheet((dx + a, dy - .12 + b, .826), (-90, 0, c), .30, .40, mark=m) for a, b, c, m in ((-.36, 0, 12, 9), (.02, -.08, -8, 5))]
    person((.02, 1.22, 0), 62, '#e4502b', '#1a2a66', 0, arms=(((-.27, -.02, .25), (-.20, -.14, .02)), ((.29, -.10, .30), (.16, -.34, .46))), bun=True)
    bubble(1.02, .46, (.06, 1.15, 2.05), mat('#ffffff', .5, emit=.25), 'What is our\nrefund policy?', .185, mat(NIGHT, .6), -1); bubble(1.18, .50, (1.60, 1.75, 2.20), mat(AMBER, .45, emit=.5), '30 days. It is\non page 214.', .205, mat(NIGHT, .6), -1)
    light('POINT', (lx, ly - .05, 1.10), 60 if on else 0, '#ffcf87', .09); G.__exit__()
    # the quiet side of the room
    for bx, by, bz, a, c in ((-3.18, 3.55, .21, 4, '#d9b98a'), (-2.62, 3.72, .21, -6, '#cfa974'), (-3.0, 3.66, .64, -3, '#e3c79c')): box((.52, .42, .40), (bx, by, bz), mat(c, .8), .015, (0, 0, a)); box((.55, .45, .09), (bx, by, bz + .17), mat(c, .8), .012, (0, 0, a)); box((.22, .01, .10), (bx + .02, by - .222, bz + .02), mat('#fffaf0', .8), 0, (0, 0, a))
    plant((-1.62, 3.72, 0), .95, '#e4502b', '#2f9a5f'); lathe([(0, 0), (1.35, 0), (1.35, .012), (0, .012)], (1.1, 1.55, .002), mat('#d8432b', .95), (1.25, .82, 1), smooth=False); lathe([(0, 0), (1.12, 0), (1.12, .015), (0, .015)], (1.1, 1.55, .002), mat('#f0a13a', .95), (1.25, .82, 1), smooth=False); lathe([(0, 0), (1.0, 0), (1.0, .018), (0, .018)], (1.1, 1.55, .002), mat('#c23a25', .95), (1.25, .82, 1), smooth=False)
    if on:
        light('AREA', (-2.6, -5.5, 5.8), 2300, '#fff1dc', 2.6, (.7, 2.6, 1.3)); light('AREA', (5.2, -3.0, 3.0), 420, '#8fc0ff', 2.0, (1.0, 2.2, 1.3)); light('SPOT', (1.4, .7, 3.92), 620, '#ffd9a0', .22, (1.35, 1.9, .7), spot=74, blend=.9); light('AREA', (-1.6, 2.2, 3.94), 260, '#ffe3bb', 1.6, (-2.0, 3.4, 1.2))
    else: light('AREA', (-3.2, -6, 6), 60, '#6f8dff', 5, (.6, 2.4, 1.0))
    sign(9, x=.12, z=3.46)
if __name__ == '__main__':
    reset(9); world(k=.25); build(); camera(); render('r9', int(sys.argv[1]), int(sys.argv[2]), depth=len(sys.argv) > 3, exposure=float(os.environ.get('EXPO', 0)))
