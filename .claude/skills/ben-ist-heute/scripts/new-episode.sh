#!/usr/bin/env bash
# Scaffold a new episode of "Ben ist heute …" from the skill template.
#   bash .claude/skills/ben-ist-heute/scripts/new-episode.sh <slug> "<Rolle>"
#   e.g. new-episode.sh haftbefehl "Haftbefehl"
# Creates ben-ist-heute/<slug>/ with the character (assets/ben.js), GSAP and
# fonts vendored locally, the reference episode (#2 E-Scooter) as index.html +
# assets/timeline.js to rewrite, and the voice/sfx scripts.
set -euo pipefail
SLUG=${1:?usage: new-episode.sh <slug> "<Rolle>"}
ROLE=${2:?usage: new-episode.sh <slug> "<Rolle>"}
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
ROOT="$(git -C "$SKILL" rev-parse --show-toplevel)"
DEST="$ROOT/ben-ist-heute/$SLUG"
if [ -e "$DEST" ]; then
  echo "error: $DEST already exists" >&2
  exit 1
fi
mkdir -p "$ROOT/ben-ist-heute"
cp -R "$SKILL/template" "$DEST"
mv "$DEST/gitignore" "$DEST/.gitignore"
mkdir -p "$DEST/assets/vo_takes" "$DEST/renders"
python3 - "$DEST" "$SLUG" "$ROLE" <<'EOF'
import json, re, sys
from pathlib import Path
dest, slug, role = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
html = dest / "index.html"
s = html.read_text(encoding="utf8")
s = re.sub(r"<title>.*?</title>", f"<title>Ben ist heute {role}</title>", s, count=1)
html.write_text(s, encoding="utf8")
pkg = json.loads((dest / "package.json").read_text())
pkg["name"] = f"ben-ist-heute-{slug}"
(dest / "package.json").write_text(json.dumps(pkg, indent=2) + "\n")
EOF
echo "created $DEST — episode #2 (E-Scooter) is the starting point: rewrite script.txt, CAPS/SC/scenes in assets/timeline.js and the scene markup in index.html"
