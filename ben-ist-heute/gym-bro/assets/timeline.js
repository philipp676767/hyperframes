// "Ben ist heute Gym Bro." — master timeline.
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
    gym: { hair: "base", acc: ["tank", "guns", "band"] },
    oma: { hair: "bob", acc: ["glasses"] },
    kumpel: { hair: "bob", acc: ["cap"] },
    third: { hair: "base", acc: ["glasses"] },
  };
  $$(".ben").forEach((el) => {
    const k = Object.keys(OUTFIT).find((c) => el.classList.contains(c));
    el.innerHTML = benSVG(k ? OUTFIT[k] : { hair: "base", acc: [] });
  });
  // chicken legs: every gym Ben skips leg day
  $$(".ben.gym .legs rect").forEach((r) =>
    gsap.set(r, { scaleX: 0.45, transformOrigin: "50% 50%" }),
  );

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
    "egg",
    "star",
    "cap",
    "glasses",
    "pizza",
    "burger",
    "shaker",
    "crown",
    "bolt",
    "helmet",
    "scooter",
  ];
  const buildReel = (id, target, at) => {
    const strip = $(id);
    for (let i = 0; i < 30; i++) {
      const k = i === at ? target : KEYS[(i * 5 + 3) % KEYS.length];
      strip.insertAdjacentHTML(
        "beforeend",
        `<div style="width:108px;height:108px">${iconSVG(k, 108)}</div>`,
      );
    }
  };
  buildReel("#reel", "dumbbell", 22);
  buildReel("#reel2", "vape", 20);
  const reelX = (k) => 486 - 130 * k;

  // particles
  const rain = $("#rain");
  const RAINK = ["dumbbell", "egg", "shaker", "dumbbell", "pizza", "star"];
  for (let i = 0; i < 28; i++)
    rain.insertAdjacentHTML(
      "beforeend",
      `<div class="abs drop" style="left:${Math.round(rnd() * 980)}px;top:-160px">${iconSVG(RAINK[i % RAINK.length], 70 + Math.round(rnd() * 60))}</div>`,
    );
  // egg carton (2 rows of 6) and the eggs that fly into the glass
  const EGG = [];
  for (let i = 0; i < 12; i++) {
    const cx = 34 + (i % 6) * 52 + (i >= 6 ? 14 : 0),
      cy = i >= 6 ? 50 : 34;
    EGG.push([cx, cy]);
    $("#eggs1").insertAdjacentHTML(
      "beforeend",
      `<ellipse class="egg" cx="${cx}" cy="${cy}" rx="20" ry="25"/>`,
    );
    $("#flyegg").insertAdjacentHTML(
      "beforeend",
      `<div class="abs fegg" style="left:${40 + cx - 20}px;top:${1150 + cy - 25}px;width:40px;height:50px;border-radius:50%/60% 60% 40% 40%;background:#fff;border:4px solid #e2d6c0;opacity:0"></div>`,
    );
  }
  const snow = $("#snow2");
  for (let i = 0; i < 46; i++) {
    const s = 10 + Math.round(rnd() * 16);
    snow.insertAdjacentHTML(
      "beforeend",
      `<div class="abs flake" style="left:${Math.round(rnd() * 1060)}px;top:${-Math.round(rnd() * 1900)}px;width:${s}px;height:${s}px;border-radius:50%;background:#fff"></div>`,
    );
  }
  $$(".pzd").forEach((d) => (d.innerHTML = iconSVG("pizza", 90)));
  const hearts = $("#hearts");
  for (let i = 0; i < 18; i++)
    hearts.insertAdjacentHTML(
      "beforeend",
      `<div class="abs heart" style="left:${60 + Math.round(rnd() * 940)}px;top:1900px;font-size:${50 + Math.round(rnd() * 60)}px;color:#ff3b5c;opacity:.8">♥</div>`,
    );

  // ---------- captions ----------
  const CAPS = [
    [3.19, 4.16, "Fünf Uhr."],
    [4.293, 6.88, "Frühstück: *zwölf rohe Eier.*"],
    [7.12, 7.921, "Lecker?"],
    [8.2, 9.68, "*Egal, Protein.*"],
    [9.86, 11.44, "Ben trägt ein Tanktop."],
    [11.64, 14.36, "Draußen: *minus zehn Grad.*"],
    [14.507, 17.4, "Im Gym: erst mal Spiegel-Selfie."],
    [17.54, 18.48, "*Vierzig Stück.*"],
    [18.6, 20.84, "Trainiert hat Ben *noch nicht.*"],
    [20.928, 21.76, "Bankdrücken."],
    [21.9, 25.2, "Ben stöhnt so laut, das ganze Gym dreht sich um."],
    [25.36, 27.2, "*Das war das Aufwärmen.*"],
    [27.4, 30.04, "Jemand fragt: Wie spät ist es?"],
    [30.15, 32.966, "Ben sagt: *Hundertzwanzig Kilo, Bro.*"],
    [33.841, 34.771, "Leg Day?"],
    [34.881, 36.771, "Ben sagt: *Morgen.*"],
    [36.827, 38.531, "Seit drei Jahren."],
    [38.635, 40.971, "Nachmittags trägt Oma die Einkäufe."],
    [41.131, 43.211, "Ben trägt *seinen Shaker.*"],
    [43.371, 45.371, "Abends: Cheat Day."],
    [45.571, 46.691, "Zwei Pizzen."],
    [46.741, 48.091, "*Der vierte diese Woche.*"],
    [48.235, 50.891, "Nachts um drei klingelt der Wecker."],
    [50.951, 51.931, "*Protein-Pause.*"],
    [52.198, 54.291, "Oben ist Ben ein Schrank."],
    [54.381, 56.331, "Unten: *Zahnstocher.*"],
    [57.097, 59.977, "Nächstes Mal ist Ben: *Vaper!*"],
    [60.602, 62.342, "Folg Ben für die nächste Folge."],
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
  gsap.set(".stk, .clock, .follow, #stamp8", { xPercent: -50 });
  gsap.set(".stk, #q5, #a5, #ex4a, #ex4b, #plate4, #cnt3, #eggcnt", { scale: 0 });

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
    ["#s0", 0, T(3.5)],
    ["#s1", T(3.5), T(9.8)],
    ["#s2", T(9.8), T(14.45)],
    ["#s3", T(14.45), T(20.9)],
    ["#s4", T(20.9), T(27.3)],
    ["#s5", T(27.3), T(33.3)],
    ["#s6", T(33.3), T(38.6)],
    ["#s7", T(38.6), T(43.3)],
    ["#s8", T(43.3), T(48.2)],
    ["#s9", T(48.2), T(52.1)],
    ["#s10", T(52.1), T(56.65)],
    ["#s11", T(56.65), T(60.2)],
    ["#s12", T(60.2), END + 0.01],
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

  // arm poses (rotation in degrees, + = clockwise on screen)
  const arms = (ben, t, l, r, d = 0.2) => {
    tl.to(`${ben} .armL`, { rotation: l, duration: d, ease: "back.out(2)" }, t);
    tl.to(`${ben} .armR`, { rotation: r, duration: d, ease: "back.out(2)" }, t);
  };
  $$(".ben").forEach((b) => {
    gsap.set(b.querySelector(".armL"), { svgOrigin: "98 252" });
    gsap.set(b.querySelector(".armR"), { svgOrigin: "202 252" });
  });
  const flex = (ben, t) => arms(ben, t, 130, -130);

  // ===== S0 intro: role roulette =====
  // Like the reference videos: a new name every 2 frames (~0.067 s), 15-18
  // names in ~1.1 s, then land on the role. Wild TikTok names on purpose —
  // nobody can read them all, people pause and comment ("Ben ist heute X!").
  // Names only: no costume of the person, no joke about them.
  const ROLES = [
    "Tung Tung Sahur.",
    "Bonnie Blue.",
    "Charlie Kirk.",
    "Labubu.",
    "Knossi.",
    "Skibidi Toilet.",
    "Elon Musk.",
    "Chill Guy.",
    "Sigma.",
    "Dieter Bohlen.",
    "6-7.",
    "Ballerina Cappuccina.",
    "MrBeast.",
    "Montana Black.",
    "Aura-Farmer.",
    "Ronaldo.",
    "NPC.",
    "Alpha-Mann.",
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
  const FINAL = "Gym Bro.";
  const roles = $("#roles");
  const fs = (txt) => Math.min(124, Math.floor(1750 / txt.length));
  ROLES.concat([FINAL]).forEach((r, i) =>
    roles.insertAdjacentHTML(
      "beforeend",
      `<div class="abs role" id="role${i}" style="left:0;right:0;top:0;opacity:0;font-size:${fs(r)}px;white-space:nowrap">${r}</div>`,
    ),
  );
  const ACC = ["chef", "glasses", "cap", "head"];
  const LAND = T(1.49);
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
  // land on Gym Bro
  tl.set(".role", { opacity: 0 }, LAND);
  tl.set(FI, { opacity: 1 }, LAND);
  tl.fromTo(
    FI,
    { scale: 1.4 },
    { scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: false },
    LAND,
  );
  ACC.forEach((a) => tl.set(`#ben0 .acc-${a}`, { opacity: 0 }, LAND));
  ["tank", "guns", "band"].forEach((a) => tl.set(`#ben0 .acc-${a}`, { opacity: 1 }, LAND));
  tl.set("#ben0 .acc-hood", { opacity: 0 }, LAND);
  tl.set("#ben0", { "--suit": "#23263a", "--sleeve": "#f7cda6", "--pants": "#8a90a0" }, LAND);
  tl.set("#ben0 .legs rect", { scaleX: 0.45, transformOrigin: "50% 50%" }, LAND);
  gsap.set("#ben0 .armL", { svgOrigin: "98 252" });
  gsap.set("#ben0 .armR", { svgOrigin: "202 252" });
  tl.set("#ben0 .armL", { rotation: 130 }, LAND);
  tl.set("#ben0 .armR", { rotation: -130 }, LAND);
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

  // ===== S1 05:00 raw eggs =====
  const s1 = T(3.5);
  face("#ben1", s1, "open", "smile");
  stk("#s1-k1", T(4.5));
  pop("#eggcnt", T(4.5));
  const ea = T(4.6),
    eb = T(6.9);
  gsap.set("#fill1", { scaleY: 0.02 });
  $$(".fegg").forEach((f, i) => {
    const t = ea + ((eb - ea) * i) / 12;
    const [cx, cy] = EGG[i];
    const dx = 845 - (40 + cx),
      dy = 920 - (1150 + cy);
    tl.set(`#eggs1 .egg:nth-child(${i + 1})`, { opacity: 0 }, t);
    tl.set(f, { opacity: 1 }, t);
    tl.fromTo(
      f,
      { x: 0 },
      { x: dx, rotation: 200, duration: 0.3, ease: "none", immediateRender: false },
      t,
    );
    tl.fromTo(
      f,
      { y: 0 },
      { y: dy - 160, duration: 0.15, ease: "power2.out", immediateRender: false },
      t,
    );
    tl.to(f, { y: dy, duration: 0.15, ease: "power2.in" }, t + 0.15);
    tl.set(f, { opacity: 0 }, t + 0.3);
    tl.to("#fill1", { scaleY: (i + 1) / 12, duration: 0.12 }, t + 0.3);
    tl.set("#eggcnt", { textContent: `${i + 1}/12` }, t + 0.3);
  });
  face("#ben1", T(5.6), "wide", "open");
  // drink it
  tl.to("#glass1", { x: -285, y: 40, rotation: -35, duration: 0.3, ease: "power2.out" }, T(7.2));
  face("#ben1", T(7.4), "closed", "open");
  tl.to("#fill1", { scaleY: 0, duration: 0.7, ease: "none" }, T(7.5));
  tl.to("#glass1", { x: 0, y: 0, rotation: 0, duration: 0.3, ease: "power2.in" }, T(8.2));
  face("#ben1", T(8.2), "wide", "flat");
  stk("#s1-k2", T(8.2), "#s1-k1");
  hide("#eggcnt", T(8.2));
  pop("#prot1", T(9.04));
  face("#ben1", T(9.04), "smug", "grin");
  flex("#ben1", T(9.04));

  // ===== S2 05:30 tank top, -10 °C =====
  const s2 = T(9.8),
    e2 = T(14.45);
  face("#ben2", s2, "smug", "smile");
  $$(".flake").forEach((f) =>
    tl.fromTo(
      f,
      { y: 0, x: 0 },
      { y: 2000, x: -60 + rnd() * 120, duration: e2 - s2, ease: "none" },
      s2,
    ),
  );
  stk("#s2-k1", T(10.86));
  flex("#ben2", T(10.86));
  punch("#s2 .cam", T(10.86), 1.05);
  gsap.set("#merc2", { scaleY: 0.75 });
  const ta = T(12.93),
    tb = T(13.7);
  ["+20 °C", "+10 °C", "0 °C", "−5 °C", "−10 °C"].forEach((v, i) => {
    tl.set(
      "#temp2",
      { textContent: v, color: i > 2 ? "#2f80ed" : "#23263a" },
      ta + ((tb - ta) * i) / 4,
    );
  });
  tl.to("#merc2", { scaleY: 0.12, background: "#2f80ed", duration: tb - ta, ease: "none" }, ta);
  tl.to("#ben2", { "--skin": "#b9d3ee", duration: 0.4 }, T(13.6));
  face("#ben2", T(13.6), "wide", "flat");
  shake("#ben2", T(13.6), 12, 7);
  arms("#ben2", T(13.6), 0, 0, 0.15);
  stk("#s2-k2", T(13.95), "#s2-k1");
  face("#ben2", T(14.0), "smug", "grin");

  // ===== S3 06:00 mirror selfie =====
  const s3 = T(14.45);
  ["#ben3", "#benm3"].forEach((b) => {
    gsap.set(`${b} .armL`, { rotation: 159 });
    face(b, s3, "open", "smile");
  });
  pop("#cnt3", T(16.24));
  const fa = T(16.24),
    fb = T(18.45);
  for (let n = 1; n <= 40; n++) {
    const t = fa + ((fb - fa) * (n - 1)) / 40;
    tl.set("#flash3", { opacity: 0.6 }, t);
    tl.set("#flash3", { opacity: 0 }, t + 0.03);
    tl.set("#cnt3", { textContent: `Fotos: ${n}` }, t);
  }
  for (let k = 0; k < 4; k++) {
    const t = fa + k * 0.55;
    ["#ben3", "#benm3"].forEach((b) => {
      face(b, t, k % 2 ? "smug" : "closed", "pout");
      tl.to(`${b} .armR`, { rotation: k % 2 ? 0 : -130, duration: 0.15 }, t);
    });
  }
  stk("#s3-k1", T(17.54));
  stk("#s3-k2", T(18.6), "#s3-k1");
  face("#ben3", T(18.6), "smug", "grin");

  // ===== S4 06:30 bench press =====
  const s4 = T(20.9);
  gsap.set(["#ben4 .armL", "#ben4 .armR"], { rotation: -90 });
  face("#ben4", s4, "open", "smile");
  face("#g4a", s4, "open", "smile");
  face("#g4b", s4, "open", "smile");
  for (let k = 0; k < 6; k++)
    tl.to("#bar4", { y: k % 2 ? 0 : 18, duration: 0.25, ease: "sine.inOut" }, T(21.2) + k * 0.3);
  tl.set("#grunt4", { opacity: 1 }, T(22.37));
  tl.fromTo(
    "#grunt4",
    { scale: 0 },
    { scale: 1, duration: 0.25, ease: "back.out(3)", immediateRender: false },
    T(22.37),
  );
  shake("#s4 .cam", T(22.37), 10, 16);
  face("#ben4", T(22.37), "closed", "open");
  stk("#s4-k1", T(22.6));
  pop("#ex4a", T(24.44));
  pop("#ex4b", T(24.5));
  face("#g4a", T(24.44), "wide", "open");
  face("#g4b", T(24.44), "wide", "open");
  tl.to("#grunt4", { opacity: 0, duration: 0.2 }, T(25.2));
  pop("#plate4", T(25.36), { rot: 6 });
  punch("#s4 .cam", T(25.36), 1.1);
  stk("#s4-k2", T(25.9), "#s4-k1");
  face("#ben4", T(25.9), "smug", "grin");

  // ===== S5 07:00 what time is it? =====
  const s5 = T(27.3);
  face("#ask5", s5, "open", "smile");
  face("#ben5", s5, "smug", "smile");
  tl.fromTo(
    "#midcta",
    { opacity: 1, scale: 0, rotation: -8 },
    { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.4)" },
    T(27.45),
  );
  tl.to("#midcta", { scale: 0, duration: 0.2, ease: "power2.in" }, T(29.95));
  pop("#q5", T(28.56));
  stk("#s5-k1", T(28.6));
  hide("#q5", T(31.2));
  pop("#a5", T(31.398), { rot: -3 });
  flex("#ben5", T(31.398));
  face("#ben5", T(31.398), "wide", "grin");
  shake("#s5 .cam", T(31.5), 6, 10);
  face("#ask5", T(31.8), "wide", "flat");
  stk("#s5-k2", T(32.2), "#s5-k1");

  // ===== S6 07:30 leg day =====
  const s6 = T(33.3);
  face("#ben6", s6, "open", "smile");
  tl.to(
    "#cam6",
    { scale: 1.7, transformOrigin: "540px 1950px", duration: 0.35, ease: "power2.out" },
    T(33.9),
  );
  tl.to("#cam6", { scale: 1, duration: 0.35, ease: "power2.inOut" }, T(34.9));
  face("#ben6", T(35.3), "smug", "smile");
  arms("#ben6", T(36.03), 40, -40);
  tl.set("#mrg6", { opacity: 1 }, T(36.03));
  stk("#s6-k1", T(36.03));
  ["2024", "2025", "2026"].forEach((y, i) => {
    const t = T(37.13) + i * 0.3;
    tl.to("#year6", { scaleY: 0, duration: 0.07 }, t);
    tl.set("#year6", { textContent: y }, t + 0.07);
    tl.to("#year6", { scaleY: 1, duration: 0.07 }, t + 0.07);
  });
  stk("#s6-k2", T(37.13), "#s6-k1");

  // ===== S7 15:00 grandma carries =====
  const s7 = T(38.6);
  face("#oma7", s7, "closed", "smile");
  face("#ben7", s7, "smug", "smile");
  gsap.set("#bags7", { opacity: 0 });
  tl.set("#bags7", { opacity: 1 }, T(39.85));
  tl.fromTo(
    "#bags7",
    { y: -120 },
    { y: 0, duration: 0.3, ease: "bounce.out", immediateRender: false },
    T(39.85),
  );
  tl.set("#crate7", { opacity: 1 }, T(40.29));
  tl.fromTo(
    "#crate7",
    { y: -900 },
    { y: 0, duration: 0.35, ease: "power2.in", immediateRender: false },
    T(40.29),
  );
  stk("#s7-k1", T(40.4));
  tl.fromTo(
    "#shaker7",
    { scale: 1 },
    { scale: 1.35, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" },
    T(41.65),
  );
  face("#ben7", T(41.65), "closed", "grin");
  arms("#ben7", T(41.65), 130, 0);
  stk("#s7-k2", T(42.25), "#s7-k1");

  // ===== S8 19:00 cheat day =====
  const s8 = T(43.3);
  face("#ben8", s8, "open", "smile");
  stk("#s8-k1", T(44.18));
  tl.set("#pz8a", { opacity: 1 }, T(45.57));
  tl.fromTo(
    "#pz8a",
    { y: -600 },
    { y: 0, duration: 0.3, ease: "bounce.out", immediateRender: false },
    T(45.57),
  );
  tl.set("#pz8b", { opacity: 1 }, T(45.93));
  tl.fromTo(
    "#pz8b",
    { y: -600 },
    { y: 0, duration: 0.3, ease: "bounce.out", immediateRender: false },
    T(45.93),
  );
  for (let k = 0; k < 8; k++) face("#ben8", T(46.1) + k * 0.15, "closed", k % 2 ? "flat" : "open");
  [0, 1, 2, 3].forEach((d, i) => {
    const t = T(46.74) + i * 0.17;
    tl.set("#pzd" + d, { opacity: 1 }, t);
    tl.fromTo(
      "#pzd" + d,
      { scale: 0 },
      { scale: 1, duration: 0.2, ease: "back.out(3)", immediateRender: false },
      t,
    );
  });
  stk("#s8-k2", T(47.0), "#s8-k1");
  tl.fromTo(
    "#stamp8",
    { scale: 2.6, opacity: 0, rotation: -8 },
    { scale: 1, opacity: 1, rotation: -8, duration: 0.18, ease: "power4.in" },
    T(47.35),
  );
  shake("#s8 .cam", T(47.35) + 0.18, 6, 14);
  face("#ben8", T(47.6), "smug", "grin");

  // ===== S9 03:00 protein break =====
  const s9 = T(48.2);
  gsap.set("#ben9", { y: 260 });
  face("#ben9", s9, "closed", "flat");
  tl.set("#ring9", { opacity: 1 }, T(49.53));
  for (let k = 0; k < 10; k++)
    tl.to("#alarm9", { rotation: k % 2 ? -12 : 12, duration: 0.05 }, T(49.53) + k * 0.06);
  tl.to("#alarm9", { rotation: 0, duration: 0.05 }, T(49.53) + 0.6);
  stk("#s9-k1", T(49.6));
  tl.to("#ben9", { y: 0, duration: 0.3, ease: "back.out(2)" }, T(50.06));
  face("#ben9", T(50.06), "wide", "open");
  tl.set("#ring9", { opacity: 0 }, T(50.4));
  tl.set("#shake9", { opacity: 1 }, T(50.95));
  tl.fromTo(
    "#shake9",
    { x: 0, y: 0 },
    { x: -150, y: -230, rotation: -40, duration: 0.3, ease: "power2.out", immediateRender: false },
    T(50.95),
  );
  face("#ben9", T(51.1), "closed", "open");
  stk("#s9-k2", T(50.95), "#s9-k1");

  // ===== S10 verdict =====
  const s10 = T(52.1);
  face("#ben10", s10, "smug", "smile");
  tl.fromTo("#v1", { x: -1100 }, { x: 0, duration: 0.4, ease: "back.out(1.6)" }, T(52.2));
  flex("#ben10", T(53.49));
  tl.fromTo("#v2", { x: 1100 }, { x: 0, duration: 0.4, ease: "back.out(1.6)" }, T(54.38));
  tl.fromTo(
    "#ben10 .legs rect",
    { scaleX: 0.45 },
    { scaleX: 0.2, duration: 0.3, ease: "power2.out", immediateRender: false },
    T(54.9),
  );
  face("#ben10", T(54.38), "wide", "flat");
  face("#ben10", T(55.09), "closed", "grin");
  tl.to("#ben10", { y: -20, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, T(55.09));

  // ===== S11 teaser =====
  const s11 = T(56.65),
    nx = T(58.877);
  face("#ben11t", s11, "wide", "open");
  tl.fromTo(
    "#reel2",
    { x: reelX(2) },
    { x: reelX(20), duration: nx - s11, ease: "power3.out" },
    s11,
  );
  tl.fromTo(
    "#mystery",
    { scale: 0, rotation: -15 },
    { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.4)" },
    nx,
  );
  tl.to(
    "#mystery",
    { scale: 1.06, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" },
    nx + 0.4,
  );

  // ===== S12 follow =====
  const s12 = T(60.2);
  tl.fromTo(
    "#s12 .follow",
    { scale: 0.6, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" },
    s12,
  );
  tl.fromTo(
    "#hand",
    { x: 300, y: 500 },
    { x: -136, y: -240, duration: 0.5, ease: "power3.out" },
    s12 + 0.3,
  );
  tl.to("#hand", { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1 }, s12 + 0.85);
  tl.fromTo(
    "#check",
    { opacity: 1, scale: 0 },
    { scale: 1, duration: 0.3, ease: "back.out(3)" },
    s12 + 0.95,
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
      s12 + 1.0 + i * 0.08,
    ),
  );
  tl.to("#hand", { x: 300, y: 600, duration: 0.4, ease: "power2.in" }, s12 + 1.6);

  tl.set({}, {}, END);
  window.__benTimeline = tl;
})();
