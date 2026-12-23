// v80 — playback resilience AFTER a song has started.
// Mid-song recovery (stalls, errors at t>0, expired signed URLs, offline → online, cut-off streams,
// seeks a stream can't serve), re-validation of preloaded/cached next-song URLs, and local-file fallbacks
// (missing file or codec the WebView can't play → stream the same song). Typed resolver failures live in v76.
const R80 = {
  cfg: {
    stallMs: 6e3, // no progress this long while online and wanting to play → recover
    tickMs: 1e3,
    maxConsec: 3, // recoveries in a row without 30 s of good playback in between
    maxTotal: 8, // recoveries for one song
    okResetMs: 3e4,
    netPollMs: 5e3,
    netMaxMs: 6e5, // give up waiting for the network after 10 min (stays paused, resumes on play)
    marginMs: 12e4, // a signed URL must have at least this long left
    noExpiryMaxAgeMs: 18e5, // URLs without an expiry stamp are re-resolved after 30 min
  },
  song: null,
  started: !1,
  lastPos: 0,
  lastMove: Date.now(),
  stallAt: 0,
  busy: !1,
  wantPlay: !1,
  waitNet: null,
  seek: null,
  seekFails: 0,
  consec: 0,
  total: 0,
  okAt: 0,
  pending: null,
  codecBad: new Set(),
  offered: new Set(),
};
const STAMP80 = new WeakMap(),
  offline80 = () => !1 === navigator.onLine;

// ---- URL expiry -------------------------------------------------------------------------------------
function expiry80(t) {
  let e = String(t || "");
  const s = /^https?:\/\/127\.0\.0\.1:\d+\/[^?]*\?.*?[?&]u=([^&]+)/.exec(e);
  if (s)
    try {
      e = decodeURIComponent(s[1]);
    } catch (t) {}
  const n = (t) => {
      const e = +t;
      return e > 0 ? (e > 1e12 ? e : 1e3 * e) : 0;
    },
    a =
      /[?&]expire=(\d+)/.exec(e) ||
      /[?&]Expires=(\d+)/.exec(e) ||
      /[?&]expires=(\d+)/.exec(e) ||
      /[?&]exp=(\d{9,13})\b/.exec(e) ||
      /[?&]token=(\d{9,11})_/.exec(e);
  if (a) return n(a[1]);
  const r = /[?&]X-Amz-Date=(\d{8}T\d{6}Z)/.exec(e),
    o = /[?&]X-Amz-Expires=(\d+)/.exec(e);
  if (r && o) {
    const t = r[1],
      e = Date.UTC(+t.slice(0, 4), +t.slice(4, 6) - 1, +t.slice(6, 8), +t.slice(9, 11), +t.slice(11, 13), +t.slice(13, 15));
    return e + 1e3 * +o[1];
  }
  const i = /[?&]Policy=([^&]+)/.exec(e);
  if (i)
    try {
      const t = decodeURIComponent(i[1]).replace(/-/g, "+").replace(/_/g, "=").replace(/~/g, "/"),
        e = JSON.parse(atob(t)),
        s = (((e.Statement || [])[0] || {}).Condition || {}).DateLessThan || {};
      return n(s["AWS:EpochTime"]);
    } catch (t) {}
  return 0;
}
function streamFresh80(t, e, s) {
  if (!t || /^(file|content|blob|data):/.test(t)) return !0;
  const n = Date.now(),
    a = expiry80(t);
  return a ? a - n > (null == s ? R80.cfg.marginMs : s) : !e || n - e < R80.cfg.noExpiryMaxAgeMs;
}
// engine.js asks this before reusing a preloaded deck
window.preloadFresh80 = (t, e) => streamFresh80(t, e, 3e4);

// ---- cache validation: a cached/prefetched stream is only reused while its URL is still good -----------
const _fastStream80 = fastStream;
((fastStream = async function () {
  const t = await _fastStream80.apply(this, arguments);
  return (t && "object" == typeof t && !STAMP80.has(t) && STAMP80.set(t, Date.now()), t);
}),
  (window.fastStream = fastStream));
const _cachedStream80 = cachedStream;
((cachedStream = function (t) {
  const e = _cachedStream80.apply(this, arguments);
  if (!e || streamFresh80(e.url, STAMP80.get(e))) return e;
  log("cached stream for", t, "is too old · will fetch a fresh one");
  for (const [t, s] of SCACHE) s && s.s === e && SCACHE.delete(t);
  return ("undefined" != typeof STR8 && STR8.prefetched === t && (STR8.prefetched = ""), null);
}),
  (window.cachedStream = cachedStream));

// ---- helpers ----------------------------------------------------------------------------------------
// v79 owns everything before a song has really started (its fallback chain); v80 owns everything after.
const pre80 = (t) => !!t && "undefined" != typeof play79 && play79.startPhase(t),
  canStream80 = (t) =>
    !!t && (isSongId(t) || isSc76(t) || ("function" == typeof srcOfId77 && !!srcOfId77(t))),
  streamable80 = (t) => !!t && !t.file && !t.live && !t.direct && canStream80(t.id),
  title80 = (t) => (t && t.title) || "this song";
function resetSong80(t) {
  Object.assign(R80, {
    song: t,
    started: !1,
    lastPos: 0,
    lastMove: Date.now(),
    stallAt: 0,
    seek: null,
    seekFails: 0,
    consec: 0,
    total: 0,
    okAt: 0,
    pending: null,
  });
  R80.waitNet && R80.waitNet.e !== t && clearNet80();
}
function fileGone80(t) {
  if (!hasNative || !t) return !1;
  try {
    const e = Native.fileSize(t);
    return null != e && "" !== e && (-1 === +e || 0 === +e);
  } catch (t) {
    return !1;
  }
}

// ---- event dispatch: swallow an `ended` that is really a cut-off stream -------------------------------
function cutOff80() {
  const t = P.cur;
  if (!t || t !== R80.song || !R80.started || !streamable80(t)) return !1;
  const e = audio.currentTime || 0,
    s = audio.duration;
  return s && isFinite(s) ? e < s - 5 : !!(t.durSec > 30 && e < t.durSec - 8);
}
ENG.onEvent((t, e) => {
  if ("ended" === t && cutOff80())
    return (log("resume80: stream ended early at", (audio.currentTime || 0).toFixed(1)), void recover80(P.cur, "cut off"));
  (audio._ls[t] || []).slice().forEach((s) => {
    try {
      s(e);
    } catch (e) {
      log("listener", t, e.message);
    }
  });
});

// ---- progress tracking ------------------------------------------------------------------------------
function sync80() {
  P.cur !== R80.song && resetSong80(P.cur);
}
(audio.addEventListener("timeupdate", () => {
  sync80();
  const t = audio.currentTime || 0,
    e = Date.now();
  (Math.abs(t - R80.lastPos) > 0.05 && ((R80.lastPos = t), (R80.lastMove = e), (R80.stallAt = 0)),
    !audio.paused && t > 1 && (R80.started = !0),
    R80.seek && t > R80.seek.to + 0.3 && ((R80.seek = null), (R80.seekFails = 0)),
    R80.okAt && e - R80.okAt > R80.cfg.okResetMs && e - R80.lastMove < 2e3 && ((R80.okAt = 0), (R80.consec = 0)));
}),
  audio.addEventListener("playing", () => {
    (sync80(), (R80.lastMove = Date.now()), (R80.stallAt = 0));
  }),
  ["waiting", "stalled"].forEach((t) =>
    audio.addEventListener(t, () => {
      (sync80(), R80.stallAt || (R80.stallAt = Date.now()));
    }),
  ),
  audio.addEventListener("seeking", () => {
    if ((sync80(), R80.busy)) return;
    const t = audio.currentTime || 0;
    if (Math.abs(t - R80.lastPos) < 0.5) return;
    ((R80.seek = { from: R80.seek ? R80.seek.from : R80.lastPos, to: t, at: Date.now() }),
      (R80.lastMove = Date.now()));
  }),
  audio.addEventListener("play", () => {
    if ((sync80(), R80.busy)) return;
    R80.wantPlay = !0;
    const t = P.cur;
    t &&
      t === R80.song &&
      R80.started &&
      streamable80(t) &&
      t._s &&
      t._s.url &&
      !offline80() &&
      expiry80(t._s.url) &&
      expiry80(t._s.url) < Date.now() + 5e3 &&
      (log("resume80: stream address expired while paused · refreshing"), recover80(t, "expired"));
  }),
  audio.addEventListener("pause", () => {
    R80.busy || (R80.wantPlay = !1);
  }),
  audio.addEventListener("loadedmetadata", () => {
    const t = P.cur,
      e = audio.duration;
    if (!t || !e || !isFinite(e)) return;
    (t.durSec || t.live || ((t.durSec = Math.round(e)), (t.duration = fmt(t.durSec))),
      !t.file &&
        !t.live &&
        !t.direct &&
        !isSongId(t.id) &&
        canStream80(t.id) &&
        t.durSec >= 60 &&
        e <= 31 &&
        t.durSec - e > 20 &&
        !t.preview80 &&
        ((t.preview80 = !0),
        log("resume80: only a", Math.round(e) + "s preview was served for", title80(t), "(" + t.durSec + "s)"),
        "function" == typeof streamFailed &&
          streamFailed(t, [(t.source || "source") + ": only a 30-second preview [preview_only]"])));
  }));

// ---- the recovery itself ----------------------------------------------------------------------------
function clearNet80() {
  (R80.waitNet && clearTimeout(R80.waitNet.t), (R80.waitNet = null));
}
function waitNet80(t, e, s, n) {
  if (R80.waitNet && R80.waitNet.e === t) return !0;
  (clearNet80(),
    (R80.waitNet = { e: t, pos: e, play: s, why: n, since: Date.now(), n: 0, t: 0 }),
    log("resume80: offline · waiting for the network at", e.toFixed(1), "(" + n + ")"));
  try {
    setStatus("WAITING FOR NETWORK…");
  } catch (t) {}
  return (schedNet80(), !0);
}
function schedNet80() {
  const t = R80.waitNet;
  t && (clearTimeout(t.t), (t.t = setTimeout(tryNet80, Math.min(3e4, R80.cfg.netPollMs * Math.pow(1.5, t.n++)))));
}
function tryNet80() {
  const t = R80.waitNet;
  if (!t) return;
  if (P.cur !== t.e) return clearNet80();
  if (offline80())
    return Date.now() - t.since > R80.cfg.netMaxMs
      ? (clearNet80(),
        log("resume80: still offline after", Math.round(R80.cfg.netMaxMs / 6e4), "min · pausing"),
        audio.pause(),
        void setStatus("OFFLINE · PRESS PLAY TO RETRY"))
      : schedNet80();
  (clearNet80(), log("resume80: network is back"), recover80(t.e, "reconnect", { pos: t.pos, play: t.play && R80.wantPlay, since: t.since }));
}
(window.addEventListener("online", () => {
  R80.waitNet && setTimeout(tryNet80, 300);
}),
  window.addEventListener("offline", () => {
    log("resume80: network went away", P.cur && !audio.paused ? "while playing" : "");
  }));
function handOff80(t, e) {
  if (((R80.busy = !1), P.cur !== t)) return !0;
  (log("resume80: giving up on", title80(t), "(" + e + ") after", R80.total, "tries · next song"),
    toast("Couldn't continue “" + title80(t) + "” — playing the next song", 3500));
  const s = P.idx + 1 >= P.queue.length;
  return (
    setTimeout(() => {
      P.cur === t &&
        (P.queue.length > 1 || prefs.autoplay || P.radio ? next(s && 0 === prefs.repeat, 0) : (audio.pause(), setStatus("COULDN'T CONTINUE THIS SONG"), pushMedia()));
    }, 300),
    !0
  );
}
function apply80(t, e, s, n, a) {
  ((t.streamUrl = e.url), null != e.loud && (t.loud = e.loud), (t._s = e));
  const r = !!t._relay;
  let o;
  (a && ((o = prefs.relay78), (prefs.relay78 = !r), (t._relay = !1)), (R80.wantPlay = n));
  try {
    ENG.setSrc(e.url, t);
  } finally {
    a && (prefs.relay78 = o);
  }
  a && log("resume80: switched stream path to", t._relay ? "Tunebox relay" : "direct");
  try {
    s > 0.5 && (ENG.el.currentTime = s);
  } catch (t) {}
  const i = ENG.el,
    l = () => {
      if ((audio.removeEventListener("loadedmetadata", l), P.cur === t && ENG.el === i)) {
        try {
          s > 0.5 && Math.abs((audio.currentTime || 0) - s) > 1 && (audio.currentTime = s);
        } catch (t) {}
        (n && audio.play().catch((t) => log("resume80 play()", t.message)), pushMedia());
      }
    };
  (audio.addEventListener("loadedmetadata", l),
    i.readyState >= 1 && l(),
    "undefined" != typeof STR8 && ((STR8.preloaded = ""), (STR8.lastPos = s), (STR8.lastMove = Date.now())),
    (R80.lastPos = s),
    (R80.lastMove = Date.now()),
    (R80.stallAt = 0),
    (R80.okAt = Date.now()));
  try {
    updatePlayerUI();
  } catch (t) {}
}
async function recover80(t, e, s) {
  if (((s = s || {}), !t || P.cur !== t || !streamable80(t))) return !1;
  if (R80.busy) return !0;
  sync80();
  const n = audio.currentTime || 0;
  let a = null != s.pos ? s.pos : "seek" === e && R80.seek ? R80.seek.to : n > 0.5 ? n : R80.lastPos;
  const r = null != s.play ? s.play : R80.wantPlay || !audio.paused;
  if (offline80()) return waitNet80(t, a, r, e);
  if (R80.total >= R80.cfg.maxTotal || R80.consec >= R80.cfg.maxConsec) return handOff80(t, e);
  let o = !1;
  if ("seek" === e && R80.seek) {
    if ((R80.seekFails++, R80.seekFails >= 3)) {
      const e = R80.seek.from;
      (log("resume80: this stream can't jump to", a.toFixed(1), "· back to", e.toFixed(1)),
        toast("Couldn't jump there on this stream — continuing where you were", 3e3),
        (a = e),
        (R80.seek = null));
    } else o = R80.seekFails >= 2;
  }
  ((R80.busy = !0), R80.consec++, R80.total++);
  const i = Date.now();
  log("resume80:", e, "·", title80(t), "at", a.toFixed(1) + "s", "· try", R80.consec + "/" + R80.cfg.maxConsec);
  try {
    setStatus("RECONNECTING…");
  } catch (t) {}
  const l = [];
  let c = null;
  try {
    ("function" == typeof dropStream && dropStream(t.id),
      (c = await withTimeout(
        "function" == typeof refresh79 ? refresh79(t, l) : fastStream(t.id, l, { fresh: !0 }),
        6e4,
        "re-resolve",
      )));
  } catch (t) {
    l.push(t.message);
  }
  if (P.cur !== t) return ((R80.busy = !1), !0);
  if (!c || !c.url) {
    R80.busy = !1;
    const n = l.join(" | ");
    if (offline80() || /no connection|failed to fetch|\[offline\]|network/i.test(n))
      return (R80.consec--, R80.total--, waitNet80(t, a, r, e));
    if ((log("resume80: fresh address failed", n.slice(0, 200)), "function" == typeof _streamRecover80 && "function" != typeof refresh79 && isSongId(t.id))) {
      t._rec = Math.min(t._rec || 0, 1);
      let e = !1;
      try {
        e = await _streamRecover80.call(null, t, "error");
      } catch (t) {}
      if (e) return ((R80.okAt = Date.now()), !0);
    }
    return R80.consec >= R80.cfg.maxConsec || R80.total >= R80.cfg.maxTotal || !l.length || /\[(preview_only|not_found|geo|paywalled|encrypted|auth)\]/.test(n)
      ? handOff80(t, e)
      : (setTimeout(() => {
          P.cur === t && R80.song === t && recover80(t, e, { pos: a, play: r });
        }, Math.min(8e3, 1e3 * R80.consec)),
        !0);
  }
  (log("resume80: fresh address via", c.src || "?", "in", Date.now() - i + "ms"), apply80(t, c, a, r, o), (R80.busy = !1));
  return !0;
}
window.recover80 = recover80;

// every existing caller (app.js error handler, v8 watchdog) goes through streamRecover: once a song has
// really started, recovery is ours; before that it stays with the start-of-playback chain.
const _streamRecover80 = streamRecover;
((streamRecover = async function (t, e) {
  return (
    sync80(),
    t && P.cur === t && R80.song === t && !pre80(t) && (R80.started || R80.seek || !!(t._S79 && t._S79.playing)) && streamable80(t)
      ? recover80(t, e || "error")
      : _streamRecover80.apply(this, arguments)
  );
}),
  (window.streamRecover = streamRecover));

// watchdog: no progress for stallMs while we want to play
setInterval(() => {
  const t = P.cur;
  if (!t || R80.busy || R80.waitNet || !streamable80(t)) return;
  sync80();
  const e = Date.now();
  if (audio.paused) return void (R80.lastMove = e);
  const s = audio.currentTime || 0;
  if (Math.abs(s - R80.lastPos) > 0.05) return ((R80.lastPos = s), (R80.lastMove = e), void (R80.stallAt = 0));
  if (!(R80.started || R80.seek) || pre80(t) || e - R80.lastMove < R80.cfg.stallMs) return;
  if (offline80()) return void waitNet80(t, R80.seek ? R80.seek.to : s || R80.lastPos, !0, "offline");
  recover80(t, R80.seek ? "seek" : R80.stallAt ? "stalled" : "frozen");
}, R80.cfg.tickMs);

// next song: if the prefetched stream went stale (long song, long pause), prefetch again before it is needed
audio.addEventListener("timeupdate", () => {
  const t = P.cur;
  if (!t || audio.paused || offline80() || "undefined" == typeof STR8 || "function" != typeof nextUp8) return;
  const e = audio.duration;
  if (!e || !isFinite(e) || e - (audio.currentTime || 0) > 40) return;
  const s = nextUp8();
  s &&
    STR8.prefetched === s.id &&
    !cachedStream(s.id) &&
    !SINFLIGHT.has(s.id) &&
    Date.now() - (R80.refetchAt || 0) > 15e3 &&
    ((R80.refetchAt = Date.now()),
    log("resume80: next song's stream expired · fetching a fresh one"),
    fastStream(s.id, []).catch(() => {}));
});

// ---- local files ------------------------------------------------------------------------------------
function storageOk80(t) {
  const e = library.filter((e) => e.file && e !== t).slice(0, 12);
  let s = 0;
  for (const t of e) fileGone80(t.file) && s++;
  return !(s >= 2 && s > e.length / 2);
}
function setAside80(t) {
  if (!storageOk80(t)) return (log("local: storage looks unavailable · keeping", title80(t), "in the library"), !1);
  const e = library.indexOf(t);
  if (e < 0) return !1;
  (library.splice(e, 1), saveLib());
  const s = load("libMissing", []);
  (s.some((e) => e.id === t.id) || s.push(t), save("libMissing", s.slice(-5e3)));
  try {
    ("function" == typeof refreshDlNow && refreshDlNow(), "function" == typeof renderLibrary && renderLibrary());
  } catch (t) {}
  return (log("local: set aside", title80(t), "(file missing · nothing deleted)"), !0);
}
function offerRedl80(t, e) {
  if (R80.offered.has(t.id) || !e) return;
  R80.offered.add(t.id);
  const s = () =>
    enqueue(
      {
        id: t.id,
        title: t.title,
        artist: t.artist,
        album: t.album,
        durSec: t.durSec,
        thumb: t.thumb && !/^file:/.test(t.thumb) ? t.thumb : isSongId(t.id) ? ytThumb(t.id) : "",
        source: t.source,
        scUrl: t.scUrl,
      },
      {},
    );
  document.hidden
    ? toast("“" + title80(t) + "” is missing on this device — playing it online", 3500)
    : dialog(
        "“" + title80(t) + "” is missing",
        null,
        "Download again",
        "Its file was moved or deleted outside Tunebox. It's playing online for now.",
      ).then((t) => {
        t && s();
      });
}
// stream a library song instead of its file (inLib() must not swap the file back in while loadCur runs)
function streamLocal80(t, e, s, n, a, r) {
  const o = Object.assign({}, t);
  (delete o.file, delete o.conv57, (o.local80 = e), (P.queue[P.idx] = o));
  const i = byId.get(t.id);
  byId.delete(t.id);
  let l;
  try {
    l = r.call(null, s, n);
  } finally {
    i && library.includes(i) && byId.set(t.id, i);
  }
  return (
    a > 1 &&
      audio.addEventListener("loadedmetadata", function f() {
        if ((audio.removeEventListener("loadedmetadata", f), P.cur === o))
          try {
            audio.currentTime = a;
          } catch (t) {}
      }),
    l
  );
}
function noFile80(t, e) {
  (log("local: can't play", title80(t), "(" + e + ")"),
    toast("“" + title80(t) + "” " + ("missing" === e ? "is missing on this device" : "can't be played here") + " — skipping", 3500),
    (P.cur = t));
  try {
    setStatus("missing" === e ? "FILE MISSING" : "CAN'T PLAY THIS FILE");
  } catch (t) {}
  setTimeout(() => {
    P.cur === t && P.queue.length > 1 && next(!1);
  }, 1200);
}
const _loadCur80 = loadCur;
((loadCur = async function (t, e) {
  const s = P.queue[P.idx],
    n = s && (s.file ? s : inLib(s.id));
  if (n && n.file) {
    if (fileGone80(n.file)) {
      log("local: file missing", title80(n), String(n.file).split("/").pop());
      const s = setAside80(n);
      return canStream80(n.id)
        ? (toast("“" + title80(n) + "” is missing on this device — playing it online", 3e3),
          setTimeout(() => offerRedl80(n, s), 1500),
          streamLocal80(n, "missing", t, e, 0, _loadCur80))
        : noFile80(n, "missing");
    }
    const s = "function" == typeof needsConv57 && needsConv57(n) && !convReady57(n);
    if (
      canStream80(n.id) &&
      !offline80() &&
      (R80.codecBad.has(n.id) || (s && (!hasNative || !Native.convertMedia || n.convErr57)))
    )
      return (
        log("local: can't decode", title80(n), "here · streaming it instead (file untouched)"),
        streamLocal80(n, "codec", t, e, 0, _loadCur80)
      );
  }
  return _loadCur80.apply(this, arguments);
}),
  (window.loadCur = loadCur));
const _convFallback80 = window.convFallback57;
window.convFallback57 = function (t) {
  if (!t || !t.file) return !!_convFallback80 && _convFallback80.apply(this, arguments);
  const e = audio.currentTime || 0;
  if (fileGone80(t.file)) {
    log("local: file vanished while playing", title80(t));
    const s = setAside80(t);
    return canStream80(t.id)
      ? (streamLocal80(t, "missing", !0, 0, e, _loadCur80), setTimeout(() => offerRedl80(t, s), 1500), !0)
      : (noFile80(t, "missing"), !0);
  }
  if (_convFallback80 && _convFallback80.apply(this, arguments)) return !0;
  return !(!canStream80(t.id) || offline80() || R80.codecBad.has(t.id)) &&
    (R80.codecBad.add(t.id),
    log("local: this WebView can't decode", title80(t), "· streaming it instead (file untouched)"),
    toast("This file's format can't be played here — playing it online", 3e3),
    streamLocal80(t, "codec", !0, 0, e, _loadCur80),
    !0);
};
// a re-download of a set-aside song keeps its play count and date added
const _postProcess80 = postProcess;
((postProcess = async function (t) {
  try {
    const e = load("libMissing", []),
      s = t && e.find((e) => e.id === t.id);
    s &&
      ((t.plays = (s.plays || 0) + (t.plays || 0)),
      (t.added = s.added || t.added),
      s.lastPlayed && (t.lastPlayed = s.lastPlayed),
      save(
        "libMissing",
        e.filter((t) => t !== s),
      ),
      log("local: re-downloaded", title80(t), "· kept its history"));
  } catch (t) {}
  return _postProcess80.apply(this, arguments);
}),
  (window.postProcess = postProcess));
