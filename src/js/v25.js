(Object.assign(prefs, Object.assign({ endless: !0 }, load("prefs", {}))),
  load("endless25", !1) || ((prefs.endless = !0), (prefs.autoplay = !0), savePrefs(), save("endless25", !0)));
const EN25 = { busy: !1, ext: null, fails: 0, extendedFor: null };
function endlessOn25() {
  return (
    prefs.endless &&
    !P.closed &&
    !P.scanner &&
    0 === prefs.repeat &&
    !("undefined" != typeof DJ && DJ.on) &&
    !("undefined" != typeof JAM17 && "guest" === JAM17.role)
  );
}
const shuffle25 = (e) => {
  for (let n = (e = e.slice()).length - 1; n > 0; n--) {
    const t = Math.floor(Math.random() * (n + 1));
    [e[n], e[t]] = [e[t], e[n]];
  }
  return e;
};
function seed25() {
  const e = [...P.queue].reverse().find((e) => e && isSongId(e.altOf || e.id));
  if (e) return e;
  const n = ("function" == typeof recentPlayedIds ? recentPlayedIds(30) : []).find(isSongId);
  if (n && trackById(n)) return trackById(n);
  const t = [...liked].reverse().find(isSongId);
  return t ? trackById(t) : null;
}
function ownMusic25(e) {
  const n = library.filter((n) => n.file && !e.has(n.id));
  return n.length
    ? shuffle25(n).slice(0, 30)
    : shuffle25([...liked].map(trackById).filter((n) => n && !e.has(n.id))).slice(0, 30);
}
async function extend25() {
  if (EN25.busy) return EN25.ext || !1;
  ((EN25.busy = !0),
    (EN25.ext = (async () => {
      const e = new Set(P.queue.slice(-60).map((e) => e.altOf || e.id));
      let n = [];
      const t = !1 === navigator.onLine;
      if (!t) {
        if (P.radio && "function" == typeof radioMore) {
          const e = P.queue.length;
          try {
            await withTimeout(radioMore(), 15e3, "radio more");
          } catch (e) {}
          if (P.queue.length > e) return !0;
        }
        const t = seed25();
        if (t)
          try {
            const i = await withTimeout(getRadio(t.altOf || t.id), 15e3, "endless radio");
            ((n = i.items.filter((n) => n && isSongId(n.id) && !e.has(n.id)).slice(0, 25)),
              n.length &&
                (P.radio = {
                  seed: t,
                  cont: i.cont,
                  seen: new Set([...e, ...n.map((e) => e.id)]),
                  busy: !1,
                }));
          } catch (e) {
            log("endless radio", e.message);
          }
      }
      if (
        (n.length ||
          (n = t
            ? library
                .filter((n) => n.file && !e.has(n.id))
                .sort(() => Math.random() - 0.5)
                .slice(0, 30)
            : ownMusic25(e)),
        !n.length)
      )
        return !1;
      (n.forEach((e) => {
        const n = inLib(e.id) || e;
        (P.queue.push(n), P.orig && P.orig.push(n));
      }),
        log("endless: +" + n.length + " songs"),
        "function" == typeof pushQueue11 && pushQueue11());
      try {
        updatePlayerUI();
      } catch (e) {}
      return !0;
    })()));
  try {
    return await EN25.ext;
  } finally {
    ((EN25.busy = !1), (EN25.ext = null));
  }
}
const _next25 = next;
((next = function (e, n, ...t) {
  if (
    P.idx + 1 >= P.queue.length &&
    P.cur &&
    endlessOn25() &&
    (!e || !P.sleepEnd) &&
    !P.cur.live &&
    !P.cur.loop &&
    !P.cur.direct
  ) {
    "undefined" != typeof HO24 && HO24.loading++;
    const i = this;
    return void extend25()
      .then((s) => {
        s && P.idx + 1 < P.queue.length ? (P.idx++, loadCur(!0)) : _next25.call(i, e, n, ...t);
      })
      .finally(() => {
        "undefined" != typeof HO24 && ((HO24.loading = Math.max(0, HO24.loading - 1)), repush24(600));
      });
  }
  return _next25.call(this, e, n, ...t);
}),
  (window.next = next),
  audio.addEventListener("timeupdate", () => {
    const e = P.cur,
      n = audio.duration,
      t = audio.currentTime || 0;
    !e ||
      e.live ||
      e.loop ||
      e.direct ||
      !n ||
      !isFinite(n) ||
      audio.paused ||
      n - t > 50 ||
      !endlessOn25() ||
      P.queue.length - P.idx - 1 > 0 ||
      EN25.extendedFor === e ||
      ((EN25.extendedFor = e),
      extend25().then((e) => {
        e || (EN25.extendedFor = null);
      }));
  }));
const _loadCur25 = loadCur;
loadCur = async function () {
  const e = P.queue[P.idx];
  if (prefs.endless && !1 === navigator.onLine && e && !e.live && !e.file && !inLib(e.id)) {
    const e = P.queue.findIndex((e, n) => n > P.idx && (e.file || inLib(e.id)));
    if (e > 0) P.idx = e;
    else {
      const e = library.filter((e) => e.file);
      if (e.length) {
        const n = shuffle25(e).slice(0, 30);
        (P.queue.splice(P.idx + 1, 0, ...n), P.idx++, toast("Offline — playing your downloads", 2500));
      }
    }
  }
  const n = await _loadCur25.apply(this, arguments);
  return (
    P.radio &&
      P.queue.length - P.idx <= 3 &&
      "function" == typeof radioMore &&
      !1 !== navigator.onLine &&
      radioMore(),
    n
  );
};
const _streamFailed25 = streamFailed;
((streamFailed = async function (e, n) {
  const t = await _streamFailed25.apply(this, arguments);
  return prefs.endless && P.cur === e
    ? (EN25.fails++,
      EN25.fails > 8
        ? (toast("Several songs in a row wouldn't play — check your connection", 4e3), t)
        : (setTimeout(
            () => {
              if (P.cur !== e || !audio.paused) return;
              const n = $("#sheet");
              (n && n.classList.contains("show") && n.querySelector(".why7") && closeSheet(),
                toast("Couldn't play “" + (e.title || "a song") + "” — skipped", 2200),
                next(!1));
            },
            EN25.fails > 3 ? 1500 : 4e3,
          ),
          t))
    : t;
}),
  audio.addEventListener("playing", () => {
    EN25.fails = 0;
  }));
const _ITEMS25 = ITEMS;
ITEMS = function () {
  const e = _ITEMS25(),
    n = e.findIndex((e) => "play" === e.cat),
    t = {
      cat: "play",
      id: "endless",
      type: "toggle",
      title: "Keep playing forever",
      desc: "When the queue runs out, Tunebox keeps going with music like what you were playing (offline: your downloads). Songs that won't play are skipped.",
      kw: "autoplay endless continuous radio infinite",
    };
  return (n >= 0 ? e.splice(n, 0, t) : e.push(t), e);
};
