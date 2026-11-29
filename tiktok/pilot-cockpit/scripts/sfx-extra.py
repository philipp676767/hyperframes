# Per-video sound effects — the topic's own sounds (popcorn popping, a smoke
# alarm, a till drawer …), synthesized with the helpers of make-sfx.py:
#   t_of(dur), noise(dur), sine(freq, t), svf(x, cutoff, q, mode), env(t, a, d),
#   write(name, x, peak_db=-3), rng (seeded), np
# Each write("name", …) becomes assets/sfx-extra/name.wav, usable in beats.js
# SFX like a kit sound: { s: "name", at: T.x }. Names must differ from the
# house kit (whoosh, pop, ding …). build-sfx.mjs runs this file every time.
# A sound file the user hands over can be added with scripts/add-sfx.sh.

# #101: explosive decompression — a hard crack + a low boom + a short air rush
t = t_of(1.4)
crack = svf(noise(1.4), 2500, q=0.7, mode="hp") * env(t, 0.002, 0.06)
boom = (sine(55, t) + 0.6 * sine(38, t)) * env(t, 0.005, 0.5)
rush = svf(noise(1.4), 900, q=0.6, mode="bp") * env(t, 0.05, 0.9) * 0.5
write("knall", 1.2 * crack + 1.4 * boom + rush)

# #101: tyres touching the runway — two short rubber chirps + a thump
t = t_of(0.9)
chirp = np.zeros_like(t)
for c, f in ((0.0, 1100), (0.16, 950)):
    i = int(c * 44100)
    n = len(t) - i
    tt = np.arange(n) / 44100
    chirp[i:] += svf(noise(n / 44100), f, q=3.0, mode="bp")[:n] * np.exp(-tt / 0.09)
thump = svf(noise(0.9), 180, q=0.7, mode="lp") * env(t, 0.004, 0.2)
write("reifen", chirp + 1.2 * thump)
