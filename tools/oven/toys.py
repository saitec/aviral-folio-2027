"""Aviral's cursors. Each is thick see-through plastic with something working inside.
Units are page units, (0, 0) is the middle, y goes up."""
import math, numpy as np
from shapely.geometry import MultiPolygon
from __main__ import bake, note
from shop import *
from shop import LIT
import shop
from draw import *

shop.COL.update(glass=(.29, .35, .45), hot=(1.0, .10, .02), cherry=(.92, .035, .03), tang=(1., .26, .004), rose=(.93, .03, .16), lemon=(.98, .62, .01), grape=(.20, .045, .80), berry=(.62, .012, .10), honey=(1., .40, .008), sky=(.02, .36, .95), mint=(.004, .52, .40), clear=(.56, .565, .575))
shop.SHADE.update(cherry=.55, tang=.6, rose=.6, grape=.3, honey=.62, sky=.5, mint=.6, lemon=.7)
def tint(c, k=.45): m = max(shop.COL[c]); return tuple(k + (1 - k) * v / m for v in shop.COL[c])
HOT = (1, .10, .008); COOL = (.80, .90, 1)
pts = lambda a, d=1: [[round(float(v), d) for v in p] for p in a]
def shell(p, k, col='glass', depth=.7, top=66, floor=4, at=(0, 0), z=0, step=.4, edge=4):
    """A clear box in any shape: a fat round wall and a thin floor. In the dark a thread of light runs round inside the wall"""
    for q in parts(p):
        shop.WALLS.append((aff.translate(q, *at), k)); puff(q, tray(k, floor, top), plastic(col, depth), at, z, step)
        if LIT[0] and edge:
            for g in parts(q.buffer(-14 * k, 12)):
                for c in (g.exterior, *g.interiors):
                    n = max(24, int(c.length / 3)); tube('thread', [(at[0] + v.x, at[1] + v.y, z + 7) for v in (c.interpolate(i / n, normalized=True) for i in range(n))], 1.5, lamp(edge, tint(col)), closed=True)
def dome(p, h, m, at=(0, 0), z=0, r=None, step=.35):
    r = r or h; return [puff(q, [(0, 0), (.3, h * .35)] + arc(.3, h * .35, r, h, 'v', 12), m, at, z, step) for q in parts(p)]
def ball(r, m, at=(0, 0), z=None):
    z = r if z is None else z; return loft('ball', disc(r, 128), [(r - .3, -r)] + [(r - r * math.cos(t), r * math.sin(t)) for t in np.linspace(-1.5, 1.5, 56)] + [(r - .3, r)], m, at, z, 80)
def plug(x, y, a, l=16, r=7, z=11, m=None):
    c, s = math.cos(a) * l / 2, math.sin(a) * l / 2; return rod(x - c, y - s, x + c, y + s, z, r, m or white())
def bend(p, r):
    """A line through these points, with its corners rounded"""
    p = [np.array(q, float) for q in p]; out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        la, lc = np.linalg.norm(a - b), np.linalg.norm(c - b); u, v = (a - b) / la, (c - b) / lc
        th = math.acos(np.clip(u @ v, -1, 1)); d = min(r / math.tan(th / 2), la * .499 if len(p) > 3 else la, lc * .499 if len(p) > 3 else lc); h = d / math.cos(th / 2); rr = d * math.tan(th / 2)
        mid = (u + v) / np.linalg.norm(u + v); o = b + mid * h; a0 = math.atan2(*(b + u * d - o)[::-1]); a1 = math.atan2(*(b + v * d - o)[::-1]); da = (a1 - a0 + math.pi) % math.tau - math.pi
        out += [o + rr * np.array([math.cos(a0 + da * t), math.sin(a0 + da * t)]) for t in np.linspace(0, 1, 18)]
    return np.array(out + [p[-1]])
def line(p, w, r=0): return LineString(bend(p, r) if r else p).buffer(w / 2, 32)
def room(p, wall):
    """Where a ball may be: the inside of the glass, as rings of points"""
    q = biggest(p.buffer(-wall, 12)).simplify(.25); return [pts(q.exterior.coords[:-1])] + [pts(i.coords[:-1]) for i in q.interiors]

# ------------------------------------------------------------ The balls. Many white, one orange
R = 12.5
def hot(): return mat('hot', Base_Color=shop.COL['hot'], Roughness=.16, Coat_Weight=1., Coat_Roughness=.04, Subsurface_Weight=.12, Subsurface_Scale=.06)
def pearl(): return mat('pearl', Base_Color=(.80, .81, .84), Roughness=.18, Coat_Weight=1., Coat_Roughness=.05, Subsurface_Weight=.25, Subsurface_Scale=.05, Subsurface_Radius=[1., .95, .9])
def chrome(): return mat('chrome', Base_Color=(.80, .81, .84), Metallic=1., Roughness=.30)
def one(m, r=R, col=None, p=6):
    return lambda: ball(r, lamp(p, col) if LIT[0] and col else m(), z=r + 1)
bake('ball', 'white', 25, 25, one(pearl, col=COOL, p=.10), 22, glow=True)
bake('ball', 'steel', 25, 25, one(chrome), 22)
bake('ball', 'orange', 25, 25, one(hot, col=HOT, p=2.6), 75, glow=True)
bake('big', 'orange', 120, 120, one(hot, 60, HOT, 2.4), 90, glow=True); bake('big', 'white', 120, 120, one(pearl, 60, COOL, .10), 60, glow=True)


capsule = lambda a, b, w: LineString([a, b]).buffer(w / 2, 32)
poly = lambda p: Polygon(p)

# ------------------------------------------------------------ The crowd: small arrows. No shadow in the picture, because they turn; the page draws it
A = [(0, 0), (0, -17), (3.9, -13.4), (6.4, -19.2), (9.5, -17.9), (7, -12.2), (12.2, -12.2)]
A = soften(aff.translate(aff.scale(poly(A), 6.2, 6.2, origin=(0, 0)), -32, 60).buffer(5, 16), 5, 5)
def mini(col):
    def build():
        shell(A, .30, col, .42, top=34, floor=4, step=.3, edge=3)
        ball(8.5, white(), (-10, -8), 13)
        plug(9, -34, math.radians(-66), 26, 3.4, 9, steel())
    return build
for c in ('cherry', 'tang', 'rose', 'lemon', 'grape'): bake('arrow', c, 104, 142, mini(c), 16, shadow=False, glow=True)

# ------------------------------------------------------------ Uber: the move cursor is a crossroads
def quarter(q, i): return aff.rotate(q, 90 * i, origin=(0, 0))
arm = unary_union([capsule((0, 0), (0, 250), 128), poly([(-122, 192), (122, 192), (0, 318)]).buffer(24, 24)])
cross = soften(unary_union([quarter(arm, i) for i in range(4)]), 6, 26)
def crossing():
    shell(cross, .5, 'tang', .8, top=64)
    for i in range(4):
        for y in (92, 128, 164, 200): puff(aff.translate(quarter(aff.translate(Polygon(rrect(6, 20, 2.8, 6)), 0, y), i), 0, 0), [(0, 0), (0, 2)] + arc(0, 2, 1, 3, 'v', 3), lamp(3, COOL, (.97, .95, .92)), z=5)
bake('move', 'body', 690, 690, crossing, 80, glow=True)
def car(a):
    def build():
        g = lambda w, h, r, y=0: aff.rotate(aff.translate(Polygon(rrect(w, h, r, 14)), 0, y), a, origin=(0, 0))
        puff(g(48, 92, 17), [(0, 0), (0, 8)] + arc(0, 8, 7, 20, 'v', 8), pearl(), z=6)
        puff(g(39, 54, 11, -5), [(0, 0), (0, 2)] + arc(0, 2, 7, 13, 'v', 8), black(), z=25)
        puff(g(29, 27, 7, -6), [(0, 0), (0, 2)] + arc(0, 2, 3, 5, 'v', 5), pearl(), z=36)
        for x in (-15, 15): puff(aff.rotate(aff.translate(Polygon(rrect(9, 6, 2.9, 8)), x, 40), a, origin=(0, 0)), [(0, 0), (0, 2)] + arc(0, 2, 1, 4, 'v', 3), lamp(9, (1, .93, .75), (1., .85, .45)), z=22)
        for x in (-16, 16): puff(aff.rotate(aff.translate(Polygon(rrect(10, 5, 2.4, 8)), x, -42), a, origin=(0, 0)), [(0, 0), (0, 2)] + arc(0, 2, 1, 4, 'v', 3), lamp(5, HOT, (.9, .03, .02)), z=22)
    return build
for i, n in enumerate(('n', 'w', 's', 'e')): bake('car', n, 100, 100, car(90 * i), 24, glow=True)

# ------------------------------------------------------------ Tinder: the hand taps, and two halves meet
hand = unary_union([capsule((-48, -60), (-48, 224), 96), capsule((36, -60), (36, 74), 88), capsule((116, -60), (116, 56), 86), capsule((190, -80), (190, 28), 80),
    Polygon(rrect(320, 220, 86, 24)).buffer(0) if 0 else aff.translate(Polygon(rrect(326, 250, 96, 24)), 67, -128), capsule((-60, -130), (-164, -10), 82), capsule((-40, -170), (-120, -80), 90)])
hand = aff.translate(soften(hand, 4, 9), -14, -8)
def palm():
    shell(hand, .46, 'rose', .85, top=66)
    for x in (-19, 63, 140): rod(x, 42, x, -4, 12, 2.6, steel())
    loft('seat', rrect(58, 14, 6.9, 12), [(0, 0), (0, 22)] + arc(0, 22, 4, 28, 'v'), steel(), (-62, 74), 6)
bake('hand', 'body', 470, 550, palm, 80, glow=True)
t_ = np.linspace(0, math.tau, 160, endpoint=False)
heart = soften(Polygon(np.stack([16 * np.sin(t_) ** 3, 13 * np.cos(t_) - 5 * np.cos(2 * t_) - 2 * np.cos(3 * t_) - np.cos(4 * t_)], 1) * 4.6).buffer(0), 5, 1)
zig = [(6, 90), (-9, 40), (10, 18), (-10, -12), (8, -38), (-4, -90)]
left = poly(zig + [(-120, -90), (-120, 90)]); halves = dict(left=soften(heart.intersection(left).buffer(-.8), 2, 1), right=soften(heart.difference(left).buffer(-.8), 2, 1))
for n, q in halves.items():
    bake('hand', n, 156, 146, lambda q=q: [puff(g, [(0, 0), (0, 14)] + arc(0, 14, 13, 32, 'v', 14), lamp(3.2, (1, .05, .10)) if LIT[0] else hot(), z=5) for g in parts(q)], 40, glow=True)

# ------------------------------------------------------------ Polygon: the caret
caret = soften(unary_union([Polygon(rrect(84, 420, 8))] + [aff.translate(Polygon(rrect(224, 74, 26, 20)), 0, s * 203) for s in (1, -1)]), 2, 26)
def ibeam():
    shell(caret, .42, 'grape', .7, top=60); rod(0, -190, 0, 190, 19, 3, steel())
    for s in (1, -1):
        loft('stop', rrect(48, 18, 8.9, 12), [(0, 0), (0, 26)] + arc(0, 26, 4, 34, 'v'), steel(), (0, s * 184), 5)
        for x in (-78, 78): ball(8, steel(), (x, s * 203), 8)
bake('caret', 'body', 250, 500, ibeam, 70, glow=True)

# ------------------------------------------------------------ Immutable: the crosshair
scope = soften(unary_union([Point(0, 0).buffer(232, 96)] + [quarter(capsule((0, 200), (0, 296), 66), i) for i in range(4)]), 3, 22)
def aim():
    shell(scope, .5, 'sky', .9, top=66)
    for i in range(4):
        q = quarter(aff.translate(Polygon(rrect(7, 92, 3.4, 8)), 0, 78), i); puff(q, [(0, 0), (0, 2)] + arc(0, 2, 1, 3, 'v', 3), lamp(3, COOL, (.95, .96, .98)), z=5)
        x, y = [(0, 272), (-272, 0), (0, -272), (272, 0)][i]; ball(12, steel(), (x, y), 12)
    ring_ = Point(0, 0).buffer(128, 96).difference(Point(0, 0).buffer(122, 96)); puff(ring_, [(0, 0), (0, 2), (.8, 3)], lamp(3, COOL, (.95, .96, .98)), z=5)
bake('aim', 'body', 640, 640, aim, 80, glow=True)

# ------------------------------------------------------------ Chronux: the hourglass
side = [(112, 226), (112, 168), (96, 124), (58, 70), (27, 24), (25, 0)]
side = side + [(x, -y) for x, y in side[-2::-1]]
glass_ = soften(Polygon(side + [(-x, y) for x, y in side[::-1]]).buffer(14, 24), 2, 34)
def sand():
    shell(glass_, .40, 'honey', .8, top=62)
    for s in (1, -1): loft('cap', rrect(330, 46, 22.9, 18), [(0, 0), (0, 56)] + arc(0, 56, 10, 72, 'v', 8), pearl(), (0, s * 250), 2)
    for x in (-146, 146): rod(x, -236, x, 236, 26, 6, steel())
bake('wait', 'body', 340, 560, sand, 80, glow=True); note('wait', room=room(glass_, 14.5), r=8.5)

# ------------------------------------------------------------ Lido: the magnifying glass
def lens():
    rim = Point(-60, 60).buffer(222, 96).difference(Point(-60, 60).buffer(166, 96)); grip = capsule((118, -118), (258, -258), 92).difference(Point(-60, 60).buffer(226, 96))
    shell(rim, .56, 'mint', .7, top=66); shell(grip, .44, 'mint', .7, top=66)
    a = math.radians(-45); plug(103, -103, a, 26, 27, 26, steel())
    plug(196, -196, a, 92, 15, 24, hot())
bake('lens', 'body', 610, 610, lens, 80, glow=True); note('lens', at=[-60, 60], r=166)

# ------------------------------------------------------------ TAC: the arrow with two ends
two = unary_union([capsule((-280, 0), (280, 0), 110)] + [poly([(s * 250, 128), (s * 250, -128), (s * 384, 0)]).buffer(24, 24) for s in (1, -1)])
two = soften(two, 5, 24)
bake('link', 'body', 830, 320, lambda: shell(two, .46, 'cherry', .8, top=64), 80, glow=True); note('link', room=room(two, 15), r=12.5)

# ------------------------------------------------------------ The light switch
def rail_():
    loft('pill', rrect(220, 104, 51.9, 30), tray(.62, 4, 56), plastic('glass', .7)); rod(-72, 0, 72, 0, 16, 3, steel())
    if LIT[0]: tube('thread', [(x, y, 8) for x, y in rrect(204, 88, 43.9, 24)], 1.5, lamp(7, COOL), closed=True)
    for s in (-1, 1): plug(s * 78, 0, 0, 9, 8, 16, white())
bake('toggle', 'body', 220, 104, rail_, glow=True); bake('toggle', 'spring', 100, 20, lambda: coil(-50, 0, 50, 0, 16, 7.4, 10, 1.4, steel()), 10, shadow=False)
note('toggle', at=[-42, 28], end=74)

# coil, balls and the switch come from Sharad's page, same oven
0 and bake('coil', 'v', 76, 100, lambda: coil(0, -50, 0, 50, 36, 31, 6, 4.4, steel()), 12, shadow=False)
