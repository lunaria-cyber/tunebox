// v81 background library check state (read by v84's relink so the two never work from different snapshots)
const LIBCHK81 = { pending: !1 };
let library = load("library", []),
  playlists = load("playlists", []),
  musicDir = hasNative ? Native.musicDir() : "/sdcard/Music";
((Array.isArray(library) || (library = [])),
  (library = library.filter((e) => e && "object" == typeof e && null != e.id && "" !== e.id)),
  library.forEach((e) => {
    ("string" != typeof e.id && (e.id = String(e.id)),
      null == e.title || "string" == typeof e.title || (e.title = String(e.title)),
      null == e.artist || "string" == typeof e.artist || (e.artist = String(e.artist)),
      null == e.album || "string" == typeof e.album || (e.album = ""));
  }),
  (Array.isArray(playlists) || (playlists = [])),
  (playlists = playlists.filter((e) => e && "object" == typeof e)),
  playlists.forEach((e, t) => {
    (e.id || (e.id = "pl" + t + "_" + Date.now().toString(36)),
      "string" != typeof e.name && (e.name = null == e.name ? "Playlist" : String(e.name)),
      (e.ids = Array.isArray(e.ids) ? e.ids.filter((e) => null != e).map(String) : []));
  }));
(library.forEach((e) => {
  (e.durSec || (e.durSec = parseDur(e.duration)),
    e.source || (e.source = "youtube"),
    null == e.plays && (e.plays = 0));
}),
  hasNative &&
    (() => {
      let e = load("libMissing", []);
      const ids81 = new Set(library.map((e) => e.id)),
        t = library.concat(e.filter((e) => !ids81.has(e.id))),
        size81 = (e) => {
          try {
            return Native.fileSize(e.file);
          } catch (e) {
            return -2;
          }
        },
        apply81 = (s, late) => {
          const i = s.filter((e) => e > 0).length,
            a = t.length - i;
          if (!musicDir || !s.every((e) => -2 !== e) || (a >= 3 && a > t.length / 2))
            return void (
              a && log("library check skipped:", a, "of", t.length, "files didn't answer — keeping everything")
            );
          let n = t.filter((e, t) => s[t] > 0);
          const l = t.filter((e, t) => !(s[t] > 0));
          let miss = l;
          if (late) {
            // v81: checked in the background — apply the result to the library as it is now.
            // review: a song re-linked (v84, 5 s), re-downloaded or moved since the snapshot has a new file and
            // a song the user removed meanwhile is gone on purpose: neither is "missing". libMissing as it is now
            // (v84 relink / v80 set-aside / restore / "Download again" changed it) is the base of the new list.
            const cur = new Map(library.map((e) => [e.id, e])),
              gone = new Set(
                l.filter((e) => ids81.has(e.id) && cur.has(e.id) && cur.get(e.id).file === e.file).map((e) => e.id),
              ),
              have = new Set(library.map((e) => e.id));
            n = library
              .filter((e) => !gone.has(e.id))
              .concat(n.filter((e) => !have.has(e.id) && !ids81.has(e.id)));
            const inN = new Set(n.map((e) => e.id)),
              seen = new Set();
            miss = load("libMissing", [])
              .concat(l.filter((e) => gone.has(e.id)).map((e) => cur.get(e.id)))
              .filter((e) => e && !inN.has(e.id) && !seen.has(e.id) && seen.add(e.id));
            if (miss.length === load("libMissing", []).length && n.length === library.length) return;
          } else if (l.length === e.length && n.length === load("library", []).length) return;
          ((library = n),
            save("libMissing", miss.slice(-5e3)),
            save("library", library),
            late &&
              (reindex(), "function" == typeof renderLibrary && ((renderLibrary.dirty = !0), renderLibrary())),
            l.length &&
              log(
                "set aside",
                l.length,
                "songs whose files are missing:",
                l
                  .slice(0, 5)
                  .map((e) => e.title)
                  .join(", "),
              ));
        };
      if (t.length <= 1500) return apply81(t.map(size81), !1);
      // v81: big libraries — one bridge call per file blocked startup for seconds; check in small
      // slices after the app is up instead.
      const s = [];
      let k = 0;
      const step = () => {
        const end = Math.min(t.length, k + 200);
        for (; k < end; k++) s.push(size81(t[k]));
        k < t.length
          ? setTimeout(step, 0)
          : (() => {
              try {
                apply81(s, !0);
              } finally {
                LIBCHK81.pending = !1;
              }
            })();
      };
      ((LIBCHK81.pending = !0), setTimeout(step, 2500));
    })());
const byId = new Map(),
  reindex = () => {
    (byId.clear(), library.forEach((e) => byId.set(e.id, e)));
  };
function saveLib() {
  (reindex(), save("library", library));
}
function savePl() {
  save("playlists", playlists);
}
reindex();
const inLib = (e) => byId.get(e);
let songMeta = load("songMeta", {});
const trackById = (e) => byId.get(e) || songMeta[e] || null,
  allSongs = () => {
    const e = new Map();
    library.forEach((t) => e.set(t.id, t));
    for (const t in songMeta) e.has(t) || e.set(t, songMeta[t]);
    return [...e.values()];
  };
function artHTML(e, t) {
  const s = e && (e.thumb || e.art);
  return s
    ? `<img class="art ${t || ""}" loading="lazy" decoding="async" src="${esc(s)}" alt="" onerror="this.outerHTML='<div class=&quot;art ph ${t || ""}&quot; style=&quot;--h:${hue(e.title)}&quot;>${esc(initials(e.title))}</div>'">`
    : `<div class="art ph ${t || ""}" style="--h:${hue(e && e.title)}">${esc(initials(e && e.title))}</div>`;
}
let jobs = load("jobs", [])
  .filter((e) => "done" !== e.state)
  .map((e) => Object.assign(e, { state: "failed" === e.state ? "failed" : "queued", pct: 0 }));
const saveJobs = () =>
  save(
    "jobs",
    jobs
      .filter((e) => "done" !== e.state)
      .map((e) => ({
        key: e.key,
        item: e.item,
        state: e.state,
        error: e.error,
        playlist: e.playlist,
        play: !1,
        retryAt71: e.retryAt71,
      })),
  );
let running = 0;
const keyId = load("keyId", {});
function jobFor(e) {
  return jobs.find((t) => t.key === e);
}
function enqueue(e, t) {
  t = t || {};
  const s = e.id || "sp:" + (e.spotify || norm(e.artist + " " + e.title));
  if (
    (!e.id && keyId[s] && inLib(keyId[s]) && (e = Object.assign({}, e, { id: keyId[s] })),
    e.id && inLib(e.id))
  )
    return (t.playlist && addToPlaylist(t.playlist, e.id, !0), t.play && playIds([e.id], 0), null);
  let i = jobFor(s);
  return !i || ("queued" !== i.state && "active" !== i.state && "matching" !== i.state)
    ? (i && jobs.splice(jobs.indexOf(i), 1),
      (i = {
        key: s,
        item: Object.assign({}, e),
        state: "queued",
        pct: 0,
        error: "",
        playlist: t.playlist || null,
        play: !!t.play,
      }),
      t.front ? jobs.unshift(i) : jobs.push(i),
      saveJobs(),
      renderTransfers(),
      refreshJob(i),
      pump(),
      i)
    : (t.play && (i.play = !0), i);
}
let wifiWait = !1;
function pump() {
  const e = Math.max(1, Math.min(4, +prefs.parallel || 2));
  if (prefs.wifiOnly && hasNative && jobs.some((e) => "queued" === e.state) && Native.isMetered())
    return (
      wifiWait ||
        ((wifiWait = !0),
        toast("Downloads paused · waiting for Wi-Fi", 3e3),
        log("waiting for unmetered network")),
      clearTimeout(pump.t),
      (pump.t = setTimeout(pump, 3e4)),
      void updateBadges()
    );
  for (wifiWait = !1; running < e;) {
    const e = jobs.find((e) => "queued" === e.state);
    if (!e) break;
    (running++,
      runJob(e).finally(() => {
        (running--, pump(), updateBadges());
      }));
  }
  updateBadges();
}
async function runJob(e) {
  const t = e.item;
  try {
    if (!t.id) {
      ((e.state = "matching"), refreshJob(e));
      const s = await findOnYouTube(t);
      if (
        ((t.id = s.id),
        (t.ytTitle = s.title),
        (t.durSec = t.durSec || s.durSec),
        t.art || (t.art = s.thumb),
        inLib(t.id))
      )
        return void finishJob(e, inLib(t.id));
    }
    ((e.state = "active"), (e.pct = 0), refreshJob(e));
    const s = await downloadAudio(t, (t) => {
      ((e.pct = t), refreshJob(e));
    });
    finishJob(e, s);
  } catch (s) {
    ((e.state = "failed"),
      (e.error = s.message),
      log("job failed", t.title, s.message),
      refreshJob(e),
      saveJobs(),
      renderTransfers(),
      toast("Failed: " + (t.title || "track") + " — " + s.message.slice(0, 70), 3500));
  }
}
function finishJob(e, t) {
  ((e.state = "done"),
    (e.pct = 100),
    (e.item.id = t.id),
    e.key !== t.id && ((keyId[e.key] = t.id), save("keyId", keyId)),
    imp &&
      imp.tracks.forEach((s) => {
        s._k === e.key && (s.id = t.id);
      }),
    e.playlist && addToPlaylist(e.playlist, t.id, !0),
    refreshJob(e),
    saveJobs(),
    renderTransfers(),
    e.play && playIds([t.id], 0),
    setTimeout(() => {
      const t = jobs.indexOf(e);
      t >= 0 && "done" === e.state && (jobs.splice(t, 1), renderTransfers());
    }, 4e3));
}
async function downloadAudio(e, t) {
  const s = [],
    i = audioBase(e);
  for await (const a of streamCandidates(e.id, s)) {
    const l = i + "." + (a.ext || (/mp4/.test(a.mime) ? "m4a" : "webm")),
      n = l + ".part",
      r =
        "SOUNDCLOUD" === a.src
          ? { "User-Agent": a.ua, Accept: "*/*", "Accept-Encoding": "identity" }
          : {
              "User-Agent": a.ua,
              Accept: "*/*",
              "Accept-Encoding": "identity",
              Origin: "https://www.youtube.com",
              Referer: "https://www.youtube.com/",
            };
    let o = !0,
      d = 0,
      c = "";
    const u = a.len;
    if (a.hls)
      try {
        d = await scHlsToFile76(a, n, t);
      } catch (e) {
        ((o = !1), (c = e.message));
      }
    else if (u) {
      const e = 9961472;
      for (let s = 0; s < u;) {
        const i = Math.min(u, s + e) - 1;
        let l,
          p = a.url,
          f = r;
        "param" === a.ranged
          ? (p += (p.includes("?") ? "&" : "?") + "range=" + s + "-" + i)
          : (f = Object.assign({ Range: "bytes=" + s + "-" + i }, r));
        for (
          let e = 0;
          e < 3 &&
          ((l = await http("GET", p, f, "", n, s > 0, (e) =>
            t(Math.min(99, Math.round((100 * (s + e)) / u))),
          )),
          -1 === l.status);
          e++
        )
          await sleep(800 * (e + 1));
        const m = +l.body || 0;
        if (200 === l.status && "header" === a.ranged) {
          if (((d = m), m >= 0.98 * u)) break;
          ((o = !1), (c = "partial body"));
          break;
        }
        if ((200 !== l.status && 206 !== l.status) || m <= 0) {
          ((o = !1), (c = "HTTP " + l.status));
          break;
        }
        ((s += m), (d = s));
      }
    } else {
      const e = await http("GET", a.url, r, "", n, !1, (e) => t(Math.min(95, Math.round(e / 6e4))));
      200 !== e.status && 206 !== e.status ? ((o = !1), (c = "HTTP " + e.status)) : (d = +e.body);
    }
    if (o && d > 10240) {
      (Native.renameFile(n, l), promoteClient(a.src));
      const s = musicDir + "/" + e.id + ".jpg";
      let i = "";
      for (const t of [e.art, e.thumb, isSongId(e.id) ? ytThumb(e.id) : ""].filter(Boolean)) {
        const e = await http("GET", t, { "User-Agent": WEB_UA }, "", s, !1);
        if (e.status >= 200 && e.status < 300 && +e.body > 500) {
          i = "file://" + s + "?v=" + Date.now();
          break;
        }
      }
      const r = a.details || {},
        o = {
          id: e.id,
          title: e.title || r.title || "Unknown",
          artist: e.artist || r.author || "",
          album: e.album || "",
          durSec: e.durSec || r.durSec || 0,
          duration: fmt(e.durSec || r.durSec),
          file: l,
          size: d,
          thumb: i,
          source: "soundcloud" === e.source ? "soundcloud" : e.spotify ? "spotify" : "youtube",
          added: Date.now(),
          plays: 0,
          loud: a.loud,
          scUrl: e.scUrl || void 0,
        };
      return (
        t(99),
        await postProcess(o),
        library.unshift(o),
        saveLib(),
        renderLibrary(),
        refreshResultRow(e.id),
        updateStorage(),
        log("saved", o.title, fmtBytes(d), "via", a.src),
        toast("Saved · " + o.title),
        o
      );
    }
    (Native.deleteFile(n), s.push(a.src + " download: " + c), log("download failed via", a.src, c));
  }
  const a = new Error(s.length ? "all sources failed (see System → log)" : "no sources");
  throw ((a.errs = s), a);
}
function retryJob(e) {
  const t = jobFor(e);
  t &&
    ((t.state = "queued"), (t.error = ""), (t.pct = 0), saveJobs(), refreshJob(t), renderTransfers(), pump());
}
function removeJob(e) {
  const t = jobFor(e);
  t &&
    "active" !== t.state &&
    "matching" !== t.state &&
    (jobs.splice(jobs.indexOf(t), 1), saveJobs(), renderTransfers(), refreshJob(t), updateBadges());
}
function updateBadges() {
  const e = jobs.filter((e) => "queued" === e.state || "active" === e.state || "matching" === e.state).length;
  for (const t of ["#navBadge", "#hdrBadge"]) {
    const s = $(t);
    ((s.style.display = e ? "" : "none"), (s.textContent = e));
  }
  ($("#netDot").classList.toggle("busy", e > 0),
    ($("#sysLine").textContent = e
      ? `SYS://TRANSFER · ${e} ACTIVE`
      : netOk
        ? "SYS://AUDIO.CORE v7.0 · ONLINE"
        : "SYS://AUDIO.CORE v7.0 · OFFLINE"));
}
let netOk = !0;
function setNet(e) {
  e !== netOk && ((netOk = e), updateBadges());
}
function dlButton(e, t) {
  !t && keyId[e] && (t = keyId[e]);
  const s = jobFor(e) || (t && jobFor(t));
  if (t && inLib(t))
    return `<button class="dl done" data-play="${esc(t)}"><span class="hex"></span>${ICON.play.replace("<svg", '<svg class="i"')}</button>`;
  if (s && "active" === s.state) {
    const e = 2 * Math.PI * 19;
    return `<div class="dl"><svg class="ring" viewBox="0 0 46 46"><circle class="bgc" cx="23" cy="23" r="19"/><circle class="fg" cx="23" cy="23" r="19" stroke-dasharray="${e}" stroke-dashoffset="${e * (1 - s.pct / 100)}"/></svg><span class="pct">${s.pct}</span></div>`;
  }
  return !s || ("queued" !== s.state && "matching" !== s.state)
    ? s && "failed" === s.state
      ? `<button class="dl fail" data-retry="${esc(s.key)}"><span class="hex"></span>${ICON.retry}</button>`
      : `<button class="dl" data-dl="${esc(e)}"><span class="hex"></span>${ICON.dl}</button>`
    : `<div class="dl wait"><svg class="ring" viewBox="0 0 46 46"><circle class="bgc" cx="23" cy="23" r="19"/><circle class="fg" cx="23" cy="23" r="19"/></svg>${ICON.clock}</div>`;
}
function refreshJob(e) {
  ($$(`[data-k="${CSS.escape(e.key)}"]`).forEach((t) => (t.innerHTML = dlButton(e.key, e.item.id))),
    e.item.id &&
      e.item.id !== e.key &&
      $$(`[data-k="${CSS.escape(e.item.id)}"]`).forEach(
        (t) => (t.innerHTML = dlButton(e.item.id, e.item.id)),
      ));
  const t = document.querySelector(`[data-tr="${CSS.escape(e.key)}"] .stat`);
  (t && ((t.className = "stat " + stClass(e)), (t.textContent = stText(e))), updateBadges());
}
const stText = (e) =>
    ({
      queued: "Waiting",
      matching: "Finding it on YouTube…",
      active: "Downloading " + e.pct + "%",
      done: "Done",
      failed: "Failed · " + (e.error || ""),
    })[e.state] || e.state,
  stClass = (e) => ("done" === e.state ? "ok" : "failed" === e.state ? "bad" : "run");
function refreshResultRow(e) {
  $$(`[data-k="${CSS.escape(e)}"]`).forEach((t) => (t.innerHTML = dlButton(e, e)));
}
const P = {
  queue: [],
  orig: null,
  idx: -1,
  cur: null,
  ctx: "LIBRARY",
  closed: !1,
  sleepAt: 0,
  sleepEnd: !1,
  fade: null,
};
function trackObj(e) {
  return "string" == typeof e ? trackById(e) : e;
}
function playIds(e, t, s) {
  const i = e.map(trackObj).filter(Boolean);
  i.length && playList(i, t || 0, s);
}
function playList(e, t, s) {
  ((P.radio = null),
    (P.scanner = null),
    (P.scanWait = !1),
    (P.queue = e.slice()),
    (P.orig = null),
    (P.ctx = s || "LIBRARY"),
    (P.idx = Math.max(0, Math.min(t || 0, P.queue.length - 1))),
    prefs.shuffle && applyShuffle(!0),
    loadCur(!0));
}
function applyShuffle(e) {
  const t = P.queue[P.idx];
  if (e) {
    P.orig = P.queue.slice();
    const e = P.queue.filter((e, t) => t !== P.idx);
    for (let t = e.length - 1; t > 0; t--) {
      const s = Math.floor(Math.random() * (t + 1));
      [e[t], e[s]] = [e[s], e[t]];
    }
    ((P.queue = t ? [t].concat(e) : e), (P.idx = 0));
  } else P.orig && ((P.queue = P.orig), (P.orig = null), (P.idx = Math.max(0, P.queue.indexOf(t))));
}
async function loadCur(e, t) {
  const s = P.queue[P.idx];
  if (!s) return;
  const i = s.file ? s : inLib(s.id);
  if (i && i !== s) return ((P.queue[P.idx] = i), loadCur(e, t));
  if (
    ((P.cur = s),
    (P.closed = !1),
    (P.xfading = !1),
    (P.preloaded = null),
    (P.silentChecks = 0),
    lyr.reset(s),
    s.live || s.direct)
  )
    (ENG.setSrc(s.stream, s), s.live && rbClick(s.uuid), (s.lastPlayed = Date.now()));
  else if (s.file)
    (ENG.setSrc("file://" + s.file, s, { fade: t || 0 }),
      (s.lastPlayed = Date.now()),
      save("library", library));
  else {
    (($("#fullTitle").textContent = s.title), setStatus("RESOLVING STREAM…"));
    const e = [];
    let i = null;
    if (((i = await fastStream(s.id, e)), P.cur !== s)) return;
    if (!i) return streamFailed(s, e);
    ("function" == typeof streamOk && streamOk(i),
      (s.streamUrl = i.url),
      (s.loud = i.loud),
      (s._s = i),
      ENG.setSrc(i.url, s, { fade: t || 0 }),
      P.radio && prefs.radioSave && enqueue(s, {}));
  }
  (P.radio && P.queue.length - P.idx <= 3 && radioMore(),
    e && audio.play().catch((e) => log("play()", e.message)),
    updatePlayerUI(),
    markPlaying(),
    pushMedia(),
    video.onTrack(s),
    prefs.autoLyrics && (lyr.open || $("#full").classList.contains("open")) && lyr.load(s));
}
function setStatus(e) {
  $("#fullCtx").textContent = e;
}
function next(e, t) {
  if (P.cur) {
    if (e && 2 === prefs.repeat) return ((audio.currentTime = 0), void audio.play());
    if (P.sleepEnd && e) stopForSleep();
    else {
      if (P.idx + 1 >= P.queue.length && P.scanner)
        return (
          (P.scanWait = !0),
          updatePlayerUI(),
          pushMedia(),
          void setStatus("🚨 LISTENING · WAITING FOR THE NEXT CALL")
        );
      if (P.idx + 1 >= P.queue.length) {
        if (e && 0 === prefs.repeat)
          return (audio.pause(), (audio.currentTime = 0), updatePlayerUI(), void pushMedia());
        (prefs.shuffle && P.orig && applyShuffle(!0), (P.idx = 0));
      } else P.idx++;
      loadCur(!0, t);
    }
  }
}
function prev() {
  if (P.cur) {
    if (audio.currentTime > 4) return ((audio.currentTime = 0), void pushMedia());
    ((P.idx = P.idx - 1 < 0 ? (prefs.repeat ? P.queue.length - 1 : 0) : P.idx - 1), loadCur(!0));
  }
}
function toggle() {
  P.cur && (audio.paused ? ((P.closed = !1), audio.play()) : audio.pause());
}
function playNext(e) {
  if (!P.cur) return playList([e], 0);
  (P.queue.splice(P.idx + 1, 0, e), P.orig && P.orig.push(e), toast("Plays next · " + e.title));
}
function addQueue(e) {
  if (!P.cur) return playList([e], 0);
  (P.queue.push(e), P.orig && P.orig.push(e), toast("Added to queue"));
}
function removeFromPlayer(e) {
  const t = P.cur && P.cur.id === e;
  ((P.queue = P.queue.filter((t) => t.id !== e)),
    P.orig && (P.orig = P.orig.filter((t) => t.id !== e)),
    t
      ? (audio.pause(),
        audio.removeAttribute("src"),
        audio.load(),
        P.queue.length
          ? ((P.idx = Math.min(P.idx, P.queue.length - 1)), loadCur(!1))
          : ((P.cur = null),
            (P.idx = -1),
            $("#mini").classList.remove("show"),
            closeFull(),
            hasNative && Native.mediaStop()))
      : P.cur && (P.idx = P.queue.indexOf(P.cur)));
}
let lastPush = 0;
function pushMedia() {
  if (!hasNative || !P.cur || P.closed) return;
  lastPush = Date.now();
  const e = P.cur,
    t = e.thumb && e.thumb.startsWith("file://") ? e.thumb.slice(7).split("?")[0] : "";
  Native.media(
    e.title || "",
    e.artist || "",
    t,
    !audio.paused,
    Math.round(1e3 * (audio.currentTime || 0)),
    e.live || !isFinite(audio.duration || 0) ? 0 : Math.round(1e3 * (audio.duration || e.durSec || 0)),
  );
}
function setSleep(e) {
  ((P.sleepEnd = "end" === e),
    (P.sleepAt = "number" == typeof e && e > 0 ? Date.now() + 6e4 * e : 0),
    updateSleepLbl(),
    toast(
      0 === e ? "Sleep timer off" : "end" === e ? "Stopping after this track" : "Sleep in " + e + " min",
    ));
}
function stopForSleep() {
  ((P.sleepAt = 0), (P.sleepEnd = !1), updateSleepLbl());
  let e = audio.volume;
  (clearInterval(P.fade),
    (P.fade = setInterval(() => {
      ((e -= 0.05),
        e <= 0
          ? (clearInterval(P.fade),
            audio.pause(),
            (audio.volume = 1),
            pushMedia(),
            toast("Sleep timer · goodnight"))
          : (audio.volume = e));
    }, 250)));
}
function updateSleepLbl() {
  const e = $("#sleepBtn"),
    t = $("#sleepLbl");
  P.sleepEnd
    ? ((t.textContent = "End"), e.classList.add("on"))
    : P.sleepAt
      ? ((t.textContent = Math.max(1, Math.ceil((P.sleepAt - Date.now()) / 6e4)) + "m"),
        e.classList.add("on"))
      : ((t.textContent = "Sleep"), e.classList.remove("on"));
}
function updatePlayerUI() {
  const e = P.cur,
    t = !audio.paused;
  if (
    (($("#miniPlay").innerHTML = t ? ICON.pause : ICON.play),
    ($("#playBtn").innerHTML = t ? ICON.pause : ICON.play),
    $("#full").classList.toggle("paused", !t),
    document.body.classList.toggle("paused", !t),
    !e)
  )
    return;
  $("#mini").classList.add("show");
  const s = e.id + "|" + (e.thumb || e.art || "");
  if (updatePlayerUI.key !== s) {
    ((updatePlayerUI.key = s), ($("#miniArt").innerHTML = artHTML(e)));
    const t = e.thumb || e.art;
    $("#disc").innerHTML = t
      ? `<img src="${esc(t)}" alt="" onerror="this.outerHTML='<div class=&quot;ph&quot;>♪</div>'">`
      : `<div class="ph" style="--h:${hue(e.title)}">${esc(initials(e.title))}</div>`;
  }
  (($("#miniTitle").textContent = e.title),
    ($("#fullTitle").textContent = e.title),
    ($("#miniSub").textContent = e.artist || ""),
    ($("#fullSub").textContent = e.artist || ""),
    setStatus(e.live ? "● LIVE RADIO" : e.file || e.direct ? P.ctx : "STREAMING · NOT SAVED"),
    ($("#saveBtn").style.display = e.file || e.live || e.direct ? "none" : ""),
    $("#shuffleBtn").classList.toggle("on", !!prefs.shuffle),
    ($("#repeatBtn").innerHTML = 2 === prefs.repeat ? ICON.repeat1 : ICON.repeat),
    $("#repeatBtn").classList.toggle("on", prefs.repeat > 0),
    onPlayerUI(e));
}
function markPlaying() {
  ($$(".row.playing").forEach((e) => e.classList.remove("playing")),
    P.cur && $$(`.row[data-id="${CSS.escape(P.cur.id)}"]`).forEach((e) => e.classList.add("playing")));
}
((window.mediaCmd = (e) => {
  "play" === e
    ? ((P.closed = !1), audio.play())
    : "pause" === e
      ? audio.pause()
      : "toggle" === e
        ? toggle()
        : "next" === e
          ? next(!1)
          : "prev" === e
            ? prev()
            : "close" === e
              ? ((P.closed = !0), audio.pause())
              : e.startsWith("seek:") && (audio.currentTime = +e.slice(5) / 1e3);
}),
  setInterval(() => {
    P.sleepAt && (Date.now() >= P.sleepAt ? stopForSleep() : updateSleepLbl());
  }, 5e3));
let seeking = !1;
function setSeekUI(e) {
  const t = 100 * Math.max(0, Math.min(1, e));
  (($("#seekFill").style.width = t + "%"), ($("#seekKnob").style.left = t + "%"));
}
(audio.addEventListener("timeupdate", () => {
  const e = audio.duration || (P.cur && P.cur.durSec) || 0,
    t = audio.currentTime || 0;
  if (
    (($("#miniProg").style.width = e ? (t / e) * 100 + "%" : 0),
    seeking || (setSeekUI(e ? t / e : 0), ($("#tCur").textContent = fmt(t))),
    ($("#tDur").textContent = !isFinite(e) || (P.cur && P.cur.live) ? "LIVE" : fmt(e)),
    Date.now() - lastPush > 15e3 && !audio.paused && pushMedia(),
    !audio.paused &&
      P.cur &&
      (stats.tick(P.cur, t),
      lyr.sync(t),
      video.sync(),
      ENG.enhanced &&
        P.cur.file &&
        t > 3 &&
        P.silentChecks < 3 &&
        t > [3, 9, 16][P.silentChecks] &&
        (ENG.isSilent()
          ? (P.silentChecks++, P.silentChecks >= 3 && ENG.fallbackToBasic())
          : (P.silentChecks = 9)),
      e && isFinite(e) && 2 !== prefs.repeat && !P.sleepEnd))
  ) {
    const s = P.queue[P.idx + 1] || (1 === prefs.repeat ? P.queue[0] : null),
      i = s && (s.file ? s : inLib(s.id)),
      a = e - t;
    if (i && i.file) {
      const e = +prefs.crossfade || 0;
      if (e > 0 && a <= e && !P.xfading && P.cur.file)
        return ((P.xfading = !0), void next(!1, Math.max(0.5, a)));
      prefs.gapless &&
        a < 12 &&
        P.preloaded !== i.id &&
        ((P.preloaded = i.id), ENG.preload("file://" + i.file));
    }
  }
}),
  audio.addEventListener("play", () => {
    (updatePlayerUI(), pushMedia());
  }),
  audio.addEventListener("pause", () => {
    (updatePlayerUI(), pushMedia());
  }),
  audio.addEventListener("loadedmetadata", () => {
    (updatePlayerUI(), pushMedia());
    const e = P.cur;
    e &&
      e.file &&
      audio.duration &&
      isFinite(audio.duration) &&
      Math.abs((e.durSec || 0) - audio.duration) > 2 &&
      ((e.durSec = Math.round(audio.duration)), (e.duration = fmt(e.durSec)), save("library", library));
  }),
  audio.addEventListener("seeked", pushMedia),
  audio.addEventListener("ended", () => next(!0)),
  audio.addEventListener("error", () => {
    const e = P.cur;
    if (e && audio.getAttribute("src"))
      if ((log("audio error", audio.error && audio.error.code, e.title), e.live))
        (toast("Station offline — trying the next one"),
          P.queue.length > 1 && setTimeout(() => next(!1), 800));
      else if (e.direct) (log("call audio failed", e.stream), setTimeout(() => next(!0), 300));
      else if (e.file) {
        if ("function" == typeof convFallback57 && convFallback57(e)) return;
        (toast("Can't play this file, skipping"), setTimeout(() => next(!1), 600));
      } else {
        const fallback = () => {
          P.cur === e && (toast("Stream blocked — downloading instead"), enqueue(e, { play: !0, front: !0 }));
        };
        "function" == typeof streamRecover
          ? streamRecover(e, "error").then((e) => {
              e || fallback();
            }, fallback)
          : fallback();
      }
  }),
  (() => {
    const e = $("#seek"),
      frac = (t) => {
        const s = e.getBoundingClientRect();
        return ((t.touches ? t.touches[0] : t).clientX - s.left) / s.width;
      };
    let t = 0;
    const startS = (e) => {
        P.cur &&
          ((seeking = !0),
          (t = frac(e)),
          setSeekUI(t),
          ($("#tCur").textContent = fmt(t * (audio.duration || 0))));
      },
      moveS = (e) => {
        seeking &&
          ((t = frac(e)),
          setSeekUI(t),
          ($("#tCur").textContent = fmt(Math.max(0, Math.min(1, t)) * (audio.duration || 0))),
          e.preventDefault && e.cancelable && e.preventDefault());
      },
      endS = () => {
        seeking &&
          ((seeking = !1),
          audio.duration && (audio.currentTime = Math.max(0, Math.min(0.999, t)) * audio.duration));
      };
    (e.addEventListener("touchstart", startS, { passive: !0 }),
      e.addEventListener("touchmove", moveS, { passive: !1 }),
      e.addEventListener("touchend", endS),
      e.addEventListener("mousedown", (e) => {
        startS(e);
        const mm = (e) => moveS(e),
          mu = () => {
            (endS(), removeEventListener("mousemove", mm), removeEventListener("mouseup", mu));
          };
        (addEventListener("mousemove", mm), addEventListener("mouseup", mu));
      }));
  })(),
  ($("#miniPlay").onclick = (e) => {
    (e.stopPropagation(), toggle());
  }),
  ($("#miniNext").onclick = (e) => {
    (e.stopPropagation(), next(!1));
  }),
  ($("#miniPrev").onclick = (e) => {
    (e.stopPropagation(), prev());
  }),
  ($("#playBtn").onclick = toggle),
  ($("#nextBtn").onclick = () => next(!1)),
  ($("#prevBtn").onclick = prev),
  ($("#shuffleBtn").onclick = () => {
    ((prefs.shuffle = !prefs.shuffle),
      savePrefs(),
      P.cur && applyShuffle(prefs.shuffle),
      updatePlayerUI(),
      toast(prefs.shuffle ? "Shuffle on" : "Shuffle off"));
  }),
  ($("#repeatBtn").onclick = () => {
    ((prefs.repeat = (prefs.repeat + 1) % 3),
      savePrefs(),
      updatePlayerUI(),
      toast(["Repeat off", "Repeat all", "Repeat one"][prefs.repeat]));
  }));
const openFull = () => {
    P.cur && ($("#full").classList.add("open"), spec.start(), onFullOpen());
  },
  closeFull = () => {
    ($("#full").classList.remove("open"), spec.stop());
  };
function openSheet(e, t) {
  (($("#sheetBody").innerHTML = e),
    $("#sheet").classList.add("show"),
    $("#veil").classList.add("show"),
    ($("#sheet").onclick = (e) => {
      const s = e.target.closest("[data-o]");
      s && (t(s.dataset.o, s) || closeSheet());
    }));
}
function closeSheet() {
  ($("#sheet").classList.remove("show"),
    $("#dlg").classList.contains("show") || $("#veil").classList.remove("show"));
}
(($("#mini").onclick = openFull),
  ($("#closeFull").onclick = closeFull),
  ($("#fullMore").onclick = () =>
    P.cur &&
    (P.cur.live
      ? stationMenu(P.cur)
      : P.cur.direct
        ? toast("Scanner call · " + P.cur.artist)
        : P.cur.file
          ? songMenu(P.cur.id)
          : resultMenu(P.cur))),
  ($("#queueBtn").onclick = queueSheet),
  ($("#sleepBtn").onclick = sleepSheet),
  ($("#addPlBtn").onclick = () => {
    if (P.cur) return P.cur.file ? void pickPlaylist(P.cur.id) : toast("Save the song first");
  }),
  ($("#saveBtn").onclick = () => {
    P.cur && !P.cur.file && (enqueue(P.cur, {}), toast("Downloading · " + P.cur.title));
  }),
  (() => {
    let e = null,
      t = null;
    const s = $("#full");
    (s.addEventListener(
      "touchstart",
      (s) => {
        s.target.closest("#seek") ||
          ("function" == typeof pullBlocked82 && pullBlocked82(s.target)) ||
          ((e = s.touches[0].clientX), (t = s.touches[0].clientY));
      },
      { passive: !0 },
    ),
      s.addEventListener(
        "touchend",
        (s) => {
          if (null == e) return;
          const i = s.changedTouches[0].clientX - e,
            a = s.changedTouches[0].clientY - t;
          ((e = null),
            a > 100 && Math.abs(i) < 80
              ? closeFull()
              : Math.abs(i) > 90 &&
                Math.abs(a) < 60 &&
                s.target.closest(".stage") &&
                (i < 0 ? next(!1) : prev()));
        },
        { passive: !0 },
      ));
  })(),
  ($("#veil").onclick = () => {
    (closeSheet(), closeDlg());
  }));
let dlgResolve = null;
function dialog(e, t, s, i) {
  return new Promise((a) => {
    ((dlgResolve = a),
      ($("#dlg").innerHTML =
        `<h3>${esc(e)}</h3>${i ? `<p>${esc(i)}</p>` : ""}` +
        (t || [])
          .map(
            (e, t) =>
              `<div class="field"><input data-f="${t}" placeholder="${esc(e.label)}" value="${esc(e.value || "")}"></div>`,
          )
          .join("") +
        `<div class="acts"><button class="btn ghost small" data-a="no">Cancel</button><button class="btn small ${s && /delete|remove/i.test(s) ? "mag" : ""}" data-a="ok">${esc(s || "OK")}</button></div>`),
      $("#dlg").classList.add("show"),
      $("#veil").classList.add("show"));
    const l = $("#dlg input");
    (l && setTimeout(() => l.focus(), 250),
      ($("#dlg").onclick = (e) => {
        const s = e.target.closest("[data-a]");
        if (!s) return;
        const i = $$("#dlg input").map((e) => e.value.trim());
        ((dlgResolve = null), closeDlg(), a("ok" === s.dataset.a ? !t || !t.length || i : null));
      }),
      ($("#dlg").onkeydown = (e) => {
        if ("Enter" === e.key) {
          const e = $('#dlg [data-a="ok"]');
          e && e.click();
        }
      }));
  });
}
function closeDlg() {
  if (
    $("#dlg").classList.contains("show") &&
    ($("#dlg").classList.remove("show"),
    $("#sheet").classList.contains("show") || $("#veil").classList.remove("show"),
    dlgResolve)
  ) {
    const e = dlgResolve;
    ((dlgResolve = null), e(null));
  }
}
const opt = (e, t, s, i, a) =>
    `<button class="opt ${a || ""}" data-o="${e}">${t}<span>${esc(s)}${i ? `<small>${esc(i)}</small>` : ""}</span></button>`,
  sheetHead = (e) =>
    `<div class="h">${artHTML(e)}<div class="meta"><div class="t">${esc(e.title)}</div><div class="s">${esc(e.artist || "")}</div></div></div>`;
function songMenu(e) {
  const t = inLib(e);
  t &&
    openSheet(
      sheetHead(t) +
        opt("play", ICON.play, "Play") +
        opt("next", ICON.next, "Play next") +
        opt("queue", ICON.queue, "Add to queue") +
        opt("pl", ICON.plist, "Add to playlist") +
        opt("edit", ICON.edit, "Edit title / artist") +
        opt("del", ICON.trash, "Delete from device", fmtBytes(t.size || 0), "danger"),
      (s) => {
        ("play" === s && playIds([e], 0),
          "next" === s && playNext(t),
          "queue" === s && addQueue(t),
          "pl" === s && setTimeout(() => pickPlaylist(e), 280),
          "edit" === s &&
            setTimeout(async () => {
              const e = await dialog(
                "EDIT TRACK",
                [
                  { label: "Title", value: t.title },
                  { label: "Artist", value: t.artist },
                ],
                "Save",
              );
              e &&
                ((t.title = e[0] || t.title),
                (t.artist = e[1]),
                saveLib(),
                renderLibrary(),
                (updatePlayerUI.key = ""),
                updatePlayerUI(),
                pushMedia());
            }, 280),
          "del" === s &&
            setTimeout(async () => {
              (await dialog("DELETE TRACK", null, "Delete", `Delete "${t.title}" from this phone?`)) &&
                deleteSong(e);
            }, 280));
      },
    );
}
function resultMenu(e) {
  openSheet(
    sheetHead(e) +
      opt("dlplay", ICON.dl.replace('class="i" ', ""), "Download & play", "Saves to your library") +
      opt("stream", ICON.stream, "Stream now", "Play without saving") +
      opt("dl", ICON.dl.replace('class="i" ', ""), "Download only") +
      (P.cur ? opt("next", ICON.next, "Stream next") : ""),
    (t) => {
      ("dlplay" === t && (enqueue(e, { play: !0, front: !0 }), toast("Downloading · will play when ready")),
        "dl" === t && enqueue(e, {}),
        "stream" === t && playList([Object.assign({}, e)], 0, "STREAM"),
        "next" === t && playNext(Object.assign({}, e)));
    },
  );
}
function queueSheet() {
  if (!P.cur) return;
  const e = P.queue
    .map(
      (e, t) =>
        `<div class="row ${t === P.idx ? "playing" : ""}" data-id="${esc(e.id)}" style="margin:0 8px 6px">${artHTML(e)}<div class="meta" data-o="go:${t}"><div class="t">${esc(e.title)}</div><div class="s">${esc(e.artist || "")}</div></div>${t === P.idx ? '<span class="eq"><i></i><i></i><i></i></span>' : `<button class="ib" data-o="rm:${t}">${ICON.remove}</button>`}</div>`,
    )
    .join("");
  (openSheet(
    `<div class="label" style="margin:4px 14px 10px">Queue <span class="r">${P.queue.length} tracks</span></div>` +
      e,
    (e) => {
      const [t, s] = e.split(":"),
        i = +s;
      if ("go" === t) return ((P.idx = i), loadCur(!0), !1);
      if ("rm" === t) {
        const e = P.queue[i];
        return (
          P.queue.splice(i, 1),
          P.orig && (P.orig = P.orig.filter((t) => t !== e)),
          i < P.idx && P.idx--,
          queueSheet(),
          !0
        );
      }
    },
  ),
    setTimeout(() => {
      const e = $("#sheet .row.playing");
      e && e.scrollIntoView({ block: "center" });
    }, 50));
}
function sleepSheet() {
  openSheet(
    '<div class="label" style="margin:4px 14px 10px">Sleep timer</div>' +
      [15, 30, 45, 60, 90]
        .map((e) => opt("m:" + e, ICON.clock.replace('class="i" ', ""), e + " minutes"))
        .join("") +
      opt("end", ICON.clock.replace('class="i" ', ""), "End of current track") +
      opt("off", ICON.close, "Turn off"),
    (e) => {
      setSleep("off" === e ? 0 : "end" === e ? "end" : +e.split(":")[1]);
    },
  );
}
function newPlaylist(e) {
  const t = { id: "pl_" + uid(), name: e || "New playlist", ids: [], created: Date.now() };
  return (playlists.unshift(t), savePl(), t);
}
function addToPlaylist(e, t, s) {
  const i = playlists.find((t) => t.id === e);
  i &&
    (i.ids.includes(t)
      ? s || toast("Already in " + i.name)
      : (i.ids.push(t), savePl(), s || toast("Added to " + i.name)),
    "playlists" === libMode && renderPlaylists());
}
function pickPlaylist(e) {
  openSheet(
    '<div class="label" style="margin:4px 14px 10px">Add to playlist</div>' +
      opt("new", ICON.add, "New playlist…") +
      playlists.map((e) => opt("p:" + e.id, ICON.plist, e.name, e.ids.length + " tracks")).join(""),
    (t) => {
      "new" === t
        ? setTimeout(async () => {
            const t = await dialog("NEW PLAYLIST", [{ label: "Playlist name" }], "Create");
            t && t[0] && addToPlaylist(newPlaylist(t[0]).id, e);
          }, 280)
        : addToPlaylist(t.slice(2), e);
    },
  );
}
function mosaic(e, t) {
  const s = e.map(trackById).filter(Boolean).slice(0, 4);
  return s.length
    ? s.length < 4
      ? `<div class="mosaic one ${t || ""}">${artHTML(s[0]).replace('class="art', 'style="width:100%;height:100%;clip-path:none" class="art')}</div>`
      : `<div class="mosaic ${t || ""}">${s.map((e) => artHTML(e).replace('class="art', 'style="width:100%;height:100%;clip-path:none" class="art')).join("")}</div>`
    : `<div class="mosaic one ${t || ""}"><div class="art ph" style="width:100%;height:100%;clip-path:none;--h:200">♪</div></div>`;
}
const VIEWS = ["search", "discover", "import", "library", "settings"];
let curView = "home";
function show(e) {
  if (e === curView) return;
  const t = VIEWS.indexOf(e),
    s = VIEWS.indexOf(curView);
  ($$(".view").forEach((e) => {
    e.classList.remove("active", "left");
  }),
    $("#v-" + curView).classList.add(t > s ? "left" : "x"),
    $("#v-" + e).classList.add("active"),
    (curView = e),
    $$("nav button").forEach((t) => t.classList.toggle("on", t.dataset.v === e)),
    ($("#navInd").style.transform = `translateX(${100 * t}%)`),
    "library" === e && renderLibrary(),
    "settings" === e && renderSettings(),
    "import" === e && renderTransfers());
}
function segInit(e, t) {
  const s = $(e),
    i = s.querySelector(".pill"),
    a = s.querySelectorAll("button"),
    place = () => {
      const e = s.querySelector("button.on");
      e &&
        ((i.style.width = e.offsetWidth + "px"), (i.style.transform = `translateX(${e.offsetLeft - 3}px)`));
    };
  return (
    a.forEach((e) =>
      e.addEventListener("click", () => {
        (a.forEach((t) => t.classList.toggle("on", t === e)), place(), t(e));
      }),
    ),
    requestAnimationFrame(place),
    addEventListener("resize", place),
    place
  );
}
($$("nav button").forEach((e) => (e.onclick = () => show(e.dataset.v))),
  ($("#hdrTransfers").onclick = () => {
    (show("import"), setTimeout(() => $("#transfersLbl").scrollIntoView({ behavior: "smooth" }), 350));
  }),
  (window.handleBack = () =>
    $("#dlg").classList.contains("show")
      ? closeDlg()
      : $("#sheet").classList.contains("show")
        ? closeSheet()
        : $("#full").classList.contains("open")
          ? closeFull()
          : $("#sugg").classList.contains("show")
            ? $("#sugg").classList.remove("show")
            : "library" === curView && openPl
              ? ((openPl = null), renderPlaylists())
              : "home" !== curView
                ? show("home")
                : void (hasNative && Native.exit())));
let results = [],
  resCont = null,
  resQuery = "",
  searching = !1,
  searchHist = load("history", []);
const placeSrc = segInit("#srcSeg", (e) => {
  ((prefs.srcMode = e.dataset.src), savePrefs(), resQuery && doSearch(resQuery));
});
function renderHistory() {
  $("#history").innerHTML = searchHist
    .slice(0, 8)
    .map(
      (e, t) =>
        `<button class="chip" style="animation-delay:${30 * t}ms" data-h="${esc(e)}">${ICON.hist}${esc(e)}</button>`,
    )
    .join("");
}
function resultRow(e, t) {
  return `<div class="row anim" style="--i:${Math.min(t, 14)}" data-id="${esc(e.id)}" data-r="${esc(e.id)}">${artHTML(e)}\n    <div class="meta"><div class="t">${esc(e.title)}</div><div class="s"><span class="eq"><i></i><i></i><i></i></span>${esc(e.artist)}${e.duration ? " · " + esc(e.duration) : ""}${e.extra && e.extra !== e.artist ? " · " + esc(e.extra) : ""}</div></div>\n    <span data-k="${esc(e.id)}">${dlButton(e.id, e.id)}</span></div>`;
}
function renderResults(e, t) {
  const s = $("#results");
  if (!results.length)
    return void (s.innerHTML =
      '<div class="empty"><div class="orb"></div><div class="big">No signal</div>Nothing found. Try different keywords.</div>');
  const i = results
    .slice(t || 0)
    .map((e, t) => resultRow(e, t))
    .join("");
  if (e) {
    const e = $("#moreRes");
    (e && e.remove(), s.querySelector(".list").insertAdjacentHTML("beforeend", i));
  } else s.innerHTML = `<div class="list">${i}</div>`;
  (resCont &&
    s.insertAdjacentHTML(
      "beforeend",
      '<div id="moreRes" class="loader" style="padding:20px"><i></i><i></i><i></i><i></i><i></i></div>',
    ),
    markPlaying());
}
async function doSearch(e, t) {
  if (!searching) {
    ($("#v-search").classList.remove("idle"),
      (searching = !0),
      t ||
        ((resQuery = e),
        (resCont = null),
        (searchHist = [e].concat(searchHist.filter((t) => t.toLowerCase() !== e.toLowerCase())).slice(0, 15)),
        save("history", searchHist),
        renderHistory(),
        ($("#results").innerHTML = '<div class="loader"><i></i><i></i><i></i><i></i><i></i></div>')));
    try {
      const s = await searchYT(e, prefs.srcMode, t ? resCont : null),
        i = results.length;
      if (t) {
        const e = new Set(results.map((e) => e.id));
        results = results.concat(s.items.filter((t) => !e.has(t.id)));
      } else results = s.items;
      ((resCont = s.items.length ? s.cont : null),
        renderResults(t, t ? i : 0),
        t || ($("#v-search").scrollTop = 0),
        log("search", e, prefs.srcMode, results.length));
    } catch (e) {
      if ((log("search error", e.message), t)) {
        resCont = null;
        const e = $("#moreRes");
        e && e.remove();
      } else
        $("#results").innerHTML =
          `<div class="empty"><div class="orb"></div><div class="big">Link failure</div>${esc(e.message)}<br><br><button class="btn ghost small" onclick="doSearch(resQuery)">Retry</button></div>`;
    }
    searching = !1;
  }
}
let suggestT;
($$("#srcSeg button").forEach((e) => e.classList.toggle("on", e.dataset.src === prefs.srcMode)),
  placeSrc(),
  (window.doSearch = doSearch),
  $("#v-search").addEventListener(
    "scroll",
    (e) => {
      const t = e.target;
      resCont && !searching && t.scrollTop + t.clientHeight > t.scrollHeight - 400 && doSearch(resQuery, !0);
    },
    { passive: !0 },
  ),
  ($("#searchForm").onsubmit = (e) => {
    e.preventDefault();
    const t = $("#q").value.trim();
    if (t) {
      if (($("#q").blur(), $("#sugg").classList.remove("show"), parseLink(t)))
        return (($("#link").value = t), show("import"), void analyze());
      doSearch(t);
    }
  }),
  $("#q").addEventListener("input", () => {
    const e = $("#q").value.trim();
    (($("#qClear").style.display = e ? "" : "none"),
      clearTimeout(suggestT),
      e.length < 2
        ? $("#sugg").classList.remove("show")
        : (suggestT = setTimeout(async () => {
            const t = await suggest(e).catch(() => []);
            $("#q").value.trim() === e &&
              t.length &&
              document.activeElement === $("#q") &&
              (($("#sugg").innerHTML = t
                .map((e) => `<button type="button" data-s="${esc(e)}">${ICON.search}${esc(e)}</button>`)
                .join("")),
              $("#sugg").classList.add("show"));
          }, 220)));
  }),
  $("#q").addEventListener("blur", () => setTimeout(() => $("#sugg").classList.remove("show"), 200)),
  ($("#qClear").onclick = () => {
    (($("#q").value = ""),
      ($("#qClear").style.display = "none"),
      $("#q").focus(),
      $("#v-search").classList.add("idle"));
  }),
  ($("#sugg").onclick = (e) => {
    const t = e.target.closest("[data-s]");
    t && (($("#q").value = t.dataset.s), $("#sugg").classList.remove("show"), doSearch(t.dataset.s));
  }),
  ($("#history").onclick = (e) => {
    const t = e.target.closest("[data-h]");
    t && (($("#q").value = t.dataset.h), doSearch(t.dataset.h));
  }),
  ($("#results").onclick = (e) => {
    const t = e.target.closest("[data-dl]"),
      s = e.target.closest("[data-play]"),
      i = e.target.closest("[data-retry]");
    if (i) return retryJob(i.dataset.retry);
    if (s) return playIds([s.dataset.play], 0, "LIBRARY");
    const a = e.target.closest("[data-r]"),
      l = a && results.find((e) => e.id === a.dataset.r);
    if (l) {
      if (!t) return inLib(l.id) ? playIds([l.id], 0) : void resultMenu(l);
      enqueue(l, {});
    }
  }));
let imp = null;
async function analyze() {
  const e =
    window.paste77 && $("#link").value === window.paste77.label
      ? window.paste77.text
      : $("#link").value.trim();
  let t = parseLink(e);
  spTrackIds(e).length > 1 && (t = { kind: "splist" });
  const s = $("#importOut");
  if (t) {
    ((s.innerHTML =
      '<div class="hud card"><div class="loader"><i></i><i></i><i></i><i></i><i></i></div><p style="text-align:center" id="impStatus">Scanning link…</p></div>'),
      ($("#analyzeBtn").disabled = !0));
    try {
      if (("spotify-short" === t.kind && (t = await resolveSpotifyShort(t.url)), "splist" === t.kind)) {
        const t = spTrackIds(e),
          st = () => $("#impStatus"),
          s = await spotifyTracksByIds(t, null, (e, t) => {
            st() && (st().textContent = "Reading songs… " + e + " of " + t);
          });
        if (!s.length) throw new Error("Couldn't read those Spotify songs");
        imp = {
          kind: "playlist",
          source: "spotify",
          title: "Spotify songs",
          subtitle: s.length + " pasted songs",
          art: s[0].art,
          tracks: s,
        };
      } else if ("spotify" === t.kind)
        ("artist" === t.type && ($("#impStatus").textContent = "Reading artist top tracks…"),
          (imp = await withTimeout(spotifyFetch(t.type, t.id), 18e4, "Spotify")));
      else if ("ytlist" === t.kind)
        imp = await getYtPlaylistAny(t.id, (e) => {
          const t = $("#impStatus");
          t && (t.textContent = "Reading playlist… " + e + " tracks");
        });
      else if ("ytmix" === t.kind) imp = await ytMix(t.id, t.v);
      else if ("ext77" === t.kind) imp = await importExt77(t);
      else if ("text77" === t.kind) {
        const t = textList77(e);
        imp = {
          kind: "playlist",
          source: "text",
          title: "Pasted list",
          subtitle: t.length + " songs",
          art: "",
          tracks: t,
        };
      } else if ("ytalbum" === t.kind) {
        const e = await getAlbumPage(t.id);
        imp = {
          kind: "album",
          source: "youtube",
          title: e.header.title || "Album",
          subtitle: e.header.subtitle || "",
          art: e.header.thumb || (e.tracks[0] && e.tracks[0].thumb),
          tracks: e.tracks,
        };
      } else {
        await ensureVisitor();
        let e = {};
        for (const s of playerOrder)
          try {
            const i = await yt("player", { videoId: t.id, contentCheckOk: !0, racyCheckOk: !0 }, s);
            if (i.videoDetails) {
              e = i.videoDetails;
              break;
            }
          } catch (e) {
            log("video details", s, e.message);
          }
        const s = {
          id: t.id,
          title: e.title || "YouTube video " + t.id,
          artist: e.author || "",
          durSec: +e.lengthSeconds || 0,
          duration: fmt(+e.lengthSeconds),
          thumb: ytThumb(t.id),
          source: "youtube",
        };
        imp = {
          kind: "track",
          source: "youtube",
          title: s.title,
          subtitle: s.artist,
          art: s.thumb,
          tracks: [s],
          list: t.list,
        };
      }
      if (!imp.tracks.length) throw new Error("No tracks found in that link");
      ((imp.link = e),
        imp.tracks.forEach((e, t) => {
          ((e._k = e.id || "sp:" + (e.spotify || norm(e.artist + " " + e.title))), (e._i = t));
        }),
        renderImport());
    } catch (e) {
      (log("import error", e.message),
        (s.innerHTML = `<div class="hud card"><div class="empty" style="padding:16px"><div class="big">Scan failed</div>${esc(e.message)}${e.details ? `<p class="stat" style="text-align:left;margin-top:12px;line-height:1.6">${e.details.map(esc).join("<br>")}</p>` : ""}</div></div>`));
    }
    $("#analyzeBtn").disabled = !1;
  } else
    toast(
      "Paste a link from YouTube, Spotify, Deezer, Apple Music, TIDAL, SoundCloud, Bandcamp… or a list of songs",
      3500,
    );
}
function renderImport() {
  if (!imp) return;
  const e = imp.tracks.length > 1,
    t = "spotify" === imp.source ? '<span class="tag sp">SPOTIFY</span>' : '<span class="tag">YOUTUBE</span>';
  (($("#importOut").innerHTML =
    `<div class="hud" style="margin-top:12px">\n    <div class="imp-head">${artHTML({ title: imp.title, thumb: imp.art })}<div class="meta"><div class="s" style="margin:0 0 4px">${t}<span>${esc((imp.kind || "").toUpperCase())}</span></div>\n    <div class="t">${esc(imp.title)}</div><div class="s">${esc(imp.subtitle || "")}${e ? " · " + imp.tracks.length + " tracks" : ""}</div></div></div>\n    <div style="padding:0 12px 12px">\n      ${e ? '<label class="check"><input type="checkbox" id="impMkPl" checked> Save as a playlist in Tunebox</label>' : ""}\n      <div class="row2"><button class="btn full" id="impAll">${ICON.dl.replace('class="i" ', "")}${e ? "Download all " + imp.tracks.length : "Download"}</button>\n      ${e ? "" : `<button class="btn ghost" id="impStream" style="height:46px">${ICON.stream}</button>`}</div>\n      ${"spotify" === imp.source ? '<p style="margin:10px 0 0;font-size:13.5px;color:var(--muted)">Spotify audio is DRM-protected, so each track is matched to the same song on YouTube (by title, artist and length) and downloaded from there.</p>' : ""}\n      ${imp.list ? '<button class="btn ghost small" id="impWholeList" style="margin-top:10px">Import the whole playlist instead</button>' : ""}\n    </div>\n    ${
      e
        ? `<div class="list" style="padding:0 8px 10px">${imp.tracks
            .slice(0, 300)
            .map(
              (e, t) =>
                `<div class="row anim" style="--i:${Math.min(t, 14)}" data-id="${esc(e.id || "")}">${artHTML({ title: e.title, thumb: e.thumb || e.art })}\n      <div class="meta"><div class="t">${esc(e.title)}</div><div class="s">${esc(e.artist || "")}${e.durSec ? " · " + fmt(e.durSec) : ""}</div></div>\n      <span data-k="${esc(e._k)}">${dlButton(e._k, e.id)}</span></div>`,
            )
            .join(
              "",
            )}${imp.tracks.length > 300 ? `<p class="stat" style="text-align:center">+${imp.tracks.length - 300} more (all are included in "Download all")</p>` : ""}</div>`
        : ""
    }\n  </div>`),
    ($("#impAll").onclick = () => {
      let t = null;
      if (e && $("#impMkPl") && $("#impMkPl").checked) {
        const e = playlists.find((e) => e.name === imp.title) || newPlaylist(imp.title);
        ((t = e.id),
          imp.link &&
            imp.tracks.length > 1 &&
            ((e.src = imp.link), (e.autoSync = !0), (e.synced = Date.now())),
          savePl());
      }
      let s = 0;
      (imp.tracks.forEach((e) => {
        ((e.id && inLib(e.id)) || s++, enqueue(itemFromImport(e), { playlist: t }));
      }),
        toast(
          s
            ? `Queued ${s} track${s > 1 ? "s" : ""}` + (t ? " · playlist created" : "")
            : "Already in your library",
        ),
        renderImport());
    }));
  const s = $("#impStream");
  s &&
    (s.onclick = () => {
      const e = imp.tracks[0];
      e.id
        ? playList([itemFromImport(e)], 0, "STREAM")
        : (enqueue(itemFromImport(e), { play: !0, front: !0 }), toast("Matching & downloading…"));
    });
  const i = $("#impWholeList");
  i &&
    (i.onclick = () => {
      (($("#link").value = "https://www.youtube.com/playlist?list=" + imp.list), analyze());
    });
}
function itemFromImport(e) {
  return {
    id: e.id || null,
    title: e.title,
    artist: e.artist,
    durSec: e.durSec,
    duration: e.duration || fmt(e.durSec),
    thumb: e.thumb,
    art: e.art,
    spotify: e.spotify,
    album: e.album,
  };
}
function probeDuration(e) {
  const t = new Audio();
  ((t.preload = "metadata"),
    (t.src = "file://" + e.file),
    (t.onloadedmetadata = () => {
      (isFinite(t.duration) &&
        ((e.durSec = Math.round(t.duration)),
        (e.duration = fmt(e.durSec)),
        saveLib(),
        "library" === curView && renderLibrary()),
        (t.src = ""));
    }));
}
function renderTransfers() {
  const e = jobs.slice(0, 200);
  if (
    (($("#trCount").textContent = jobs.length
      ? jobs.filter((e) => "done" !== e.state).length + " pending"
      : ""),
    !e.length)
  )
    return (
      ($("#transfers").innerHTML =
        '<p class="stat" style="text-align:center;padding:14px">No downloads right now</p>'),
      void ("function" == typeof refreshDlNow && refreshDlNow())
    );
  $("#transfers").innerHTML =
    e
      .map(
        (e) =>
          `<div class="row" data-tr="${esc(e.key)}" data-id="${esc(e.item.id || "")}">${artHTML({ title: e.item.title, thumb: e.item.art || e.item.thumb })}\n    <div class="meta"><div class="t" style="-webkit-line-clamp:1">${esc(e.item.title)}</div><div class="stat ${stClass(e)}">${esc(stText(e))}</div></div>\n    <span data-k="${esc(e.key)}">${dlButton(e.key, e.item.id)}</span>\n    ${"queued" === e.state || "failed" === e.state ? `<button class="ib" data-rm="${esc(e.key)}">${ICON.close}</button>` : ""}</div>`,
      )
      .join("") +
    (jobs.some((e) => "failed" === e.state)
      ? '<div class="row2" style="margin-top:8px"><button class="btn ghost small" id="retryAll">Retry failed</button><button class="btn ghost small" id="clearFailed">Clear failed</button></div>'
      : "");
  const t = $("#retryAll");
  t && (t.onclick = () => jobs.filter((e) => "failed" === e.state).forEach((e) => retryJob(e.key)));
  const s = $("#clearFailed");
  (s &&
    (s.onclick = () => {
      ((jobs = jobs.filter((e) => "failed" !== e.state)), saveJobs(), renderTransfers());
    }),
    "function" == typeof refreshDlNow && refreshDlNow());
}
(($("#importOut").onclick = (e) => {
  const t = e.target.closest("[data-dl]"),
    s = e.target.closest("[data-retry]"),
    i = e.target.closest("[data-play]");
  if (s) return retryJob(s.dataset.retry);
  if (i) return playIds([i.dataset.play], 0);
  if (t && imp) {
    const e = imp.tracks.find((e) => e._k === t.dataset.dl);
    e && enqueue(itemFromImport(e), {});
  }
}),
  ($("#analyzeBtn").onclick = analyze),
  $("#link").addEventListener("keydown", (e) => {
    "Enter" === e.key && analyze();
  }),
  ($("#pasteBtn").onclick = async () => {
    try {
      const e = await navigator.clipboard.readText();
      if (e)
        return (
          ("function" == typeof setPasted77 && setPasted77(e)) || ($("#link").value = e),
          void analyze()
        );
    } catch (e) {}
    ($("#link").focus(), toast("Long-press the box and choose Paste"));
  }),
  (window.onShared = () => {
    const e = hasNative ? Native.takeShared() : null;
    if (e) {
      if ((log("shared", e), !parseLink(e))) return (($("#q").value = e), show("search"), void doSearch(e));
      (($("#link").value = e), closeFull(), show("import"), analyze());
    }
  }),
  ($("#pickBtn").onclick = async () => {
    if (hasNative) {
      Native.pickFiles();
      for (let e = 0; e < 6e3; e++) {
        await sleep(200);
        const e = Native.poll("pick");
        if (null == e) continue;
        let t = [];
        try {
          t = JSON.parse(e);
        } catch (e) {}
        if (!t.length) return void toast("No files added");
        for (const [e, s] of t.entries()) {
          const t = s.name.replace(/\.[^.]+$/, "").replace(/_/g, " "),
            i = t.match(/^(.+?)\s+-\s+(.+)$/),
            a = {
              id: "local_" + uid() + e,
              title: i ? i[2] : t,
              artist: i ? i[1] : "Local file",
              file: s.path,
              size: s.size,
              thumb: "",
              source: "local",
              added: Date.now(),
              plays: 0,
              durSec: 0,
              duration: "",
            };
          (library.unshift(a), probeDuration(a));
        }
        return (
          saveLib(),
          renderLibrary(),
          updateStorage(),
          toast(`Added ${t.length} file${t.length > 1 ? "s" : ""}`),
          void log("imported local files", t.length)
        );
      }
    }
  }),
  ($("#transfers").onclick = (e) => {
    const t = e.target.closest("[data-rm]"),
      s = e.target.closest("[data-retry]"),
      i = e.target.closest("[data-play]");
    t ? removeJob(t.dataset.rm) : s ? retryJob(s.dataset.retry) : i && playIds([i.dataset.play], 0);
  }));
let libMode = "songs",
  openPl = null;
function libView() {
  const e = norm($("#lq").value);
  let t = e
    ? library.filter((t) => norm(t.title + " " + t.artist + " " + (t.album || "")).includes(e))
    : library.slice();
  const s = prefs.sort || "added";
  return (
    "title" === s
      ? t.sort((e, t) => e.title.localeCompare(t.title))
      : "artist" === s
        ? t.sort((e, t) => (e.artist || "").localeCompare(t.artist || "") || e.title.localeCompare(t.title))
        : "plays" === s
          ? t.sort((e, t) => (t.plays || 0) - (e.plays || 0))
          : t.sort((e, t) => (t.added || 0) - (e.added || 0)),
    t
  );
}
function songRow(e, t, s) {
  const i =
    "spotify" === e.source
      ? '<span class="tag sp">SP</span>'
      : "soundcloud" === e.source
        ? '<span class="tag sc76">SC</span>'
        : e.video57
          ? '<span class="tag vd57">VIDEO</span>'
          : "local" === e.source
            ? '<span class="tag lc">LOCAL</span>'
            : "";
  return `<div class="row ${t < 16 ? "anim" : ""}" style="--i:${t}" data-id="${esc(e.id)}" data-lib="${esc(e.id)}">${artHTML(e)}\n    <div class="meta"><div class="t">${esc(e.title)}</div><div class="s"><span class="eq"><i></i><i></i><i></i></span>${i}<span>${esc(e.artist || "")}${e.durSec ? " · " + fmt(e.durSec) : ""}</span></div></div>\n    ${s || ""}<button class="ib" data-menu="${esc(e.id)}">${ICON.more}</button></div>`;
}
function renderLibrary() {
  if ("library" !== curView && renderLibrary.lazy) return void (renderLibrary.dirty = !0);
  ((renderLibrary.lazy = !0), (renderLibrary.dirty = !1));
  const e = libView(),
    t = library.reduce((e, t) => e + (t.size || 0), 0);
  (($("#libCount").textContent = library.length ? `${library.length} TRACKS · ${fmtBytes(t)}` : ""),
    library.length
      ? ((libMore.list = e),
        (libMore.n = Math.min(e.length, 150)),
        ($("#library").innerHTML =
          e
            .slice(0, libMore.n)
            .map((e, t) => songRow(e, t))
            .join("") || '<p class="stat" style="text-align:center;padding:20px">NO MATCHES</p>'),
        markPlaying(),
        setTimeout(libMore, 50))
      : ($("#library").innerHTML =
          '<div class="empty"><div class="orb"></div><div class="big">Library empty</div>Download songs from Search or Import and they\'ll appear here, ready to play offline.</div>'));
}
function libMore() {
  const e = libMore.list,
    t = $("#library");
  if (!e || !t || libMore.n >= e.length) return;
  const s = $("#v-library");
  if (!s || s.scrollHeight - s.scrollTop - s.clientHeight > 1500) return;
  const i = libMore.n,
    a = Math.min(e.length, i + 200);
  ((libMore.n = a),
    t.insertAdjacentHTML(
      "beforeend",
      e
        .slice(i, a)
        .map((e, t) => songRow(e, i + t))
        .join(""),
    ),
    "undefined" != typeof selMode &&
      selMode &&
      t.querySelectorAll(".row[data-lib]").forEach((e) => e.classList.toggle("sel", sel.has(e.dataset.lib))),
    markPlaying(),
    s.scrollHeight - s.scrollTop - s.clientHeight < 1500 && requestAnimationFrame(libMore));
}
function deleteSong(e) {
  const t = inLib(e);
  t &&
    (removeFromPlayer(e),
    hasNative &&
      (Native.deleteFile(t.file),
      Native.deleteFile(musicDir + "/" + e + ".jpg"),
      Native.deleteFile(musicDir + "/" + e + ".lrc"),
      t.video && Native.deleteFile(t.video),
      0 !== t.file.indexOf(musicDir) && Native.scan(t.file)),
    (library = library.filter((t) => t.id !== e)),
    saveLib(),
    playlists.forEach((t) => (t.ids = t.ids.filter((t) => t !== e))),
    savePl(),
    renderLibrary(),
    "playlists" === libMode && renderPlaylists(),
    refreshResultRow(e),
    updateStorage(),
    toast("Deleted · " + t.title));
}
function renderPlaylists() {
  const e = $("#libPlaylists");
  if (openPl) {
    const t = playlists.find((e) => e.id === openPl);
    if (!t) return ((openPl = null), renderPlaylists());
    const s = t.ids.map(inLib).filter(Boolean);
    e.innerHTML = `<button class="back" data-pa="back">${ICON.back}PLAYLISTS</button>\n      <div class="phead">${mosaic(t.ids)}<div class="meta"><div class="t" style="font-family:var(--head);font-size:16px;letter-spacing:1px">${esc(t.name)}</div><div class="stat" style="margin:6px 0 10px">${s.length} TRACKS · ${fmt(s.reduce((e, t) => e + (t.durSec || 0), 0))}</div>\n      <div class="row2"><button class="btn small" data-pa="play" ${s.length ? "" : "disabled"}>${ICON.play}Play</button><button class="btn small mag" data-pa="shuf" ${s.length ? "" : "disabled"}>Shuffle</button><button class="ib" data-pa="menu">${ICON.more}</button></div></div></div>\n      <div class="list">${s.map((e, t) => songRow(e, t, `<button class="ib" data-rmpl="${esc(e.id)}">${ICON.remove}</button>`)).join("") || '<p class="stat" style="text-align:center;padding:20px">EMPTY · ADD SONGS FROM THE LIBRARY MENU</p>'}</div>`;
  } else
    e.innerHTML =
      `<div class="pgrid"><button class="pnew hud" data-pa="new">${ICON.add}NEW PLAYLIST</button>` +
      playlists
        .map(
          (e, t) =>
            `<div class="pcard hud" style="--i:${t}" data-open="${e.id}">${mosaic(e.ids)}<div class="t">${esc(e.name)}</div><div class="stat">${e.ids.filter(inLib).length} TRACKS</div></div>`,
        )
        .join("") +
      "</div>";
  markPlaying();
}
(segInit("#libSeg", (e) => {
  ((libMode = e.dataset.l),
    (openPl = null),
    ($("#libSongs").style.display = "songs" === libMode ? "" : "none"),
    ($("#libPlaylists").style.display = "playlists" === libMode ? "" : "none"),
    ($("#libStats").style.display = "stats" === libMode ? "" : "none"),
    "songs" === libMode ? renderLibrary() : "playlists" === libMode ? renderPlaylists() : renderStats());
}),
  ($("#sortSel").value = prefs.sort || "added"),
  ($("#sortSel").onchange = () => {
    ((prefs.sort = $("#sortSel").value), savePrefs(), renderLibrary());
  }),
  $("#v-library").addEventListener(
    "scroll",
    () => {
      libMore.list && libMore.n < libMore.list.length && libMore();
    },
    { passive: !0 },
  ),
  $("#lq").addEventListener("input", () => {
    (clearTimeout(renderLibrary.t), (renderLibrary.t = setTimeout(renderLibrary, 120)));
  }),
  ($("#library").onclick = (e) => {
    const t = e.target.closest("[data-menu]");
    if (t) return songMenu(t.dataset.menu);
    const s = e.target.closest("[data-lib]");
    if (!s) return;
    const i = libView();
    playList(
      i,
      i.findIndex((e) => e.id === s.dataset.lib),
      "LIBRARY",
    );
  }),
  ($("#playAll").onclick = () => {
    const e = libView();
    e.length && (prefs.shuffle && ((prefs.shuffle = !1), savePrefs()), playList(e, 0, "LIBRARY"));
  }),
  ($("#shuffleAll").onclick = () => {
    const e = libView();
    e.length &&
      ((prefs.shuffle = !0),
      savePrefs(),
      playList(e, Math.floor(Math.random() * e.length), "LIBRARY · SHUFFLE"),
      openFull());
  }),
  ($("#libPlaylists").onclick = async (e) => {
    const t = e.target.closest("[data-open]");
    if (t) return ((openPl = t.dataset.open), renderPlaylists(), void ($("#v-library").scrollTop = 0));
    const s = e.target.closest("[data-rmpl]"),
      i = openPl && playlists.find((e) => e.id === openPl);
    if (s && i)
      return ((i.ids = i.ids.filter((e) => e !== s.dataset.rmpl)), savePl(), void renderPlaylists());
    const a = e.target.closest("[data-menu]");
    if (a) return songMenu(a.dataset.menu);
    const l = e.target.closest("[data-pa]");
    if (l) {
      const e = l.dataset.pa;
      if (("back" === e && ((openPl = null), renderPlaylists()), "new" === e)) {
        const e = await dialog("NEW PLAYLIST", [{ label: "Playlist name" }], "Create");
        e && e[0] && (newPlaylist(e[0]), renderPlaylists());
      }
      return (
        i &&
          "play" === e &&
          ((prefs.shuffle = !1), savePrefs(), playIds(i.ids, 0, "PLAYLIST · " + i.name.toUpperCase())),
        i &&
          "shuf" === e &&
          ((prefs.shuffle = !0),
          savePrefs(),
          playIds(i.ids, Math.floor(Math.random() * i.ids.length), "PLAYLIST · " + i.name.toUpperCase())),
        void (
          i &&
          "menu" === e &&
          openSheet(
            opt("rename", ICON.edit, "Rename playlist") +
              opt("del", ICON.trash, "Delete playlist", "Songs stay in your library", "danger"),
            (e) => {
              ("rename" === e &&
                setTimeout(async () => {
                  const e = await dialog("RENAME", [{ label: "Name", value: i.name }], "Save");
                  e && e[0] && ((i.name = e[0]), savePl(), renderPlaylists());
                }, 280),
                "del" === e &&
                  setTimeout(async () => {
                    (await dialog(
                      "DELETE PLAYLIST",
                      null,
                      "Delete",
                      `Delete "${i.name}"? Songs stay in your library.`,
                    )) &&
                      ((playlists = playlists.filter((e) => e !== i)),
                      savePl(),
                      (openPl = null),
                      renderPlaylists());
                  }, 280));
            },
          )
        )
      );
    }
    const n = e.target.closest("[data-lib]");
    if (n && i) {
      const e = i.ids.filter(inLib);
      ((prefs.shuffle = !1),
        savePrefs(),
        playIds(e, e.indexOf(n.dataset.lib), "PLAYLIST · " + i.name.toUpperCase()));
    }
  }));
const togHTML = (e, t) => `<button class="tog ${t ? "on" : ""}" data-tog="${e}"></button>`;
function renderSettings() {
  (($("#setUi").innerHTML =
    `\n    <div class="set"><div class="meta"><div class="t">Visual effects</div><div class="s">Animated grid, particles, glitch & rotating rings</div></div>${togHTML("fx", "full" === prefs.fx)}</div>\n    <div class="set"><div class="meta"><div class="t">Search region</div><div class="s">Affects results & charts</div></div>\n      <select data-sel="gl">${["US", "GB", "CA", "AU", "IN", "DE", "FR", "BR", "MX", "JP", "KR", "PH", "ID", "NG", "ZA"].map((e) => `<option ${prefs.gl === e ? "selected" : ""}>${e}</option>`).join("")}</select></div>`),
    ($("#setDl").innerHTML =
      `\n    <div class="set"><div class="meta"><div class="t">Audio format</div><div class="s">M4A (AAC) plays everywhere · Opus is smaller</div></div>\n      <select data-sel="fmt" onchange="save('fmtChosen23',true)"><option value="best" ${"best" === prefs.fmt ? "selected" : ""}>Best quality · Opus</option><option value="m4a" ${"opus" !== prefs.fmt && "best" !== prefs.fmt ? "selected" : ""}>M4A · AAC</option><option value="opus" ${"opus" === prefs.fmt ? "selected" : ""}>WEBM · Opus</option></select></div>\n    <div class="set"><div class="meta"><div class="t">Parallel downloads</div><div class="s">More is faster, but may get rate-limited</div></div>\n      <select data-sel="parallel">${[1, 2, 3, 4].map((e) => `<option ${+prefs.parallel === e ? "selected" : ""}>${e}</option>`).join("")}</select></div>\n    <div class="set"><div class="meta"><div class="t">Backup sources</div><div class="s">Use Invidious / Piped servers if YouTube blocks a download</div></div>${togHTML("fallback", prefs.fallback)}</div>\n    <div class="set" style="display:block"><div class="t" style="font-size:15px">Custom Invidious servers</div><div class="field" style="height:42px;margin-top:6px"><input data-txt="invidious" placeholder="https://your.instance (optional)" value="${esc(prefs.invidious)}"></div></div>\n    <div class="set" style="display:block"><div class="t" style="font-size:15px">Piped API servers</div><div class="field" style="height:42px;margin-top:6px"><input data-txt="piped" value="${esc(prefs.piped)}"></div></div>\n    <div class="set"><div class="meta"><div class="t">Network test</div><div class="s">Checks YouTube, YT Music, Spotify & backup servers</div></div><button class="btn small" id="netTest">Run</button></div>\n    <div class="set"><div class="meta"><div class="t">Reset YouTube session</div><div class="s">Try this if searches or downloads keep failing</div></div><button class="btn ghost small" id="resetYt">Reset</button></div>`),
    updateStorage(),
    ($("#log").textContent = logLines.slice(-150).join("\n") || "No activity yet."));
}
function updateStorage() {
  if ("settings" !== curView) return;
  const e = library.reduce((e, t) => e + (t.size || 0), 0),
    t = hasNative ? Native.freeSpace() : 0,
    s = t ? Math.min(100, (e / (e + t)) * 100) : 0;
  (($("#setStore").innerHTML =
    `<div class="row2"><div class="meta"><div class="t" style="font-size:16px">${library.length} tracks · ${fmtBytes(e)}</div><div class="s">${t ? fmtBytes(t) + " free on device" : ""}</div></div></div>\n    <div class="bar"><i style="width:${Math.max(1, s)}%"></i></div>\n    <p class="stat" style="margin:10px 0 0;word-break:break-all">${esc(musicDir)}</p>\n    <div class="row2" style="margin-top:10px"><button class="btn ghost small" id="clearHist">Clear search searchHist</button></div>`),
    ($("#clearHist").onclick = () => {
      ((searchHist = []), save("history", searchHist), renderHistory(), toast("Search searchHist cleared"));
    }));
}
async function netTest() {
  (toast("Running network test…", 4e3), log("=== NETWORK TEST ==="));
  const e = [
    ["google 204", () => http("GET", "https://www.google.com/generate_204", { "User-Agent": WEB_UA })],
    [
      "youtube page",
      () =>
        http("GET", "https://www.youtube.com/", {
          "User-Agent": WEB_UA,
          "Accept-Encoding": "gzip",
          Cookie: "SOCS=CAI",
        }),
    ],
    [
      "yt search api",
      () =>
        yt("search", { query: "test", params: "EgIQAfABAQ==" }, "WEB").then((e) => ({
          status: 200,
          body: "OK json, " + parseWebSearch(e).items.length + " results",
          ctype: "json",
        })),
    ],
    [
      "ytmusic api",
      () =>
        yt("search", { query: "test", params: "EgWKAQIIAWoKEAoQAxAEEAkQBQ==" }, "MUSIC").then((e) => ({
          status: 200,
          body: "OK json, " + parseMusicSearch(e).items.length + " results",
          ctype: "json",
        })),
    ],
    [
      "player VISIONOS",
      () =>
        viaInnertube("jNQXAC9IVRw", "VISIONOS").then((e) => ({
          status: 200,
          body: "OK stream " + e.mime,
          ctype: "json",
        })),
    ],
    [
      "player ANDROID_VR",
      () =>
        viaInnertube("jNQXAC9IVRw", "ANDROID_VR").then((e) => ({
          status: 200,
          body: "OK stream " + e.mime,
          ctype: "json",
        })),
    ],
    [
      "player IOS",
      () =>
        viaInnertube("jNQXAC9IVRw", "IOS").then((e) => ({
          status: 200,
          body: "OK stream " + e.mime,
          ctype: "json",
        })),
    ],
    [
      "spotify embed",
      () =>
        http("GET", "https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT", {
          "User-Agent": WEB_UA,
          "Accept-Encoding": "gzip",
        }),
    ],
    [
      "invidious list",
      () =>
        http("GET", "https://api.invidious.io/instances.json?sort_by=health", {
          "User-Agent": WEB_UA,
          "Accept-Encoding": "gzip",
        }),
    ],
  ];
  let t = 0;
  for (const [s, i] of e)
    try {
      const e = await i(),
        a = e.status >= 200 && e.status < 400;
      (a && t++,
        log("[" + (a ? "OK" : "FAIL") + "] " + s + " · " + (void 0 !== e.finalUrl ? describe(e) : e.body)));
    } catch (e) {
      log("[FAIL] " + s + " · " + e.message);
    }
  (log("=== " + t + "/" + e.length + " passed ==="),
    ($("#log").textContent = logLines.slice(-150).join("\n")),
    ($("#log").scrollTop = $("#log").scrollHeight),
    toast(t + "/" + e.length + " checks passed — details in the log below", 4e3));
}
function applyFx() {
  (document.body.classList.toggle("lite", "full" !== prefs.fx),
    "full" === prefs.fx ? stars.start() : stars.stop());
}
($("#v-settings").addEventListener("click", (e) => {
  const t = e.target.closest("[data-tog]");
  if (t) {
    const e = t.dataset.tog;
    ("fx" === e ? ((prefs.fx = "full" === prefs.fx ? "lite" : "full"), applyFx()) : (prefs[e] = !prefs[e]),
      savePrefs(),
      t.classList.toggle("on"));
  }
  ("resetYt" === e.target.id &&
    ((visitorData = ""),
    store.removeItem("visitorData"),
    (playerOrder = ALL_PLAYERS.slice()),
    save("playerOrder3", playerOrder),
    (invCache = { t: 0, list: [] }),
    save("invCache", invCache),
    toast("YouTube session reset")),
    "netTest" === e.target.id && netTest(),
    "logRefresh" === e.target.id && ($("#log").textContent = logLines.slice(-150).join("\n")),
    "logClear" === e.target.id && ((logLines.length = 0), save("log", []), ($("#log").textContent = "")));
}),
  $("#v-settings").addEventListener("change", (e) => {
    const t = e.target.closest("[data-sel]"),
      s = e.target.closest("[data-txt]");
    (t &&
      ((prefs[t.dataset.sel] = "parallel" === t.dataset.sel ? +t.value : t.value),
      savePrefs(),
      "parallel" === t.dataset.sel && pump()),
      s && ((prefs[s.dataset.txt] = s.value.trim()), savePrefs()));
  }),
  ($("#logRefresh").onclick = () => ($("#log").textContent = logLines.slice(-150).join("\n"))),
  ($("#logClear").onclick = () => {
    ((logLines.length = 0), save("log", []), ($("#log").textContent = ""));
  }));
const stars = (() => {
    const e = $("#stars"),
      t = e.getContext("2d");
    let s = [],
      i = 0,
      a = !1,
      l = 0,
      n = 0,
      r = 0,
      o = "0,240,255";
    const d = Math.min(2, window.devicePixelRatio || 1);
    function resize() {
      ((n = e.clientWidth),
        (r = e.clientHeight),
        (e.width = n * d),
        (e.height = r * d),
        t.setTransform(d, 0, 0, d, 0, 0),
        (s = Array.from({ length: 34 }, () => ({
          x: Math.random() * n,
          y: Math.random() * r * 0.7,
          vx: 0.18 * (Math.random() - 0.5),
          vy: 0.12 * (Math.random() - 0.5),
          r: 1.4 * Math.random() + 0.4,
          c: Math.random() < 0.5 ? "var1" : "var2",
        }))));
      const i = getComputedStyle(document.body),
        a = i.getPropertyValue("--c1").trim() || "0,240,255",
        l = i.getPropertyValue("--c2").trim() || "255,43,214";
      (s.forEach((e) => (e.c = "var1" === e.c ? a : l)), (o = a));
    }
    let c = 0,
      u = !1,
      tm81 = 0,
      rs81 = !1;
    function covered() {
      const e = document.getElementById("full");
      if (!e || !e.classList.contains("open")) return !1;
      const t = getComputedStyle(e),
        s = t.backgroundColor.match(/rgba?\(([^)]+)\)/),
        i = s ? (null == s[1].split(",")[3] ? 1 : +s[1].split(",")[3]) : 0;
      return i >= 0.99 || ("none" !== t.backgroundImage && i > 0.9);
    }
    function frame(d) {
      if (a) {
        if ((rs81 && ((rs81 = !1), resize())), 
          (d - c > 700 &&
            ((c = d),
            (u = document.hidden || !e.offsetWidth || "none" === getComputedStyle(e).display || covered())),
          u)
        )
          return (
            (i = 0),
            void setTimeout(() => {
              a && !i && ((c = 0), (i = requestAnimationFrame(frame)));
            }, 700)
          );
        if (d - l < 33) return void (i = requestAnimationFrame(frame));
        // v81: draw at ~30 fps as before, but sleep between draws instead of waking every vsync
        ((i = -0.5), (tm81 = setTimeout(() => {
          ((tm81 = 0), a && -0.5 === i && (i = requestAnimationFrame(frame)));
        }, 18)));
        {
          ((l = d), t.clearRect(0, 0, n, r));
          for (const e of s)
            ((e.x += e.vx),
              (e.y += e.vy),
              (e.x < 0 || e.x > n) && (e.vx *= -1),
              (e.y < 0 || e.y > 0.75 * r) && (e.vy *= -1));
          t.lineWidth = 0.6;
          for (let e = 0; e < s.length; e++)
            for (let i = e + 1; i < s.length; i++) {
              const a = s[e],
                l = s[i],
                n = a.x - l.x,
                r = a.y - l.y,
                d = n * n + r * r;
              d < 9e3 &&
                ((t.strokeStyle = `rgba(${o},${0.18 * (1 - d / 9e3)})`),
                t.beginPath(),
                t.moveTo(a.x, a.y),
                t.lineTo(l.x, l.y),
                t.stroke());
            }
          for (const e of s)
            ((t.fillStyle = `rgba(${e.c},.8)`), t.beginPath(), t.arc(e.x, e.y, e.r, 0, 6.283), t.fill());
        }
      }
    }
    return (
      addEventListener("resize", () => {
        a && resize();
      }),
      {
        start() {
          // v81: size the canvas in the first frame (after the theme change has settled) instead of
          // forcing an extra synchronous style/layout pass inside applyTheme
          a || ((a = !0), (rs81 = !0), (i = requestAnimationFrame(frame)));
        },
        stop() {
          ((a = !1), clearTimeout(tm81), (tm81 = 0), -0.5 !== i && cancelAnimationFrame(i), (i = 0), t.clearRect(0, 0, n, r));
        },
        restart() {
          (this.stop(), "full" === prefs.fx && this.start());
        },
      }
    );
  })(),
  spec = (() => {
    const e = $("#spec"),
      t = e.getContext("2d"),
      s = 48;
    let i = new Float32Array(s),
      a = new Float32Array(s),
      l = 0,
      n = !1,
      r = 0,
      o = 0,
      d = 0,
      c = ["#00f0ff", "#7a5cff", "#ff2bd6"];
    const u = new Uint8Array(128),
      p = Math.min(2, window.devicePixelRatio || 1);
    function frame(e) {
      if (!n) return;
      l = requestAnimationFrame(frame);
      const p = !audio.paused,
        f = audio.currentTime || 0;
      if (prefs.viz && p && ENG.freq(u))
        for (let e = 0; e < s; e++) {
          const t = Math.floor(100 * Math.pow(e / s, 1.6)) + 1,
            i = Math.floor(100 * Math.pow((e + 1) / s, 1.6)) + 2;
          let l = 0;
          for (let e = t; e < i; e++) l = Math.max(l, u[e] || 0);
          a[e] = Math.pow(l / 255, 1.35);
        }
      else if (e - d > 90) {
        d = e;
        const t = p ? 0.55 + 0.45 * Math.abs(Math.sin(4.2 * f)) : 0;
        for (let i = 0; i < s; i++) {
          const s = i < 8 ? 1 : i < 20 ? 0.8 : 0.55;
          a[i] = p
            ? Math.min(1, s * t * (0.35 + 0.65 * Math.random()))
            : 0.04 + 0.03 * Math.sin(e / 600 + i / 3);
        }
      }
      t.clearRect(0, 0, r, o);
      const m = r / s,
        h = t.createLinearGradient(0, o, 0, 0);
      (h.addColorStop(0, c[0]), h.addColorStop(0.6, c[1]), h.addColorStop(1, c[2]), (t.fillStyle = h));
      for (let e = 0; e < s; e++) {
        i[e] += 0.22 * (a[e] - i[e]);
        const s = Math.max(2, i[e] * (o - 6));
        ((t.globalAlpha = 0.9),
          t.fillRect(e * m + 1.5, o - s, m - 3, s),
          (t.globalAlpha = 0.18),
          t.fillRect(e * m + 1.5, o - s - 4, m - 3, 2));
      }
      t.globalAlpha = 1;
    }
    return {
      start() {
        if (n || ("full" !== prefs.fx && !ENG.enhanced)) return;
        const s = getComputedStyle(document.body);
        ((c = ["--cyan", "--vio", "--mag"].map((e) => s.getPropertyValue(e).trim() || "#0ff")),
          (n = !0),
          (r = e.clientWidth),
          (o = e.clientHeight),
          (e.width = r * p),
          (e.height = o * p),
          t.setTransform(p, 0, 0, p, 0, 0),
          (l = requestAnimationFrame(frame)));
      },
      stop() {
        ((n = !1), cancelAnimationFrame(l));
      },
    };
  })();
document.addEventListener("visibilitychange", () => {
  (document.body.classList.toggle("hidden", document.hidden),
    document.hidden
      ? (stars.stop(), spec.stop())
      : ("full" === prefs.fx && stars.start(), $("#full").classList.contains("open") && spec.start()));
});
