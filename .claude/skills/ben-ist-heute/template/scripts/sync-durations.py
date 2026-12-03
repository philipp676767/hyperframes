# Write the episode length into index.html (root, vo and sfx data-duration).
# Length = last spoken word + 1.6 s (same formula as END in assets/timeline.js).
#   python3 -I scripts/sync-durations.py   (after scripts/tighten.py)
import json
import re
import subprocess

cw = json.load(open("scripts/cuts.json"))


def T(t):
    removed = 0.0
    for a, b in cw["cuts"]:
        if t <= a:
            break
        removed += min(t, b) - a
    return (t - removed) / cw["speed"]


end = f"{T(cw['last']) + 1.6:.2f}"
vo = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "assets/voiceover.wav"], capture_output=True, text=True).stdout)
s = open("index.html", encoding="utf8").read()
s = re.sub(r'(id="root"[^>]*?data-duration=")[\d.]+(")', r"\g<1>" + end + r"\2", s, flags=re.S)
s = re.sub(r'(id="vo"[^>]*?data-duration=")[\d.]+(")', r"\g<1>" + f"{vo:.2f}" + r"\2", s, flags=re.S)
s = re.sub(r'(id="sfx"[^>]*?data-duration=")[\d.]+(")', r"\g<1>" + end + r"\2", s, flags=re.S)
open("index.html", "w", encoding="utf8").write(s)
print("length", end, "s; voice", round(vo, 2), "s")
