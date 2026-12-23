Object.assign(prefs, Object.assign({ carSound: "road", levelOwn: !0 }, load("prefs", {})));
const RC12 = { last: 0, n: 0 };
function wake12(e) {
  const t = ENG.ctx;
  return !(
    !t ||
    "running" === t.state ||
    "closed" === t.state ||
    (Date.now() - RC12.last < 700 ||
      ((RC12.last = Date.now()),
      RC12.n++,
      t
        .resume()
        .then(() => log("audio engine resumed (" + e + ")"))
        .catch(() => {}),
      "undefined" != typeof RT10 && (RT10.silent = 0)),
    0)
  );
}
(setInterval(() => {
  audio.paused || wake12("watchdog");
}, 1e3),
  document.addEventListener("visibilitychange", () => {
    document.hidden || audio.paused || wake12("back to app");
  }),
  audio.addEventListener("play", () => wake12("play")));
let ctxHooked12 = !1;
const hookT12 = setInterval(() => {
  const e = ENG.ctx;
  e &&
    !ctxHooked12 &&
    ((ctxHooked12 = !0),
    clearInterval(hookT12),
    e.addEventListener("statechange", () => {
      audio.paused || setTimeout(() => wake12("statechange"), 300);
    }));
}, 2e3);
if ("undefined" != typeof RT10) {
  const e = ENG.isSilent;
  ENG.isSilent = function () {
    const t = ENG.ctx;
    return (!t || "running" === t.state) && e.apply(this, arguments);
  };
}
const LV12 = { id: null, sum: 0, n: 0, done: new Set() };
function measurable12(e) {
  return (
    e &&
    !e.live &&
    null == e.loud &&
    (e.file || "local" === e.source || "podcast" === e.source) &&
    !LV12.done.has(e.id)
  );
}
setInterval(() => {
  const e = P.cur;
  if (!prefs.levelOwn || audio.paused || !ENG.enhanced || ENG.isStream || !measurable12(e))
    return void ((e && LV12.id === (e && e.id)) || ((LV12.id = e && e.id), (LV12.sum = 0), (LV12.n = 0)));
  LV12.id !== e.id && ((LV12.id = e.id), (LV12.sum = 0), (LV12.n = 0));
  const t = audio.currentTime || 0,
    s = audio.duration || e.durSec || 0;
  if (t < (+prefs.crossfade > 0 ? +prefs.crossfade + 3 + 1 : 3) || (s && s - t < 12) || P.xfading) return;
  const i = ENG.levelMs();
  if (!(null == i || i < 1e-6) && ((LV12.sum += i), LV12.n++, LV12.n >= 50)) {
    const t = 10 * Math.log10(LV12.sum / LV12.n) + 3.5,
      s = Math.max(-20, Math.min(12, Math.round(10 * (t + 14)) / 10));
    LV12.done.add(e.id);
    const i = library.find((t) => t.id === e.id) || e;
    ((i.loud = s),
      (i.loudEst = !0),
      (e.loud = s),
      saveLib(),
      log("measured loudness", e.title, t.toFixed(1), "LUFS →", s),
      prefs.level && Math.abs(s) >= 6 && ENG.renorm(e));
  }
}, 400);
const CAR12 = {
  road: [3, 2.5, 1.5, 0, -0.5, 0, 1, 1.5, 1, 0],
  bass: [5, 4.5, 3, 1, 0, 0, 0.5, 1, 1, 0],
  voice: [-1, -1, 0, 0.5, 1.5, 2.5, 3, 2, 0.5, -0.5],
};
function applyCar12() {
  ENG.setEqBias(DRIVE11.on && CAR12[prefs.carSound] ? CAR12[prefs.carSound] : null);
}
const _setDriving12 = setDriving11;
setDriving11 = function (e) {
  const t = _setDriving12.apply(this, arguments);
  return (applyCar12(), t);
};
const OKID12 = /^[A-Za-z0-9_-]{5,64}$/,
  _autoTree12 = autoTree8;
((autoTree8 = function () {
  const e = _autoTree12(),
    t = new Set(library.filter((e) => e.file).map((e) => e.id));
  (Object.keys(e).forEach((s) => {
    "root" !== s &&
      "pls" !== s &&
      "mixes" !== s &&
      "radio" !== s &&
      ((e[s] = (e[s] || []).filter((e) => e.browsable || OKID12.test(String(e.id).split(":").pop()))),
      e[s].forEach((e) => {
        if (e.browsable) return;
        const s = e.id.split(":").pop(),
          i = trackById(s);
        (i && i.explicit && (e.ex = !0), t.has(s) && (e.dl = !0));
      }));
  }),
    (e.all || []).forEach((e) => {
      e.grp = "Your music";
    }));
  const shuf = (t, s) => {
    const i = e[t];
    i &&
      i.length > 2 &&
      i.unshift({ id: "song:" + s + ":_shuffle_", title: "Shuffle all", sub: i.length + " songs" });
  };
  return (
    shuf("liked", "liked"),
    shuf("dl", "dl"),
    Object.keys(e).forEach((e) => {
      e.startsWith("pl:")
        ? shuf(e, "pl." + e.slice(3))
        : e.startsWith("mix:") && shuf(e, "mix." + e.slice(4));
    }),
    e
  );
}),
  CMD_OK11.push(/^media:ytsearch:[^\u0000-\u001f]{1,200}$/));
const _mediaCmd12 = window.mediaCmd;
window.mediaCmd = (e) => {
  if ("string" == typeof e && /^media:song:[^:]+:_shuffle_$/.test(e)) {
    if (!cmdAllowed11(e)) return;
    const t = e.split(":")[2],
      s = (
        "liked" === t
          ? [...liked]
          : "dl" === t
            ? library.filter((e) => e.file).map((e) => e.id)
            : t.startsWith("pl.")
              ? (playlists.find((e) => e.id === t.slice(3)) || {}).ids || []
              : t.startsWith("mix.")
                ? mixIds11(t.slice(4))
                : []
      ).filter((e) => trackById(e));
    if (!s.length) return;
    return (
      (prefs.shuffle = !0),
      savePrefs(),
      (P.closed = !1),
      playIds(s, Math.floor(Math.random() * s.length), "SHUFFLE"),
      void setTimeout(modes11, 300)
    );
  }
  if ("string" == typeof e && e.startsWith("media:ytsearch:")) {
    if (!cmdAllowed11(e)) return;
    const t = e.slice(15).replace(/[<>]/g, "").trim().slice(0, 120);
    if (!t) return;
    return (
      (P.closed = !1),
      toast("Searching YouTube Music for “" + t + "”", 2e3),
      void withTimeout(searchYT(t, "songs"), 1e4, "car search")
        .then((e) => {
          const s = e.items[0];
          s ? startRadio(Object.assign({ source: "youtube" }, s)) : toast("Nothing found for “" + t + "”");
        })
        .catch((e) => toast("Search failed: " + e.message))
    );
  }
  return _mediaCmd12(e);
};
const _ITEMS12 = ITEMS;
ITEMS = function () {
  const e = _ITEMS12(),
    t = e.findIndex((e) => "level" === e.id);
  if (
    (t >= 0 &&
      e.splice(t + 1, 0, {
        cat: e[t].cat,
        id: "levelOwn",
        type: "toggle",
        title: "Level your own files too",
        desc: () => {
          const e = library.filter((e) => e.loudEst).length;
          return "Measures each file the first time it plays" + (e ? " · " + e + " measured so far" : "");
        },
        kw: "normalize loudness replaygain",
      }),
    !window.DESKTOP)
  ) {
    const t = e.findIndex((e) => "driveMaxVol" === e.id);
    e.splice(t >= 0 ? t + 1 : e.length, 0, {
      cat: "car",
      id: "carSound",
      type: "select",
      title: "Car sound",
      desc: "Tunes the EQ for the car while driving, on top of your own settings",
      options: [
        ["off", "Off"],
        ["road", "Road noise (recommended)"],
        ["bass", "Extra bass"],
        ["voice", "Clear vocals & podcasts"],
      ],
      apply: applyCar12,
      kw: "eq equalizer driving",
    });
  }
  return e;
};
