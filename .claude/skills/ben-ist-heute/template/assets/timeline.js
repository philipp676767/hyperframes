// "Ben ist heute Donald Trump." — master timeline.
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
  $$(".ben").forEach((el) => {
    const trump = el.classList.contains("trump");
    if (el.id === "rep6") el.innerHTML = benSVG({ hair: "bob", acc: ["x"] });
    else el.innerHTML = benSVG({ hair: trump ? "trump" : "base", acc: trump ? ["suit"] : [] });
  });
  // Ben in S0 starts as the plain base outfit, the roulette dresses him
  $("#ben0").innerHTML = benSVG({ hair: "base", acc: [] });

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

  // tan bottles
  $$(".tan").forEach((b) => {
    b.innerHTML = `<svg viewBox="0 0 170 330" width="100%" height="100%"><rect x="60" y="0" width="50" height="40" rx="8" fill="#23263a"/><rect x="74" y="-14" width="22" height="20" fill="#555"/><rect x="20" y="36" width="130" height="290" rx="34" fill="#ff8c1a" stroke="#23263a" stroke-width="8"/><rect x="30" y="120" width="110" height="110" rx="12" fill="#fff"/><text x="85" y="166" text-anchor="middle" font-family="Baloo" font-weight="800" font-size="30" fill="#23263a">SELBST</text><text x="85" y="200" text-anchor="middle" font-family="Baloo" font-weight="800" font-size="26" fill="#ff8c1a">BRÄUNER</text></svg>`;
  });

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
    return strip;
  };
  buildReel("#reel", "tie", 22);
  buildReel("#reel2", "mic", 20);
  const reelX = (k) => 486 - 130 * k;

  // icon rain (intro) and other particles
  const rain = $("#rain");
  const RAINK = ["tie", "burger", "golf", "crown", "tie", "star"];
  for (let i = 0; i < 28; i++) {
    rain.insertAdjacentHTML(
      "beforeend",
      `<div class="abs drop" style="left:${Math.round(rnd() * 980)}px;top:-160px">${iconSVG(RAINK[i % RAINK.length], 70 + Math.round(rnd() * 60))}</div>`,
    );
  }
  const mist = $("#mist");
  for (let i = 0; i < 70; i++) {
    const s = 18 + Math.round(rnd() * 46);
    mist.insertAdjacentHTML(
      "beforeend",
      `<div class="abs puff" style="width:${s}px;height:${s}px;border-radius:50%;background:rgba(255,${120 + Math.round(rnd() * 60)},30,.55);left:0;top:0;opacity:0"></div>`,
    );
  }
  const leaves = $("#leaves");
  for (let i = 0; i < 22; i++) {
    leaves.insertAdjacentHTML(
      "beforeend",
      `<div class="abs leaf" style="left:-80px;top:${300 + Math.round(rnd() * 1200)}px;width:44px;height:24px;border-radius:0 30px;background:${rnd() > 0.5 ? "#7cb342" : "#c0a030"}"></div>`,
    );
  }
  const wind = $("#wind");
  for (let i = 0; i < 14; i++) {
    wind.insertAdjacentHTML(
      "beforeend",
      `<div class="abs gust" style="left:-400px;top:${260 + Math.round(rnd() * 1300)}px;width:${220 + Math.round(rnd() * 220)}px;height:10px;border-radius:5px;background:rgba(255,255,255,.55)"></div>`,
    );
  }
  const coins = $("#coins");
  for (let i = 0; i < 8; i++)
    coins.insertAdjacentHTML(
      "beforeend",
      `<div class="abs coin" style="left:780px;top:1380px;width:60px;height:60px;border-radius:50%;background:#ffd23f;border:6px solid #c99a1d;opacity:0"></div>`,
    );
  const stars = $("#stars");
  for (let i = 0; i < 5; i++)
    stars.insertAdjacentHTML(
      "beforeend",
      `<svg class="star" viewBox="0 0 100 100" width="140" height="140"><path d="M50,6 L62,36 L95,38 L70,59 L78,92 L50,74 L22,92 L30,59 L5,38 L38,36Z" fill="#ffd23f" stroke="#c99a1d" stroke-width="5"/></svg>`,
    );
  const pile = $("#pile");
  for (let i = 0; i < 12; i++)
    pile.insertAdjacentHTML(
      "beforeend",
      `<div class="abs sheet" style="left:${Math.round(rnd() * 16)}px;top:${-20 * (i + 1)}px;width:260px;height:20px;background:#fff;border:3px solid #ccd;border-radius:3px;opacity:0"></div>`,
    );
  const hearts = $("#hearts");
  for (let i = 0; i < 18; i++)
    hearts.insertAdjacentHTML(
      "beforeend",
      `<div class="abs heart" style="left:${60 + Math.round(rnd() * 940)}px;top:1900px;font-size:${50 + Math.round(rnd() * 60)}px;color:#ff3b5c;opacity:.8">♥</div>`,
    );

  // post text as single letters
  const POST = "ICH BIN DER BESTE!!!";
  $("#post").innerHTML = POST.split(" ")
    .map(
      (w) =>
        `<span style="display:inline-block;white-space:nowrap">${w
          .split("")
          .map((c) => `<span class="pc" style="opacity:0">${c}</span>`)
          .join("")}</span>`,
    )
    .join(" ");

  // ---------- captions ----------
  const CAPS = [
    [2.64, 4.0, "Sechs Uhr."],
    [4.12, 5.6, "Ben postet schon:"],
    [5.97, 7.3, "*Ich bin der Beste!*"],
    [8.29, 9.2, "Alle sagen das."],
    [9.36, 12.05, "Dann Selbstbräuner."],
    [12.16, 14.0, "*Sehr viel* Selbstbräuner."],
    [14.18, 16.7, "Draußen tobt ein Orkan."],
    [16.77, 17.95, "Die Frisur?"],
    [18.02, 20.45, "*Bewegt sich keinen Millimeter.*"],
    [20.56, 21.5, "Frühstück."],
    [21.66, 24.0, "Das Brötchen kommt aus Deutschland."],
    [24.28, 27.05, "Zoll: *zweihundert Prozent.*"],
    [27.11, 29.0, "Bezahlt hat's: *Ben.*"],
    [29.2, 31.9, "Danach: Arbeit."],
    [31.97, 33.4, "Also Golf."],
    [33.5, 35.0, "Der Ball geht daneben."],
    [35.1, 36.8, "Ben kickt ihn rein."],
    [36.86, 38.0, "*Ein Schlag.*"],
    [38.06, 40.2, "Pressekonferenz."],
    [40.24, 43.6, "Ein Reporter fragt: Wie spät ist es?"],
    [43.66, 46.1, "Ben sagt: *Fake News.*"],
    [46.26, 48.75, "Ben will Grönland kaufen."],
    [48.86, 50.85, "Dänemark sagt: Nein."],
    [50.94, 53.95, "Ben sagt: *Dann halt Sylt.*"],
    [54.08, 57.1, "Abendessen: Burger mit Pommes."],
    [57.2, 59.35, "*Fünf Sterne,* sagt Ben."],
    [59.42, 62.7, "Nachts unterschreibt er noch vierzig Dekrete."],
    [62.72, 65.1, "Mit dem *dicksten Stift der Welt.*"],
    [65.16, 66.95, "Bescheiden ist Ben nicht."],
    [67.08, 70.3, "Aber das ist bestimmt *Fake News.*"],
    [70.42, 73.6, "Nächstes Mal ist Ben: *Haftbefehl!*"],
    [73.66, 77.5, "Folg Ben für die nächste Folge."],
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
  gsap.set(".stk, #phone, #likeNote", { scale: 0 });
  gsap.set("#strike", { scaleX: 0 });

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
    ["#s0", 0, T(2.55)],
    ["#s1", T(2.55), T(9.3)],
    ["#s2", T(9.3), T(14.1)],
    ["#s3", T(14.1), T(20.5)],
    ["#s4", T(20.5), T(29.15)],
    ["#s5", T(29.15), T(38.0)],
    ["#s6", T(38.0), T(46.2)],
    ["#s7", T(46.2), T(54.0)],
    ["#s8", T(54.0), T(59.38)],
    ["#s9", T(59.38), T(65.12)],
    ["#s10", T(65.12), T(70.38)],
    ["#s11", T(70.38), T(73.62)],
    ["#s12", T(73.62), END + 0.01],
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

  // ===== S0 intro: role roulette =====
  const ROLES = [
    ["Bäcker.", "#f5f5f5", ["chef"], ["#ffb36b", "#ffe0a8"]],
    ["Influencer.", "#ff6fae", ["glasses"], ["#ff7eb3", "#ffd0e4"]],
    ["Fußballprofi.", "#2f80ed", [], ["#56ccf2", "#c9f0ff"]],
    ["Pilot.", "#2b3a67", ["cap"], ["#6a8dff", "#d0dcff"]],
    ["Rapper.", "#2a2a2a", ["cap", "glasses"], ["#7e57c2", "#c5b3e6"]],
    ["Lehrer.", "#8d6e63", [], ["#7cb342", "#dcedc8"]],
    ["Gamer.", "#43a047", ["head"], ["#26a69a", "#b2dfdb"]],
  ];
  const roles = $("#roles");
  ROLES.concat([["Donald Trump."]]).forEach((r, i) =>
    roles.insertAdjacentHTML(
      "beforeend",
      `<div class="abs role" id="role${i}" style="left:0;right:0;top:0;opacity:0">${r[0]}</div>`,
    ),
  );
  const ACC = ["chef", "glasses", "cap", "head"];
  const LAND = T(1.03);
  const rt = [0, 0.12, 0.24, 0.37, 0.5, 0.64, 0.8].map((f) => +(f * LAND).toFixed(3));
  tl.fromTo("#reel", { x: reelX(2) }, { x: reelX(22), duration: LAND, ease: "power3.out" }, 0);
  ROLES.forEach((r, i) => {
    const t = rt[i];
    tl.set(".role", { opacity: 0 }, t);
    tl.set("#role" + i, { opacity: 1 }, t);
    tl.set("#ben0", { "--suit": r[1], "--cap": r[1] === "#2b3a67" ? "#2b3a67" : "#e63946" }, t);
    ACC.forEach((a) => tl.set(`#ben0 .acc-${a}`, { opacity: r[2].includes(a) ? 1 : 0 }, t));
    tl.set("#s0-sky", { background: `linear-gradient(${r[3][0]},${r[3][1]})` }, t);
    tl.fromTo("#ben0", { scale: 0.94 }, { scale: 1, duration: 0.08 }, t);
  });
  // land on Trump
  tl.set(".role", { opacity: 0 }, LAND);
  tl.set("#role7", { opacity: 1 }, LAND);
  tl.fromTo(
    "#role7",
    { scale: 1.4 },
    { scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: false },
    LAND,
  );
  ACC.forEach((a) => tl.set(`#ben0 .acc-${a}`, { opacity: 0 }, LAND));
  tl.set("#ben0 .acc-suit", { opacity: 1 }, LAND);
  tl.set("#ben0 .acc-hood", { opacity: 0 }, LAND);
  tl.set("#ben0 .h-base", { opacity: 0 }, LAND);
  tl.set("#ben0 .h-trump", { opacity: 1 }, LAND);
  tl.set("#ben0", { "--suit": "#1f2a48", "--pants": "#1a2340" }, LAND);
  tl.set("#s0-sky2", { opacity: 1 }, LAND);
  tl.set("#flash0", { opacity: 0.85 }, LAND);
  tl.to("#flash0", { opacity: 0, duration: 0.35 }, LAND + 0.01);
  tl.fromTo(
    "#ben0",
    { scale: 1.25, y: -30 },
    { scale: 1, y: 0, duration: 0.45, ease: "back.out(3)" },
    LAND,
  );
  face("#ben0", LAND, "smug", "pout");
  tl.fromTo(".reel-ring", { scale: 1.4 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, LAND);
  $$(".drop").forEach((d, i) => {
    tl.fromTo(
      d,
      { y: 0, rotation: -40 + rnd() * 80 },
      { y: 2150, rotation: -200 + rnd() * 400, duration: 1.0 + rnd() * 0.5, ease: "power1.in" },
      LAND + i * 0.025,
    );
  });

  // ===== S1 06:00 =====
  const s1 = T(2.55);
  face("#ben1", s1, "closed", "flat");
  tl.fromTo("#zzz", { y: 0, opacity: 1 }, { y: -80, duration: 1.2, ease: "sine.inOut" }, s1);
  tl.to("#s1-sun", { top: 40, duration: 5.5, ease: "none" }, s1);
  stk("#s1-k1", T(2.7));
  shake("#s1 .clock", T(2.7), 8, 10);
  face("#ben1", T(4.12), "wide", "open");
  tl.set("#zzz", { opacity: 0 }, T(4.12));
  tl.fromTo(
    "#phone",
    { scale: 0.4, y: 500, rotation: -10 },
    { scale: 1, y: 0, rotation: -3, duration: 0.45, ease: "back.out(1.8)", immediateRender: false },
    T(4.15),
  );
  const pcs = $$("#post .pc");
  const pa = T(5.97),
    pb = T(7.0);
  pcs.forEach((p, i) => tl.set(p, { opacity: 1 }, pa + ((pb - pa) * i) / pcs.length));
  face("#ben1", T(5.97), "closed", "grin");
  tl.set("#likes", { textContent: "♥ 1 Like" }, T(8.29));
  tl.fromTo(
    "#likes",
    { scale: 1.6 },
    { scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false },
    T(8.29),
  );
  pop("#likeNote", T(8.35));
  stk("#s1-k2", T(8.29), "#s1-k1");
  face("#ben1", T(8.29), "smug", "smile");

  // ===== S2 07:00 tan =====
  const s2 = T(9.3);
  face("#ben2", s2, "open", "smile");
  pop("#tan1", T(9.4));
  pop("#tan2", T(9.55));
  const spray = (t, n0, n1, fromXs, to) => {
    const puffs = $$(".puff").slice(n0, n1);
    puffs.forEach((p, i) => {
      const fx = fromXs[i % fromXs.length];
      tl.fromTo(
        p,
        { x: fx[0], y: fx[1], opacity: 0.9, scale: 0.4 },
        {
          x: to[0] - 60 + rnd() * 200,
          y: to[1] - 80 + rnd() * 260,
          scale: 1.8,
          opacity: 0,
          duration: 0.7 + rnd() * 0.3,
          ease: "power2.out",
        },
        t + rnd() * 0.25,
      );
    });
  };
  spray(
    T(10.43),
    0,
    30,
    [
      [230, 900],
      [850, 860],
    ],
    [470, 1150],
  );
  tl.to("#ben2", { "--skin": "#f3a35a", duration: 0.6 }, T(10.6));
  tl.to("#scaleMark", { left: "55%", duration: 0.6, ease: "power2.out" }, T(10.6));
  stk("#s2-k1", T(10.43));
  face("#ben2", T(10.43), "closed", "smile");
  pop("#tan3", T(12.16));
  pop("#tan4", T(12.25));
  spray(
    T(12.3),
    30,
    70,
    [
      [230, 900],
      [850, 860],
      [200, 560],
      [900, 520],
    ],
    [470, 1150],
  );
  tl.to("#ben2", { "--skin": "#ef7d16", duration: 0.5 }, T(12.4));
  tl.to("#scaleMark", { left: "112%", duration: 0.5, ease: "back.out(2)" }, T(12.4));
  stk("#s2-k2", T(12.16), "#s2-k1");
  face("#ben2", T(12.4), "wide", "pout");
  punch("#s2 .cam", T(12.4), 1.09);

  // ===== S3 08:00 storm =====
  const s3 = T(14.1),
    e3 = T(20.5);
  face("#ben3", s3, "smug", "flat");
  tl.fromTo("#rainL", { x: 0, y: 0 }, { x: -260, y: 980, duration: e3 - s3, ease: "none" }, s3);
  gsap.set("#ben3 .tie", { svgOrigin: "150 244" });
  tl.set("#ben3 .tie", { rotation: -70 }, s3);
  for (let t = s3, i = 0; t < e3; t += 0.18, i++) {
    tl.to("#ben3 .tie", { rotation: i % 2 ? -64 : -86, duration: 0.18, ease: "sine.inOut" }, t);
    tl.to("#tree3", { rotation: i % 2 ? 12 : 20, duration: 0.18, ease: "sine.inOut" }, t);
  }
  $$(".gust").forEach((g, i) =>
    tl.fromTo(
      g,
      { x: 0 },
      { x: 1800, duration: 0.6, ease: "none", repeat: 8, repeatDelay: 0.05 * (i % 5) },
      s3 + i * 0.12,
    ),
  );
  $$(".leaf").forEach((l, i) =>
    tl.fromTo(
      l,
      { x: 0, y: 0, rotation: 0 },
      { x: 1300, y: -200 + rnd() * 300, rotation: 720, duration: 1.1 + rnd() * 0.6, ease: "none" },
      s3 + i * 0.22,
    ),
  );
  tl.fromTo(
    "#umb",
    { x: 0, y: 0, rotation: 0 },
    { x: 1500, y: -300, rotation: 540, duration: 1.3, ease: "none" },
    s3 + 0.2,
  );
  tl.fromTo(
    "#sign",
    { x: 0, y: 0, rotation: 0 },
    { x: 1600, y: 200, rotation: -380, duration: 1.4, ease: "none" },
    s3 + 1.5,
  );
  stk("#s3-k1", T(14.18));
  shake("#s3 .cam", T(15.8), 6, 10);
  tl.set("#cam3", { transformOrigin: "620px 1227px" }, T(16.7));
  tl.to("#cam3", { scale: 1.8, duration: 0.45, ease: "power3.inOut" }, T(16.77));
  face("#ben3", T(16.77), "smug", "pout");
  gsap.set("#ruler", { left: 560, top: 960 });
  tl.fromTo(
    "#ruler",
    { opacity: 1, scale: 0 },
    { scale: 1, duration: 0.3, ease: "back.out(3)" },
    T(18.3),
  );
  stk("#s3-k2", T(18.02), "#s3-k1");

  // ===== S4 09:00 tariff =====
  const s4 = T(20.5);
  face("#ben4", s4, "open", "smile");
  pop("#tag", T(20.6), { rot: -4 });
  pop("#roll", T(20.7));
  tl.fromTo(
    "#flagpick",
    { y: -300, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.35, ease: "back.out(2)" },
    T(22.37),
  );
  stk("#s4-k1", T(23.0));
  tl.fromTo(
    "#zoll",
    { scale: 2.6, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.18, ease: "power4.in" },
    T(24.95),
  );
  shake("#s4 .cam", T(24.95) + 0.18, 6, 16);
  tl.to("#price1", { opacity: 0.25, duration: 0.1 }, T(25.12));
  tl.fromTo(
    "#price2",
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 0.25, ease: "back.out(3)" },
    T(25.4),
  );
  tl.to("#price1", { opacity: 0, duration: 0.1 }, T(25.4));
  face("#ben4", T(25.12), "wide", "open");
  $$(".coin").forEach((c, i) => {
    tl.set(c, { opacity: 1 }, T(27.11) + i * 0.06);
    tl.fromTo(
      c,
      { x: 0, y: 0 },
      {
        x: -480 + i * 20,
        y: -820 + (i % 3) * 30,
        opacity: 0,
        duration: 0.6,
        ease: "power1.out",
        immediateRender: false,
      },
      T(27.11) + i * 0.06,
    );
  });
  tl.set("#receipt", { opacity: 1 }, T(27.4));
  tl.fromTo(
    "#receipt",
    { y: 300, scale: 0.6 },
    { y: 0, scale: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false },
    T(27.4),
  );
  stk("#s4-k2", T(28.26), "#s4-k1");
  face("#ben4", T(28.26), "wide", "pout");
  punch("#s4 .cam", T(28.26), 1.08);

  // ===== S5 11:00 golf =====
  const s5 = T(29.15);
  face("#ben5", s5, "smug", "smile");
  tl.to("#gflag", { scaleX: 0.85, duration: 0.5, yoyo: true, repeat: 13, ease: "sine.inOut" }, s5);
  stk("#s5-k1", T(29.25));
  tl.to("#strike", { scaleX: 1, duration: 0.25, ease: "power2.out" }, T(31.97));
  // GOLF sticker replaces "Arbeit"
  $("#s5").insertAdjacentHTML("beforeend", '<div class="stk y" id="s5-k3">Golf</div>');
  gsap.set("#s5-k3", { xPercent: -50, left: 540, scale: 0 });
  stk("#s5-k3", T(32.46), "#s5-k1");
  // mid-video follow card
  tl.fromTo(
    "#midcta",
    { opacity: 1, scale: 0, rotation: -8 },
    { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.4)" },
    T(31.0),
  );
  tl.to("#midcta", { scale: 0, duration: 0.2, ease: "power2.in" }, T(33.3));
  // swing + miss
  tl.to("#club", { rotation: 45, duration: 0.12, ease: "power3.in" }, T(33.5));
  tl.to("#club", { rotation: -10, duration: 0.3, ease: "power2.out" }, T(33.5) + 0.12);
  tl.to("#gball", { x: 290, duration: 0.55, ease: "power2.out" }, T(33.6));
  tl.to("#gball", { x: 360, y: -90, duration: 0.35, ease: "power2.out" }, T(33.6) + 0.55);
  face("#ben5", T(34.5), "wide", "open");
  // walk + kick
  tl.to("#ben5", { x: 420, duration: 0.5, ease: "power2.inOut" }, T(35.1));
  tl.to("#club", { x: 420, opacity: 0, duration: 0.3 }, T(35.1));
  tl.to("#ben5", { y: -26, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, T(35.1));
  tl.fromTo(
    "#ben5",
    { rotation: 0 },
    {
      rotation: -10,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: "power2.out",
      transformOrigin: "50% 100%",
    },
    T(35.9),
  );
  tl.to("#gball", { x: 312, y: -40, duration: 0.25, ease: "power2.in" }, T(36.0));
  tl.to("#gball", { y: -20, scale: 0.4, opacity: 0, duration: 0.15 }, T(36.0) + 0.25);
  face("#ben5", T(36.3), "closed", "grin");
  pop("#score", T(36.86));
  stk("#s5-k2", T(37.0), "#s5-k3");

  // ===== S6 13:00 press =====
  const s6 = T(38.0);
  face("#ben6", s6, "open", "smile");
  face("#rep6", s6, "open", "flat");
  stk("#s6-k1", T(38.1));
  [0.15, 0.55, 0.8, 1.3].forEach((d) => {
    tl.set("#flash6", { opacity: 0.75 }, s6 + d);
    tl.to("#flash6", { opacity: 0, duration: 0.18 }, s6 + d + 0.01);
  });
  face("#rep6", T(40.24), "open", "open");
  tl.fromTo(
    "#q6",
    { scale: 0, transformOrigin: "60px 120%" },
    { scale: 1, duration: 0.3, ease: "back.out(3)" },
    T(41.6),
  );
  face("#rep6", T(43.4), "open", "flat");
  face("#ben6", T(43.66), "smug", "open");
  gsap.set("#ben6 .armR", { svgOrigin: "202 252" });
  tl.to("#ben6 .armR", { rotation: -120, duration: 0.2, ease: "back.out(2)" }, T(44.8));
  tl.fromTo(
    "#fake",
    { scale: 2.8, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.18, ease: "power4.in" },
    T(45.05),
  );
  shake("#cam6", T(45.05) + 0.18, 8, 22);
  face("#ben6", T(45.05), "smug", "pout");
  face("#rep6", T(45.2), "wide", "open");

  // ===== S7 15:00 Greenland -> Sylt =====
  const s7 = T(46.2);
  face("#ben7", s7, "smug", "smile");
  stk("#s7-k1", T(46.3));
  tl.fromTo("#cart", { x: 400 }, { x: 0, duration: 0.5, ease: "power2.out" }, T(46.4));
  pop("#gtag", T(47.3), { rot: 6 });
  tl.fromTo("#dk", { y: 500 }, { y: 0, duration: 0.4, ease: "back.out(2)" }, T(48.86));
  tl.fromTo(
    "#nein",
    { scale: 0, transformOrigin: "40px 130%" },
    { scale: 1, duration: 0.3, ease: "back.out(3)" },
    T(50.0),
  );
  tl.fromTo(
    "#xx",
    { opacity: 1, scale: 0 },
    { scale: 1, duration: 0.25, ease: "back.out(3)" },
    T(50.1),
  );
  face("#ben7", T(50.2), "wide", "flat");
  tl.to(["#gron", "#xx", "#gtag"], { x: -1100, duration: 0.45, ease: "power3.in" }, T(50.94));
  tl.to("#dk", { y: 600, duration: 0.3, ease: "power2.in" }, T(50.94));
  tl.fromTo("#sylt", { opacity: 1, x: 900 }, { x: 0, duration: 0.5, ease: "power3.out" }, T(51.4));
  face("#ben7", T(52.2), "smug", "grin");
  stk("#s7-k2", T(52.2), "#s7-k1");
  tl.fromTo(
    "#syltflag",
    { opacity: 1, scale: 0, transformOrigin: "0% 100%" },
    { scale: 1, duration: 0.3, ease: "back.out(3)" },
    T(53.0),
  );
  tl.fromTo(
    "#gekauft",
    { scale: 2.6, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.18, ease: "power4.in" },
    T(53.08),
  );
  shake("#s7 .cam", T(53.08) + 0.18, 6, 14);

  // ===== S8 19:00 dinner =====
  const s8 = T(54.0);
  face("#ben8", s8, "closed", "smile");
  stk("#s8-k1", T(54.1));
  tl.to("#cloche", { y: -420, x: 120, rotation: 20, duration: 0.5, ease: "power2.out" }, T(55.74));
  tl.fromTo("#food", { scale: 0.8 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, T(55.9));
  face("#ben8", T(55.9), "wide", "grin");
  $$(".star").forEach((s, i) =>
    tl.fromTo(
      s,
      { scale: 0, rotation: -90 },
      { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)" },
      T(57.2) + i * 0.12,
    ),
  );
  tl.fromTo("#lautben", { opacity: 0 }, { opacity: 1, duration: 0.2 }, T(58.6));

  // ===== S9 23:00 decrees =====
  const s9 = T(59.38);
  face("#ben9", s9, "smug", "smile");
  gsap.set("#pen", { top: 200 });
  tl.fromTo(
    "#counter",
    { opacity: 1, scale: 0 },
    { scale: 1, duration: 0.3, ease: "back.out(3)" },
    T(60.45),
  );
  const ca = T(61.0),
    cb = T(62.64);
  for (let n = 1; n <= 40; n++)
    tl.set("#cnt", { textContent: String(n) }, ca + ((cb - ca) * n) / 40);
  $$(".sheet").forEach((s, i) =>
    tl.fromTo(
      s,
      { opacity: 0, y: -60 },
      { opacity: 1, y: 0, duration: 0.12 },
      ca + ((cb - ca) * i) / 12,
    ),
  );
  tl.fromTo(
    "#pen",
    { x: 700, y: -1200 },
    { x: -340, y: -60, duration: 0.4, ease: "power3.out" },
    T(62.72),
  );
  stk("#s9-k1", T(62.72));
  punch("#cam9", T(62.85), 1.08);
  const sig = $("#sig");
  const L = 2000;
  gsap.set(sig, { strokeDasharray: L, strokeDashoffset: L });
  const sa = T(62.72) + 0.4,
    sb = T(64.9);
  tl.to(sig, { strokeDashoffset: 0, duration: sb - sa, ease: "none" }, sa);
  const zig = [-340, -300, -270, -230, -200, -160, -130, -90, -60, -20, 40];
  zig.forEach((x, i) =>
    tl.to(
      "#pen",
      { x, y: i % 2 ? -140 : -20, duration: (sb - sa) / zig.length, ease: "none" },
      sa + ((sb - sa) * i) / zig.length,
    ),
  );
  face("#ben9", T(63.2), "closed", "grin");

  // ===== S10 verdict =====
  const s10 = T(65.12);
  face("#ben10", s10, "smug", "flat");
  tl.fromTo("#v1", { x: -1100 }, { x: 0, duration: 0.4, ease: "back.out(1.6)" }, T(65.2));
  tl.fromTo("#v2", { x: 1100 }, { x: 0, duration: 0.4, ease: "back.out(1.6)" }, T(67.5));
  face("#ben10", T(67.1), "closed", "grin");
  gsap.set("#ben10 .armL", { svgOrigin: "98 252" });
  gsap.set("#ben10 .armR", { svgOrigin: "202 252" });
  tl.to("#ben10 .armL", { rotation: 55, duration: 0.25, ease: "back.out(2)" }, T(67.1));
  tl.to("#ben10 .armR", { rotation: -55, duration: 0.25, ease: "back.out(2)" }, T(67.1));
  tl.to("#ben10", { y: -20, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, T(67.1));

  // ===== S11 teaser =====
  const s11 = T(70.38);
  face("#ben11", s11, "wide", "open");
  tl.fromTo(
    "#reel2",
    { x: reelX(2) },
    { x: reelX(20), duration: T(72.05) - s11, ease: "power3.out" },
    s11,
  );
  tl.fromTo(
    "#mystery",
    { scale: 0, rotation: -15 },
    { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.4)" },
    T(72.05),
  );
  tl.to(
    "#mystery",
    { scale: 1.06, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" },
    T(72.05) + 0.4,
  );

  // ===== S12 follow =====
  const s12 = T(73.62);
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
