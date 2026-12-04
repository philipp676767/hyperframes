// "Ben ist heute E-Scooter-Fahrer." — master timeline.
// Every spoken time from the ElevenLabs alignment (orig seconds) goes
// through T(): pause cuts + speed-up from scripts/tighten.py.
(function () {
  // spoken time (orig ElevenLabs seconds) -> video time, after the pause cuts
  // and the speed-up of scripts/tighten.py (assets/cuts.js)
  const T = (t) => {
    let removed = 0;
    for (const [a, b] of window.VO_CUTS) {
      if (t <= a) break;
      removed += Math.min(t, b) - a;
    }
    return +((t - removed) / window.VO_SPEED).toFixed(3);
  };
  // video ends 1.6 s after the last spoken word
  const END = +(T(window.VO_LAST) + 1.6).toFixed(2);
  window.__benEnd = END;
  const $ = (s) => document.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  let seed = 7;
  const rnd = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---------- build the characters ----------
  const OUTFIT = {
    kumpel: { hair: "bob", acc: ["cap"] },
    third: { hair: "base", acc: ["glasses"] },
    officer: { hair: "bald", acc: ["cap"] },
  };
  $$(".ben").forEach((el) => {
    const k = Object.keys(OUTFIT).find((c) => el.classList.contains(c));
    el.innerHTML = benSVG(k ? OUTFIT[k] : { hair: "base", acc: ["pods"] });
  });
  // Ben in S0 starts as the plain base outfit, the roulette dresses him
  $("#ben0").innerHTML = benSVG({ hair: "base", acc: [] });
  $$(".scoot").forEach((el) => (el.innerHTML = scooterSVG({ color: el.dataset.color })));
  $("#mkicon").innerHTML = iconSVG("scooter", 86);

  // clock icons
  const SUN =
    '<svg viewBox="0 0 60 60"><g stroke="#ffd23f" stroke-width="6" stroke-linecap="round"><line x1="30" y1="3" x2="30" y2="11"/><line x1="30" y1="49" x2="30" y2="57"/><line x1="3" y1="30" x2="11" y2="30"/><line x1="49" y1="30" x2="57" y2="30"/><line x1="11" y1="11" x2="16" y2="16"/><line x1="44" y1="44" x2="49" y2="49"/><line x1="49" y1="11" x2="44" y2="16"/><line x1="11" y1="49" x2="16" y2="44"/></g><circle cx="30" cy="30" r="12" fill="#ffd23f"/></svg>';
  const MOON =
    '<svg viewBox="0 0 60 60"><path d="M40,8 A24,24 0 1,0 52,40 A20,20 0 1,1 40,8Z" fill="#ffe9a8"/></svg>';
  $$(".clock").forEach(
    (c) =>
      (c.innerHTML =
        (c.dataset.icon === "moon" ? MOON : SUN) + "<span>" + c.textContent + "</span>"),
  );

  // reels
  const KEYS = [
    "bread",
    "phone",
    "ball",
    "plane",
    "mic",
    "book",
    "star",
    "cap",
    "glasses",
    "wave",
    "burger",
    "golf",
    "crown",
    "bolt",
    "helmet",
  ];
  const buildReel = (id, target, at) => {
    const strip = $(id);
    for (let i = 0; i < 30; i++) {
      const k = i === at ? target : KEYS[(i * 4 + 3) % KEYS.length];
      strip.insertAdjacentHTML(
        "beforeend",
        `<div style="width:108px;height:108px">${iconSVG(k, 108)}</div>`,
      );
    }
  };
  buildReel("#reel", "scooter", 22);
  buildReel("#reel2", "dumbbell", 20);
  const reelX = (k) => 486 - 130 * k;

  // particles
  const rain = $("#rain");
  const RAINK = ["scooter", "bolt", "scooter", "helmet", "scooter", "star"];
  for (let i = 0; i < 28; i++)
    rain.insertAdjacentHTML(
      "beforeend",
      `<div class="abs drop" style="left:${Math.round(rnd() * 980)}px;top:-160px">${iconSVG(RAINK[i % RAINK.length], 70 + Math.round(rnd() * 60))}</div>`,
    );
  const bub = $("#bubbles");
  for (let i = 0; i < 16; i++) {
    const s = 16 + Math.round(rnd() * 26);
    bub.insertAdjacentHTML(
      "beforeend",
      `<div class="abs bub" style="left:${[520, 160, 760][i % 3] + Math.round(rnd() * 120)}px;top:1110px;width:${s}px;height:${s}px;border-radius:50%;border:5px solid #cfe9ff;opacity:0"></div>`,
    );
  }
  const dust = $("#dust2");
  for (let i = 0; i < 12; i++)
    dust.insertAdjacentHTML(
      "beforeend",
      `<div class="abs dust" style="left:540px;top:1380px;width:60px;height:60px;border-radius:50%;background:rgba(160,150,140,.7);opacity:0"></div>`,
    );
  const sweat = $("#sweat6");
  for (let i = 0; i < 6; i++)
    sweat.insertAdjacentHTML(
      "beforeend",
      `<div class="abs drip" style="left:${Math.round(rnd() * 220)}px;top:${Math.round(rnd() * 60)}px;width:22px;height:32px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#7cc7ff;opacity:0"></div>`,
    );
  const stars8 = $("#stars8");
  for (let i = 0; i < 26; i++)
    stars8.insertAdjacentHTML(
      "beforeend",
      `<div class="abs" style="left:${Math.round(rnd() * 1060)}px;top:${Math.round(rnd() * 760)}px;width:8px;height:8px;border-radius:50%;background:#fff;opacity:${(0.4 + rnd() * 0.6).toFixed(2)}"></div>`,
    );
  const sparks = $("#sparks8");
  for (let i = 0; i < 18; i++)
    sparks.insertAdjacentHTML(
      "beforeend",
      `<div class="abs spark" style="left:0;top:0;width:14px;height:14px;border-radius:50%;background:${rnd() > 0.5 ? "#ffd23f" : "#ff8c1a"};opacity:0"></div>`,
    );
  const hearts = $("#hearts");
  for (let i = 0; i < 18; i++)
    hearts.insertAdjacentHTML(
      "beforeend",
      `<div class="abs heart" style="left:${60 + Math.round(rnd() * 940)}px;top:1900px;font-size:${50 + Math.round(rnd() * 60)}px;color:#ff3b5c;opacity:.8">♥</div>`,
    );

  // ---------- captions ----------
  const CAPS = [
    [3.265, 4.16, "Sieben Uhr."],
    [4.26, 5.6, "Ben sucht einen Roller."],
    [5.82, 8, "Der erste liegt im Fluss."],
    [8.16, 9.04, "*Wie immer.*"],
    [9.24, 12.08, "Der zweite steht mitten auf dem Gehweg."],
    [12.32, 13.56, "*Quer.*"],
    [13.69, 15.12, "Vor dem Kinderwagen."],
    [15.296, 17.24, "*Perfekt geparkt.*"],
    [17.328, 17.76, "Helm?"],
    [17.92, 20.72, "Ben sagt: *Helm ist was für Fußgänger.*"],
    [21, 22.64, "Ben fährt los."],
    [22.8, 24.96, "*Zu zweit,* auf einem Roller."],
    [25.107, 26.48, "Klingel kaputt."],
    [26.624, 29.28, "Also schreit Ben: *Achtung!*"],
    [30.055, 32.325, "Zum Bäcker sind es dreihundert Meter."],
    [32.405, 34.565, "Kosten: *acht Euro neunzig.*"],
    [34.757, 36.885, "Mittags: die Brücke."],
    [37.152, 39.045, "Akku: *drei Prozent.*"],
    [39.225, 40.325, "Ben schiebt."],
    [40.469, 41.805, "*Bergauf.*"],
    [41.895, 43.125, "Das Ordnungsamt."],
    [43.305, 46.085, "Gehweg gefahren: fünfundfünfzig Euro."],
    [46.265, 48.565, "Ben sagt: *Ich war im Flow.*"],
    [48.741, 51.325, "Nachts um zwei fährt Ben heim."],
    [51.418, 52.365, "*Zu dritt.*"],
    [52.455, 53.445, "*Auf einem Roller.*"],
    [53.685, 55.365, "Umweltfreundlich ist Ben."],
    [55.645, 56.725, "Rücksichtsvoll?"],
    [57.645, 58.645, "*Eher nicht.*"],
    [59.432, 61.932, "Nächstes Mal ist Ben: *Gym Bro!*"],
    [62.707, 64.657, "Folg Ben für die nächste Folge."],
  ];
  const capBox = $("#captions");
  CAPS.forEach((c, i) => {
    const d = document.createElement("div");
    d.className = "cap";
    d.id = "cap" + i;
    d.innerHTML = c[2].replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>');
    capBox.appendChild(d);
  });

  // ---------- timeline ----------
  const tl = gsap.timeline({ paused: true });
  gsap.set(".stk, .clock, .follow", { xPercent: -50 });
  gsap.set("#stamp2", { xPercent: -50 });
  gsap.set(".stk, #phone5, #bell4, #helm, #q3, #ex2, #flow7", { scale: 0 });
  gsap.set("#strike8", { scaleX: 0 });

  CAPS.forEach((c, i) => {
    const el = "#cap" + i;
    const a = T(c[0]);
    const next = CAPS[i + 1] ? T(CAPS[i + 1][0]) : END;
    const b = Math.min(next, T(c[1]) + 0.35);
    tl.set(el, { opacity: 1 }, a);
    tl.fromTo(
      el,
      { scale: 0.86, y: 14 },
      { scale: 1, y: 0, duration: 0.16, ease: "back.out(3)", immediateRender: false },
      a,
    );
    tl.set(el, { opacity: 0 }, b);
  });

  const SC = [
    ["#s0", 0, T(3.2)],
    ["#s1", T(3.2), T(9.22)],
    ["#s2", T(9.22), T(17.29)],
    ["#s3", T(17.29), T(20.95)],
    ["#s4", T(20.95), T(29.7)],
    ["#s5", T(29.7), T(34.9)],
    ["#s6", T(34.9), T(41.8)],
    ["#s7", T(41.8), T(48.9)],
    ["#s8", T(48.9), T(53.6)],
    ["#s9", T(53.6), T(59.2)],
    ["#s10", T(59.2), T(62.5)],
    ["#s11", T(62.5), END + 0.01],
  ];
  SC.forEach(([id, a, b], i) => {
    tl.set(id, { opacity: 1 }, a);
    tl.set(id, { opacity: 0 }, b);
    if (i > 0)
      tl.fromTo(
        id + " > .cam",
        { scale: 1.07 },
        { scale: 1, duration: 0.35, ease: "power3.out" },
        a,
      );
    const ck = $(id + " .clock");
    if (ck)
      tl.fromTo(ck, { scale: 0.5 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, a + 0.02);
  });

  const pop = (sel, t, extra = {}) => {
    gsap.set(sel, { scale: 0 });
    tl.set(sel, { opacity: 1 }, t);
    tl.fromTo(
      sel,
      { scale: 0, rotation: -6 },
      {
        scale: 1,
        rotation: extra.rot ?? 0,
        duration: 0.32,
        ease: "back.out(2.6)",
        immediateRender: false,
      },
      t,
    );
  };
  const hide = (sel, t) => tl.to(sel, { scale: 0, duration: 0.14, ease: "power2.in" }, t);
  const stk = (sel, t, prev) => {
    if (prev) hide(prev, t - 0.12);
    pop(sel, t);
  };
  const PARTS = {
    e: ["open", "closed", "wide", "smug"],
    m: ["smile", "open", "grin", "pout", "flat"],
  };
  const face = (ben, t, e, m) => {
    if (e) PARTS.e.forEach((k) => tl.set(`${ben} .e-${k}`, { opacity: k === e ? 1 : 0 }, t));
    if (m) PARTS.m.forEach((k) => tl.set(`${ben} .m-${k}`, { opacity: k === m ? 1 : 0 }, t));
  };
  const punch = (cam, t, s = 1.06) =>
    tl.fromTo(cam, { scale: s }, { scale: 1, duration: 0.3, ease: "power2.out" }, t);
  const shake = (sel, t, n = 6, amp = 14) => {
    for (let i = 0; i < n; i++)
      tl.to(
        sel,
        { x: i === n - 1 ? 0 : (i % 2 ? -amp : amp) * (1 - i / n), duration: 0.04, ease: "none" },
        t + i * 0.04,
      );
  };

  // hands on the handlebar (rider at scooter left + 110)
  const grip = (sel, rot = -55) =>
    gsap.set(sel + " .armR", { svgOrigin: "202 252", rotation: rot });
  ["#ben4", "#ben5", "#ben6", "#ben8"].forEach((b) => grip(b));
  // passengers hold on to the one in front
  ["#kumpel4", "#kumpel8", "#third8"].forEach((b) => grip(b, -70));
  // a scooter ride: bob up and down for the scene
  const bob = (sel, a, b) => {
    const n = Math.max(1, Math.floor((b - a) / 0.3));
    for (let i = 0; i < n; i++)
      tl.to(sel, { y: i % 2 ? 0 : -6, duration: 0.15, ease: "sine.inOut" }, a + i * 0.3);
  };

  // ===== S0 intro: role roulette =====
  // Like the reference videos: a new name every 2 frames (~0.067 s), 15-18
  // names in ~1.1 s, then land on the role. Wild TikTok names on purpose —
  // nobody can read them all, people pause and comment ("Ben ist heute X!").
  // Names only: no costume of the person, no joke about them.
  const ROLES = [
    "Charlie Kirk.",
    "Bonnie Blue.",
    "Skibidi Toilet.",
    "Tung Tung Sahur.",
    "Sigma.",
    "Labubu.",
    "Montana Black.",
    "Chill Guy.",
    "NPC.",
    "Ballerina Cappuccina.",
    "Dieter Bohlen.",
    "Aura-Farmer.",
    "Elon Musk.",
    "6-7.",
    "MrBeast.",
    "Knossi.",
    "Alpha-Mann.",
    "Influencer.",
  ];
  // outfit + sky per flash, cycled
  const LOOKS = [
    ["#e63946", ["cap"], ["#ff6b6b", "#ffd0d0"]],
    ["#ff6fae", ["glasses"], ["#ff7eb3", "#ffd0e4"]],
    ["#2f80ed", [], ["#56ccf2", "#c9f0ff"]],
    ["#2b2a2a", ["cap", "glasses"], ["#7e57c2", "#c5b3e6"]],
    ["#43a047", ["head"], ["#26a69a", "#b2dfdb"]],
    ["#f5f5f5", ["chef"], ["#ffb36b", "#ffe0a8"]],
    ["#2b3a67", ["glasses"], ["#4a5a8a", "#aab6d8"]],
    ["#8d6e63", [], ["#7cb342", "#dcedc8"]],
    ["#ffb703", ["cap"], ["#f4a261", "#ffe3b8"]],
  ];
  const FINAL = "E-Scooter-Fahrer.";
  const roles = $("#roles");
  const fs = (txt) => Math.min(124, Math.floor(1750 / txt.length));
  ROLES.concat([FINAL]).forEach((r, i) =>
    roles.insertAdjacentHTML(
      "beforeend",
      `<div class="abs role" id="role${i}" style="left:0;right:0;top:0;opacity:0;font-size:${fs(r)}px;white-space:nowrap">${r}</div>`,
    ),
  );
  const ACC = ["chef", "glasses", "cap", "head"];
  const LAND = T(1.368);
  const STEP = 2 / 30;
  const NR = Math.min(ROLES.length, Math.floor(LAND / STEP));
  const rt = Array.from({ length: NR }, (_, i) => +(i * STEP).toFixed(3));
  tl.fromTo("#reel", { x: reelX(2) }, { x: reelX(22), duration: LAND, ease: "power2.out" }, 0);
  rt.forEach((t, i) => {
    const [suit, acc, sky] = LOOKS[i % LOOKS.length];
    tl.set(".role", { opacity: 0 }, t);
    tl.set("#role" + i, { opacity: 1 }, t);
    tl.set("#ben0", { "--suit": suit, "--cap": suit === "#e63946" ? "#23263a" : "#e63946" }, t);
    ACC.forEach((a) => tl.set(`#ben0 .acc-${a}`, { opacity: acc.includes(a) ? 1 : 0 }, t));
    tl.set("#s0-sky", { background: `linear-gradient(${sky[0]},${sky[1]})` }, t);
    tl.fromTo("#ben0", { scale: 0.95 }, { scale: 1, duration: 0.06 }, t);
  });
  const FI = "#role" + ROLES.length;
  // land on E-Scooter-Fahrer
  tl.set(".role", { opacity: 0 }, LAND);
  tl.set(FI, { opacity: 1 }, LAND);
  tl.fromTo(
    FI,
    { scale: 1.4 },
    { scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: false },
    LAND,
  );
  ACC.forEach((a) => tl.set(`#ben0 .acc-${a}`, { opacity: 0 }, LAND));
  tl.set("#ben0 .acc-pods", { opacity: 1 }, LAND);
  tl.set("#ben0", { "--suit": "#ff6b35", "--pants": "#34518c" }, LAND);
  gsap.set("#ben0 .armR", { svgOrigin: "202 252" });
  tl.set("#ben0 .armR", { rotation: -55 }, LAND);
  tl.set("#scoot0", { opacity: 1 }, LAND);
  tl.fromTo(
    "#scoot0",
    { x: -900 },
    { x: 0, duration: 0.35, ease: "power3.out", immediateRender: false },
    LAND,
  );
  tl.set("#s0-sky2", { opacity: 1 }, LAND);
  tl.set("#flash0", { opacity: 0.85 }, LAND);
  tl.to("#flash0", { opacity: 0, duration: 0.35 }, LAND + 0.01);
  tl.fromTo(
    "#ben0",
    { scale: 1.25, y: -30 },
    { scale: 1, y: 0, duration: 0.45, ease: "back.out(3)" },
    LAND,
  );
  face("#ben0", LAND, "smug", "grin");
  tl.fromTo(".reel-ring", { scale: 1.4 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, LAND);
  $$(".drop").forEach((d, i) => {
    tl.fromTo(
      d,
      { y: 0, rotation: -40 + rnd() * 80 },
      { y: 2150, rotation: -200 + rnd() * 400, duration: 1.0 + rnd() * 0.5, ease: "power1.in" },
      LAND + i * 0.025,
    );
  });

  // ===== S1 07:00 river =====
  const s1 = T(3.2);
  face("#ben1", s1, "open", "smile");
  tl.to("#s1-sun", { top: 250, duration: 4, ease: "none" }, s1);
  gsap.set(["#sw1", "#sw2", "#sw3"], { y: 260 });
  stk("#s1-k1", T(4.26));
  // looks left, right
  tl.to("#ben1", { scaleX: -1, duration: 0.01 }, T(4.9));
  tl.to("#ben1", { scaleX: 1, duration: 0.01 }, T(5.5));
  tl.set("#pin1", { opacity: 1 }, T(5.177));
  tl.fromTo(
    "#pin1",
    { y: -300 },
    { y: 0, duration: 0.4, ease: "bounce.out", immediateRender: false },
    T(5.177),
  );
  tl.to("#pin1", { y: 330, opacity: 0, duration: 0.35, ease: "power2.in" }, T(7.4));
  tl.to("#sw1", { y: 0, duration: 0.5, ease: "back.out(2)" }, T(7.52));
  punch("#s1 .cam", T(7.52), 1.07);
  face("#ben1", T(7.52), "wide", "open");
  $$(".bub").forEach((b, i) =>
    tl.fromTo(
      b,
      { y: 0, opacity: 0.9 },
      { y: -160 - rnd() * 120, opacity: 0, duration: 0.8 + rnd() * 0.4, ease: "sine.out" },
      T(7.52) + (i % 8) * 0.12 + (i >= 8 ? 0.7 : 0),
    ),
  );
  tl.set("#fish", { opacity: 1 }, T(7.9));
  tl.fromTo(
    "#fish",
    { x: 0, y: 0, rotation: 30 },
    { x: -300, rotation: -30, duration: 0.8, ease: "none", immediateRender: false },
    T(7.9),
  );
  tl.to("#fish", { y: -260, duration: 0.4, ease: "power2.out" }, T(7.9));
  tl.to("#fish", { y: 40, duration: 0.4, ease: "power2.in" }, T(7.9) + 0.4);
  tl.set("#fish", { opacity: 0 }, T(7.9) + 0.8);
  tl.to("#sw2", { y: 0, duration: 0.45, ease: "back.out(2)" }, T(8.16));
  tl.to("#sw3", { y: 0, duration: 0.45, ease: "back.out(2)" }, T(8.16) + 0.15);
  stk("#s1-k2", T(8.16), "#s1-k1");
  face("#ben1", T(8.16), "smug", "flat");

  // ===== S2 07:05 sidewalk =====
  face("#ben2", T(9.22), "open", "smile");
  stk("#s2-k1", T(9.4));
  gsap.set("#ben2", { x: -520 });
  gsap.set("#pram", { x: 600 });
  tl.to("#sc2", { x: 230, duration: 0.3, ease: "power3.out" }, T(12.32));
  tl.to(
    "#sc2",
    { rotation: -14, transformOrigin: "86px 388px", duration: 0.35, ease: "bounce.out" },
    T(12.32) + 0.25,
  );
  punch("#s2 .cam", T(12.5), 1.05);
  $$(".dust").forEach((d, i) =>
    tl.fromTo(
      d,
      { x: 0, y: 0, scale: 0.4, opacity: 0.9 },
      {
        x: -200 + rnd() * 400,
        y: -40 - rnd() * 120,
        scale: 1.6,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
      },
      T(12.32) + 0.25 + i * 0.01,
    ),
  );
  tl.to("#pram", { x: 120, duration: 0.7, ease: "power2.out" }, T(13.69));
  tl.to("#pram", { rotation: -6, duration: 0.08, yoyo: true, repeat: 3 }, T(13.69) + 0.7);
  pop("#ex2", T(14.45));
  stk("#s2-k2", T(15.3), "#s2-k1");
  tl.to("#ben2", { x: 0, duration: 0.45, ease: "power3.out" }, T(15.3));
  face("#ben2", T(15.3), "smug", "grin");
  tl.fromTo(
    "#stamp2",
    { scale: 2.6, opacity: 0, rotation: -8 },
    { scale: 1, opacity: 1, rotation: -8, duration: 0.18, ease: "power4.in" },
    T(16.24),
  );
  shake("#s2 .cam", T(16.24) + 0.18, 6, 14);

  // ===== S3 helmet =====
  const s3 = T(17.29);
  face("#ben3", s3, "open", "flat");
  pop("#helm", T(17.33));
  pop("#q3", T(17.45));
  stk("#s3-k1", T(18.0));
  face("#ben3", T(19.05), "smug", "grin");
  tl.set("#ben3 .acc-glasses", { opacity: 1 }, T(19.05));
  hide("#q3", T(19.3));
  tl.to(
    "#helm",
    { x: 500, y: 40, scale: 0.36, rotation: 360, duration: 0.6, ease: "power2.inOut" },
    T(19.4),
  );
  tl.to("#sign3", { rotation: 8, duration: 0.1, yoyo: true, repeat: 3 }, T(19.4) + 0.6);
  stk("#s3-k2", T(20.1), "#s3-k1");

  // ===== S4 07:10 riding, two on one =====
  const s4 = T(20.95),
    e4 = T(29.7);
  tl.fromTo("#bld4", { x: 0 }, { x: -1080, duration: e4 - T(21.9), ease: "none" }, T(21.9));
  tl.fromTo("#dash4", { x: 0 }, { x: -1620, duration: e4 - T(21.9), ease: "none" }, T(21.9));
  bob("#ride4", T(21.9), e4);
  face("#ben4", s4, "open", "smile");
  gsap.set("#kumpel4", { y: -1700 });
  tl.to("#kumpel4", { y: 0, duration: 0.35, ease: "power2.in" }, T(22.8));
  tl.fromTo(
    "#sc4",
    { scaleY: 0.86, transformOrigin: "50% 100%" },
    { scaleY: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false },
    T(22.8) + 0.35,
  );
  face("#ben4", T(22.8) + 0.35, "wide", "open");
  face("#kumpel4", T(22.8) + 0.35, "closed", "grin");
  stk("#s4-k1", T(23.2));
  face("#ben4", T(24.2), "smug", "smile");
  pop("#bell4", T(25.107));
  stk("#s4-k2", T(25.107), "#s4-k1");
  tl.set("#crack4", { opacity: 1 }, T(25.98));
  tl.to("#bell4", { y: 1300, rotation: 160, duration: 0.6, ease: "power2.in" }, T(26.2));
  // mid-video follow card
  tl.fromTo(
    "#midcta",
    { opacity: 1, scale: 0, rotation: -8 },
    { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.4)" },
    T(25.6),
  );
  tl.to("#midcta", { scale: 0, duration: 0.2, ease: "power2.in" }, T(28.15));
  tl.fromTo(
    "#shout4",
    { opacity: 1, scale: 0 },
    { scale: 1, duration: 0.25, ease: "back.out(3)" },
    T(28.47),
  );
  shake("#s4 .cam", T(28.47), 8, 16);
  face("#ben4", T(28.47), "wide", "open");
  face("#kumpel4", T(28.47), "wide", "open");
  $$(".bird").forEach((b, i) =>
    tl.to(
      b,
      { x: (i ? 1 : -1) * (300 + i * 80), y: -900, duration: 0.8, ease: "power2.in" },
      T(28.5) + i * 0.05,
    ),
  );

  // ===== S5 07:15 bakery =====
  const s5 = T(29.7);
  face("#ben5", s5, "open", "smile");
  tl.fromTo("#ride5", { x: -800 }, { x: 0, duration: 0.8, ease: "power3.out" }, s5);
  tl.set("#dist5", { opacity: 1 }, T(30.055));
  tl.fromTo(
    "#dist5",
    { scale: 0 },
    { scale: 1, duration: 0.3, ease: "back.out(2.4)", immediateRender: false },
    T(30.055),
  );
  tl.to("#mk5", { left: 754, duration: T(32.3) - T(30.865), ease: "power1.inOut" }, T(30.865));
  stk("#s5-k1", T(30.865));
  tl.to("#dist5", { scale: 0, duration: 0.15 }, T(32.3));
  tl.fromTo(
    "#phone5",
    { scale: 0, y: 400 },
    { scale: 1, y: 0, duration: 0.4, ease: "back.out(1.8)" },
    T(32.405),
  );
  const pa = T(33.245),
    pb = T(34.0);
  for (let n = 1; n <= 30; n++) {
    const c = Math.round((890 * n) / 30);
    tl.set(
      "#price5",
      { textContent: `${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")} €` },
      pa + ((pb - pa) * n) / 30,
    );
  }
  punch("#s5 .cam", T(34.0), 1.08);
  stk("#s5-k2", T(34.0), "#s5-k1");
  face("#ben5", T(34.0), "wide", "pout");
  tl.to("#tag5", { rotation: 6, duration: 0.12, yoyo: true, repeat: 3 }, T(34.1));

  // ===== S6 12:00 bridge =====
  const s6 = T(34.9),
    push = T(39.225),
    e6 = T(41.8);
  face("#ben6", s6, "open", "smile");
  tl.to("#rider6", { x: 120, duration: push - s6, ease: "none" }, s6);
  tl.set("#bat6", { opacity: 1 }, T(37.152));
  tl.fromTo(
    "#bat6",
    { scale: 0 },
    { scale: 1, duration: 0.3, ease: "back.out(2.4)", immediateRender: false },
    T(37.152),
  );
  const ba = T(37.4),
    bb = T(38.4);
  [100, 80, 55, 30, 12, 3].forEach((v, i) => {
    const t = ba + ((bb - ba) * i) / 5;
    tl.set("#battxt", { textContent: v + " %" }, t);
    tl.set(
      "#batfill",
      { scaleX: Math.max(v, 4) / 100, background: v > 25 ? "#2ec27e" : "#ef3b4f" },
      t,
    );
  });
  tl.to("#bat6", { opacity: 0.35, duration: 0.15, yoyo: true, repeat: 5 }, bb + 0.1);
  stk("#s6-k1", T(38.4));
  face("#ben6", T(38.4), "wide", "pout");
  // step off and push uphill
  tl.to("#ben6", { x: -250, y: 56, rotation: 14, duration: 0.3, ease: "power2.out" }, push);
  tl.set("#ben6 .armR", { rotation: -80 }, push);
  gsap.set("#ben6 .armL", { svgOrigin: "98 252" });
  tl.set("#ben6 .armL", { rotation: -70 }, push);
  face("#ben6", push, "closed", "flat");
  tl.to("#rider6", { x: 190, duration: e6 - push, ease: "none" }, push);
  $$(".drip").forEach((d, i) =>
    tl.fromTo(
      d,
      { y: 0, opacity: 1 },
      { y: 140, opacity: 0, duration: 0.6, ease: "power1.in" },
      push + 0.4 + i * 0.25,
    ),
  );
  tl.to("#snail6", { x: 900, duration: e6 - T(40.3), ease: "none" }, T(40.3));
  stk("#s6-k2", T(40.6), "#s6-k1");

  // ===== S7 15:30 Ordnungsamt =====
  const s7 = T(41.8);
  face("#off7", s7, "smug", "flat");
  face("#ben7", s7, "open", "smile");
  gsap.set("#off7 .armR", { svgOrigin: "202 252" });
  tl.to("#off7 .armR", { rotation: 30, duration: 0.3 }, T(43.3));
  tl.set("#ticket7", { opacity: 1 }, T(43.305));
  tl.fromTo(
    "#ticket7",
    { scaleY: 0 },
    { scaleY: 1, duration: 1.2, ease: "steps(8)", immediateRender: false },
    T(43.305),
  );
  stk("#s7-k1", T(44.8));
  face("#ben7", T(44.8), "wide", "pout");
  punch("#s7 .cam", T(44.8), 1.06);
  tl.set("#ben7 .acc-glasses", { opacity: 1 }, T(47.405));
  face("#ben7", T(47.405), "smug", "grin");
  pop("#flow7", T(47.6), { rot: -4 });
  face("#off7", T(47.9), "wide", "open");
  stk("#s7-k2", T(48.2), "#s7-k1");

  // ===== S8 02:00 three on one =====
  const s8 = T(48.9),
    e8 = T(53.6);
  tl.fromTo("#bld8", { x: 0 }, { x: -1080, duration: e8 - s8, ease: "none" }, s8);
  tl.fromTo("#dash8", { x: 0 }, { x: -2160, duration: e8 - s8, ease: "none" }, s8);
  bob("#ride8", s8, e8);
  face("#ben8", s8, "smug", "smile");
  face("#kumpel8", s8, "closed", "grin");
  gsap.set("#third8", { y: -1700 });
  tl.to("#third8", { y: 0, duration: 0.35, ease: "power2.in" }, T(51.5));
  tl.to("#sc8", { scaleY: 0.8, transformOrigin: "50% 100%", duration: 0.12 }, T(51.5) + 0.35);
  tl.to("#sc8", { scaleY: 0.9, duration: 0.3, ease: "back.out(3)" }, T(51.5) + 0.47);
  face("#ben8", T(51.5) + 0.35, "wide", "open");
  face("#third8", T(51.5) + 0.35, "closed", "grin");
  stk("#s8-k1", T(51.6));
  $$(".spark").forEach((sp, i) =>
    tl.fromTo(
      sp,
      { x: 0, y: 0, opacity: 1 },
      {
        x: -250 - rnd() * 250,
        y: -40 - rnd() * 160,
        opacity: 0,
        duration: 0.5,
        ease: "power2.out",
      },
      T(51.5) + 0.4 + (i % 9) * 0.15,
    ),
  );
  stk("#s8-k2", T(52.455), "#s8-k1");
  tl.to("#strike8", { scaleX: 1, duration: 0.25, ease: "power2.out" }, T(52.455) + 0.35);

  // ===== S9 verdict =====
  const s9 = T(53.6);
  face("#ben9", s9, "smug", "smile");
  tl.fromTo("#v1", { x: -1100 }, { x: 0, duration: 0.4, ease: "back.out(1.6)" }, T(53.7));
  tl.fromTo("#v2", { x: 1100 }, { x: 0, duration: 0.4, ease: "back.out(1.6)" }, T(55.645));
  face("#ben9", T(55.645), "wide", "flat");
  face("#ben9", T(56.965), "closed", "grin");
  gsap.set("#ben9 .armL", { svgOrigin: "98 252" });
  gsap.set("#ben9 .armR", { svgOrigin: "202 252" });
  tl.to("#ben9 .armL", { rotation: 55, duration: 0.25, ease: "back.out(2)" }, T(56.965));
  tl.to("#ben9 .armR", { rotation: -55, duration: 0.25, ease: "back.out(2)" }, T(56.965));
  tl.to("#ben9", { y: -20, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, T(56.965));

  // ===== S10 teaser =====
  const s10 = T(59.2),
    gym = T(61.072);
  face("#ben10t", s10, "wide", "open");
  tl.fromTo(
    "#reel2",
    { x: reelX(2) },
    { x: reelX(20), duration: gym - s10, ease: "power3.out" },
    s10,
  );
  tl.fromTo(
    "#mystery",
    { scale: 0, rotation: -15 },
    { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.4)" },
    gym,
  );
  tl.to(
    "#mystery",
    { scale: 1.06, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" },
    gym + 0.4,
  );

  // ===== S11 follow =====
  const s11 = T(62.5);
  tl.fromTo(
    "#s11 .follow",
    { scale: 0.6, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" },
    s11,
  );
  tl.fromTo(
    "#hand",
    { x: 300, y: 500 },
    { x: -136, y: -240, duration: 0.5, ease: "power3.out" },
    s11 + 0.3,
  );
  tl.to("#hand", { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1 }, s11 + 0.85);
  tl.fromTo(
    "#check",
    { opacity: 1, scale: 0 },
    { scale: 1, duration: 0.3, ease: "back.out(3)" },
    s11 + 0.95,
  );
  $$(".heart").forEach((h, i) =>
    tl.fromTo(
      h,
      { y: 0, opacity: 0.85 },
      {
        y: -1500 - rnd() * 300,
        x: -60 + rnd() * 120,
        opacity: 0,
        duration: 2.0 + rnd(),
        ease: "sine.out",
      },
      s11 + 1.0 + i * 0.08,
    ),
  );
  tl.to("#hand", { x: 300, y: 600, duration: 0.4, ease: "power2.in" }, s11 + 1.6);

  tl.set({}, {}, END);
  window.__benTimeline = tl;
})();
