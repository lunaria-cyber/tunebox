(Object.assign(
  prefs,
  Object.assign(
    {
      autoBackup: "weekly",
      dlLiked: !1,
      altVersions: !0,
      liveMoods: !0,
      statsRange: "4w",
      libSort7: "recent",
      libGrid7: !1,
    },
    load("prefs", {}),
  ),
),
  prefs.v7player ||
    ((prefs.v7player = 1),
    (prefs.playerStyle && "disc" !== prefs.playerStyle) || (prefs.playerStyle = "minimal"),
    savePrefs()));
let H7 = Object.assign(
    { songs: {}, log: [], hours: Array(24).fill(0), dow: Array(7).fill(0) },
    load("hist7", {}),
  ),
  h7T = null;
const saveH7 = (e) => {
  clearTimeout(h7T);
  const w = () => {
    try {
      store.setItem("hist7", JSON.stringify(H7));
    } catch (e) {
      freeCaches(store, 0);
      try {
        store.setItem("hist7", JSON.stringify(H7));
      } catch (e) {
        freeCaches(store, 1);
        try {
          store.setItem("hist7", JSON.stringify(H7));
        } catch (e) {
          ((STORE.full = !0), log("hist7", e.message));
        }
      }
    }
  };
  e ? w() : (h7T = setTimeout(w, 1500));
};
if (!H7.migrated) {
  library.forEach((e) => {
    e.plays > 0 &&
      (H7.songs[e.id] = {
        n: e.plays,
        s: 0,
        sec: 0,
        f: e.added || e.lastPlayed || Date.now(),
        l: e.lastPlayed || e.added || 0,
      });
  });
  try {
    for (const e of Object.values(stats.S.years || {}))
      for (const [t, s] of Object.entries(e.tracks || {})) {
        const e = (H7.songs[t] = H7.songs[t] || { n: 0, s: 0, sec: 0, f: 0, l: 0 });
        ((e.sec += Math.round(s)), !e.n && s > 60 && (e.n = Math.max(1, Math.round(s / 200))));
      }
  } catch (e) {}
  ((H7.migrated = Date.now()), saveH7(!0));
}
const syncPlays = () => {
  for (const e of allSongs()) {
    const t = H7.songs[e.id];
    t && ((e.plays = t.n), t.l && (e.lastPlayed = Math.max(e.lastPlayed || 0, t.l)));
  }
};
syncPlays();
const playsOf = (e) => (H7.songs[e] || {}).n || 0;
function histKeepIds() {
  return Object.entries(H7.songs)
    .sort((e, t) => (t[1].l || 0) - (e[1].l || 0))
    .slice(0, 1500)
    .map((e) => e[0]);
}
function recentPlayedIds(e) {
  const t = [],
    s = new Set();
  for (let a = H7.log.length - 1; a >= 0 && t.length < (e || 50); a--) {
    const e = H7.log[a];
    e[3] || s.has(e[0]) || (s.add(e[0]), trackById(e[0]) && t.push(e[0]));
  }
  return t;
}
let ses7 = null,
  saveLibT = null;
const saveLibSoon = () => {
  (clearTimeout(saveLibT), (saveLibT = setTimeout(saveLib, 2e3)));
};
function ses7Start(e) {
  (ses7End(),
    e &&
      !e.live &&
      !e.direct &&
      e.id &&
      "noise" !== e.source &&
      (ses7 = { t: e, id: e.altOf || e.id, at: Date.now(), sec: 0, pos: 0, last: 0 }));
}
function ses7End() {
  const e = ses7;
  if (((ses7 = null), !e || e.sec < 1)) return;
  const t = e.t.durSec || parseDur(e.t.duration) || 0,
    s = t > 0 && e.pos >= t - 3,
    a = e.sec >= 30 || (t > 0 && e.sec >= 0.5 * t) || s,
    o = (H7.songs[e.id] = H7.songs[e.id] || { n: 0, s: 0, sec: 0, f: 0, l: 0 });
  if (((o.sec = Math.round(o.sec + e.sec)), a)) {
    (o.n++, (o.l = Date.now()), (o.f = o.f || o.l));
    const t = new Date(e.at);
    (H7.hours[t.getHours()]++, H7.dow[t.getDay()]++);
  } else o.s++;
  if (
    (H7.log.push([
      e.id,
      e.at,
      Math.round(e.sec),
      a ? 0 : 1,
      (e.t.artist || "").slice(0, 80),
      (e.t.title || "").slice(0, 100),
    ]),
    H7.log.length > 5e3 && H7.log.splice(0, H7.log.length - 5e3),
    a)
  ) {
    const t = trackById(e.id);
    (t && ((t.plays = o.n), (t.lastPlayed = o.l)),
      inLib(e.id)
        ? saveLibSoon()
        : isSongId(e.id) && remember(Object.assign({}, e.t, { id: e.id, plays: o.n, lastPlayed: o.l })));
  }
  saveH7();
}
function histRange(e) {
  const t = Date.now(),
    s =
      {
        "4w": t - 24192e5,
        "6m": t - 157248e5,
        year: new Date(new Date().getFullYear(), 0, 1).getTime(),
        all: 0,
      }[e] || 0,
    a = H7.log.filter((e) => e[1] >= s);
  return (
    ses7 &&
      ses7.sec >= 1 &&
      ses7.at >= s &&
      a.push([
        ses7.id,
        ses7.at,
        Math.round(ses7.sec),
        ses7.sec >= 30 ? 0 : 1,
        (ses7.t.artist || "").slice(0, 80),
        (ses7.t.title || "").slice(0, 100),
      ]),
    a
  );
}
addEventListener("pagehide", () => {
  if (ses7) {
    const e = ses7;
    (ses7End(), ses7Start(e.t), (ses7.at = Date.now()));
  }
  saveH7(!0);
});
const LM7 = { id: null, timer: null, env: [], zc: 0, n: 0, ts: [], arr: null };
function liveMoodStop() {
  (clearInterval(LM7.timer), (LM7.timer = null), (LM7.id = null));
}
function liveMoodStart(e) {
  if (
    (liveMoodStop(),
    !prefs.liveMoods ||
      !e ||
      e.file ||
      e.live ||
      e.direct ||
      !isSongId(e.id) ||
      (moods[e.id] && moods[e.id].e >= 0))
  )
    return;
  const t = e.id;
  ((LM7.id = t),
    (LM7.env = []),
    (LM7.ts = []),
    (LM7.zc = 0),
    (LM7.n = 0),
    (LM7.arr = LM7.arr || new Uint8Array(2048)));
  let s = 0;
  LM7.timer = setInterval(() => {
    if (!P.cur || P.cur.id !== t) return liveMoodStop();
    if (audio.paused) return;
    if (audio.currentTime < 12 && s++ < 2e3) return;
    if (!ENG.timeData(LM7.arr)) return liveMoodStop();
    const e = LM7.arr;
    let a = 0,
      o = 0;
    for (let t = 0; t < 1024; t++) {
      const s = (e[t] - 128) / 128;
      ((a += s * s), t && e[t] >= 128 != e[t - 1] >= 128 && o++);
    }
    (LM7.env.push(Math.sqrt(a / 1024)),
      LM7.ts.push(performance.now()),
      (LM7.zc += o),
      (LM7.n += 1024),
      LM7.env.length >= 1300 && liveMoodFinish(t));
  }, 23);
}
function liveMoodFinish(e) {
  const t = LM7.env,
    s = LM7.ts;
  liveMoodStop();
  const a = t.length;
  if (a < 400) return;
  const o = (1e3 * (a - 1)) / (s[a - 1] - s[0]);
  if (!(o > 15)) return;
  const i = Math.max(0.15, audio.volume || 1);
  let n = 0;
  for (const e of t) n += e / i;
  const l = n / a;
  if (l < 0.004) return;
  const r = (ENG.ctx && ENG.ctx.sampleRate) || 48e3,
    d = (LM7.zc / LM7.n) * (r / 22050),
    c = new Float32Array(a);
  for (let e = 1; e < a; e++) {
    const s = Math.log(1e-4 + t[e]) - Math.log(1e-4 + t[e - 1]);
    c[e] = s > 0 ? s : 0;
  }
  let u = 0,
    p = 0;
  const m = Math.floor((60 * o) / 180),
    h = Math.ceil((60 * o) / 60);
  for (let e = m; e <= h; e++) {
    let t = 0;
    for (let s = e; s < a; s++) t += c[s] * c[s - e];
    t /= a - e;
    const s = Math.exp(-0.5 * Math.pow(Math.log2((60 * o) / e / 120) / 0.9, 2));
    t * s > u && ((u = t * s), (p = e));
  }
  let f = 0;
  for (let e = 0; e < a; e++) f += c[e];
  const g = p ? Math.round((60 * o) / p) : 0,
    y = 0.65 * Math.min(1, l / 0.22) + 0.35 * Math.min(1, f / a / 0.18);
  ((moods[e] = { e: +y.toFixed(3), b: +Math.min(1, d / 0.16).toFixed(3), bpm: g, v: 2, live: 1 }),
    saveMoods(),
    log("live mood", e, JSON.stringify(moods[e])));
}
let ALT7 = load("alt7", {});
function trackStarting(e) {
  if (e && !e.file && isSongId(e.id) && ALT7[e.id] && prefs.altVersions) {
    const t = ALT7[e.id],
      s = Object.assign({}, e, t, {
        source: "youtube",
        altOf: e.id,
        title: e.title,
        artist: e.artist,
        album: e.album,
      });
    ((P.queue[P.idx] = s), (e = s));
  }
  return (ses7Start(e), liveMoodStart(e), e);
}
const SH7 = Object.assign(
    { ok: 0, fail: 0, streak: 0, lastOk: 0, lastFail: 0, reason: "" },
    load("streamHealth", {}),
  ),
  saveSH = () => save("streamHealth", SH7);
function streamOk(e) {
  (e && e.src && "function" == typeof promoteClient && promoteClient(e.src),
    SH7.ok++,
    (SH7.streak = 0),
    (SH7.lastOk = Date.now()),
    saveSH());
}
function classifyStream(e) {
  const t = (e || []).join(" | ").toLowerCase();
  return !1 === navigator.onLine || /no connection|failed to fetch|network/.test(t)
    ? ["offline", "You're offline", "Connect to the internet, or play something you've downloaded."]
    : /age|inappropriate|confirm your age/.test(t)
      ? ["age", "Age-restricted on YouTube", "YouTube only plays this upload to signed-in adults."]
      : /country|region|not available in your/.test(t)
        ? ["region", "Not available in your region", "The uploader blocked it where you are."]
        : /private|removed|unavailable|deleted|does not exist|copyright|terminated/.test(t)
          ? [
              "gone",
              "This upload is unavailable",
              "It was removed, made private or blocked by a copyright claim.",
            ]
          : /bot|sign in|login_required|unusual traffic|429|403/.test(t)
            ? [
                "blocked",
                "YouTube is blocking playback right now",
                "This usually clears up in a few minutes. Turning on backup servers in System → Network can help.",
              ]
            : /cipher|no audio|no stream|format/.test(t)
              ? [
                  "format",
                  "YouTube changed how it serves audio",
                  "Tunebox couldn't read this stream. An app update may be needed if it keeps happening.",
                ]
              : [
                  "unknown",
                  "Couldn't start this song",
                  "Every streaming method failed. Details are in System → Advanced → Log.",
                ];
}
async function findAltVersion(e) {
  const t = ((e.artist || "") + " " + (e.title || "")).trim();
  if (!t) return null;
  const s = e.durSec || parseDur(e.duration) || 0,
    a = norm(e.title || "")
      .split(" ")
      .filter((e) => e.length > 2);
  let o = [];
  for (const e of ["songs", "videos"]) {
    try {
      const s = await withTimeout(searchYT(t, e), 12e3, "alt");
      o = o.concat(s.items || []);
    } catch (e) {}
    if (o.length > 6) break;
  }
  const i = o
    .filter(
      (t) =>
        isSongId(t.id) &&
        t.id !== e.id &&
        t.id !== e.altOf &&
        (!t.kind || "song" === t.kind || "video" === t.kind),
    )
    .map((t) => {
      const o = norm(t.title || ""),
        i = a.length ? a.filter((e) => o.includes(e)).length / a.length : 0.5,
        n = t.durSec || parseDur(t.duration) || 0,
        l = s && n ? Math.abs(n - s) : 20,
        r =
          /live|cover|karaoke|remix|sped up|slowed|8d|reaction|instrumental/.test(o) &&
          !/live|cover|karaoke|remix|sped|slowed|instrumental/.test(norm(e.title || ""));
      return {
        c: t,
        sc:
          60 * i +
          Math.max(0, 30 - l) -
          (r ? 40 : 0) +
          (norm(t.artist || "").includes(norm((e.artist || "").split(",")[0])) ? 15 : 0),
      };
    })
    .filter((e) => e.sc >= 55)
    .sort((e, t) => t.sc - e.sc);
  for (const { c: e } of i.slice(0, 3)) {
    const t = [],
      s = await fastStream(e.id, t);
    if (s) return { c: e, s };
  }
  return null;
}
async function streamFailed(e, t) {
  (SH7.fail++, SH7.streak++, (SH7.lastFail = Date.now()));
  const [s, a, o] = classifyStream(t);
  if (
    ((SH7.reason = s + ": " + (t || []).slice(-2).join(" | ").slice(0, 200)),
    saveSH(),
    log("stream failed", e.title, s, (t || []).join(" | ").slice(0, 400)),
    P.cur !== e)
  )
    return;
  if ("offline" !== s && prefs.altVersions && isSongId(e.id)) {
    (setStatus("FINDING ANOTHER VERSION…"), toast(a + " — looking for another version…", 2600));
    const t = await findAltVersion(e);
    if (P.cur !== e) return;
    if (t) {
      const { c: s, s: a } = t;
      ((ALT7[e.altOf || e.id] = { id: s.id, thumb: s.thumb || e.thumb, durSec: s.durSec || e.durSec }),
        save("alt7", ALT7));
      const o = Object.assign({}, e, {
        id: s.id,
        thumb: e.thumb || s.thumb,
        durSec: s.durSec || e.durSec,
        altOf: e.altOf || e.id,
        source: "youtube",
      });
      return (
        (P.queue[P.idx] = o),
        (P.cur = o),
        ses7Start(o),
        (o.streamUrl = a.url),
        (o.loud = a.loud),
        (o._s = a),
        ENG.setSrc(a.url, o),
        streamOk(a),
        audio.play().catch((e) => log("play()", e.message)),
        updatePlayerUI(),
        markPlaying(),
        pushMedia(),
        void toast("Playing another version of “" + e.title + "”", 3e3)
      );
    }
  }
  setStatus(a.toUpperCase());
  const i = P.queue.length > 1;
  (openSheet(
    `<div class="h">${artHTML(e)}<div class="meta"><div class="t">${esc(a)}</div><div class="s">${esc(e.title)} · ${esc(e.artist || "")}</div></div></div><p class="why7">${esc(o)}</p>` +
      opt("retry", ICON.retry.replace('class="i" ', ""), "Try again") +
      ("offline" !== s ? opt("find", ICON.search, "Search for another version") : "") +
      (i ? opt("skip", ICON.next, "Skip to the next song") : "") +
      (SH7.streak >= 3
        ? opt("health", ICON.search, "Streaming health", SH7.streak + " songs in a row failed")
        : ""),
    (t) => {
      ("retry" === t && loadCur(!0),
        "find" === t &&
          (show("search"),
          ($("#q").value = ((e.artist || "") + " " + e.title).trim()),
          doSearch($("#q").value)),
        "skip" === t && next(),
        "health" === t && setTimeout(streamHealthSheet, 280));
    },
  ),
    i &&
      !1 !== P.autoSkipFail &&
      setTimeout(() => {
        P.cur === e && audio.paused && (closeSheet(), toast("Skipped · " + a, 2500), next());
      }, 6e3));
}
function streamHealthSheet() {
  const ago = (e) => (e ? Math.round((Date.now() - e) / 6e4) + " min ago" : "never");
  openSheet(
    `<div class="h"><div class="meta"><div class="t">Streaming health</div><div class="s">${SH7.streak >= 3 ? "Having trouble" : "Working"}</div></div></div>\n    <div class="kv7"><span>Last success</span><b>${ago(SH7.lastOk)}</b><span>Last failure</span><b>${ago(SH7.lastFail)}</b><span>Failures in a row</span><b>${SH7.streak}</b><span>Backup servers</span><b>${prefs.fallback ? "On" : "Off"}</b><span>Last error</span><b class="err7">${esc(SH7.reason || "—")}</b></div>` +
      opt(
        "fb",
        ICON.stream,
        prefs.fallback ? "Turn backup servers off" : "Turn backup servers on",
        "Invidious / Piped mirrors when YouTube blocks the app",
      ) +
      opt(
        "reset",
        ICON.retry.replace('class="i" ', ""),
        "Reset streaming clients",
        "Forget which method worked last",
      ),
    (e) => {
      if (
        ("fb" === e &&
          ((prefs.fallback = !prefs.fallback),
          savePrefs(),
          toast("Backup servers " + (prefs.fallback ? "on" : "off"))),
        "reset" === e)
      ) {
        try {
          ((playerOrder = ALL_PLAYERS.slice()), save("playerOrder3", playerOrder));
        } catch (e) {}
        ((SH7.streak = 0), saveSH(), toast("Streaming clients reset"));
      }
    },
  );
}
function songSheet(e) {
  if (!e || !e.id) return;
  const t = trackById(e.id) || e,
    s = t.id,
    a = inLib(s),
    o = isSongId(s),
    i = jobFor(s),
    n = liked.has(s),
    l = "library" === curView && openPl && plById(openPl),
    r = l && !l.smart && l.ids.includes(s),
    d = a && (a.external || "local" === a.source || "recording" === a.source || "podcast" === a.source || !o),
    ico = (e) => (IC7[e] ? icon7(e) : ICON.add);
  openSheet(
    sheetHead(t) +
      `<div class="qa7">\n      <button data-o="like" class="${n ? "on" : ""}">${icon7(n ? "heart" : "heartO")}<span>${n ? "Liked" : "Like"}</span></button>\n      ${o ? `<button data-o="${a ? "rmdl" : i ? "dlq" : "dl"}" class="${a ? "on" : ""}">${icon7(a ? "dlDone" : "dlCircle")}<span>${a ? "Downloaded" : i ? "Downloading" : "Download"}</span></button>` : ""}\n      <button data-o="pl">${icon7("plAdd")}<span>Playlist</span></button>\n      <button data-o="share">${icon7("share")}<span>Share</span></button></div>` +
      opt("next", ICON.next, "Play next") +
      opt("queue", ICON.queue, "Add to queue") +
      (r ? opt("rmpl", ICON.remove, "Remove from “" + l.name + "”") : "") +
      (o ? opt("radio", ico("radio"), "Go to song radio", "Endless mix built from this song") : "") +
      (o || t.artist ? opt("artist", ico("person"), "Go to artist") : "") +
      (t.albumId ? opt("album", ico("album"), "Go to album") : "") +
      opt("lyrics", ico("lyrics"), "Show lyrics") +
      opt(
        "facts",
        ico("info"),
        "Song facts & credits",
        playsOf(s)
          ? playsOf(s) + " plays · " + hrsShort((H7.songs[s] || {}).sec || 0) + " listened"
          : "Release date, genre, background",
      ) +
      (a ? opt("cover", ICON.edit, "Change cover art") + opt("edit", ICON.edit, "Edit title / artist") : "") +
      (a && a.file && !window.DESKTOP && !window.IOS
        ? opt("ring", ICON.clock.replace('class="i" ', ""), "Make ringtone")
        : "") +
      opt(
        "hide",
        ico("hide"),
        djTaste.skipIds[s] >= 2 ? "Allow in mixes again" : "Hide from mixes & DJ",
        "Radio, autoplay, smart playlists and the DJ skip it",
      ) +
      (a
        ? d
          ? opt(
              "del",
              ICON.trash,
              a.external ? "Remove from Tunebox" : "Delete from device",
              a.external ? "The file stays on your phone" : fmtBytes(a.size || 0),
              "danger",
            )
          : opt(
              "rmdl2",
              ICON.trash,
              "Remove download",
              "Stays in your playlists & likes as a stream · frees " + fmtBytes(a.size || 0),
              "danger",
            )
        : ""),
    (e) => {
      ("like" === e && toggleLike(s),
        "dl" === e && (enqueue(Object.assign({}, t), {}), toast("Downloading · " + t.title)),
        ("rmdl" !== e && "rmdl2" !== e) ||
          setTimeout(async () => {
            ("rmdl2" === e ||
              (await dialog(
                "REMOVE DOWNLOAD",
                null,
                "Remove",
                `Remove the downloaded copy of "${t.title}"? It stays in your playlists and likes and streams instead.`,
              ))) &&
              removeDownload(s);
          }, 280),
        "pl" === e && (a || remember(t), setTimeout(() => pickPlaylist(s), 280)),
        "share" === e && setTimeout(() => shareCard(t), 280),
        "next" === e && playNext(t),
        "queue" === e && addQueue(t),
        "rmpl" === e &&
          ((l.ids = l.ids.filter((e) => e !== s)),
          savePl(),
          renderPlaylists(),
          toast("Removed from " + l.name)),
        "radio" === e && startRadio(t),
        "artist" === e && goToArtist(t),
        "album" === e && (closeFull(), openAlbum(t.albumId)),
        "lyrics" === e &&
          ((P.cur && P.cur.id === s) || playList([t], 0),
          setTimeout(() => {
            (openFull(), showLyrics(!0));
          }, 300)),
        "facts" === e && setTimeout(() => songFacts(t), 280),
        "cover" === e && setTimeout(() => coverSheet(a), 280),
        "ring" === e && setTimeout(() => ringtoneSheet(a), 300),
        "edit" === e &&
          setTimeout(async () => {
            const e = await dialog(
              "EDIT TRACK",
              [
                { label: "Title", value: a.title },
                { label: "Artist", value: a.artist },
                { label: "Album", value: a.album || "" },
              ],
              "Save",
            );
            e &&
              ((a.title = e[0] || a.title),
              (a.artist = e[1]),
              (a.album = e[2]),
              saveLib(),
              renderLibrary(),
              (updatePlayerUI.key = ""),
              updatePlayerUI(),
              pushMedia(),
              prefs.tags && /\.m4a$/.test(a.file) && tagMp4(a).catch((e) => log("retag", e.message)));
          }, 280),
        "hide" === e &&
          (djTaste.skipIds[s] >= 2
            ? (delete djTaste.skipIds[s], toast("It can show up in mixes again"))
            : ((djTaste.skipIds[s] = 2), toast("Hidden from mixes & the DJ")),
          save("djTaste", djTaste)),
        "del" === e &&
          setTimeout(async () => {
            (await dialog(
              a.external ? "REMOVE FROM TUNEBOX" : "DELETE TRACK",
              null,
              a.external ? "Remove" : "Delete",
              a.external
                ? `Remove "${t.title}" from Tunebox? The file stays on your phone.`
                : `Delete "${t.title}" from this phone?`,
            )) && deleteSong(s);
          }, 280));
    },
  );
}
const hrsShort = (e) => (e >= 3600 ? (e / 3600).toFixed(1) + " h" : Math.max(1, Math.round(e / 60)) + " min");
function removeDownload(e) {
  const t = inLib(e);
  if (!t) return;
  if (!isSongId(e) || t.external || "local" === t.source) return deleteSong(e);
  const s = { id: e, source: "youtube" };
  for (const e of META_KEYS) null != t[e] && "" !== t[e] && (s[e] = t[e]);
  ((s.thumb && !/^file:|^\//.test(s.thumb)) || (s.thumb = ytThumb(e)),
    s.art && /^file:|^\//.test(s.art) && delete s.art,
    (s.plays = playsOf(e) || t.plays || 0));
  const a = playlists.map((e) => e.ids.slice()),
    o = P.cur && P.cur.id === e,
    i = toast;
  toast = () => {};
  try {
    deleteSong(e);
  } finally {
    toast = i;
  }
  (playlists.forEach((e, t) => (e.ids = a[t])),
    savePl(),
    (songMeta[e] = s),
    saveMeta(),
    renderLibrary(),
    "playlists" === libMode && renderPlaylists(),
    toast(
      o ? "Download removed · it'll stream next time" : "Download removed · still in your playlists & likes",
    ));
}
function dlCollection(e, t, s) {
  if ("liked" === e) ((prefs.dlLiked = s), savePrefs());
  else {
    const e = playlists.find((e) => e.id === t);
    if (!e) return;
    ((e.dl = s), savePl());
  }
  if (s) {
    const s = ("liked" === e ? [...liked] : playlists.find((e) => e.id === t).ids).filter(
      (e) => !inLib(e) && isDlId(e) && !jobFor(e),
    );
    (s.forEach((s) =>
      enqueue(Object.assign({ id: s, title: s }, songMeta[s] || {}), "liked" === e ? {} : { playlist: t }),
    ),
      toast(
        s.length
          ? "Downloading " +
              s.length +
              " song" +
              (1 === s.length ? "" : "s") +
              " · new songs download automatically"
          : "Downloaded · new songs download automatically",
        3e3,
      ));
  } else toast("Download off · already-downloaded songs stay in your Folder", 3e3);
  renderPlaylists();
}
const isDlColl = (e, t) => ("liked" === e ? !!prefs.dlLiked : !!(playlists.find((e) => e.id === t) || {}).dl);
function missingHTML() {
  const e = load("libMissing", []).filter((e) => !inLib(e.id));
  if (!e.length) return "";
  const t = e.filter((e) => isSongId(e.id)).length;
  return `<div class="miss7 card"><b>${plural(e.length, "downloaded song")} can't be found</b><p>${esc(
    e
      .slice(0, 3)
      .map((e) => e.title)
      .join(", "),
  )}${e.length > 3 ? " and " + (e.length - 3) + " more" : ""} — the file${1 === e.length ? " was" : "s were"} moved or deleted. They come back by themselves if the files return.</p>\n    <div class="row2">${t ? '<button class="btn small" data-miss7="dl">Download again</button>' : ""}<button class="btn ghost small" data-miss7="forget">Forget ${1 === e.length ? "it" : "them"}</button></div></div>`;
}
function dlNowHTML() {
  const e = jobs.filter((e) => "done" !== e.state);
  if (!e.length) return missingHTML();
  const t = e.filter((e) => "active" === e.state || "matching" === e.state).length,
    s = e.filter((e) => "failed" === e.state).length;
  return (
    `<div class="dlnow7"><div class="label">Downloading <span class="r">${t ? t + " active · " : ""}${e.length - s - t ? e.length - s - t + " waiting" : ""}${s ? (t || e.length - s - t ? " · " : "") + s + " failed" : ""}</span></div>\n    <div class="list">${e
      .slice(0, 5)
      .map(
        (e) =>
          `<div class="row" data-tr="${esc(e.key)}">${artHTML({ title: e.item.title, thumb: e.item.art || e.item.thumb })}<div class="meta"><div class="t">${esc(e.item.title)}</div><div class="s">${esc("failed" === e.state ? "Failed · " + (e.error || "").slice(0, 60) : "queued" === e.state ? "Waiting" + (wifiWait ? " for Wi-Fi" : "") : "matching" === e.state ? "Finding the song…" : "Downloading " + (e.pct || 0) + "%")}</div></div><span data-k="${esc(e.key)}">${dlButton(e.key, e.item.id)}</span></div>`,
      )
      .join(
        "",
      )}</div>\n    ${e.length > 5 ? `<button class="btn ghost small full" data-dlall7="1">See all ${e.length} downloads</button>` : ""}</div>` +
    missingHTML()
  );
}
function refreshDlNow() {
  const e = $("#dlNow7");
  e && (e.innerHTML = dlNowHTML());
}
function backupData() {
  return {
    app: "tunebox",
    v: 7,
    at: new Date().toISOString(),
    library,
    playlists,
    liked: [...liked],
    prefs,
    stats: stats.S,
    keyId,
    lyrOffsets,
    pods,
    favStations,
    moods,
    alarm,
    scanWatch,
    songMeta,
    savedAlbums,
    savedArtists,
    recentIds,
    hist7: H7,
    djTaste,
    searchHist,
    alt7: ALT7,
  };
}
($("#libSongs").insertAdjacentHTML("afterbegin", '<div id="dlNow7"></div>'),
  $("#folderHead6") && $("#folderHead6").after($("#dlNow7")),
  $("#dlNow7").addEventListener("click", (e) => {
    if (e.target.closest("[data-dlall7]"))
      return (
        show("import"),
        void setTimeout(() => $("#transfersLbl").scrollIntoView({ behavior: "smooth" }), 350)
      );
    const t = e.target.closest("[data-retry]");
    t && retryJob(t.dataset.retry);
    const s = e.target.closest("[data-miss7]");
    if (s) {
      const e = load("libMissing", []);
      ("dl" === s.dataset.miss7 &&
        (e
          .filter((e) => isSongId(e.id) && !inLib(e.id) && !jobFor(e.id))
          .forEach((e) =>
            enqueue(
              {
                id: e.id,
                title: e.title,
                artist: e.artist,
                album: e.album,
                durSec: e.durSec,
                thumb: e.thumb || ytThumb(e.id),
              },
              {},
            ),
          ),
        toast("Downloading " + plural(e.length, "song") + " again")),
        save("libMissing", []),
        refreshDlNow());
    }
  }));
const _restore7 = restore;
function restoreExtras(e) {
  let t = 0;
  for (const s of e.library || [])
    inLib(s.id) ||
      !isSongId(s.id) ||
      songMeta[s.id] ||
      (remember(Object.assign({}, s, { thumb: /^https?:/.test(s.thumb || "") ? s.thumb : ytThumb(s.id) })),
      t++);
  for (const [s, a] of Object.entries(e.songMeta || {})) inLib(s) || songMeta[s] || ((songMeta[s] = a), t++);
  if (
    ((e.savedAlbums || []).forEach((e) => {
      savedAlbums.some((t) => t.id === e.id) || savedAlbums.push(e);
    }),
    save("savedAlbums", savedAlbums),
    (e.savedArtists || []).forEach((e) => {
      savedArtists.some((t) => t.id === e.id || t.name === e.name) || savedArtists.push(e);
    }),
    save("savedArtists", savedArtists),
    e.hist7 && e.hist7.songs)
  ) {
    for (const [t, s] of Object.entries(e.hist7.songs)) {
      const e = H7.songs[t];
      (!e || (s.n || 0) > (e.n || 0)) && (H7.songs[t] = s);
    }
    const t = new Set(H7.log.map((e) => e[0] + e[1]));
    ((e.hist7.log || []).forEach((e) => {
      t.has(e[0] + e[1]) || H7.log.push(e);
    }),
      H7.log.sort((e, t) => e[1] - t[1]),
      saveH7(!0),
      syncPlays());
  }
  (e.djTaste && (Object.assign(djTaste, e.djTaste), save("djTaste", djTaste)),
    e.alt7 && (Object.assign(ALT7, e.alt7), save("alt7", ALT7)),
    e.alarm && !alarm.on && ((alarm = e.alarm), saveAlarm(), scheduleAlarm(!0)),
    e.recentIds &&
      ((recentIds = [...new Set(recentIds.concat(e.recentIds))].slice(0, 80)), save("recentIds", recentIds)),
    saveMeta(),
    renderLibrary(),
    renderPlaylists(),
    "home" === curView && renderHome(),
    t && toast(`Restored · ${t} songs ready to stream`, 3500));
}
function autoBackupDue() {
  const e = { daily: 864e5, weekly: 6048e5 }[prefs.autoBackup];
  return e && Date.now() - +load("lastAutoBackup", 0) > e;
}
function autoBackup(e) {
  if (!hasNative || (!e && !autoBackupDue())) return !1;
  let t = Native.publicDir("Download");
  (t && (Native.storageOk() || Native.sdk() >= 30)) || (t = musicDir);
  const s = (t || musicDir) + "/Tunebox-autobackup.json",
    a = backupData(),
    size = (e) =>
      e
        ? (e.library || []).length +
          (e.playlists || []).length +
          (e.liked || []).length +
          ((e.hist7 && e.hist7.log) || []).length
        : 0;
  let o = null;
  try {
    o = JSON.parse(readText(s) || "null");
  } catch (e) {
    o = null;
  }
  const i = size(o),
    n = size(a);
  if (i > 20 && n < 0.6 * i) {
    const s = (t || musicDir) + "/Tunebox-autobackup-new.json";
    return (
      writeText(s, JSON.stringify(a)),
      log("auto backup: kept the old backup (" + i + " items) — this one only has " + n + " → " + s),
      e || save("lastAutoBackup", Date.now()),
      !1
    );
  }
  return (
    o && i && writeText((t || musicDir) + "/Tunebox-autobackup-prev.json", readText(s)),
    writeText(s, JSON.stringify(a))
      ? (t !== musicDir && Native.scan(s), save("lastAutoBackup", Date.now()), log("auto backup", s), !0)
      : (log("auto backup failed"), !1)
  );
}
((restore = async function () {
  await _restore7();
  const e = window.__lastRestore7;
  ((window.__lastRestore7 = null), e && restoreExtras(e));
}),
  (() => {
    let e = null;
    Object.defineProperty(window, "__lastRestore", {
      configurable: !0,
      get: () => e,
      set: (t) => {
        ((e = t), t && (window.__lastRestore7 = t));
      },
    });
  })(),
  setTimeout(() => autoBackup(), 25e3),
  setInterval(() => autoBackup(), 216e5));
const _ITEMS7 = ITEMS;
ITEMS = function () {
  const e = _ITEMS7(),
    at = (t, s, a) => {
      let o = e.findIndex((e) => e.cat === t && e.id === s);
      (o < 0 && (o = e.map((e) => e.cat).lastIndexOf(t)),
        e.splice(o + 1, 0, ...a.map((e) => Object.assign({ cat: t }, e))));
    };
  return (
    at("data", "restore", [
      {
        id: "autoBackup",
        type: "select",
        title: "Automatic backup",
        desc: () =>
          "Everything — likes, playlists, history, stations — to Download/Tunebox-autobackup.json" +
          (load("lastAutoBackup", 0)
            ? " · last " + new Date(+load("lastAutoBackup", 0)).toLocaleDateString()
            : ""),
        options: [
          ["off", "Off"],
          ["daily", "Daily"],
          ["weekly", "Weekly"],
        ],
        kw: "auto backup schedule",
      },
      {
        id: "backupNow",
        type: "button",
        title: "Back up now",
        btn: "Run",
        ghost: !0,
        run: () => toast(autoBackup(!0) ? "Backed up · Download/Tunebox-autobackup.json" : "Backup failed"),
      },
    ]),
    at("net", null, [
      { sec: "Streaming" },
      {
        id: "altVersions",
        type: "toggle",
        title: "Find another version when a song won't play",
        desc: "Removed, private or region-blocked uploads are swapped for the closest match",
        kw: "unavailable alternate",
      },
      {
        id: "streamHealth",
        type: "button",
        title: "Streaming health",
        desc: () =>
          SH7.streak >= 3
            ? SH7.streak + " failures in a row — tap for help"
            : "Working · " + SH7.ok + " streams started",
        btn: "Open",
        ghost: !0,
        run: streamHealthSheet,
        kw: "errors youtube blocked",
      },
    ]),
    at("lib", null, [
      {
        id: "liveMoods",
        type: "toggle",
        title: "Learn the mood of streamed songs",
        desc: "Measures energy and tempo while a song plays so it can join mood mixes",
        kw: "mood analysis stream",
      },
    ]),
    e
  );
};
const _renderImport8 = renderImport;
async function importToLibrary(e) {
  const t = !!e.link && spTrackIds(e.link).length < 2;
  let s = t && playlists.find((t) => t.src && t.src === e.link);
  (s || (s = newPlaylist(e.title || "Imported playlist")),
    /^https?:/.test(e.art || "") && (s.cover = e.art),
    "function" == typeof notePlPlayed && notePlPlayed(s.id),
    t && ((s.src = e.link), (s.autoSync = !0), (s.synced = Date.now())),
    (s.srcKind = e.source),
    (s.stream = !0),
    (s.desc = e.subtitle || ""),
    savePl(),
    show("library"),
    $('#libSeg [data-l="playlists"]').click(),
    (openPl = s.id),
    renderPlaylists(),
    ($("#v-library").scrollTop = 0),
    await fillStreamPlaylist(s, e.tracks, !0));
}
async function fillStreamPlaylist(e, t, s) {
  const a = new Array(t.length).fill(null),
    o = [];
  t.forEach((e, t) => {
    const s = e.id || "sp:" + (e.spotify || norm((e.artist || "") + " " + e.title)),
      i = e.id || keyId[s];
    i
      ? ((a[t] = i),
        remember(Object.assign({ source: "youtube" }, e, { id: i, thumb: e.thumb || e.art || ytThumb(i) })))
      : o.push([t, e, s]);
  });
  const commit = () => {
    const t = new Set(),
      s = a.filter((e) => e && !t.has(e) && t.add(e));
    if (
      ((e.ids = s.concat(e.ids.filter((e) => !t.has(e)))),
      savePl(),
      saveMeta(),
      "library" === curView && openPl === e.id)
    ) {
      const e = $("#v-library").scrollTop;
      (renderPlaylists(), ($("#v-library").scrollTop = e));
    } else "playlists" === libMode && renderPlaylists();
  };
  if ((commit(), !o.length)) return (s && toast("Added “" + e.name + "” · " + e.ids.length + " songs"), 0);
  ((e.matching = { done: 0, total: o.length }),
    s && toast("Added “" + e.name + "” · matching " + o.length + " songs to YouTube…", 3500));
  let i = 0,
    n = 0;
  const worker = async () => {
    for (; i < o.length;) {
      const [t, s, l] = o[i++];
      try {
        const e = await withTimeout(findOnYouTube(s), 25e3, "match");
        ((a[t] = e.id),
          (keyId[l] = e.id),
          remember({
            id: e.id,
            title: s.title,
            artist: s.artist,
            album: s.album,
            durSec: s.durSec || e.durSec,
            duration: fmt(s.durSec || e.durSec || 0),
            thumb: s.art || s.thumb || e.thumb,
            art: s.art,
            source: "youtube",
            added: Date.now(),
          }));
      } catch (e) {
        (n++, log("match", s.title, e.message));
      }
      (e.matching.done++, (e.matching.done % 4 != 0 && e.matching.done !== o.length) || commit());
    }
  };
  return (
    await Promise.all([worker(), worker(), worker(), worker()]),
    save("keyId", keyId),
    delete e.matching,
    commit(),
    s &&
      toast(
        "“" +
          e.name +
          "” is ready · " +
          e.ids.length +
          " songs" +
          (n ? " · " + n + " couldn't be found on YouTube" : ""),
        4e3,
      ),
    o.length - n
  );
}
renderImport = function () {
  if ((_renderImport8(), !imp || imp.tracks.length < 2)) return;
  const e = $("#impAll");
  if (!e) return;
  const t =
      spTrackIds(imp.link || "").length < 2 && playlists.find((e) => e.src && imp.link && e.src === imp.link),
    s = e.closest(".row2");
  (s.insertAdjacentHTML(
    "beforebegin",
    `<button class="btn full" id="impLib8" style="margin-bottom:8px">${"function" == typeof icon7 ? icon7("plAdd") : ""}${t ? "Update “" + esc(t.name) + "” in Your Library" : "Add to Your Library"}</button>\n    <p class="imp8note">Streams right away — nothing downloads.${"spotify" === imp.source ? " Spotify songs are matched to YouTube in the background." : ""} You can still download it later.</p>`,
  ),
    e.classList.add("ghost"));
  const a = $("#impMkPl");
  if (
    (a && (a.closest("label").style.display = "none"),
    ($("#impLib8").onclick = () => importToLibrary(imp)),
    imp.capped)
  ) {
    s.insertAdjacentHTML(
      "afterend",
      '<div class="cap8 card"><b>Spotify only shows the first 100 songs of a playlist</b>\n      <p>To get all of them, open the playlist in Spotify on a computer (the app or open.spotify.com), click any song, press <b>Ctrl+A</b>, then <b>Ctrl+C</b>, and paste here. The name and cover stay the same.</p>\n      <textarea id="spPaste8" rows="3" placeholder="Paste the copied songs here" spellcheck="false"></textarea>\n      <button class="btn small" id="spAll8">Read all songs</button></div>',
    );
    const go = async () => {
      const e = spTrackIds($("#spPaste8").value);
      if (e.length < 2) return toast("Paste the songs copied from Spotify (Ctrl+A, Ctrl+C in the playlist)");
      const t = $("#spAll8");
      t.disabled = !0;
      const s = imp,
        a = await spotifyTracksByIds(e, s.tracks, (e, s) => {
          t.textContent = "Reading songs… " + e + " of " + s;
        });
      if (!a.length)
        return ((t.disabled = !1), (t.textContent = "Read all songs"), toast("Couldn't read those songs"));
      ((imp = Object.assign({}, s, { tracks: a, capped: void 0 })),
        imp.tracks.forEach((e, t) => {
          ((e._k = e.id || "sp:" + (e.spotify || norm(e.artist + " " + e.title))), (e._i = t));
        }),
        renderImport(),
        toast("Got all " + a.length + " songs"));
    };
    (($("#spAll8").onclick = go),
      $("#spPaste8").addEventListener("paste", () =>
        setTimeout(() => {
          spTrackIds($("#spPaste8").value).length > 1 && go();
        }, 50),
      ));
  }
};
const _syncPlaylist8 = syncPlaylist;
syncPlaylist = async function (e, t) {
  if (!e.stream) return _syncPlaylist8(e, t);
  try {
    const s = await resolveLink(e.src),
      a = new Set(e.ids);
    (t && toast("Syncing “" + e.name + "”…"),
      await fillStreamPlaylist(e, s.tracks, !1),
      /^https?:/.test(s.art || "") && !e.coverCustom && (e.cover = s.art),
      (e.synced = Date.now()),
      savePl());
    const o = e.ids.filter((e) => !a.has(e));
    return (
      e.dl &&
        o.forEach((t) => {
          inLib(t) ||
            jobFor(t) ||
            enqueue(Object.assign({ id: t, title: t }, songMeta[t] || {}), { playlist: e.id });
        }),
      t &&
        toast(
          o.length ? "Added " + o.length + " new song" + (1 === o.length ? "" : "s") : "Already up to date",
        ),
      o.length
    );
  } catch (s) {
    return (log("stream sync", e.name, s.message), t && toast("Couldn't sync: " + s.message), 0);
  }
};
const _mosaic8 = mosaic;
mosaic = function (e, t) {
  const s = e && playlists.find((t) => t.ids === e && t.cover);
  return s
    ? `<div class="mosaic one pcov8 ${t || ""}"><img src="${esc(s.cover)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"></div>`
    : _mosaic8(e, t);
};
