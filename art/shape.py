# Works out where the solid things on the roof are, so that the particles on the first screen can bounce off them.
# Writes public/photos/roof-shape.bin: for every spot of the picture, how far it is to the nearest edge (outside is positive, inside negative).
# Run it again after roof.py changes:  art/venv/bin/python art/shape.py      It also prints where the letters are, for lib/signals.js
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import roof
from lib import *
people = []; person0 = roof.person
def note(*a, **k): g = person0(*a, **k); people.append(g); return g
roof.person = note; reset(10); world(k=.5); roof.build(True); camera(eye=2.5, w=8.7, h=5.0)
def family(o): return [o] + [x for c in o.children for x in family(c)]
sign = [o for o in bpy.data.objects if o.type == 'FONT' and o.data.body == 'Signal Zero']; tel = [o for o in bpy.data.objects if o.name.startswith('shaped')]
panel_ = [o for o in bpy.data.objects if o.type == 'MESH' and abs(o.dimensions.x - 2.7) < .02 and abs(o.dimensions.z - .56) < .02]; body = [x for g in people for x in family(g)]
def shot(name, keep):
    keep = set(keep); [setattr(o, 'hide_render', o not in keep and o.type not in ('CAMERA', 'LIGHT', 'EMPTY')) for o in bpy.data.objects]; s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 4; s.cycles.use_denoising = False; s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y = 870, 500; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = HERE + 'out/' + name + '.png'; bpy.ops.render.render(write_still=True); return np.asarray(Image.open(s.render.filepath))[..., 3] > 127
letters = shot('shape-letters', sign[:1]); solid = shot('shape', sign + panel_ + tel + body)
edge = solid ^ np.roll(solid, 1, 0) | solid ^ np.roll(solid, 1, 1); edge[0] = edge[:, 0] = False; ey, ex = np.nonzero(edge); W_, H_ = 218, 125; out = np.zeros((H_, W_), np.uint8)
for j in range(H_):
    y = (j + .5) * 500 / H_; x = (np.arange(W_) + .5) * 870 / W_; d = np.sqrt(((x[:, None] - ex[None]) ** 2 + (y - ey[None]) ** 2).min(1)) / 100; inside = solid[min(499, int(y)), np.minimum(869, x.astype(int))]; out[j] = np.clip(128 + np.where(inside, -d, d) * 254, 0, 255).round()
open(HERE + '../public/photos/roof-shape.bin', 'wb').write(out.tobytes()); print('SHAPE', W_, H_, out.nbytes, 'bytes, solid', round(float(solid.mean()), 3))
cols = letters.any(0); runs, on = [], None
for i, c in enumerate(list(cols) + [False]):
    if c and on is None: on = i
    if not c and on is not None: runs.append((on, i)); on = None
for a, b in runs: rows = np.nonzero(letters[:, a:b].any(1))[0]; print('LETTER', [round(v, 3) for v in (a / 100 - 4.35, b / 100 - 4.35, 5 - rows[0] / 100, 5 - rows[-1] / 100)])
