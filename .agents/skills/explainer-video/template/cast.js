// Ready-made characters, props and actions. Use them from scenes.js; you should not need to edit this.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const DEFS = `<defs><radialGradient id="gold"><stop offset="0.3" stop-color="#ffd166" stop-opacity="0.75"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>`;
const stars = (n, w) => Array.from({ length: n }, (_, i) =>
  `<circle class="star s${i % 3}" cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * 760).toFixed(0)}" r="${(1.5 + rnd() * 3).toFixed(1)}" fill="#fff" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`).join("");
const ground = () => `<path d="M0 820 Q330 640 700 790 T1350 760 T1920 820 V1080 H0Z" fill="#2b2170"/><path d="M0 935 Q500 900 960 945 T1920 935 V1080 H0Z" fill="#120d3a"/>`;
const eye = (x, y, r) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><g class="pupil"><circle cx="${x}" cy="${y}" r="${r * 0.48}" fill="#17124a"/><circle cx="${x + r * 0.16}" cy="${y - r * 0.18}" r="${r * 0.15}" fill="#fff"/></g></g>`;
const wide = (text, size) => Math.round(text.length * size * 0.64 + size * 1.4);
// Every prop: outer <g> places it, inner <g id> is what moves. hidden: true means "appear later with s.pop".
const place = (id, x, y, inner, hidden) => `<g transform="translate(${x} ${y})"><g id="${id}"${hidden ? ' class="hidden"' : ""}>${inner}</g></g>`;
const pill = (text, size, fill, ink) => `<rect x="${-wide(text, size) / 2}" y="${-size}" width="${wide(text, size)}" height="${size * 2}" rx="${size * 0.6}" fill="${fill}"/><text y="${size * 0.36}" text-anchor="middle" font-size="${size}" fill="${ink}">${text}</text>`;

const P = {
  title: (title = "", kicker = "") => `<text x="110" y="128" font-size="34" letter-spacing="8" fill="#ffd166">${kicker.toUpperCase()}</text><text x="104" y="218" font-size="84" fill="#fff">${title}</text>`,
  // Speech bubble or big label (yellow).
  bubble: (id, x, y, text, o = {}) => place(id, x, y, pill(text, 52, o.color || "#ffd166", "#17124a"), o.hidden),
  // Small white data card: a name, a number, a packet.
  card: (id, x, y, text, o = {}) => place(id, x, y, pill(text, 46, o.color || "#fff", "#17124a"), o.hidden),
  // Round leafy node with a label: a category, a server, a choice. About 340 wide.
  node: (id, x, y, label, o = {}) => place(id, x, y, `<circle class="halo" r="250" fill="url(#gold)" opacity="0"/>${[[0, 0, 1], [-0.75, 0.2, 0.62], [0.75, 0.18, 0.66], [-0.35, -0.55, 0.6], [0.42, -0.5, 0.58]].map(([a, b, s]) => `<circle class="leaf" cx="${a * 130}" cy="${b * 130}" r="${s * 130}" fill="#2f7f8f"/>`).join("")}<text y="24" text-anchor="middle" font-size="68" fill="#fff">${label}</text>`, o.hidden),
  // A line from one point to another that lights up with s.draw("#id", time). Put it BEFORE the things it joins.
  link: (id, x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#5a3b8c" stroke-width="44" stroke-linecap="round" fill="none"/><path id="${id}" class="hidden" d="M${x1} ${y1} L${x2} ${y2}" stroke="#ffd166" stroke-width="18" stroke-linecap="round" fill="none"/>`,
  // Owl with glasses: a helper, an expert, a lookup. Stands on the ground at y 720. About 400 wide.
  owl: (id, x, y = 720, o = {}) => place(id, x, y, `<ellipse rx="170" ry="210" fill="#8b5cf6"/><ellipse cy="55" rx="112" ry="135" fill="#c4a7ff"/><path d="M-158 -135 L-145 -270 L-62 -194 Z M158 -135 L145 -270 L62 -194 Z" fill="#7c3aed"/><ellipse cy="-118" rx="160" ry="115" fill="#8b5cf6"/>${eye(-65, -126, 56)}${eye(65, -126, 56)}<circle cx="-65" cy="-126" r="68" fill="none" stroke="#ffd166" stroke-width="12"/><circle cx="65" cy="-126" r="68" fill="none" stroke="#ffd166" stroke-width="12"/><path d="M-26 -74 L26 -74 L0 -32Z" fill="#ff9f43"/><path class="wingL" d="M-148 -45 C-256 10 -243 135 -153 158 C-121 90 -121 18 -148 -45Z" fill="#6d28d9"/><path class="wingR" d="M148 -45 C256 10 243 135 153 158 C121 90 121 18 148 -45Z" fill="#6d28d9"/>`, o.hidden),
  // Tree trunk with a face: a wise guardian, a root, a gatekeeper. Stands on the ground at y 700. About 350 wide.
  guide: (id, x, y = 700, o = {}) => place(id, x, y, `<path d="M-155 260 C-85 160 -110 0 -90 -110 C-50 -145 50 -145 92 -110 C110 0 90 160 160 260Z" fill="#7b4fa8"/>${eye(-52, 0, 34)}${eye(53, 0, 34)}<path d="M-92 -50 Q-52 -72 -15 -50 M15 -50 Q52 -72 92 -50" fill="none" stroke="#e9d8ff" stroke-width="18" stroke-linecap="round"/><path d="M-58 68 Q0 115 58 68" fill="none" stroke="#2a1454" stroke-width="16" stroke-linecap="round"/>`, o.hidden),
  // Cabinet with a drawer: storage, cache, records. Open it with s.open("#id", time). y 720 puts it on a desk.
  cabinet: (id, x, y = 720, o = {}) => place(id, x, y, `<rect x="-165" y="-160" width="330" height="232" rx="18" fill="#2fb5a6"/><rect x="-137" y="-130" width="274" height="72" rx="10" fill="#1d8a80"/><g class="drawer"><rect x="-155" y="-42" width="310" height="92" rx="12" fill="#41d1c0"/><rect x="-137" y="-64" width="274" height="34" fill="#0d4f52"/><rect x="-45" y="-5" width="90" height="18" rx="9" fill="#17124a"/></g>`, o.hidden),
  desk: () => `<rect x="300" y="790" width="1320" height="54" rx="18" fill="#c9703d"/><rect x="340" y="842" width="1240" height="240" fill="#9c4f2f"/>`,
  // Server box with a friendly face. Stands on the ground at y 760.
  server: (id, x, y = 760, o = {}) => place(id, x, y, `<rect x="-120" y="-270" width="240" height="450" rx="30" fill="#41d1c0"/>${eye(-45, -175, 30)}${eye(45, -175, 30)}<path d="M-35 -115 Q0 -85 35 -115" fill="none" stroke="#17124a" stroke-width="10" stroke-linecap="round"/>${[0, 1, 2].map((i) => `<rect x="-85" y="${-40 + i * 60}" width="170" height="30" rx="15" fill="#1d8a80"/>`).join("")}`, o.hidden),
  // The messenger. Added by the engine; a scene only sets `hero: x`.
  hero: () => `<g id="hero"><g id="squash">
    <g id="legL"><path d="M-32 -92 L-40 -14" stroke="#1d8a80" stroke-width="24" stroke-linecap="round"/><ellipse cx="-30" cy="-6" rx="34" ry="17" fill="#ff9f43"/></g>
    <g id="legR"><path d="M32 -92 L40 -14" stroke="#1d8a80" stroke-width="24" stroke-linecap="round"/><ellipse cx="50" cy="-6" rx="34" ry="17" fill="#ff9f43"/></g>
    <g id="armL"><path d="M-78 -175 Q-125 -150 -128 -105" fill="none" stroke="#1d8a80" stroke-width="24" stroke-linecap="round"/></g>
    <circle cy="-180" r="104" fill="#2fb5a6"/><circle cx="-24" cy="-208" r="62" fill="#5ce0cf" opacity="0.45"/>
    <path d="M-84 -250 Q-20 -332 72 -270 L122 -252 Q124 -232 96 -236 L-78 -236Z" fill="#ff7a66"/>
    ${eye(-22, -190, 30)}${eye(44, -190, 30)}
    <path id="smile" d="M-12 -138 Q18 -108 52 -138" fill="none" stroke="#17124a" stroke-width="10" stroke-linecap="round"/>
    <ellipse id="gasp" class="hidden" cx="18" cy="-128" rx="18" ry="24" fill="#17124a"/>
    <g id="armR"><path d="M80 -175 Q132 -165 138 -215" fill="none" stroke="#1d8a80" stroke-width="24" stroke-linecap="round"/></g>
  </g></g>`,
};

function walk(tl, from, to, at, dur) {
  const steps = Math.max(2, Math.round(dur / 0.16)), each = dur / steps;
  tl.fromTo("#hero", { x: from, y: 955 }, { x: to, y: 955, duration: dur, ease: "power1.inOut", immediateRender: false }, at);
  for (let i = 0; i < steps; i++) {
    const a = i % 2 ? 26 : -26;
    tl.to("#legL", { rotation: a, svgOrigin: "-32 -92", duration: each }, at + i * each);
    tl.to("#legR", { rotation: -a, svgOrigin: "32 -92", duration: each }, at + i * each);
    tl.to("#armL", { rotation: -a * 0.8, svgOrigin: "-78 -175", duration: each }, at + i * each);
    tl.to("#squash", { y: -18, duration: each / 2, yoyo: true, repeat: 1 }, at + i * each);
  }
  tl.to(["#legL", "#legR", "#armL"], { rotation: 0, duration: 0.15 }, at + dur);
}

// What a scene can do. Times are seconds; get them from s.at("spoken word").
function actions(tl, name, info) {
  const centre = { transformOrigin: "50% 50%" };
  return {
    start: info.start,
    end: info.start + info.length,
    at(word) {
      const hit = info.words.find((w) => w[0].toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(word.toLowerCase().replace(/[^a-z0-9]/g, "")));
      if (!hit) throw new Error(`scene "${name}": the narration has no word starting "${word}"`);
      return hit[1];
    },
    popHero(t) { tl.fromTo("#hero", { opacity: 0 }, { opacity: 1, duration: 0.3 }, t); },
    pop(sel, t) { tl.fromTo(sel, { opacity: 0, scale: 0.3, ...centre }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)" }, t); },
    hide(sel, t) { tl.to(sel, { opacity: 0, duration: 0.25 }, t); },
    dim(sel, t) { tl.to(sel, { opacity: 0.3, duration: 0.4 }, t); },
    move(sel, dx, dy, t, dur = 0.6) { tl.to(sel, { x: dx, y: dy, duration: dur, ease: "power2.inOut" }, t); },
    jump(sel, t) { tl.to(sel, { y: "-=45", duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, t); },
    open(sel, t) { tl.to(`${sel} .drawer`, { y: 42, duration: 0.4, ease: "back.out(2)" }, t); },
    shrug(sel, t) {
      tl.to(`${sel} .wingL`, { rotation: 48, transformOrigin: "100% 0%", duration: 0.35, ease: "back.out(2)" }, t);
      tl.to(`${sel} .wingR`, { rotation: -48, transformOrigin: "0% 0%", duration: 0.4, ease: "back.out(2)" }, t + 0.08);
    },
    // Highlight a node: it glows and turns bright.
    light(sel, t) {
      const inside = (part) => sel.split(",").map((one) => `${one.trim()} ${part}`).join(", ");
      tl.to(inside(".halo"), { opacity: 1, duration: 0.3 }, t);
      tl.to(inside(".leaf"), { fill: "#2fd0b8", duration: 0.25 }, t);
      tl.to(inside("text"), { fill: "#17124a", duration: 0.25 }, t);
    },
    draw(sel, t, dur = 0.5) {
      const path = document.querySelector(sel), len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      tl.set(path, { opacity: 1 }, t);
      tl.to(path, { strokeDashoffset: 0, duration: dur, ease: "power2.in" }, t);
    },
    surprise(t) {
      tl.set("#smile", { opacity: 0 }, t); tl.set("#gasp", { opacity: 1 }, t);
      tl.to("#squash", { y: -55, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out" }, t);
      tl.set("#gasp", { opacity: 0 }, t + 0.9); tl.set("#smile", { opacity: 1 }, t + 0.9);
    },
    wave(t) { tl.to("#armL", { rotation: 110, svgOrigin: "-78 -175", duration: 0.3, yoyo: true, repeat: 3 }, t); },
  };
}

function ambient(tl, total) {
  document.querySelectorAll(".eye").forEach((el, i) => {
    for (let t = 1.1 + (i >> 1) % 4 * 0.7; t < total - 0.3; t += 3.1)
      tl.to(el, { scaleY: 0.08, transformOrigin: "50% 50%", duration: 0.08, yoyo: true, repeat: 1 }, t);
  });
  [0, 1, 2].forEach((i) => {
    const d = 0.7 + i * 0.2;
    tl.to(`.star.s${i}`, { opacity: 0.1, duration: d, yoyo: true, repeat: Math.max(1, Math.floor(total / d) - 2), ease: "sine.inOut" }, i * 0.3);
  });
}
