const LOOK_DEF36 = {
  dynColor: "theme",
  accentSat: 100,
  nightMode: "off",
  bgStrength: 100,
  panels: "default",
  weight: "normal",
  density: "normal",
  artShape: "rounded",
  homeHide: [],
  homeOrder: [],
  logoStyle: "glitch",
  sysLine: !0,
  navStyle: "classic",
  miniStyle: "card",
  miniProg: !0,
  playerBg: "theme",
  coverSize: "m",
  coverShape: "rounded",
  seekStyle: "line",
  playStyle: "default",
  timeMode: "total",
  pbtnHide: [],
  pbtnShow: [],
  upNext: !0,
  contrast: !1,
  reduceTransp: !1,
  bigTargets: !1,
};
for (const [e, t] of Object.entries(LOOK_DEF36))
  void 0 === prefs[e] && (prefs[e] = Array.isArray(t) ? t.slice() : t);
const LOOK_KEYS36 = [
  "theme",
  "customTheme",
  "bgMode",
  "bgFx",
  "fx",
  "glow",
  "corners",
  "font",
  "headFont",
  "uiScale",
  "navLabels",
  "playerStyle",
  "tint",
  "specBar",
  "calm",
].concat(Object.keys(LOOK_DEF36));
Object.assign(FONTS, {
  rounded: "ui-rounded,'SF Pro Rounded','Nunito','Varela Round',system-ui,sans-serif",
  serif: "Georgia,'Noto Serif','Times New Roman',serif",
  condensed: "'Roboto Condensed','Arial Narrow','Helvetica Neue',system-ui,sans-serif",
  techmono: "'Share Tech Mono',Mono,ui-monospace,monospace",
});
const HEADS36 = {
  orbitron: "Orbitron,system-ui,sans-serif",
  techmono: "'Share Tech Mono',Mono,monospace",
  serif: "Georgia,'Noto Serif',serif",
  rounded: FONTS.rounded,
  condensed: FONTS.condensed,
  sysbold: "system-ui,Roboto,'Segoe UI',sans-serif",
};
document.getElementById("stm36") ||
  document.head.insertAdjacentHTML(
    "beforeend",
    "<style id=\"stm36\">@font-face{font-family:'Share Tech Mono';src:url(fonts/share-tech-mono-latin-400-normal.woff2) format('woff2');font-display:swap}</style>",
  );
const DYN36 = { key: "", c1: null, c2: null, c3: null, url: "" };
function palette36(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 32;
  const o = t.getContext("2d");
  o.drawImage(e, 0, 0, 32, 32);
  const s = o.getImageData(0, 0, 32, 32).data,
    n = {};
  for (let e = 0; e < s.length; e += 4) {
    const t = s[e],
      o = s[e + 1],
      a = s[e + 2],
      r = Math.max(t, o, a),
      i = Math.min(t, o, a),
      l = r ? (r - i) / r : 0;
    if (r < 40 || l < 0.22) continue;
    const c = Math.round(rgbHue([t, o, a].join(",")) / 24),
      d = l * (r / 255),
      p = (n[c] = n[c] || { w: 0, r: 0, g: 0, b: 0 });
    ((p.w += d), (p.r += t * d), (p.g += o * d), (p.b += a * d));
  }
  return Object.values(n)
    .sort((e, t) => t.w - e.w)
    .slice(0, 3)
    .map((e) => {
      const t = e.r / e.w,
        o = e.g / e.w,
        s = e.b / e.w,
        n = 235 / Math.max(t, o, s, 1);
      return [t, o, s].map((e) => Math.round(Math.min(255, e * n))).join(",");
    });
}
function refreshCover36() {
  const e = P.cur,
    t = e && (e.art || e.thumb);
  if (!t || t === DYN36.key) return;
  DYN36.key = t;
  const o = "function" == typeof bigArt ? bigArt(t) : t;
  if (
    (document.body.style.setProperty("--cov36", `url("${String(o).replace(/"/g, "%22")}")`),
    "cover" !== prefs.dynColor && "colors" !== prefs.playerBg)
  )
    return;
  const s = new Image();
  ((s.crossOrigin = "anonymous"),
    (s.onload = () => {
      try {
        const e = palette36(s);
        if (!e.length) return;
        ((DYN36.c1 = e[0]),
          (DYN36.c2 = e[1] || e[0]),
          (DYN36.c3 = e[2] || e[1] || e[0]),
          document.body.style.setProperty("--pc1", DYN36.c1),
          document.body.style.setProperty("--pc2", DYN36.c2),
          "cover" === prefs.dynColor && applyTheme());
      } catch (e) {}
    }),
    (s.src = t));
}
vInterval(refreshCover36, 1500);
const isNight36 = () => {
  const e = new Date().getHours();
  return e >= 20 || e < 7;
};
function satAdj36(e, t) {
  if (!e || 1 === t) return e;
  const o = String(e).split(",").map(Number),
    s = (o[0] + o[1] + o[2]) / 3;
  return o.map((e) => Math.round(Math.max(0, Math.min(255, s + (e - s) * t)))).join(",");
}
const _themeVars36 = themeVars;
themeVars = function () {
  const e = _themeVars36.apply(this, arguments);
  "cover" === prefs.dynColor &&
    DYN36.c1 &&
    ((e["--c1"] = DYN36.c1), (e["--c2"] = DYN36.c2), (e["--c3"] = DYN36.c3));
  const t = Math.max(0.4, Math.min(1.4, (+prefs.accentSat || 100) / 100));
  return (
    ["--c1", "--c2", "--c3"].forEach((o) => {
      e[o] = satAdj36(e[o], t);
    }),
    "amoled" === prefs.nightMode && isNight36() && (e["--bgc"] = "#000000"),
    "dimday" !== prefs.nightMode ||
      isNight36() ||
      "amoled" === prefs.bgMode ||
      (e["--bgc"] = mixHex(themeOf().bg || "#05070d", "#1c2436", 0.42)),
    prefs.headFont &&
      HEADS36[prefs.headFont] &&
      "orbitron" !== prefs.headFont &&
      (e["--head"] = HEADS36[prefs.headFont]),
    prefs.contrast && ((e["--muted"] = "#b8c6d8"), (e["--text"] = "#ffffff")),
    e
  );
};
let night36 = isNight36();
setInterval(() => {
  "off" !== prefs.nightMode && isNight36() !== night36 && ((night36 = isNight36()), applyTheme());
}, 3e5);
const PBTN36 = [
    ["lyrBtn", "Lyrics"],
    ["vidBtn", "Video"],
    ["eqBtn", "EQ"],
    ["speedBtn", "Speed"],
    ["queueBtn", "Queue"],
    ["moreBtn", "More"],
    ["radioBtn", "Radio"],
    ["sleepBtn", "Sleep timer"],
    ["addPlBtn", "Add to playlist"],
    ["carBtn", "Driving mode"],
  ],
  isX2_36 = (e) => {
    const t = document.getElementById(e);
    return !(!t || !t.classList.contains("x2"));
  };
function applyLook36() {
  const e = document.body,
    t = e.dataset;
  (Object.assign(t, {
    panels: prefs.panels,
    weight: prefs.weight,
    density: prefs.density,
    artshape: prefs.artShape,
    logo: prefs.logoStyle,
    navstyle: prefs.navStyle,
    ministyle: prefs.miniStyle,
    pbg: prefs.playerBg,
    csize: prefs.coverSize,
    cshape: prefs.coverShape,
    seekstyle: prefs.seekStyle,
    playstyle: prefs.playStyle,
  }),
    e.classList.toggle("nosys36", !prefs.sysLine),
    e.classList.toggle("noprog36", !prefs.miniProg),
    e.classList.toggle("hc36", !!prefs.contrast),
    e.classList.toggle("rt36", !!prefs.reduceTransp),
    e.classList.toggle("bt36", !!prefs.bigTargets),
    e.style.setProperty(
      "--bgs36",
      String(Math.max(0, Math.min(1, (null == prefs.bgStrength ? 100 : +prefs.bgStrength) / 100))),
    ));
  const o = PBTN36.map(([e]) => {
    const t = (prefs.pbtnHide || []).includes(e),
      o = (prefs.pbtnShow || []).includes(e);
    return t ? `#extras #${e}{display:none!important}` : o ? `#extras #${e}{display:flex!important}` : "";
  }).join("");
  let s = document.getElementById("look36");
  (s || ((s = document.createElement("style")), (s.id = "look36"), document.head.appendChild(s)),
    (s.textContent = o),
    upNext36(),
    timeTick36(),
    ("cover" !== prefs.dynColor && "colors" !== prefs.playerBg) || ((DYN36.key = ""), refreshCover36()));
}
window.applyLook36 = applyLook36;
const _applyTheme36 = applyTheme;
((applyTheme = function () {
  const e = _applyTheme36.apply(this, arguments);
  try {
    applyLook36();
  } catch (e) {
    log("look", e.message);
  }
  return e;
}),
  !document.getElementById("cov36") &&
    document.getElementById("bg") &&
    document
      .getElementById("bg")
      .insertAdjacentHTML("beforeend", '<div id="cov36"></div><div id="wave36"><i></i><i></i><i></i></div>'));
const _applyFx36 = applyFx;
applyFx = function () {
  const e = _applyFx36.apply(this, arguments);
  return ("full" !== prefs.fx || ("cover" !== prefs.bgFx && "waves" !== prefs.bgFx) || stars.stop(), e);
};
let tMode36 = null;
function timeTick36() {
  if ("remaining" !== prefs.timeMode) return (clearInterval(tMode36), void (tMode36 = null));
  tMode36 ||
    (tMode36 = setInterval(() => {
      const e = audio.duration,
        t = audio.currentTime || 0,
        o = document.getElementById("tDur");
      if (o && e && isFinite(e) && $("#full").classList.contains("open")) {
        const s = "-" + fmt(Math.max(0, e - t));
        o.textContent !== s && (o.textContent = s);
      }
    }, 400));
}
function upNext36() {
  let e = document.getElementById("upnext36");
  if (!prefs.upNext) return void (e && e.remove());
  if (!e) {
    const t = document.getElementById("extras");
    if (!t) return;
    (t.insertAdjacentHTML(
      "afterend",
      '<button id="upnext36" class="upnext36"><span class="k">UP NEXT</span><span class="v"></span></button>',
    ),
      (e = document.getElementById("upnext36")),
      (e.onclick = () => {
        try {
          $("#queueBtn").click();
        } catch (e) {}
      }));
  }
  const t = P.queue[P.idx + 1];
  ((e.style.display = t ? "" : "none"),
    t &&
      (e.querySelector(".v").textContent = (t.title || "") + (t.artist ? " · " + mArtist5(t.artist) : "")));
}
vInterval(() => {
  $("#full").classList.contains("open") && upNext36();
}, 1500);
const HOMEKEYS36 = [
  [/^Now playing/, "np", "Now playing"],
  [/^Jump back in/, "jump", "Jump back in"],
  [/^Made for you/, "mfy", "Made for you"],
  [/^Your mixes/, "mixes", "Your mixes"],
  [/^Fresh Finds/, "fresh", "Fresh Finds"],
  [/^Because you listened/, "because", "Because you listened to…"],
  [/^On repeat/, "repeat", "On repeat"],
  [/^Forgotten|^Old favorites/, "forgot", "Forgotten favorites"],
  [/^Your top artists/, "artists", "Your top artists"],
  [/^Your shows/, "pods", "Your shows"],
  [/^Your stations/, "stations", "Your stations"],
  [/^New from artists you follow/, "newrel", "New from artists you follow"],
  [/^(Top|Charts|Trending)/, "charts", "Charts"],
];
function keyOfLabel36(e) {
  e = String(e || "").trim();
  for (const [t, o, s] of HOMEKEYS36) if (t.test(e)) return [o, s];
  const t = e
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .split("-")
    .slice(0, 3)
    .join("-");
  return t ? [t, e.replace(/\s+(See all|History|Play all).*$/, "")] : null;
}
function sections36(e) {
  const t = [],
    take = (e, o, s) => {
      ((e.dataset.sec36 = o), (e.dataset.secn36 = s), t.push(e));
    };
  return (
    [...e.children].forEach((e) => {
      if (e.classList.contains("greet7") || e.classList.contains("hf7")) return;
      if (e.classList.contains("rcgrid7")) return take(e, "grid", "Quick picks grid");
      if (e.querySelector(".djcard")) return take(e, "dj", "AI DJ card & mood chips");
      if (e.classList.contains("sc7")) return take(e, "shortcuts", "Radio & podcast shortcuts");
      const o = [...e.querySelectorAll(":scope > .label")],
        s = e.querySelector(":scope > .day35");
      if (s) {
        const t = document.createElement("div");
        ((t.dataset.hf = e.dataset.hf || "music"),
          e.before(t),
          t.appendChild(s),
          take(t, "daylist", "daylist"));
      }
      if (o.length <= 1) {
        const t = o[0]
          ? keyOfLabel36(o[0].textContent)
          : "fresh22" === e.id
            ? ["fresh", "Fresh Finds"]
            : null;
        return void (t && take(e, t[0], t[1]));
      }
      o.forEach((o, s) => {
        const n = keyOfLabel36(o.textContent);
        if (!n) return;
        if (0 === s) return void take(e, n[0], n[1]);
        const a = document.createElement("div");
        a.dataset.hf = e.dataset.hf || "music";
        const r = [];
        let i = o;
        do {
          (r.push(i), (i = i.nextElementSibling));
        } while (i && !i.classList.contains("label"));
        (t[t.length - 1].after(a), r.forEach((e) => a.appendChild(e)), take(a, n[0], n[1]));
      });
    }),
    t
  );
}
const _renderHome36 = renderHome;
function homeSheet36() {
  if (!$("#homeOut .home7"))
    try {
      renderHome();
    } catch (e) {}
  const e = [...($("#homeOut .home7") || document.createElement("div")).querySelectorAll("[data-sec36]")].map(
      (e) => [e.dataset.sec36, e.dataset.secn36],
    ),
    t = [["greet", "Greeting"]].concat(e),
    o = new Set(prefs.homeHide || []);
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Customize Home</div><div class="s">Show, hide and move sections · changes apply right away</div></div></div>\n    <div class="hs36">${t.map(([e, s], n) => `<div class="hsr36 ${o.has(e) ? "off" : ""}" data-k="${esc(e)}"><button class="ib" data-o="tog:${esc(e)}" aria-label="Show or hide">${o.has(e) ? icon7("hide") : icon7("check")}</button><span>${esc(s)}</span>${"greet" === e ? "" : `<button class="ib" data-o="up:${esc(e)}" aria-label="Move up" ${n <= 1 ? "disabled" : ""}>▲</button><button class="ib" data-o="dn:${esc(e)}" aria-label="Move down" ${n === t.length - 1 ? "disabled" : ""}>▼</button>`}</div>`).join("")}</div>\n    <div class="row2" style="padding:6px 14px 14px"><button class="btn ghost small" data-o="reset">Reset Home</button><button class="btn small" data-o="done" style="margin-left:auto">Done</button></div>`,
    (t) => {
      const s = e.map((e) => e[0]);
      if ("done" === t) return !1;
      if ("reset" === t) ((prefs.homeHide = []), (prefs.homeOrder = []));
      else if (t.startsWith("tog:")) {
        const e = t.slice(4);
        prefs.homeHide = o.has(e) ? prefs.homeHide.filter((t) => t !== e) : (prefs.homeHide || []).concat(e);
      } else if (t.startsWith("up:") || t.startsWith("dn:")) {
        const e = t.slice(3),
          o = s.indexOf(e),
          n = t.startsWith("up:") ? o - 1 : o + 1;
        o >= 0 && n >= 0 && n < s.length && (([s[o], s[n]] = [s[n], s[o]]), (prefs.homeOrder = s));
      }
      return (savePrefs(), renderHome(), setTimeout(homeSheet36, 0), !0);
    },
  );
}
function pbtnSheet36() {
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Player buttons</div><div class="s">Choose the shortcuts under the controls</div></div></div>\n    <div class="hs36">${PBTN36.map(
      ([e, t]) => {
        const o = (prefs.pbtnShow || []).includes(e) || (!isX2_36(e) && !(prefs.pbtnHide || []).includes(e));
        return `<div class="hsr36 ${o ? "" : "off"}"><button class="ib" data-o="${e}">${o ? icon7("check") : icon7("hide")}</button><span>${esc(t)}</span></div>`;
      },
    ).join(
      "",
    )}</div>\n    <div class="row2" style="padding:6px 14px 14px"><button class="btn ghost small" data-o="reset">Default</button><button class="btn small" data-o="done" style="margin-left:auto">Done</button></div>`,
    (e) => {
      if ("done" === e) return !1;
      if ("reset" === e) ((prefs.pbtnHide = []), (prefs.pbtnShow = []));
      else {
        const t = e,
          o = (prefs.pbtnShow || []).includes(t) || (!isX2_36(t) && !(prefs.pbtnHide || []).includes(t));
        ((prefs.pbtnHide = (prefs.pbtnHide || []).filter((e) => e !== t)),
          (prefs.pbtnShow = (prefs.pbtnShow || []).filter((e) => e !== t)),
          o ? prefs.pbtnHide.push(t) : isX2_36(t) && prefs.pbtnShow.push(t));
      }
      return (savePrefs(), applyLook36(), setTimeout(pbtnSheet36, 0), !0);
    },
  );
}
function lookCode36() {
  const e = {};
  return (
    LOOK_KEYS36.forEach((t) => {
      void 0 !== prefs[t] && (e[t] = prefs[t]);
    }),
    "TBXLOOK1:" + btoa(unescape(encodeURIComponent(JSON.stringify(e))))
  );
}
function applyLookCode36(e) {
  const t = /TBXLOOK1:([A-Za-z0-9+/=]+)/.exec(String(e || ""));
  if (!t) return !1;
  let o;
  try {
    o = JSON.parse(decodeURIComponent(escape(atob(t[1]))));
  } catch (e) {
    return !1;
  }
  let s = 0;
  for (const e of LOOK_KEYS36)
    void 0 !== o[e] &&
      typeof o[e] == typeof (void 0 === prefs[e] ? o[e] : prefs[e]) &&
      ((prefs[e] = o[e]), s++);
  if (prefs.customTheme && "object" == typeof prefs.customTheme)
    for (const e of ["c1", "c2", "c3"])
      /^\d{1,3},\d{1,3},\d{1,3}$/.test(prefs.customTheme[e] || "") || (prefs.customTheme[e] = "0,240,255");
  return (savePrefs(), applyFx(), applyTheme(), s > 0);
}
async function shareLook36() {
  const e = lookCode36();
  try {
    if (hasNative && Native.shareText)
      return void Native.shareText(
        "My Tunebox look — paste it in Settings → Appearance → Import a look:\n" + e,
      );
  } catch (e) {}
  try {
    (await navigator.clipboard.writeText(e), toast("Look copied — send it to a friend", 2500));
  } catch (t) {
    dialog("YOUR LOOK", [{ label: "Copy this code", value: e }], "Done");
  }
}
async function importLook36() {
  const e = await dialog("IMPORT A LOOK", [{ label: "Paste a look code" }], "Apply");
  e &&
    e[0] &&
    (toast(applyLookCode36(e[0]) ? "Look applied ✓" : "That code didn't work", 2200), renderSettings());
}
function surprise36() {
  const pickOne = (e) => e[Math.floor(Math.random() * e.length)];
  ((prefs.theme = pickOne(Object.keys(THEMES2))),
    Object.assign(prefs, {
      bgFx: pickOne(["grid", "aurora", "stars", "waves", "cover"]),
      glow: pickOne([1, 2, 3]),
      corners: pickOne(["round", "soft", "sharp"]),
      font: pickOne(["rajdhani", "system", "rounded", "condensed"]),
      headFont: pickOne(["orbitron", "body", "techmono", "rounded"]),
      playerBg: pickOne(["theme", "cover", "colors"]),
      seekStyle: pickOne(["line", "thick", "pill", "neon"]),
      playStyle: pickOne(["default", "circle", "soft"]),
      artShape: pickOne(["rounded", "square", "circle"]),
      navStyle: pickOne(["classic", "floating"]),
      accentSat: pickOne([90, 100, 115]),
    }),
    savePrefs(),
    applyFx(),
    applyTheme(),
    renderSettings(),
    toast("✨ " + themeOf().n + " · try another?", 2e3));
}
function resetLook36() {
  (Object.assign(prefs, JSON.parse(JSON.stringify(LOOK_DEF36)), {
    theme: "cyber",
    bgMode: "deep",
    bgFx: "grid",
    glow: 2,
    corners: "round",
    font: "rajdhani",
    headFont: "orbitron",
    uiScale: 100,
    navLabels: "all",
    playerStyle: "minimal",
    specBar: !0,
    calm: !1,
  }),
    savePrefs(),
    applyFx(),
    applyTheme(),
    renderSettings(),
    toast("Appearance reset", 1800));
}
function preview36() {
  const e = P.cur || { title: "Midnight City", artist: "M83", thumb: "" };
  return `<div class="pv36"><div class="pvh36"><span class="pvlogo36">TUNEBOX</span><span class="pvd36"></span></div>\n    <div class="row pvrow36">${artHTML(e)}<div class="meta"><div class="t">${esc(e.title)}</div><div class="s"><span>${esc(e.artist || "")}</span></div></div><button class="ib">${ICON.more}</button></div>\n    <div class="pvseek36 seek"><div class="track"></div><div class="fill" style="width:42%"></div><div class="knob" style="left:42%"></div></div>\n    <div class="pvbtns36"><span class="chip on">Chip</span><span class="btn small">Button</span><span class="pvplay36 play">${ICON.play}</span></div></div>`;
}
((renderHome = function () {
  const e = _renderHome36.apply(this, arguments);
  try {
    const t = $("#homeOut .home7");
    if (!t) return e;
    const o = t.querySelector(".greet7");
    o && (o.style.display = (prefs.homeHide || []).includes("greet") ? "none" : "");
    const s = sections36(t),
      n = prefs.homeOrder || [];
    if (n.length) {
      const e = new Map();
      let o = -1;
      s.forEach((t) => {
        const s = n.indexOf(t.dataset.sec36);
        ((o = s >= 0 ? 10 * s : o + 1), e.set(t, o));
      });
      const a = s.slice().sort((t, o) => e.get(t) - e.get(o));
      let r = s[0] ? s[0].previousElementSibling : null;
      a.forEach((e) => {
        (r ? r.after(e) : t.prepend(e), (r = e));
      });
    }
    s.forEach((e) => {
      (prefs.homeHide || []).includes(e.dataset.sec36) && (e.style.display = "none");
    });
  } catch (e) {
    log("home layout", e.message);
  }
  return e;
}),
  (window.homeSheet36 = homeSheet36),
  (window.lookCode36 = lookCode36),
  (window.applyLookCode36 = applyLookCode36));
const _ITEMS36 = ITEMS;
((ITEMS = function () {
  const e = _ITEMS36(),
    at = (t, o) => {
      const s = e.findIndex((e) => e.id === t && "look" === e.cat);
      e.splice(s >= 0 ? s + 1 : e.length, 0, ...o.map((e) => Object.assign({ cat: "look" }, e)));
    },
    A = () => applyTheme(),
    t = e.find((e) => "font" === e.id);
  t &&
    (t.options = [
      ["rajdhani", "Rajdhani"],
      ["system", "System"],
      ["rounded", "Rounded"],
      ["serif", "Serif"],
      ["condensed", "Condensed"],
      ["techmono", "Tech mono"],
      ["mono", "Monospace"],
    ]);
  const o = e.find((e) => "headFont" === e.id);
  o &&
    (o.options = [
      ["orbitron", "Orbitron"],
      ["body", "Same as text"],
      ["techmono", "Tech mono"],
      ["rounded", "Rounded"],
      ["serif", "Serif"],
      ["condensed", "Condensed"],
      ["sysbold", "System"],
    ]);
  const s = e.find((e) => "bgFx" === e.id);
  s &&
    (s.options = [
      ["grid", "Grid & stars"],
      ["aurora", "Aurora"],
      ["stars", "Stars only"],
      ["waves", "Waves"],
      ["cover", "Album art"],
      ["plain", "Plain"],
    ]);
  const n = e.findIndex((e) => "look" === e.cat);
  return (
    n >= 0 &&
      e.splice(
        n,
        0,
        { cat: "look", sec: "Preview" },
        { cat: "look", id: "pv36", type: "custom", title: "Preview", html: preview36, kw: "preview look" },
      ),
    at("glow", [
      { sec: "Colors" },
      {
        id: "dynColor",
        type: "select",
        title: "App colors",
        desc: "From the album cover = the whole app takes the colors of the song that's playing",
        options: [
          ["theme", "From the theme"],
          ["cover", "From the album cover"],
        ],
        apply: () => {
          ((DYN36.key = ""), refreshCover36(), A());
        },
        kw: "dynamic material you album color accent",
      },
      {
        id: "accentSat",
        type: "slider",
        title: "Color intensity",
        min: 50,
        max: 130,
        step: 5,
        fmt: (e) => e + "%",
        apply: A,
        kw: "saturation vivid muted pastel",
      },
      {
        id: "nightMode",
        type: "select",
        title: "Night schedule",
        desc: "Changes the background by the time of day (8 PM – 7 AM is night)",
        options: [
          ["off", "Off"],
          ["amoled", "Pure black at night"],
          ["dimday", "Dim during the day"],
        ],
        apply: A,
        kw: "dark schedule auto night time",
      },
      {
        id: "bgStrength",
        type: "slider",
        title: "Background strength",
        desc: "How strong the background effect is",
        min: 0,
        max: 100,
        step: 10,
        fmt: (e) => (e ? e + "%" : "Off"),
        apply: A,
        kw: "wallpaper opacity",
      },
      {
        id: "panels",
        type: "select",
        title: "Panels",
        desc: "Glass blurs what's behind cards and bars",
        options: [
          ["default", "Default"],
          ["glass", "Glass"],
          ["solid", "Solid"],
        ],
        apply: A,
        kw: "blur frosted transparent",
      },
    ]),
    at("headFont", [
      {
        id: "weight",
        type: "select",
        title: "Text weight",
        options: [
          ["normal", "Regular"],
          ["bold", "Bold"],
        ],
        apply: A,
        kw: "bold font thickness",
      },
      {
        id: "density",
        type: "select",
        title: "List spacing",
        options: [
          ["compact", "Compact"],
          ["normal", "Comfortable"],
          ["spacious", "Spacious"],
        ],
        apply: A,
        kw: "density padding rows compact",
      },
      {
        id: "artShape",
        type: "select",
        title: "Artwork shape",
        desc: "Song and album pictures in lists",
        options: [
          ["rounded", "Rounded"],
          ["square", "Square"],
          ["circle", "Circle"],
        ],
        apply: A,
        kw: "cover thumbnail round",
      },
    ]),
    at("startView", [
      { sec: "Home, header & tab bar" },
      {
        id: "homeEdit36",
        type: "button",
        title: "Customize Home",
        desc: () => {
          const e = (prefs.homeHide || []).length;
          return e
            ? plural(e, "section") + " hidden" + ((prefs.homeOrder || []).length ? " · custom order" : "")
            : (prefs.homeOrder || []).length
              ? "Custom order"
              : "Show, hide and move sections";
        },
        btn: "Edit",
        run: () => {
          (show("home"), setTimeout(homeSheet36, 120));
        },
        kw: "home sections order hide layout",
      },
      {
        id: "logoStyle",
        type: "select",
        title: "Logo",
        options: [
          ["glitch", "Glitch"],
          ["static", "Still"],
          ["plain", "Plain text"],
          ["hidden", "Hidden"],
        ],
        apply: A,
        kw: "header title",
      },
      {
        id: "sysLine",
        type: "toggle",
        title: "Status line under the logo",
        desc: "The SYS://AUDIO.CORE line",
        apply: A,
      },
      {
        id: "navStyle",
        type: "select",
        title: "Tab bar style",
        options: [
          ["classic", "Classic"],
          ["floating", "Floating"],
          ["minimal", "Minimal"],
        ],
        apply: A,
        kw: "navigation bottom bar pill",
      },
      {
        id: "miniStyle",
        type: "select",
        title: "Mini player",
        options: [
          ["card", "Card"],
          ["bar", "Full-width bar"],
          ["compact", "Compact"],
        ],
        apply: A,
        kw: "mini player bottom",
      },
      { id: "miniProg", type: "toggle", title: "Progress line on the mini player", apply: A },
    ]),
    at("specBar", [
      {
        id: "playerBg",
        type: "select",
        title: "Player background",
        options: [
          ["theme", "Theme"],
          ["cover", "Blurred album art"],
          ["colors", "Album colors"],
          ["black", "Black"],
        ],
        apply: () => {
          ((DYN36.key = ""), refreshCover36(), A());
        },
        kw: "now playing background blur",
      },
      {
        id: "coverSize",
        type: "select",
        title: "Cover size",
        options: [
          ["s", "Small"],
          ["m", "Medium"],
          ["l", "Large"],
        ],
        apply: () => {
          A();
          try {
            fitStage7();
          } catch (e) {}
        },
        kw: "artwork big",
      },
      {
        id: "coverShape",
        type: "select",
        title: "Cover shape",
        desc: "For the Clean player style",
        options: [
          ["rounded", "Rounded"],
          ["square", "Square"],
          ["circle", "Circle"],
        ],
        apply: A,
        kw: "artwork round",
      },
      {
        id: "seekStyle",
        type: "select",
        title: "Progress bar",
        options: [
          ["line", "Line"],
          ["thick", "Thick"],
          ["pill", "Pill"],
          ["neon", "Neon"],
          ["minimal", "Minimal (no knob)"],
        ],
        apply: A,
        kw: "seek bar slider timeline",
      },
      {
        id: "playStyle",
        type: "select",
        title: "Play button",
        options: [
          ["default", "Theme"],
          ["circle", "Circle"],
          ["soft", "Soft"],
          ["outline", "Outline"],
        ],
        apply: A,
        kw: "play pause button",
      },
      {
        id: "timeMode",
        type: "select",
        title: "Time display",
        options: [
          ["total", "Elapsed · total"],
          ["remaining", "Elapsed · remaining"],
        ],
        apply: A,
        kw: "remaining countdown duration",
      },
      {
        id: "upNext",
        type: "toggle",
        title: "Show “Up next”",
        desc: "The next song, under the player buttons",
        apply: A,
        kw: "next song queue",
      },
      {
        id: "pbtn36",
        type: "button",
        title: "Player buttons",
        desc: () =>
          PBTN36.filter(
            ([e]) =>
              (prefs.pbtnShow || []).includes(e) || (!isX2_36(e) && !(prefs.pbtnHide || []).includes(e)),
          ).length +
          " of " +
          PBTN36.length +
          " shown",
        btn: "Choose",
        run: pbtnSheet36,
        kw: "lyrics queue sleep shortcuts buttons",
      },
    ]),
    at("fastBoot", [
      {
        id: "contrast",
        type: "toggle",
        title: "High contrast",
        desc: "Brighter text and clearer edges",
        apply: A,
        kw: "accessibility readability",
      },
      {
        id: "reduceTransp",
        type: "toggle",
        title: "Reduce transparency",
        desc: "Solid backgrounds instead of see-through ones",
        apply: A,
        kw: "accessibility blur",
      },
      {
        id: "bigTargets",
        type: "toggle",
        title: "Bigger buttons",
        desc: "Easier to tap",
        apply: A,
        kw: "accessibility touch size",
      },
      { sec: "Your look" },
      {
        id: "surprise36",
        type: "button",
        title: "Surprise me",
        desc: "A random theme, fonts and styles",
        btn: "Shuffle",
        run: surprise36,
        kw: "random",
      },
      {
        id: "share36",
        type: "button",
        title: "Share your look",
        desc: "Send your theme and styles to a friend as a code",
        btn: "Share",
        run: shareLook36,
        kw: "export theme code",
      },
      {
        id: "import36",
        type: "button",
        title: "Import a look",
        desc: "Paste a look code from a friend",
        btn: "Import",
        ghost: !0,
        run: importLook36,
        kw: "theme code",
      },
      {
        id: "reset36",
        type: "button",
        title: "Reset appearance",
        btn: "Reset",
        ghost: !0,
        run: resetLook36,
        kw: "default",
      },
    ]),
    e
  );
}),
  applyLook36());
