Object.assign(
  prefs,
  Object.assign(
    {
      bgMode: "deep",
      bgFx: "grid",
      glow: 2,
      corners: "round",
      font: "rajdhani",
      headFont: "orbitron",
      uiScale: 100,
      playerStyle: "disc",
      specBar: !0,
      navLabels: "all",
      startView: "search",
      calm: !1,
      fastBoot: !1,
      resume: !0,
      fadePause: !0,
      autoplay: !0,
      mono: !1,
      balance: 0,
      lyrSize: "m",
      lyrLine: !0,
      dataSaver: !1,
      icy: !0,
      scanPoll: 10,
      alertsOn: !0,
      podNotify: !0,
      dlNotify: !0,
      haptics: !0,
      shakeSens: "med",
      customTheme: { c1: "0,240,255", c2: "255,43,214", c3: "122,92,255", bg: "#05070d" },
    },
    load("prefs", {}),
  ),
);
const VERSION = "9.40.1",
  THEMES2 = {
    cyber: { n: "Cyberpunk", c1: "0,240,255", c2: "255,43,214", c3: "122,92,255", bg: "#05070d" },
    synth: { n: "Synthwave", c1: "255,159,67", c2: "255,56,163", c3: "140,82,255", bg: "#0d0614" },
    aurora: { n: "Aurora", c1: "64,255,190", c2: "130,120,255", c3: "40,200,255", bg: "#03090d" },
    ocean: { n: "Deep Ocean", c1: "40,170,255", c2: "0,230,210", c3: "30,90,220", bg: "#020812" },
    sunset: { n: "Sunset", c1: "255,170,90", c2: "255,80,120", c3: "170,70,200", bg: "#100608" },
    sakura: {
      n: "Sakura",
      c1: "255,170,205",
      c2: "255,105,160",
      c3: "200,150,255",
      bg: "#0e070b",
      text: "#fff0f6",
      muted: "#b08ea0",
    },
    matrix: {
      n: "Matrix",
      c1: "57,255,136",
      c2: "0,190,90",
      c3: "120,255,180",
      bg: "#020805",
      text: "#d9ffe6",
      muted: "#5f9a76",
    },
    toxic: { n: "Toxic", c1: "190,255,40", c2: "255,226,0", c3: "60,220,90", bg: "#060802" },
    ice: { n: "Ice", c1: "140,220,255", c2: "200,235,255", c3: "90,140,255", bg: "#050a12" },
    royal: { n: "Royal", c1: "185,125,255", c2: "255,200,90", c3: "110,70,220", bg: "#08050f" },
    crimson: { n: "Crimson", c1: "255,59,92", c2: "255,140,60", c3: "200,30,60", bg: "#0c0406" },
    ember: { n: "Ember", c1: "255,120,40", c2: "255,60,50", c3: "255,185,70", bg: "#0c0503" },
    gold: { n: "Gold", c1: "255,200,80", c2: "255,140,40", c3: "200,160,90", bg: "#0a0804", text: "#fff6e0" },
    vapor: { n: "Vapor", c1: "120,255,230", c2: "255,120,220", c3: "180,140,255", bg: "#0b0716" },
    mono: {
      n: "Monochrome",
      c1: "232,238,246",
      c2: "150,160,176",
      c3: "112,120,134",
      bg: "#060708",
      muted: "#8a929e",
    },
  },
  themeOf = () =>
    "custom" === prefs.theme
      ? Object.assign({ n: "Custom" }, prefs.customTheme)
      : THEMES2[prefs.theme] || THEMES2.cyber,
  hex2rgb = (e) => {
    3 === (e = String(e).replace("#", "")).length && (e = e.replace(/./g, (e) => e + e));
    const t = parseInt(e, 16);
    return [(t >> 16) & 255, (t >> 8) & 255, 255 & t];
  },
  rgb2hex = (e) =>
    "#" +
    e
      .map((e) =>
        Math.round(Math.max(0, Math.min(255, e)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join(""),
  mixHex = (e, t, s) => {
    const a = hex2rgb(e),
      i = hex2rgb(t);
    return rgb2hex(a.map((e, t) => e + (i[t] - e) * s));
  };
function hsl2rgb(e, t, s) {
  s /= 100;
  const k = (t) => (t + e / 30) % 12,
    a = (t /= 100) * Math.min(s, 1 - s),
    f = (e) => s - a * Math.max(-1, Math.min(k(e) - 3, Math.min(9 - k(e), 1)));
  return [f(0), f(8), f(4)].map((e) => Math.round(255 * e));
}
const FONTS = {
  rajdhani: "Rajdhani,system-ui,sans-serif",
  system: "system-ui,Roboto,'Segoe UI',sans-serif",
  mono: "Mono,ui-monospace,monospace",
};
function themeVars() {
  const e = themeOf();
  let t = e.bg || "#05070d";
  return (
    "amoled" === prefs.bgMode ? (t = "#000000") : "dim" === prefs.bgMode && (t = mixHex(t, "#1c2436", 0.42)),
    {
      "--c1": e.c1,
      "--c2": e.c2,
      "--c3": e.c3,
      "--bgc": t,
      "--text": e.text || "#e6f6ff",
      "--muted": e.muted || "#7f93ad",
      "--body": FONTS[prefs.font] || FONTS.rajdhani,
      "--head":
        "body" === prefs.headFont ? FONTS[prefs.font] || FONTS.rajdhani : "Orbitron,system-ui,sans-serif",
      "--z": String(Math.max(0.8, Math.min(1.3, (+prefs.uiScale || 100) / 100))),
    }
  );
}
function themeAttrs() {
  return {
    glow: String(prefs.glow),
    corners: prefs.corners,
    bgfx: "full" === prefs.fx ? prefs.bgFx : "plain",
    nav: prefs.navLabels,
    player: prefs.playerStyle,
    lyr: prefs.lyrSize,
    spec: prefs.specBar ? "on" : "off",
    lyrline: prefs.lyrLine ? "on" : "off",
  };
}
applyTheme = function () {
  const e = document.body,
    t = themeVars(),
    s = themeAttrs();
  delete e.dataset.theme;
  for (const [s, a] of Object.entries(t)) e.style.setProperty(s, a);
  for (const [t, a] of Object.entries(s)) e.dataset[t] = a;
  (e.classList.toggle("calm", !!prefs.calm), (document.documentElement.style.background = t["--bgc"]));
  try {
    (store.setItem(
      "themeVars",
      Object.entries(t)
        .map(([e, t]) => e + ":" + t)
        .join(";"),
    ),
      store.setItem("themeAttrs", JSON.stringify(s)));
  } catch (e) {}
  (stars.restart && stars.restart(),
    $("#full").classList.contains("open") && (spec.stop(), spec.start()),
    tint(P.cur),
    setTimeout(() => dispatchEvent(new Event("resize")), 30),
    "function" == typeof applyPlayerStyle && applyPlayerStyle());
};
const _applyFx51 = applyFx;
function themeGridHTML() {
  const card = (e, t) => {
    const s = t.bg || "#05070d";
    return `<button class="tcard51 ${prefs.theme === e ? "on" : ""}" data-theme51="${e}" style="--a:rgb(${t.c1});--b:rgb(${t.c2});--c:rgb(${t.c3});--g:${s}">\n      <span class="tprev"><i class="tbar"></i><i class="trow"></i><i class="trow s"></i><i class="tbtn"></i><i class="tdot"></i></span><span class="tname">${esc(t.n)}</span></button>`;
  };
  return `<div class="tgrid51">${Object.entries(THEMES2)
    .map(([e, t]) => card(e, t))
    .join("")}${card("custom", Object.assign({ n: "Custom ✎" }, prefs.customTheme))}</div>`;
}
applyFx = function () {
  (_applyFx51(),
    "full" !== prefs.fx || ("plain" !== prefs.bgFx && "aurora" !== prefs.bgFx) || stars.stop(),
    (document.body.dataset.bgfx = "full" === prefs.fx ? prefs.bgFx : "plain"));
};
const HUES = [0, 20, 38, 55, 90, 140, 170, 190, 210, 235, 265, 290, 320, 340];
function customThemeSheet() {
  const e = prefs.customTheme,
    row = (t, s) =>
      `<div class="ce51"><div class="ceh"><b>${s}</b><span class="sw" style="background:rgb(${e[t]})"></span></div>\n    <div class="swrow">${HUES.map(
        (e) => {
          const s = hsl2rgb(e, 95, 60).join(",");
          return `<button data-ce="${t}" data-rgb="${s}" style="background:rgb(${s})"></button>`;
        },
      ).join(
        "",
      )}<button data-ce="${t}" data-rgb="235,240,248" style="background:#ebf0f8"></button></div>\n    <input type="range" min="0" max="359" value="${rgbHue(e[t])}" data-ceh="${t}" class="huebar"></div>`;
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Custom theme</div><div class="s">Pick three accent colors and a background · changes apply live</div></div></div>\n    <div style="padding:0 14px 14px">${row("c1", "Main accent")}${row("c2", "Second accent")}${row("c3", "Depth color")}\n    <div class="ce51"><div class="ceh"><b>Background</b></div><div class="swrow">${["#05070d", "#000000", "#0b0716", "#020812", "#0c0406", "#060802", "#101418", "#0e070b"].map((t) => `<button data-cebg="${t}" style="background:${t};border-color:${e.bg === t ? "var(--cyan)" : "rgba(255,255,255,.2)"}"></button>`).join("")}</div></div>\n    <div class="row2" style="margin-top:12px"><button class="btn ghost small" data-o="reset">Reset</button><button class="btn small" data-o="done" style="margin-left:auto">Done</button></div></div>`,
    (e) =>
      "reset" === e
        ? ((prefs.customTheme = { c1: "0,240,255", c2: "255,43,214", c3: "122,92,255", bg: "#05070d" }),
          savePrefs(),
          applyTheme(),
          setTimeout(customThemeSheet, 50),
          !0)
        : "done" !== e || (renderSettings(), !1),
  );
  const t = $("#sheet"),
    set = (e, s) => {
      ((prefs.customTheme[e] = s), (prefs.theme = "custom"), savePrefs(), applyTheme());
      const a = t.querySelector(`[data-ce="${e}"]`);
      if (a) {
        const e = a.closest(".ce51").querySelector(".sw");
        e && (e.style.background = "rgb(" + s + ")");
      }
    };
  (t.addEventListener("click", (e) => {
    const t = e.target.closest("[data-ce]");
    if (t) {
      set(t.dataset.ce, t.dataset.rgb);
      const e = t.closest(".ce51").querySelector(".huebar");
      return void (e && (e.value = rgbHue(t.dataset.rgb)));
    }
    const s = e.target.closest("[data-cebg]");
    s &&
      ((prefs.customTheme.bg = s.dataset.cebg),
      (prefs.theme = "custom"),
      savePrefs(),
      applyTheme(),
      $$("[data-cebg]").forEach(
        (e) => (e.style.borderColor = e === s ? "var(--cyan)" : "rgba(255,255,255,.2)"),
      ));
  }),
    (t.oninput = (e) => {
      const t = e.target.closest("[data-ceh]");
      t && set(t.dataset.ceh, hsl2rgb(+t.value, 95, 60).join(","));
    }));
}
function rgbHue(e) {
  const [t, s, a] = String(e)
      .split(",")
      .map((e) => +e / 255),
    i = Math.max(t, s, a),
    o = i - Math.min(t, s, a);
  if (!o) return 0;
  let n = i === t ? ((s - a) / o) % 6 : i === s ? (a - t) / o + 2 : (t - s) / o + 4;
  return Math.round((60 * n + 360) % 360);
}
const ICO = {
    look: "M12 3a9 9 0 000 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16a5 5 0 005-5c0-4.42-4.03-8-9-8zm-5.5 9a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm3-4a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm5 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm3 4a1.5 1.5 0 110-3 1.5 1.5 0 010 3z",
    play: "M12 2a10 10 0 100 20 10 10 0 000-20zm-2 14.5v-9l6 4.5-6 4.5z",
    audio:
      "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z",
    lyrics:
      "M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z",
    dl: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
    lib: "M20 2H8a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2zm-2 5h-3v5.5a2.5 2.5 0 11-1-2V5h4v2zM4 6H2v14a2 2 0 002 2h14v-2H4V6z",
    radio:
      "M3.24 6.15A2 2 0 002 8v12a2 2 0 002 2h16a2 2 0 002-2V8a2 2 0 00-2-2H8.3l8.26-3.34L15.88 1 3.24 6.15zM7 20a3 3 0 110-6 3 3 0 010 6zm13-8h-2v-2h-2v2H4V8h16v4z",
    gest: "M9 11.24V7.5a2.5 2.5 0 015 0v3.74c1.21-.81 2-2.18 2-3.74a4.5 4.5 0 00-9 0c0 1.56.79 2.93 2 3.74zm9.84 4.63l-4.54-2.26a1.3 1.3 0 00-.54-.11H13v-6a1.5 1.5 0 00-3 0v10.74l-3.43-.72a1.12 1.12 0 00-1.03 1.89l4.66 4.66c.27.27.65.43 1.06.43h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27a1.5 1.5 0 00-.4-1.08z",
    notif:
      "M12 22a2 2 0 002-2h-4a2 2 0 002 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4a1.5 1.5 0 00-3 0v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z",
    net: "M12 2a10 10 0 100 20 10 10 0 000-20zm6.93 6h-2.95a15.65 15.65 0 00-1.38-3.56A8.03 8.03 0 0118.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14A8.2 8.2 0 014 12c0-.69.1-1.36.26-2h3.38a16.5 16.5 0 000 4H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.99 7.99 0 015.08 16zm2.95-8H5.08a7.99 7.99 0 014.33-3.56A15.65 15.65 0 008.03 8zM12 19.96A14.1 14.1 0 0110.09 16h3.82A14.1 14.1 0 0112 19.96zM14.34 14H9.66a14.7 14.7 0 010-4h4.68a14.7 14.7 0 010 4zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 01-4.33 3.56zM16.36 14a16.5 16.5 0 000-4h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z",
    data: "M19.35 10.04A7.49 7.49 0 0012 4C9.11 4 6.6 5.64 5.35 8.04A5.99 5.99 0 000 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z",
    adv: "M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z",
    about: "M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
  },
  svgI = (e) => `<svg viewBox="0 0 24 24"><path d="${ICO[e]}"/></svg>`,
  opts = (e) => e.map((e) => (Array.isArray(e) ? e : [e, e])),
  REGIONS = [
    "US",
    "GB",
    "CA",
    "AU",
    "NZ",
    "IE",
    "IN",
    "PK",
    "BD",
    "PH",
    "ID",
    "MY",
    "SG",
    "TH",
    "VN",
    "JP",
    "KR",
    "TW",
    "HK",
    "DE",
    "FR",
    "ES",
    "IT",
    "NL",
    "BE",
    "SE",
    "NO",
    "DK",
    "FI",
    "PL",
    "PT",
    "TR",
    "RU",
    "UA",
    "BR",
    "MX",
    "AR",
    "CO",
    "CL",
    "PE",
    "NG",
    "GH",
    "KE",
    "ZA",
    "EG",
    "SA",
    "AE",
    "IL",
  ],
  reloadAsk = async (e) => {
    (await dialog(
      "RESTART NEEDED",
      null,
      "Restart now",
      e || "This change takes effect after Tunebox reloads. Reload now? Playback will stop.",
    )) && location.reload();
  },
  fmtPct = (e) => e + "%";
function CATS() {
  const e = themeOf();
  return [
    {
      id: "look",
      name: "Appearance",
      sum: () =>
        e.n +
        " · " +
        { deep: "Deep", dim: "Dim", amoled: "AMOLED" }[prefs.bgMode] +
        " · " +
        ["No glow", "Soft glow", "Glow", "Neon"][prefs.glow],
    },
    {
      id: "play",
      name: "Playback",
      sum: () =>
        [
          prefs.crossfade ? "Crossfade " + prefs.crossfade + "s" : prefs.gapless ? "Gapless" : "",
          prefs.smartShuffle ? "Smart shuffle" : "",
          prefs.autoplay ? "Autoplay" : "",
        ]
          .filter(Boolean)
          .join(" · ") || "Default",
    },
    {
      id: "audio",
      name: "Audio & EQ",
      sum: () =>
        ("enhanced" === prefs.engine ? "Enhanced" : "Compatibility") +
        " · " +
        (prefs.eqOn ? "EQ " + prefs.eqPreset : "EQ off") +
        (prefs.mono ? " · Mono" : ""),
    },
    {
      id: "lyrics",
      name: "Lyrics & video",
      sum: () =>
        (prefs.autoLyrics ? "Auto lyrics" : "Lyrics manual") +
        (prefs.trOn ? " · Translate " + prefs.trLang.toUpperCase() : "") +
        " · " +
        prefs.videoQ +
        "p",
    },
    {
      id: "dl",
      name: "Downloads",
      sum: () =>
        ({ high: "High", medium: "Medium", low: "Low" })[prefs.quality] +
        " · " +
        ("opus" === prefs.fmt ? "Opus" : "M4A") +
        (prefs.wifiOnly ? " · Wi-Fi only" : ""),
    },
    {
      id: "lib",
      name: "Library & storage",
      sum: () =>
        library.length +
        " songs · " +
        fmtBytes(library.reduce((e, t) => e + (t.external ? 0 : t.size || 0), 0)),
    },
    {
      id: "radio",
      name: "Radio & scanner",
      sum: () =>
        (radioLoc ? [radioLoc.city, radioLoc.cc].filter(Boolean).join(", ") : "Location not set") +
        (scanWatch.length ? " · " + scanWatch.length + " alerts" : ""),
    },
    {
      id: "gest",
      name: "Gestures & controls",
      sum: () =>
        [
          prefs.swipe ? "Swipes" : "",
          prefs.dblLike ? "Double-tap" : "",
          prefs.shake ? "Shake" : "",
          prefs.haptics ? "Haptics" : "",
        ]
          .filter(Boolean)
          .join(" · ") || "Off",
    },
    {
      id: "notif",
      name: "Notifications & alarm",
      sum: () =>
        (alarm.on
          ? "Alarm " + String(alarm.hh).padStart(2, "0") + ":" + String(alarm.mm).padStart(2, "0")
          : "Alarm off") +
        " · " +
        [prefs.alertsOn, prefs.podNotify, prefs.dlNotify].filter(Boolean).length +
        " alert types",
    },
    {
      id: "net",
      name: "Network & sources",
      sum: () =>
        "Region " +
        prefs.gl +
        (prefs.dataSaver ? " · Data saver" : "") +
        (prefs.fallback ? " · Backup servers" : ""),
    },
    { id: "data", name: "Backup & data", sum: () => "Backup, restore, reset" },
    { id: "adv", name: "Advanced", sum: () => "Log, diagnostics, device info" },
    { id: "about", name: "About", sum: () => "Tunebox v9.39.2 · credits" },
  ];
}
function ITEMS() {
  const e = [],
    add = (t, s) => s.forEach((s) => e.push(Object.assign({ cat: t }, s)));
  return (
    add("look", [
      { sec: "Theme" },
      {
        id: "themes",
        type: "custom",
        title: "Theme",
        kw: "color colour accent palette",
        html: themeGridHTML,
      },
      {
        id: "customEdit",
        type: "button",
        title: "Custom colors",
        desc: "Build your own theme from three accent colors",
        btn: "Edit",
        run: customThemeSheet,
        kw: "color picker",
      },
      {
        id: "bgMode",
        type: "select",
        title: "Background",
        desc: "AMOLED uses pure black — saves battery on OLED screens",
        options: [
          ["deep", "Deep (theme)"],
          ["dim", "Dim"],
          ["amoled", "AMOLED black"],
        ],
        apply: applyTheme,
        kw: "dark black oled",
      },
      {
        id: "bgFx",
        type: "select",
        title: "Background effect",
        options: [
          ["grid", "Grid & stars"],
          ["aurora", "Aurora"],
          ["stars", "Stars only"],
          ["plain", "Plain"],
        ],
        apply: () => {
          (applyFx(), applyTheme());
        },
        kw: "animation wallpaper",
      },
      {
        id: "fx",
        type: "toggle",
        title: "Animated effects",
        desc: "Moving backgrounds, spinning disc and glitch logo",
        get: () => "full" === prefs.fx,
        set: (e) => (prefs.fx = e ? "full" : "lite"),
        apply: () => {
          (applyFx(), applyTheme());
        },
        kw: "performance battery lite",
      },
      {
        id: "glow",
        type: "select",
        title: "Glow",
        num: !0,
        options: [
          [0, "Off"],
          [1, "Soft"],
          [2, "Normal"],
          [3, "Neon"],
        ],
        apply: applyTheme,
        kw: "neon shadow",
      },
      { sec: "Layout & text" },
      {
        id: "corners",
        type: "select",
        title: "Corners",
        options: [
          ["round", "Rounded"],
          ["soft", "Extra round"],
          ["sharp", "Sharp"],
        ],
        apply: applyTheme,
        kw: "shape radius",
      },
      {
        id: "font",
        type: "select",
        title: "Text font",
        options: [
          ["rajdhani", "Rajdhani"],
          ["system", "System"],
          ["mono", "Monospace"],
        ],
        apply: applyTheme,
        kw: "typeface",
      },
      {
        id: "headFont",
        type: "select",
        title: "Heading font",
        options: [
          ["orbitron", "Orbitron"],
          ["body", "Same as text"],
        ],
        apply: applyTheme,
        kw: "typeface logo title",
      },
      {
        id: "uiScale",
        type: "slider",
        title: "Interface size",
        desc: "Makes lists, text and buttons bigger or smaller",
        min: 85,
        max: 125,
        step: 5,
        fmt: fmtPct,
        live: !1,
        apply: applyTheme,
        kw: "zoom text size accessibility font size",
      },
      {
        id: "navLabels",
        type: "select",
        title: "Tab bar labels",
        options: [
          ["all", "Always"],
          ["active", "Selected tab"],
          ["none", "Icons only"],
        ],
        apply: applyTheme,
        kw: "navigation bottom",
      },
      {
        id: "startView",
        type: "select",
        title: "Open Tunebox on",
        options: [
          ["home", "Home"],
          ["search", "Search"],
          ["discover", "Radio"],
          ["library", "Your Library"],
          ["last", "Where I left off"],
        ],
        kw: "start launch default tab",
      },
      { sec: "Player" },
      {
        id: "playerStyle",
        type: "select",
        title: "Now-playing style",
        desc: "Clean shows the album cover big, with song details below",
        options: [
          ["minimal", "Clean (album cover)"],
          ["cover", "Cover with rings"],
          ["disc", "Spinning disc"],
        ],
        apply: () => applyTheme(),
        kw: "vinyl artwork full player",
      },
      {
        id: "tint",
        type: "toggle",
        title: "Album color tint",
        desc: "Tint the player with the cover's colors",
        apply: () => tint(P.cur),
      },
      {
        id: "specBar",
        type: "toggle",
        title: "Spectrum under the cover",
        apply: applyTheme,
        kw: "visualizer bars",
      },
      { sec: "Comfort" },
      {
        id: "calm",
        type: "toggle",
        title: "Reduce motion",
        desc: "Turns off sliding, fading and spinning animations",
        apply: applyTheme,
        kw: "accessibility animation",
      },
      {
        id: "fastBoot",
        type: "toggle",
        title: "Quick start",
        desc: "Skip the loading animation when Tunebox opens",
        kw: "boot splash loading screen intro",
      },
    ]),
    add("play", [
      { sec: "Flow" },
      {
        id: "resume",
        type: "toggle",
        title: "Resume where you left off",
        desc: "Reopen with your last queue and position, paused",
        kw: "restore session continue",
      },
      {
        id: "autoplay",
        type: "toggle",
        title: "Autoplay similar songs",
        desc: "When your queue ends, keep going with a radio of the last song",
        kw: "endless queue end radio",
      },
      {
        id: "fadePause",
        type: "toggle",
        title: "Smooth pause & resume",
        desc: "Quick fade instead of a hard stop",
        kw: "fade",
      },
      {
        id: "crossfade",
        type: "slider",
        title: "Crossfade",
        desc: "Blend the end of one song into the next (needs Enhanced audio)",
        min: 0,
        max: 12,
        step: 1,
        fmt: (e) => (e ? e + " s" : "Off"),
        kw: "mix transition",
      },
      {
        id: "gapless",
        type: "toggle",
        title: "Gapless playback",
        desc: "Preload the next song for no pause between tracks",
      },
      { sec: "Shuffle" },
      {
        id: "smartShuffle",
        type: "toggle",
        title: "Smart shuffle",
        desc: "Spreads out artists and favors songs you love",
      },
      {
        id: "smartRecs",
        type: "toggle",
        title: "Shuffle recommendations",
        desc: "Slip in a new similar song every few tracks (streams)",
      },
      { sec: "More" },
      {
        id: "speedOpen",
        type: "button",
        title: "Speed & pitch",
        desc: () => spdLabel() + (prefs.keepPitch ? " · pitch kept" : " · pitch shifted"),
        btn: "Open",
        run: speedSheet,
        kw: "nightcore slowed tempo",
      },
      {
        id: "sleepOpen",
        type: "button",
        title: "Sleep timer",
        desc: () => ("Sleep" === en69($("#sleepLbl")) ? "Off" : $("#sleepLbl").textContent),
        btn: "Set",
        run: sleepSheet,
      },
      {
        id: "noiseOpen",
        type: "button",
        title: "Sleep sounds",
        desc: "Rain, ocean, fan and noise generators",
        btn: "Open",
        run: noiseSheet,
        kw: "white noise rain",
      },
    ]),
    add("audio", [
      { sec: "Engine" },
      {
        id: "engine",
        type: "toggle",
        title: "Enhanced audio",
        desc: "Needed for EQ, leveling, crossfade, karaoke and the real visualizer. Turn off if songs play silently.",
        get: () => "enhanced" === prefs.engine,
        set: (e) => (prefs.engine = e ? "enhanced" : "basic"),
        apply: () => reloadAsk(),
        kw: "web audio compatibility",
      },
      {
        id: "eqOpen",
        type: "button",
        title: "Equalizer",
        desc: () => (prefs.eqOn ? prefs.eqPreset + " · bass +" + (prefs.bass || 0) + " dB" : "Off"),
        btn: "Open",
        run: eqSheet,
        kw: "bass boost treble preset",
      },
      {
        id: "level",
        type: "toggle",
        title: "Volume leveling",
        desc: "Evens out loud and quiet songs",
        apply: () => {
          (ENG.applyLeveler(), ENG.renorm(P.cur));
        },
        kw: "normalize loudness replaygain",
      },
      { id: "viz", type: "toggle", title: "Real visualizer", desc: "Spectrum bars follow the actual sound" },
      { sec: "Accessibility" },
      {
        id: "mono",
        type: "toggle",
        title: "Mono audio",
        desc: "Play both channels in each ear — good with one earbud",
        apply: () => {
          ENG.applySpatial() || toast("Needs Enhanced audio");
        },
        kw: "hearing earbud",
      },
      {
        id: "balance",
        type: "slider",
        title: "Left / right balance",
        min: -100,
        max: 100,
        step: 5,
        store: (e) => e / 100,
        load: (e) => Math.round(100 * (+e || 0)),
        fmt: (e) => (0 === e ? "Center" : e < 0 ? "L " + -e : "R " + e),
        apply: () => {
          ENG.applySpatial() || toast("Needs Enhanced audio");
        },
        kw: "pan hearing",
      },
    ]),
    add("lyrics", [
      { sec: "Lyrics" },
      {
        id: "autoLyrics",
        type: "toggle",
        title: "Automatic lyrics",
        desc: "Find synced lyrics (LRCLIB, then YouTube Music)",
      },
      {
        id: "dlLyrics",
        type: "toggle",
        title: "Save lyrics with downloads",
        desc: "Stored offline and written into the song file",
      },
      {
        id: "lyrSize",
        type: "select",
        title: "Lyrics text size",
        options: [
          ["s", "Small"],
          ["m", "Medium"],
          ["l", "Large"],
          ["xl", "Extra large"],
        ],
        apply: applyTheme,
        kw: "font",
      },
      {
        id: "lyrLine",
        type: "toggle",
        title: "Current line under the title",
        desc: "Shows the lyric being sung in the player",
        apply: applyTheme,
      },
      {
        id: "trOn",
        type: "toggle",
        title: "Translate lyrics",
        desc: () =>
          "Into " +
          (LANGS.find((e) => e[0] === prefs.trLang) || [0, prefs.trLang])[1] +
          " · uses Google Translate",
        apply: (e) => {
          ((trState.on = e), e && lyr.data ? lyrTranslate() : lyr.render());
        },
        kw: "language",
      },
      {
        id: "trLang",
        type: "select",
        title: "Translation language",
        options: LANGS,
        apply: () => {
          prefs.trOn && lyr.data && lyrTranslate();
        },
      },
      { sec: "Video" },
      {
        id: "videoQ",
        type: "select",
        title: "Video quality",
        desc: "For video mode streaming and saving",
        num: !0,
        options: [
          [240, "240p"],
          [360, "360p"],
          [480, "480p"],
          [720, "720p"],
          [1080, "1080p"],
        ],
      },
    ]),
    add("dl", [
      { sec: "Quality" },
      {
        id: "quality",
        type: "select",
        title: "Audio quality",
        desc: "High ≈ 128–160 kbps · Low ≈ 50–70 kbps",
        options: [
          ["high", "High"],
          ["medium", "Medium"],
          ["low", "Low"],
        ],
        kw: "bitrate",
      },
      {
        id: "fmt",
        type: "select",
        title: "Audio format",
        desc: "M4A plays in every app and gets title, artist and cover · Best quality keeps YouTube's Opus original (sounds best in Tunebox; other apps may not play it)",
        options: [
          ["m4a", "M4A · AAC"],
          ["best", "Best quality · Opus"],
          ["opus", "WEBM · Opus (smaller)"],
        ],
        apply: () => save("fmtChosen23", !0),
      },
      {
        id: "dataSaver",
        type: "toggle",
        title: "Data saver on mobile data",
        desc: "Use low quality for streams and downloads when not on Wi-Fi",
        kw: "cellular metered",
      },
      { sec: "Saving" },
      {
        id: "saveTo",
        type: "select",
        title: "Save to",
        desc: () =>
          "public" === prefs.saveTo
            ? "Music/Tunebox — visible to other apps"
            : "App folder — removed if Tunebox is uninstalled",
        options: [
          ["app", "App folder"],
          ["public", "Music folder"],
        ],
        apply: (e) => {
          "public" === e && ensureStorage();
        },
      },
      {
        id: "tags",
        type: "toggle",
        title: "Write tags & cover art",
        desc: "Title, artist, album, artwork and lyrics inside M4A files",
        kw: "metadata id3",
      },
      {
        id: "wifiOnly",
        type: "toggle",
        title: "Download on Wi-Fi only",
        desc: "Hold downloads while on mobile data",
        apply: () => pump(),
      },
      {
        id: "parallel",
        type: "select",
        title: "Parallel downloads",
        num: !0,
        options: [
          [1, "1"],
          [2, "2"],
          [3, "3"],
          [4, "4"],
        ],
        apply: () => pump(),
      },
      { sec: "Automatic" },
      {
        id: "autoSync",
        type: "toggle",
        title: "Auto-sync playlists",
        desc: "Linked YouTube/Spotify playlists fetch new songs every 6h",
      },
      {
        id: "radioSave",
        type: "toggle",
        title: "Save songs from song radio",
        desc: "Download tracks as radio plays them",
      },
      {
        id: "syncNow",
        type: "button",
        title: "Sync playlists now",
        desc: () => playlists.filter((e) => e.src).length + " linked playlists",
        btn: "Sync",
        ghost: !0,
        run: async () => {
          for (const e of playlists) e.src && (await syncPlaylist(e, !0));
        },
      },
    ]),
    add("lib", [
      { id: "storage", type: "custom", title: "Storage", kw: "space free used", html: storageHTML },
      { sec: "Tidy up" },
      {
        id: "dups",
        type: "button",
        title: "Find duplicates",
        desc: "Same song saved more than once",
        btn: "Scan",
        ghost: !0,
        run: dupSheet,
      },
      {
        id: "move",
        type: "button",
        title: "Move songs to Music folder",
        desc: "Make downloads visible to other apps",
        btn: "Move",
        ghost: !0,
        run: moveToPublic,
      },
      {
        id: "retag",
        type: "button",
        title: "Retag library",
        desc: "Write tags, covers & lyrics into existing M4A files",
        btn: "Run",
        ghost: !0,
        run: retagAll,
      },
      {
        id: "moods",
        type: "button",
        title: "Mood analysis",
        desc: () =>
          library.filter((e) => moods[e.id]).length + "/" + library.length + " songs analyzed for mood mixes",
        btn: "Analyze",
        ghost: !0,
        run: () => analyzeLibrary(!0),
      },
      { sec: "Clear caches" },
      {
        id: "clrHist",
        type: "button",
        title: "Search history",
        desc: () => searchHist.length + " searches",
        btn: "Clear",
        ghost: !0,
        run: () => {
          ((searchHist = []), save("history", searchHist), renderHistory(), toast("Search history cleared"));
        },
      },
      {
        id: "clrLyr",
        type: "button",
        title: "Saved lyrics",
        desc: "Lyrics are fetched again when needed",
        btn: "Clear",
        ghost: !0,
        run: clearLyrics,
      },
      {
        id: "clrSnd",
        type: "button",
        title: "Sleep sound files",
        desc: "Regenerated next time you play one",
        btn: "Clear",
        ghost: !0,
        run: () => {
          (Object.keys(NOISES).forEach(
            (e) => hasNative && Native.deleteFile(musicDir + "/.sounds/" + e + ".wav"),
          ),
            toast("Sleep sounds cleared"));
        },
      },
      {
        id: "clrMap",
        type: "button",
        title: "Map & place cache",
        desc: () => Object.keys(geoCache).length + " places",
        btn: "Clear",
        ghost: !0,
        run: () => {
          ((geoCache = {}), save("geoCache", geoCache), toast("Map cache cleared"));
        },
      },
      {
        id: "clrHeard",
        type: "button",
        title: "Heard-on-radio history",
        desc: () => heard.length + " songs",
        btn: "Clear",
        ghost: !0,
        run: () => {
          ((heard = []), save("heard", heard), toast("Cleared"));
        },
      },
    ]),
    add("radio", [
      { sec: "Live radio" },
      {
        id: "radioLoc",
        type: "button",
        title: "Your location",
        desc: () =>
          radioLoc
            ? [radioLoc.city, radioLoc.state, radioLoc.cc].filter(Boolean).join(", ") +
              " · " +
              ("gps" === radioLoc.src
                ? "phone location"
                : "manual" === radioLoc.src
                  ? "chosen"
                  : "from network")
            : "Not set",
        btn: "Change",
        ghost: !0,
        run: async () => {
          (await setManualLocation(), renderSettings());
        },
        kw: "gps city stations near",
      },
      {
        id: "icy",
        type: "toggle",
        title: "Show what's playing",
        desc: "Reads the song title stations broadcast",
        apply: (e) => {
          e ? icyWatch(P.cur) : icyWatch(null);
        },
        kw: "now playing metadata",
      },
      { sec: "Scanner" },
      {
        id: "scanPoll",
        type: "select",
        title: "Check for new calls every",
        desc: () =>
          !1 !== prefs.scanInstant48
            ? "Only used if Instant scanner is off or can't connect"
            : "How often to look for new calls",
        num: !0,
        options: [
          [4, "4 seconds"],
          [10, "10 seconds"],
          [20, "20 seconds"],
          [30, "30 seconds"],
        ],
        kw: "police fire refresh",
      },
      {
        id: "alertsOn",
        type: "toggle",
        title: "Call alerts",
        desc: () =>
          scanWatch.length
            ? "Watching " + scanWatch.length + " channels"
            : "Open a scanner system → Call alerts to pick channels",
        apply: () => alertLoop(),
        kw: "notification police",
      },
      {
        id: "clrAlerts",
        type: "button",
        title: "Stop watching all channels",
        btn: "Clear",
        ghost: !0,
        show: () => scanWatch.length > 0,
        run: () => {
          ((scanWatch = []), save("scanWatch", scanWatch), alertLoop(), toast("Alerts cleared"));
        },
      },
    ]),
    add("gest", [
      { sec: "Touch" },
      {
        id: "swipe",
        type: "toggle",
        title: "Swipe gestures",
        desc: "Library: → queue, ← delete · Search: → download, ← play next",
      },
      { id: "dblLike", type: "toggle", title: "Double-tap cover to like", desc: "In the full player" },
      {
        id: "haptics",
        type: "toggle",
        title: "Haptic feedback",
        desc: "A light buzz on taps and controls",
        kw: "vibration vibrate",
      },
      { sec: "Motion" },
      {
        id: "shake",
        type: "toggle",
        title: "Shake to skip",
        desc: "Shake your phone to go to the next song",
      },
      {
        id: "shakeSens",
        type: "select",
        title: "Shake sensitivity",
        options: [
          ["low", "Firm shake"],
          ["med", "Normal"],
          ["high", "Light shake"],
        ],
        show: () => prefs.shake,
      },
      { sec: "Help" },
      {
        id: "tour",
        type: "button",
        title: "App tour",
        desc: "See the quick introduction again",
        btn: "Show",
        ghost: !0,
        run: () => tour(!0),
      },
    ]),
    add("notif", [
      { sec: "Alarm" },
      {
        id: "alarmOpen",
        type: "button",
        title: "Alarm clock",
        desc: () =>
          alarm.on && nextAlarmTime(alarm)
            ? "Next: " +
              new Date(nextAlarmTime(alarm)).toLocaleString([], {
                weekday: "short",
                hour: "numeric",
                minute: "2-digit",
              })
            : "Off",
        btn: "Set",
        run: alarmSheet,
        kw: "wake",
      },
      { sec: "Notify me about" },
      {
        id: "dlNotify",
        type: "toggle",
        title: "Finished downloads",
        desc: "When Tunebox is in the background",
      },
      {
        id: "podNotify",
        type: "toggle",
        title: "New podcast episodes",
        desc: "For shows you follow, checked daily",
      },
      {
        id: "alertsOn2",
        type: "toggle",
        title: "Scanner call alerts",
        get: () => prefs.alertsOn,
        set: (e) => (prefs.alertsOn = e),
        apply: () => alertLoop(),
      },
      { sec: "Android" },
      {
        id: "sysNotif",
        type: "button",
        title: "App permissions",
        desc: "Notifications, location, music access",
        btn: "Open",
        ghost: !0,
        run: () =>
          hasNative &&
          Native.openIntent("android.settings.APPLICATION_DETAILS_SETTINGS", "package:com.tunebox.app"),
      },
    ]),
    add("net", [
      { sec: "Search" },
      {
        id: "gl",
        type: "select",
        title: "Search region",
        desc: "Affects search results and charts",
        options: REGIONS,
        kw: "country",
      },
      { sec: "Sources" },
      {
        id: "fallback",
        type: "toggle",
        title: "Backup servers",
        desc: "Use Invidious / Piped if YouTube blocks a download",
      },
      {
        id: "invidious",
        type: "text",
        title: "Custom Invidious servers",
        ph: "https://your.instance (optional)",
      },
      { id: "piped", type: "text", title: "Piped API servers" },
      { sec: "Troubleshooting" },
      {
        id: "netTest",
        type: "button",
        title: "Network test",
        desc: "Checks YouTube, YT Music, Spotify, lyrics and backup servers",
        btn: "Run",
        run: () => {
          ((S51.cat = "adv"), renderSettings(), netTest());
        },
        kw: "connection diagnose",
      },
      {
        id: "resetYt",
        type: "button",
        title: "Reset YouTube session",
        desc: "Try this if searches or downloads keep failing",
        btn: "Reset",
        ghost: !0,
        run: () => {
          (resetYtjs(),
            (playerOrder = ALL_PLAYERS.slice()),
            save("playerOrder3", playerOrder),
            toast("YouTube session reset"));
        },
      },
    ]),
    add("data", [
      { sec: "Backup" },
      {
        id: "backup",
        type: "button",
        title: "Back up to phone",
        desc: "Library, playlists, likes & stats → Download folder",
        btn: "Back up",
        run: backup,
      },
      {
        id: "cloud",
        type: "button",
        title: "Cloud backup",
        desc: "Send a backup to Drive, Dropbox, email…",
        btn: "Share",
        ghost: !0,
        run: shareBackup,
        kw: "google drive",
      },
      {
        id: "restore",
        type: "button",
        title: "Restore",
        desc: "From a Tunebox backup file",
        btn: "Restore",
        ghost: !0,
        run: restore,
      },
      { sec: "Settings" },
      {
        id: "expSet",
        type: "button",
        title: "Export settings",
        desc: "Share your theme and preferences as a file",
        btn: "Export",
        ghost: !0,
        run: exportSettings,
      },
      {
        id: "impSet",
        type: "button",
        title: "Import settings",
        btn: "Import",
        ghost: !0,
        run: importSettings,
      },
      {
        id: "resetSet",
        type: "button",
        title: "Reset all settings",
        desc: "Your songs, playlists and likes are kept",
        btn: "Reset",
        danger: !0,
        run: resetSettings,
        kw: "defaults factory",
      },
    ]),
    add("adv", [
      { id: "device", type: "custom", title: "Device", html: deviceHTML, kw: "version webview sdk android" },
      { id: "logv", type: "custom", title: "Activity log", html: logHTML, kw: "debug diagnostics errors" },
      {
        id: "reload",
        type: "button",
        title: "Reload Tunebox",
        desc: "Restarts the interface (playback stops)",
        btn: "Reload",
        ghost: !0,
        run: () => location.reload(),
      },
    ]),
    add("about", [
      { id: "aboutCard", type: "custom", title: "About", html: aboutHTML, kw: "credits licenses version" },
    ]),
    e
  );
}
const S51 = { cat: null, q: "", flash: null };
let ITEMCACHE = null;
const itemById = (e) => (ITEMCACHE || ITEMS()).find((t) => t.id === e),
  valOf = (e) => {
    const t = e.get ? e.get() : prefs[e.key || e.id];
    return e.load ? e.load(t) : t;
  };
function itemHTML(e, t) {
  if (e.sec) return `<div class="sec51">${esc(e.sec)}</div>`;
  if (e.show && !e.show()) return "";
  const s = "function" == typeof e.desc ? e.desc() : e.desc || "",
    a = `<div class="meta">${t ? `<span class="catlbl">${esc((CATS().find((t) => t.id === e.cat) || {}).name || "")}</span>` : ""}<div class="t">${esc(e.title)}</div>${s ? `<div class="s">${esc(s)}</div>` : ""}</div>`,
    i = valOf(e);
  let o = "",
    n = "";
  return "custom" === e.type
    ? `<div class="set51 custom" data-sid="${e.id}">${e.html()}</div>`
    : ("toggle" === e.type &&
        (o = `<button class="tog ${i ? "on" : ""}" data-s51="${e.id}" aria-label="${esc(e.title)}"></button>`),
      "select" === e.type &&
        (o = `<select data-s51="${e.id}">${opts(e.options)
          .map(
            ([e, t]) =>
              `<option value="${esc(e)}" ${String(i) === String(e) ? "selected" : ""}>${esc(t)}</option>`,
          )
          .join("")}</select>`),
      "button" === e.type &&
        (o = `<button class="btn small ${e.ghost ? "ghost" : ""} ${e.danger ? "danger" : ""}" data-s51="${e.id}">${esc(e.btn)}</button>`),
      "text" === e.type &&
        ((n = "block"),
        (o = `<div class="field"><input data-s51="${e.id}" value="${esc(i || "")}" placeholder="${esc(e.ph || "")}"></div>`)),
      "slider" === e.type &&
        ((n = "block"),
        (o = `<div class="sl51"><input type="range" min="${e.min}" max="${e.max}" step="${e.step}" value="${+i || 0}" data-s51="${e.id}"><output id="so-${e.id}">${esc(e.fmt ? e.fmt(+i || 0) : i)}</output></div>`)),
      `<div class="set51 ${e.type} ${n} ${S51.flash === e.id ? "flash" : ""}" data-sid="${e.id}">${a}${o}</div>`);
}
function setVal(e, t) {
  (e.store && (t = e.store(t)), e.set ? e.set(t) : (prefs[e.key || e.id] = t), savePrefs());
  try {
    e.apply && e.apply(t);
  } catch (t) {
    log("setting apply", e.id, t.message);
  }
}
function homeHTML() {
  const e = library.reduce((e, t) => e + (t.external ? 0 : t.size || 0), 0);
  return `<div class="hero51">\n      <div class="hlogo"><div class="bars"><i></i><i></i><i></i><i></i><i></i></div></div>\n      <div class="meta"><div class="t">Tunebox</div><div class="s">Version ${VERSION} · ${library.length} songs · ${fmtBytes(e)}</div></div>\n      <button class="ib" data-qt="theme" title="Next theme"><svg viewBox="0 0 24 24"><path d="${ICO.look}"/></svg></button>\n    </div>\n    <div class="field" id="s51field"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><input id="s51q" placeholder="Search settings" value="${esc(S51.q)}" autocomplete="off"></div>\n    <div id="s51body">${S51.q ? searchHTML() : catsHTML()}</div>\n    <div id="log" style="display:none"></div>`;
}
function catsHTML() {
  return `<div class="qt51">${[
    ["fx", "Effects", "full" === prefs.fx],
    ["calm", "Calm", prefs.calm],
    ["dataSaver", "Data saver", prefs.dataSaver],
    ["haptics", "Haptics", prefs.haptics],
  ]
    .map(([e, t, s]) => `<button class="${s ? "on" : ""}" data-qtog="${e}"><b></b>${t}</button>`)
    .join("")}</div>\n    <div class="cats51">${CATS()
    .map(
      (e, t) =>
        `<button class="cat51" data-cat="${e.id}" style="--i:${t};--h:${(27 * t + 180) % 360}"><span class="ci">${svgI(e.id)}</span><span class="meta"><span class="t">${esc(e.name)}</span><span class="s">${esc(e.sum())}</span></span><svg class="chev" viewBox="0 0 24 24"><path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg></button>`,
    )
    .join(
      "",
    )}</div>\n    <p class="stat" style="text-align:center;margin:22px 0 6px">TUNEBOX v${VERSION} · personal use only</p>`;
}
function searchHTML() {
  const e = norm(S51.q).split(" ").filter(Boolean),
    t = ITEMCACHE.filter(
      (t) =>
        !t.sec &&
        t.title &&
        (!t.show || t.show()) &&
        e.every((e) =>
          norm(
            [
              t.title,
              "function" == typeof t.desc ? t.desc() : t.desc || "",
              t.kw || "",
              (CATS().find((e) => e.id === t.cat) || {}).name,
            ].join(" "),
          ).includes(e),
        ),
    );
  return t.length
    ? `<div class="hud grp51">${t
        .slice(0, 40)
        .map((e) =>
          "custom" === e.type
            ? `<button class="set51 nav" data-goto="${e.cat}:${e.id}"><div class="meta"><span class="catlbl">${esc((CATS().find((t) => t.id === e.cat) || {}).name)}</span><div class="t">${esc(e.title)}</div></div><svg class="chev" viewBox="0 0 24 24"><path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg></button>`
            : itemHTML(e, !0),
        )
        .join("")}</div>`
    : `<p class="stat" style="text-align:center;padding:30px 10px">No settings match “${esc(S51.q)}”.</p>`;
}
function catHTML(e) {
  const t = CATS().find((t) => t.id === e),
    s = ITEMCACHE.filter((t) => t.cat === e);
  let a = `<div class="sub51head"><button class="back" data-s51back="1">${ICON.back}Settings</button></div><div class="subtitle51"><span class="ci" style="--h:${(27 * CATS().findIndex((t) => t.id === e) + 180) % 360}">${svgI(e)}</span><h2>${esc(t.name)}</h2></div>`,
    i = [];
  const flush = () => {
    i.length && ((a += `<div class="hud grp51">${i.join("")}</div>`), (i = []));
  };
  for (const e of s) {
    if (e.sec) {
      (flush(), (a += itemHTML(e)));
      continue;
    }
    if ("custom" === e.type && "themes" !== e.id) {
      (flush(), (a += itemHTML(e)));
      continue;
    }
    const t = itemHTML(e);
    t && i.push(t);
  }
  return (flush(), "adv" !== e && (a += '<div id="log" style="display:none"></div>'), a);
}
function refreshDescs() {
  ((ITEMCACHE = ITEMS()),
    $$("#v-settings .set51[data-sid]").forEach((e) => {
      const t = itemById(e.dataset.sid);
      if (!t || "custom" === t.type) return;
      const s = "function" == typeof t.desc ? t.desc() : t.desc || "",
        a = e.querySelector(".meta .s");
      a && a.textContent !== s && (a.textContent = s);
    }),
    $$("#v-settings .set51[data-sid]").length &&
      ITEMCACHE.filter((e) => e.show && (e.cat === S51.cat || S51.q)).forEach((e) => {
        !!$(`#v-settings [data-sid="${e.id}"]`) != !!e.show() && renderSettings();
      }));
}
function goCat(e, t) {
  ((S51.cat = e),
    (S51.flash = t || null),
    (S51.q = ""),
    renderSettings(),
    t || ($("#v-settings").scrollTop = 0));
}
((renderSettings = function () {
  ITEMCACHE = ITEMS();
  const e = $("#v-settings"),
    t = renderSettings.lastCat === S51.cat ? e.scrollTop : 0;
  if (
    ((e.innerHTML = `<div class="s51 ${S51.cat ? "sub" : "home"}">${S51.cat ? catHTML(S51.cat) : homeHTML()}</div>`),
    (e.scrollTop = t),
    (renderSettings.lastCat = S51.cat),
    "lib" === S51.cat && updateStorage(),
    S51.flash)
  ) {
    const t = e.querySelector(`[data-sid="${S51.flash}"]`);
    (t && setTimeout(() => t.scrollIntoView({ block: "center", behavior: "smooth" }), 60),
      (S51.flash = null));
  }
}),
  (() => {
    const e = $("#v-settings"),
      t = e.cloneNode(!1);
    (e.replaceWith(t),
      t.addEventListener("click", async (e) => {
        if (e.target.closest("[data-s51back]")) return void goCat(null);
        const t = e.target.closest("[data-cat]");
        if (t) return void goCat(t.dataset.cat);
        const s = e.target.closest("[data-goto]");
        if (s) {
          const [e, t] = s.dataset.goto.split(":");
          return void goCat(e, t);
        }
        const a = e.target.closest("[data-theme51]");
        if (a)
          return (
            (prefs.theme = a.dataset.theme51),
            savePrefs(),
            applyTheme(),
            $$(".tcard51").forEach((e) => e.classList.toggle("on", e === a)),
            void ("custom" === prefs.theme && customThemeSheet())
          );
        if (e.target.closest("[data-qt]")) {
          const e = Object.keys(THEMES2),
            t = e.indexOf(prefs.theme);
          return (
            (prefs.theme = e[(t + 1) % e.length]),
            savePrefs(),
            applyTheme(),
            toast("Theme · " + THEMES2[prefs.theme].n),
            void renderSettings()
          );
        }
        const i = e.target.closest("[data-qtog]");
        if (i) {
          const e = itemById(i.dataset.qtog);
          return (setVal(e, !valOf(e)), void i.classList.toggle("on", !!valOf(e)));
        }
        const o = e.target.closest("[data-logact]");
        if (o) {
          const e = o.dataset.logact;
          return (
            "share" === e && hasNative && Native.shareText(logLines.slice(-250).join("\n")),
            "clear" === e && ((logLines.length = 0), save("log", [])),
            void ($("#log").textContent = logLines.slice(-200).join("\n"))
          );
        }
        const n = e.target.closest("[data-s51]");
        if (!n || "SELECT" === n.tagName || "INPUT" === n.tagName) return;
        const r = itemById(n.dataset.s51);
        r &&
          ("toggle" === r.type &&
            (setVal(r, !valOf(r)), n.classList.toggle("on", !!valOf(r)), refreshDescs()),
          "button" === r.type && (await r.run(), refreshDescs()));
      }),
      t.addEventListener("change", (e) => {
        const t = e.target.closest("[data-s51]");
        if (!t) return;
        const s = itemById(t.dataset.s51);
        s &&
          ("select" === s.type && setVal(s, s.num ? +t.value : t.value),
          "text" === s.type && setVal(s, t.value.trim()),
          "slider" === s.type && !1 === s.live && setVal(s, +t.value),
          refreshDescs());
      }),
      t.addEventListener("input", (e) => {
        if ("s51q" === e.target.id)
          return (
            (S51.q = e.target.value),
            void ($("#s51body").innerHTML = S51.q.trim() ? searchHTML() : catsHTML())
          );
        const t = e.target.closest("input[type=range][data-s51]");
        if (!t) return;
        const s = itemById(t.dataset.s51);
        if (!s) return;
        const a = $("#so-" + s.id);
        (a && (a.textContent = s.fmt ? s.fmt(+t.value) : t.value), !1 !== s.live && setVal(s, +t.value));
      }));
  })());
const _back51 = window.handleBack;
function storageHTML() {
  const e = { Music: 0, Podcasts: 0, Recordings: 0, Videos: 0 };
  let t = 0;
  for (const s of library)
    s.external
      ? t++
      : ((e["podcast" === s.source ? "Podcasts" : "recording" === s.source ? "Recordings" : "Music"] +=
          s.size || 0),
        s.video && hasNative && (e.Videos += Native.fileSize(s.video) || 0));
  const s = Object.values(e).reduce((e, t) => e + t, 0),
    a = hasNative ? Native.freeSpace() : 0,
    i = s + a || 1,
    o = { Music: "var(--cyan)", Podcasts: "var(--mag)", Recordings: "var(--vio)", Videos: "var(--warn)" };
  return `<div class="hud card stor51"><div class="row2"><div class="meta"><div class="t" style="font-size:22px">${fmtBytes(s)}</div><div class="s">used by Tunebox${a ? " · " + fmtBytes(a) + " free on phone" : ""}</div></div></div>\n    <div class="sbar">${Object.entries(
    e,
  )
    .filter(([, e]) => e)
    .map(([e, t]) => `<i style="width:${Math.max(0.8, (t / i) * 100)}%;background:${o[e]}"></i>`)
    .join("")}</div>\n    <div class="legend">${Object.entries(e)
    .map(([e, t]) => `<span><b style="background:${o[e]}"></b>${e}<em>${fmtBytes(t)}</em></span>`)
    .join(
      "",
    )}${t ? `<span><b style="background:var(--muted)"></b>Linked phone files<em>${t}</em></span>` : ""}</div>\n    <p class="stat" style="margin:10px 0 0;word-break:break-all">${esc(musicDir)}</p></div>`;
}
async function retagAll() {
  const e = library.filter((e) => /\.m4a$/i.test(e.file) && !e.external);
  toast("Retagging " + e.length + " songs…");
  let t = 0;
  for (const s of e) {
    let e = null;
    const a = readText(lyrPath(s.id));
    if (a)
      try {
        const t = JSON.parse(a);
        e = t.lrc || t.plain;
      } catch (e) {}
    try {
      (await tagMp4(s, e), t++);
    } catch (e) {
      log("retag", s.title, e.message);
    }
    await sleep(5);
  }
  toast("Tagged " + t + " songs");
}
function clearLyrics() {
  let e = 0;
  for (const t of library) hasNative && Native.deleteFile(lyrPath(t.id)) && e++;
  (lyrMem.clear && lyrMem.clear(), toast("Removed " + e + " saved lyrics"));
}
function deviceHTML() {
  const e = (navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1] || "?";
  return `<div class="sec51">Device</div><div class="hud grp51 kv51">${[
    ["Tunebox", "v9.39.2"],
    ["Android", hasNative ? "API " + Native.sdk() : "—"],
    ["WebView", e],
    [
      "Audio engine",
      ENG.enhanced
        ? "Enhanced · " + (ENG.ctx ? ENG.ctx.sampleRate + " Hz" : "")
        : "enhanced" === prefs.engine
          ? "Enhanced (starts on first play)"
          : "Compatibility",
    ],
    ["YouTube clients", "undefined" != typeof playerOrder ? playerOrder.slice(0, 3).join(", ") : ""],
    ["Screen", innerWidth + "×" + innerHeight + " @" + (devicePixelRatio || 1) + "x"],
    [
      "Saved data",
      fmtBytes(Object.keys(localStorage).reduce((e, t) => e + 2 * (localStorage.getItem(t) || "").length, 0)),
    ],
  ]
    .map(([e, t]) => `<div><span>${esc(e)}</span><b>${esc(t)}</b></div>`)
    .join("")}</div>`;
}
function logHTML() {
  return `<div class="sec51">Activity log</div><div class="hud"><div id="log">${esc(logLines.slice(-200).join("\n") || "No activity yet.")}</div>\n    <div style="padding:0 10px 10px;display:flex;gap:8px"><button class="btn ghost small" data-logact="refresh">Refresh</button><button class="btn ghost small" data-logact="share">Share</button><button class="btn ghost small" data-logact="clear">Clear</button></div></div>`;
}
function aboutHTML() {
  return `<div class="about51 hud"><div class="hlogo big"><div class="bars"><i></i><i></i><i></i><i></i><i></i></div></div><h2>TUNEBOX</h2><div class="stat">Version ${VERSION} · build ${new Date().getFullYear()}</div>\n    <p>A personal music player for streaming, saving and discovering music, radio and podcasts.</p></div>\n    <div class="sec51">Open-source parts</div><div class="hud grp51 kv51">${[
    ["youtubei.js", "MIT"],
    ["Leaflet", "BSD-2"],
    ["Orbitron, Rajdhani, Share Tech Mono", "OFL"],
  ]
    .map(([e, t]) => `<div><span>${esc(e)}</span><b>${t}</b></div>`)
    .join(
      "",
    )}</div>\n    <div class="sec51">Data from</div><div class="hud card"><p class="stat" style="margin:0;line-height:1.6">${["YouTube & YouTube Music", "Spotify (metadata)", "LRCLIB lyrics", "Radio Browser", "OpenMHz", "OpenStreetMap & Nominatim", "Wikipedia & MusicBrainz", "Apple iTunes Search", "ntfy.sh", "Google Translate"].map(esc).join(" · ")}</p></div>\n    <div class="hud grp51" style="margin-top:12px"><div class="set51 button" data-sid="tour"><div class="meta"><div class="t">App tour</div></div><button class="btn small ghost" data-s51="tour">Show</button></div></div>`;
}
function exportSettings() {
  const e = { app: "tunebox-settings", v: VERSION, at: new Date().toISOString(), prefs, alarm },
    t =
      ((hasNative && Native.publicDir("Download")) || musicDir) +
      "/Tunebox-settings-" +
      new Date().toISOString().slice(0, 10) +
      ".json";
  writeText(t, JSON.stringify(e, null, 1))
    ? (hasNative && (Native.scan(t), Native.shareFile(t, "application/json", "Tunebox settings")),
      toast("Settings exported"))
    : toast("Export failed");
}
async function importSettings() {
  if (!hasNative) return;
  Native.pickAny("*/*");
  const e = await pollResult("pick", 6e5);
  let t = [];
  try {
    t = JSON.parse(e || "[]");
  } catch (e) {}
  if (!t.length) return;
  const s = readText(t[0].path);
  let a;
  Native.deleteFile(t[0].path);
  try {
    a = JSON.parse(s);
  } catch (e) {}
  a && ("tunebox-settings" === a.app || "tunebox" === a.app) && a.prefs
    ? (Object.assign(prefs, a.prefs),
      savePrefs(),
      a.alarm && ((alarm = a.alarm), saveAlarm(), scheduleAlarm()),
      applyTheme(),
      applyFx(),
      renderSettings(),
      toast("Settings imported"))
    : toast("That isn't a Tunebox settings file");
}
async function resetSettings() {
  (await dialog(
    "RESET SETTINGS",
    null,
    "Reset",
    "Put every setting back to its default? Your library, playlists and likes are kept.",
  )) &&
    // review: a coalesced (v81) prefs save still queued would write the old settings back on reload
    ("undefined" != typeof SAVE81 && SAVE81.q.delete("prefs"),
    store.removeItem("prefs"),
    store.removeItem("themeVars"),
    store.removeItem("themeAttrs"),
    location.reload());
}
((window.handleBack = () => {
  if (
    "settings" === curView &&
    !$("#dlg").classList.contains("show") &&
    !$("#sheet").classList.contains("show") &&
    !$("#full").classList.contains("open")
  ) {
    if (S51.cat) return void goCat(null);
    if (S51.q) return ((S51.q = ""), void renderSettings());
  }
  return _back51();
}),
  (updateStorage = function () {
    const e = $("#v-settings .stor51");
    e && "settings" === curView && (e.outerHTML = storageHTML());
  }));
let fadeBusy = !1;
function rampVol(e, t, s, a) {
  const i = performance.now();
  fadeBusy = !0;
  const step = () => {
    const o = Math.min(1, (performance.now() - i) / s);
    (ENG.setVol(e + (t - e) * o), o < 1 ? setTimeout(step, 25) : ((fadeBusy = !1), a && a()));
  };
  step();
}
const _toggle51 = toggle;
((toggle = function () {
  if (P.pendingLoad) {
    P.pendingLoad = !1;
    const e = P.pendingPos,
      t = P.queue[P.idx];
    return (
      (P.pendingPos = 0),
      void loadCur(!0).then(() => {
        e > 3 &&
          setTimeout(() => {
            if (P.cur === t)
              try {
                audio.currentTime = e;
              } catch (e) {}
          }, 900);
      })
    );
  }
  if (!prefs.fadePause || !P.cur || fadeBusy || prefs.calm) return _toggle51();
  const e = ENG.vol || 1;
  audio.paused
    ? (ENG.setVol(0), _toggle51(), rampVol(0, e, 320))
    : rampVol(e, 0, 220, () => {
        (audio.pause(), ENG.setVol(e));
      });
}),
  ($("#playBtn").onclick = () => toggle()));
const _next51 = next;
next = function (e, t) {
  const s = P.cur;
  return !(e && prefs.autoplay && s && 0 === prefs.repeat && P.idx + 1 >= P.queue.length) ||
    P.scanner ||
    P.radio ||
    s.live ||
    s.direct ||
    s.loop ||
    s.podcast ||
    !/^[A-Za-z0-9_-]{11}$/.test(s.id)
    ? _next51(e, t)
    : (log("autoplay → radio from", s.title), void startRadio(s));
};
const _pickAudio51 = pickAudio;
pickAudio = function (e) {
  if (prefs.dataSaver && hasNative && Native.isMetered() && "low" !== prefs.quality) {
    const t = prefs.quality;
    prefs.quality = "low";
    try {
      return _pickAudio51(e);
    } finally {
      prefs.quality = t;
    }
  }
  return _pickAudio51(e);
};
const _finish51 = finishJob;
finishJob = function (e, t) {
  (_finish51(e, t),
    prefs.dlNotify &&
      document.hidden &&
      hasNative &&
      Native.notify(200 + (hue(t.id) % 300), "⬇ Downloaded", t.title + (t.artist ? " · " + t.artist : "")));
};
const _scanStart51 = scanStart;
((scanStart = async function () {
  (await _scanStart51.apply(this, arguments),
    SC.on &&
      SC.timer &&
      10 !== +prefs.scanPoll &&
      (clearInterval(SC.timer), (SC.timer = setInterval(scanPoll, 1e3 * Math.max(10, +prefs.scanPoll)))));
}),
  alertLoop());
const _show51 = show;
function saveSession() {
  if (!prefs.resume || !P.cur || P.cur.loop || (P.cur.direct && !P.cur.podcast)) return;
  const e = P.queue.slice(Math.max(0, P.idx - 50), P.idx + 150);
  save("session", {
    q: e.map((e) =>
      inLib(e.id)
        ? { lib: e.id }
        : {
            t: {
              id: e.id,
              title: e.title,
              artist: e.artist,
              thumb: e.thumb,
              live: e.live,
              uuid: e.uuid,
              stream: e.live || e.podcast ? e.stream : void 0,
              station: e.live ? e.station : void 0,
              podcast: e.podcast,
              direct: e.podcast || void 0,
              guid: e.guid,
              durSec: e.durSec,
              file: e.phone ? e.file : void 0,
              phone: e.phone,
              msId: e.msId,
            },
          },
    ),
    idx: e.indexOf(P.cur),
    pos: P.cur.live ? 0 : Math.floor(audio.currentTime || 0),
    ctx: P.ctx,
    at: Date.now(),
  });
}
function restoreSession() {
  const e = load("session", null);
  if (!prefs.resume || !e || !e.q || !e.q.length || P.cur || Date.now() - (e.at || 0) > 12096e5) return !1;
  const t = e.q.map((e) => (e.lib ? inLib(e.lib) : e.t)).filter(Boolean);
  if (!t.length) return !1;
  ((P.queue = t),
    (P.orig = null),
    (P.ctx = e.ctx || "LIBRARY"),
    (P.idx = Math.max(0, Math.min(t.length - 1, e.idx || 0))));
  const s = P.queue[P.idx];
  if (s && s.file) {
    const t = s.plays;
    if (
      (loadCur(!1).then(() => {
        s.plays = t;
      }),
      e.pos > 3)
    ) {
      let t = !1;
      const seek = () => {
        if (!t && P.cur === s) {
          t = !0;
          try {
            audio.currentTime = e.pos;
          } catch (e) {}
        }
      };
      (audio.addEventListener("loadedmetadata", seek, { once: !0 }), setTimeout(seek, 700));
    }
  } else ((P.cur = s), (P.pendingLoad = !0), (P.pendingPos = e.pos || 0), updatePlayerUI());
  return (log("resumed session", s && s.title, "@", e.pos), !0);
}
((show = function (e) {
  (_show51(e), VIEWS.includes(e) && save("lastView", e));
}),
  document.addEventListener(
    "click",
    (e) => {
      if (
        prefs.haptics &&
        navigator.vibrate &&
        e.target.closest(
          "nav button,.ctrls button,#miniPlay,.tog,.qgrid button,.cat51,.tcard51,.qt51 button,#mini .ib,.seg button",
        )
      )
        try {
          navigator.vibrate(7);
        } catch (e) {}
    },
    !0,
  ),
  setInterval(saveSession, 8e3),
  addEventListener("pagehide", saveSession),
  document.addEventListener("visibilitychange", () => {
    document.hidden && saveSession();
  }));
const _loadCur51 = loadCur;
loadCur = function () {
  return ((P.pendingLoad = !1), _loadCur51.apply(this, arguments));
};
const greet = () => {
    const e = new Date().getHours();
    return e < 5
      ? "Late night vibes"
      : e < 12
        ? "Good morning"
        : e < 17
          ? "Good afternoon"
          : e < 22
            ? "Good evening"
            : "Late night vibes";
  },
  HOME_TILES = [
    ["liked", "♥", "Liked songs", () => liked.size + " songs"],
    ["recent", "↻", "Recently added", () => Math.min(50, library.length) + " songs"],
    ["near", "📡", "Radio near you", () => (radioLoc && radioLoc.city ? radioLoc.city : "Live stations")],
    ["pods", "🎙", "Podcasts", () => (pods.length ? pods.length + " followed" : "Discover shows")],
    ["scan", "🚨", "Scanner", () => "Police & fire"],
    ["sleep", "🌙", "Sleep sounds", () => "Rain, ocean, fan…"],
  ];
function renderHome() {}
function openRadioSub(e) {
  ((radioSub = e), save("radioSub", e), show("discover"));
  const t = $('#discSeg [data-d="radio"]');
  t && ("radio" === discMode ? renderDiscover() : t.click());
}
$("#homeOut").addEventListener("click", (e) => {
  const t = e.target.closest("[data-home]");
  if (t) {
    const e = t.dataset.home;
    return (
      ("liked" !== e && "recent" !== e) ||
        (show("library"),
        $('#libSeg [data-l="playlists"]').click(),
        (openPl = "liked" === e ? "smart:liked" : "smart:recent"),
        renderPlaylists()),
      "near" === e && openRadioSub("live"),
      "pods" === e && openRadioSub("pods"),
      "scan" === e && openRadioSub("scanner"),
      "sleep" === e && noiseSheet(),
      void ("np" === e && openFull())
    );
  }
  const s = e.target.closest("[data-hplay]");
  if (s) {
    const e = trackById(s.dataset.hplay);
    if (e) {
      const t = [...s.parentElement.querySelectorAll("[data-hplay]")]
          .map((e) => trackById(e.dataset.hplay))
          .filter(Boolean),
        a = t.indexOf(e);
      playList(t.slice(a).concat(t.slice(0, a)), 0, "JUMP BACK IN");
    }
    return;
  }
  const a = e.target.closest("[data-hstn]");
  if (a) {
    const e = favStations.find((e) => e.stationuuid === a.dataset.hstn);
    e && playList([stationTrack(e)], 0, "LIVE RADIO");
  }
});
const _upUI51 = updatePlayerUI;
((updatePlayerUI = function () {
  (_upUI51(),
    "home" === curView &&
      renderHome.last !== (P.cur && P.cur.id) &&
      ((renderHome.last = P.cur && P.cur.id), renderHome()));
}),
  (() => {
    const e = [
        "Tip: double-tap the cover to like a song",
        "Tip: long-press a song to select several",
        "Tip: swipe the cover to skip",
        "Tip: More → Sleep sounds helps you drift off",
        "Tip: System → Appearance has 15 themes",
        "Tip: Discover → Radio finds stations near you",
        "Tip: share a playlist as a code with friends",
        "Tip: tap the DJ card on Home for your own radio host",
        "Tip: press and hold the DJ button to talk to your DJ",
        "Tip: ask the DJ for “90s throwbacks” or “something chill”",
        "Tip: Made for you has three Daily Mixes",
        "Tip: More → Share card has five styles, including lyric cards",
        "Tip: 8 visualizer styles — tap the style button to cycle",
      ],
      t = $("#bootTip");
    (t && (t.textContent = e[Math.floor(Math.random() * e.length)]), applyTheme(), applyFx());
    const s = setInterval(() => {
      if ($("#boot") && !$("#boot").classList.contains("gone")) return;
      clearInterval(s);
      let e = "last" === prefs.startView ? load("lastView", "home") : prefs.startView;
      ("search" === e && "last" !== prefs.startView && (e = "home"),
        e && "home" !== e && VIEWS.includes(e) && show(e),
        restoreSession(),
        renderHome());
    }, 60);
  })());
