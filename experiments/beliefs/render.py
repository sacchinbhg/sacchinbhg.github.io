"""Render the three illustrated robotics loops on About.

Run python experiments/beliefs/render.py adapt imagine circus to regenerate
the MP4 loops and WebP stills in images/beliefs. This overwrites those assets.
Only the offline renderer needs Python 3.10+, NumPy, Pillow and FFmpeg with libx264.
Set BELIEF_FONT to a monospace font path if needed. The originals use Consolas Bold.

The arm motions illustrate ideas and are scripted, not recorded policy trials.
Coordinates are in metres, with Z up. The renderer projects sampled 3D surfaces
onto a grid, depth tests each cell and shades it with a monospace character.
"""

import argparse
import itertools
import math
import os
import subprocess
from functools import lru_cache
from math import cos, pi, sin, sqrt
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).resolve().parents[2] / "images" / "beliefs"


def V(*a):
    return np.array(a, dtype=float)


IDENTITY = np.eye(3)
X, Y, Z = IDENTITY
tau = 2 * pi


def norm(v):
    return v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))


def rot(t):
    return np.array([[cos(t), -sin(t), 0], [sin(t), cos(t), 0], [0, 0, 1]])


def ry(t):
    return np.array([[cos(t), 0, sin(t)], [0, 1, 0], [-sin(t), 0, cos(t)]])


def rx(t):
    return np.array([[1, 0, 0], [0, cos(t), -sin(t)], [0, sin(t), cos(t)]])


def basis(d):
    z = norm(d)
    x = norm(np.cross(Y if abs(z[1]) < 0.95 else X, z))
    return np.stack([x, np.cross(z, x), z], axis=1)


def ease(x):
    x = np.clip(x, 0, 1)
    return x * x * x * (10 + x * (-15 + 6 * x))


def ramp(t, a, b):
    return ease((t - a) / (b - a))


def mix(a, b, t):
    return a + (b - a) * t


def joint(a, b, l, m, pole):
    v = b - a
    d = np.linalg.norm(v)
    u = v / d
    w = norm(pole - u * np.dot(u, pole))
    x = (l * l - m * m + d * d) / (2 * d)
    return a + x * u + sqrt(max(0, l * l - x * x)) * w


@lru_cache(None)
def rgb(h):
    return np.array(list(bytes.fromhex(h)), float)


def color(c):
    return rgb(c) if isinstance(c, str) else c


gold = "ffb53f"
cream = "ffebbd"
white = "d5ebf1"
teal = "35e4e0"
blue = "5c91c6"
steel = "6792a2"
dark = "284353"
red = "ff463e"
rose = "c92445"
violet = "ae83ff"
# A camera-space depth buffer keeps one visible surface per character cell.
S = 6
W, H = 960, 600
nx, ny = W // S, H // S
chars = " .:;+*=ox%#@|-~/\\"
font = ImageFont.truetype(
    os.environ.get(
        "BELIEF_FONT", "consolab.ttf" if os.name == "nt" else "DejaVuSansMono-Bold.ttf"
    ),
    10,
)
tiles = []
for ch in chars:
    im = Image.new("L", (S, S))
    d = ImageDraw.Draw(im)
    l, t, r, b = d.textbbox((0, 0), ch, font=font)
    d.text(((S - (r - l)) / 2 - l, (S - (b - t)) / 2 - t), ch, font=font, fill=255)
    tiles.append(np.array(im))
atlas = np.clip(np.array(tiles, dtype=float) / 183, 0, 1)
noise = np.random.default_rng(73).random((ny, nx))
bg = V(16, 17, 15)


class Scene:
    def __init__(self, az, el, scale, center):
        self.M = rx(el) @ rot(az)
        self.center = np.array(center)
        self.scale = scale
        self.parts = []
        self.origin = np.zeros(3)
        self.R = np.eye(3)
        self.tint = None
        self.gain = 1

    def pose(self, p=(0, 0, 0), R=IDENTITY):
        self.origin = np.array(p)
        self.R = R

    def put(self, p, c, n=None, k=-1):
        p = p @ self.R.T + self.origin
        c = color(c)
        if n is not None:
            n = n @ self.R.T
            light = np.maximum(0, n @ V(-0.38, -0.54, 0.75))
            edge = np.maximum(0, n @ V(0.75, 0.48, 0.43))
            spec = np.maximum(0, n @ V(-0.25, -0.8, 0.54)) ** 22
            c = c * (0.36 + 0.83 * light + 0.34 * edge)[:, None] + spec[:, None] * V(
                85, 90, 76
            )
        if self.tint is not None:
            c = np.max(c, axis=-1, keepdims=True) * rgb(self.tint) / 255
        self.parts.append(
            (p, np.broadcast_to(c * self.gain, p.shape), np.broadcast_to(k, len(p)))
        )

    def draw(self):
        p, c, k = [np.concatenate(a) for a in zip(*self.parts)]
        x, y, z = ((p - self.center) @ self.M.T).T
        i = np.floor(nx / 2 + x * self.scale).astype(int)
        j = np.floor(ny / 2 - z * self.scale).astype(int)
        valid = (i >= 0) & (j >= 0) & (i < nx) & (j < ny)
        # Pack depth and a sample index so a max reduction resolves occlusion.
        stride = len(p) + 1
        v = ((200 - y) * 100000).astype("int64") * stride + np.arange(len(p)) + 1
        buf = np.zeros(nx * ny, dtype="int64")
        np.maximum.at(buf, (j * nx + i)[valid], v[valid])
        idx = (buf.reshape(ny, nx) % stride) - 1
        c = c[idx]
        k = k[idx]
        value = c.max(2)
        ink = np.clip((1.8 + value * 0.034 + noise * 3).astype(int), 1, 11)
        ink = np.where(k >= 0, k, ink).astype(int)
        ink[idx < 0] = 0
        a = atlas[ink]
        out = bg + (c[:, :, None, None, :] - bg) * a[..., None]
        return np.clip(out.transpose(0, 2, 1, 3, 4).reshape(H, W, 3), 0, 255).astype(
            "uint8"
        )

    def line(self, a, b, c, k=2, step=0.015):
        a, b = np.array(a), np.array(b)
        self.put(
            np.linspace(a, b, max(2, int(np.linalg.norm(b - a) / step) + 1)), c, k=k
        )

    def ball(self, o, r, c, R=IDENTITY, k=-1, lit=True):
        r = np.broadcast_to(r, 3)
        u = sphere(max(90, int(40000 * max(r) ** 2)))
        p = (u * r) @ R.T + o
        self.put(p, c, norm(u / r) @ R.T if lit else None, k)

    def tube(self, a, b, r, c, r2=None, k=-1, lit=True):
        a, b = np.array(a), np.array(b)
        d = b - a
        L = np.linalg.norm(d)
        if L < 1e-6:
            return
        if r2 is None:
            r2 = r
        R = basis(d)
        u, v, w = surface(max(16, int(370 * max(r, r2))), max(2, int(58 * L) + 1))
        rad = r + (r2 - r) * w
        p = np.c_[u * rad, v * rad, w * L] @ R.T + a
        n = norm(np.c_[u, v, np.full(len(u), (r - r2) / L)]) @ R.T
        self.put(p, c, n if lit else None, k)
        for o, rr, h in [(a, r, -1), (b, r2, 1)]:
            uv = disk(max(18, int(11000 * rr * rr)))
            self.put(
                uv * rr @ R.T + o,
                c,
                np.broadcast_to(R[:, 2] * h, uv.shape) if lit else None,
                k,
            )

    def ring(self, o, axis, r, w, c, k=-1, lit=True):
        R = basis(np.array(axis))
        a, b = torus(max(40, int(390 * r)), max(7, int(325 * w)))
        self.put((a * r + b * w) @ R.T + o, c, b @ R.T if lit else None, k)

    def arc(self, o, u, v, a, b, c, k=2, n=120):
        t = np.linspace(a, b, n)
        self.put(o + np.cos(t)[:, None] * u + np.sin(t)[:, None] * v, c, k=k)

    def box(self, o, size, c, R=IDENTITY):
        size = np.array(size)
        for axis in range(3):
            i, j = (axis + 1) % 3, (axis + 2) % 3
            q = grid(max(2, int(size[i] * 60) + 1), max(2, int(size[j] * 60) + 1))
            for side in [-1, 1]:
                p = np.empty((len(q), 3))
                p[:, axis] = side * 0.5
                p[:, [i, j]] = q
                self.put(
                    (p * size) @ R.T + o, c, np.broadcast_to(R[:, axis] * side, p.shape)
                )


@lru_cache(512)
def grid(n, m):
    return np.stack(
        np.meshgrid(np.linspace(-0.5, 0.5, n), np.linspace(-0.5, 0.5, m)), axis=-1
    ).reshape(-1, 2)


@lru_cache(512)
def sphere(n):
    z = 1 - 2 * (np.arange(n) + 0.5) / n
    t = np.arange(n) * 2.399963
    r = np.sqrt(1 - z * z)
    return np.c_[r * np.cos(t), r * np.sin(t), z]


@lru_cache(512)
def disk(n):
    t = np.arange(n) * 2.399963
    r = np.sqrt(np.arange(n) / n)
    return np.c_[r * np.cos(t), r * np.sin(t), np.zeros(n)]


@lru_cache(512)
def surface(n, m):
    t, w = grid(n, m).T
    return np.cos(t * tau), np.sin(t * tau), w + 0.5


@lru_cache(512)
def torus(n, m):
    t, p = grid(n, m).T * tau
    a = np.c_[np.cos(t), np.sin(t), t * 0]
    return a, a * np.cos(p)[:, None] + np.sin(p)[:, None] * Z


def band(s, a, b, t, w, r, c):
    d = b - a
    s.tube(a + d * (t - w / 2), a + d * (t + w / 2), r, c)


def panel(s, a, b, r, c, trim):
    s.tube(a, b, r * 0.58, dark)
    s.tube(mix(a, b, 0.11), mix(a, b, 0.86), r, c, r * 0.76)
    band(s, a, b, 0.18, 0.07, r * 1.02, trim)
    band(s, a, b, 0.82, 0.05, r * 0.82, steel)


def hinge(s, o, axis, r):
    s.ball(o, r, dark)
    s.tube(o - axis * r * 0.83, o + axis * r * 0.83, r * 0.86, steel)
    for side in [-1, 1]:
        d = axis * side
        s.tube(o + d * r * 0.83, o + d * r * 0.93, r * 0.56, cream)
        s.tube(o + d * r * 0.93, o + d * r, r * 0.29, dark)


def gear(s, o, ink=gold, angle=0):
    s.pose(o, rot(angle))
    # An annular gear with a visible bore, twelve teeth and six drilled recesses.
    for z in [-0.058, 0.058]:
        for r in np.arange(0.091, 0.256, 0.013):
            s.arc(Z * z, X * r, Y * r, 0, tau, ink if z > 0 else "a36c25", 10, 105)
    for r in [0.09, 0.25]:
        for z in np.arange(-0.055, 0.057, 0.014):
            s.arc(Z * z, X * r, Y * r, 0, tau, "a3692a", 8, 90)
    for j in range(12):
        R = rot(j * tau / 12)
        s.box(R @ V(0.267, 0, 0), (0.094, 0.079, 0.118), ink, R)
        if j % 2 == 0:
            s.tube(R @ V(0.18, 0, 0.059), R @ V(0.18, 0, 0.065), 0.034, "332c20")
    s.ring(Z * 0.063, Z, 0.098, 0.012, cream)
    s.pose()


def arm(s, tip, gap, ghost=False):
    base = V(-1.22, 0.34, 0.07)
    shoulder = base + Z * 0.46
    wrist = tip + Z * 0.48
    elbow = joint(shoulder, wrist, 1.48, 1.42, V(-0.3, 0.02, 1))
    axis = norm(np.cross(Z, wrist - shoulder))
    if not ghost:
        s.tube(base, base + Z * 0.12, 0.34, steel, 0.29)
        s.tube(base + Z * 0.12, shoulder, 0.24, white, 0.17)
        band(s, base, shoulder, 0.4, 0.095, 0.247, teal)
    for a, b, r in [(shoulder, elbow, 0.165), (elbow, wrist, 0.134)]:
        panel(s, a, b, r, white, teal)
        # An exposed return cable follows the outside of each link.
        v = norm(np.cross(b - a, axis))
        s.line(a + v * r * 1.17, b + v * r * 1.17, gold, 3)
        hinge(s, a, axis, r * 1.16)
    hinge(s, wrist, axis, 0.132)
    s.tube(wrist, tip + Z * 0.367, 0.102, cream)
    band(s, wrist, tip + Z * 0.367, 0.48, 0.17, 0.113, teal)
    s.box(tip + Z * 0.33, (0.31, 0.17, 0.105), dark)
    for side in [-1, 1]:
        a = tip + V(0.105 * side, 0, 0.30)
        b = tip + V(side * (gap + 0.029), 0, 0.155)
        s.tube(a, b, 0.038, steel)
        s.box(b - Z * 0.076, (0.053, 0.11, 0.18), white)
        s.box(b - Z * 0.14 - X * side * 0.022, (0.023, 0.115, 0.055), gold)


def bench(s):
    for y in np.arange(-0.95, 1.06, 0.2):
        s.line((-1.85, y, 0), (1.85, y, 0), "507077", 1, 0.052)
    for x in np.arange(-1.8, 1.81, 0.2):
        s.line((x, -1, 0), (x, 1, 0), "507077", 1, 0.052)
    for y in [-1, 1]:
        s.line((-1.85, y, 0), (1.85, y, 0), "54888f", 14)
    for x in [-1.85, 1.85]:
        s.line((x, -1, 0), (x, 1, 0), "54888f", 12)
    for x in [-1.68, 1.68]:
        for y in [-0.85, 0.85]:
            s.ring(V(x, y, 0.013), Z, 0.042, 0.009, steel)
    s.tube(goal - Z * 0.065, goal - Z * 0.015, 0.245, steel)
    s.tube(goal - Z * 0.015, goal + Z * 0.265, 0.064, white)
    s.ring(goal + Z * 0.265, Z, 0.054, 0.012, teal)
    for p in [pick, goal]:
        for j in range(4):
            s.arc(
                p - Z * 0.058,
                0.405 * X,
                0.405 * Y,
                j * pi / 2 + 0.1,
                j * pi / 2 + 0.58,
                teal,
                3,
                18,
            )


pick = V(-0.18, -0.43, 0.077)
goal = V(1.13, 0.04, 0.13)
home = V(0.04, -0.10, 0.83)


def route(u, j=0):
    # The selected path clears the peg before lowering the gear.
    h = [0.77, 0.42, 1.26][j]
    d = [0, -0.68, 0.6][j]
    if j:
        v = ease(u)
        return mix(pick, goal, v) + V(0, d, h) * sin(pi * v) + Z * 0.27 * sin(pi * u)
    a = pick + Z * h
    b = goal + Z * h
    if u < 0.28:
        return mix(pick, a, ease(u / 0.28))
    if u > 0.77:
        return mix(b, goal, ease((u - 0.77) / 0.23))
    v = ease((u - 0.28) / 0.49)
    return mix(a, b, v) + V(0, d, 0.08) * sin(pi * v)


def interpolate(keys, t):
    for (a, p), (b, q) in itertools.pairwise(keys):
        if t <= b:
            return mix(p, q, ramp(t, a, b))
    return keys[-1][1]


def assembly(t, imagine):
    s = Scene(
        -0.27 if not imagine else 0.36,
        0.42 if not imagine else 0.39,
        30.8 if not imagine else 30,
        [0, 0, 0.96],
    )
    bench(s)
    miss = pick + X * 0.68
    openGap = 0.39
    closed = 0.308
    if not imagine:
        tip = interpolate(
            [
                (0, home),
                (0.11, miss + Z * 0.38),
                (0.18, miss),
                (0.25, miss),
                (0.33, miss + Z * 0.46),
                (0.41, pick + Z * 0.46),
                (0.48, pick),
                (0.54, pick),
            ],
            t,
        )
        gap = interpolate(
            [
                (0, openGap),
                (0.18, openGap),
                (0.23, 0.075),
                (0.34, 0.075),
                (0.40, openGap),
                (0.48, openGap),
                (0.54, closed),
            ],
            t,
        )
        if 0.18 < t < 0.41:
            f = ramp(t, 0.18, 0.24) * (1 - ramp(t, 0.35, 0.41))
            s.arc(miss - Z * 0.05, X * 0.32, Y * 0.32, 0, tau, rgb(red) * f, 4)
            for j in [-1, 1]:
                s.line(
                    miss + V(-0.08, -0.34, 0.16 - 0.08 * j),
                    miss + V(0.08, -0.34, 0.16 + 0.08 * j),
                    rgb(red) * f,
                    6,
                )
        start = 0.54
        stop = 0.82
    else:
        tip = mix(home, pick, ramp(t, 0, 0.13))
        gap = mix(openGap, closed, ramp(t, 0.13, 0.17))
        start = 0.55
        stop = 0.83
        if 0.16 < t < 0.74:
            for j, hue in [(2, violet), (1, "ff7656"), (0, teal)]:
                f = ramp(t, 0.16, 0.22) * (
                    1 - ramp(t, 0.47 if j else 0.58, 0.55 if j else 0.74)
                )
                u = interpolate(
                    [(0.16, 0), (0.325, 0.606), (0.419, 0.638), (0.52, 1)], t
                )
                a = np.array([route(v, j) for v in np.linspace(0, u, 110)])
                s.put(a, rgb(hue) * f, k=7)
                if j and f > 0.02:
                    old = len(s.parts)
                    s.tint = hue
                    s.gain = 1.52 * f
                    arm(s, route(u, j), closed, True)
                    gear(s, route(u, j))
                    s.tint = None
                    s.gain = 1
                    # Sparse, coloured samples distinguish imagined poses from the solid arm.
                    for k in range(old, len(s.parts)):
                        p, c, _g = s.parts[k]
                        s.parts[k] = (
                            p[::9] + Y * 0.075,
                            c[::9],
                            np.where(c[::9].max(1) > 160, 8, 4),
                        )
                if not j and t < start:
                    s.arc(route(u), X * 0.31, Y * 0.31, 0, tau, rgb(teal) * f, 5)
    if start <= t <= stop:
        tip = route((t - start) / (stop - start))
        gap = closed
    if t > stop:
        u = (t - stop) / (1 - stop)
        gap = mix(closed, openGap, ramp(u, 0, 0.18))
        tip = interpolate(
            [(0, goal), (0.18, goal), (0.55, goal + Z * 0.60), (1, home)], u
        )
    if t < start:
        gear(s, pick)
    elif t <= stop:
        gear(s, tip)
    else:
        f = ramp(t, 0.947, 0.993)
        if f < 1:
            s.gain = 1 - f
            gear(s, goal)
        if f > 0:
            s.gain = f
            gear(s, pick)
        s.gain = 1
    arm(s, tip, gap)
    return s.draw()


# The circus is built around a five-ball cascade. Time is in beats, alternating
# hands. Every ball follows the same five-beat cycle with a different phase.
dots = np.random.default_rng(402).random((1250, 4))
palette = ["ff545f", "41efff", "ffbf30", "ba83ff", "a4f750"]
beat = 0.248
hold = 0.68
air = 5 - hold


def roll(b):
    return 0.54 * sin(tau * b / 20)


def lean(b):
    return -0.052 * sin(tau * b / 20) + 0.033 * sin(pi * b + 0.3)


def hip(b):
    return V(roll(b) + 0.54 * sin(lean(b)), 0, 0.99 + 0.54 * (cos(lean(b)) - 1))


def torso(b):
    return ry(lean(b) + 0.062 * sin(pi * b - 0.6)) @ rot(0.08 * sin(pi * b))


def shoulder(b, side):
    return hip(b) + torso(b) @ V(side * 0.239, 0, 0.54)


def hand(b, side):
    # Scoop inward under the catch, then follow through and reach out again.
    u = (b - (0 if side == 1 else 1)) % 2
    x = interpolate(
        [
            (0, 0.46),
            (0.42, 0.63),
            (1.21, 0.945),
            (1.4, 0.925),
            (1.86, 0.485),
            (2, 0.46),
        ],
        u,
    )
    z = interpolate(
        [
            (0, 0.48),
            (0.18, 0.605),
            (0.86, 0.43),
            (1.24, 0.475),
            (1.36, 0.408),
            (1.68, 0.225),
            (1.86, 0.34),
            (2, 0.48),
        ],
        u,
    )
    # Match upward velocity near release and downward velocity near the catch.
    if u < 0.18:
        z = 0.48 + 1.24 * u - 3.03 * u * u
    if u > 1.86:
        z = 0.48 + 1.24 * (u - 2) + 1.71 * (u - 2) ** 2
    return hip(b) + V(side * x, -0.30, z)


def ballpos(b, i):
    n = math.floor((b - i) / 5) * 5 + i
    u = b - n
    side = 1 if n % 2 == 0 else -1
    if u >= air:
        return hand(b, -side) + Z * 0.128
    a = hand(n, side) + Z * 0.128
    d = hand(n + air, -side) + Z * 0.128
    t = u / air
    return (
        mix(a, d, t)
        + Z * (4.905 * (air * beat) ** 2 * t * (1 - t))
        - Y * (0.13 * sin(pi * t))
    )


def stage(s, b):
    # A scalloped velvet proscenium. The folds are gathered at the tiebacks.
    for side in [-1, 1]:
        z = np.linspace(0.08, 3.65, 190)
        v = np.linspace(0, 1, 66)
        z, v = np.meshgrid(z, v)
        z = z.ravel()
        v = v.ravel()
        edge = (
            2.34
            - 0.73 * np.maximum((z - 1.15) / 2.4, 0) ** 1.65
            - 0.16 * np.maximum(1.15 - z, 0) ** 1.4
        )
        width = 0.63 + 0.3 * (z - 1.12) ** 2
        fold = tau * (v * 6 + 0.055 * np.sin(3 * z + v * 5))
        x = edge + width * v
        y = 1.95 + 0.11 * np.cos(fold)
        shade = (0.24 + 0.76 * (0.5 + 0.5 * np.sin(fold)) ** 1.65) * (0.56 + 0.44 * v)
        s.put(
            np.c_[side * x, y, z],
            shade[:, None] * rgb("eb2c45"),
            k=np.where(shade > 0.37, 4, 2),
        )
        zz = np.linspace(0.1, 3.65, 210)
        xx = (
            2.34
            - 0.73 * np.maximum((zz - 1.15) / 2.4, 0) ** 1.65
            - 0.16 * np.maximum(1.15 - zz, 0) ** 1.4
        )
        s.put(np.c_[side * xx, zz * 0 + 1.8, zz], rgb("cf8241"), k=3)
        for h in [1.14, 1.19]:
            s.line((side * 2.32, 1.77, h), (side * 2.91, 1.77, h - 0.13), gold, 5)
        s.line((side * 2.33, 1.76, 1.15), (side * 2.22, 1.76, 0.85), gold, 4)
        s.tube(
            V(side * 2.22, 1.76, 0.86), V(side * 2.22, 1.76, 0.73), 0.025, gold, 0.06
        )
        # A strand of warm marquee bulbs follows the curtain.
        for j in range(16):
            h = 1.3 + 0.148 * j
            x = 2.34 - 0.73 * ((h - 1.15) / 2.4) ** 1.65 - 0.075
            s.ball(
                V(side * x, 1.73, h),
                0.023,
                rgb(cream) * (0.88 + 0.12 * cos(pi * b * 0.5 + j)),
                k=9,
                lit=False,
            )
    # A foreshortened circus ring with gold footlights and a dark wooden floor.
    for r, c, k in [
        (2.05, "b32a41", 7),
        (2.00, "b87b32", 4),
        (1.94, "723b28", 2),
        (1.56, "644733", 1),
    ]:
        s.arc(V(0, 0, -0.025), X * r, Y * r * 0.74, 0, tau, c, k, 460)
    for j in range(44):
        a = j * tau / 44
        s.ball(V(2.04 * cos(a), 1.51 * sin(a), -0.015), 0.026, "ffbf63", k=9, lit=False)
    for y in np.arange(-1.28, 1.29, 0.13):
        w = 1.84 * sqrt(max(0, 1 - (y / 1.36) ** 2))
        s.line((-w, y, -0.037), (w, y, -0.037), "674a32", 0, 0.069)
    # Dust in two cones of light. The centre stays dark behind the performer.
    for side in [-1, 1]:
        d = dots[::2] if side < 0 else dots[1::2]
        z = ((d[:, 0] + b / 20) % 1) * 3.6
        x = side * (0.23 + z * 0.41) + (d[:, 1] - 0.5) * (1.52 - 0.32 * z)
        lum = (0.18 + 0.52 * d[:, 2]) * (0.65 + 0.35 * np.sin(tau * (d[:, 3] + b / 10)))
        s.put(np.c_[x, 1.1 + d[:, 3] * 0.5, z], lum[:, None] * rgb("e4bc76"), k=1)


def cycle(s, b):
    x = roll(b)
    o = V(x, 0, 0.41)
    seat = hip(b)
    a = x / 0.41 + 0.45
    s.ring(o, Y, 0.373, 0.037, steel)
    s.ring(o - Y * 0.03, Y, 0.349, 0.017, gold, lit=False)
    s.ring(o - Y * 0.027, Y, 0.391, 0.012, teal, lit=False)
    for j in range(16):
        t = a + j * tau / 16
        d = V(sin(t), 0, cos(t))
        s.line(o, o + d * 0.35, "b2d7e6", 3)
        if j % 4 == 0:
            s.ball(o + d * 0.378, 0.025, cream, lit=False)
    s.tube(o - Y * 0.082, o + Y * 0.082, 0.074, red)
    for side in [-1, 1]:
        s.tube(o + Y * (side * 0.055), seat - Z * 0.11 + Y * (side * 0.055), 0.022, red)
    s.tube(seat - Z * 0.18, seat, 0.033, cream)
    s.ball(seat - Z * 0.05, (0.15, 0.08, 0.048), dark)
    # Cranks turn with distance travelled. The knees solve for both pedals.
    for side in [-1, 1]:
        ankle = o + Y * (side * 0.156) + side * 0.157 * V(sin(a), 0, cos(a)) + Z * 0.046
        p = ankle - Z * 0.064
        s.tube(o + Y * side * 0.091, p, 0.023, cream)
        s.box(p, (0.155, 0.10, 0.024), gold)
        h = seat + V(-side * 0.086, side * 0.09, 0.015)
        knee = joint(h, ankle, 0.418, 0.415, V(1, side * 0.88, 0.05))
        panel(s, h, knee, 0.077, white, rose)
        panel(s, knee, ankle, 0.060, steel, cream)
        hinge(s, knee, Y, 0.071)
        s.ball(ankle, 0.054, dark)
        s.ball(ankle + V(0.045, 0, -0.017), (0.124, 0.062, 0.048), red)
        s.box(ankle + V(0.048, 0, -0.05), (0.22, 0.103, 0.017), cream)


def performer(s, b):
    h = hip(b)
    R = torso(b)
    s.pose(h, R)
    s.ball(Z * 0.046, (0.165, 0.115, 0.10), steel)
    s.tube(Z * 0.08, Z * 0.24, 0.098, dark, 0.121)
    for j in range(3):
        s.ring(Z * (0.104 + j * 0.043), Z, 0.102 + j * 0.006, 0.011, cream)
    # Enamel tailcoat, brass trim, shirt front and bow tie.
    s.tube(Z * 0.19, Z * 0.53, 0.128, rose, 0.213)
    s.ring(Z * 0.195, Z, 0.13, 0.016, gold)
    s.ball(Z * 0.514, (0.245, 0.164, 0.105), rose)
    for side in [-1, 1]:
        s.tube(
            V(side * 0.105, 0.09, 0.22),
            V(side * 0.18, 0.145, -0.08),
            0.066,
            rose,
            0.009,
        )
        s.line((side * 0.035, -0.14, 0.23), (side * 0.123, -0.18, 0.538), gold, 6)
        for j in range(3):
            s.ball(
                V(side * 0.075, -0.166 - 0.016 * j, 0.29 + j * 0.074),
                0.018,
                gold,
                lit=False,
            )
        s.ball(
            V(side * 0.057, -0.20, 0.535), (0.065, 0.03, 0.053), gold, ry(-side * 0.22)
        )
    s.tube(V(0, -0.143, 0.32), V(0, -0.17, 0.56), 0.024, cream, 0.076)
    s.ball(V(0, -0.228, 0.532), 0.031, red)
    s.tube(Z * 0.565, Z * 0.65, 0.067, steel)
    # Rounded porcelain helmet, inset dark visor and individually blinking eyes.
    head = h + R @ V(0, 0, 0.766)
    gaze = (
        R
        @ rot(0.21 * sin(pi * b - 0.65))
        @ rx(-0.10 + 0.06 * cos(pi * b * 2))
        @ ry(0.075 * sin(pi * b))
    )
    s.pose(head, gaze)
    s.ball(V(0, 0, 0), (0.188, 0.146, 0.159), white)
    s.ball(V(0, -0.092, 0.004), (0.17, 0.087, 0.101), "132c3b")
    blink = 1 - 0.91 * math.exp(-((((b + 2.7) % 10 - 5) / 0.095) ** 2))
    for side in [-1, 1]:
        s.ball(
            V(side * 0.065, -0.174, 0.013),
            (0.023, 0.014, 0.042 * blink),
            "70ffff",
            lit=False,
            k=11,
        )
        s.tube(X * side * 0.164, X * side * 0.203, 0.068, gold)
        s.ball(X * side * 0.206, 0.031, teal)
    s.pose(head + gaze @ V(0.024, 0, 0.138), gaze @ ry(0.23))
    s.tube(-Z * 0.014, Z * 0.013, 0.169, "405366")
    s.ring(Z * 0.012, Z, 0.163, 0.009, gold)
    s.tube(Z * 0.012, Z * 0.164, 0.101, "42546a", 0.119)
    s.ring(Z * 0.164, Z, 0.114, 0.009, cream)
    s.tube(Z * 0.023, Z * 0.065, 0.109, red)
    s.pose()
    for side in [-1, 1]:
        sh = shoulder(b, side)
        p = hand(b, side)
        elbow = joint(sh, p, 0.405, 0.417, V(side * 0.32, 0.12, -1))
        panel(s, sh, elbow, 0.061, white, red)
        panel(s, elbow, p, 0.058, white, teal)
        hinge(s, elbow, Y, 0.057)
        s.ball(sh, 0.086, gold)
        s.ball(p, (0.085, 0.064, 0.044), cream)
        for j in range(4):
            f = p + V(side * (0.04 + 0.01 * sin(j)), (j - 1.5) * 0.027, 0.012)
            s.tube(f, f + V(side * 0.051, 0, 0.052), 0.013, cream)
        s.tube(p - X * side * 0.046, p + V(-side * 0.076, -0.027, 0.061), 0.021, steel)


def circus(t):
    b = t * 20
    s = Scene(0.0, 0.078, 26.9, [0, 0, 1.56])
    stage(s, b)
    cycle(s, b)
    performer(s, b)
    for i, c in enumerate(palette):
        p = ballpos(b, i)
        # Small fading afterimages expose the parabolas without connecting the hands.
        for j in range(1, 20):
            q = ballpos(b - j * 0.034, i)
            s.put(q[None, :], rgb(c) * (1 - j / 21) * 1.14, k=5 if j < 9 else 2)
        s.ball(p, 0.102, c)
        s.ball(p + V(-0.029, -0.081, 0.043), 0.022, cream, k=11, lit=False)
    return s.draw()


films = {
    "adapt": (lambda t: assembly(t, False), 10, 0.69),
    "imagine": (lambda t: assembly(t, True), 10, 0.36),
    "circus": (circus, beat * 20, 0.028),
}


def movie(name):
    fn, seconds, start = films[name]
    fps = 25
    n = round(seconds * fps)
    poster = fn(start)
    Image.fromarray(poster).save(out / (name + ".webp"), quality=93)
    proc = subprocess.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            "960x600",
            "-r",
            str(fps),
            "-i",
            "-",
            "-an",
            "-c:v",
            "libx264",
            "-threads",
            "4",
            "-preset",
            "slow",
            "-crf",
            "24",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(out / (name + ".mp4")),
        ],
        stdin=subprocess.PIPE,
    )
    for i in range(n):
        proc.stdin.write(fn(i / n).tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError(f"FFmpeg failed while rendering {name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Rebuild selected ASCII films and posters for About."
    )
    parser.add_argument("films", nargs="+", choices=films)
    args = parser.parse_args()
    out.mkdir(parents=True, exist_ok=True)
    for name in args.films:
        print("Rendering", name, flush=True)
        movie(name)
