# Serie „Ben ist heute …“

Neue Folgen baut der Skill `ben-ist-heute` (`.claude/skills/ben-ist-heute/`).

Format (abgeleitet aus den Referenz-TikToks „Lukas ist heute …“, eigene Figur & eigener Look):

- 9:16, 1080×1920, ~60–65 s, Flat-Vector-Cartoon, Figur **Ben** (SVG, `trump/assets/ben.js`, Teile per Timeline umschaltbar).
- Hook 0–~2,4 s wie in den Beispielen (User, 2026-12-04): „Ben ist heute“ + Rollen-Roulette, **alle 2 Frames ein neuer Name, 15–18 Namen in ~1,1 s**, dann Landung mit Icon-Regen, ~1,2 s halten. Roulette-Namen = verrückte TikTok-Namen/Memes (Charlie Kirk, Bonnie Blue, Skibidi Toilet, Labubu …) als Kommentar-Köder, nur der Name.
- Tagesablauf: pro Szene Uhrzeit-Chip, 1–2 Sticker-Pointen, Satz-Untertitel (Pointe gelb), Gag wird **gezeigt** (Stempel, Zahlen, Requisiten).
- Mittendrin kurze „Folg Ben“-Karte (~40 %), Ende: Fazit-Karten ✓/✗ → „Nächstes Mal ist Ben: X!“ (Mystery-Karte) → „Folg Ben“-Endkarte + SATIRE-Label.
- Stimme: ElevenLabs Jan (`keqaIOtp0ePlmN5jgQfy`, eleven_v3), trocken/deadpan. **Tempo wie die Referenzvideos** (~3,5 Silben/s): Pausen auf ~0,25 s gekürzt, **×1,15** (`scripts/tighten.py`; 2026-12-03 erst ×1,28, dann auf Wunsch etwas langsamer). Stimme auf −14 LUFS, Soundeffekte Lautstärke 0,65. Alle Timings laufen über `T()` (assets/cuts.js), Länge = letztes Wort + 1,6 s.
- **Keine Musik** (Wunsch 2026-12-03): nur Stimme + Soundeffekte (synthetisch, `trump/scripts/sfx.py`).

| #   | Folge            | Teaser für nächste Folge |
| --- | ---------------- | ------------------------ |
| 1   | Donald Trump     | Haftbefehl               |
| 2   | E-Scooter-Fahrer | Gym Bro                  |
| 3   | Gym Bro          | Vaper                    |

**Ab Folge 2 nur Personengruppen / Typen** (keine Einzelpersonen), immer lustig und leicht übertrieben (User, 2026-12-03). Themenliste: `.claude/skills/ben-ist-heute/references/themen.md`. Der Teaser „Haftbefehl“ in #1 passt nicht mehr zur Regel.
