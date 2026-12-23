regTheme61(
  "hell",
  {
    n: "Hellfire",
    c1: "255,96,24",
    c2: "200,18,10",
    c3: "130,255,70",
    bg: "#0a0504",
    text: "#f3e4d6",
    muted: "#9c8478",
  },
  "hell",
  "Hellfire",
);
const PAL64 = [
  [7, 7, 7],
  [31, 7, 7],
  [47, 15, 7],
  [71, 15, 7],
  [87, 23, 7],
  [103, 31, 7],
  [119, 31, 7],
  [143, 39, 7],
  [159, 47, 7],
  [175, 63, 7],
  [191, 71, 7],
  [199, 71, 7],
  [223, 79, 7],
  [223, 87, 7],
  [223, 87, 7],
  [215, 95, 7],
  [215, 95, 7],
  [215, 103, 15],
  [207, 111, 15],
  [207, 119, 15],
  [207, 127, 15],
  [207, 135, 23],
  [199, 135, 23],
  [199, 143, 23],
  [199, 151, 31],
  [191, 159, 31],
  [191, 159, 31],
  [191, 167, 39],
  [191, 167, 39],
  [191, 175, 47],
  [183, 175, 47],
  [183, 183, 47],
  [183, 183, 55],
  [207, 207, 111],
  [223, 223, 159],
  [239, 239, 199],
  [255, 255, 255],
];
function fire64(e, t, s) {
  return { cv: e, W: t, H: s, px: new Uint8Array(t * s), im: null, x: null };
}
function stepFire64(e, t) {
  const { W: s, H: a, px: l } = e,
    r = Math.round(36 * Math.max(0, Math.min(1, t)));
  for (let e = 0; e < s; e++) l[(a - 1) * s + e] = Math.max(0, r - (Math.random() < 0.15 ? 3 : 0));
  for (let e = 0; e < s; e++)
    for (let t = 1; t < a; t++) {
      const a = t * s + e,
        r = l[a];
      if (0 === r) {
        l[a - s] = 0;
        continue;
      }
      const i = (3.99 * Math.random()) | 0,
        c = a - i + 1;
      l[Math.max(0, c - s)] = Math.max(0, r - (1 & i));
    }
  if (!e.x) {
    if (((e.x = e.cv.getContext("2d")), !e.x || !e.x.createImageData)) return;
    e.im = e.x.createImageData(s, a);
  }
  const i = e.im && e.im.data;
  if (i) {
    for (let e = 0; e < s * a; e++) {
      const t = PAL64[l[e]],
        s = 4 * e;
      ((i[s] = t[0]), (i[s + 1] = t[1]), (i[s + 2] = t[2]), (i[s + 3] = l[e] < 2 ? 0 : 255));
    }
    e.x.putImageData(e.im, 0, 0);
  }
}
function glyph64(e) {
  let t = e,
    rnd = () => ((t = (16807 * t) % 2147483647), t / 2147483647),
    s = "M" + (10 * rnd()).toFixed(1) + " 0 L" + (10 * rnd()).toFixed(1) + " 22";
  for (let e = 0; e < 2 + ((2 * rnd()) | 0); e++)
    s += ` M${(12 * rnd()).toFixed(1)} ${(22 * rnd()).toFixed(1)} L${(12 * rnd()).toFixed(1)} ${(22 * rnd()).toFixed(1)}`;
  return s;
}
function runes64(e, t) {
  let s = "";
  for (let a = 0; a < t; a++) {
    const l = (a / t) * 360;
    s += `<path d="${glyph64(7919 * a + 13)}" transform="rotate(${l.toFixed(1)} 100 100) translate(94 ${100 - e - 11})"/>`;
  }
  return s;
}
function cracks64() {
  let e = "";
  for (let t = 0; t < 6; t++) {
    let t = 1e3 * Math.random(),
      s = 720 + 280 * Math.random();
    e += `M${t.toFixed(0)} ${s.toFixed(0)}`;
    for (let a = 0; a < 7; a++)
      ((t += 110 * (Math.random() - 0.5)),
        (s += 40 * (Math.random() - 0.5)),
        (e += ` L${t.toFixed(0)} ${s.toFixed(0)}`));
  }
  return e;
}
const RUNESVG64 = `<svg class="rn64" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" /><circle cx="100" cy="100" r="70" /><g class="rg64">${runes64(72, 28)}</g><circle cx="100" cy="100" r="42" stroke-dasharray="2 6"/></svg>`;
!(function buildHell64() {
  const scene = (e) => {
      return `<div class="hell64 ${e}" aria-hidden="true"><svg class="rock64" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">\n      <defs><filter id="rk64${e}"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 .9 0"/></filter>\n      <filter id="lg64${e}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>\n      <rect width="1000" height="1000" filter="url(#rk64${e})"/>\n      ${((t = cracks64()), `<path class="lava64b" d="${t}" fill="none" stroke-width="2" filter="url(#lg64${e})"/><path class="lava64" d="${t}" fill="none" stroke-width="2" filter="url(#lg64${e})"/>`)}</svg>\n    <div class="rnw64">${RUNESVG64}</div><canvas class="fire64" width="${"a64" === e ? 96 : 120}" height="${"a64" === e ? 50 : 80}"></canvas><div class="emb58">${embers58("a64" === e ? 14 : 22, "em58")}</div></div>`;
      var t;
    },
    e = $("#bg");
  e && !e.querySelector(".hell64.a64") && e.insertAdjacentHTML("beforeend", scene("a64"));
  const t = $("#full");
  (t && !t.querySelector(".hell64.p64") && t.insertAdjacentHTML("afterbegin", scene("p64")),
    document.querySelector(".dmg64") ||
      document.body.insertAdjacentHTML("beforeend", '<i class="dmg64" aria-hidden="true"></i>'));
  const s = document.querySelector("#orbit .pd37");
  s &&
    !s.querySelector(".sb64") &&
    s.insertAdjacentHTML(
      "beforeend",
      `<div class="rnc64">${RUNESVG64}</div><i class="blt64 a"></i><i class="blt64 b"></i><i class="blt64 c"></i><i class="blt64 d"></i>\n    <div class="sb64"><div class="sc64"><b class="am64">00</b><small>AMMO</small></div><div class="sc64"><b class="hp64">100%</b><small>HEALTH</small></div>\n      <div class="sk64"><svg viewBox="0 0 40 40"><path class="skb64" d="M20 3c-9 0-15 6.3-15 14.2 0 4.8 2.3 8.4 5.3 10.5V34h4.5v-3.4h3.4V34h3.6v-3.4h3.4V34h4.5v-6.3c3-2.1 5.3-5.7 5.3-10.5C35 9.3 29 3 20 3z"/><path class="skc64" d="M20 4 L18 11 L22 15 L19 21" fill="none"/><ellipse class="eye64" cx="13.8" cy="18" rx="4.2" ry="4.6"/><ellipse class="eye64" cx="26.2" cy="18" rx="4.2" ry="4.6"/><path d="M18 25l2-4 2 4z" fill="#140404"/></svg></div>\n      <div class="sc64"><b class="ar64">0%</b><small>ARMOR</small></div></div>`,
    );
})();
const HL64 = { fa: null, fp: null, hp: 100, ar: 0, regen: 0, berserk: 0, ammo: -1, likes: 0 };
function fires64() {
  if (!HL64.fa) {
    const e = $(".hell64.a64 .fire64");
    e && (HL64.fa = fire64(e, e.width, e.height));
  }
  if (!HL64.fp) {
    const e = $(".hell64.p64 .fire64");
    e && (HL64.fp = fire64(e, e.width, e.height));
  }
}
function sb64() {
  const e = Math.max(0, P.queue.length - P.idx - 1),
    t = $(".am64");
  t && e !== HL64.ammo && ((HL64.ammo = e), (t.textContent = String(e).padStart(2, "0")));
  const s = $(".hp64");
  s && (s.textContent = Math.round(HL64.hp) + "%");
  const a = $(".ar64");
  a && (a.textContent = Math.round(HL64.ar) + "%");
  const l = $(".sk64");
  l && (l.classList.toggle("hurt", HL64.hp < 35), l.classList.toggle("dead", HL64.hp <= 0));
}
((BGLOOP61.hell = (e, t) => {
  (fires64(), HL64.fa && stepFire64(HL64.fa, 0.5 + 0.3 * t));
}),
  (LOOP61.hell = (e, t) => {
    (fires64(), HL64.fp && stepFire64(HL64.fp, audio.paused ? 0.3 : 0.48 + 0.36 * t));
    const s = $("#full");
    (s.style.setProperty("--hb", t.toFixed(3)),
      e - HL64.regen > 5e3 &&
        ((HL64.regen = e), HL64.hp < 100 && !audio.paused && (HL64.hp = Math.min(100, HL64.hp + 2))),
      (HL64.berserk = t > 0.72 ? HL64.berserk + 1 : Math.max(0, HL64.berserk - 2)),
      s.classList.toggle("bsk64", HL64.berserk > 90 && !prefs.calm),
      sb64());
  }),
  (ONSKIP61.hell = () => {
    if (((HL64.hp = Math.max(0, HL64.hp - 10)), sb64(), prefs.calm)) return;
    const e = $(".dmg64");
    e && (e.classList.remove("on"), e.offsetWidth, e.classList.add("on"));
    const t = $("#full .stage");
    (t && (t.classList.remove("shk64"), t.offsetWidth, t.classList.add("shk64")),
      HL64.hp <= 0 &&
        (toast("You died. Health restored.", 2e3),
        setTimeout(() => {
          ((HL64.hp = 100), sb64());
        }, 1500)));
  }),
  (ONSONG61.hell = () => {
    const e = $(".rnc64");
    e && !prefs.calm && (e.classList.remove("flr64"), e.offsetWidth, e.classList.add("flr64"));
  }));
const _toggleLike64 = toggleLike;
((toggleLike = function (e) {
  const t = liked.has(e),
    s = _toggleLike64.apply(this, arguments);
  if (!t && liked.has(e) && "hell" === prefs.playerStyle) {
    ((HL64.ar = Math.min(200, HL64.ar + 25)), sb64());
    const e = $(".sk64");
    e &&
      (e.classList.remove("grin"),
      e.offsetWidth,
      e.classList.add("grin"),
      setTimeout(() => e.classList.remove("grin"), 2500));
  }
  return s;
}),
  (window.toggleLike = toggleLike));
