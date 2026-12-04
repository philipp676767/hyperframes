---
name: ben-ist-heute
description: 'Make the next episode of the German satire TikTok series "Ben ist heute …" (9:16, ~50 s): the cartoon character Ben becomes a group / type of person for one day ("Ben ist heute Gym Bro.", Raucher, Gamer, Aral-Chiller …; never single real people since 2026-12-03) and lives a day of visual gags. Flat-vector 2D cartoon, role-roulette hook, clock chip + sticker + sentence caption per scene, mid-video follow card, teaser "Nächstes Mal ist Ben: X!" and follow end card. ElevenLabs voice Jan (eleven_v3), deadpan, pauses cut, x1.15; no music, synthesized sound effects. Use for "neue Ben-Folge", "Ben ist heute X", "nächste Folge von Ben", or a group/type named for Ben. NOT for the explainer series "Du hast gerade X gebaut" (bau-erklaervideo) or long YouTube videos (youtube-erklaervideo).'
---

# Ben ist heute … (TikTok satire series)

One episode = Ben is one role for a day. Talk to the user in German, short
status lines while working. The scaffold copies episode #2
`ben-ist-heute/e-scooter/` (`index.html` + `assets/timeline.js` show every
technique, incl. the current roulette) as the starting point; #1 is
`ben-ist-heute/trump/`.

Read `ben-ist-heute/SERIE.md` first (episode list, teasers, user feedback).

## Fixed house settings

| What     | Value                                                                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Format   | 1080×1920, 30 fps, length = last spoken word + 1.6 s (~45–55 s)                                                                                                                                                                                                          |
| Look     | Flat-vector cartoon like the reference TikToks ("Lukas ist heute …" by another creator — format only; never copy their character, name, handle or watermark). Font Baloo 2 (800). Ben = `assets/ben.js` SVG with switchable eyes / mouth / hair / outfit parts           |
| Voice    | ElevenLabs **Jan – Social Media Creator**, `voice_id keqaIOtp0ePlmN5jgQfy`, `model_id eleven_v3`, `generations_count: 1`, delivery tags like `[deadpan]` `[excited]` `[laughs]`                                                                                          |
| Tempo    | **Like the reference videos** (user, 2026-12-03): pauses cut to ~0.25 s, **x1.15** → ~3.7 syllables/s (`scripts/tighten.py`, `SPEED`/`KEEP`). Not faster (x1.28 was too fast), not the raw take (too many pauses). Check with `scripts/speech-rate.py` (references ~3.5) |
| Loudness | Voice −14 LUFS (tighten.py loudnorm), sfx track `data-volume="0.65"`                                                                                                                                                                                                     |
| Music    | **None** (user, 2026-12-03): voice + sound effects only                                                                                                                                                                                                                  |
| Sound FX | Synthesized, no samples: `scripts/sfx.py` (tick, whoosh per cut, pop per sticker, thud/boom on stamps, ding, coins, shutter, buzzer, hiss, wind, scribble …) — cue every visible action                                                                                  |
| Labels   | "SATIRE" pill on the end card; the last line can wink ("Alles nur Satire")                                                                                                                                                                                               |

## Topics: groups, not people (user, 2026-12-03)

**Only groups / types of people** — lifestyle, hobby, job, scene, attitude
(Gym Bro, Vaper, Arbeitszeitbetrüger, Aral-Chiller …). **No single real
persons any more** (#1 Trump was the last). Always funny and a bit
exaggerated: take the group's best-known cliché and turn it one notch further
per scene, so members feel caught and tag the friend who is exactly like
that. The list with gag ideas and status is `references/themen.md` — pick the
best open one (or the user's), mark it there and in SERIE.md. No ethnic,
national or religious groups, no illnesses or disabilities; political camps
only with a wink at habits, left and right equally hard.

## Content rules (satire, not hate)

The user wants edgy, controversial topics because they travel — take them.
Aim the joke at **habits and clichés of the group** (or, for old episodes,
a public persona). Never:

- jokes about a real person's death, an attack or violence done to them (e.g. Charlie Kirk: debates/"Prove me wrong" yes, the assassination never);
- jokes at a whole ethnic or religious group, antisemitic / racist stereotypes (e.g. Netanyahu: elections, trials, coalition, speeches yes; Jews, money, "control" tropes never);
- mocking victims of war, disasters or crimes;
- anything sexual about real people, or claims that read as real news (keep it obviously absurd).

TikTok removes exactly those videos and strikes the account — say so in one
line if the user pushes, then offer the persona version.

## Episode shape (~50 s, 10–12 scenes)

1. **Hook (0–~2.4 s), timed like the reference videos (user, 2026-12-04)**: "Ben ist heute" + role roulette — a **new name every 2 frames (~0.067 s), 15–18 names in ~1.1 s** (outfit + sky change with each, icon reel scrolls), then land on the role on its spoken name with flash, icon rain, Ben pops in costume, and **hold the landing ~1.2 s** (scene 1 starts just before the first spoken line). Measured on the 5 references: land at 0.9–1.1 s, intro ends at 2.1–2.6 s.
   **Roulette names = comment bait** (user, 2026-12-04): wild, current TikTok names and memes, not tame jobs — e.g. Charlie Kirk, Bonnie Blue, Skibidi Toilet, Tung Tung Sahur, Labubu, Chill Guy, Montana Black, Dieter Bohlen, Elon Musk, 6-7, MrBeast, Aura-Farmer. Too fast to read, so people pause and comment. **Name only**: no costume of the person, no picture, no joke about them (Charlie Kirk: never his death; Bonnie Blue: nothing sexual). Refresh the list each episode with what trends now (`ROLES` in timeline.js; `FINAL` = the role).
2. **Day in the life**: per scene a clock chip (sun/moon + time), 1–2 stickers (the punchline as a label, e.g. „QUELLE: BEN“, „FRISUR: HÄLT“), one caption sentence at a time with the punchline in yellow. Every gag is **shown**: stamps that slam + shake, counters that run, props that fly, price tags that flip, a camera zoom on the detail. Escalate: each beat a bit more absurd than the last.
3. **Mid follow card** at ~40 % for ~2 s ("Folg Ben – für die nächste Folge").
4. **Verdict**: two ✗/✓ cards with a twist line.
5. **Teaser**: „Nächstes Mal ist Ben: X!“ with the icon reel + mystery card — X = the next planned episode (log it in SERIE.md).
6. **End card**: avatar, „Folg Ben“, tap hand, check badge, hearts, SATIRE pill.

Script: ~110–130 words, short sentences, deadpan statements + one quote per
scene, German audience references (Sylt, Brötchen, Deutsche Bahn …). See
`references/beispiel-escooter-script.txt` (and the older `beispiel-trump-script.txt`).

## Workflow

1. **Topic**: the user's group, or the best open one in `references/themen.md`
   (groups only, no single persons). Check `ben-ist-heute/SERIE.md` for
   duplicates; use the teaser of the last episode if it is a group.
2. **Scaffold**: `bash .claude/skills/ben-ist-heute/scripts/new-episode.sh <slug> "<Rolle>"` (copies episode #2; rewrite `FINAL`, `ROLES`, scenes). Until steps 5 and 7 have written `assets/voiceover.wav` and `assets/sfx.wav`, `lint` reports `audio_src_not_found` — expected.
3. **Script** → `script.txt` (one sentence group per line, `*Pointe*` marks
   for the yellow caption words).
4. **Voice**: `creative_generate_speech` with the script (no `*`, with
   delivery tags). Poll `creative_get_flow_run_status`; download
   `content_url` to `assets/vo_takes/main.mp3` (expires after 2 h). The result
   carries `media[0].words` — save that array as `words-raw.json` and run
   `node .claude/skills/ben-ist-heute/scripts/save-words.mjs words-raw.json`
   in the episode dir: it prints the sentence list (orig times) for `CAPS`.
5. **Tighten + length**: `python3 -I scripts/tighten.py` (pause cuts, speed,
   loudness → `assets/voiceover.wav`, `assets/cuts.js`, `scripts/cuts.json`),
   then `python3 -I scripts/sync-durations.py` (index.html durations).
6. **Build**: rewrite the scene markup in `index.html` and `CAPS`, `SC`,
   per-scene beats in `assets/timeline.js`. **All spoken times stay in orig
   seconds and go through `T()`** — never hand-convert. Costume: add hair /
   accessory groups to `assets/ben.js` (keep the existing parts working).
7. **Sound**: rewrite the cue list in `scripts/sfx.py` (same `T()`), run it.
8. **Preview**: `NODE_PATH=$(npm root -g) node .claude/skills/ben-ist-heute/scripts/snap.cjs <abs index.html> <outdir> 0.5 3 6 …`, tile with
   `ffmpeg -pattern_type glob -i '<outdir>/f_*.png' -vf scale=216:384,tile=9x2`;
   fix, then `npx --yes hyperframes@0.8.181 lint` + `check` (both must pass).
9. **Render**: `HYPERFRAMES_RENDER_DETACHED=1 setsid nohup npx --yes hyperframes@0.8.181 render -o renders/<slug>.mp4 > /tmp/render.log 2>&1 < /dev/null & disown`, wait with one background `until grep -qE 'assemble [0-9.]+s|Error' /tmp/render.log` loop (~2 min).
10. **Deliver**: `beschreibung.txt` (hook line ≤ 60 chars + emoji, one line
    with a comment question "Wer soll Ben als Nächstes sein?", 4–5 hashtags
    incl. `#satire`), add the row to `SERIE.md`, `SendUserFile` the mp4,
    commit + push (audio is LFS via `.gitattributes`, `renders/` ignored).

## Gotchas (learned on #1)

- **GSAP `fromTo` renders its from-state at once** (immediateRender). A from-state with `opacity: 1` makes the element visible before its time — all 32 captions stacked froze the renderer. Use `tl.set(el, {opacity: 1}, t)` + `fromTo(..., {immediateRender: false})`; `pop()` in timeline.js already does this.
- SVG parts (arms, tie) need `gsap.set(el, { svgOrigin: "x y" })` before rotating, or they spin around their own center.
- Playwright: open with `waitUntil: "domcontentloaded"` (the `load` event waits on the audio and hangs); no `document.fonts.ready` wait.
- `hyperframes lint` wants `window.__timelines["main"] = …` inline in index.html (kept as a small inline script after timeline.js).
- Intentional overlaps (typed letters, hearts, a stamp over a sign) need `data-layout-allow-overlap` or `check` fails.
- Hugging Face is blocked (no Whisper) — the word timings come from the ElevenLabs result.
- Pre-commit runs build + lint: run `bun install` once per session; a skill under `.claude/skills/` must be mirrored byte-identical into `.agents/skills/` (`cp -r .claude/skills/ben-ist-heute .agents/skills/`).
- Preview tiles: `snap.cjs` names frames `f_<time>.png`; a shell glob sorts `f_0013.png` before `f_0010.6.png`, so pass a fixed time list with one decimal each (e.g. `13.0`) or list the files with `sort -t_ -k2 -g`.
- Props that fall or slide out (bell, pin) must leave the frame completely (y ≥ 1300) or they stay visible in the corner until the scene ends.
- `assets/ben.js` has `scooterSVG()` and the `acc-pods` part since #2 (E-Scooter); passengers on one vehicle = extra `.ben` divs with their own outfit classes.
- Since #3 (Gym Bro) `assets/ben.js` has `acc-tank`, `acc-guns` (biceps inside the arm groups, they rotate with the arms), `acc-band` and `--sleeve` (bare arms: set it to the skin colour); thin legs = `gsap.set(".legs rect", { scaleX: 0.45, transformOrigin: "50% 50%" })`. Lying Ben = `transform: rotate(-90deg)` on the div, arms at `rotation: -90` point up.
- `.card` is `position: absolute`: never use it for flex children (row of day boxes), give those their own inline card style.
