# Light and colour only. Nobody and nothing in a photo is moved, added or changed. The one removed detail is a laptop maker's logo.
import numpy as np
from PIL import Image, ImageFilter
import os; P = os.path.dirname(os.path.abspath(__file__)) + '/photos-in/'; OUT = os.path.dirname(os.path.abspath(__file__)) + '/photos/'; os.makedirs(OUT, exist_ok=True)
NIGHT = np.array([0x12, 0x16, 0x3a]) / 255
def load(f): return np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255
def save(a, f, q=None): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT + f)
def lum(a): return (a * [.2126, .7152, .0722]).sum(-1, keepdims=True)
def night(a, k=.8, gain=1.0, sat=1.0, warm=0, floor=NIGHT):      # blacks become the page's night blue, colours keep their own
    a = a * gain; l = lum(a); a = l + (a - l) * sat; a = a * (1 + np.array([.06, .0, -.06]) * warm); w = np.clip(1 - lum(a) / .42, 0, 1) ** 1.6; return 1 - (1 - np.clip(a, 0, 1)) * (1 - floor * k * w)
def smooth(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# 1 the city behind the roof
c = load(P + 'metro.png'); save(night(c, .75, 1.12, 1.18), 'city.png')
# 2 floor 2: the dusk window, standing in a dark room. The room is simply continued to the left
w = Image.open(P + 'window.png').convert('RGB'); w = w.resize((round(w.width * 1200 / w.height * 1.02), round(1200 * 1.02)), Image.LANCZOS); W = 2400; a = np.zeros((1200, W, 3), np.float32); wa = np.asarray(w).astype(np.float32) / 255; wa = wa[12:1212, :, :]; x0 = W - 1555; edge = wa[:, :26].mean((0, 1)); a[:] = edge; ww = min(wa.shape[1], W - x0); a[:, x0:x0 + ww] = wa[:, :ww]; f = smooth(np.arange(W), x0, x0 + 90)[None, :, None]; a = a * f + edge * (1 - f)
save(night(a, .62, 1.06, 1.08), 'window.png'); s = 1.02 * 1200 / 1349; d = np.zeros((1200, W), np.float32); X, Y = lambda v: x0 + v * s, lambda v: v * s - 12
for l, r, t, b in ((158, 841, 68, 1208), (874 + 38, 874 + 722, 72, 1206)): d[int(Y(t)):int(Y(b)), int(X(l)):int(X(r))] = 1
d = np.asarray(Image.fromarray((d * 255).astype(np.uint8)).resize((1000, 500), Image.BILINEAR).filter(ImageFilter.GaussianBlur(.6))); Image.fromarray(d).save(OUT + 'window-depth.png')
# 3 floor 1: the underpass
t = Image.open(P + 'tunnel.png').convert('RGB').resize((2400, 1351), Image.LANCZOS); t = np.asarray(t).astype(np.float32) / 255; t = np.asarray(Image.fromarray((t * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))).astype(np.float32) / 255 * .6 + t * .4; save(night(t, .7, 1.04, .92, 1.2), 'tunnel.png')
h, wd = 500, 888; yy, xx = np.mgrid[0:h, 0:wd]; vx, vy = .735, .43; dx = np.where(xx / wd < vx, (vx - xx / wd) / vx, (xx / wd - vx) / (1 - vx)); dy = np.where(yy / h < vy, (vy - yy / h) / vy, (yy / h - vy) / (1 - vy)); r = np.maximum(dx, dy); z = np.clip((1 / np.maximum(r, .16) - 1) / (1 / .16 - 1), 0, 1) ** .55; Image.fromarray((z * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)).save(OUT + 'tunnel-depth.png')
# 4 people at work, three squares in the same light
def square(f, box, **k): im = Image.open(P + f).convert('RGB').crop(box).resize((1000, 1000), Image.LANCZOS); return night(np.asarray(im).astype(np.float32) / 255, **k)
tr = Image.open(P + 'trader.png').convert('RGB'); ta = np.asarray(tr).copy(); y, x = 612, 565; patch = ta[y - 14:y + 14, x - 52:x - 24].copy(); ta[y - 14:y + 14, x - 14:x + 14] = patch; Image.fromarray(ta).save(P + 'trader2.png')      # the logo on the laptop
save(square('trader2.png', (0, 0, 930, 930), k=.75, gain=1.12, sat=1.12), 'trader.png'); save(square('stock.png', (0, 40, 1056, 1096), k=.7, gain=.98, sat=1.18, warm=1), 'stock.png')
q = square('doctor.png', (232, 0, 1150, 918), k=.55, gain=.86, sat=1.28, warm=.8); save(q, 'doctor.png')
# 5 the founder, cut out of his own photo: the small file has the clean outline, the big one has the detail
big = Image.open(P + 'founder.jpeg').convert('RGB'); cut = Image.open(P + 'founder-outline.png'); S = (2000, 1250); b = np.asarray(big.resize(S, Image.LANCZOS)).astype(np.float32) / 255; m = np.asarray(cut.split()[3].resize(S, Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255; al = smooth(m, .52, .90)
sure = (m > .985).astype(np.float32); pre = b * sure[..., None]
def blur(x, r):
    k = np.exp(-.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum(); f = lambda v: np.convolve(v, k, 'same'); return np.apply_along_axis(f, 1, np.apply_along_axis(f, 0, x)).astype(np.float32)
num, den = blur(pre.astype(np.float32), 7), blur(sure, 7); fill = num / np.maximum(den, 1e-3)[..., None]; col = b * sure[..., None] + fill * (1 - sure[..., None]); xs = np.where(al.max(0) > .02)[0]; ys = np.where(al.max(1) > .02)[0]; x1, x2, y1 = xs[0], xs[-1], ys[0]
rgba = np.dstack([np.clip(col, 0, 1), al]); Image.fromarray((rgba * 255 + .5).astype(np.uint8), 'RGBA').crop((x1, max(0, y1 - 6), x2 + 1, 1250)).save(OUT + 'founder.png'); print('founder', x2 - x1, 1250 - y1)
