# Synthesized sound-effect track for "Ben ist heute Gym Bro" (no samples).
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


def bell_broken():
    # a dull, detuned "klonk" instead of a ring
    d = 0.4
    t = tt(d)
    y = np.sin(2 * np.pi * 310 * t) + 0.6 * np.sin(2 * np.pi * 437 * t)
    return y * env(len(t), 0.001, 0.05) * 0.6


def motor(d):
    # electric scooter whine
    t = tt(d)
    f = 620 + 40 * np.sin(2 * np.pi * 3 * t)
    y = sine(f, d) * 0.25 + sine(f * 2, d) * 0.1
    e = np.minimum(1, np.linspace(0, d / 0.3, len(t))) * np.minimum(1, np.linspace(d / 0.3, 0, len(t)))
    return y * e


def splash():
    d = 0.7
    n = int(SR * d)
    return lp(rng.standard_normal(n), np.linspace(4000, 600, n)) * env(n, 0.003, 0.18) * 1.6


def scrape(d):
    n = int(SR * d)
    x = hp(rng.standard_normal(n), 3500)
    am = 0.6 + 0.4 * np.abs(np.sin(np.linspace(0, np.pi * 20, n)))
    return x * am * 0.5


def cash():
    return ding(2093, 0.6) * 0.7 + np.concatenate([np.zeros(int(SR * 0.08)), ding(2637, 0.52)])[: int(SR * 0.6)]


def grunt(d=1.1):
    # low, rough "AAARGH"
    t = tt(d)
    f = 110 + 25 * np.sin(2 * np.pi * 5 * t)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + rng.standard_normal(len(t)) * 0.15
    e = np.minimum(1, np.linspace(0, 8, len(t))) * np.minimum(1, np.linspace(3, 0, len(t)))
    return lp(y, 900) * e * 1.6


def clank():
    # metal plate / barbell knock
    return ding(1980, 0.4) * 0.8


def splat():
    d = 0.18
    n = int(SR * d)
    return lp(rng.standard_normal(n), 2200) * env(n, 0.001, 0.04) * 1.4


def ringer(d):
    s = np.zeros(int(SR * d))
    for k in range(int(d / 0.07)):
        b = sine(2600, 0.04) * env(int(SR * 0.04), 0.001) * 0.5
        i = int(SR * 0.07 * k)
        s[i : i + len(b)] += b[: len(s) - i]
    return s


def slurp(d=0.7):
    n = int(SR * d)
    x = lp(rng.standard_normal(n), 1200 + 600 * np.sin(np.linspace(0, 30, n)))
    return x * np.sin(np.linspace(0, np.pi, n)) * 1.2


# --- cues ---
LAND = T(1.49)
STEP = 2 / 30
for k in range(min(18, int(LAND / STEP))):
    add(tick(), k * STEP, 0.8)
add(boom(), LAND, 0.9)
add(sparkle(), LAND + 0.05, 0.6)
add(whoosh(0.5, 300, 3000), LAND, 0.5)
add(clank(), LAND + 0.1, 0.5)

scenes = [T(3.5), T(9.8), T(14.45), T(20.9), T(27.3), T(33.3), T(38.6), T(43.3), T(48.2), T(52.1), T(56.65), T(60.2)]
for t in scenes:
    add(whoosh(), t - 0.12, 0.5)
stickers = [T(4.5), T(8.2), T(10.86), T(13.95), T(17.54), T(18.6), T(22.6), T(25.9), T(28.6), T(32.2), T(36.03), T(37.13), T(40.4), T(42.25), T(44.18), T(47.0), T(49.6), T(50.95)]
for t in stickers:
    add(pop(), t, 0.55)
# S1 eggs
ea, eb = T(4.6), T(6.9)
for i in range(12):
    add(splat(), ea + (eb - ea) * i / 12 + 0.3, 0.6)
add(slurp(0.8), T(7.5), 0.9)
add(ding(1568, 0.6), T(9.04), 0.4)
add(sparkle(), T(9.04), 0.4)
# S2 cold
add(wind(T(14.45) - T(9.8)), T(9.8), 0.5)
for i in range(5):
    add(tick(), T(12.93) + (T(13.7) - T(12.93)) * i / 4, 0.7)
add(hiss(0.6), T(13.6), 0.6)
# S3 selfies
fa, fb = T(16.24), T(18.45)
for n in range(40):
    add(shutter(), fa + (fb - fa) * n / 40, 0.8)
# S4 bench
for k in range(6):
    add(clank(), T(21.2) + k * 0.3, 0.12)
add(grunt(1.6), T(22.37), 1.0)
add(boom(), T(22.37), 0.4)
add(pop(), T(24.44), 0.6)
add(pop(), T(24.5), 0.6)
add(ding(2400, 0.3), T(25.36), 0.5)
add(thud(), T(25.36), 0.3)
# S5 time
add(pop(), T(27.45), 0.5)
add(pop(), T(28.56), 0.5)
add(boom(), T(31.398), 0.5)
add(whoosh(0.4, 500, 3000), T(31.398), 0.5)
# S6 leg day
add(whoosh(0.35, 300, 1500), T(33.9), 0.6)
add(whoosh(0.35, 1500, 300), T(34.9), 0.5)
for i in range(3):
    add(whoosh(0.12, 2000, 5000), T(37.13) + i * 0.3, 0.5)
# S7 grandma
add(thud(), T(39.85) + 0.2, 0.5)
add(whoosh(0.35, 1500, 300), T(40.29), 0.5)
add(thud(), T(40.29) + 0.35, 0.9)
add(clank(), T(40.29) + 0.38, 0.4)
add(sparkle(), T(41.65), 0.3)
# S8 cheat day
add(thud(), T(45.57) + 0.3, 0.6)
add(thud(), T(45.93) + 0.3, 0.6)
for k in range(8):
    add(splat(), T(46.1) + k * 0.15, 0.35)
for i in range(4):
    add(pop(), T(46.74) + i * 0.17, 0.5)
add(thud(), T(47.35) + 0.18, 1.0)
add(boom(), T(47.35) + 0.18, 0.4)
# S9 alarm
add(ringer(0.9), T(49.53), 0.8)
add(whoosh(0.3, 300, 2000), T(50.06), 0.5)
add(slurp(0.6), T(51.1), 0.9)
# S10 verdict
add(whoosh(0.35, 400, 2500), T(52.2), 0.5)
add(ding(1760, 0.5), T(52.5), 0.35)
add(whoosh(0.35, 400, 2500), T(54.38), 0.5)
add(buzzer(), T(54.6), 0.4)
# S11 teaser
for k, t in enumerate(np.cumsum(np.linspace(0.05, 0.22, 14)) + T(56.65)):
    if t < T(58.877):
        add(tick(), t, 0.8)
add(boom(), T(58.877), 0.7)
# S12 follow
add(pop(), T(60.2), 0.5)
add(tick(), T(60.2) + 0.85, 1.5)
add(pop(), T(60.2) + 0.95, 0.7)
add(sparkle(), T(60.2) + 1.0, 0.5)

out = np.tanh(out * 0.9)
out = out / max(1e-6, np.max(np.abs(out))) * 0.7
p = Path(__file__).resolve().parent.parent / "assets" / "sfx.wav"
with wave.open(str(p), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", p)
