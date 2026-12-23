const TP61 = {},
  LOOP61 = {},
  BGLOOP61 = {},
  ONSONG61 = {},
  ONSKIP61 = {},
  BTN61 = {};
function themedPlayer61(e) {
  if ("edge" === e || "undead" === e) return !0;
  try {
    return Object.values(TP61).includes(e);
  } catch (t) {
    // v83: called by v38/v58 applyTheme wrappers before TP61 exists (boot with a game theme whose player isn't set yet)
    return !1;
  }
}
function regTheme61(e, t, s, o) {
  ((THEMES2[e] = t), (TP61[e] = s), PSTYLES37.push([s, o]), NEW37.push(s));
}
window.themedPlayer61 = themedPlayer61;
const AP61 = { prev: prefs.theme },
  _applyTheme61 = applyTheme;
((applyTheme = function () {
  const e = _applyTheme61.apply(this, arguments),
    t = prefs.theme,
    s = AP61.prev;
  return (
    (AP61.prev = t),
    Object.keys(TP61).forEach((e) => document.body.classList.toggle("th61-" + e, t === e)),
    TP61[t]
      ? prefs.playerStyle !== TP61[t] && ((prefs.playerStyle = TP61[t]), savePrefs(), applyPlayerStyle())
      : s &&
        s !== t &&
        TP61[s] &&
        prefs.playerStyle === TP61[s] &&
        ((prefs.playerStyle = prefs.basePlayer61 || "minimal"), savePrefs(), applyPlayerStyle()),
    e
  );
}),
  (window.applyTheme = applyTheme));
const _aps61 = applyPlayerStyle;
((applyPlayerStyle = function () {
  const e = _aps61.apply(this, arguments),
    t = prefs.playerStyle;
  (t && !themedPlayer61(t) && (prefs.basePlayer61 = t),
    Object.values(TP61).forEach((e) => document.body.classList.toggle("pl61-" + e, t === e)));
  const s = $("#thBtn61"),
    o = BTN61[t];
  return (
    s && ((s.style.display = o ? "" : "none"), o && (s.innerHTML = o.icon + o.label)),
    document.body.classList.toggle("thbtn61", !!o),
    e
  );
}),
  (window.applyPlayerStyle = applyPlayerStyle),
  (function btn61() {
    const e = $("#extras");
    (e &&
      !$("#thBtn61") &&
      e.insertAdjacentHTML("beforeend", '<button id="thBtn61" style="display:none"></button>'),
      document.addEventListener("click", (e) => {
        if (e.target.closest("#thBtn61")) {
          const e = BTN61[prefs.playerStyle];
          e && e.run();
        }
      }));
  })());
const RUN61 = { raf: 0, last: 0, fb: new Uint8Array(64), bass: 0, lastId: "", songAt: 0 };
function bass61() {
  let e,
    t = !1;
  try {
    t = !audio.paused && ENG.freq(RUN61.fb);
  } catch (e) {}
  if (t) e = ((RUN61.fb[1] || 0) + (RUN61.fb[2] || 0) + (RUN61.fb[3] || 0) + (RUN61.fb[4] || 0)) / 1020;
  else if (audio.paused || !P.cur) e = 0;
  else {
    const t = audio.currentTime || 0;
    e = 0.35 + 0.35 * Math.max(0, Math.sin(7.3 * t)) * (0.6 + 0.4 * Math.sin(1.3 * t));
  }
  return ((RUN61.bass += (e - RUN61.bass) * (e > RUN61.bass ? 0.55 : 0.12)), RUN61.bass);
}
window.bass61 = bass61;
const fullOpen61 = () => $("#full").classList.contains("open");
function run61() {
  if (((RUN61.raf = 0), prefs.calm || document.hidden)) return;
  const e = prefs.playerStyle,
    t = prefs.theme,
    s = fullOpen61();
  if (!((s && LOOP61[e]) || (!s && BGLOOP61[t]))) return;
  RUN61.raf = requestAnimationFrame(run61);
  const o = performance.now();
  if (o - RUN61.last < 32) return;
  RUN61.last = o;
  const l = bass61();
  try {
    s && LOOP61[e] ? LOOP61[e](o, l) : BGLOOP61[t] && BGLOOP61[t](o, l);
  } catch (e) {
    log("theme loop", e.message);
  }
}
(vInterval(() => {
  RUN61.raf || (RUN61.raf = requestAnimationFrame(run61));
}, 400),
  vInterval(() => {
    const e = P.cur;
    if (!e) return;
    const t = e.altOf || e.id;
    if (t !== RUN61.lastId) {
      const s = !RUN61.lastId;
      ((RUN61.lastId = t), (RUN61.songAt = Date.now()));
      const o = ONSONG61[prefs.playerStyle];
      if (o && !s)
        try {
          o(e);
        } catch (e) {}
    }
  }, 300));
const _next61 = next;
((next = function (e) {
  if (!e) {
    const e = ONSKIP61[prefs.playerStyle];
    if (e)
      try {
        e();
      } catch (e) {}
  }
  return _next61.apply(this, arguments);
}),
  (window.next = next));
const _prev61 = prev;
((prev = function () {
  const e = ONSKIP61[prefs.playerStyle];
  if (e)
    try {
      e();
    } catch (e) {}
  return _prev61.apply(this, arguments);
}),
  (window.prev = prev));
const R61 = (e, t) => e + Math.random() * (t - e),
  hash61 = (e) => {
    let t = 2166136261;
    for (const s of String(e)) ((t ^= s.charCodeAt(0)), (t = Math.imul(t, 16777619)));
    return t >>> 0;
  };
function orbScene61(e) {
  let t = "";
  for (let e = 0; e < 90; e++)
    t += `<circle cx="${R61(0, 1e3).toFixed(0)}" cy="${R61(0, 700).toFixed(0)}" r="${R61(0.6, 2).toFixed(1)}" class="st61" style="animation-delay:${R61(-6, 0).toFixed(1)}s;animation-duration:${R61(2.5, 6).toFixed(1)}s"/>`;
  return `<svg class="orb61 ${e}" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">\n    <defs>\n      <radialGradient id="osky61${e}" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="#16314a"/><stop offset=".45" stop-color="#0a1626"/><stop offset="1" stop-color="#03050a"/></radialGradient>\n      <linearGradient id="oband61${e}" x1="0" x2="1"><stop offset="0" stop-color="#3a4552"/><stop offset=".35" stop-color="#9fb3c4"/><stop offset=".6" stop-color="#d8e6f0"/><stop offset="1" stop-color="#2b3440"/></linearGradient>\n      <linearGradient id="oface61${e}" x1="0" x2="1"><stop offset="0" stop-color="#21503a"/><stop offset=".3" stop-color="#3f8a62"/><stop offset=".5" stop-color="#5aa0c8"/><stop offset=".7" stop-color="#3d7d55"/><stop offset="1" stop-color="#1c4030"/></linearGradient>\n      <radialGradient id="oplan61${e}" cx="50%" cy="0%" r="70%"><stop offset="0" stop-color="#1d3d5a"/><stop offset=".5" stop-color="#0b1a2a"/><stop offset="1" stop-color="#050a12"/></radialGradient>\n      <radialGradient id="omoon61${e}" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#c9d6df"/><stop offset=".7" stop-color="#6c7c88"/><stop offset="1" stop-color="#2a333b"/></radialGradient>\n      <filter id="oblur61${e}"><feGaussianBlur stdDeviation="14"/></filter>\n    </defs>\n    <rect width="1000" height="1000" fill="url(#osky61${e})"/>\n    <g class="stars61">${t}</g>\n    <circle cx="820" cy="170" r="46" fill="url(#omoon61${e})" opacity=".85"/><circle cx="806" cy="160" r="7" fill="#000" opacity=".12"/><circle cx="836" cy="186" r="10" fill="#000" opacity=".1"/>\n    <g class="ring61">\n      <ellipse cx="520" cy="1020" rx="640" ry="880" fill="none" stroke="#0c1118" stroke-width="44" opacity=".9"/>\n      <ellipse cx="520" cy="1020" rx="640" ry="880" fill="none" stroke="url(#oband61${e})" stroke-width="30"/>\n      <ellipse cx="520" cy="1020" rx="612" ry="852" fill="none" stroke="url(#oface61${e})" stroke-width="22" opacity=".9"/>\n      <ellipse class="ringtx61" cx="520" cy="1020" rx="612" ry="852" fill="none" stroke="#e9f4ff" stroke-width="22" stroke-dasharray="3 9 14 6 2 22" opacity=".22"/>\n      <ellipse class="ringcl61" cx="520" cy="1020" rx="612" ry="852" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="40 90 18 140" opacity=".16"/>\n      <ellipse cx="520" cy="1020" rx="656" ry="896" fill="none" stroke="#bfe6ff" stroke-width="2" opacity=".35" stroke-dasharray="1 7"/>\n    </g>\n    <ellipse cx="500" cy="1480" rx="1150" ry="640" fill="none" stroke="#5cc8ff" stroke-width="40" opacity=".35" filter="url(#oblur61${e})"/>\n    <ellipse cx="500" cy="1480" rx="1150" ry="640" fill="url(#oplan61${e})"/>\n    <g class="cloud61"><ellipse cx="180" cy="855" rx="190" ry="20" fill="#9fc4dd" opacity=".08"/><ellipse cx="640" cy="870" rx="260" ry="24" fill="#9fc4dd" opacity=".07"/><ellipse cx="980" cy="850" rx="200" ry="18" fill="#9fc4dd" opacity=".06"/></g>\n  </svg>`;
}
((window.hash61 = hash61),
  regTheme61(
    "orbital",
    {
      n: "Orbital",
      c1: "92,200,255",
      c2: "255,186,64",
      c3: "120,226,120",
      bg: "#04070c",
      text: "#e2edf5",
      muted: "#7f93a3",
    },
    "orbital",
    "Orbital visor",
  ),
  (function buildOrb61() {
    const e = $("#bg");
    e && !e.querySelector(".orb61.a61") && e.insertAdjacentHTML("beforeend", orbScene61("a61"));
    const t = $("#full");
    if (
      (t && !t.querySelector(".orb61.p61") && t.insertAdjacentHTML("afterbegin", orbScene61("p61")),
      t && !t.querySelector(".ohud61"))
    ) {
      let e = "";
      for (let t = 0; t <= 40; t++)
        e += `<line x1="${50 + 22.5 * t}" y1="${t % 5 ? 64 : 58}" x2="${50 + 22.5 * t}" y2="70" />`;
      t.insertAdjacentHTML(
        "beforeend",
        `<div class="ohud61" aria-hidden="true">\n      <svg class="visor61" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="M0 120 Q500 40 1000 120"/><path d="M0 880 Q500 960 1000 880"/><path class="vt61" d="M30 0 L0 30 M970 0 L1000 30 M0 970 L30 1000 M1000 970 L970 1000"/></svg>\n      <div class="shd61"><i class="sf61"></i><span>SHIELD</span></div>\n      <div class="cmp61"><div class="cmps61">${"N · 15 · 30 · NE · 60 · 75 · E · 105 · 120 · SE · 150 · 165 · S · 195 · 210 · SW · 240 · 255 · W · 285 · 300 · NW · 330 · 345 · ".repeat(3)}</div><i class="cmpm61"></i></div>\n    </div>`,
      );
    }
    const s = document.querySelector("#orbit .pd37");
    s &&
      !s.querySelector(".ocov61") &&
      s.insertAdjacentHTML(
        "beforeend",
        '<div class="ocov61"><i class="glr61"></i><i class="hex61"></i></div>\n    <div class="trk61"><i class="sw61"></i><div class="blp61"></div><small>TRACKER</small></div>\n    <div class="amm61"><b>0</b><small>SONGS LEFT</small><div class="bul61"></div></div>',
      );
  })());
const ORB61 = { shield: 1, hitAt: 0, lastAmmo: -1, blips: "" };
((ONSKIP61.orbital = () => {
  ((ORB61.shield = Math.max(0, ORB61.shield - 0.45)), (ORB61.hitAt = performance.now()));
  const e = $(".shd61");
  e && (e.classList.remove("hit"), e.offsetWidth, e.classList.add("hit"));
}),
  (ONSONG61.orbital = () => {
    const e = $(".ocov61");
    e && (e.classList.remove("flare"), e.offsetWidth, e.classList.add("flare"));
  }),
  (LOOP61.orbital = (e, t) => {
    e - ORB61.hitAt > 3e3 && ORB61.shield < 1 && (ORB61.shield = Math.min(1, ORB61.shield + 0.022));
    const s = $(".sf61");
    s && (s.style.width = (100 * ORB61.shield).toFixed(1) + "%");
    const o = $(".shd61");
    o &&
      (o.classList.toggle("low", ORB61.shield < 0.3),
      o.classList.toggle("chg", ORB61.shield < 1 && e - ORB61.hitAt > 3e3));
    const l = audio.duration,
      r = l && isFinite(l) ? audio.currentTime / l : 0,
      a = $(".cmps61");
    a && (a.style.transform = `translateX(${(33.3 * -r).toFixed(2)}%)`);
    const i = Math.max(0, P.queue.length - P.idx - 1);
    if (i !== ORB61.lastAmmo) {
      ORB61.lastAmmo = i;
      const e = $(".amm61");
      e &&
        ((e.querySelector("b").textContent = String(i).padStart(2, "0")),
        (e.querySelector("small").textContent = 1 === i ? "SONG LEFT" : "SONGS LEFT"),
        (e.querySelector(".bul61").innerHTML =
          "<i></i>".repeat(Math.min(32, i)) + (i > 32 ? "<em>+</em>" : "")),
        e.classList.toggle("low", i <= 2));
    }
    const n = P.queue
      .slice(P.idx + 1, P.idx + 7)
      .map((e) => e.altOf || e.id)
      .join(",");
    if (n !== ORB61.blips) {
      ORB61.blips = n;
      const e = $(".blp61");
      e &&
        (e.innerHTML = n
          ? n
              .split(",")
              .map((e, t) => {
                const s = ((hash61(e) % 360) * Math.PI) / 180,
                  o = 18 + 6 * t;
                return `<i style="left:${(50 + Math.cos(s) * o).toFixed(1)}%;top:${(50 + Math.sin(s) * o).toFixed(1)}%;animation-delay:${(0.3 * -t).toFixed(1)}s"></i>`;
              })
              .join("")
          : "");
    }
    $("#full").style.setProperty("--ob", t.toFixed(3));
  }));
