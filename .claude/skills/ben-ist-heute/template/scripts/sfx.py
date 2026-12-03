# Synthesized sound-effect track for "Ben ist heute Donald Trump" (no samples).
#   python3 -I scripts/sfx.py  -> assets/sfx.wav (48 kHz mono, 65 s)
# Cue times mirror assets/timeline.js: spoken times go through the same
# pause-cut + speed warp (scripts/cuts.json from scripts/tighten.py).
import wave
from pathlib import Path
import json
import numpy as np

SR = 48000
rng = np.random.default_rng(3)
_cw = json.load(open(Path(__file__).resolve().parent / "cuts.json"))


def T(t):
    removed = 0.0
    for a, b in _cw["cuts"]:
        if t <= a:
            break
        removed += min(t, b) - a
    return (t - removed) / _cw["speed"]


DUR = round(T(_cw["last"]) + 1.6, 2)
out = np.zeros(int(SR * DUR))


def tt(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=None):
    e = np.ones(n)
    na = max(1, int(SR * a))
    e[:na] = np.linspace(0, 1, na)
    if r:
        e *= np.exp(-np.arange(n) / (SR * r))
    return e


def lp(x, cut):
    # one-pole lowpass (cut may be array)
    c = np.broadcast_to(cut, x.shape)
    a = np.exp(-2 * np.pi * c / SR)
    y = np.zeros_like(x)
    s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y


def hp(x, cut):
    return x - lp(x, cut)


def add(sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(out):
        return
    n = min(len(sig), len(out) - i)
    out[i : i + n] += sig[:n] * gain


def sine(f, d):
    t = tt(d)
    f = np.broadcast_to(f, t.shape)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def pop():
    d = 0.12
    return sine(np.linspace(900, 300, int(SR * d)), d) * env(int(SR * d), 0.002, 0.03)


def tick():
    d = 0.03
    return hp(rng.standard_normal(int(SR * d)), 2000) * env(int(SR * d), 0.0005, 0.006)


def whoosh(d=0.35, f0=400, f1=3000):
    n = int(SR * d)
    x = rng.standard_normal(n)
    cut = np.linspace(f0, f1, n)
    y = lp(x, cut)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return y * e * 2.2


def ding(f=1320, d=0.9):
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t)
    return y * env(len(t), 0.002, 0.25) * 0.5


def thud():
    d = 0.5
    t = tt(d)
    y = np.sin(2 * np.pi * np.cumsum(np.linspace(140, 40, len(t))) / SR) * env(len(t), 0.001, 0.12)
    n = lp(rng.standard_normal(len(t)), 1500) * env(len(t), 0.001, 0.04) * 2
    return (y + n) * 0.9


def boom():
    d = 1.2
    t = tt(d)
    y = np.sin(2 * np.pi * np.cumsum(np.linspace(90, 30, len(t))) / SR) * env(len(t), 0.002, 0.35)
    n = lp(rng.standard_normal(len(t)), 600) * env(len(t), 0.002, 0.2) * 1.5
    return (y + n) * 0.8


def sparkle():
    s = np.zeros(int(SR * 0.8))
    for k in range(7):
        g = ding(1800 + 300 * k, 0.4) * 0.35
        i = int(SR * 0.06 * k)
        s[i : i + len(g)] += g[: len(s) - i]
    return s


def hiss(d):
    n = int(SR * d)
    y = hp(rng.standard_normal(n), 3000)
    e = np.minimum(1, np.linspace(0, 8, n)) * np.minimum(1, np.linspace(6, 0, n))
    return y * e * 0.35


def wind(d):
    n = int(SR * d)
    x = rng.standard_normal(n)
    mod = 900 + 600 * np.sin(np.linspace(0, 2 * np.pi * d / 1.7, n)) + 300 * np.sin(np.linspace(0, 2 * np.pi * d / 0.6, n))
    y = lp(x, mod)
    e = np.minimum(1, np.linspace(0, 4, n)) * np.minimum(1, np.linspace(4 * d / 1.0, 0, n))
    return y * e * 1.6


def alarm():
    s = np.zeros(int(SR * 0.75))
    for k in range(6):
        b = sine(2200, 0.06) * env(int(SR * 0.06), 0.002) * 0.4
        i = int(SR * 0.12 * k)
        s[i : i + len(b)] += b
    return s


def coin():
    return ding(2600, 0.35) * 0.6 + np.concatenate([np.zeros(int(SR * 0.05)), ding(3300, 0.3) * 0.5])[: int(SR * 0.35)]


def shutter():
    d = 0.08
    return hp(rng.standard_normal(int(SR * d)), 1500) * env(int(SR * d), 0.0005, 0.015) * 1.2


def buzzer():
    d = 0.6
    t = tt(d)
    y = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.25 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.2
    return lp(y, 1800) * env(len(t), 0.005, 0.4)


def scribble(d):
    n = int(SR * d)
    x = hp(rng.standard_normal(n), 2500)
    am = 0.5 + 0.5 * np.abs(np.sin(np.linspace(0, np.pi * 11, n)))
    return x * am * 0.3


# --- cues ---
LAND = T(1.03)
for t in [0, 0.1, 0.2, 0.3, 0.42, 0.55, 0.69]:
    add(tick(), t, 0.9)
for k, t in enumerate(np.linspace(0.02, LAND - 0.05, 12)):
    add(tick(), t, 0.35)
add(boom(), LAND, 0.9)
add(sparkle(), LAND + 0.05, 0.6)
add(whoosh(0.8, 300, 2500), LAND + 0.1, 0.35)

scenes = [T(2.55), T(9.3), T(14.1), T(20.5), T(29.15), T(38.0), T(46.2), T(54.0), T(59.38), T(65.12), T(70.38), T(73.62)]
for t in scenes:
    add(whoosh(), t - 0.12, 0.5)

stickers = [T(2.7), T(8.29), T(10.43), T(12.16), T(14.18), T(18.02), T(23.0), T(28.26), T(29.25), T(32.46), T(37.0), T(38.1), T(46.3), T(52.2), T(54.1), T(62.72)]
for t in stickers:
    add(pop(), t, 0.55)
add(alarm(), T(2.7), 0.6)
add(pop(), T(4.15), 0.5)
add(whoosh(0.3, 600, 4000), T(4.1), 0.4)
pa, pb = T(5.97), T(7.0)
for i in range(20):
    add(tick(), pa + (pb - pa) * i / 20, 0.5)
add(ding(1760, 0.6), T(8.29), 0.6)
add(hiss(0.9), T(10.43), 0.8)
add(hiss(1.2), T(12.3), 1.0)
add(boom(), T(12.4), 0.35)
add(wind(T(20.5) - T(14.1)), T(14.1), 0.55)
add(whoosh(0.5, 200, 1500), T(16.77), 0.6)
add(ding(2400, 0.5), T(18.3), 0.4)
add(pop(), T(20.6), 0.5)
add(thud(), T(24.95) + 0.18, 1.0)
for i in range(8):
    add(coin(), T(27.11) + i * 0.06, 0.35)
add(ding(1046, 0.6), T(28.26), 0.3)
add(pop(), T(31.0), 0.5)
add(whoosh(0.18, 800, 5000), T(33.5), 0.7)
add(tick(), T(33.62), 1.2)
add(whoosh(0.3, 300, 900), T(35.9), 0.5)
add(thud(), T(36.25), 0.35)
add(ding(1568, 1.0), T(36.86), 0.6)
add(sparkle(), T(36.9), 0.4)
for d in [0.15, 0.55, 0.8, 1.3]:
    add(shutter(), T(38.0) + d, 0.9)
add(pop(), T(41.6), 0.45)
add(thud(), T(45.05) + 0.18, 1.0)
add(boom(), T(45.05) + 0.18, 0.5)
add(pop(), T(47.3), 0.5)
add(buzzer(), T(50.1), 0.6)
add(whoosh(0.5, 300, 2500), T(50.94), 0.6)
add(thud(), T(53.08) + 0.18, 0.9)
add(sparkle(), T(53.3), 0.4)
add(ding(2093, 0.7), T(55.74), 0.4)
add(whoosh(0.4, 500, 3000), T(55.74), 0.4)
for i in range(5):
    add(ding(1318 + 160 * i, 0.5), T(57.2) + i * 0.12, 0.35)
ca, cb = T(61.0), T(62.64)
for n in range(40):
    add(tick(), ca + (cb - ca) * n / 40, 0.4)
add(whoosh(0.4, 200, 1200), T(62.72), 0.7)
add(thud(), T(62.72) + 0.38, 0.6)
add(scribble(T(64.9) - T(62.72) - 0.4), T(62.72) + 0.4, 1.0)
add(whoosh(0.35, 400, 2500), T(65.2), 0.5)
add(thud(), T(65.5), 0.3)
add(whoosh(0.35, 400, 2500), T(67.5), 0.5)
add(ding(1760, 0.5), T(67.8), 0.35)
for k, t in enumerate(np.cumsum(np.linspace(0.05, 0.22, 14)) + T(70.38)):
    if t < T(72.05):
        add(tick(), t, 0.8)
add(boom(), T(72.05), 0.7)
add(pop(), T(73.62), 0.5)
add(tick(), T(73.62) + 0.85, 1.5)
add(pop(), T(73.62) + 0.95, 0.7)
add(sparkle(), T(73.62) + 1.0, 0.5)

out = np.tanh(out * 0.9)
out = out / max(1e-6, np.max(np.abs(out))) * 0.7
p = Path(__file__).resolve().parent.parent / "assets" / "sfx.wav"
with wave.open(str(p), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", p)
