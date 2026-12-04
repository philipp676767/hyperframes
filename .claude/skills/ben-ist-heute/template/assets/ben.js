// Ben — the series' cartoon character as one SVG with switchable parts.
// Parts are toggled by opacity from the timeline (face(), outfit()):
//   eyes  .e-open .e-closed .e-wide .e-smug
//   mouth .m-smile .m-open .m-grin .m-pout .m-flat
//   hair  .h-base .h-trump .h-bob .h-bald
//   acc   .acc-chef .acc-cap .acc-glasses .acc-suit .acc-head .acc-pods
//         .acc-tank .acc-guns .acc-band (gym: set --sleeve to the skin colour)
// Colours come from CSS variables on the wrapper: --skin --suit --hair --pants
window.benSVG = function (o = {}) {
  const hair = o.hair || "base";
  const show = (k, v) => (k === v ? 1 : 0);
  const eyes = o.eyes || "open";
  const mouth = o.mouth || "smile";
  const acc = o.acc || [];
  const a = (k) => (acc.includes(k) ? 1 : 0);
  return `
<svg viewBox="0 0 300 440" width="100%" height="100%" overflow="visible">
  <ellipse cx="150" cy="430" rx="92" ry="12" fill="rgba(0,0,0,.14)"/>
  <g class="legs">
    <rect x="116" y="356" width="26" height="58" rx="8" fill="var(--pants,#1f2a44)"/>
    <rect x="158" y="356" width="26" height="58" rx="8" fill="var(--pants,#1f2a44)"/>
    <ellipse cx="127" cy="416" rx="26" ry="14" fill="#1b1b22"/>
    <ellipse cx="173" cy="416" rx="26" ry="14" fill="#1b1b22"/>
  </g>
  <g class="armL" style="transform-origin:98px 252px">
    <rect x="66" y="244" width="34" height="104" rx="17" fill="var(--sleeve, var(--suit))"/>
    <circle cx="83" cy="352" r="19" fill="var(--skin)"/>
    <g class="acc-guns" opacity="${a("guns")}"><circle cx="84" cy="258" r="26" fill="var(--skin)" stroke="#c98a62" stroke-width="5"/><ellipse cx="70" cy="300" rx="30" ry="36" fill="var(--skin)" stroke="#c98a62" stroke-width="5"/><path d="M58,300 Q70,282 84,296" stroke="#c98a62" stroke-width="4" fill="none"/></g>
  </g>
  <g class="armR" style="transform-origin:202px 252px">
    <rect x="200" y="244" width="34" height="104" rx="17" fill="var(--sleeve, var(--suit))"/>
    <circle cx="217" cy="352" r="19" fill="var(--skin)"/>
    <g class="acc-guns" opacity="${a("guns")}"><circle cx="216" cy="258" r="26" fill="var(--skin)" stroke="#c98a62" stroke-width="5"/><ellipse cx="230" cy="300" rx="30" ry="36" fill="var(--skin)" stroke="#c98a62" stroke-width="5"/><path d="M242,300 Q230,282 216,296" stroke="#c98a62" stroke-width="4" fill="none"/></g>
  </g>
  <path d="M86,268 Q86,240 114,236 L186,236 Q214,240 214,268 L220,372 Q220,384 208,384 L92,384 Q80,384 80,372 Z" fill="var(--suit)"/>
  <g class="acc-suit" opacity="${a("suit")}">
    <path d="M124,236 L150,306 L176,236 Z" fill="#fff"/>
    <path d="M114,238 L150,318 L132,250 Z" fill="rgba(0,0,0,.18)"/>
    <path d="M186,238 L150,318 L168,250 Z" fill="rgba(0,0,0,.18)"/>
    <g class="tie" style="transform-origin:150px 244px">
      <path d="M142,240 L158,240 L155,254 L145,254 Z" fill="#b51d2e"/>
      <path d="M145,254 L155,254 L161,350 L150,366 L139,350 Z" fill="#dd2c3e"/>
    </g>
    <circle cx="186" cy="270" r="6" fill="#ffd23f"/>
  </g>
  <g class="acc-hood" opacity="${a("suit") ? 0 : 1}">
    <path d="M124,236 Q150,262 176,236" stroke="rgba(0,0,0,.18)" stroke-width="6" fill="none"/>
    <line x1="138" y1="250" x2="136" y2="290" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <line x1="162" y1="250" x2="164" y2="290" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  </g>
  <circle cx="40" cy="150" r="20" fill="var(--skin)"/>
  <circle cx="260" cy="150" r="20" fill="var(--skin)"/>
  <circle class="head" cx="150" cy="140" r="112" fill="var(--skin)"/>
  <ellipse cx="86" cy="180" rx="19" ry="11" fill="#ff7a7a" opacity=".42"/>
  <ellipse cx="214" cy="180" rx="19" ry="11" fill="#ff7a7a" opacity=".42"/>
  <g class="brows">
    <path d="M92,112 Q110,102 128,110" stroke="#3a2417" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M172,110 Q190,102 208,112" stroke="#3a2417" stroke-width="7" fill="none" stroke-linecap="round"/>
  </g>
  <g class="e-open" opacity="${show("open", eyes)}">
    <circle cx="110" cy="148" r="14" fill="#2a1d17"/><circle cx="190" cy="148" r="14" fill="#2a1d17"/>
    <circle cx="115" cy="142" r="5" fill="#fff"/><circle cx="195" cy="142" r="5" fill="#fff"/>
  </g>
  <g class="e-closed" opacity="${show("closed", eyes)}">
    <path d="M94,152 Q110,138 126,152" stroke="#2a1d17" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M174,152 Q190,138 206,152" stroke="#2a1d17" stroke-width="7" fill="none" stroke-linecap="round"/>
  </g>
  <g class="e-wide" opacity="${show("wide", eyes)}">
    <circle cx="110" cy="146" r="24" fill="#fff" stroke="#2a1d17" stroke-width="5"/>
    <circle cx="190" cy="146" r="24" fill="#fff" stroke="#2a1d17" stroke-width="5"/>
    <circle cx="110" cy="148" r="9" fill="#2a1d17"/><circle cx="190" cy="148" r="9" fill="#2a1d17"/>
  </g>
  <g class="e-smug" opacity="${show("smug", eyes)}">
    <path d="M96,148 L126,148" stroke="#2a1d17" stroke-width="7" stroke-linecap="round"/>
    <path d="M100,149 Q111,162 122,149 Z" fill="#2a1d17"/>
    <path d="M174,148 L204,148" stroke="#2a1d17" stroke-width="7" stroke-linecap="round"/>
    <path d="M178,149 Q189,162 200,149 Z" fill="#2a1d17"/>
  </g>
  <path class="m-smile" opacity="${show("smile", mouth)}" d="M126,194 Q150,214 174,194" stroke="#5a2020" stroke-width="7" fill="none" stroke-linecap="round"/>
  <g class="m-open" opacity="${show("open", mouth)}">
    <ellipse cx="150" cy="204" rx="18" ry="20" fill="#5a1f22"/>
    <ellipse cx="150" cy="214" rx="11" ry="7" fill="#ff7b86"/>
  </g>
  <g class="m-grin" opacity="${show("grin", mouth)}">
    <path d="M118,190 Q150,232 182,190 Z" fill="#5a1f22"/>
    <path d="M122,192 L178,192 L174,202 L126,202 Z" fill="#fff"/>
  </g>
  <g class="m-pout" opacity="${show("pout", mouth)}">
    <ellipse cx="150" cy="202" rx="13" ry="10" fill="#5a1f22"/>
    <ellipse cx="150" cy="202" rx="13" ry="10" fill="none" stroke="#c46a5a" stroke-width="5"/>
  </g>
  <path class="m-flat" opacity="${show("flat", mouth)}" d="M130,200 L170,200" stroke="#5a2020" stroke-width="7" stroke-linecap="round"/>
  <g class="h-base" opacity="${show("base", hair)}">
    <path d="M38,142 Q30,32 150,24 Q270,32 262,142 Q252,96 212,82 Q186,104 150,90 Q118,108 88,84 Q50,98 38,142 Z" fill="var(--hair,#6b4428)"/>
  </g>
  <g class="h-trump" opacity="${show("trump", hair)}">
    <path d="M30,156 Q14,46 136,20 Q258,6 278,96 Q290,140 270,168 Q262,118 226,102 L90,104 Q56,114 48,162 Z" fill="#f2c043"/>
    <path d="M44,118 Q120,30 282,98 Q210,66 132,80 Q80,90 44,118 Z" fill="#f8d468"/>
    <path d="M70,96 Q150,52 250,82" stroke="#d9a22a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M60,116 Q150,70 268,104" stroke="#d9a22a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
  </g>
  <g class="h-bob" opacity="${show("bob", hair)}">
    <path d="M30,180 Q20,30 150,26 Q280,30 270,180 L250,180 Q248,100 200,88 Q150,110 96,88 Q52,100 50,180 Z" fill="var(--hair,#3b2a22)"/>
  </g>
  <g class="h-bald" opacity="${show("bald", hair)}">
    <path d="M36,150 Q40,100 70,90 L80,130 Q60,130 50,160 Z" fill="var(--hair,#ddd)"/>
    <path d="M264,150 Q260,100 230,90 L220,130 Q240,130 250,160 Z" fill="var(--hair,#ddd)"/>
  </g>
  <g class="acc-chef" opacity="${a("chef")}">
    <path d="M70,70 Q50,10 100,8 Q120,-30 160,-6 Q210,-30 228,16 Q262,30 232,74 Z" fill="#fff" stroke="#d7dbe3" stroke-width="5"/>
    <rect x="72" y="58" width="158" height="30" rx="8" fill="#fff" stroke="#d7dbe3" stroke-width="5"/>
  </g>
  <g class="acc-cap" opacity="${a("cap")}">
    <path d="M40,104 Q48,10 150,12 Q252,10 262,104 Z" fill="var(--cap,#e63946)"/>
    <path d="M150,96 L300,92 Q300,116 262,116 L150,112 Z" fill="var(--cap,#e63946)" opacity=".85"/>
  </g>
  <g class="acc-glasses" opacity="${a("glasses")}">
    <rect x="80" y="128" width="64" height="40" rx="14" fill="#111"/>
    <rect x="156" y="128" width="64" height="40" rx="14" fill="#111"/>
    <rect x="140" y="138" width="20" height="8" fill="#111"/>
    <path d="M90,136 L108,136" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>
  </g>
  <g class="acc-tank" opacity="${a("tank")}">
    <path d="M114,236 L136,236 Q150,268 164,236 L186,236 L186,250 Q150,300 114,250 Z" fill="var(--skin)"/>
    <path d="M88,262 Q92,240 114,236 L118,262 Z M212,262 Q208,240 186,236 L182,262 Z" fill="var(--skin)"/>
  </g>
  <g class="acc-tank" opacity="${a("tank")}"><path d="M108,290 Q128,312 150,296 Q172,312 192,290" stroke="rgba(255,255,255,.35)" stroke-width="5" fill="none"/></g>
  <g class="acc-band" opacity="${a("band")}">
    <path d="M40,104 Q150,70 260,104 L262,128 Q150,94 38,128 Z" fill="#ef3b4f"/>
    <path d="M42,112 Q150,80 258,112" stroke="#fff" stroke-width="5" fill="none"/>
  </g>
  <g class="acc-pods" opacity="${a("pods")}">
    <rect x="30" y="146" width="14" height="34" rx="7" fill="#fff" stroke="#c9ced8" stroke-width="3"/>
    <rect x="256" y="146" width="14" height="34" rx="7" fill="#fff" stroke="#c9ced8" stroke-width="3"/>
  </g>
  <g class="acc-head" opacity="${a("head")}">
    <path d="M44,150 Q40,30 150,30 Q260,30 256,150" stroke="#222" stroke-width="12" fill="none"/>
    <rect x="22" y="128" width="36" height="58" rx="14" fill="#222"/><rect x="242" y="128" width="36" height="58" rx="14" fill="#222"/>
  </g>
</svg>`;
};

// rental e-scooter, side view (viewBox 0 0 520 420): deck top y=360,
// handlebar ~ (380..450, 196). Parts: .sc-deck .sc-stem .sc-disp .sc-bell
window.scooterSVG = function (o = {}) {
  const c = o.color || "#2ec27e";
  return `
<svg viewBox="0 0 520 420" width="100%" height="100%" overflow="visible">
  <ellipse cx="270" cy="414" rx="230" ry="10" fill="rgba(0,0,0,.14)"/>
  <g class="sc-stem">
    <path d="M444,378 L404,206" stroke="#2b2f3f" stroke-width="22" stroke-linecap="round"/>
    <path d="M436,346 L408,224" stroke="${c}" stroke-width="12" stroke-linecap="round"/>
    <rect x="364" y="186" width="96" height="22" rx="11" fill="#2b2f3f"/>
    <rect x="352" y="184" width="30" height="26" rx="10" fill="#1b1b22"/>
    <rect class="sc-disp" x="392" y="214" width="34" height="22" rx="5" fill="#9ff7c8" stroke="#2b2f3f" stroke-width="4"/>
    <circle class="sc-bell" cx="446" cy="180" r="12" fill="#ffd23f" stroke="#2b2f3f" stroke-width="4"/>
  </g>
  <g class="sc-deck">
    <path d="M70,362 L430,362 Q446,362 446,378 L446,384 L70,384 Q54,384 54,372 Q54,362 70,362Z" fill="${c}" stroke="#2b2f3f" stroke-width="6"/>
    <rect x="120" y="366" width="140" height="10" rx="5" fill="rgba(0,0,0,.25)"/>
    <path d="M60,372 L30,348" stroke="#2b2f3f" stroke-width="12" stroke-linecap="round"/>
  </g>
  <circle cx="86" cy="388" r="28" fill="#1b1b22"/><circle cx="86" cy="388" r="11" fill="#9aa1b2"/>
  <circle cx="448" cy="388" r="28" fill="#1b1b22"/><circle cx="448" cy="388" r="11" fill="#9aa1b2"/>
</svg>`;
};

// small flat icons for the topic reel (viewBox 0 0 100 100)
window.ICONS = {
  tie: [
    "#e63946",
    '<path d="M44,20 L56,20 L59,31 L53,35 L61,72 L50,84 L39,72 L47,35 L41,31Z" fill="#fff"/>',
  ],
  burger: [
    "#f4a261",
    '<path d="M24,46 Q26,22 50,22 Q74,22 76,46Z" fill="#fff"/><rect x="22" y="52" width="56" height="9" rx="4" fill="#fff"/><path d="M24,66 L76,66 Q76,78 64,78 L36,78 Q24,78 24,66Z" fill="#fff"/>',
  ],
  golf: [
    "#2a9d8f",
    '<line x1="38" y1="20" x2="38" y2="80" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M40,22 L72,32 L40,44Z" fill="#fff"/><ellipse cx="50" cy="80" rx="22" ry="5" fill="#fff" opacity=".7"/>',
  ],
  bread: [
    "#c98a4b",
    '<ellipse cx="50" cy="54" rx="30" ry="20" fill="#fff"/><path d="M38,44 L44,62 M50,40 L56,62 M62,44 L66,58" stroke="#c98a4b" stroke-width="4" stroke-linecap="round"/>',
  ],
  mic: [
    "#6c63ff",
    '<rect x="40" y="18" width="20" height="38" rx="10" fill="#fff"/><path d="M30,48 Q30,68 50,68 Q70,68 70,48" stroke="#fff" stroke-width="5" fill="none"/><line x1="50" y1="68" x2="50" y2="82" stroke="#fff" stroke-width="5"/>',
  ],
  ball: [
    "#3a86ff",
    '<circle cx="50" cy="50" r="28" fill="#fff"/><path d="M50,36 L62,45 L58,60 L42,60 L38,45Z" fill="#3a86ff"/>',
  ],
  plane: [
    "#00b4d8",
    '<path d="M50,16 Q56,16 56,30 L56,42 L82,56 L82,62 L56,56 L56,72 L64,80 L64,84 L50,80 L36,84 L36,80 L44,72 L44,56 L18,62 L18,56 L44,42 L44,30 Q44,16 50,16Z" fill="#fff"/>',
  ],
  crown: ["#ffb703", '<path d="M20,70 L24,32 L38,50 L50,26 L62,50 L76,32 L80,70Z" fill="#fff"/>'],
  star: [
    "#ef476f",
    '<path d="M50,16 L59,40 L84,40 L64,55 L72,80 L50,65 L28,80 L36,55 L16,40 L41,40Z" fill="#fff"/>',
  ],
  phone: [
    "#118ab2",
    '<rect x="34" y="16" width="32" height="68" rx="8" fill="#fff"/><rect x="39" y="24" width="22" height="46" rx="3" fill="#118ab2"/>',
  ],
  glasses: [
    "#222",
    '<rect x="18" y="40" width="28" height="20" rx="8" fill="#fff"/><rect x="54" y="40" width="28" height="20" rx="8" fill="#fff"/><rect x="44" y="45" width="12" height="5" fill="#fff"/>',
  ],
  book: [
    "#8d6e63",
    '<path d="M18,30 Q34,24 50,32 Q66,24 82,30 L82,74 Q66,68 50,76 Q34,68 18,74Z" fill="#fff"/><line x1="50" y1="32" x2="50" y2="76" stroke="#8d6e63" stroke-width="4"/>',
  ],
  cap: [
    "#e76f51",
    '<path d="M22,58 Q24,26 50,26 Q76,26 78,58Z" fill="#fff"/><path d="M50,56 L88,56 Q88,66 74,66 L50,64Z" fill="#fff"/>',
  ],
  wave: [
    "#264653",
    '<path d="M16,56 Q28,40 40,56 T64,56 T88,56" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>',
  ],
};
Object.assign(window.ICONS, {
  scooter: [
    "#2ec27e",
    '<path d="M64,26 L72,66" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M56,24 L74,24" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M24,66 L74,66" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="28" cy="72" r="8" fill="#fff"/><circle cx="74" cy="72" r="8" fill="#fff"/>',
  ],
  dumbbell: [
    "#e63946",
    '<rect x="18" y="34" width="12" height="32" rx="4" fill="#fff"/><rect x="70" y="34" width="12" height="32" rx="4" fill="#fff"/><rect x="30" y="40" width="8" height="20" rx="3" fill="#fff"/><rect x="62" y="40" width="8" height="20" rx="3" fill="#fff"/><rect x="38" y="46" width="24" height="8" fill="#fff"/>',
  ],
  bolt: ["#ffb703", '<path d="M56,14 L28,56 L48,56 L42,86 L72,42 L52,42Z" fill="#fff"/>'],
  helmet: [
    "#3a86ff",
    '<path d="M18,64 Q18,24 52,24 Q84,24 84,60 L84,66 L18,66Z" fill="#fff"/><path d="M40,32 L40,52 M56,28 L56,52" stroke="#3a86ff" stroke-width="5" stroke-linecap="round"/>',
  ],
  egg: ["#f4a261", '<ellipse cx="50" cy="54" rx="22" ry="28" fill="#fff"/>'],
  pizza: [
    "#e76f51",
    '<path d="M50,16 L84,78 Q50,90 16,78Z" fill="#fff"/><circle cx="48" cy="50" r="6" fill="#e76f51"/><circle cx="58" cy="68" r="6" fill="#e76f51"/><circle cx="38" cy="70" r="6" fill="#e76f51"/>',
  ],
  vape: [
    "#6c63ff",
    '<rect x="40" y="30" width="20" height="52" rx="6" fill="#fff"/><rect x="45" y="18" width="10" height="14" rx="3" fill="#fff"/><circle cx="66" cy="22" r="8" fill="#fff" opacity=".7"/><circle cx="78" cy="14" r="6" fill="#fff" opacity=".5"/>',
  ],
  shaker: [
    "#2ec27e",
    '<path d="M34,30 L66,30 L62,84 L38,84Z" fill="#fff"/><rect x="36" y="18" width="28" height="12" rx="4" fill="#fff"/>',
  ],
});
window.iconSVG = function (k, size = 100) {
  const [bg, g] = window.ICONS[k];
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><circle cx="50" cy="50" r="48" fill="${bg}"/>${g}</svg>`;
};
