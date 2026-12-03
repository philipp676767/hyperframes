# Synthesized sound-effect track for "Ben ist heute E-Scooter-Fahrer" (no samples).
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


# --- cues ---
LAND = T(1.368)
for t in [0, 0.1, 0.2, 0.3, 0.42, 0.55, 0.69]:
    add(tick(), t * LAND / 0.69 * 0.8, 0.9)
for k, t in enumerate(np.linspace(0.02, LAND - 0.05, 12)):
    add(tick(), t, 0.35)
add(boom(), LAND, 0.9)
add(sparkle(), LAND + 0.05, 0.6)
add(whoosh(0.5, 300, 3000), LAND, 0.5)
add(motor(1.0), LAND + 0.1, 0.6)

scenes = [T(2.9), T(9.22), T(17.29), T(20.95), T(29.7), T(34.9), T(41.8), T(48.9), T(53.6), T(59.2), T(62.5)]
for t in scenes:
    add(whoosh(), t - 0.12, 0.5)

stickers = [T(4.26), T(8.16), T(9.4), T(15.3), T(18.0), T(20.1), T(23.2), T(25.107), T(30.865), T(34.0), T(38.4), T(40.6), T(44.8), T(48.2), T(51.6), T(52.455)]
for t in stickers:
    add(pop(), t, 0.55)
# S1 river
add(pop(), T(5.177), 0.5)
add(splash(), T(7.52), 0.8)
for i in range(6):
    add(pop(), T(7.6) + i * 0.13, 0.15)
add(splash(), T(7.9) + 0.8, 0.5)
add(splash(), T(8.16), 0.6)
add(splash(), T(8.16) + 0.15, 0.5)
# S2 sidewalk
add(whoosh(0.3, 300, 1200), T(12.32), 0.6)
add(thud(), T(12.32) + 0.4, 0.7)
add(whoosh(0.6, 200, 900), T(13.69), 0.4)
add(thud(), T(13.69) + 0.7, 0.5)
add(pop(), T(14.45), 0.6)
add(whoosh(0.3, 500, 2500), T(15.3), 0.4)
add(thud(), T(16.24) + 0.18, 1.0)
add(boom(), T(16.24) + 0.18, 0.4)
# S3 helmet
add(pop(), T(17.33), 0.5)
add(ding(2400, 0.4), T(19.05), 0.35)
add(whoosh(0.6, 400, 3000), T(19.4), 0.6)
add(ding(1568, 0.6), T(20.0), 0.5)
# S4 ride
add(motor(T(29.7) - T(21.9)), T(21.9), 0.5)
add(whoosh(0.35, 1500, 300), T(22.8), 0.5)
add(thud(), T(22.8) + 0.35, 0.8)
add(pop(), T(25.6), 0.5)
add(bell_broken(), T(25.15), 1.0)
add(bell_broken(), T(25.98), 1.0)
add(whoosh(0.5, 2000, 300), T(26.2), 0.4)
add(thud(), T(26.75), 0.5)
add(boom(), T(28.47), 0.7)
add(whoosh(0.6, 500, 3500), T(28.5), 0.5)
# S5 bakery
add(motor(0.8), T(29.7), 0.5)
add(scrape(0.3), T(29.7) + 0.55, 0.5)
add(pop(), T(30.055), 0.5)
add(whoosh(0.4, 300, 2000), T(32.405), 0.5)
pa, pb = T(33.245), T(34.0)
for n in range(30):
    add(tick(), pa + (pb - pa) * n / 30, 0.5)
add(cash(), T(34.0), 0.7)
add(thud(), T(34.0), 0.5)
# S6 bridge
add(motor(T(39.225) - T(34.9)), T(34.9), 0.35)
add(pop(), T(37.152), 0.5)
for i in range(6):
    add(tick(), T(37.4) + (T(38.4) - T(37.4)) * i / 5, 0.8)
add(alarm(), T(38.4) + 0.1, 0.6)
add(buzzer(), T(39.225) - 0.2, 0.4)
for i in range(4):
    add(thud(), T(39.6) + i * 0.45, 0.25)
add(whoosh(0.8, 600, 1400), T(40.3), 0.25)
# S7 Ordnungsamt
add(scribble(1.2), T(43.305), 0.8)
add(thud(), T(44.8), 0.6)
add(sparkle(), T(47.6), 0.6)
add(whoosh(0.6, 300, 2000), T(47.6), 0.4)
# S8 night, three on one
add(motor(T(53.6) - T(48.9)), T(48.9), 0.45)
add(whoosh(0.35, 1500, 300), T(51.5), 0.5)
add(thud(), T(51.5) + 0.35, 1.0)
add(scrape(T(53.6) - T(51.5) - 0.4), T(51.5) + 0.4, 0.6)
add(whoosh(0.25, 800, 4000), T(52.455) + 0.35, 0.5)
# S9 verdict
add(whoosh(0.35, 400, 2500), T(53.7), 0.5)
add(ding(1760, 0.5), T(54.0), 0.35)
add(whoosh(0.35, 400, 2500), T(55.645), 0.5)
add(buzzer(), T(55.9), 0.4)
# S10 teaser
for k, t in enumerate(np.cumsum(np.linspace(0.05, 0.22, 14)) + T(59.2)):
    if t < T(61.072):
        add(tick(), t, 0.8)
add(boom(), T(61.072), 0.7)
# S11 follow
add(pop(), T(62.5), 0.5)
add(tick(), T(62.5) + 0.85, 1.5)
add(pop(), T(62.5) + 0.95, 0.7)
add(sparkle(), T(62.5) + 1.0, 0.5)

out = np.tanh(out * 0.9)
out = out / max(1e-6, np.max(np.abs(out))) * 0.7
p = Path(__file__).resolve().parent.parent / "assets" / "sfx.wav"
with wave.open(str(p), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", p)
