(Object.assign(
  prefs,
  Object.assign(
    { albumAudio: !0, albumLevel: !0, todSound: !0, spk3d: 0, smartBass: 0, seatFocus: "left" },
    load("prefs", {}),
  ),
),
  load("fmtBest18", !1) &&
    !load("fmtUndo23", !1) &&
    ("best" !== prefs.fmt || load("fmtChosen23", !1) || ((prefs.fmt = "m4a"), savePrefs()),
    save("fmtUndo23", !0)));
const codecScore18 = (e) => (e.bitrate || 0) * (/opus|webm/.test(e.mime || "") ? 1.35 : 1);
bestForPlay = function (e) {
  if (!e || !e.all || "low" === prefs.quality || "medium" === prefs.quality || prefs.dataSaver) return e;
  const t = e.all.filter((e) => e.url && /^audio\//.test(e.mime) && !e.dub && !e.drc);
  if (!t.length) return e;
  const n = t
      .filter((e) => {
        try {
          const t = document.createElement("audio");
          return !t.canPlayType || "" !== t.canPlayType(e.mime);
        } catch (e) {
          return !0;
        }
      })
      .sort((e, t) => codecScore18(t) - codecScore18(e))[0],
    a = e.all.find((t) => t.url === e.url) || {};
  return !n || n.url === e.url || codecScore18(n) <= codecScore18(a)
    ? e
    : Object.assign({}, e, {
        url: n.url,
        mime: n.mime,
        len: n.len,
        loud: null != n.loud ? n.loud : e.loud,
        bitrate: n.bitrate,
      });
};
const _pickAudio18 = pickAudio;
pickAudio = function (e) {
  if ("best" !== prefs.fmt) return _pickAudio18(e);
  const t = prefs.fmt;
  prefs.fmt = "opus";
  try {
    return _pickAudio18(e);
  } finally {
    prefs.fmt = t;
  }
};
let CP18 = load("cp18", {});
const CPNEG18 = new Set();
async function cpLookup18(e) {
  const t = await yt("next", { videoId: e, isAudioOnly: !0, enablePersistentPlaylistPanel: !0 }, "MUSIC"),
    type = (e) => {
      let t = "";
      return (
        walk(e && e.navigationEndpoint, (e, n) => !t && ("musicVideoType" === e ? ((t = n), !1) : void 0)),
        t
      );
    };
  let n = "";
  return (
    walk(t, (t, a) => {
      if (n || "playlistPanelVideoWrapperRenderer" !== t || !a) return;
      const o = a.primaryRenderer && a.primaryRenderer.playlistPanelVideoRenderer,
        s = (a.counterpart || [])
          .map((e) => e.counterpartRenderer && e.counterpartRenderer.playlistPanelVideoRenderer)
          .filter(Boolean),
        i = [o].concat(s).filter(Boolean),
        r = i.find((t) => t.videoId === e);
      if (!r) return;
      if ("MUSIC_VIDEO_TYPE_ATV" === type(r)) return !1;
      const l = i.find((t) => t.videoId !== e && "MUSIC_VIDEO_TYPE_ATV" === type(t) && isSongId(t.videoId));
      return (l && (n = l.videoId), !1);
    }),
    n
  );
}
function saveCp18() {
  const e = Object.keys(CP18);
  (e.length > 4e3 && e.slice(0, e.length - 3e3).forEach((e) => delete CP18[e]), save("cp18", CP18));
}
const _fastStream18 = fastStream,
  _cachedStream18 = cachedStream;
function albumMode18() {
  return prefs.level && prefs.albumLevel && /^ALBUM/.test(P.ctx || "") && !prefs.shuffle;
}
function albumLoud18() {
  const e = P.queue
    .map((e) => e.loud)
    .filter((e) => null != e && isFinite(+e))
    .map(Number);
  return e.length
    ? Math.round(10 * Math.log10(e.reduce((e, t) => e + Math.pow(10, t / 10), 0) / e.length) * 10) / 10
    : null;
}
((fastStream = async function (e, t, n) {
  if (((n = n || {}), !prefs.albumAudio || n.video || !isSongId(e) || inLib(e)))
    return _fastStream18(e, t, n);
  let a = CP18[e];
  if ((void 0 === a && CPNEG18.has(e) && (a = ""), void 0 === a)) {
    const o = cpLookup18(e).then(
      (t) => ((CP18[e] = t || ""), saveCp18(), t && log("album version for", e, "→", t), t),
      () => (CPNEG18.add(e), ""),
    );
    if (_cachedStream18(e) && !n.fresh) return _fastStream18(e, t, n);
    try {
      a = await withTimeout(o, 1200, "album version");
    } catch (e) {
      a = "";
    }
  }
  if (a) {
    const o = await _fastStream18(a, t, n);
    if (o) return Object.assign({}, o, { albumOf: e });
  }
  return _fastStream18(e, t, n);
}),
  (cachedStream = function (e) {
    const t = prefs.albumAudio && CP18[e];
    return (t && _cachedStream18(t)) || _cachedStream18(e);
  }),
  (window.fastStream = fastStream),
  (window.cachedStream = cachedStream));
const _loadCur18 = loadCur;
loadCur = async function () {
  const e = albumMode18();
  if (
    (P.queue.forEach((t) => {
      e || delete t.loudAlbum;
    }),
    e)
  ) {
    const e = albumLoud18();
    P.queue.forEach((t) => {
      null != e ? (t.loudAlbum = e) : delete t.loudAlbum;
    });
  }
  const t = await _loadCur18.apply(this, arguments);
  if (e && P.cur && null != P.cur.loud) {
    const e = albumLoud18();
    null != e &&
      Math.abs(e - (P.cur.loudAlbum ?? 99)) > 0.5 &&
      (P.queue.forEach((t) => (t.loudAlbum = e)), ENG.renorm(P.cur));
  }
  return t;
};
const BIAS18 = {};
function setBias18(e, t) {
  t && t.some((e) => e) ? (BIAS18[e] = t) : delete BIAS18[e];
  const n = Array(10).fill(0);
  (Object.values(BIAS18).forEach((e) => e.forEach((e, t) => (n[t] += +e || 0))),
    ENG.setEqBias(n.some((e) => e) ? n.map((e) => Math.max(-8, Math.min(8, e))) : null));
}
applyCar12 = function () {
  setBias18("car", DRIVE11.on && CAR12[prefs.carSound] ? CAR12[prefs.carSound] : null);
};
const TOD18 = {
  night: [0.5, 0.8, 1, 0.5, 0, -0.3, -0.8, -1.2, -1.5, -1.5],
  morning: [0, 0, 0, 0, 0, 0.3, 0.6, 1, 1.2, 1],
};
function todNow18() {
  const e = new Date().getHours();
  return e >= 22 || e < 5 ? "night" : e >= 6 && e < 10 ? "morning" : "";
}
function applyTod18() {
  setBias18("tod", prefs.todSound && todNow18() ? TOD18[todNow18()] : null);
}
(setInterval(applyTod18, 3e5), setTimeout(applyTod18, 1500));
const SB18 = { shelf: null, an: null, max: 0, buf: null };
function sbTick18() {
  if (((SB18.t = 0), !SB18.shelf || !SB18.an || audio.paused)) return;
  SB18.an.getFloatTimeDomainData(SB18.buf);
  let e = 0;
  for (let t = 0; t < SB18.buf.length; t++) e += SB18.buf[t] * SB18.buf[t];
  const t = 10 * Math.log10(e / SB18.buf.length + 1e-12),
    n = Math.max(0, Math.min(1, (-27 - t) / 16));
  try {
    SB18.shelf.gain.setTargetAtTime(SB18.max * n, ENG.ctx.currentTime, 0.15);
  } catch (e) {}
  SB18.t = setTimeout(sbTick18, 60);
}
(setInterval(() => {
  !SB18.t && SB18.shelf && SB18.an && !audio.paused && sbTick18();
}, 1e3),
  audio.addEventListener("play", () => {
    SB18.t ||
      setTimeout(() => {
        SB18.t || sbTick18();
      }, 0);
  }));
const onPhones18 = () =>
    "function" == typeof isHeadphoneOut23
      ? isHeadphoneOut23()
      : ("undefined" != typeof OUT13 && /^(bt|wired|usb)$/.test(OUT13.type || "")) ||
        (window.DESKTOP && prefs.spk3dPc),
  inCar18 = () =>
    ("undefined" != typeof OUT13 && "car" === OUT13.type) || ("undefined" != typeof DRIVE11 && DRIVE11.on),
  _fxWrap18 = window.fxWrap;
window.fxWrap = function (e, t) {
  const n = "function" == typeof _fxWrap18 ? _fxWrap18(e, t) : t(e);
  try {
    const t = e.createGain();
    ((t.channelCount = 2), (t.channelCountMode = "explicit"));
    let a = t,
      o = !1;
    const G = (t) => {
        const n = e.createGain();
        return ((n.gain.value = t), n);
      },
      s = Math.max(0, Math.min(100, +prefs.spk3d || 0)) / 100;
    if (s > 0 && (onPhones18() || window.DESKTOP)) {
      const t = e.createChannelSplitter(2),
        n = G(1),
        i = G(1 - 0.7 * s),
        r = G(1.15 * s);
      ([
        [0, -30],
        [1, 30],
      ].forEach(([n, a]) => {
        const o = e.createPanner();
        ((o.panningModel = "HRTF"),
          (o.distanceModel = "inverse"),
          (o.refDistance = 1),
          (o.rolloffFactor = 0));
        const s = (a * Math.PI) / 180;
        o.positionX
          ? ((o.positionX.value = Math.sin(s)), (o.positionY.value = 0), (o.positionZ.value = -Math.cos(s)))
          : o.setPosition(Math.sin(s), 0, -Math.cos(s));
        const i = e.createGain();
        (t.connect(i, n), i.connect(o), o.connect(r));
      }),
        a.connect(t),
        a.connect(i),
        i.connect(n),
        r.connect(n),
        (a = n),
        (o = !0));
    }
    const i = Math.max(0, Math.min(100, +prefs.smartBass || 0)) / 100;
    if (i > 0 && ("undefined" == typeof OUT13 || "speaker" !== OUT13.type)) {
      const t = e.createBiquadFilter();
      ((t.type = "lowshelf"), (t.frequency.value = 105));
      const n = e.createBiquadFilter();
      ((n.type = "lowpass"), (n.frequency.value = 120), (n.Q.value = 0.7));
      const s = e.createAnalyser();
      ((s.fftSize = 2048),
        a.connect(n),
        n.connect(s),
        a.connect(t),
        (a = t),
        (o = !0),
        (SB18.shelf = t),
        (SB18.an = s),
        (SB18.max = 9 * i),
        (SB18.buf = new Float32Array(2048)),
        (t.gain.value = 0.6 * SB18.max));
    } else ((SB18.shelf = null), (SB18.an = null));
    if (inCar18() && /^(left|right)$/.test(prefs.seatFocus || "")) {
      const t = e.createChannelSplitter(2),
        n = e.createChannelMerger(2),
        s = "left" === prefs.seatFocus ? 0 : 1;
      ([0, 1].forEach((a) => {
        const o = e.createDelay(0.01);
        o.delayTime.value = a === s ? 0.0011 : 0;
        const i = G(a === s ? 0.85 : 1);
        (t.connect(o, a), o.connect(i), i.connect(n, 0, a));
      }),
        a.connect(t),
        (a = n),
        (o = !0));
    }
    return o ? (a.connect(n.input), { input: t, output: n.output }) : n;
  } catch (e) {
    return (log("fx18", e.message), n);
  }
};
const FOC18 = { has: !1, ducked: !1, saved: null, pausedByFocus: !1, anim: null };
function volTo18(e, t) {
  clearInterval(FOC18.anim);
  const n = ENG.vol,
    a = Date.now();
  FOC18.anim = setInterval(() => {
    const o = Math.min(1, (Date.now() - a) / t),
      s = n + (e - n) * (1 - Math.pow(1 - o, 2));
    (ENG.setVol(s), o >= 1 && (clearInterval(FOC18.anim), (FOC18.anim = null)));
  }, 30);
}
function requestFocus18() {}
function onFocus18(e) {
  if ((log("audio focus", e), -3 === e))
    (FOC18.ducked || ((FOC18.saved = ENG.vol), (FOC18.ducked = !0)), volTo18(0.22 * FOC18.saved, 350));
  else if (-2 === e)
    audio.paused ||
      ((FOC18.pausedByFocus = !0),
      (FOC18.saved = FOC18.saved ?? ENG.vol),
      volTo18(0, 250),
      setTimeout(() => {
        FOC18.pausedByFocus && (audio.pause(), ENG.setVol(FOC18.saved));
      }, 280));
  else if (-1 === e)
    ((FOC18.pausedByFocus = !1),
      (FOC18.has = !1),
      audio.paused || audio.pause(),
      FOC18.ducked && (ENG.setVol(FOC18.saved), (FOC18.ducked = !1), (FOC18.saved = null)));
  else if (1 === e) {
    if ((FOC18.ducked && (volTo18(FOC18.saved, 900), (FOC18.ducked = !1)), FOC18.pausedByFocus)) {
      FOC18.pausedByFocus = !1;
      const e = FOC18.saved ?? ENG.vol;
      (ENG.setVol(0), audio.play().catch(() => {}), volTo18(e, 1200));
    }
    FOC18.saved = null;
  }
}
const _mediaCmd18 = window.mediaCmd;
window.mediaCmd = (e) => {
  const t = "string" == typeof e && e.match(/^focus:(-?\d)$/);
  if (!t) return _mediaCmd18(e);
  onFocus18(+t[1]);
};
const _ITEMS18 = ITEMS;
ITEMS = function () {
  const e = _ITEMS18(),
    ap = () => applyFx10();
  let t = -1;
  (e.forEach((e, n) => {
    "audio" === e.cat && (t = n);
  }),
    t++,
    e.splice(
      t,
      0,
      ...[
        { sec: "Sound quality" },
        {
          id: "albumAudio",
          type: "toggle",
          title: "Album versions instead of music videos",
          desc: "Plays the clean album recording when a song is a music-video upload (no intros, effects or talking)",
          kw: "atv omv official audio",
        },
        {
          id: "albumLevel",
          type: "toggle",
          title: "Album mode levelling",
          desc: "Playing an album in order keeps its quiet and loud songs as the artist intended",
          kw: "replaygain album gain dynamics",
        },
        {
          id: "todSound",
          type: "toggle",
          title: "Time-of-day sound",
          desc: () =>
            "A little warmer and softer late at night, a little brighter in the morning" +
            (todNow18() ? " · now: " + todNow18() : ""),
          apply: applyTod18,
        },
        {
          id: "spk3d",
          type: "slider",
          title: "Speakers in front of you (3D)",
          desc: "On headphones, places the music on virtual speakers in front of you instead of inside your head",
          min: 0,
          max: 100,
          step: 10,
          fmt: (e) => (e ? e + "%" : "Off"),
          apply: ap,
          kw: "spatial binaural hrtf surround",
        },
        {
          id: "smartBass",
          type: "slider",
          title: "Smart bass",
          desc: "More low end that backs off on loud parts, so it never muddies or distorts",
          min: 0,
          max: 100,
          step: 10,
          fmt: (e) => (e ? e + "%" : "Off"),
          apply: ap,
          kw: "dynamic bass boost",
        },
      ].map((e) => Object.assign({ cat: "audio" }, e)),
    ));
  const n = e.findIndex((e) => "carSound" === e.id);
  return (
    n >= 0 &&
      e.splice(n + 1, 0, {
        cat: "car",
        id: "seatFocus",
        type: "select",
        title: "Seat focus",
        desc: "Times the speakers so both sides reach your seat together — sound sits in front of you instead of on the near door",
        options: [
          ["left", "Driver · left side (US, Canada, Europe)"],
          ["right", "Driver · right side (UK, Japan, Australia)"],
          ["off", "Whole car"],
        ],
        apply: ap,
        kw: "time alignment driver passenger",
      }),
    e
  );
};
