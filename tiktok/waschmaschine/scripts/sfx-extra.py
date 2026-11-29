# Per-video sounds for #100 Waschmaschine (helpers from make-sfx.py:
# t_of, noise, sine, svf, env, write, rng, np).

# schleudern: the spin cycle — a high motor whine with harmonics, the drum's
# rushing air and a soft rhythmic thump of the unbalanced load (looped by build-sfx)
t = t_of(4.0)
f0 = 620 + 8 * np.sin(2 * np.pi * 0.5 * t)
ph = 2 * np.pi * np.cumsum(f0) / 44100
whine = 0.35 * np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.08 * np.sin(3.01 * ph)
air = svf(noise(4.0), 900, q=0.7, mode="bp") * 0.9
thump_env = np.power(0.5 + 0.5 * np.sin(2 * np.pi * 3.0 * t), 6)
thump = svf(noise(4.0), 120, q=0.9, mode="lp") * thump_env * 2.2
write("schleudern", whine * 0.6 + air + thump, peak_db=-3)

# rumpel: a heavy thud — the machine lands on the tiles / the concrete block drops in
t = t_of(0.9)
body = np.sin(2 * np.pi * (55 + 60 * np.exp(-t * 18)) * t) * env(t, 0.004, 0.32)
knock = svf(noise(0.9), 1800, q=0.8, mode="bp") * env(t, 0.002, 0.05) * 0.8
rattle = svf(noise(0.9), 3200, q=1.2, mode="bp") * env(t, 0.01, 0.25) * 0.25
write("rumpel", body * 1.2 + knock + rattle, peak_db=-2)
