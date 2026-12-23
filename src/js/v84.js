// v84 — data safety: complete restore (prefs, theme, connections, stats, podcasts, moods, stations, extras),
// re-linking songs whose files are still on the device, no duplicate songs, one download per song at a time.
const EXTRA84 = [
    "soundProfiles", "songGain55", "plPlayed7", "podPos", "podDone", "heard", "cp18", "radioSub", "radioLoc",
    "scanMute47", "scanPrio47", "scanNames55", "earned75", "recentThemes75", "xfDefault15", "fmtChosen23",
    "djFb33", "mfIgnore46", "direct27", "zbest59", "neural60", "srcMeta77", "scpBreach72", "outbreak67",
  ],
  NOPREF84 = ["parallel71"],
  platform84 = () => (window.DESKTOP ? "desktop" : window.IOS ? "ios" : "android"),
  R84 = { prefsApplied: !1, last: null };
function baseName84(p) {
  return String(p || "").split(/[\\/]/).pop();
}
function mediaIndex84() {
  const m = new Map();
  if (!hasNative) return m;
  try {
    if (!window.DESKTOP && Native.audioPerm && !Native.audioPerm()) return m;
    for (const e of JSON.parse(Native.queryAudio() || "[]") || []) {
      const t = e && (e.path || e._data);
      if (!t) continue;
      const a = baseName84(t),
        r = /\[([A-Za-z0-9_-]{2,40})\]\.[A-Za-z0-9]{2,5}$/.exec(a);
      (r && !m.has("id:" + r[1]) && m.set("id:" + r[1], t), m.has("n:" + a) || m.set("n:" + a, t));
    }
  } catch (e) {}
  return m;
}
// Finds a song's file again: same path, same name in Music/Tunebox or the app folder, or "[id]" in a file name.
function relink84(s, m) {
  if (!s || !hasNative) return "";
  if (s.file && fileExists(s.file)) return s.file;
  const a = baseName84(s.file),
    r = [],
    pub = publicMusicDir();
  if (a) (pub && r.push(pub + "/" + a), r.push(musicDir + "/" + a));
  if (s.id && pub) {
    const e = safeName((s.artist ? s.artist.split(",")[0] + " - " : "") + (s.title || s.id)) + " [" + s.id + "].";
    for (const t of ["m4a", "webm", "opus", "mp3", "ogg", "flac"]) r.push(pub + "/" + e + t);
  }
  if (s.id) for (const e of ["m4a", "webm", "opus", "mp3"]) r.push(musicDir + "/" + s.id + "." + e);
  for (const e of r) if (e !== s.file && fileExists(e)) return e;
  if (m) {
    const e = (s.id && m.get("id:" + s.id)) || (a && m.get("n:" + a));
    if (e && fileExists(e)) return e;
  }
  return "";
}
function fixThumb84(s) {
  if (!s || !/^file:\/\//.test(s.thumb || "")) return;
  const e = s.thumb.replace(/^file:\/\//, "").replace(/\?.*$/, "");
  fileExists(e) || (s.thumb = isSongId(s.id) ? ytThumb(s.id) : "");
}
async function readPerm84() {
  if (!hasNative || window.DESKTOP || !Native.audioPerm || Native.audioPerm()) return !0;
  try {
    Native.requestAudioPerm();
  } catch (e) {
    return !1;
  }
  for (let e = 0; e < 150 && !Native.audioPerm(); e++) await sleep(200);
  return !!Native.audioPerm();
}
// Points the backup's songs at files that are still on this device (before the preview counts them).
function prepBackup84(b) {
  if (!b || !Array.isArray(b.library)) return b;
  const m = mediaIndex84();
  let n = 0;
  for (const s of b.library) {
    if (!s || !s.id) continue;
    const e = relink84(s, m);
    (e && e !== s.file && ((s.file = e), n++), fixThumb84(s));
  }
  return (n && log("restore: found " + n + " songs at a new place on this device"), b);
}
function dedupeLib84() {
  const e = new Set();
  let t = 0;
  for (let a = 0; a < library.length; a++) {
    const r = library[a];
    r && r.id && e.has(r.id) ? (library.splice(a--, 1), t++) : r && r.id && e.add(r.id);
  }
  return (t && log("removed " + t + " duplicate library entries"), t);
}
function mergeList84(e, t, a) {
  if (!Array.isArray(e) || !Array.isArray(t)) return 0;
  const r = new Set(e.map(a));
  let n = 0;
  for (const s of t) s && !r.has(a(s)) && (e.push(s), r.add(a(s)), n++);
  return n;
}
function maxMerge84(e, t) {
  for (const [a, r] of Object.entries(t || {}))
    if ("number" == typeof r)
      e[a] = "since" === a ? Math.min(+e[a] || r, r) : Math.max(+e[a] || 0, r);
    else if (r && "object" == typeof r && !Array.isArray(r))
      ((e[a] && "object" == typeof e[a]) || (e[a] = {}), maxMerge84(e[a], r));
    else null == e[a] && (e[a] = r);
}
function restorePrefs84(b, fresh) {
  if (!b.prefs || "object" != typeof b.prefs) return 0;
  const same = (b.platform84 || "android") === platform84(),
    all = fresh && same;
  let n = 0;
  for (const [e, t] of Object.entries(b.prefs))
    NOPREF84.includes(e) ||
      (!all && null != prefs[e]) ||
      (JSON.stringify(prefs[e]) !== JSON.stringify(t) && ((prefs[e] = t), n++));
  if (b.prefs.conn77 && "object" == typeof b.prefs.conn77) {
    prefs.conn77 = prefs.conn77 || {};
    for (const [e, t] of Object.entries(b.prefs.conn77)) t && !prefs.conn77[e] && ((prefs.conn77[e] = t), n++);
  }
  if (n) {
    savePrefs();
    try {
      applyTheme();
    } catch (e) {}
    try {
      "function" == typeof setLang69 && "function" == typeof resolve69 && setLang69(resolve69(), !0);
    } catch (e) {}
    R84.prefsApplied = !0;
  }
  return n;
}
function restoreRest84(b, fresh) {
  const done = [];
  try {
    restorePrefs84(b, fresh) && done.push("settings");
  } catch (e) {
    log("restore prefs", e.message);
  }
  try {
    b.stats && "object" == typeof b.stats && (maxMerge84(stats.S, b.stats), stats.flush(), done.push("stats"));
  } catch (e) {
    log("restore stats", e.message);
  }
  const key = (e) => (e && (e.id || e.feed || e.url || e.stationuuid)) || JSON.stringify(e);
  try {
    mergeList84(pods, b.pods, key) && savePods();
  } catch (e) {}
  try {
    if (b.moods && "object" == typeof b.moods) {
      for (const [e, t] of Object.entries(b.moods)) null == moods[e] && (moods[e] = t);
      saveMoods();
    }
  } catch (e) {}
  try {
    mergeList84(scanWatch, b.scanWatch, key) && (save("scanWatch", scanWatch), "function" == typeof alertLoop && alertLoop());
  } catch (e) {}
  try {
    mergeList84(favStations, b.favStations, (e) => (e && e.stationuuid) || key(e)) && save("favStations", favStations);
  } catch (e) {}
  try {
    if (Array.isArray(b.searchHist) && "undefined" != typeof searchHist && Array.isArray(searchHist)) {
      for (const e of b.searchHist) searchHist.includes(e) || searchHist.push(e);
      save("history", searchHist.slice(0, 200));
    }
  } catch (e) {}
  try {
    for (const [e, t] of Object.entries(b.extra84 || {}))
      EXTRA84.includes(e) && "string" == typeof t && (fresh || null == store.getItem(e)) && store.setItem(e, t);
  } catch (e) {}
  // songs whose files aren't here: remember them so Library can offer "Download again" later
  try {
    const e = (b.library || []).filter((e) => e && e.id && !inLib(e.id));
    if (e.length) {
      const t = load("libMissing", []),
        a = new Set(t.map((e) => e.id));
      (e.forEach((e) => a.has(e.id) || (t.push(e), a.add(e.id))), save("libMissing", t.slice(-5e3)));
    }
  } catch (e) {}
  return done;
}
const _restoreData84 = restoreData45;
restoreData45 = function (b) {
  if (!b || "object" != typeof b) return 0;
  const fresh = !(library.some((e) => !e.auto46) || playlists.length || liked.size);
  // a song we restore may already be in the library as a scanned "My files" entry for the same file
  const byFile = new Map(library.filter((e) => e.file).map((e) => [e.file, e])),
    remap = new Map();
  for (const s of b.library || []) {
    const e = s && s.file && byFile.get(s.file);
    e && e.id !== s.id && (e.auto46 || /^local_/.test(e.id)) && !inLib(s.id) && remap.set(e.id, s.id);
  }
  if (remap.size) {
    for (let e = library.length - 1; e >= 0; e--) remap.has(library[e].id) && library.splice(e, 1);
    (playlists.forEach((e) => (e.ids = [...new Set(e.ids.map((e) => remap.get(e) || e))])),
      [...liked].forEach((e) => remap.has(e) && (liked.delete(e), liked.add(remap.get(e)))),
      reindex());
  }
  (b.library || []).forEach(fixThumb84);
  const r = _restoreData84.apply(this, arguments);
  dedupeLib84();
  (saveLib(), savePl());
  const n = restoreRest84(b, fresh);
  return ((R84.last = { at: Date.now(), fresh, done: n }), r);
};
window.restoreData45 = restoreData45;
const _rwp84 = restoreWithPreview56;
restoreWithPreview56 = async function (b, t) {
  if (b && "tunebox" === b.app) {
    (b.library || []).some((e) => e && e.file && 0 !== e.file.indexOf(musicDir)) && (await readPerm84());
    prepBackup84(b);
  }
  R84.prefsApplied = !1;
  const r = await _rwp84.call(this, b, t);
  if (r && R84.prefsApplied && R84.last && R84.last.fresh && !window.DESKTOP) {
    R84.prefsApplied = !1;
    (await dialog(
      "RESTART TUNEBOX",
      null,
      "Restart",
      "Your settings, theme and connections were restored. Restart Tunebox so every part of the app uses them.",
    )) &&
      ("function" == typeof flushSaves81 && flushSaves81(),
      store.flush && store.flush(),
      setTimeout(() => location.reload(), 300));
  }
  return r;
};
window.restoreWithPreview56 = restoreWithPreview56;
const _backupData84 = backupData;
backupData = function () {
  const e = _backupData84.apply(this, arguments),
    t = {};
  for (const a of EXTRA84)
    try {
      const r = store.getItem(a);
      null != r && (t[a] = r);
    } catch (e) {}
  return Object.assign(e, { v: Math.max(+e.v || 0, 8), version: VERSION, platform84: platform84(), extra84: t });
};
window.backupData = backupData;
// never keep the same song twice in the library
const _saveLib84 = saveLib;
saveLib = function () {
  return (dedupeLib84(), _saveLib84.apply(this, arguments));
};
window.saveLib = saveLib;
// two jobs for the same song (e.g. a Spotify match and a direct link) must not write the same file at once
const DL84 = new Map(),
  _downloadAudio84 = downloadAudio;
downloadAudio = function (e) {
  const t = e && e.id;
  if (!t) return _downloadAudio84.apply(this, arguments);
  if (DL84.has(t))
    return DL84.get(t).then((a) => inLib(t) || a, () => _downloadAudio84.apply(this, arguments));
  if (inLib(t) && fileExists(inLib(t).file)) return Promise.resolve(inLib(t));
  const a = _downloadAudio84.apply(this, arguments);
  return (
    DL84.set(t, a),
    a.then(
      () => DL84.delete(t),
      () => DL84.delete(t),
    ),
    a
  );
};
window.downloadAudio = downloadAudio;
// songs set aside at start-up because their file moved: look for them again (Music/Tunebox, "[id]" names)
function relinkMissing84() {
  if (!hasNative) return 0;
  const e = load("libMissing", []);
  if (!e.length) return 0;
  const t = mediaIndex84(),
    a = [];
  let r = 0;
  for (const s of e) {
    const e = !inLib(s.id) && relink84(s, t);
    e ? ((s.file = e), fixThumb84(s), library.push(s), r++) : inLib(s.id) || a.push(s);
  }
  return (
    r &&
      (save("libMissing", a),
      saveLib(),
      log("found " + r + " missing songs again"),
      setTimeout(() => {
        try {
          (renderLibrary(), "function" == typeof refreshDlNow && refreshDlNow());
        } catch (e) {}
      }, 0)),
    r
  );
}
((window.relink84 = relink84), (window.prepBackup84 = prepBackup84), (window.relinkMissing84 = relinkMissing84), (window.R84 = R84));
// review: big libraries are checked for missing files in the background (v81, from 2.5 s); re-link only once
// that check has written its list, so both never work from different snapshots of the library.
(function relinkSoon84(n) {
  setTimeout(() => {
    if ("undefined" != typeof LIBCHK81 && LIBCHK81.pending && n < 120) return relinkSoon84(n + 1);
    try {
      relinkMissing84();
    } catch (e) {
      log("relink", e.message);
    }
  }, n ? 1e3 : 5e3);
})(0);
// Settings → Crossfade was overridden by Automatic crossfade (it kept using the old base length).
const _ITEMS84 = ITEMS;
ITEMS = function () {
  const e = _ITEMS84.apply(this, arguments),
    t = e.find((e) => "crossfade" === e.id && !e.set);
  return (
    t &&
      ((t.get = () => (prefs.xfAuto55 ? +prefs.xfBase55 || 0 : +prefs.crossfade || 0)),
      (t.set = (e) => {
        ((prefs.crossfade = +e || 0), (prefs.xfBase55 = +e || 0));
        try {
          prefs.xfAuto55 && "function" == typeof xfFor55 && xfFor55();
        } catch (e) {}
      })),
    e
  );
};
// Settings items may already be cached (a module before this one rendered Settings at load); rebuild so wrappers apply.
"undefined" != typeof ITEMCACHE && ITEMCACHE && (ITEMCACHE = ITEMS());
// Move songs to Music/Tunebox: copy → verify size → switch the library entry → save → only then remove the
// app-folder copy. Resumable (songs already moved are skipped, a finished copy is reused), one run at a time,
// shows progress, and a song that can't be copied stays where it is.
const MV84 = { busy: !1 };
moveToPublic = async function () {
  if (MV84.busy) return void toast("Already moving songs…");
  if (!hasNative || !(await ensureStorage())) return;
  const e = publicMusicDir();
  if (!e || !Native.mkdirs(e)) return void toast("Can't access the Music folder");
  const t = library.filter((e) => e.file && 0 === e.file.indexOf(musicDir) && !e.external);
  if (!t.length) return void toast("All songs are already in the Music folder");
  if (
    !(await dialog(
      "MOVE SONGS",
      null,
      "Move",
      `Move ${t.length} songs to Music/Tunebox? Other music apps will see them, and they'll survive uninstalling Tunebox. Each song is copied and checked before the app-folder copy is removed.`,
    ))
  )
    return;
  MV84.busy = !0;
  let a = 0,
    r = 0,
    n = 0;
  // app-folder copies are removed only after the library that points at the new files is on disk
  // (save() is coalesced since v81, so a plain saveLib() isn't written yet): in batches, and at the end.
  const old = [],
    commit = () => {
      if (!old.length) return;
      saveLib();
      try {
        ("function" == typeof flushSaves81 && flushSaves81(), store.flush && store.flush());
      } catch (e) {}
      for (const f of old.splice(0)) Native.deleteFile(f);
    };
  try {
    for (const s of t) {
      n++;
      const f = s.file,
        o = +Native.fileSize(f) || 0;
      if (!(o > 0)) {
        r++;
        continue;
      }
      const i = (/\.([A-Za-z0-9]{2,5})$/.exec(f) || [, "m4a"])[1],
        l = e + "/" + safeName((s.artist ? String(s.artist).split(",")[0] + " - " : "") + (s.title || s.id)) + " [" + s.id + "].";
      let c = l + i;
      for (let e = 2; (+Native.fileSize(c) || 0) > 0 && +Native.fileSize(c) !== o && e < 20; e++) c = l.slice(0, -1) + " (" + e + ")." + i;
      let d = +Native.fileSize(c) === o;
      if (!d) {
        let e = -1;
        try {
          e = Native.copyRange(f, 0, c, !1);
        } catch (e) {}
        d = e === o && +Native.fileSize(c) === o;
        d || (+Native.fileSize(c) !== o && Native.deleteFile(c));
      }
      if (!d) {
        (r++, log("move: couldn't copy " + (s.title || s.id) + " · it stays in the app folder"));
        continue;
      }
      ((s.file = c), Native.scan(c), old.push(f), a++);
      old.length >= 10 && commit();
      (n % 5 == 0 || n === t.length) && toast(`Moving… ${n}/${t.length}`, 1500);
      await sleep(10);
    }
  } finally {
    ((MV84.busy = !1), commit(), saveLib());
  }
  ((prefs.saveTo = "public"), savePrefs());
  try {
    (renderSettings(), renderLibrary());
  } catch (e) {}
  toast(`Moved ${a} songs to Music/Tunebox` + (r ? ` · ${r} couldn't be moved and stayed where they were` : ""), 4e3);
};
window.moveToPublic = moveToPublic;
